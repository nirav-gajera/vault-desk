# Testing

```powershell
npm.cmd run types:check
npm.cmd run check
npm.cmd run build
cargo check --target-dir "$env:TEMP\vault-desk-target"
cargo test --target-dir "$env:TEMP\vault-desk-test-target"
```

Manual browser checks still required: registration, login, logout, password
reset, fresh-browser access, inactivity timeout, entry CRUD, search, folders,
list/grid, favourites, 30-day trash boundary, generator, legacy import retry,
denied clipboard permission, cross-account ownership, and database inspection
confirming ciphertext at rest. The automated suite also covers the server
EntryPayload AES-256-GCM round trip, unauthenticated `/dashboard`, `/vault`, and
`/api/vault/header` guards, the `/api/version` endpoint, and the public homepage
route.

The live UI routes are `/`, `/login`, `/register`, `/forgot-password`,
`/reset-password/{token}`, `/verify-email`, and `/dashboard` (with `/vault`
redirecting to `/dashboard`). Review at 1440x900, 768x1024, and 390x844 in
light and dark themes.
