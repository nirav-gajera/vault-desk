use laravel::testing::prelude::*;

#[laravel::test]
async fn the_welcome_page_renders(app: Application) {
    app.get("/").await.assert_ok();
}

#[laravel::test]
async fn the_vault_page_requires_an_account(app: Application) {
    app.get("/vault").await.assert_redirect();
}

#[laravel::test]
async fn the_dashboard_page_requires_an_account(app: Application) {
    app.get("/dashboard").await.assert_redirect();
}

#[laravel::test]
async fn vault_api_requires_an_authenticated_session(app: Application) {
    app.get("/api/vault/header").await.assert_status(302);
}
