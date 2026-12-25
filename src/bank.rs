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
    /// Passages exacts de l'énoncé qui désignent la bonne réponse.
    #[serde(default)]
    pub clues: Vec<String>,
    /// L'idée à retenir (français).
    pub takeaway: String,
    /// « Et si… » : ce qui, dans l'énoncé, changerait la réponse (français).
    pub twist: String,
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

/// Sujet par service AWS (IAM, EC2...). Une question peut en couvrir plusieurs.
#[derive(Debug, Deserialize)]
pub struct Topic {
    pub id: String,
    pub name: String,
    pub group: String,
    /// Autres mots de recherche : services et notions proches.
    pub keywords: String,
    pub questions: Vec<String>,
}

pub static TOPICS: LazyLock<Vec<Topic>> = LazyLock::new(|| {
    serde_json::from_str(include_str!("../questions/topics.json")).expect("sujets JSON valides")
});

/// Réponses courtes aux questions fréquentes, par sujet.
#[derive(Debug, Deserialize, Serialize)]
pub struct Faq {
    /// À quoi sert le sujet, en deux phrases : lu en premier.
    pub intro: String,
    pub doc: String,
    /// Schémas d'intégration courants avec d'autres services.
    pub architectures: Vec<FaqArchitecture>,
    /// Durées, tailles, quotas et taux à retenir, relevés dans la documentation AWS.
    pub numbers: Vec<FaqNumber>,
    /// Les composants à savoir nommer (Transit Gateway : attachment, association…).
    pub objects: Vec<FaqObject>,
    pub items: Vec<FaqItem>,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct FaqArchitecture {
    /// Le besoin auquel répond le schéma.
    pub name: String,
    /// Les composants, dans l'ordre où passe la demande ou la donnée.
    pub flow: Vec<String>,
    pub what: String,
    pub doc: String,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct FaqNumber {
    pub value: String,
    pub what: String,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct FaqObject {
    /// Famille dans le service, par exemple « Direct Connect : les VIF ».
    pub group: String,
    pub name: String,
    pub what: String,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct FaqItem {
    pub part: Part,
    pub q: String,
    pub a: String,
}

/// Les temps de l'apprentissage d'un service, dans l'ordre.
#[derive(Debug, Clone, Copy, PartialEq, Deserialize, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Part {
    /// À quoi ça sert, et avec quel vocabulaire.
    Comprendre,
    /// Trancher entre deux solutions proches.
    Choisir,
    /// Relier les services et les mettre en œuvre.
    Assembler,
    /// Limites, chiffres et pièges.
    Retenir,
}

pub static FAQ: LazyLock<HashMap<String, Faq>> = LazyLock::new(|| {
    serde_json::from_str(include_str!("../questions/faq.json")).expect("FAQ JSON valide")
});

/// L'élément de la FAQ d'un sujet qui porte ce nom : objet, question, chiffre ou architecture.
pub fn has_entry(topic: &str, label: &str) -> bool {
    FAQ.get(topic).is_some_and(|f| {
        f.objects.iter().any(|o| o.name == label)
            || f.items.iter().any(|i| i.q == label)
            || f.numbers.iter().any(|n| n.what == label)
            || f.architectures.iter().any(|a| a.name == label)
    })
}

pub fn topic(id: &str) -> Option<&'static Topic> {
    TOPICS.iter().find(|t| t.id == id)
}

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

    #[test]
    fn every_faq_entry_can_be_flagged() {
        for (topic, f) in FAQ.iter() {
            let labels = f.objects.iter().map(|o| &o.name)
                .chain(f.items.iter().map(|i| &i.q))
                .chain(f.numbers.iter().map(|n| &n.what))
                .chain(f.architectures.iter().map(|a| &a.name));
            for label in labels {
                assert!(has_entry(topic, label) && !label.contains('\u{a0}') && label.chars().count() <= 300, "{label}");
            }
        }
        assert!(!has_entry("iam", "inconnu") && !has_entry("inconnu", "Role"));
    }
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
            assert!((1..=3).contains(&q.clues.len()), "{} : indices", q.id);
            for clue in &q.clues {
                assert!(q.stem.contains(clue.as_str()), "{} : indice absent de l'énoncé : {clue}", q.id);
            }
            assert!(q.twist.starts_with("Et ") && q.twist.contains(" ? "), "{} : variante", q.id);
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
    fn every_question_belongs_to_a_topic() {
        let mut names = HashSet::new();
        let mut filed = HashSet::new();
        for t in TOPICS.iter() {
            assert!(names.insert(&t.id), "sujet en double : {}", t.id);
            assert!(!t.name.is_empty() && !t.group.is_empty(), "{}", t.id);
            assert!(t.questions.len() >= 2, "{} : trop peu de questions", t.id);
            let unique: HashSet<_> = t.questions.iter().collect();
            assert_eq!(unique.len(), t.questions.len(), "{} : doublon", t.id);
            for id in &t.questions {
                assert!(get(id).is_some(), "{} : question inconnue {id}", t.id);
                filed.insert(id.as_str());
            }
        }
        for q in BANK.iter() {
            assert!(filed.contains(q.id.as_str()), "{} : sans sujet (questions/topics.json)", q.id);
        }
    }

    /// `questions/coverage.json` reprend les compétences et les services du guide officiel SAP-C03.
    #[test]
    fn bank_covers_the_official_exam_guide() {
        #[derive(Deserialize)]
        struct Coverage {
            skills: HashMap<String, Vec<String>>,
            services: Vec<String>,
        }
        let coverage: Coverage =
            serde_json::from_str(include_str!("../questions/coverage.json")).unwrap();

        // Nombre de compétences par domaine dans le guide.
        for (d, count) in DOMAINS.iter().zip([34, 24, 19, 17, 21]) {
            let prefix = format!("{d}.");
            assert_eq!(coverage.skills.keys().filter(|s| s.starts_with(&prefix)).count(), count, "domaine {d}");
        }
        let mut mapped = HashSet::new();
        for (skill, ids) in &coverage.skills {
            assert!(!ids.is_empty(), "compétence {skill} : aucune question");
            for id in ids {
                let q = get(id).unwrap_or_else(|| panic!("{skill} : question inconnue {id}"));
                assert!(skill.starts_with(&format!("{}.", q.task)), "{id} : {skill} hors de {}", q.task);
                mapped.insert(id.as_str());
            }
        }
        for q in BANK.iter() {
            assert!(mapped.contains(q.id.as_str()), "{} : sans compétence (questions/coverage.json)", q.id);
        }

        let mut text = include_str!("../questions/faq.json").to_owned();
        for q in BANK.iter() {
            text += &q.stem;
            text += &q.takeaway;
            q.options.iter().for_each(|o| text += &format!(" {} {} ", o.text, o.why));
        }
        for service in &coverage.services {
            assert!(text.contains(service.as_str()), "service absent : {service}");
        }
    }

    #[test]
    fn every_topic_has_a_concise_faq() {
        assert_eq!(FAQ.len(), TOPICS.len());
        for t in TOPICS.iter() {
            let faq = FAQ.get(&t.id).unwrap_or_else(|| panic!("{} : sans FAQ", t.id));
            assert!(faq.doc.starts_with("https://docs.aws.amazon.com/"), "{} : doc", t.id);
            assert!(faq.items.len() >= 20, "{} : FAQ trop courte", t.id);
            assert!(faq.objects.len() >= 20, "{} : objets manquants", t.id);
            assert!(faq.numbers.len() >= 5, "{} : chiffres manquants", t.id);
            assert!((60..=180).contains(&faq.intro.chars().count()), "{} : introduction", t.id);
            for part in [Part::Choisir, Part::Assembler, Part::Retenir] {
                assert!(faq.items.iter().any(|i| i.part == part), "{} : rien pour {part:?}", t.id);
            }
            assert!(faq.architectures.len() >= 3, "{} : architectures manquantes", t.id);
            for a in &faq.architectures {
                assert!((3..=6).contains(&a.flow.len()), "{} : {}", t.id, a.name);
                assert!(a.flow.iter().all(|s| !s.is_empty() && s.chars().count() <= 48), "{} : {}", t.id, a.name);
                assert!((40..=170).contains(&a.what.chars().count()), "{} : {}", t.id, a.name);
                assert!(a.doc.starts_with("https://docs.aws.amazon.com/"), "{} : {}", t.id, a.name);
            }
            for n in &faq.numbers {
                assert!((1..=24).contains(&n.value.chars().count()), "{} : {}", t.id, n.value);
                assert!((15..=110).contains(&n.what.chars().count()), "{} : {}", t.id, n.what);
            }
            let names: HashSet<_> = faq.objects.iter().map(|o| &o.name).collect();
            assert_eq!(names.len(), faq.objects.len(), "{} : objet en double", t.id);
            for o in &faq.objects {
                assert!(!o.group.is_empty(), "{} : {} sans famille", t.id, o.name);
                assert!((15..=110).contains(&o.what.chars().count()), "{} : {}", t.id, o.name);
            }
            for item in &faq.items {
                assert!(item.q.ends_with(" ?"), "{} : {}", t.id, item.q);
                let length = item.a.chars().count();
                assert!((20..=220).contains(&length), "{} : {length} signes, {}", t.id, item.q);
            }
        }
    }

    /// Les ressources les plus demandées sont définies ET font l'objet de questions.
    #[test]
    fn key_resources_are_taught_and_tested() {
        let bank: String = BANK.iter()
            .map(|q| format!("{} {}", q.stem, serde_json::to_string(&q.options).unwrap()).to_lowercase())
            .collect();
        for (id, object, word) in [
            ("hybride", "Private VIF", "private virtual interface"), ("hybride", "Public VIF", "public virtual interface"),
            ("hybride", "Transit VIF", "transit virtual interface"), ("hybride", "Hosted VIF", "hosted private virtual interface"),
            ("hybride", "Hosted connection", "hosted connection"), ("hybride", "SiteLink", "sitelink"),
            ("hybride", "Direct Connect gateway", "direct connect gateway"), ("hybride", "MACsec", "macsec"),
            ("ec2", "Elastic network interface (ENI)", "elastic network interface"), ("ec2", "Warm pool", "warm pool"),
            ("ec2", "Elastic Fabric Adapter (EFA)", "elastic fabric adapter"), ("s3", "Access point", "access point"),
            ("dynamodb", "Global secondary index (GSI)", "global secondary index"), ("rds", "RDS Proxy", "rds proxy"),
            ("rds", "Aurora clone", "aurora clones"), ("dns", "Geolocation routing", "geolocation"),
            ("systems-manager", "Session Manager", "session manager"), ("cloudfront", "Signed cookie", "signed cookies"),
        ] {
            assert!(FAQ[id].objects.iter().any(|o| o.name == object), "objet non défini : {object}");
            assert!(bank.contains(word), "objet sans question : {word}");
        }
    }

    #[test]
    fn key_transit_gateway_objects_are_taught_and_tested() {
        let defined: Vec<_> = FAQ["transit-gateway"].objects.iter().map(|o| o.name.as_str()).collect();
        let asked: String = topic("transit-gateway").unwrap().questions.iter()
            .filter_map(|id| get(id))
            .map(|q| format!("{} {} {}", q.stem, q.takeaway, serde_json::to_string(&q.options).unwrap()).to_lowercase())
            .collect();
        for (object, word) in [
            ("Transit Gateway", "transit gateway"), ("VPC attachment", "vpc attachment"),
            ("Peering attachment", "peering attachment"), ("Connect attachment", "connect attachment"),
            ("Transit Gateway route table", "route table"), ("Propagation", "propagation"),
            ("Static route", "static route"), ("Appliance mode", "appliance mode"),
            ("AWS RAM resource share", "aws ram"), ("Core network Cloud WAN", "cloud wan"),
        ] {
            assert!(defined.contains(&object), "objet non défini : {object}");
            assert!(asked.contains(word), "objet sans question : {word}");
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
