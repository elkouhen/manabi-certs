//! Les certifications préparées. Les identifiants disent à laquelle appartient un contenu :
//! une question PCA commence par « p », un sujet PCA par « gcp- ».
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
    pub const ALL: [Self; 2] = [Self::Sap, Self::Pca];

    /// Sans précision, ou avec une valeur inconnue : AWS, comme avant l'arrivée de PCA.
    pub fn parse(name: Option<&str>) -> Self {
        if name == Some("pca") { Self::Pca } else { Self::Sap }
    }

    pub fn name(self) -> &'static str {
        match self {
            Self::Sap => "sap",
            Self::Pca => "pca",
        }
    }

    pub fn files(self) -> Files {
        match self {
            Self::Sap => files!("sap"),
            Self::Pca => files!("pca"),
        }
    }

    pub fn of_question(id: &str) -> Self {
        if id.starts_with('p') { Self::Pca } else { Self::Sap }
    }

    /// D'un sujet, ou d'une carte et d'une marque : leur identifiant commence par le sujet.
    pub fn of_topic(id: &str) -> Self {
        if id.starts_with("gcp-") { Self::Pca } else { Self::Sap }
    }

    /// Poids officiels des domaines, en dixièmes de pour cent.
    pub fn weights(self) -> &'static [u32] {
        match self {
            Self::Sap => &[250, 250, 150, 150, 200],
            Self::Pca => &[250, 175, 175, 150, 125, 125],
        }
    }

    pub fn domains(self) -> RangeInclusive<u8> {
        1..=self.weights().len() as u8
    }

    /// Questions par domaine de l'examen complet, selon les poids officiels.
    pub fn exam_mix(self) -> &'static [usize] {
        match self {
            Self::Sap => &[19, 19, 11, 11, 15],
            // Google annonce 50 à 60 questions.
            Self::Pca => &[15, 11, 10, 9, 8, 7],
        }
    }

    /// Format court, mêmes poids.
    pub fn short_mix(self) -> &'static [usize] {
        match self {
            Self::Sap => &[6, 6, 4, 4, 5],
            Self::Pca => &[5, 4, 3, 3, 3, 2],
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
            (Self::Pca, false) => 120,
            (Self::Pca, true) => 40,
        }
    }

    /// Colonne de `profiles` qui garde la date de l'examen.
    pub fn date_column(self) -> &'static str {
        match self {
            Self::Sap => "exam_date",
            Self::Pca => "pca_exam_date",
        }
    }

    /// Filtres PostgREST sur les révisions et sur les cartes de cette certification.
    pub fn filters(self) -> (&'static str, &'static str) {
        match self {
            Self::Sap => ("question_id=not.like.p*", "item_id=not.like.gcp-*"),
            Self::Pca => ("question_id=like.p*", "item_id=like.gcp-*"),
        }
    }

    /// Le site qui fait foi.
    pub fn docs(self) -> &'static str {
        match self {
            Self::Sap => "https://docs.aws.amazon.com/",
            Self::Pca => "https://docs.cloud.google.com/",
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn weights_and_mixes_add_up() {
        for (cert, full, short) in [(Cert::Sap, 75, 25), (Cert::Pca, 60, 20)] {
            assert_eq!(cert.weights().iter().sum::<u32>(), 1000);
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
    fn unknown_names_mean_aws() {
        assert_eq!((Cert::parse(None), Cert::parse(Some("x")), Cert::parse(Some("pca"))), (Cert::Sap, Cert::Sap, Cert::Pca));
        for c in Cert::ALL {
            assert_eq!(Cert::parse(Some(c.name())), c);
            assert_eq!(serde_json::to_value(c).unwrap(), c.name());
        }
    }
}
