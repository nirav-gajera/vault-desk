# ⌘ Vault Desk

Vault Desk is a database-backed password vault built in this Laravel for Rust application with Inertia, React, and TypeScript. A signed-in user can access the same server-encrypted entries from another browser.

The authenticated database foundation and server-backed vault service are implemented: account registration/login and password-recovery routes, email-verification hooks, UUID vault tables, server AES-256-GCM entry/folder encryption, user-scoped queries, and direct post-login dashboard access. New entry forms send ordinary fields only; the server creates ciphertext and storage metadata.

## Run locally

```powershell
npm.cmd install
npm.cmd run dev:server
```

In a second terminal:

```powershell
npm.cmd run dev:vite
```

Run migrations, then open `/dashboard`:

```powershell
cargo run -- migrate
```

Verify assets and Rust with:

```powershell
npm.cmd run types:check
npm.cmd run check
npm.cmd run build
cargo check --target-dir "$env:TEMP\vault-desk-target"
cargo test --target-dir "$env:TEMP\vault-desk-test-target"
```

See [docs/README.md](docs/README.md) for detailed setup, architecture, format, security, user, testing, and roadmap documentation, and [CHANGELOG.md](CHANGELOG.md) for recent changes.

The live public homepage is `/`, authentication and email verification use
`/login`, `/register`, `/forgot-password`, `/reset-password/{token}`, and
`/verify-email`, and the signed-in workspace is `/dashboard` (with `/vault`
redirecting to `/dashboard`).

## Screenshots

![Landing Page](./docs/home.png)
![Workspace](./docs/workspace.png)

## Security boundary

The account password authenticates the website. The server encrypts vault payloads with the application `APP_KEY` using AES-256-GCM and decrypts them only for authenticated, owner-scoped requests. Account password resets do not affect stored vault entries. Browser extensions, malicious same-origin code, the OS, and clipboard history remain outside this protection boundary. This project is not a security audit or production-readiness claim.
