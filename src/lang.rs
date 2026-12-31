//! Version anglaise. Le contenu est écrit en français ; `questions/<certification>/en.json` associe chaque texte
//! français, mot pour mot, à sa traduction. Les noms identiques dans les deux langues n'y sont pas.
use axum::{
    body::{Body, to_bytes},
    extract::Request,
    http::{HeaderMap, StatusCode, header},
    middleware::Next,
    response::{IntoResponse, Response},
};
use serde_json::Value;
use std::{collections::HashMap, sync::LazyLock};

pub static ENGLISH: LazyLock<HashMap<String, String>> = LazyLock::new(|| {
    let mut all = HashMap::new();
    for raw in crate::cert::Cert::ALL.map(|c| c.files().en) {
        for (fr, en) in serde_json::from_str::<HashMap<String, String>>(raw).expect("traductions JSON valides") {
            // Un même texte français n'a qu'une traduction, quelle que soit la certification.
            let old = all.insert(fr.clone(), en.clone());
            assert!(old.is_none_or(|o| o == en), "deux traductions : {fr}");
        }
    }
    all
});

/// La traduction, ou le texte lui-même s'il est le même en anglais.
pub fn english(text: &str) -> &str {
    ENGLISH.get(text).map_or(text, String::as_str)
}

fn translate(value: &mut Value) {
    match value {
        Value::String(s) => {
            if let Some(en) = ENGLISH.get(s.as_str()) {
                s.clone_from(en);
            }
        }
        Value::Array(list) => list.iter_mut().for_each(translate),
        Value::Object(map) => map.values_mut().for_each(translate),
        _ => {}
    }
}

fn wants_english(headers: &HeaderMap) -> bool {
    headers.get("x-lang").is_some_and(|v| v == "en")
}

/// Traduit les réponses JSON quand l'app est en anglais.
pub async fn layer(request: Request, next: Next) -> Response {
    let wanted = wants_english(request.headers());
    let response = next.run(request).await;
    let is_json = response.headers().get(header::CONTENT_TYPE).is_some_and(|v| v == "application/json");
    if !wanted || !is_json {
        return response;
    }
    let (mut parts, body) = response.into_parts();
    let translated = to_bytes(body, usize::MAX).await.ok().and_then(|bytes| {
        let mut value: Value = serde_json::from_slice(&bytes).ok()?;
        translate(&mut value);
        serde_json::to_vec(&value).ok()
    });
    let Some(bytes) = translated else {
        return StatusCode::INTERNAL_SERVER_ERROR.into_response();
    };
    parts.headers.remove(header::CONTENT_LENGTH);
    Response::from_parts(parts, Body::from(bytes))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::bank::{BANK, FAQ, TOPICS};
    use std::collections::HashSet;

    /// Phrases : une traduction est obligatoire.
    fn prose() -> Vec<&'static str> {
        let mut all: Vec<&str> = Vec::new();
        for q in BANK.iter() {
            all.extend([q.takeaway.as_str(), &q.twist]);
            all.extend(q.options.iter().map(|o| o.why.as_str()));
        }
        for f in FAQ.values() {
            all.push(&f.intro);
            all.extend(f.services.iter().map(|s| s.what.as_str()));
            all.extend(f.architectures.iter().flat_map(|a| [a.name.as_str(), &a.what]));
            all.extend(f.numbers.iter().map(|n| n.what.as_str()));
            all.extend(f.objects.iter().map(|o| o.what.as_str()));
            all.extend(f.objects.iter().filter_map(|o| o.more.as_deref()));
            all.extend(f.items.iter().flat_map(|i| [i.q.as_str(), &i.a]));
        }
        all
    }

    /// Noms et valeurs : absents du dictionnaire s'ils sont les mêmes en anglais.
    fn names() -> Vec<&'static str> {
        let mut all: Vec<&str> = BANK.iter().map(|q| q.topic.as_str()).collect();
        all.extend(TOPICS.iter().flat_map(|t| [t.name.as_str(), &t.group, &t.keywords]));
        for f in FAQ.values() {
            all.extend(f.architectures.iter().flat_map(|a| a.flow.iter().map(String::as_str)));
            all.extend(f.numbers.iter().map(|n| n.value.as_str()));
            all.extend(f.services.iter().map(|s| s.name.as_str()));
            all.extend(f.objects.iter().flat_map(|o| [o.group.as_str(), &o.name]));
        }
        all
    }

    /// Messages d'erreur, relevés dans le code.
    fn messages() -> Vec<&'static str> {
        [include_str!("routes.rs"), include_str!("store.rs")]
            .iter()
            .flat_map(|source| source.split('"').skip(1).step_by(2))
            .filter(|s| s.contains(|c: char| c.is_uppercase()) && s.ends_with('.'))
            .collect()
    }

    #[test]
    fn every_sentence_is_translated() {
        // Même phrase dans les deux langues.
        let same = ["Retire, retain, rehost, relocate, repurchase, replatform, refactor."];
        for text in prose().into_iter().chain(messages()) {
            assert!(ENGLISH.contains_key(text) || same.contains(&text), "sans traduction : {text}");
        }
        assert!(messages().len() >= 9);
    }

    #[test]
    fn names_with_accents_are_translated() {
        for text in names() {
            assert!(text.is_ascii() || ENGLISH.contains_key(text), "sans traduction : {text}");
        }
    }

    #[test]
    fn no_translation_is_left_over() {
        let used: HashSet<&str> = prose().into_iter().chain(names()).chain(messages()).collect();
        for (fr, en) in ENGLISH.iter() {
            assert!(used.contains(fr.as_str()), "ne sert plus : {fr}");
            assert!(!en.trim().is_empty() && fr != en, "{fr}");
        }
    }

    #[test]
    fn figures_are_the_same_in_both_languages() {
        let digits = |s: &str| {
            let mut d: Vec<char> = s.chars().filter(char::is_ascii_digit).collect();
            d.sort_unstable();
            d
        };
        // Écrits autrement en anglais : « 24 h/24 », « 24 heures sur 24 », dates.
        let except = |s: &str| s.contains("24 h") || s.contains("1er janvier") || s.contains("24 heures sur 24");
        for (fr, en) in ENGLISH.iter().filter(|(fr, _)| !except(fr)) {
            assert_eq!(digits(fr), digits(en), "{fr} / {en}");
        }
    }

    #[test]
    fn groups_stay_distinct_in_english() {
        let same = |list: HashSet<&str>| {
            let en: HashSet<&str> = list.iter().map(|s| english(s)).collect();
            assert_eq!(en.len(), list.len(), "{list:?}");
        };
        for cert in crate::cert::Cert::ALL {
            same(crate::bank::topics(cert).map(|t| t.group.as_str()).collect());
        }
        for f in FAQ.values() {
            same(f.objects.iter().map(|o| o.group.as_str()).collect());
        }
    }

    #[test]
    fn values_used_by_the_code_are_left_alone() {
        for word in ["comprendre", "choisir", "assembler", "retenir", "question", "number", "architecture", "new", "right", "missed", "done", "read", "train", "ok", "modifie", "corrige", "ecrit", "doute", "jamais"] {
            assert_eq!(english(word), word);
        }
        let mut v = serde_json::json!({ "error": "Introuvable.", "list": ["Introuvable.", 3], "id": "iam" });
        translate(&mut v);
        assert_eq!(v, serde_json::json!({ "error": "Not found.", "list": ["Not found.", 3], "id": "iam" }));
    }
}
