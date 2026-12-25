//! Accès à Supabase (PostgREST) avec le jeton de l'utilisateur : la RLS fait foi.
use axum::{
    Json,
    http::StatusCode,
    response::{IntoResponse, Response},
};
use chrono::NaiveDate;
use reqwest::{Client, Method, RequestBuilder};
use serde::{Deserialize, Serialize, de::DeserializeOwned};
use serde_json::json;
use std::time::Duration;

#[derive(Clone)]
pub struct Config {
    url: String,
    key: String,
    http: Client,
}

impl Config {
    pub fn from_env() -> Result<Self, String> {
        let var = |name: &str| {
            std::env::var(name)
                .map(|v| v.trim().trim_end_matches('/').to_string())
                .map_err(|_| format!("variable {name} manquante"))
        };
        Ok(Self::new(var("SUPABASE_URL")?, var("SUPABASE_PUBLISHABLE_KEY")?))
    }

    pub fn new(url: String, key: String) -> Self {
        let http = Client::builder().timeout(Duration::from_secs(10)).build().expect("client HTTP");
        Self { url, key, http }
    }

    pub fn as_user(&self, token: &str) -> Db {
        Db { config: self.clone(), token: token.to_string() }
    }
}

#[derive(Debug)]
pub enum ApiError {
    Unauthorized,
    Forbidden,
    Bad(&'static str),
    NotFound,
    Conflict(&'static str),
    Upstream(String),
}

impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        let (status, message) = match self {
            Self::Unauthorized => (StatusCode::UNAUTHORIZED, "Session expirée. Reconnecte-toi."),
            Self::Forbidden => (StatusCode::FORBIDDEN, "Accès refusé."),
            Self::Bad(m) => (StatusCode::BAD_REQUEST, m),
            Self::NotFound => (StatusCode::NOT_FOUND, "Introuvable."),
            Self::Conflict(m) => (StatusCode::CONFLICT, m),
            Self::Upstream(detail) => {
                eprintln!("supabase: {detail}");
                (StatusCode::BAD_GATEWAY, "La base de données ne répond pas. Réessaie dans un instant.")
            }
        };
        (status, Json(json!({ "error": message }))).into_response()
    }
}

impl From<reqwest::Error> for ApiError {
    fn from(e: reqwest::Error) -> Self {
        Self::Upstream(e.to_string())
    }
}

pub type Result<T, E = ApiError> = std::result::Result<T, E>;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Review {
    pub question_id: String,
    #[serde(rename = "box")]
    pub level: u8,
    pub due_on: NaiveDate,
    pub seen: u32,
    pub correct: u32,
    pub last_correct: bool,
}

/// Une carte retournée, ou une lecture faite (sans niveau ni date de révision).
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Learned {
    pub item_id: String,
    #[serde(rename = "box")]
    pub level: Option<u8>,
    pub due_on: Option<NaiveDate>,
    pub known: bool,
    pub seen_on: NaiveDate,
}

pub struct Db {
    config: Config,
    token: String,
}

impl Db {
    fn request(&self, method: Method, path: &str) -> RequestBuilder {
        self.config
            .http
            .request(method, format!("{}/rest/v1/{path}", self.config.url))
            .header("apikey", &self.config.key)
            .bearer_auth(&self.token)
    }

    async fn send<T: DeserializeOwned>(&self, request: RequestBuilder) -> Result<T> {
        let response = request.send().await?;
        let status = response.status();
        if status == StatusCode::UNAUTHORIZED {
            return Err(ApiError::Unauthorized);
        }
        // Compte suspendu, ou console demandée par quelqu'un d'autre que l'administrateur.
        if status == StatusCode::FORBIDDEN {
            return Err(ApiError::Forbidden);
        }
        let body = response.text().await?;
        if !status.is_success() {
            return Err(ApiError::Upstream(format!("{status} {body}")));
        }
        serde_json::from_str(&body).map_err(|e| ApiError::Upstream(format!("{e} : {body}")))
    }

    pub async fn select<T: DeserializeOwned>(&self, path: &str) -> Result<Vec<T>> {
        self.send(self.request(Method::GET, path)).await
    }

    /// Toutes les lignes, au-delà des 1000 que PostgREST renvoie par appel. `path` doit être trié.
    pub async fn select_all<T: DeserializeOwned>(&self, path: &str) -> Result<Vec<T>> {
        const PAGE: usize = 1000;
        let mut all = Vec::new();
        loop {
            let page: Vec<T> = self.select(&format!("{path}&limit={PAGE}&offset={}", all.len())).await?;
            let last = page.len() < PAGE;
            all.extend(page);
            if last {
                return Ok(all);
            }
        }
    }

    /// Appelle une fonction de la base.
    pub async fn rpc<T: DeserializeOwned>(&self, function: &str, args: &serde_json::Value) -> Result<T> {
        self.send(self.request(Method::POST, &format!("rpc/{function}")).json(args)).await
    }

    pub async fn delete<T: DeserializeOwned>(&self, path: &str) -> Result<Vec<T>> {
        self.send(self.request(Method::DELETE, path).header("Prefer", "return=representation")).await
    }

    /// Insère et renvoie les lignes écrites. `resolution` : `ignore-duplicates`
    /// (une ligne déjà présente n'est pas renvoyée) ou `merge-duplicates`.
    pub async fn insert<B: Serialize + ?Sized, T: DeserializeOwned>(
        &self,
        path: &str,
        body: &B,
        resolution: &str,
    ) -> Result<Vec<T>> {
        let prefer = format!("return=representation,resolution={resolution}");
        self.send(self.request(Method::POST, path).header("Prefer", prefer).json(body)).await
    }

    pub async fn update<B: Serialize + ?Sized, T: DeserializeOwned>(
        &self,
        path: &str,
        body: &B,
    ) -> Result<Vec<T>> {
        let request = self.request(Method::PATCH, path);
        self.send(request.header("Prefer", "return=representation").json(body)).await
    }
}
