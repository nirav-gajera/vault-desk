# Vault format

The authoritative format is database-backed. `vaults` stores one row per user.
`vault_entries` and `vault_folders` store opaque UUIDs, user/vault ownership,
server-encrypted ciphertext, format version, record version, and timestamps.
Entry deletion uses a server UTC `deleted_at` value.

The server decrypts authorized records for the authenticated owner. The browser
does not persist vault data or encryption keys. Search operates on the current
authenticated response in memory; no plaintext search index is stored.

The current server format is version `2`. Payloads are serialized entry/folder
objects and encrypted with the Laravel encrypter configured as
`APP_CIPHER=AES-256-GCM`, using the application `APP_KEY`. The application
ciphertext contains its authenticated nonce and tag. Legacy version `1`
client-encrypted rows are retained and reported as unreadable until explicitly
imported with their original password.

If a version-2 record is unreadable after a restart, check that the deployment
still has the same `APP_KEY` and `APP_CIPHER` values. Changing the cipher or
losing the application key makes existing ciphertext unreadable; the server
preserves those rows and reports the record without returning ciphertext.

The database record ID and ownership/timestamp metadata are operational data.
Encrypted backup export/import is still being aligned to this server-backed
format.
