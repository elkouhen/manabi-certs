use crate::{
    bank::{self, DOMAINS, Question},
    path,
    score::{self, DomainScore, PASS},
    select, srs,
    store::{ApiError, Config, Db, Result, Review},
};
use axum::{
    Json, Router,
    extract::{FromRequestParts, Path, Query},
    http::{HeaderValue, header, request::Parts},
    response::Response,
    routing::{get, post, put},
};
use chrono::{DateTime, NaiveDate, TimeDelta, Utc};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use std::collections::HashMap;

const EXAM_MINUTES: i64 = 180;
const SHORT_EXAM_MINUTES: i64 = 60;
/// Tolérance réseau pour la dernière sauvegarde.
const GRACE_SECONDS: i64 = 20;

pub fn router(config: Config) -> Router {
    Router::new()
        .route("/api/health", get(health))
        .route("/api/dashboard", get(dashboard))
        .route("/api/session", get(session))
        .route("/api/topics", get(topics))
        .route("/api/path", get(learning_path))
        .route("/api/faq", get(faq))
        .route("/api/topics/{id}", get(topic))
        .route("/api/answers", post(answer))
        .route("/api/profile", put(save_profile))
        .route("/api/reports", post(report))
        .route("/api/exams", get(list_exams).post(start_exam))
        .route("/api/exams/{id}", get(show_exam).put(save_exam))
        .route("/api/exams/{id}/submit", post(submit_exam))
        .layer(axum::middleware::map_response(no_store))
        .with_state(config)
}

async fn no_store(mut response: Response) -> Response {
    response.headers_mut().insert(header::CACHE_CONTROL, HeaderValue::from_static("no-store"));
    response
}

/// Utilisateur courant et sa date locale.
struct User {
    db: Db,
    today: NaiveDate,
}

impl FromRequestParts<Config> for User {
    type Rejection = ApiError;

    async fn from_request_parts(parts: &mut Parts, config: &Config) -> Result<Self> {
        let text = |name: &str| parts.headers.get(name).and_then(|v| v.to_str().ok());
        let token = text("authorization")
            .and_then(|v| v.strip_prefix("Bearer "))
            .filter(|t| !t.is_empty())
            .ok_or(ApiError::Unauthorized)?;
        Ok(Self {
            db: config.as_user(token),
            today: local_day(text("x-today"), Utc::now().date_naive()),
        })
    }
}

/// La date du téléphone, si elle est plausible (fuseaux : un jour d'écart au plus).
fn local_day(sent: Option<&str>, utc: NaiveDate) -> NaiveDate {
    sent.and_then(|d| d.parse::<NaiveDate>().ok())
        .filter(|d| (*d - utc).num_days().abs() <= 1)
        .unwrap_or(utc)
}

/// Les identifiants finissent dans une URL PostgREST : UUID uniquement.
fn check_uuid(id: &str) -> Result<&str> {
    let ok = id.len() == 36
        && id.char_indices().all(|(i, c)| match i {
            8 | 13 | 18 | 23 => c == '-',
            _ => c.is_ascii_hexdigit(),
        });
    ok.then_some(id).ok_or(ApiError::NotFound)
}

async fn health() -> Json<Value> {
    Json(json!({ "ok": true, "questions": bank::BANK.len() }))
}

#[derive(Deserialize)]
struct Profile {
    exam_date: Option<NaiveDate>,
}

async fn reviews(db: &Db) -> Result<Vec<Review>> {
    db.select("reviews?select=question_id,box,due_on,seen,correct,last_correct").await
}

async fn exam_date(db: &Db) -> Result<Option<NaiveDate>> {
    let rows: Vec<Profile> = db.select("profiles?select=exam_date").await?;
    Ok(rows.into_iter().next().and_then(|p| p.exam_date))
}

async fn dashboard(user: User) -> Result<Json<Value>> {
    #[derive(Deserialize)]
    struct Day {
        day: NaiveDate,
        answers: u32,
        correct: u32,
    }
    let (reviews, exam_date, days) = tokio::try_join!(
        reviews(&user.db),
        exam_date(&user.db),
        user.db.select::<Day>("rpc/study_days"),
    )?;
    let domains = score::domain_states(&reviews);
    let dates: Vec<_> = days.iter().map(|d| d.day).collect();
    let today = days.iter().find(|d| d.day == user.today);
    Ok(Json(json!({
        "readiness": score::overall(&domains),
        "domains": domains,
        "streak": score::streak(&dates, user.today),
        "due": reviews.iter().filter(|r| r.due_on <= user.today).count(),
        "forecast": score::forecast(&reviews, user.today),
        "today": {
            "answers": today.map_or(0, |d| d.answers),
            "correct": today.map_or(0, |d| d.correct),
        },
        "exam_date": exam_date,
        "path": path::summary(&reviews),
    })))
}

/// Question envoyée au client, options mélangées. `reveal` ajoute la correction.
fn present(q: &Question, seed: &str, reveal: bool) -> Value {
    let options: Vec<Value> = select::option_order(q, seed)
        .into_iter()
        .map(|i| &q.options[i])
        .map(|o| match reveal {
            true => json!({ "id": o.id, "text": o.text, "ok": o.ok, "why": o.why }),
            false => json!({ "id": o.id, "text": o.text }),
        })
        .collect();
    let mut out = json!({
        "id": q.id,
        "domain": q.domain,
        "stem": q.stem,
        "options": options,
        "pick": q.correct_ids().len(),
    });
    if reveal {
        out["topic"] = json!(q.topic);
        out["takeaway"] = json!(q.takeaway);
        out["doc"] = json!(q.doc);
        out["twist"] = json!(q.twist);
        out["clues"] = json!(q.clues);
        out["topics"] = bank::TOPICS
            .iter()
            .filter(|t| t.questions.contains(&q.id))
            .map(|t| json!({ "id": t.id, "name": t.name }))
            .collect();
    }
    out
}

#[derive(Deserialize)]
struct SessionQuery {
    domain: Option<u8>,
    topic: Option<String>,
    question: Option<String>,
    /// Liste précise, séparée par des virgules : refaire ses erreurs.
    ids: Option<String>,
    /// Test de niveau.
    #[serde(default)]
    level: bool,
}

async fn session(user: User, Query(query): Query<SessionQuery>) -> Result<Json<Value>> {
    if query.domain.is_some_and(|d| !DOMAINS.contains(&d)) {
        return Err(ApiError::Bad("Domaine inconnu."));
    }
    let topic = match &query.topic {
        Some(id) => Some(bank::topic(id).ok_or(ApiError::NotFound)?),
        None => None,
    };
    let mut rng = fastrand::Rng::new();
    let seed = rng.u64(..).to_string();
    let wanted = query.ids.as_ref().or(query.question.as_ref());
    let picked = match wanted {
        Some(ids) => ids
            .split(',')
            .take(75)
            .map(|id| bank::get(id).ok_or(ApiError::NotFound))
            .collect::<Result<Vec<_>>>()?,
        None if query.level => select::mixed(select::LEVEL_MIX, &reviews(&user.db).await?, &mut rng),
        None => {
            let in_scope = |q: &Question| {
                query.domain.is_none_or(|d| q.domain == d)
                    && topic.is_none_or(|t| t.questions.contains(&q.id))
            };
            select::session(&reviews(&user.db).await?, user.today, in_scope, 10, &mut rng)
        }
    };
    let questions: Vec<_> = picked
        .into_iter()
        .map(|q| present(q, &seed, true))
        .collect();
    Ok(Json(json!({ "questions": questions })))
}

/// Où en est une question : à revoir, nouvelle ou réussie.
fn state(reviews: &[Review], id: &str) -> &'static str {
    match reviews.iter().find(|r| r.question_id == id) {
        Some(r) if r.last_correct => "right",
        Some(_) => "missed",
        None => "new",
    }
}

async fn topics(user: User) -> Result<Json<Value>> {
    let reviews = reviews(&user.db).await?;
    let list = bank::TOPICS.iter().map(|t| {
        let count = |s| t.questions.iter().filter(|id| state(&reviews, id) == s).count();
        json!({
            "id": t.id, "name": t.name, "group": t.group, "keywords": t.keywords,
            "total": t.questions.len(), "right": count("right"), "missed": count("missed"),
        })
    });
    Ok(Json(list.collect()))
}

async fn learning_path(user: User) -> Result<Json<Value>> {
    let (reviews, exam_date) = tokio::try_join!(reviews(&user.db), exam_date(&user.db))?;
    Ok(Json(json!({ "chapters": path::chapters(&reviews), "exam_date": exam_date })))
}

/// Toutes les FAQ d'un coup, pour chercher dedans sans autre appel.
async fn faq(_: User) -> Json<Value> {
    let list = bank::TOPICS.iter().map(|t| {
        json!({
            "id": t.id, "name": t.name, "group": t.group, "keywords": t.keywords,
            "faq": bank::FAQ.get(&t.id),
        })
    });
    Json(list.collect())
}

/// Les énoncés seulement : le titre d'une question donne souvent la réponse.
async fn topic(user: User, Path(id): Path<String>) -> Result<Json<Value>> {
    let topic = bank::topic(&id).ok_or(ApiError::NotFound)?;
    let reviews = reviews(&user.db).await?;
    let mut questions: Vec<_> = topic
        .questions
        .iter()
        .filter_map(|id| bank::get(id))
        .map(|q| (state(&reviews, &q.id), q))
        .collect();
    questions.sort_by_key(|(s, _)| ["missed", "new", "right"].iter().position(|x| x == s));
    let questions: Vec<_> = questions
        .into_iter()
        .map(|(s, q)| json!({ "id": q.id, "stem": q.stem, "state": s }))
        .collect();
    Ok(Json(json!({
        "id": topic.id, "name": topic.name, "questions": questions, "faq": bank::FAQ.get(&topic.id),
    })))
}

#[derive(Deserialize)]
struct AnswerBody {
    id: String,
    question_id: String,
    selected: Vec<String>,
    mode: String,
}

fn answer_row(id: &str, q: &Question, selected: &[String], mode: &str, day: NaiveDate) -> Value {
    json!({
        "id": id, "question_id": q.id, "domain": q.domain, "selected": selected,
        "correct": q.grade(selected), "mode": mode, "day": day,
    })
}

fn advance(
    old: Option<&Review>,
    q: &Question,
    ok: bool,
    today: NaiveDate,
    exam: Option<NaiveDate>,
) -> Review {
    let level = srs::next_box(old.map(|r| r.level), ok);
    Review {
        question_id: q.id.clone(),
        level,
        due_on: srs::due_on(level, today, exam),
        seen: old.map_or(0, |r| r.seen) + 1,
        correct: old.map_or(0, |r| r.correct) + ok as u32,
        last_correct: ok,
    }
}

async fn answer(user: User, Json(body): Json<AnswerBody>) -> Result<Json<Value>> {
    let q = bank::get(&body.question_id).ok_or(ApiError::NotFound)?;
    check_uuid(&body.id)?;
    if !matches!(body.mode.as_str(), "daily" | "domain") || body.selected.is_empty() {
        return Err(ApiError::Bad("Réponse incomplète."));
    }
    let ok = q.grade(&body.selected);
    let (reviews, exam) = tokio::try_join!(reviews(&user.db), exam_date(&user.db))?;
    let old = reviews.iter().find(|r| r.question_id == q.id);
    let row = answer_row(&body.id, q, &body.selected, &body.mode, user.today);
    let written: Vec<Value> =
        user.db.insert("answers?on_conflict=id", &row, "ignore-duplicates").await?;
    if written.is_empty() {
        // Double envoi : déjà compté.
        return Ok(Json(json!({ "correct": ok, "due_on": old.map(|r| r.due_on) })));
    }
    let review = advance(old, q, ok, user.today, exam);
    let _: Vec<Value> = user
        .db
        .insert("reviews?on_conflict=user_id,question_id", &review, "merge-duplicates")
        .await?;
    Ok(Json(json!({ "correct": ok, "due_on": review.due_on })))
}

#[derive(Serialize, Deserialize)]
struct ProfileBody {
    exam_date: Option<NaiveDate>,
}

async fn save_profile(user: User, Json(body): Json<ProfileBody>) -> Result<Json<Value>> {
    let _: Vec<Value> =
        user.db.insert("profiles?on_conflict=user_id", &body, "merge-duplicates").await?;
    // Les révisions déjà planifiées après l'examen sont ramenées à la veille.
    if let Some(eve) = body.exam_date.and_then(|d| d.pred_opt()).filter(|d| *d > user.today) {
        let path = format!("reviews?due_on=gt.{eve}");
        let _: Vec<Value> = user.db.update(&path, &json!({ "due_on": eve })).await?;
    }
    Ok(Json(json!({ "exam_date": body.exam_date })))
}

#[derive(Serialize, Deserialize)]
struct ReportBody {
    question_id: String,
    message: String,
}

async fn report(user: User, Json(mut body): Json<ReportBody>) -> Result<Json<Value>> {
    bank::get(&body.question_id).ok_or(ApiError::NotFound)?;
    body.message = body.message.trim().chars().take(2000).collect();
    if body.message.is_empty() {
        return Err(ApiError::Bad("Décris le problème en quelques mots."));
    }
    let _: Vec<Value> = user.db.insert("reports", &body, "ignore-duplicates").await?;
    Ok(Json(json!({ "ok": true })))
}

#[derive(Deserialize)]
struct Exam {
    id: String,
    question_ids: Vec<String>,
    answers: HashMap<String, Vec<String>>,
    flagged: Vec<String>,
    started_at: DateTime<Utc>,
    deadline: DateTime<Utc>,
    submitted_at: Option<DateTime<Utc>>,
    score: Option<u32>,
    by_domain: Option<Vec<DomainScore>>,
}

impl Exam {
    fn summary(&self) -> Value {
        json!({
            "id": self.id,
            "started_at": self.started_at,
            "deadline": self.deadline,
            "submitted_at": self.submitted_at,
            "answered": self.answers.len(),
            "total": self.question_ids.len(),
            "score": self.score,
            "passed": self.score.map(|s| s >= PASS),
            "by_domain": self.by_domain,
        })
    }

    /// La correction n'est jointe qu'une fois l'examen rendu.
    fn detail(&self) -> Value {
        let reveal = self.submitted_at.is_some();
        let mut out = self.summary();
        out["answers"] = json!(self.answers);
        out["flagged"] = json!(self.flagged);
        out["seconds_left"] = json!((self.deadline - Utc::now()).num_seconds().max(0));
        out["questions"] = self
            .question_ids
            .iter()
            .filter_map(|id| bank::get(id))
            .map(|q| present(q, &self.id, reveal))
            .collect();
        out
    }
}

async fn list_exams(user: User) -> Result<Json<Value>> {
    let rows: Vec<Exam> = user.db.select("exams?order=started_at.desc&limit=20").await?;
    Ok(Json(rows.iter().map(Exam::summary).collect()))
}

#[derive(Deserialize)]
struct StartQuery {
    #[serde(default)]
    short: bool,
}

async fn start_exam(user: User, Query(query): Query<StartQuery>) -> Result<Json<Value>> {
    let open: Vec<Exam> = user.db.select("exams?submitted_at=is.null").await?;
    if let Some(exam) = open.first() {
        return Ok(Json(exam.detail()));
    }
    let (mix, minutes) = match query.short {
        true => (select::SHORT_MIX, SHORT_EXAM_MINUTES),
        false => (select::EXAM_MIX, EXAM_MINUTES),
    };
    let ids: Vec<_> = select::mixed(mix, &reviews(&user.db).await?, &mut fastrand::Rng::new())
        .into_iter()
        .map(|q| q.id.as_str())
        .collect();
    let deadline = Utc::now() + TimeDelta::minutes(minutes);
    let body = json!({ "question_ids": ids, "deadline": deadline });
    let rows: Vec<Exam> = user.db.insert("exams", &body, "merge-duplicates").await?;
    rows.first().map(|e| Json(e.detail())).ok_or(ApiError::NotFound)
}

async fn load_exam(db: &Db, id: &str) -> Result<Exam> {
    let rows: Vec<Exam> = db.select(&format!("exams?id=eq.{}", check_uuid(id)?)).await?;
    rows.into_iter().next().ok_or(ApiError::NotFound)
}

async fn show_exam(user: User, Path(id): Path<String>) -> Result<Json<Value>> {
    Ok(Json(load_exam(&user.db, &id).await?.detail()))
}

#[derive(Deserialize)]
struct ExamBody {
    answers: HashMap<String, Vec<String>>,
    flagged: Vec<String>,
}

/// Ne garde que les réponses à des questions et options de cet examen.
fn clean_answers(
    ids: &[String],
    answers: HashMap<String, Vec<String>>,
) -> HashMap<String, Vec<String>> {
    answers
        .into_iter()
        .filter(|(id, _)| ids.contains(id))
        .filter_map(|(id, mut picked)| {
            let q = bank::get(&id)?;
            picked.retain(|p| q.options.iter().any(|o| o.id == *p));
            (!picked.is_empty()).then_some((id, picked))
        })
        .collect()
}

async fn save_exam(
    user: User,
    Path(id): Path<String>,
    Json(body): Json<ExamBody>,
) -> Result<Json<Value>> {
    let exam = load_exam(&user.db, &id).await?;
    if exam.submitted_at.is_some() {
        return Err(ApiError::Conflict("Cet examen est déjà rendu."));
    }
    if Utc::now() > exam.deadline + TimeDelta::seconds(GRACE_SECONDS) {
        return Err(ApiError::Conflict("Le temps est écoulé."));
    }
    let answers = clean_answers(&exam.question_ids, body.answers);
    let flagged: Vec<_> =
        body.flagged.into_iter().filter(|f| exam.question_ids.contains(f)).collect();
    let path = format!("exams?id=eq.{}&submitted_at=is.null", exam.id);
    let patch = json!({ "answers": answers, "flagged": flagged });
    let _: Vec<Value> = user.db.update(&path, &patch).await?;
    Ok(Json(json!({ "answered": answers.len() })))
}

async fn submit_exam(user: User, Path(id): Path<String>) -> Result<Json<Value>> {
    let exam = load_exam(&user.db, &id).await?;
    if exam.submitted_at.is_some() {
        return Ok(Json(exam.detail()));
    }
    let (points, by_domain) = score::grade_exam(&exam.question_ids, &exam.answers);
    let patch = json!({ "submitted_at": Utc::now(), "score": points, "by_domain": by_domain });
    let path = format!("exams?id=eq.{}&submitted_at=is.null", exam.id);
    let rows: Vec<Exam> = user.db.update(&path, &patch).await?;
    let Some(done) = rows.first() else {
        // Rendu au même moment depuis un autre onglet.
        return Ok(Json(load_exam(&user.db, &id).await?.detail()));
    };

    // Les questions répondues alimentent la révision ; les blanches restent nouvelles.
    let (reviews, date) = tokio::try_join!(reviews(&user.db), exam_date(&user.db))?;
    let (mut rows, mut next) = (Vec::new(), Vec::new());
    for (qid, picked) in &done.answers {
        let Some(q) = bank::get(qid) else { continue };
        let old = reviews.iter().find(|r| r.question_id == *qid);
        rows.push(answer_row(&random_uuid(), q, picked, "exam", user.today));
        next.push(advance(old, q, q.grade(picked), user.today, date));
    }
    if !rows.is_empty() {
        let _: (Vec<Value>, Vec<Value>) = tokio::try_join!(
            user.db.insert("answers", &rows, "ignore-duplicates"),
            user.db.insert("reviews?on_conflict=user_id,question_id", &next, "merge-duplicates"),
        )?;
    }
    Ok(Json(done.detail()))
}

fn random_uuid() -> String {
    let n = (fastrand::u128(..) & !(0xf << 76) & !(0x3 << 62)) | (0x4 << 76) | (0x2 << 62);
    let h = format!("{n:032x}");
    format!("{}-{}-{}-{}-{}", &h[..8], &h[8..12], &h[12..16], &h[16..20], &h[20..])
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn local_day_accepts_time_zones_only() {
        let utc = "2026-12-23".parse().unwrap();
        assert_eq!(local_day(Some("2026-12-24"), utc).to_string(), "2026-12-24");
        assert_eq!(local_day(Some("2027-06-01"), utc), utc);
        assert_eq!(local_day(Some("n'importe quoi"), utc), utc);
        assert_eq!(local_day(None, utc), utc);
    }

    #[test]
    fn uuids_are_checked_before_reaching_the_url() {
        for _ in 0..50 {
            assert!(check_uuid(&random_uuid()).is_ok());
        }
        assert!(check_uuid("x&user_id=not.is.null").is_err());
        assert!(check_uuid("00000000-0000-0000-0000-00000000000&").is_err());
    }

    fn exam(submitted: bool) -> Exam {
        Exam {
            id: random_uuid(),
            question_ids: bank::BANK.iter().take(5).map(|q| q.id.clone()).collect(),
            answers: HashMap::new(),
            flagged: vec![],
            started_at: Utc::now(),
            deadline: Utc::now(),
            submitted_at: submitted.then(Utc::now),
            score: None,
            by_domain: None,
        }
    }

    #[test]
    fn answers_are_hidden_until_submission() {
        let running = exam(false).detail().to_string();
        for secret in ["\"ok\"", "\"why\"", "\"takeaway\"", "\"doc\"", "\"topic\"", "\"clues\"", "\"twist\"", "\"topics\""] {
            assert!(!running.contains(secret), "{secret} visible pendant l'examen");
            assert!(exam(true).detail().to_string().contains(secret));
        }
    }

    #[test]
    fn foreign_answers_are_dropped() {
        let ids = exam(false).question_ids;
        let q = bank::get(&ids[0]).unwrap();
        let outside = &bank::BANK[10].id;
        let sent = HashMap::from([
            (ids[0].clone(), vec![q.options[0].id.clone(), "zzz".into()]),
            (ids[1].clone(), vec![]),
            (outside.clone(), vec!["a".into()]),
        ]);
        let kept = clean_answers(&ids, sent);
        assert_eq!(kept, HashMap::from([(ids[0].clone(), vec![q.options[0].id.clone()])]));
    }
}
