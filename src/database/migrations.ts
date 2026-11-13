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

export const FORMULA_CACHE_MIGRATION_VERSION = "003_formula_cache";

export const FORMULA_CACHE_MIGRATION_SQL = `
CREATE TABLE IF NOT EXISTS formula_result_cache (
  collection_id TEXT NOT NULL,
  record_id TEXT NOT NULL,
  property_id TEXT NOT NULL,
  formula_version TEXT NOT NULL,
  ast_version TEXT NOT NULL,
  result_json TEXT,
  dependency_version TEXT NOT NULL,
  evaluation_status TEXT NOT NULL,
  evaluated_at TEXT NOT NULL,
  error_category TEXT,
  PRIMARY KEY (collection_id, record_id, property_id)
);

CREATE INDEX IF NOT EXISTS ix_formula_cache_property
  ON formula_result_cache (collection_id, property_id);
`;

export const TRADE_EVIDENCE_MIGRATION_VERSION = "004_trade_evidence";

export const TRADE_EVIDENCE_MIGRATION_SQL = `
CREATE TABLE IF NOT EXISTS trade_screenshot_link (
  trade_id TEXT NOT NULL REFERENCES trades (id) ON DELETE RESTRICT,
  attachment_id TEXT NOT NULL,
  position INTEGER NOT NULL,
  PRIMARY KEY (trade_id, attachment_id)
);

CREATE INDEX IF NOT EXISTS ix_trade_screenshot_link_trade
  ON trade_screenshot_link (trade_id);
`;

export const EVIDENCE_METADATA_MIGRATION_VERSION = "005_evidence_metadata";

export const EVIDENCE_METADATA_MIGRATION_SQL = `
CREATE TABLE IF NOT EXISTS attachment (
  id TEXT PRIMARY KEY NOT NULL,
  relative_path TEXT NOT NULL UNIQUE,
  original_file_name TEXT,
  mime_type TEXT NOT NULL,
  byte_size INTEGER NOT NULL,
  sha256 TEXT NOT NULL,
  created_at TEXT NOT NULL,
  capture_time TEXT,
  image_width INTEGER,
  image_height INTEGER
);

CREATE INDEX IF NOT EXISTS ix_attachment_sha256 ON attachment (sha256);

ALTER TABLE trade_screenshot_link ADD COLUMN evidence_stage TEXT;
ALTER TABLE trade_screenshot_link ADD COLUMN caption TEXT;

CREATE TABLE IF NOT EXISTS annotation_document (
  id TEXT PRIMARY KEY NOT NULL,
  attachment_id TEXT NOT NULL REFERENCES attachment (id) ON DELETE RESTRICT,
  document_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS attachment_derivative (
  id TEXT PRIMARY KEY NOT NULL,
  attachment_id TEXT NOT NULL REFERENCES attachment (id) ON DELETE RESTRICT,
  kind TEXT NOT NULL,
  relative_path TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  byte_size INTEGER NOT NULL,
  sha256 TEXT NOT NULL,
  created_at TEXT NOT NULL
);
`;
