//! Parcours d'apprentissage : les sujets dans un ordre fixe, des bases vers l'avancé.
use crate::{
    bank::{self, Topic},
    store::Review,
};
use serde::Serialize;
use std::collections::HashMap;

pub const CHAPTERS: [(&str, &[&str]); 7] = [
    ("Fondations", &["iam", "organizations", "vpc", "ec2", "s3"]),
    ("Réseau avancé", &["elb", "dns", "cloudfront", "transit-gateway", "hybride"]),
    ("Données", &["stockage", "rds", "dynamodb", "analytique"]),
    ("Applications", &["lambda", "conteneurs", "messagerie", "step-functions"]),
    (
        "Sécurité et exploitation",
        &["kms", "detection", "audit", "cloudformation", "cicd", "cloudwatch", "systems-manager"],
    ),
    ("Coûts, résilience et migration", &["couts", "reprise", "migration"]),
    ("Intelligence artificielle", &["bedrock", "agents", "sagemaker"]),
];

#[derive(Debug, Clone, Copy, PartialEq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum State {
    New,
    Started,
    Done,
    /// Le but était atteint, puis des erreurs l'ont fait redescendre.
    Review,
}

#[derive(Debug, Serialize)]
pub struct Step {
    pub id: &'static str,
    pub name: &'static str,
    pub total: usize,
    pub right: usize,
    /// Réussites à atteindre : trois questions sur quatre.
    pub goal: usize,
    pub state: State,
}

#[derive(Debug, Serialize)]
pub struct Chapter {
    pub name: &'static str,
    pub steps: Vec<Step>,
}

fn step(topic: &'static Topic, reviews: &HashMap<&str, &Review>) -> Step {
    let seen: Vec<_> = topic.questions.iter().filter_map(|id| reviews.get(id.as_str())).collect();
    let right = seen.iter().filter(|r| r.last_correct).count();
    let once = seen.iter().filter(|r| r.correct > 0).count();
    let total = topic.questions.len();
    let goal = (total * 3).div_ceil(4);
    let state = match () {
        _ if right >= goal => State::Done,
        _ if once >= goal => State::Review,
        _ if !seen.is_empty() => State::Started,
        _ => State::New,
    };
    Step { id: &topic.id, name: &topic.name, total, right, goal, state }
}

pub fn chapters(reviews: &[Review]) -> Vec<Chapter> {
    let reviews: HashMap<_, _> = reviews.iter().map(|r| (r.question_id.as_str(), r)).collect();
    CHAPTERS
        .iter()
        .map(|(name, ids)| Chapter {
            name,
            steps: ids.iter().filter_map(|id| bank::topic(id)).map(|t| step(t, &reviews)).collect(),
        })
        .collect()
}

/// Pour l'accueil : étapes validées, et la première qui ne l'est pas.
#[derive(Debug, Serialize)]
pub struct Summary {
    pub done: usize,
    pub total: usize,
    pub next: Option<Step>,
}

pub fn summary(reviews: &[Review]) -> Summary {
    let steps: Vec<_> = chapters(reviews).into_iter().flat_map(|c| c.steps).collect();
    Summary {
        done: steps.iter().filter(|s| s.state == State::Done).count(),
        total: steps.len(),
        next: steps.into_iter().find(|s| s.state != State::Done),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    /// Révisions des premières questions d'un sujet : (déjà réussie, réussie la dernière fois).
    fn answered(topic: &str, results: &[(bool, bool)]) -> Vec<Review> {
        let ids = &bank::topic(topic).unwrap().questions;
        ids.iter()
            .zip(results)
            .map(|(id, &(once, last))| Review {
                question_id: id.clone(),
                level: last as u8,
                due_on: "2026-12-26".parse().unwrap(),
                seen: 2,
                correct: once as u32,
                last_correct: last,
            })
            .collect()
    }

    fn state_of(topic: &str, reviews: &[Review]) -> State {
        let all = chapters(reviews);
        all.iter().flat_map(|c| &c.steps).find(|s| s.id == topic).unwrap().state
    }

    #[test]
    fn every_topic_is_one_step() {
        let ids: Vec<_> = CHAPTERS.iter().flat_map(|c| c.1).copied().collect();
        let unique: HashSet<_> = ids.iter().copied().collect();
        assert_eq!(ids.len(), unique.len(), "sujet en double");
        assert_eq!(unique, bank::TOPICS.iter().map(|t| t.id.as_str()).collect());
    }

    #[test]
    fn three_out_of_four_validates_a_step() {
        // SageMaker a quatre questions.
        let ok = (true, true);
        assert_eq!(state_of("sagemaker", &[]), State::New);
        assert_eq!(state_of("sagemaker", &answered("sagemaker", &[(false, false)])), State::Started);
        assert_eq!(state_of("sagemaker", &answered("sagemaker", &[ok, ok])), State::Started);
        assert_eq!(state_of("sagemaker", &answered("sagemaker", &[ok, ok, ok])), State::Done);
    }

    #[test]
    fn a_validated_step_that_slips_is_to_review() {
        let slipped = answered("sagemaker", &[(true, true), (true, true), (true, false)]);
        assert_eq!(state_of("sagemaker", &slipped), State::Review);
    }

    #[test]
    fn summary_points_to_the_first_open_step() {
        let start = summary(&[]);
        assert_eq!((start.done, start.total), (0, 31));
        assert_eq!(start.next.unwrap().id, "iam");

        let iam = answered("iam", &[(true, true); 15]);
        assert_eq!(summary(&iam).next.unwrap().id, "organizations");

        let all: Vec<_> = bank::TOPICS.iter().flat_map(|t| answered(&t.id, &[(true, true); 40])).collect();
        let end = summary(&all);
        assert_eq!(end.done, 31);
        assert!(end.next.is_none());
    }
}
