use laravel::auth::{Auth, Authenticated, EmailVerification, Passwords};
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;

use crate::models::User;

#[laravel::input]
#[validate(anyone)]
pub struct Register {
    #[validate(required, max_length(255))]
    name: String,
    #[transform(lowercase)]
    #[validate(required, email, unique(User::email))]
    email: String,
    #[validate(required, password, confirmed)]
    password: Password,
}

#[laravel::input]
#[validate(anyone)]
pub struct Login {
    #[transform(lowercase)]
    #[validate(required, email)]
    email: String,
    #[validate(required)]
    password: Password,
    #[serde(default)]
    remember: bool,
}

#[laravel::input]
#[validate(anyone)]
pub struct ForgotPassword {
    #[validate(required, email)]
    email: String,
}

#[laravel::input]
#[validate(anyone)]
pub struct ResetPassword {
    #[validate(required)]
    token: String,
    #[validate(required, email)]
    email: String,
    #[validate(required, password, confirmed)]
    password: Password,
}

#[laravel::query]
pub struct ResetLink {
    #[default]
    email: String,
}

#[laravel::auth::page(login)]
pub async fn login_page() -> Page {
    inertia::render("Auth/Login", ())
}
#[laravel::auth::page(home)]
pub async fn dashboard(user: Authenticated<User>) -> Page {
    inertia::render(
        "Vault/Index",
        props! { "account" => props! { "name" => &user.name, "email" => &user.email } },
    )
}

pub async fn register_page() -> Page {
    inertia::render("Auth/Register", ())
}

pub async fn forgot_password_page() -> Page {
    inertia::render("Auth/ForgotPassword", ())
}

pub async fn send_reset_link(
    passwords: Passwords<User>,
    Valid(form): Valid<ForgotPassword>,
) -> laravel::Result<Redirect> {
    passwords.send_reset_link(&form.email).await?;
    Ok(Redirect::back().with("status", "If that email has an account, a reset link has been sent."))
}

#[laravel::auth::page(reset_password)]
pub async fn reset_password_page(Params(token): Params<String>, Query(ResetLink { email }): Query<ResetLink>) -> Page {
    inertia::render("Auth/ResetPassword", props! { "token" => token, "email" => email })
}

pub async fn reset_password(
    passwords: Passwords<User>,
    Valid(form): Valid<ResetPassword>,
) -> laravel::Result<Redirect> {
    passwords.reset(&form.email, &form.token, &form.password).await?;
    Ok(redirect!(login_page).with("status", "Your account password has been reset."))
}

pub async fn register(auth: Auth<User>, Valid(form): Valid<Register>) -> laravel::Result<Redirect> {
    let user = create!(User {
        name: &form.name,
        email: &form.email,
        password: &form.password,
    })
    .await?;

    auth.login(&user).await?;
    Ok(Redirect::to("/dashboard"))
}

pub async fn login(auth: Auth<User>, Valid(form): Valid<Login>) -> laravel::Result<Redirect> {
    auth.attempt(&form.email, &form.password)
        .remember(form.remember)
        .await?;
    Ok(Redirect::to("/dashboard"))
}

pub async fn logout(auth: Auth<User>) -> laravel::Result<Redirect> {
    auth.logout().await?;
    Ok(redirect!(login_page))
}

#[laravel::auth::page(verification_notice)]
pub async fn verification_notice(user: Authenticated<User>) -> Response {
    inertia::render("Auth/VerifyEmail", props! { "email" => &user.email }).into_response()
}

pub async fn resend_verification(
    user: Authenticated<User>,
    verification: EmailVerification<User>,
) -> laravel::Result<Redirect> {
    verification.send_link(&user).await?;
    Ok(Redirect::back().with("status", "A verification link has been sent."))
}

#[laravel::auth::page(verify_email)]
pub async fn verify_email(verification: EmailVerification<User>) -> laravel::Result<Redirect> {
    verification.verify().await?;
    Ok(Redirect::to("/dashboard"))
}
