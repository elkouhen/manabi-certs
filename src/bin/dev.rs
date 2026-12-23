//! Serveur local : `cargo run --bin dev`, derrière le proxy de Vite.
#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error + Send + Sync>> {
    let router = eclaircie::routes::router(eclaircie::store::Config::from_env()?);
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3001").await?;
    println!("API sur http://127.0.0.1:3001");
    axum::serve(listener, router).await?;
    Ok(())
}
