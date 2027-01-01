//! Cartes à retourner, tirées de la FAQ, et leur révision espacée.
use crate::{
    bank::{self, FAQ, Part, TOPICS},
    srs,
    store::Learned,
};
use chrono::NaiveDate;
use serde::Serialize;
use std::collections::{HashMap, HashSet};
use std::sync::LazyLock;

/// Cartes par série.
pub const ROUND: usize = 10;
/// Cartes à savoir pour passer aux questions d'un sujet.
pub const GOAL: usize = 10;

#[derive(Debug, Clone, Copy, PartialEq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Kind {
    Question,
    Number,
    Architecture,
}

#[derive(Debug, Serialize)]
pub struct Card {
    pub id: String,
    pub topic: &'static str,
    pub name: &'static str,
    pub kind: Kind,
    pub front: &'static str,
    /// Une ligne par élément : plusieurs pour une architecture.
    pub back: Vec<&'static str>,
}

fn hash(text: &str) -> String {
    let hash = text
        .bytes()
        .fold(0xcbf2_9ce4_8422_2325_u64, |h, b| (h ^ b as u64).wrapping_mul(0x0100_0000_01b3));
    format!("{hash:016x}")
}

/// L'identifiant suit le texte : réordonner la FAQ ne mélange pas les progrès.
pub fn card_id(topic: &str, text: &str) -> String {
    format!("{topic}:{}", hash(text))
}

/// Une notion de la FAQ. Elle n'a pas de carte : l'élève la coche, et elle ne se révise pas.
pub fn notion_id(topic: &str, name: &str) -> String {
    format!("{topic}:n-{}", hash(name))
}

/// Marque « j'ai lu l'essentiel » d'un sujet.
pub fn read_id(topic: &str) -> String {
    format!("{topic}:lu")
}

/// Marque « à retravailler » qu'un élève pose lui-même sur un sujet.
pub fn mark_id(topic: &str) -> String {
    format!("{topic}:retravailler")
}

/// Sujets marqués « à retravailler », dans l'ordre du parcours.
pub fn marked(learned: &[Learned]) -> Vec<&'static bank::Topic> {
    let is_marked = |t: &&bank::Topic| learned.iter().any(|l| l.known && l.item_id == mark_id(&t.id));
    TOPICS.iter().filter(is_marked).collect()
}

/// Cartes par sujet. Les comparatifs dominent, mêlés aux chiffres et aux architectures.
pub static CARDS: LazyLock<HashMap<&'static str, Vec<Card>>> = LazyLock::new(|| {
    TOPICS.iter().map(|t| (t.id.as_str(), deck(t))).collect()
});

fn deck(t: &'static bank::Topic) -> Vec<Card> {
    let card = |kind, front: &'static str, back: Vec<&'static str>| Card {
        id: card_id(&t.id, front),
        topic: &t.id,
        name: &t.name,
        kind,
        front,
        back,
    };
    let faq = &FAQ[&t.id];
    let (choose, other): (Vec<_>, Vec<_>) = faq
        .items
        .iter()
        .map(|i| (i.part, card(Kind::Question, &i.q, vec![&i.a])))
        .partition(|(part, _)| *part == Part::Choisir);
    let strip = |list: Vec<(Part, Card)>| list.into_iter().map(|(_, c)| c).collect::<Vec<_>>().into_iter();
    let mut choose = strip(choose);
    let mut other = strip(other);
    let mut numbers = faq.numbers.iter().map(|n| card(Kind::Number, &n.what, vec![&n.value]));
    let mut flows = faq
        .architectures
        .iter()
        .map(|a| card(Kind::Architecture, &a.name, a.flow.iter().map(String::as_str).collect()));
    let mut out = Vec::new();
    loop {
        let before = out.len();
        out.extend(choose.by_ref().take(2));
        out.extend(numbers.by_ref().take(1));
        out.extend(flows.by_ref().take(1));
        out.extend(other.by_ref().take(1));
        if out.len() == before {
            return out;
        }
    }
}

pub fn get(id: &str) -> Option<&'static Card> {
    CARDS.get(id.split(':').next()?)?.iter().find(|c| c.id == id)
}

static NOTIONS: LazyLock<HashSet<String>> = LazyLock::new(|| {
    FAQ.iter().flat_map(|(topic, faq)| faq.objects.iter().map(move |o| notion_id(topic, &o.name))).collect()
});

/// Un élément de la FAQ : une carte ou une notion.
fn in_faq(item: &str) -> bool {
    get(item).is_some() || NOTIONS.contains(item)
}

/// Un élément de la FAQ, ou une marque posée sur un sujet : lu, ou à retravailler.
pub fn exists(item: &str) -> bool {
    in_faq(item) || TOPICS.iter().any(|t| read_id(&t.id) == item || mark_id(&t.id) == item)
}

/// Les éléments de la FAQ d'un sujet que l'élève sait : cartes sues et notions cochées.
pub fn known(topic: &str, learned: &[Learned]) -> Vec<String> {
    let of_topic = |id: &str| id.split(':').next() == Some(topic);
    learned.iter().filter(|l| l.known && of_topic(&l.item_id) && in_faq(&l.item_id)).map(|l| l.item_id.clone()).collect()
}

fn is_due(l: &Learned, today: NaiveDate) -> bool {
    l.due_on.is_some_and(|d| d <= today) && get(&l.item_id).is_some()
}

/// Cartes à revoir aujourd'hui, les plus en retard d'abord.
pub fn due(learned: &[Learned], today: NaiveDate) -> Vec<&'static Card> {
    let mut list: Vec<_> = learned.iter().filter(|l| is_due(l, today)).collect();
    list.sort_by_key(|l| (l.due_on, l.level));
    list.into_iter().filter_map(|l| get(&l.item_id)).take(ROUND).collect()
}

/// Une série sur un sujet : jamais vues, puis ratées, puis les plus anciennes.
pub fn round(topic: &str, learned: &[Learned]) -> Vec<&'static Card> {
    let seen: HashMap<_, _> = learned.iter().map(|l| (l.item_id.as_str(), l)).collect();
    let mut deck: Vec<_> = CARDS.get(topic).into_iter().flatten().collect();
    // Tri stable : à rang égal, l'ordre pédagogique du paquet reste.
    deck.sort_by_key(|c| match seen.get(c.id.as_str()) {
        None => (0, None),
        Some(l) if !l.known => (1, None),
        Some(l) => (2, l.due_on),
    });
    deck.truncate(ROUND);
    deck
}

/// Suite donnée à une réponse. Une carte ne monte que d'un cran par jour : revoir dix fois
/// la même le même soir, ou un double envoi, ne la rend pas mieux sue.
pub fn learn(item: &str, old: Option<&Learned>, known: bool, today: NaiveDate, exam: Option<NaiveDate>) -> Learned {
    let mut new = Learned { item_id: item.to_string(), level: None, due_on: None, known, seen_on: today };
    if get(item).is_none() {
        return new;
    }
    let before = old.and_then(|o| o.level);
    let level = match old {
        Some(o) if o.seen_on == today && known => before.unwrap_or(0),
        _ => srs::next_box(before, known),
    };
    new.level = Some(level);
    new.due_on = Some(srs::due_on(level, today, exam));
    new
}

#[cfg(test)]
mod tests {
    use super::*;

    fn day(s: &str) -> NaiveDate {
        s.parse().unwrap()
    }

    #[test]
    fn every_topic_has_a_deck_with_unique_ids() {
        let all: Vec<_> = CARDS.values().flatten().collect();
        let ids: HashSet<_> = all.iter().map(|c| &c.id).collect();
        assert_eq!(ids.len(), all.len());
        let expected: usize =
            FAQ.values().map(|f| f.items.len() + f.numbers.len() + f.architectures.len()).sum();
        assert_eq!(all.len(), expected);
        for t in TOPICS.iter() {
            let first: HashSet<_> = CARDS[t.id.as_str()][..ROUND].iter().map(|c| format!("{:?}", c.kind)).collect();
            assert_eq!(first.len(), 3, "{} : première série peu variée", t.id);
            assert!(exists(&read_id(&t.id)) && get(&read_id(&t.id)).is_none());
        }
        assert!(all.iter().all(|c| c.id.len() <= 80));
        assert!(!exists("iam:inconnu") && !exists("") && !exists("rien:lu"));
    }

    #[test]
    fn a_card_climbs_once_a_day() {
        let (monday, tuesday) = (day("2026-12-28"), day("2026-12-29"));
        let id = &CARDS["iam"][0].id;
        let first = learn(id, None, true, monday, None);
        assert_eq!((first.level, first.due_on), (Some(1), Some(day("2027-01-01"))));
        assert_eq!(learn(id, Some(&first), true, monday, None).level, Some(1));
        assert_eq!(learn(id, Some(&first), true, tuesday, None).level, Some(2));

        let missed = learn(id, Some(&first), false, monday, None);
        assert_eq!((missed.level, missed.due_on, missed.known), (Some(0), Some(tuesday), false));
        let retry = learn(id, Some(&missed), true, monday, None);
        assert_eq!((retry.level, retry.due_on, retry.known), (Some(0), Some(tuesday), true));
    }

    #[test]
    fn reading_is_never_due() {
        let read = learn(&read_id("iam"), None, true, day("2026-12-28"), None);
        assert_eq!((read.level, read.due_on), (None, None));
        assert!(due(&[read], day("2027-12-28")).is_empty());
    }

    #[test]
    fn a_topic_is_marked_until_it_is_unmarked() {
        let today = day("2026-12-28");
        let mark = |topic: &str, on| learn(&mark_id(topic), None, on, today, None);
        assert!(exists(&mark_id("iam")) && !exists(&mark_id("rien")));
        let ids = |l: &[Learned]| marked(l).iter().map(|t| t.id.as_str()).collect::<Vec<_>>();
        assert!(ids(&[learn(&read_id("iam"), None, true, today, None)]).is_empty());
        // L'ordre du parcours, pas celui des marques.
        let list = [mark("sagemaker", true), mark("iam", true), mark("vpc", false)];
        assert_eq!(ids(&list), ["iam", "sagemaker"]);
        assert!(due(&list, day("2027-12-28")).is_empty(), "une marque ne se révise pas");
    }

    #[test]
    fn rounds_bring_new_cards_then_missed_ones() {
        let today = day("2026-12-28");
        let deck = &CARDS["sagemaker"];
        let seen: Vec<_> = deck.iter().enumerate().map(|(i, c)| learn(&c.id, None, i != 3, today, None)).collect();
        assert_eq!(round("sagemaker", &seen)[0].id, deck[3].id);
        assert_eq!(round("sagemaker", &seen[..ROUND])[0].id, deck[ROUND].id);
        assert!(round("inconnu", &[]).is_empty());
        assert_eq!(due(&seen, today).len(), 0);
        assert_eq!(due(&seen, day("2026-12-29"))[0].id, deck[3].id);
        assert_eq!(due(&seen, day("2027-02-01")).len(), ROUND);
    }

    #[test]
    fn a_notion_is_known_until_it_is_unticked() {
        let today = day("2026-12-28");
        for (topic, faq) in FAQ.iter() {
            let ids: HashSet<_> = faq.objects.iter().map(|o| notion_id(topic, &o.name)).collect();
            assert_eq!(ids.len(), faq.objects.len(), "{topic}");
            assert!(ids.iter().all(|id| exists(id) && get(id).is_none() && id.len() <= 80));
        }
        assert!(!exists("iam:n-0000000000000000"));
        let notion = notion_id("iam", &FAQ["iam"].objects[0].name);
        let on = learn(&notion, None, true, today, None);
        assert_eq!((on.level, on.due_on), (None, None));
        assert_eq!(known("iam", std::slice::from_ref(&on)), std::slice::from_ref(&notion));
        assert!(known("vpc", std::slice::from_ref(&on)).is_empty());
        assert!(due(&[on], day("2027-12-28")).is_empty());
        assert!(known("iam", &[learn(&notion, None, false, today, None)]).is_empty());
    }

    #[test]
    fn a_missed_card_is_to_learn_again() {
        let today = day("2026-12-28");
        let card = &CARDS["iam"][0].id;
        let on = learn(card, None, true, today, None);
        assert_eq!(known("iam", std::slice::from_ref(&on)), std::slice::from_ref(card));
        assert!(known("iam", &[learn(card, Some(&on), false, today, None)]).is_empty());
        let marks = [read_id("iam"), mark_id("iam")].map(|id| learn(&id, None, true, today, None));
        assert!(known("iam", &marks).is_empty());
    }
}
