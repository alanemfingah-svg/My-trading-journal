export const FOUNDATION_MIGRATION_VERSION = "001_foundation";

export const FOUNDATION_MIGRATION_SQL = `
CREATE TABLE IF NOT EXISTS schema_migrations (
  version TEXT PRIMARY KEY NOT NULL,
  applied_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS app_settings (
  id INTEGER PRIMARY KEY NOT NULL CHECK (id = 1),
  trading_timezone TEXT,
  display_currency TEXT
);

INSERT INTO app_settings (id, trading_timezone, display_currency)
SELECT 1, NULL, NULL
WHERE NOT EXISTS (SELECT 1 FROM app_settings WHERE id = 1);
`;

export const FOUNDATION_MIGRATIONS = [
  {
    version: FOUNDATION_MIGRATION_VERSION,
    sql: FOUNDATION_MIGRATION_SQL,
  },
] as const;

export { CANONICAL_MIGRATION_SQL, CANONICAL_MIGRATION_VERSION } from "./generated/canonical-migration-sql";
