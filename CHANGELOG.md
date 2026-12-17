# Changelog

All notable changes to Vault Desk are documented in this file.

## 2026-12-16

### Added

- Laravel for Rust session authentication, registration, password reset (`/forgot-password`, `/reset-password/{token}`, `/reset-password`), and email verification routes (`/verify-email`, `/verify-email/{id}/{hash}`).
- Database-backed vault tables (`vaults`, `vault_entries`, `vault_folders`) with server-side `APP_KEY` AES-256-GCM encryption (`format_version = 2`), optimistic record versioning, and user-scoped `/api/vault/*` endpoints.
- Inertia + React pages for the public homepage (`/`), auth flows, and `/dashboard` workspace (entry CRUD, folders, favourites, search, trash/restore, password generator, and theme preference).

### Changed

- Synced `README.md`, `docs/authentication.md`, `docs/setup.md`, `docs/testing.md`, and `docs/roadmap.md` to reflect implemented password-reset and verification routes, migration/test order, live route coverage, and remaining planned items.

