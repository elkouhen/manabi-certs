use crate::{
    admin,
    bank::{self, Question},
    cards,
    cert::Cert,
    lang, path,
    score::{self, DomainScore, PASS},
    select, srs,
    store::{ApiError, Config, Db, Learned, Result, Review},
};
use axum::{
    Json, Router,
    extract::{FromRequestParts, Path, Query},
    http::{HeaderValue, header, request::Parts},
    response::Response,
    routing::{delete, get, post, put},
};
use chrono::{DateTime, NaiveDate, TimeDelta, Utc};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use std::{collections::HashMap, sync::LazyLock};

/// Tolérance réseau pour la dernière sauvegarde.
const GRACE_SECONDS: i64 = 20;

pub fn router(config: Config) -> Router {
    Router::new()
        .route("/api/health", get(health))
        .route("/api/sample", get(sample))
        .route("/api/dashboard", get(dashboard))
        .route("/api/session", get(session))
        .route("/api/topics", get(topics))
        .route("/api/path", get(learning_path))
        .route("/api/faq", get(faq))
        .route("/api/today", get(today))
        .route("/api/cards", get(card_round))
        .route("/api/learning", post(learn))
        .route("/api/me", get(me).delete(delete_me))
        .route("/api/cert", put(choose_cert))
        .route("/api/admin/users", get(admin_users))
        .route("/api/admin/users/{id}", put(admin_suspend).delete(admin_delete))
        .route("/api/admin/details", get(wanted).post(want))
        .route("/api/admin/details/{id}", delete(unwant))
        .route("/api/admin/reports", get(admin_reports))
        .route("/api/admin/reports/{id}", delete(admin_resolve))
        .route("/api/topics/{id}", get(topic))
        .route("/api/answers", post(answer))
        .route("/api/profile", put(save_profile))
        .route("/api/reports", post(report))
        .route("/api/exams", get(list_exams).post(start_exam))
        .route("/api/exams/next", get(next_exam))
        .route("/api/exams/{id}", get(show_exam).put(save_exam))
        .route("/api/exams/{id}/submit", post(submit_exam))
        .layer(axum::middleware::from_fn(lang::layer))
        .layer(axum::middleware::map_response(no_store))
        .with_state(config)
}

async fn no_store(mut response: Response) -> Response {
    response.headers_mut().insert(header::CACHE_CONTROL, HeaderValue::from_static("no-store"));
    response
}

/// Utilisateur courant, sa date locale et la certification qu'il a sous les yeux.
struct User {
    db: Db,
    today: NaiveDate,
    cert: Cert,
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
            cert: Cert::parse(text("x-cert")),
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

/// La question à essayer avant de se connecter : une par certification, courte et à réponse unique.
const SAMPLES: [(Cert, &str); 2] = [(Cert::Sap, "d4-20"), (Cert::Pca, "pe2-27")];

/// Leur énoncé en français. Ailleurs, les questions restent en anglais, comme à l'examen.
#[derive(Deserialize)]
struct French {
    stem: String,
    options: HashMap<String, String>,
    clues: Vec<String>,
}
static FRENCH: LazyLock<HashMap<String, French>> =
    LazyLock::new(|| serde_json::from_str(include_str!("../questions/sample.json")).expect("questions d'essai JSON valides"));

/// Sans compte : une question fixe, jamais une autre, et la taille du contenu.
async fn sample(headers: axum::http::HeaderMap) -> Result<Json<Value>> {
    let cert = Cert::parse(headers.get("x-cert").and_then(|v| v.to_str().ok()));
    let (_, id) = SAMPLES.iter().find(|(c, _)| *c == cert).ok_or(ApiError::NotFound)?;
    let mut question = present(bank::get(id).ok_or(ApiError::NotFound)?, "sample", true);
    // Leurs FAQ demandent un compte.
    question["topics"] = json!([]);
    if let Some(fr) = FRENCH.get(*id).filter(|_| !lang::wants_english(&headers)) {
        question["stem"] = json!(fr.stem);
        question["clues"] = json!(fr.clues);
        for o in question["options"].as_array_mut().into_iter().flatten() {
            o["text"] = json!(o["id"].as_str().and_then(|id| fr.options.get(id)));
        }
    }
    Ok(Json(json!({ "question": question, "questions": bank::BANK.len(), "topics": bank::TOPICS.len() })))
}

/// Les révisions d'une seule certification : tout ce qui en découle ne mélange donc jamais les deux.
async fn reviews(db: &Db, cert: Cert) -> Result<Vec<Review>> {
    let mine = cert.filters().0;
    db.select_all(&format!("reviews?select=question_id,box,due_on,seen,correct,last_correct&{mine}&order=question_id")).await
}

async fn learned(db: &Db, cert: Cert) -> Result<Vec<Learned>> {
    let mine = cert.filters().1;
    db.select_all(&format!("learning?select=item_id,box,due_on,known,seen_on&{mine}&order=item_id")).await
}

async fn exam_date(db: &Db, cert: Cert) -> Result<Option<NaiveDate>> {
    #[derive(Deserialize)]
    struct Row {
        date: Option<NaiveDate>,
    }
    let rows: Vec<Row> = db.select(&format!("profiles?select=date:{}", cert.date_column())).await?;
    Ok(rows.into_iter().next().and_then(|r| r.date))
}

/// Les jours travaillés, du plus récent au plus ancien, toutes certifications confondues.
async fn study_days(db: &Db) -> Result<Vec<score::Day>> {
    db.select("rpc/study_days").await
}

async fn dashboard(user: User) -> Result<Json<Value>> {
    let (reviews, learned, exam_date, days) = tokio::try_join!(
        reviews(&user.db, user.cert),
        learned(&user.db, user.cert),
        exam_date(&user.db, user.cert),
        study_days(&user.db),
    )?;
    let domains = score::domain_states(user.cert, &reviews);
    Ok(Json(json!({
        "readiness": score::overall(&domains),
        "domains": domains,
        "streak": score::streak(&days, user.today),
        "due": reviews.iter().filter(|r| r.due_on <= user.today).count(),
        "forecast": score::forecast(&reviews, user.today),
        "week": score::week(&days, user.today),
        "exam_date": exam_date,
        "plan": path::plan(user.cert, &reviews, &learned, user.today),
        "marked": cards::marked(&learned).iter().map(|t| json!({ "id": t.id, "name": t.name })).collect::<Vec<_>>(),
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
        "case": q.case(),
    });
    if reveal {
        out["topic"] = json!(q.topic);
        out["takeaway"] = json!(q.takeaway);
        out["doc"] = json!(q.doc);
        out["check"] = json!(bank::check(&q.id));
        out["twist"] = json!(q.twist);
        out["clues"] = json!(q.clues);
        out["topics"] = bank::TOPICS
            .iter()
            .filter(|t| t.questions.contains(&q.id) || q.topics.contains(&t.id))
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
    /// Seulement les questions à revoir aujourd'hui.
    #[serde(default)]
    due: bool,
    /// Seulement les sujets marqués « à retravailler ».
    #[serde(default)]
    marked: bool,
}

async fn session(user: User, Query(query): Query<SessionQuery>) -> Result<Json<Value>> {
    if query.domain.is_some_and(|d| !user.cert.domains().contains(&d)) {
        return Err(ApiError::Bad("Domaine inconnu."));
    }
    let topic = match &query.topic {
        Some(id) => Some(bank::topic(id).filter(|t| t.cert() == user.cert).ok_or(ApiError::NotFound)?),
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
        None if query.due => select::due(&reviews(&user.db, user.cert).await?, user.today),
        None if query.level => {
            select::mixed(user.cert, user.cert.level_mix(), &select::times_seen(&reviews(&user.db, user.cert).await?, &[]), &mut rng)
        }
        None if query.marked => {
            let (reviews, learned) = tokio::try_join!(reviews(&user.db, user.cert), learned(&user.db, user.cert))?;
            let topics = cards::marked(&learned);
            let in_scope = |q: &Question| topics.iter().any(|t| t.questions.contains(&q.id));
            select::session(user.cert, &reviews, user.today, in_scope, 10, &mut rng)
        }
        None => {
            let in_scope = |q: &Question| {
                query.domain.is_none_or(|d| q.domain == d)
                    && topic.is_none_or(|t| t.questions.contains(&q.id))
            };
            select::session(user.cert, &reviews(&user.db, user.cert).await?, user.today, in_scope, 10, &mut rng)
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
    let (reviews, learned) = tokio::try_join!(reviews(&user.db, user.cert), learned(&user.db, user.cert))?;
    let marked = cards::marked(&learned);
    let list = bank::topics(user.cert).map(|t| {
        let count = |s| t.questions.iter().filter(|id| state(&reviews, id) == s).count();
        json!({
            "id": t.id, "name": t.name, "group": t.group, "keywords": t.keywords,
            "total": t.questions.len(), "right": count("right"), "missed": count("missed"),
            "marked": marked.iter().any(|m| m.id == t.id),
        })
    });
    Ok(Json(list.collect()))
}

async fn learning_path(user: User) -> Result<Json<Value>> {
    let (reviews, learned, exam_date) =
        tokio::try_join!(reviews(&user.db, user.cert), learned(&user.db, user.cert), exam_date(&user.db, user.cert))?;
    Ok(Json(json!({ "chapters": path::chapters(user.cert, &reviews, &learned), "exam_date": exam_date })))
}

async fn today(user: User) -> Result<Json<Value>> {
    let (reviews, learned, days) =
        tokio::try_join!(reviews(&user.db, user.cert), learned(&user.db, user.cert), study_days(&user.db))?;
    let mut out = json!(path::plan(user.cert, &reviews, &learned, user.today));
    out["week"] = json!(score::week(&days, user.today));
    out["streak"] = json!(score::streak(&days, user.today));
    Ok(Json(out))
}

#[derive(Deserialize)]
struct CardQuery {
    topic: Option<String>,
}

/// Une série de cartes : celles d'un sujet, ou celles à revoir aujourd'hui.
async fn card_round(user: User, Query(query): Query<CardQuery>) -> Result<Json<Value>> {
    let learned = learned(&user.db, user.cert).await?;
    let cards = match &query.topic {
        Some(id) => cards::round(&bank::topic(id).ok_or(ApiError::NotFound)?.id, &learned),
        None => cards::due(&learned, user.today),
    };
    Ok(Json(json!({ "cards": cards })))
}

#[derive(Deserialize)]
struct LearnBody {
    item: String,
    known: bool,
}

async fn learn(user: User, Json(body): Json<LearnBody>) -> Result<Json<Value>> {
    if !cards::exists(&body.item) {
        return Err(ApiError::NotFound);
    }
    // `item` est connu : il ne contient que des lettres, des chiffres, « - » et « : ».
    let path = format!("learning?select=item_id,box,due_on,known,seen_on&item_id=eq.{}", body.item);
    // La certification de l'élément, pas celle de l'écran : la file hors connexion envoie parfois après un changement.
    let cert = Cert::of_topic(&body.item);
    let (old, exam) = tokio::try_join!(user.db.select::<Learned>(&path), exam_date(&user.db, cert))?;
    let row = cards::learn(&body.item, old.first(), body.known, user.today, exam);
    let _: Vec<Value> =
        user.db.insert("learning?on_conflict=user_id,item_id", &row, "merge-duplicates").await?;
    Ok(Json(json!({ "due_on": row.due_on })))
}

/// Droits du compte connecté et dernière certification choisie.
async fn me(user: User) -> Result<Json<Value>> {
    let nothing = json!({});
    let (rights, profile) = tokio::try_join!(
        user.db.rpc::<Vec<Value>>("my_access", &nothing),
        user.db.select::<Value>("profiles?select=cert"),
    )?;
    let mut me = rights.into_iter().next().ok_or(ApiError::NotFound)?;
    me["cert"] = profile.first().map_or(json!(Cert::default()), |p| p["cert"].clone());
    Ok(Json(me))
}

#[derive(Serialize, Deserialize)]
struct CertBody {
    cert: Cert,
}

async fn choose_cert(user: User, Json(body): Json<CertBody>) -> Result<Json<Value>> {
    let _: Vec<Value> =
        user.db.insert("profiles?on_conflict=user_id", &body, "merge-duplicates").await?;
    Ok(Json(json!({ "ok": true })))
}

async fn delete_me(user: User) -> Result<Json<Value>> {
    admin::act(&user.db, "delete_my_account", json!({})).await.map(Json)
}

#[derive(Deserialize)]
struct UserQuery {
    #[serde(default)]
    search: String,
    #[serde(default)]
    page: u32,
}

async fn admin_users(user: User, Query(query): Query<UserQuery>) -> Result<Json<Value>> {
    admin::users(&user.db, &query.search, query.page.min(1_000_000)).await.map(Json)
}

#[derive(Deserialize)]
struct SuspendBody {
    suspended: bool,
}

async fn admin_suspend(user: User, Path(id): Path<String>, Json(body): Json<SuspendBody>) -> Result<Json<Value>> {
    let args = json!({ "target": check_uuid(&id)?, "suspend": body.suspended });
    admin::act(&user.db, "admin_suspend", args).await.map(Json)
}

async fn admin_delete(user: User, Path(id): Path<String>) -> Result<Json<Value>> {
    admin::act(&user.db, "admin_delete", json!({ "target": check_uuid(&id)? })).await.map(Json)
}

/// Éléments de la FAQ à mieux documenter. La base ne les montre qu'à l'administrateur.
async fn wanted(user: User) -> Result<Json<Vec<Value>>> {
    let mut rows: Vec<Value> =
        user.db.select("doc_requests?select=id,topic,label&order=created_at,id").await?;
    for row in &mut rows {
        row["name"] = json!(row["topic"].as_str().and_then(bank::topic).map(|t| &t.name));
    }
    Ok(Json(rows))
}

#[derive(Deserialize)]
struct WantBody {
    topic: String,
    label: String,
}

async fn want(user: User, Json(body): Json<WantBody>) -> Result<Json<Value>> {
    // L'interface affiche des espaces insécables, absentes du contenu.
    let label = body.label.replace('\u{a0}', " ");
    let label = bank::entry(&body.topic, &label).ok_or(ApiError::NotFound)?;
    let row = json!({ "topic": body.topic, "label": label });
    let _: Vec<Value> =
        user.db.insert("doc_requests?on_conflict=topic,label", &row, "merge-duplicates").await?;
    Ok(Json(json!({ "ok": true })))
}

async fn unwant(user: User, Path(id): Path<i64>) -> Result<Json<Value>> {
    let _: Vec<Value> = user.db.delete(&format!("doc_requests?id=eq.{id}")).await?;
    Ok(Json(json!({ "ok": true })))
}

/// Signalements en attente, avec l'énoncé pour les comprendre sans chercher.
async fn admin_reports(user: User) -> Result<Json<Value>> {
    let mut rows: Vec<Value> = user.db.rpc("admin_reports", &json!({})).await?;
    for row in &mut rows {
        row["stem"] = json!(row["question_id"].as_str().and_then(bank::get).map(|q| &q.stem));
    }
    Ok(Json(json!(rows)))
}

async fn admin_resolve(user: User, Path(id): Path<i64>) -> Result<Json<Value>> {
    admin::act(&user.db, "admin_resolve", json!({ "report": id })).await.map(Json)
}

/// Toutes les FAQ d'un coup, pour chercher dedans sans autre appel.
async fn faq(user: User) -> Result<Json<Value>> {
    let marked = cards::marked(&learned(&user.db, user.cert).await?);
    let list = bank::topics(user.cert).map(|t| {
        json!({
            "id": t.id, "name": t.name, "group": t.group, "keywords": t.keywords,
            "faq": bank::checked_faq(&t.id), "marked": marked.iter().any(|m| m.id == t.id),
        })
    });
    Ok(Json(list.collect()))
}

/// Les énoncés seulement : le titre d'une question donne souvent la réponse.
async fn topic(user: User, Path(id): Path<String>) -> Result<Json<Value>> {
    let topic = bank::topic(&id).ok_or(ApiError::NotFound)?;
    let (reviews, learned) = tokio::try_join!(reviews(&user.db, user.cert), learned(&user.db, user.cert))?;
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
    let (previous, next) = bank::around(&topic.id);
    let link = |t: Option<&bank::Topic>| t.map(|t| json!({ "id": t.id, "name": t.name }));
    Ok(Json(json!({
        "id": topic.id, "name": topic.name, "previous": link(previous), "next": link(next), "questions": questions, "faq": bank::checked_faq(&topic.id),
        "marked": cards::marked(&learned).iter().any(|m| m.id == topic.id),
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
    let (reviews, exam) = tokio::try_join!(reviews(&user.db, q.cert()), exam_date(&user.db, q.cert()))?;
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

#[derive(Deserialize)]
struct ProfileBody {
    exam_date: Option<NaiveDate>,
}

async fn save_profile(user: User, Json(body): Json<ProfileBody>) -> Result<Json<Value>> {
    let row = json!({ user.cert.date_column(): body.exam_date });
    let _: Vec<Value> =
        user.db.insert("profiles?on_conflict=user_id", &row, "merge-duplicates").await?;
    // Les révisions déjà planifiées après l'examen sont ramenées à la veille.
    if let Some(eve) = body.exam_date.and_then(|d| d.pred_opt()).filter(|d| *d > user.today) {
        let sooner = json!({ "due_on": eve });
        let (reviews, learning) = (
            format!("reviews?due_on=gt.{eve}&{}", user.cert.filters().0),
            format!("learning?due_on=gt.{eve}&{}", user.cert.filters().1),
        );
        let _: (Vec<Value>, Vec<Value>) = tokio::try_join!(
            user.db.update(&reviews, &sooner),
            user.db.update(&learning, &sooner),
        )?;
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
    cert: Cert,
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
        out["cert"] = json!(self.cert);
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
    let rows: Vec<Exam> = user.db.select(&format!("exams?cert=eq.{}&order=started_at.desc&limit=20", user.cert.name())).await?;
    Ok(Json(rows.iter().map(Exam::summary).collect()))
}

/// Les questions des examens déjà rendus.
async fn past_questions(db: &Db, cert: Cert) -> Result<Vec<String>> {
    #[derive(Deserialize)]
    struct Past {
        question_ids: Vec<String>,
    }
    let rows: Vec<Past> = db.select(&format!("exams?select=question_ids&cert=eq.{}&submitted_at=not.is.null", cert.name())).await?;
    Ok(rows.into_iter().flat_map(|p| p.question_ids).collect())
}

/// Le prochain examen complet : combien de questions jamais vues, donc quel crédit donner à la note.
/// `full` et `short` : la banque a de quoi composer ce format en entier.
async fn next_exam(user: User) -> Result<Json<Value>> {
    let (reviews, past) = tokio::try_join!(reviews(&user.db, user.cert), past_questions(&user.db, user.cert))?;
    let seen = select::times_seen(&reviews, &past);
    let exam = select::full_exam(user.cert, &seen, &mut fastrand::Rng::new());
    let fresh = exam.iter().filter(|q| !seen.contains_key(q.id.as_str())).count();
    let short = select::mixed(user.cert, user.cert.short_mix(), &seen, &mut fastrand::Rng::new());
    Ok(Json(json!({
        "fresh": fresh,
        "total": exam.len(),
        "full": exam.len() == user.cert.exam_mix().iter().sum::<usize>(),
        "short": short.len() == user.cert.short_mix().iter().sum::<usize>(),
    })))
}

#[derive(Deserialize)]
struct StartQuery {
    #[serde(default)]
    short: bool,
}

async fn start_exam(user: User, Query(query): Query<StartQuery>) -> Result<Json<Value>> {
    let open: Vec<Exam> = user.db.select(&format!("exams?cert=eq.{}&submitted_at=is.null", user.cert.name())).await?;
    if let Some(exam) = open.first() {
        return Ok(Json(exam.detail()));
    }
    let (reviews, past) = tokio::try_join!(reviews(&user.db, user.cert), past_questions(&user.db, user.cert))?;
    let (seen, mut rng) = (select::times_seen(&reviews, &past), fastrand::Rng::new());
    let (picked, mix) = match query.short {
        true => (select::mixed(user.cert, user.cert.short_mix(), &seen, &mut rng), user.cert.short_mix()),
        false => (select::full_exam(user.cert, &seen, &mut rng), user.cert.exam_mix()),
    };
    if picked.len() < mix.iter().sum() {
        return Err(ApiError::Bad("Pas encore assez de questions pour cet examen."));
    }
    let ids: Vec<_> = picked.into_iter().map(|q| q.id.as_str()).collect();
    let deadline = Utc::now() + TimeDelta::minutes(user.cert.minutes(query.short));
    let body = json!({ "cert": user.cert, "question_ids": ids, "deadline": deadline });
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
    let (points, by_domain) = score::grade_exam(exam.cert, &exam.question_ids, &exam.answers);
    let patch = json!({ "submitted_at": Utc::now(), "score": points, "by_domain": by_domain });
    let path = format!("exams?id=eq.{}&submitted_at=is.null", exam.id);
    let rows: Vec<Exam> = user.db.update(&path, &patch).await?;
    let Some(done) = rows.first() else {
        // Rendu au même moment depuis un autre onglet.
        return Ok(Json(load_exam(&user.db, &id).await?.detail()));
    };

    // Les questions répondues alimentent la révision ; les blanches restent nouvelles.
    let (reviews, date) = tokio::try_join!(reviews(&user.db, exam.cert), exam_date(&user.db, exam.cert))?;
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
            cert: Cert::Sap,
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
    fn each_certification_has_a_sample_question() {
        for cert in Cert::ALL {
            let (_, id) = SAMPLES.iter().find(|(c, _)| *c == cert).unwrap();
            let q = bank::get(id).unwrap();
            assert_eq!(q.cert(), cert);
            assert_eq!(q.correct_ids().len(), 1);
            assert!(q.case().is_none(), "{id} : une étude de cas est trop longue ici");
            let fr = &FRENCH[*id];
            assert!(fr.clues.iter().all(|c| fr.stem.contains(c)), "{id} : indice absent de l'énoncé français");
            assert_eq!(fr.options.len(), q.options.len());
            assert!(q.options.iter().all(|o| fr.options.contains_key(&o.id)), "{id} : option sans traduction");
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
