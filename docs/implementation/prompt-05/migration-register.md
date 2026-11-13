# Migration register

| Version | Role | Mutable |
| --- | --- | --- |
| `001_foundation` | `schema_migrations`, `app_settings` | Released. Not edited. |
| `002_canonical_business` | Business tables, junctions, source metadata, `decision_review`, `schema_migration_seal` | Current. Regenerated from source JSON. |

`initializeFoundation` enables foreign keys, applies each version inside a transaction, and stores the SHA-256 of the SQL in `schema_migration_seal`. A later process with different SQL for an applied version stops. A database that already has `001_foundation` without a seal receives the seal for the current foundation SQL and is not rebuilt.

Initialization is idempotent. A failure rolls the open transaction back. The runner does not drop tables or replace an existing database.

The current `002` digest is `22118c528ab13db7278060040c798c20916a500e8145fa982506fb686b59af1a`. Tests apply the script to an in-memory database, never to a journal file that could hold personal trades.

`exports/migration-catalog.json` records the same identifiers.
