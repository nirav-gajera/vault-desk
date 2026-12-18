# User guide

Visit `/dashboard`. After signing in, your database-backed vault opens directly.
The account password signs you in; the server encrypts vault records at rest.
Add entries with a required title
and optional username, password, URL, notes, and comma-separated tags.

Use `/` to focus search and `Ctrl+N` for a new entry. The
generator remains available from Tools and can insert a generated password into
a new entry. Trash is recoverable for 30 days; permanent deletion is
irreversible from the active vault.

If an older browser-encrypted record appears as unreadable, do not edit it as a
replacement. Keep the original row and use the explicit legacy recovery flow
when available; version-2 records created by the current form are recovered by
the stable server application key across sign-ins and restarts.
