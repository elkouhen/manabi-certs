//! Banque de questions, embarquée dans le binaire.
use crate::{cards, cert::Cert, lang};
use serde::{Deserialize, Serialize};
use std::{collections::HashMap, sync::LazyLock};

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
    /// Sujets d'une question réservée. Les autres sont classées dans `topics.json`.
    #[serde(default)]
    pub topics: Vec<String>,
    /// Étude de cas à lire avec l'énoncé.
    #[serde(default)]
    pub case: Option<String>,
}

/// Étude de cas de Google ou scénario de l'examen Claude, résumé en anglais comme les énoncés.
#[derive(Debug, Clone, Deserialize, Serialize)]
pub struct Case {
    pub id: String,
    pub name: String,
    pub about: String,
    pub today: Vec<String>,
    pub needs: Vec<String>,
    /// Le texte officiel.
    pub doc: String,
}

pub static CASES: LazyLock<Vec<Case>> =
    LazyLock::new(|| {
        [include_str!("../questions/pca/cases.json"), include_str!("../questions/cca/cases.json")]
            .iter()
            .flat_map(|raw| serde_json::from_str::<Vec<Case>>(raw).expect("études de cas JSON valides"))
            .collect()
    });

impl Question {
    pub fn case(&self) -> Option<&'static Case> {
        CASES.iter().find(|c| Some(&c.id) == self.case.as_ref())
    }

    /// Gardée pour l'examen complet : jamais montrée avant.
    pub fn reserved(&self) -> bool {
        self.id.starts_with('e') || self.id.starts_with("pe")
    }

    pub fn cert(&self) -> Cert {
        Cert::of_question(&self.id)
    }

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
    Cert::ALL
    .iter()
    .flat_map(|c| serde_json::from_str::<Vec<Question>>(c.files().questions).expect("questions JSON valides"))
    .collect()
});

/// Sujet par service (IAM, EC2, Cloud Run...). Une question peut en couvrir plusieurs.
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
    Cert::ALL
        .iter()
        .flat_map(|c| serde_json::from_str::<Vec<Topic>>(c.files().topics).expect("sujets JSON valides"))
        .collect()
});

impl Topic {
    pub fn cert(&self) -> Cert {
        Cert::of_topic(&self.id)
    }
}

/// Les sujets d'une certification, dans l'ordre du parcours.
pub fn topics(cert: Cert) -> impl Iterator<Item = &'static Topic> {
    TOPICS.iter().filter(move |t| t.cert() == cert)
}

/// Les questions d'une certification.
pub fn questions(cert: Cert) -> impl Iterator<Item = &'static Question> {
    BANK.iter().filter(move |q| q.cert() == cert)
}

/// Sujets avant et après celui-ci, dans l'ordre du parcours.
pub fn around(id: &str) -> (Option<&'static Topic>, Option<&'static Topic>) {
    let list: Vec<_> = topics(Cert::of_topic(id)).collect();
    let Some(at) = list.iter().position(|t| t.id == id) else { return (None, None) };
    (at.checked_sub(1).map(|i| list[i]), list.get(at + 1).copied())
}

/// Réponses courtes aux questions fréquentes, par sujet.
#[derive(Debug, Deserialize, Serialize)]
pub struct Faq {
    /// À quoi sert le sujet, en deux phrases : lu en premier.
    pub intro: String,
    /// Quand le sujet réunit plusieurs services : à quoi sert chacun, en une ligne.
    #[serde(default)]
    pub services: Vec<FaqService>,
    pub doc: String,
    /// Les FAQ officielles des services du sujet. Absent pour Google Cloud.
    #[serde(default)]
    pub official_faqs: Vec<OfficialFaq>,
    /// Schémas d'intégration courants avec d'autres services.
    pub architectures: Vec<FaqArchitecture>,
    /// Durées, tailles, quotas et taux à retenir, relevés dans la documentation AWS.
    pub numbers: Vec<FaqNumber>,
    /// Les composants à savoir nommer (Transit Gateway : attachment, association…).
    pub objects: Vec<FaqObject>,
    pub items: Vec<FaqItem>,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct FaqService {
    pub name: String,
    /// Ses familles d'objets, dans l'ordre de lecture. Aucune ne parle d'un autre service.
    pub groups: Vec<String>,
    pub what: String,
    pub doc: String,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct OfficialFaq {
    pub name: String,
    pub url: String,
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
    /// Le service concerné, si le sujet en réunit plusieurs. Absent : le chiffre vaut pour plusieurs, ou pour aucun.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub service: Option<String>,
    pub value: String,
    pub what: String,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct FaqObject {
    /// Famille dans le service, par exemple « Direct Connect : les VIF ».
    pub group: String,
    pub name: String,
    pub what: String,
    /// Explication plus longue, écrite quand l'administrateur la demande.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub more: Option<String>,
    /// La page AWS qui va avec `more`.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub doc: Option<String>,
    /// Installé chez le client, hors du cloud : routeur, agent, passerelle, baie.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub customer_side: bool,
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
    Cert::ALL
        .iter()
        .flat_map(|c| serde_json::from_str::<HashMap<_, _>>(c.files().faq).expect("FAQ JSON valide"))
        .collect()
});

/// Date du dernier contrôle, certitude de 0 à 10 et état, par question ou élément de FAQ.
/// Écrit par `node agent/lot.mjs certitude`, qui explique la note.
pub type Check = (Option<chrono::NaiveDate>, u8, String);

static CHECKS: LazyLock<HashMap<String, Check>> =
    LazyLock::new(|| serde_json::from_str(include_str!("../questions/verifications.json")).expect("vérifications JSON valides"));

pub fn check(id: &str) -> Option<&'static Check> {
    CHECKS.get(id)
}

/// La FAQ d'un sujet, chaque élément avec son contrôle.
pub fn checked_faq(topic: &str) -> Option<&'static serde_json::Value> {
    static CHECKED: LazyLock<HashMap<&str, serde_json::Value>> = LazyLock::new(|| {
        let with_checks = |(id, faq): (&'static String, &Faq)| {
            let mut out = serde_json::json!(faq);
            out["check"] = serde_json::json!(check(&format!("faq/{id}/intro")));
            for (nature, label) in [("services", "name"), ("objects", "name"), ("items", "q"), ("numbers", "what"), ("architectures", "name")] {
                for e in out[nature].as_array_mut().into_iter().flatten() {
                    let key = format!("faq/{id}/{nature}/{}", e[label].as_str().unwrap_or_default());
                    e["check"] = serde_json::json!(check(&key));
                    let text = e[label].as_str().unwrap_or_default();
                    match nature {
                        "services" => {}
                        "objects" => e["id"] = cards::notion_id(id, text).into(),
                        _ => e["id"] = cards::card_id(id, text).into(),
                    }
                }
            }
            (id.as_str(), out)
        };
        FAQ.iter().map(with_checks).collect()
    });
    CHECKED.get(topic)
}

/// Les noms des éléments de la FAQ d'un sujet : objets, questions, chiffres et architectures.
fn labels(f: &Faq) -> impl Iterator<Item = &str> {
    let objects = f.objects.iter().map(|o| &o.name);
    let items = f.items.iter().map(|i| &i.q);
    let numbers = f.numbers.iter().map(|n| &n.what);
    let architectures = f.architectures.iter().map(|a| &a.name);
    objects.chain(items).chain(numbers).chain(architectures).map(String::as_str)
}

/// L'élément de la FAQ qui porte ce nom, en français ou en anglais. Renvoie son nom français.
pub fn entry(topic: &str, label: &str) -> Option<&'static str> {
    let faq = FAQ.get(topic)?;
    labels(faq).find(|l| *l == label).or_else(|| labels(faq).find(|l| lang::english(l) == label))
}

pub fn topic(id: &str) -> Option<&'static Topic> {
    TOPICS.iter().find(|t| t.id == id)
}

static INDEX: LazyLock<HashMap<&'static str, &'static Question>> =
    LazyLock::new(|| BANK.iter().map(|q| (q.id.as_str(), q)).collect());

pub fn get(id: &str) -> Option<&'static Question> {
    INDEX.get(id).copied()
}

/// Questions d'entraînement du domaine, sans celles réservées à l'examen.
pub fn domain_size(cert: Cert, domain: u8) -> usize {
    questions(cert).filter(|q| q.domain == domain && !q.reserved()).count()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_text_has_a_check() {
        for q in BANK.iter() {
            assert!(check(&q.id).is_some_and(|c| c.1 <= 10), "{}", q.id);
        }
        for id in FAQ.keys() {
            let faq = checked_faq(id).unwrap();
            assert!(faq["check"].is_array(), "{id}");
            for nature in ["objects", "items", "numbers", "architectures"] {
                for e in faq[nature].as_array().unwrap() {
                    assert!(e["check"].is_array(), "{id} {e}");
                }
            }
        }
    }

    #[test]
    fn topics_follow_each_other_without_a_gap() {
        let id = |t: Option<&'static Topic>| t.map(|t| t.id.as_str());
        for cert in Cert::ALL {
            let list: Vec<_> = topics(cert).collect();
            for pair in list.windows(2) {
                assert_eq!(id(around(&pair[0].id).1), Some(pair[1].id.as_str()));
                assert_eq!(id(around(&pair[1].id).0), Some(pair[0].id.as_str()));
            }
            // Jamais de lien d'une certification vers l'autre.
            if let (Some(first), Some(last)) = (list.first(), list.last()) {
                assert!(around(&first.id).0.is_none() && around(&last.id).1.is_none());
            }
        }
        assert!(around("inconnu").0.is_none() && around("inconnu").1.is_none());
    }

    #[test]
    fn every_faq_entry_can_be_flagged() {
        for (topic, f) in FAQ.iter() {
            for label in labels(f) {
                assert_eq!(entry(topic, label), Some(label));
                assert_eq!(entry(topic, lang::english(label)), Some(label), "deux éléments de même nom en anglais");
                assert!(!label.contains('\u{a0}') && label.chars().count() <= 300, "{label}");
            }
        }
        assert!(entry("iam", "inconnu").is_none() && entry("inconnu", "Role").is_none());
    }

    #[test]
    fn every_object_has_details_and_a_source() {
        for (topic, o) in FAQ.iter().flat_map(|(t, f)| f.objects.iter().map(move |o| (t, o))) {
            let (more, doc) = (o.more.as_deref().unwrap_or(""), o.doc.as_deref().unwrap_or(""));
            assert!(more.len() > 150 && more.len() < 1500, "{} : {}", o.name, more.len());
            assert!(Cert::of_topic(topic).official(doc), "{} : {doc}", o.name);
        }
    }

    #[test]
    fn customer_side_objects_are_marked() {
        let marked = |topic: &str, name: &str| FAQ[topic].objects.iter().find(|o| o.name == name).expect(name).customer_side;
        assert!(marked("hybride", "Customer gateway device") && marked("stockage", "Agent DataSync"));
        assert!(marked("gcp-mig", "Transfer Appliance") && marked("gcp-gcs", "Transfer Appliance"));
        // Le piège de l'examen : la customer gateway est la fiche du routeur, dans AWS.
        assert!(!marked("hybride", "Customer gateway") && !marked("hybride", "Virtual private gateway"));
    }

    #[test]
    fn every_topic_links_to_the_official_faqs() {
        for (id, faq) in FAQ.iter().filter(|(id, _)| Cert::of_topic(id) == Cert::Sap) {
            assert!(!faq.official_faqs.is_empty(), "{id}");
            for f in &faq.official_faqs {
                assert!(!f.name.is_empty(), "{id}");
                let page = f.url.strip_prefix("https://aws.amazon.com/").expect(&f.url);
                assert!(page.ends_with("/faqs/") || page.ends_with("/faq/"), "{id} : {}", f.url);
            }
        }
    }

    use std::collections::HashSet;

    #[test]
    fn every_question_is_well_formed() {
        let mut ids = HashSet::new();
        for q in BANK.iter() {
            assert!(ids.insert(&q.id), "id en double : {}", q.id);
            assert!(q.cert().domains().contains(&q.domain), "{}", q.id);
            assert!(q.task.starts_with(&format!("{}.", q.domain)), "{} : tâche", q.id);
            assert!(q.cert().official(&q.doc), "{} : doc", q.id);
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
                let q = get(id).unwrap_or_else(|| panic!("{} : question inconnue {id}", t.id));
                assert!(!q.reserved(), "{id} : réservée à l'examen");
                assert_eq!(q.cert(), t.cert(), "{id} : dans un sujet de l'autre certification");
                filed.insert(id.as_str());
            }
        }
        for q in BANK.iter().filter(|q| q.reserved()) {
            assert!(!q.topics.is_empty() && q.topics.iter().all(|t| names.contains(t)), "{} : sujets", q.id);
        }
        for q in BANK.iter().filter(|q| !q.reserved()) {
            assert!(filed.contains(q.id.as_str()), "{} : sans sujet (questions/<certification>/topics.json)", q.id);
        }
    }

    /// `questions/sap/coverage.json` reprend les compétences et les services du guide officiel SAP-C03.
    #[test]
    fn bank_covers_the_official_exam_guide() {
        #[derive(Deserialize)]
        struct Coverage {
            skills: HashMap<String, Vec<String>>,
            services: Vec<String>,
        }
        let coverage: Coverage =
            serde_json::from_str(include_str!("../questions/sap/coverage.json")).unwrap();

        // Nombre de compétences par domaine dans le guide.
        for (d, count) in Cert::Sap.domains().zip([34, 24, 19, 17, 21]) {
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
        for q in questions(Cert::Sap) {
            assert!(mapped.contains(q.id.as_str()), "{} : sans compétence (questions/sap/coverage.json)", q.id);
        }

        let mut text = Cert::Sap.files().faq.to_owned();
        for q in questions(Cert::Sap) {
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
            assert!(t.cert().official(&faq.doc), "{} : doc", t.id);
            assert!(faq.items.len() >= 20, "{} : FAQ trop courte", t.id);
            assert!(faq.objects.len() >= 20, "{} : objets manquants", t.id);
            assert!(faq.numbers.len() >= 5, "{} : chiffres manquants", t.id);
            assert!((60..=180).contains(&faq.intro.chars().count()), "{} : introduction", t.id);
            assert_ne!(faq.services.len(), 1, "{} : un seul service, l'introduction suffit", t.id);
            for s in &faq.services {
                assert!((15..=72).contains(&s.what.chars().count()), "{} : {}", t.id, s.name);
                assert!(t.cert().official(&s.doc), "{} : {}", t.id, s.name);
                assert!(!s.groups.is_empty(), "{} : {} sans famille", t.id, s.name);
                assert!(s.groups.iter().all(|g| faq.objects.iter().any(|o| o.group == *g)), "{} : {} sans objet", t.id, s.name);
            }
            if !faq.services.is_empty() {
                // Une famille appartient à un seul service, et la page suit l'ordre du guide.
                let owned: Vec<_> = faq.services.iter().flat_map(|s| &s.groups).collect();
                let mut read: Vec<_> = faq.objects.iter().map(|o| &o.group).collect();
                read.dedup();
                assert_eq!(read.iter().collect::<HashSet<_>>().len(), read.len(), "{} : famille coupée en deux", t.id);
                read.retain(|g| owned.contains(g));
                assert_eq!(read, owned, "{} : familles et services", t.id);
                // Les chiffres suivent le même ordre ; ceux sans service ferment la liste.
                let rank = |n: &FaqNumber| match &n.service {
                    Some(s) => faq.services.iter().position(|x| x.name == *s).unwrap_or_else(|| panic!("{} : {s} inconnu", t.id)),
                    None => usize::MAX,
                };
                assert!(faq.numbers.is_sorted_by_key(rank), "{} : chiffres en désordre", t.id);
            }
            for part in [Part::Choisir, Part::Assembler, Part::Retenir] {
                assert!(faq.items.iter().any(|i| i.part == part), "{} : rien pour {part:?}", t.id);
            }
            assert!(faq.architectures.len() >= 3, "{} : architectures manquantes", t.id);
            for a in &faq.architectures {
                assert!((3..=6).contains(&a.flow.len()), "{} : {}", t.id, a.name);
                assert!(a.flow.iter().all(|s| !s.is_empty() && s.chars().count() <= 48), "{} : {}", t.id, a.name);
                assert!((40..=170).contains(&a.what.chars().count()), "{} : {}", t.id, a.name);
                assert!(t.cert().official(&a.doc), "{} : {}", t.id, a.name);
            }
            for n in &faq.numbers {
                assert!((1..=24).contains(&n.value.chars().count()), "{} : {}", t.id, n.value);
                assert!((15..=110).contains(&n.what.chars().count()), "{} : {}", t.id, n.what);
            }
            let names: HashSet<_> = faq.objects.iter().map(|o| &o.name).collect();
            assert_eq!(names.len(), faq.objects.len(), "{} : objet en double", t.id);
            for o in &faq.objects {
                assert!(!o.group.is_empty(), "{} : {} sans famille", t.id, o.name);
                assert!((15..=170).contains(&o.what.chars().count()), "{} : {}", t.id, o.name);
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
    fn every_case_study_has_questions() {
        for q in BANK.iter().filter(|q| q.case.is_some()) {
            let case = q.case().unwrap_or_else(|| panic!("{} : étude de cas inconnue", q.id));
            // Un scénario de Claude décrit une situation, sans entreprise.
            assert!(q.cert() == Cert::Cca || q.stem.contains(case.name.split(' ').next().unwrap()), "{} : l'énoncé ne nomme pas l'entreprise", q.id);
        }
        for case in CASES.iter() {
            let of: Vec<_> = BANK.iter().filter(|q| q.case.as_ref() == Some(&case.id)).collect();
            assert!(of.len() >= 3, "{} : {} questions", case.id, of.len());
            assert!(of.iter().all(|q| q.cert() == of[0].cert()), "{} : deux certifications", case.id);
            assert!(case.doc.starts_with("https://services.google.com/fh/files/misc/") || of[0].cert().official(&case.doc), "{}", case.id);
        }
    }

    #[test]
    fn bank_covers_a_full_exam_with_margin() {
        for cert in [Cert::Sap, Cert::Pca] {
            for (d, need) in cert.domains().zip(cert.exam_mix()) {
                let size = domain_size(cert, d);
                assert!(size >= need * 2, "domaine {d} : {size} questions");
            }
        }
    }

    /// Les trois premiers examens complets ne contiennent que des questions jamais vues.
    #[test]
    fn the_reserve_is_three_full_exams() {
        for cert in [Cert::Sap, Cert::Pca] {
            for (d, need) in cert.domains().zip(cert.exam_mix()) {
                assert_eq!(questions(cert).filter(|q| q.domain == d && q.reserved()).count(), need * 3, "domaine {d}");
            }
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
        assert!(share <= 33, "la bonne réponse est la plus longue dans {share} % des cas");
    }

    /// Longueurs relevées sur les questions d'exemple officielles : énoncés à plusieurs contraintes, réponses en phrases.
    #[test]
    fn questions_are_as_long_as_the_real_exam() {
        for q in BANK.iter() {
            let words = q.stem.split_whitespace().count();
            assert!((50..=135).contains(&words), "{} : {words} mots", q.id);
            assert!(q.options.iter().all(|o| o.text.split_whitespace().count() >= 8), "{} : réponse trop courte", q.id);
        }
        let several = BANK.iter().filter(|q| q.correct_ids().len() > 1).count();
        assert!(several * 100 / BANK.len() >= 10, "{several} questions à deux réponses");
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

    #[test]
    fn every_faq_element_has_an_id_the_api_accepts() {
        for id in FAQ.keys() {
            let faq = checked_faq(id).unwrap();
            for nature in ["objects", "items", "numbers", "architectures"] {
                for e in faq[nature].as_array().unwrap() {
                    assert!(cards::exists(e["id"].as_str().unwrap()), "{id} {nature}");
                }
            }
        }
    }
}
