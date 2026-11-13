# Backup contract

`evidenceBackupEntries` lists attachment ids, relative paths, hashes, sizes, MIME types, trade links, stages, and annotation ids. It does not include file bytes. Restore, when Prompt 14 builds it, should match hashes, keep ids, relink trades, and regenerate nothing that this build cannot render. Drive OAuth is not implemented.
