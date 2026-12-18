# Security

The threat model covers unauthorized reads of database ciphertext and the
server's authenticated ownership checks. It does not cover malicious
JavaScript on the same origin, browser extensions, a compromised browser/OS,
screenshots, crash dumps, or clipboard managers.

The current website uses the authenticated account session directly and does
not expose a separate vault lock or master-password workflow. Sign out to end
the account session. Clipboard clearing is best effort and cannot erase OS
clipboard history.

The account password authenticates the website. Laravel encrypts vault payloads
with the application `APP_KEY` and AES-256-GCM; authorized server requests can
decrypt them. JavaScript cannot guarantee erasure of strings, garbage-collected
objects, browser internals, OS swap, snapshots, or extensions.

Legacy client-encrypted rows may fail server decryption; they are preserved and
reported without exposing ciphertext or secrets. Deployment must use HTTPS and
protect `APP_KEY` as production key material.
