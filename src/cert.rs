//! Les certifications préparées. Les identifiants disent à laquelle appartient un contenu :
//! une question PCA commence par « p », un sujet PCA par « gcp- », une question et un sujet Claude par « cca- ».
use serde::{Deserialize, Serialize};
use std::ops::RangeInclusive;

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Cert {
    /// AWS Certified Solutions Architect Professional, SAP-C03.
    #[default]
    Sap,
    /// Google Cloud Professional Cloud Architect.
    Pca,
    /// Claude Certified Architect – Foundations. Des FAQ et des questions, mais ni examen blanc, ni date.
    Cca,
}

/// Le contenu d'une certification : les mêmes fichiers pour toutes, dans `questions/<nom>/`.
pub struct Files {
    pub questions: &'static str,
    pub topics: &'static str,
    pub faq: &'static str,
    /// Traductions anglaises.
    pub en: &'static str,
}

macro_rules! files {
    ($dir:literal) => {
        Files {
            questions: include_str!(concat!("../questions/", $dir, "/questions.json")),
            topics: include_str!(concat!("../questions/", $dir, "/topics.json")),
            faq: include_str!(concat!("../questions/", $dir, "/faq.json")),
            en: include_str!(concat!("../questions/", $dir, "/en.json")),
        }
    };
}

impl Cert {
    pub const ALL: [Self; 3] = [Self::Sap, Self::Pca, Self::Cca];

    /// Sans précision, ou avec une valeur inconnue : AWS, comme avant l'arrivée de PCA.
    pub fn parse(name: Option<&str>) -> Self {
        Self::ALL.into_iter().find(|c| Some(c.name()) == name).unwrap_or_default()
    }

    pub fn name(self) -> &'static str {
        match self {
            Self::Sap => "sap",
            Self::Pca => "pca",
            Self::Cca => "cca",
        }
    }

    pub fn files(self) -> Files {
        match self {
            Self::Sap => files!("sap"),
            Self::Pca => files!("pca"),
            Self::Cca => files!("cca"),
        }
    }

    pub fn of_question(id: &str) -> Self {
        match id {
            _ if id.starts_with('p') => Self::Pca,
            _ if id.starts_with("cca-") => Self::Cca,
            _ => Self::Sap,
        }
    }

    /// D'un sujet, ou d'une carte et d'une marque : leur identifiant commence par le sujet.
    pub fn of_topic(id: &str) -> Self {
        match id {
            _ if id.starts_with("gcp-") => Self::Pca,
            _ if id.starts_with("cca-") => Self::Cca,
            _ => Self::Sap,
        }
    }

    /// Poids officiels des domaines, en dixièmes de pour cent.
    pub fn weights(self) -> &'static [u32] {
        match self {
            Self::Sap => &[250, 250, 150, 150, 200],
            Self::Pca => &[250, 175, 175, 150, 125, 125],
            Self::Cca => &[270, 180, 200, 200, 150],
        }
    }

    pub fn domains(self) -> RangeInclusive<u8> {
        1..=self.weights().len() as u8
    }

    /// Questions par domaine de l'examen complet, selon les poids officiels. Aucune pour Claude : pas encore d'examen blanc.
    pub fn exam_mix(self) -> &'static [usize] {
        match self {
            Self::Sap => &[19, 19, 11, 11, 15],
            // Google annonce 50 à 60 questions.
            Self::Pca => &[15, 11, 10, 9, 8, 7],
            Self::Cca => &[],
        }
    }

    /// Format court, mêmes poids.
    pub fn short_mix(self) -> &'static [usize] {
        match self {
            Self::Sap => &[6, 6, 4, 4, 5],
            Self::Pca => &[5, 4, 3, 3, 3, 2],
            Self::Cca => &[],
        }
    }

    /// Test de niveau : deux questions par domaine.
    pub fn level_mix(self) -> &'static [usize] {
        &[2; 6][..self.weights().len()]
    }

    pub fn minutes(self, short: bool) -> i64 {
        match (self, short) {
            (Self::Sap, false) => 180,
            (Self::Sap, true) => 60,
            (Self::Pca | Self::Cca, false) => 120,
            (Self::Pca | Self::Cca, true) => 40,
        }
    }

    /// Colonne de `profiles` qui garde la date de l'examen. Aucune pour Claude : la base ne connaît pas cette certification.
    pub fn date_column(self) -> Option<&'static str> {
        match self {
            Self::Sap => Some("exam_date"),
            Self::Pca => Some("pca_exam_date"),
            Self::Cca => None,
        }
    }

    /// Filtres PostgREST sur les révisions et sur les cartes de cette certification.
    pub fn filters(self) -> (&'static str, &'static str) {
        match self {
            Self::Sap => ("question_id=not.like.p*&question_id=not.like.cca-*", "item_id=not.like.gcp-*&item_id=not.like.cca-*"),
            Self::Pca => ("question_id=like.p*", "item_id=like.gcp-*"),
            Self::Cca => ("question_id=like.cca-*", "item_id=like.cca-*"),
        }
    }

    /// Cette page vient-elle d'un site qui fait foi ?
    pub fn official(self, url: &str) -> bool {
        let sites: &[&str] = match self {
            Self::Sap => &["https://docs.aws.amazon.com/"],
            Self::Pca => &["https://docs.cloud.google.com/"],
            Self::Cca => &[
                "https://platform.claude.com/docs/",
                "https://code.claude.com/docs/",
                "https://www.anthropic.com/engineering/",
                "https://modelcontextprotocol.io/",
                // Le guide de l'examen, un PDF.
                "https://cc.sj-cdn.net/instructor/34hhd92iyp94a0gtbr15cy5jk/",
            ],
        };
        sites.iter().any(|site| url.starts_with(site))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn weights_and_mixes_add_up() {
        for (cert, full, short) in [(Cert::Sap, 75, 25), (Cert::Pca, 60, 20)] {
            for (mix, size) in [(cert.exam_mix(), full), (cert.short_mix(), short), (cert.level_mix(), 2 * cert.weights().len())] {
                assert_eq!((mix.len(), mix.iter().sum::<usize>()), (cert.weights().len(), size));
            }
            for (n, w) in cert.exam_mix().iter().zip(cert.weights()) {
                let exact = (full as f64) * (*w as f64) / 1000.0;
                assert!((*n as f64 - exact).abs() < 1.0, "{cert:?} : {n} pour {exact}");
            }
        }
    }

    #[test]
    fn every_certification_has_its_weights_and_questions() {
        for c in Cert::ALL {
            assert_eq!(c.weights().iter().sum::<u32>(), 1000);
            assert_eq!(c.level_mix().len(), c.weights().len());
        }
        assert_eq!(["d1-01", "e1-01", "p1-01", "pe1-01", "cca-d1-01"].map(Cert::of_question), [Cert::Sap, Cert::Sap, Cert::Pca, Cert::Pca, Cert::Cca]);
    }

    #[test]
    fn unknown_names_mean_aws() {
        assert_eq!((Cert::parse(None), Cert::parse(Some("x")), Cert::parse(Some("pca"))), (Cert::Sap, Cert::Sap, Cert::Pca));
        for c in Cert::ALL {
            assert_eq!(Cert::parse(Some(c.name())), c);
            assert_eq!(serde_json::to_value(c).unwrap(), c.name());
        }
    }
}
