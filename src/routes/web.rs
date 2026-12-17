use laravel::prelude::*;

use crate::http::handlers::auth;
use crate::http::handlers::vault_api;
use crate::http::handlers::welcome;
use laravel::auth::{Authenticate, RedirectIfAuthenticated};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);
    route
        .get("/login", auth::login_page)
        .middleware(RedirectIfAuthenticated);
    route.post("/login", auth::login).middleware(RedirectIfAuthenticated);
    route
        .get("/register", auth::register_page)
        .middleware(RedirectIfAuthenticated);
    route
        .post("/register", auth::register)
        .middleware(RedirectIfAuthenticated);
    route
        .get("/forgot-password", auth::forgot_password_page)
        .middleware(RedirectIfAuthenticated);
    route
        .post("/forgot-password", auth::send_reset_link)
        .middleware(RedirectIfAuthenticated);
    route
        .get("/reset-password/{token}", auth::reset_password_page)
        .middleware(RedirectIfAuthenticated);
    route
        .post("/reset-password", auth::reset_password)
        .middleware(RedirectIfAuthenticated);
    route.post("/logout", auth::logout).middleware(Authenticate);
    route
        .get("/verify-email", auth::verification_notice)
        .middleware(Authenticate);
    route
        .post("/verify-email", auth::resend_verification)
        .middleware(Authenticate);
    route.get("/verify-email/{id}/{hash}", auth::verify_email);
    route.get("/dashboard", auth::dashboard).middleware(Authenticate);
    route.redirect("/vault", "/dashboard");
    route.middleware(Authenticate).prefix("/api/vault").group(|route| {
        route.get("/header", vault_api::get_header);
        route.get("/entries", vault_api::entries);
        route.post("/entries", vault_api::store_entry);
        route.patch("/entries/{id}", vault_api::update_entry);
        route.delete("/entries/{id}", vault_api::trash_entry);
        route.post("/entries/{id}/restore", vault_api::restore_entry);
        route.delete("/entries/{id}/permanent", vault_api::permanently_delete_entry);
        route.get("/folders", vault_api::folders);
        route.post("/folders", vault_api::store_folder);
        route.delete("/folders/{id}", vault_api::delete_folder);
    });

    route.fallback(async || laravel::abort(404));
}
