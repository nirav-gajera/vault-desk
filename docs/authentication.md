# Authentication

Vault Desk uses Laravel for Rust session authentication. Registration and login are account operations, and a successful account session opens the database-backed dashboard directly.

Implemented routes include `/register`, `/login`, `/logout`, `/forgot-password`, `/reset-password/{token}`, `/reset-password`, and email-verification notice/resend/verify hooks (`/verify-email`, `/verify-email/{id}/{hash}`). Account profile/security pages remain planned until their routes and UI are added.

The account password is hashed by the framework. There is no separate vault master password in the current model. Changing or resetting the account password does not change server-encrypted vault entries because vault encryption uses the application encryption key.
