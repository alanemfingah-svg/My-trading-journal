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

export const BACKTEST_MIGRATION_VERSION = "006_backtesting";

export const BACKTEST_MIGRATION_SQL = `
CREATE TABLE IF NOT EXISTS backtest_study (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  objective TEXT,
  hypothesis TEXT,
  model_id TEXT REFERENCES models (id) ON DELETE RESTRICT,
  symbol_id TEXT REFERENCES symbols (id) ON DELETE RESTRICT,
  timeframe_id TEXT REFERENCES time_frames (id) ON DELETE RESTRICT,
  rules_text TEXT,
  eligibility_text TEXT,
  exclusion_text TEXT,
  execution_text TEXT,
  period_start TEXT,
  period_end TEXT,
  time_zone TEXT NOT NULL,
  phase TEXT NOT NULL CHECK (phase IN ('exploratory', 'in-sample', 'out-of-sample', 'validation')),
  reporting_currency TEXT,
  initial_capital TEXT,
  sample_target TEXT,
  success_criteria TEXT,
  archived INTEGER NOT NULL DEFAULT 0 CHECK (archived IN (0, 1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  fingerprint TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS backtest_run (
  id TEXT PRIMARY KEY NOT NULL,
  study_id TEXT NOT NULL REFERENCES backtest_study (id) ON DELETE RESTRICT,
  parent_run_id TEXT REFERENCES backtest_run (id) ON DELETE RESTRICT,
  status TEXT NOT NULL CHECK (status IN ('Draft', 'Running', 'Paused', 'Completed', 'Abandoned')),
  snapshot_json TEXT NOT NULL,
  snapshot_sha256 TEXT NOT NULL,
  period_start TEXT,
  period_end TEXT,
  time_zone TEXT NOT NULL,
  phase TEXT NOT NULL CHECK (phase IN ('exploratory', 'in-sample', 'out-of-sample', 'validation')),
  started_at TEXT,
  ended_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  fingerprint TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS ix_backtest_run_study ON backtest_run (study_id, status);

CREATE TABLE IF NOT EXISTS backtest_observation (
  id TEXT PRIMARY KEY NOT NULL,
  run_id TEXT NOT NULL REFERENCES backtest_run (id) ON DELETE RESTRICT,
  observed_at TEXT NOT NULL,
  time_zone TEXT NOT NULL,
  symbol_id TEXT REFERENCES symbols (id) ON DELETE RESTRICT,
  timeframe_id TEXT REFERENCES time_frames (id) ON DELETE RESTRICT,
  session_id TEXT REFERENCES market_sessions (id) ON DELETE RESTRICT,
  rules_note TEXT,
  comment TEXT,
  decision TEXT NOT NULL CHECK (decision IN ('taken', 'skipped')),
  skip_reason TEXT,
  sort_key TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS ix_backtest_observation_run ON backtest_observation (run_id, sort_key);

CREATE TABLE IF NOT EXISTS backtest_trade_link (
  trade_id TEXT PRIMARY KEY NOT NULL REFERENCES trades (id) ON DELETE RESTRICT,
  run_id TEXT NOT NULL REFERENCES backtest_run (id) ON DELETE RESTRICT,
  observation_id TEXT NOT NULL UNIQUE REFERENCES backtest_observation (id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS ix_backtest_trade_link_run ON backtest_trade_link (run_id);

CREATE TABLE IF NOT EXISTS backtest_trade_inputs (
  trade_id TEXT PRIMARY KEY NOT NULL REFERENCES trades (id) ON DELETE RESTRICT,
  mode TEXT NOT NULL CHECK (mode IN ('manual', 'calculated')),
  entry_price TEXT,
  exit_price TEXT,
  quantity TEXT,
  quantity_unit TEXT,
  contract_multiplier TEXT,
  result_currency TEXT
);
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

export const PSYCHOLOGY_MIGRATION_VERSION = "007_psychology_finance_sync";

export const PSYCHOLOGY_MIGRATION_SQL = `
CREATE TABLE IF NOT EXISTS account_provider (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL
);

INSERT OR IGNORE INTO account_provider (id, name, kind) VALUES ('provider-iqt-edge', 'IQT Edge', 'platform');

ALTER TABLE trading_accounts ADD COLUMN provider_id TEXT;
ALTER TABLE trading_accounts ADD COLUMN currency TEXT;
ALTER TABLE finance_accounts ADD COLUMN currency TEXT;
ALTER TABLE decision_review ADD COLUMN document_json TEXT;
ALTER TABLE decision_review ADD COLUMN updated_at TEXT;
ALTER TABLE bias ADD COLUMN category TEXT;

CREATE TABLE IF NOT EXISTS mistake_catalog (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL UNIQUE,
  category TEXT,
  enabled INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS trade_mistake_mark (
  id TEXT PRIMARY KEY NOT NULL,
  trade_id TEXT NOT NULL REFERENCES trades (id) ON DELETE RESTRICT,
  mistake_id TEXT NOT NULL REFERENCES mistake_catalog (id) ON DELETE RESTRICT,
  note TEXT,
  UNIQUE (trade_id, mistake_id)
);

CREATE TABLE IF NOT EXISTS trade_bias_mark (
  id TEXT PRIMARY KEY NOT NULL,
  trade_id TEXT NOT NULL REFERENCES trades (id) ON DELETE RESTRICT,
  bias_id TEXT NOT NULL REFERENCES bias (id) ON DELETE RESTRICT,
  hypothesis INTEGER NOT NULL DEFAULT 1,
  note TEXT,
  UNIQUE (trade_id, bias_id)
);

CREATE TABLE IF NOT EXISTS local_change_log (
  id TEXT PRIMARY KEY NOT NULL,
  entity TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  operation TEXT NOT NULL,
  version INTEGER NOT NULL,
  changed_at TEXT NOT NULL,
  payload_hash TEXT NOT NULL,
  sync_state TEXT NOT NULL,
  tombstone INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS ix_local_change_log_entity ON local_change_log (entity, entity_id, version);

INSERT OR IGNORE INTO bias (id, name, category) VALUES
  ('bias-fomo', 'FOMO', 'execution'),
  ('bias-revenge', 'Revenge Trading', 'execution'),
  ('bias-confirmation', 'Confirmation Bias', 'analysis'),
  ('bias-overconfidence', 'Overconfidence', 'execution'),
  ('bias-anchoring', 'Anchoring', 'analysis'),
  ('bias-loss-aversion', 'Loss Aversion', 'risk'),
  ('bias-recency', 'Recency Bias', 'analysis'),
  ('bias-overtrading', 'Overtrading', 'execution'),
  ('bias-hesitation', 'Hesitation', 'execution'),
  ('bias-early-exit', 'Early Exit', 'execution'),
  ('bias-late-entry', 'Late Entry', 'execution'),
  ('bias-move-stop', 'Moving Stop Loss Without Plan', 'risk'),
  ('bias-move-tp', 'Moving Take Profit Without Plan', 'risk'),
  ('bias-ignore-rules', 'Ignoring Trading Rules', 'process'),
  ('bias-impulsive', 'Impulsive Entry', 'execution'),
  ('bias-position-sizing', 'Position Sizing Deviation', 'risk');

INSERT OR IGNORE INTO mistake_catalog (id, name, category) VALUES
  ('mistake-early', 'Entry too early', 'entry'),
  ('mistake-late', 'Entry too late', 'entry'),
  ('mistake-size', 'Wrong size', 'risk'),
  ('mistake-setup', 'Invalid setup', 'analysis'),
  ('mistake-stop', 'Stop moved without reason', 'risk'),
  ('mistake-plan', 'No plan', 'process');
`;

export const BACKUP_LOG_MIGRATION_VERSION = "009_backup_log";

export const BACKUP_LOG_MIGRATION_SQL = `
CREATE TABLE IF NOT EXISTS backup_log (
  id TEXT PRIMARY KEY NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('local', 'drive')),
  created_at TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('prepared', 'completed', 'not-transferred', 'failed')),
  message TEXT NOT NULL,
  content_sha256 TEXT
);
`;

export const TAG_MIGRATION_VERSION = "008_self_report_tags";

export const TAG_MIGRATION_SQL = `
CREATE TABLE IF NOT EXISTS self_report_tag (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL UNIQUE,
  enabled INTEGER NOT NULL DEFAULT 1,
  custom INTEGER NOT NULL DEFAULT 0
);

INSERT OR IGNORE INTO self_report_tag (id, name, custom) VALUES
  ('tag-calm', 'Calm', 0),
  ('tag-focused', 'Focused', 0),
  ('tag-confident', 'Confident', 0),
  ('tag-neutral', 'Neutral', 0),
  ('tag-anxious', 'Anxious', 0),
  ('tag-fearful', 'Fearful', 0),
  ('tag-greedy', 'Greedy', 0),
  ('tag-frustrated', 'Frustrated', 0),
  ('tag-impatient', 'Impatient', 0),
  ('tag-overconfident', 'Overconfident', 0),
  ('tag-distracted', 'Distracted', 0),
  ('tag-tired', 'Tired', 0);
`;
