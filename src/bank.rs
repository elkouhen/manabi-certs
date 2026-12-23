//! Banque de questions, embarquée dans le binaire.
use serde::{Deserialize, Serialize};
use std::{collections::HashMap, sync::LazyLock};

/// Poids officiels des domaines SAP-C03, en pourcentage.
pub const WEIGHTS: [u32; 5] = [25, 25, 15, 15, 20];
pub const DOMAINS: [u8; 5] = [1, 2, 3, 4, 5];

#[derive(Debug, Clone, Deserialize, Serialize)]
pub struct Opt {
    pub id: String,
    pub text: String,
    pub ok: bool,
    /// Pourquoi cette option est bonne ou mauvaise (français).
    pub why: String,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
pub struct Question {
    pub id: String,
    pub domain: u8,
    pub task: String,
    pub topic: String,
    pub stem: String,
    pub options: Vec<Opt>,
    /// L'idée à retenir (français).
    pub takeaway: String,
    pub doc: String,
}

impl Question {
    pub fn correct_ids(&self) -> Vec<&str> {
        self.options.iter().filter(|o| o.ok).map(|o| o.id.as_str()).collect()
    }

    /// Tout ou rien, comme à l'examen.
    pub fn grade(&self, selected: &[String]) -> bool {
        let mut chosen: Vec<&str> = selected.iter().map(String::as_str).collect();
        chosen.sort_unstable();
        chosen.dedup();
        let mut right = self.correct_ids();
        right.sort_unstable();
        chosen == right
    }
}

pub static BANK: LazyLock<Vec<Question>> = LazyLock::new(|| {
    [
        include_str!("../questions/d1.json"),
        include_str!("../questions/d2.json"),
        include_str!("../questions/d3.json"),
        include_str!("../questions/d4.json"),
        include_str!("../questions/d5.json"),
    ]
    .iter()
    .flat_map(|raw| serde_json::from_str::<Vec<Question>>(raw).expect("questions JSON valides"))
    .collect()
});

static INDEX: LazyLock<HashMap<&'static str, &'static Question>> =
    LazyLock::new(|| BANK.iter().map(|q| (q.id.as_str(), q)).collect());

pub fn get(id: &str) -> Option<&'static Question> {
    INDEX.get(id).copied()
}

pub fn domain_size(domain: u8) -> usize {
    BANK.iter().filter(|q| q.domain == domain).count()
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    #[test]
    fn every_question_is_well_formed() {
        let mut ids = HashSet::new();
        for q in BANK.iter() {
            assert!(ids.insert(&q.id), "id en double : {}", q.id);
            assert!(DOMAINS.contains(&q.domain), "{}", q.id);
            assert!(q.task.starts_with(&format!("{}.", q.domain)), "{} : tâche", q.id);
            assert!(q.doc.starts_with("https://docs.aws.amazon.com/"), "{} : doc", q.id);
            assert!(q.stem.len() > 80 && !q.takeaway.is_empty(), "{}", q.id);
            assert!(q.options.iter().all(|o| !o.text.is_empty() && !o.why.is_empty()), "{}", q.id);
            let option_ids: HashSet<_> = q.options.iter().map(|o| &o.id).collect();
            assert_eq!(option_ids.len(), q.options.len(), "{}", q.id);
            // Format officiel : 1 parmi 4, ou au moins 2 parmi 5 et plus.
            match q.correct_ids().len() {
                1 => {
                    assert_eq!(q.options.len(), 4, "{}", q.id);
                    assert!(!q.stem.contains("(Select"), "{}", q.id);
                }
                2 => {
                    assert!(q.options.len() >= 5, "{}", q.id);
                    assert!(q.stem.ends_with("(Select TWO.)"), "{}", q.id);
                }
                n => panic!("{} : {n} bonnes réponses", q.id),
            }
        }
    }

    #[test]
    fn bank_covers_a_full_exam_with_margin() {
        for (d, need) in DOMAINS.iter().zip(crate::select::EXAM_MIX) {
            assert!(domain_size(*d) >= need * 2, "domaine {d} : {} questions", domain_size(*d));
        }
    }

    #[test]
    fn correct_answer_is_not_given_away_by_length() {
        let single: Vec<_> = BANK.iter().filter(|q| q.correct_ids().len() == 1).collect();
        let longest = single
            .iter()
            .filter(|q| q.options.iter().max_by_key(|o| o.text.len()).unwrap().ok)
            .count();
        let share = longest * 100 / single.len().max(1);
        assert!(share <= 50, "la bonne réponse est la plus longue dans {share} % des cas");
    }

    #[test]
    fn grading_is_all_or_nothing() {
        let q = BANK.iter().find(|q| q.correct_ids().len() == 2).unwrap();
        let right: Vec<String> = q.correct_ids().iter().map(|s| s.to_string()).collect();
        assert!(q.grade(&right));
        assert!(q.grade(&[right[1].clone(), right[0].clone(), right[0].clone()]));
        assert!(!q.grade(&right[..1]));
        assert!(!q.grade(&[]));
    }
}
