//! Choix des questions : session du jour, domaine, sujet, examen blanc.
use crate::{
    bank::{self, Question},
    cert::Cert,
    score::domain_states,
    store::Review,
};
use chrono::NaiveDate;
use fastrand::Rng;
use std::collections::{HashMap, HashSet};

/// Les révisions dues d'abord (la moitié au plus s'il reste du neuf), puis des questions
/// nouvelles tirées surtout dans les domaines faibles, puis le reste.
pub fn session(
    cert: Cert,
    reviews: &[Review],
    today: NaiveDate,
    in_scope: impl Fn(&Question) -> bool,
    size: usize,
    rng: &mut Rng,
) -> Vec<&'static Question> {
    let mut known: Vec<(&Review, &'static Question)> = reviews
        .iter()
        .filter_map(|r| bank::get(&r.question_id).map(|q| (r, q)))
        .filter(|(_, q)| q.cert() == cert && in_scope(q))
        .collect();
    rng.shuffle(&mut known);
    known.sort_by_key(|(r, _)| (r.due_on, r.level));
    let (due, later): (Vec<_>, Vec<_>) = known.into_iter().partition(|(r, _)| r.due_on <= today);

    let seen: HashSet<&str> = reviews.iter().map(|r| r.question_id.as_str()).collect();
    let mut fresh: Vec<_> =
        bank::questions(cert).filter(|q| in_scope(q) && !q.reserved() && !seen.contains(q.id.as_str())).collect();
    rng.shuffle(&mut fresh);

    let mut due = due.into_iter().map(|(_, q)| q);
    let mut picked: Vec<_> = due.by_ref().take(size.div_ceil(2)).collect();

    let need: HashMap<u8, f64> = domain_states(cert, reviews)
        .iter()
        .map(|s| (s.domain, s.weight * (1.05 - s.mastery as f64 / 100.0)))
        .collect();
    while picked.len() < size && !fresh.is_empty() {
        let open: Vec<u8> =
            cert.domains().filter(|d| fresh.iter().any(|q| q.domain == *d)).collect();
        let mut roll = rng.f64() * open.iter().map(|d| need[d]).sum::<f64>();
        let chosen = open
            .iter()
            .copied()
            .find(|d| {
                roll -= need[d];
                roll <= 0.0
            })
            .unwrap_or(open[0]);
        let at = fresh.iter().position(|q| q.domain == chosen).unwrap();
        picked.push(fresh.swap_remove(at));
    }
    let rest = due.chain(later.into_iter().map(|(_, q)| q));
    let missing = size.saturating_sub(picked.len());
    picked.extend(rest.take(missing));
    rng.shuffle(&mut picked);
    picked
}

/// Questions à revoir aujourd'hui, les plus en retard d'abord. Une session au plus.
pub fn due(reviews: &[Review], today: NaiveDate) -> Vec<&'static Question> {
    let mut list: Vec<_> = reviews
        .iter()
        .filter(|r| r.due_on <= today)
        .filter_map(|r| bank::get(&r.question_id).map(|q| (r, q)))
        .collect();
    list.sort_by_key(|(r, _)| (r.due_on, r.level));
    list.into_iter().map(|(_, q)| q).take(10).collect()
}

/// Combien de fois chaque question a été vue. Une question laissée sans réponse dans un examen
/// rendu n'est pas dans les révisions, mais sa correction a été montrée.
pub fn times_seen<'a>(reviews: &'a [Review], past_exams: &'a [String]) -> HashMap<&'a str, u32> {
    let mut seen: HashMap<&str, u32> = past_exams.iter().map(|id| (id.as_str(), 1)).collect();
    seen.extend(reviews.iter().map(|r| (r.question_id.as_str(), r.seen)));
    seen
}

/// Format court et test de niveau : les questions d'entraînement jamais vues d'abord, puis les moins vues.
pub fn mixed(cert: Cert, mix: &[usize], seen: &HashMap<&str, u32>, rng: &mut Rng) -> Vec<&'static Question> {
    draw(cert, mix, seen, rng, |q| !q.reserved())
}

/// Examen complet : de même, mais les questions réservées passent devant.
pub fn full_exam(cert: Cert, seen: &HashMap<&str, u32>, rng: &mut Rng) -> Vec<&'static Question> {
    draw(cert, cert.exam_mix(), seen, rng, |_| true)
}

fn draw(
    cert: Cert,
    mix: &[usize],
    seen: &HashMap<&str, u32>,
    rng: &mut Rng,
    allowed: impl Fn(&Question) -> bool,
) -> Vec<&'static Question> {
    let mut out = Vec::with_capacity(mix.iter().sum());
    for (domain, count) in cert.domains().zip(mix) {
        let mut pool: Vec<_> = bank::questions(cert).filter(|q| q.domain == domain && allowed(q)).collect();
        rng.shuffle(&mut pool);
        pool.sort_by_key(|q| (seen.get(q.id.as_str()).copied().unwrap_or(0), !q.reserved()));
        out.extend(pool.into_iter().take(*count));
    }
    rng.shuffle(&mut out);
    out
}

/// Ordre des options stable pour une même graine (reprise d'un examen).
pub fn option_order(q: &Question, seed: &str) -> Vec<usize> {
    let hash = seed
        .bytes()
        .chain(q.id.bytes())
        .fold(0xcbf2_9ce4_8422_2325_u64, |h, b| (h ^ b as u64).wrapping_mul(0x0100_0000_01b3));
    let mut order: Vec<usize> = (0..q.options.len()).collect();
    Rng::with_seed(hash).shuffle(&mut order);
    order
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::cert::Cert::Sap;

    /// La banque AWS.
    static BANK: std::sync::LazyLock<Vec<&'static Question>> = std::sync::LazyLock::new(|| bank::questions(Sap).collect());

    fn review(q: &Question, level: u8, due: &str) -> Review {
        Review {
            question_id: q.id.clone(),
            level,
            due_on: due.parse().unwrap(),
            seen: 1,
            correct: 0,
            last_correct: false,
        }
    }

    fn unique(list: &[&Question]) -> usize {
        list.iter().map(|q| &q.id).collect::<HashSet<_>>().len()
    }

    #[test]
    fn exam_follows_official_weights() {
        let none = HashMap::new();
        for (mix, size, e) in [
            (Sap.exam_mix(), 75, full_exam(Sap, &none, &mut Rng::with_seed(1))),
            (Sap.short_mix(), 25, mixed(Sap, Sap.short_mix(), &none, &mut Rng::with_seed(1))),
            (Sap.level_mix(), 10, mixed(Sap, Sap.level_mix(), &none, &mut Rng::with_seed(1))),
        ] {
            assert_eq!((e.len(), unique(&e)), (size, size));
            for (d, n) in Sap.domains().zip(mix) {
                assert_eq!(e.iter().filter(|q| q.domain == d).count(), *n);
            }
        }
    }

    #[test]
    fn session_brings_back_due_questions_and_keeps_room_for_new_ones() {
        let today = "2026-12-23".parse().unwrap();
        let reviews: Vec<_> = BANK.iter().take(20).map(|q| review(q, 0, "2026-12-22")).collect();
        let s = session(Sap, &reviews, today, |_| true, 10, &mut Rng::with_seed(2));
        let old = s.iter().filter(|q| reviews.iter().any(|r| r.question_id == q.id)).count();
        assert_eq!((s.len(), unique(&s), old), (10, 10, 5));
    }

    #[test]
    fn exams_avoid_questions_already_seen() {
        let mut reviews: Vec<Review> = Vec::new();
        for seed in 0..3 {
            let e = mixed(Sap, Sap.short_mix(), &times_seen(&reviews, &[]), &mut Rng::with_seed(seed));
            assert!(e.iter().all(|q| reviews.iter().all(|r| r.question_id != q.id)));
            reviews.extend(e.iter().map(|q| review(q, 1, "2026-12-27")));
        }
        // Tout a été vu : les moins vues passent devant.
        let all: Vec<_> = BANK
            .iter()
            .filter(|q| !q.reserved())
            .enumerate()
            .map(|(i, q)| Review { seen: 1 + (i % 2) as u32, ..review(q, 1, "2026-12-27") })
            .collect();
        let e = mixed(Sap, Sap.level_mix(), &times_seen(&all, &[]), &mut Rng::with_seed(9));
        assert!(e.iter().all(|q| all.iter().any(|r| r.question_id == q.id && r.seen == 1)));
    }

    #[test]
    fn reserved_questions_first_appear_in_a_full_exam() {
        let today = "2026-12-23".parse().unwrap();
        let none = HashMap::new();
        for seed in 0..50 {
            let rng = &mut Rng::with_seed(seed);
            assert!(session(Sap, &[], today, |_| true, 10, rng).iter().all(|q| !q.reserved()));
            assert!(mixed(Sap, Sap.short_mix(), &none, rng).iter().all(|q| !q.reserved()));
            assert!(full_exam(Sap, &none, rng).iter().all(|q| q.reserved()));
        }
        // Tout l'entraînement est vu : même un court ne touche pas à la réserve.
        let all: Vec<_> = BANK.iter().filter(|q| !q.reserved()).map(|q| review(q, 1, "2026-12-27")).collect();
        assert!(session(Sap, &all, today, |_| true, 10, &mut Rng::with_seed(1)).iter().all(|q| !q.reserved()));
        assert!(mixed(Sap, Sap.short_mix(), &times_seen(&all, &[]), &mut Rng::with_seed(1)).iter().all(|q| !q.reserved()));
    }

    #[test]
    fn three_full_exams_never_repeat_a_question() {
        // Rendus sans aucune réponse : rien dans les révisions, mais les corrections ont été lues.
        let mut past: Vec<String> = vec![];
        for seed in 0..3 {
            let exam = full_exam(Sap, &times_seen(&[], &past), &mut Rng::with_seed(seed));
            assert!(exam.len() == 75 && exam.iter().all(|q| q.reserved() && !past.contains(&q.id)));
            past.extend(exam.iter().map(|q| q.id.clone()));
        }
    }

    #[test]
    fn session_is_full_even_when_everything_was_seen() {
        let today = "2026-12-23".parse().unwrap();
        let reviews: Vec<_> = BANK.iter().map(|q| review(q, 3, "2027-01-15")).collect();
        let s = session(Sap, &reviews, today, |_| true, 10, &mut Rng::with_seed(3));
        assert_eq!((s.len(), unique(&s)), (10, 10));
        let s = session(Sap, &[], today, |q| q.domain == 3, 10, &mut Rng::with_seed(3));
        assert!(s.len() == 10 && s.iter().all(|q| q.domain == 3));
    }

    #[test]
    fn topic_session_stays_on_topic() {
        let today = "2026-12-23".parse().unwrap();
        for t in bank::topics(Sap) {
            let on_topic = |q: &Question| t.questions.contains(&q.id);
            let s = session(Sap, &[], today, on_topic, 10, &mut Rng::with_seed(4));
            assert_eq!((s.len(), unique(&s)), (t.questions.len().min(10), s.len()), "{}", t.id);
            assert!(s.iter().all(|q| on_topic(q)), "{}", t.id);
        }
    }

    #[test]
    fn weak_domains_come_up_more_often() {
        let today = "2026-12-23".parse().unwrap();
        // Moitié du domaine 1 acquise : le domaine 2, de même poids, doit dominer.
        let d1: Vec<_> = BANK.iter().filter(|q| q.domain == 1).collect();
        let strong: Vec<_> =
            d1.iter().take(d1.len() * 3 / 4).map(|q| review(q, 5, "2027-01-15")).collect();
        let (mut one, mut two) = (0, 0);
        for seed in 0..200 {
            for q in session(Sap, &strong, today, |_| true, 10, &mut Rng::with_seed(seed)) {
                one += (q.domain == 1) as u32;
                two += (q.domain == 2) as u32;
            }
        }
        assert!(two > one * 2, "d1={one} d2={two}");
    }

    #[test]
    fn option_order_is_stable_per_exam() {
        let q = BANK[0];
        assert_eq!(option_order(q, "a"), option_order(q, "a"));
        assert!((0..20).any(|i| option_order(q, &i.to_string()) != option_order(q, "a")));
    }
}
