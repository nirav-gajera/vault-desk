# Architecture

Laravel Rust owns account sessions, authorization, migrations, retention timestamps, server-side AES-256-GCM encryption, and encrypted record persistence. React owns the authenticated presentation and browser interactions. The server database is the authoritative vault store; normal vault operations do not use browser persistence.

The server stores one vault row per user and encrypted entry/folder records. Ownership is derived from the authenticated session and every query includes the authenticated user ID. UUIDs are opaque operational identifiers. Record versions provide optimistic concurrency conflicts. Login opens `/dashboard`; there is no separate vault unlock state.

Entry create and edit requests contain title, optional user-authored fields,
tags, folder, favourite state, and an optimistic record version for edits. They
never contain `ciphertext`, `nonce`, or `format_version`; the Rust handler
validates the request, encrypts the payload with the configured application
encrypter, and writes those storage fields.
