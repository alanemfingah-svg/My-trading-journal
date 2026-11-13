# Schema and migrations

Migrations 001 through 006 are unchanged. Encryption does not add a column. The original SHA-256 stays in `attachment.sha256`. The ciphertext hash is written only in the JSON sidecar next to the file.

Favorites are a local JSON file under the document `market` directory. They are not seeded.
