//! Parcours d'apprentissage : les sujets dans l'ordre de `topics.json`, des bases vers l'avancé.
//! Le groupe d'un sujet est son chapitre.
use crate::{
    bank::{self, Topic},
    cards::{self, CARDS},
    cert::Cert,
    select,
    store::{Learned, Review},
};
use chrono::NaiveDate;
use serde::Serialize;
use std::collections::{HashMap, HashSet};

#[derive(Debug, Clone, Copy, PartialEq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum State {
    New,
    Started,
    Done,
    /// Le but était atteint, puis des erreurs l'ont fait redescendre.
    Review,
}

/// Les trois temps d'une étape.
#[derive(Debug, Clone, Copy, PartialEq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Stage {
    Read,
    Memorize,
    Train,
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
    pub read: bool,
    /// Cartes sues, et combien il en faut pour passer aux questions.
    pub known: usize,
    pub cards: usize,
    /// Ce qu'il reste à faire en premier.
    pub stage: Stage,
}

#[derive(Debug, Serialize)]
pub struct Chapter {
    pub name: &'static str,
    pub steps: Vec<Step>,
}

fn step(topic: &'static Topic, reviews: &HashMap<&str, &Review>, learned: &HashSet<&str>) -> Step {
    let seen: Vec<_> = topic.questions.iter().filter_map(|id| reviews.get(id.as_str())).collect();
    let right = seen.iter().filter(|r| r.last_correct).count();
    let once = seen.iter().filter(|r| r.correct > 0).count();
    let total = topic.questions.len();
    let goal = (total * 3).div_ceil(4);
    let read = learned.contains(cards::read_id(&topic.id).as_str());
    let known = CARDS[topic.id.as_str()].iter().filter(|c| learned.contains(c.id.as_str())).count();
    let state = match () {
        _ if right >= goal => State::Done,
        _ if once >= goal => State::Review,
        _ if !seen.is_empty() || read || known > 0 => State::Started,
        _ => State::New,
    };
    let stage = match state {
        // Le contenu a déjà été appris : on revient aux questions ratées.
        State::Done | State::Review => Stage::Train,
        _ if !read => Stage::Read,
        _ if known < cards::GOAL => Stage::Memorize,
        _ => Stage::Train,
    };
    Step { id: &topic.id, name: &topic.name, total, right, goal, state, read, known, cards: cards::GOAL, stage }
}

pub fn chapters(cert: Cert, reviews: &[Review], learned: &[Learned]) -> Vec<Chapter> {
    let learned: HashSet<_> = learned.iter().filter(|l| l.known).map(|l| l.item_id.as_str()).collect();
    let reviews: HashMap<_, _> = reviews.iter().map(|r| (r.question_id.as_str(), r)).collect();
    let topics: Vec<_> = bank::topics(cert).collect();
    topics
        .chunk_by(|a, b| a.group == b.group)
        .map(|topics| Chapter {
            name: &topics[0].group,
            steps: topics.iter().map(|t| step(t, &reviews, &learned)).collect(),
        })
        .collect()
}

/// Le programme du jour : réviser d'abord, puis avancer dans le parcours.
#[derive(Debug, Serialize)]
pub struct Plan {
    /// Cartes et questions à revoir, une série au plus de chaque.
    pub cards: usize,
    pub questions: usize,
    pub next: Option<Step>,
    pub done: usize,
    pub total: usize,
}

pub fn plan(cert: Cert, reviews: &[Review], learned: &[Learned], today: NaiveDate) -> Plan {
    let steps: Vec<_> = chapters(cert, reviews, learned).into_iter().flat_map(|c| c.steps).collect();
    Plan {
        cards: cards::due(learned, today).len(),
        questions: select::due(reviews, today).len(),
        done: steps.iter().filter(|s| s.state == State::Done).count(),
        total: steps.len(),
        next: steps.into_iter().find(|s| s.state != State::Done),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::cert::Cert::Sap;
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
        let all = chapters(Sap, reviews, &[]);
        all.iter().flat_map(|c| &c.steps).find(|s| s.id == topic).unwrap().state
    }

    #[test]
    fn every_topic_is_one_step() {
        let all = chapters(Sap, &[], &[]);
        let names: HashSet<_> = all.iter().map(|c| c.name).collect();
        assert_eq!((all.len(), names.len()), (7, 7), "un chapitre est coupé en deux");
        assert_eq!(all.iter().map(|c| c.steps.len()).sum::<usize>(), bank::topics(Sap).count());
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

    fn today() -> NaiveDate {
        "2026-12-25".parse().unwrap()
    }

    #[test]
    fn plan_points_to_the_first_open_step() {
        let start = plan(Sap, &[], &[], today());
        assert_eq!((start.done, start.total, start.cards, start.questions), (0, 32, 0, 0));
        assert_eq!(start.next.unwrap().id, "iam");

        let iam = answered("iam", &[(true, true); 40]);
        assert_eq!(plan(Sap, &iam, &[], today()).next.unwrap().id, "organizations");

        let all: Vec<_> = bank::topics(Sap).flat_map(|t| answered(&t.id, &[(true, true); 40])).collect();
        let end = plan(Sap, &all, &[], today());
        assert_eq!(end.done, 32);
        assert!(end.next.is_none());
        // Tout est dû le lendemain, mais une série reste courte.
        assert_eq!(plan(Sap, &all, &[], "2026-12-26".parse().unwrap()).questions, 10);
    }

    #[test]
    fn a_step_is_read_then_memorized_then_practised() {
        let stage = |learned: &[Learned]| plan(Sap, &[], learned, today()).next.unwrap().stage;
        let mut learned = vec![];
        assert_eq!(stage(&learned), Stage::Read);
        learned.push(cards::learn(&cards::read_id("iam"), None, true, today(), None));
        assert_eq!(stage(&learned), Stage::Memorize);
        for (i, card) in CARDS["iam"].iter().take(cards::GOAL + 1).enumerate() {
            // La première carte est ratée : elle ne compte pas.
            learned.push(cards::learn(&card.id, None, i > 0, today(), None));
            assert_eq!(stage(&learned), if i < cards::GOAL { Stage::Memorize } else { Stage::Train });
        }
        assert_eq!(plan(Sap, &[], &learned, today()).next.unwrap().state, State::Started);
    }
}
