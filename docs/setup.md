# Setup

Install the repository's existing Node and Rust toolchains. Preserve the
`database-sqlite` Cargo feature in `Cargo.toml`.

```powershell
npm.cmd install
npm.cmd run dev:server
# second terminal
npm.cmd run dev:vite
```

Run migrations before opening `/dashboard`, verify with the checks below, deploy behind HTTPS, and do not add third-party scripts to the vault page:

```powershell
cargo run -- migrate
npm.cmd run types:check
npm.cmd run check
npm.cmd run build
cargo check --target-dir "$env:TEMP\vault-desk-target"
cargo test --target-dir "$env:TEMP\vault-desk-test-target"
```