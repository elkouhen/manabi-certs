//! Préparation par domaine, série de jours et note d'examen.
use crate::{
    bank,
    cert::Cert,
    srs,
    store::Review,
};
use chrono::NaiveDate;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;

pub const PASS: u32 = 750;

#[derive(Debug, Clone, Serialize)]
pub struct DomainState {
    pub domain: u8,
    /// En pourcentage : 17.5 pour certains domaines de PCA.
    pub weight: f64,
    pub total: usize,
    pub seen: usize,
    /// 0 à 100 : part du contenu du domaine maîtrisée.
    pub mastery: u32,
}

pub fn domain_states(cert: Cert, reviews: &[Review]) -> Vec<DomainState> {
    masteries(cert, reviews.iter().map(|r| (r.question_id.as_str(), r.level)))
}

/// État des domaines d'après le niveau de chaque question vue. L'examen ne compte pas :
/// ses questions réservées ne font pas partie de l'entraînement.
pub fn masteries<'a>(cert: Cert, levels: impl Iterator<Item = (&'a str, u8)>) -> Vec<DomainState> {
    let seen: Vec<_> = levels
        .filter_map(|(id, level)| Some((bank::get(id).filter(|q| !q.reserved() && q.cert() == cert)?.domain, srs::mastery(level))))
        .collect();
    cert.domains()
        .zip(cert.weights())
        .map(|(domain, &weight)| {
            let total = bank::domain_size(cert, domain);
            let mine: Vec<_> = seen.iter().filter(|(d, _)| *d == domain).map(|(_, m)| m).collect();
            let sum: f64 = mine.iter().copied().sum();
            DomainState {
                domain,
                weight: weight as f64 / 10.0,
                total,
                seen: mine.len(),
                mastery: (100.0 * sum / total.max(1) as f64).round() as u32,
            }
        })
        .collect()
}

pub fn overall(states: &[DomainState]) -> u32 {
    let tenths = |s: &DomainState| (s.weight * 10.0).round() as u32;
    states.iter().map(|s| s.mastery * tenths(s)).sum::<u32>().div_ceil(1000).min(100)
}

/// Un jour travaillé, et le nombre de questions faites.
#[derive(Debug, Clone, Deserialize)]
pub struct Day {
    pub day: NaiveDate,
    pub answers: u32,
}

/// Questions faites chaque jour sur sept jours. Le dernier est aujourd'hui.
pub fn week(days: &[Day], today: NaiveDate) -> [u32; 7] {
    std::array::from_fn(|i| {
        let ago = 6 - i as i64;
        days.iter().find(|d| (today - d.day).num_days() == ago).map_or(0, |d| d.answers)
    })
}

/// Jours consécutifs jusqu'à aujourd'hui, ou hier si rien n'est encore fait.
/// `days` est trié du plus récent au plus ancien.
pub fn streak(days: &[Day], today: NaiveDate) -> u32 {
    let past: Vec<_> = days.iter().map(|d| d.day).filter(|d| *d <= today).collect();
    let Some(&first) = past.first() else { return 0 };
    if (today - first).num_days() > 1 {
        return 0;
    }
    past.iter().enumerate().take_while(|(i, d)| (first - **d).num_days() == *i as i64).count() as u32
}

/// Révisions prévues sur sept jours. Le premier compte aussi les retards.
pub fn forecast(reviews: &[Review], today: NaiveDate) -> [u32; 7] {
    let mut days = [0; 7];
    for r in reviews.iter().filter(|r| bank::get(&r.question_id).is_some()) {
        if let Some(slot) = days.get_mut((r.due_on - today).num_days().max(0) as usize) {
            *slot += 1;
        }
    }
    days
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct DomainScore {
    pub domain: u8,
    pub correct: u32,
    pub total: u32,
}

/// Note estimée sur 100–1000 : AWS ne publie pas son barème, on interpole.
pub fn grade_exam(cert: Cert, ids: &[String], answers: &HashMap<String, Vec<String>>) -> (u32, Vec<DomainScore>) {
    let mut by: Vec<_> =
        cert.domains().map(|domain| DomainScore { domain, correct: 0, total: 0 }).collect();
    for q in ids.iter().filter_map(|id| bank::get(id)).filter(|q| q.cert() == cert) {
        let slot = &mut by[q.domain as usize - 1];
        slot.total += 1;
        slot.correct += answers.get(&q.id).is_some_and(|a| q.grade(a)) as u32;
    }
    let (ok, all) = by.iter().fold((0, 0), |(c, t), d| (c + d.correct, t + d.total));
    (100 + 900 * ok / all.max(1), by)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn days(list: &[&str]) -> Vec<Day> {
        list.iter().map(|d| Day { day: d.parse().unwrap(), answers: 4 }).collect()
    }

    #[test]
    fn streak_survives_until_end_of_day() {
        let today = "2026-12-23".parse().unwrap();
        assert_eq!(streak(&days(&["2026-12-23", "2026-12-22", "2026-12-21"]), today), 3);
        assert_eq!(streak(&days(&["2026-12-22", "2026-12-21"]), today), 2);
        assert_eq!(streak(&days(&["2026-12-21"]), today), 0);
        assert_eq!(streak(&days(&["2026-12-23", "2026-12-21"]), today), 1);
        assert_eq!(streak(&[], today), 0);
    }

    #[test]
    fn week_ends_today_and_keeps_empty_days() {
        let today = "2026-12-23".parse().unwrap();
        assert_eq!(week(&days(&["2026-12-23", "2026-12-21", "2026-12-17", "2026-12-16"]), today), [4, 0, 0, 0, 4, 0, 4]);
        assert_eq!(week(&[], today), [0; 7]);
    }

    #[test]
    fn exam_score_spans_the_official_scale() {
        let ids: Vec<String> = bank::BANK.iter().take(10).map(|q| q.id.clone()).collect();
        assert_eq!(grade_exam(Cert::Sap, &ids, &HashMap::new()).0, 100);
        let all: HashMap<_, _> = ids
            .iter()
            .map(|id| {
                let right = bank::get(id).unwrap().correct_ids();
                (id.clone(), right.iter().map(|s| s.to_string()).collect())
            })
            .collect();
        assert_eq!(grade_exam(Cert::Sap, &ids, &all).0, 1000);
    }

    #[test]
    fn forecast_covers_a_week_and_gathers_late_reviews() {
        let due = ["2026-12-20", "2026-12-23", "2026-12-24", "2026-12-29", "2026-12-30"];
        let reviews: Vec<_> = due
            .iter()
            .zip(bank::BANK.iter())
            .map(|(day, q)| Review {
                question_id: q.id.clone(),
                level: 1,
                due_on: day.parse().unwrap(),
                seen: 1,
                correct: 1,
                last_correct: true,
            })
            .collect();
        assert_eq!(forecast(&reviews, "2026-12-23".parse().unwrap()), [2, 1, 0, 0, 0, 0, 1]);
    }

    #[test]
    fn mastery_is_zero_without_work_and_full_at_top_box() {
        assert_eq!(overall(&domain_states(Cert::Sap, &[])), 0);
        let all: Vec<_> = bank::BANK
            .iter()
            .map(|q| Review {
                question_id: q.id.clone(),
                level: 5,
                due_on: "2026-12-23".parse().unwrap(),
                seen: 5,
                correct: 5,
                last_correct: true,
            })
            .collect();
        assert_eq!(overall(&domain_states(Cert::Sap, &all)), 100);
        // Savoir AWS ne prépare pas à Google Cloud.
        let aws: Vec<_> = all.into_iter().filter(|r| Cert::of_question(&r.question_id) == Cert::Sap).collect();
        assert_eq!(overall(&domain_states(Cert::Pca, &aws)), 0);
        assert_eq!(domain_states(Cert::Pca, &aws).len(), 6);
    }
}
