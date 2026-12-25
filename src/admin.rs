//! Console d'administration. Les droits sont vérifiés par la base, dans chaque fonction
//! appelée : cette API ne fait que transmettre le jeton de l'utilisateur.
use crate::{
    bank, score, srs,
    store::{ApiError, Db, Result},
};
use chrono::{DateTime, NaiveDate, Utc};
use serde::Deserialize;
use serde_json::{Value, json};
use std::collections::HashMap;

#[derive(Deserialize)]
struct Account {
    id: String,
    email: Option<String>,
    created_at: DateTime<Utc>,
    last_day: Option<NaiveDate>,
    suspended: bool,
    is_admin: bool,
    boxes: HashMap<String, u8>,
    total: u64,
}

/// Préparation en pourcentage, comme sur l'accueil de l'utilisateur.
fn readiness(boxes: &HashMap<String, u8>) -> u32 {
    let levels = boxes.iter().filter_map(|(id, level)| Some((bank::get(id)?.domain, srs::mastery(*level))));
    score::overall(&score::masteries(levels))
}

pub async fn users(db: &Db, search: &str, page: u32) -> Result<Value> {
    let rows: Vec<Account> = db.rpc("admin_users", &json!({ "search": search, "page": page })).await?;
    let total = rows.first().map_or(0, |a| a.total);
    let users: Vec<_> = rows
        .into_iter()
        .map(|a| {
            json!({
                "id": a.id, "email": a.email, "created_at": a.created_at, "last_day": a.last_day,
                "suspended": a.suspended, "is_admin": a.is_admin, "readiness": readiness(&a.boxes),
            })
        })
        .collect();
    Ok(json!({ "users": users, "total": total }))
}

/// Action qui répond vrai si elle a changé quelque chose.
pub async fn act(db: &Db, function: &str, args: Value) -> Result<Value> {
    match db.rpc::<bool>(function, &args).await? {
        true => Ok(json!({ "ok": true })),
        false => Err(ApiError::NotFound),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn readiness_matches_the_home_page() {
        assert_eq!(readiness(&HashMap::new()), 0);
        let all = bank::BANK.iter().map(|q| (q.id.clone(), 5)).collect();
        assert_eq!(readiness(&all), 100);
        assert_eq!(readiness(&HashMap::from([("inconnue".into(), 5)])), 0);
    }
}
