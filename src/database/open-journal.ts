import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex } from "@noble/hashes/utils.js";

import { BACKTEST_MIGRATION_SQL, BACKTEST_MIGRATION_VERSION, BACKUP_LOG_MIGRATION_SQL, BACKUP_LOG_MIGRATION_VERSION, CANONICAL_MIGRATION_SQL, CANONICAL_MIGRATION_VERSION, EVIDENCE_METADATA_MIGRATION_SQL, EVIDENCE_METADATA_MIGRATION_VERSION, FORMULA_CACHE_MIGRATION_SQL, FORMULA_CACHE_MIGRATION_VERSION, FOUNDATION_MIGRATIONS, PSYCHOLOGY_MIGRATION_SQL, PSYCHOLOGY_MIGRATION_VERSION, TAG_MIGRATION_SQL, TAG_MIGRATION_VERSION, TRADE_EVIDENCE_MIGRATION_SQL, TRADE_EVIDENCE_MIGRATION_VERSION } from "./migrations";
import type { SqlConnection, UnlockResult } from "./types";

const HEX_KEY = /^[0-9a-f]{64}$/;

export function quoteSqlCipherKey(key: string): string {
  if (!HEX_KEY.test(key)) {
    throw new Error("The database key is not a 64-character lowercase hex string.");
  }
  return `PRAGMA key = '${key}'`;
}

export async function readCipherVersion(
  connection: SqlConnection,
): Promise<string | null> {
  const row = await connection.get<{ cipher_version?: string | null }>(
    "PRAGMA cipher_version",
  );
  const value = row?.cipher_version;
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

export async function unlockDatabase(input: {
  connection: SqlConnection;
  key: string;
  databaseExistedBeforeOpen: boolean;
  deleteUnverifiedNewFile: () => Promise<void>;
}): Promise<UnlockResult> {
  const cipherVersion = await readCipherVersion(input.connection);
  if (cipherVersion === null) {
    await input.connection.close();
    if (!input.databaseExistedBeforeOpen) {
      await input.deleteUnverifiedNewFile();
    }
    return {
      ok: false,
      code: "sqlcipher-unavailable",
      message:
        "PRAGMA cipher_version returned no version. This build does not include SQLCipher, so the journal was not opened. PRAGMA key is not treated as proof of encryption.",
    };
  }

  try {
    await input.connection.exec(quoteSqlCipherKey(input.key));
  } catch (error) {
    await input.connection.close();
    if (!input.databaseExistedBeforeOpen) {
      await input.deleteUnverifiedNewFile();
    }
    const detail = error instanceof Error ? error.message : "unknown error";
    return {
      ok: false,
      code: "key-rejected",
      message: `The database key was rejected. ${detail}`,
    };
  }

  return { ok: true, cipherVersion };
}

const MIGRATIONS = [
  ...FOUNDATION_MIGRATIONS,
  { version: CANONICAL_MIGRATION_VERSION, sql: CANONICAL_MIGRATION_SQL },
  { version: FORMULA_CACHE_MIGRATION_VERSION, sql: FORMULA_CACHE_MIGRATION_SQL },
  { version: TRADE_EVIDENCE_MIGRATION_VERSION, sql: TRADE_EVIDENCE_MIGRATION_SQL },
  { version: EVIDENCE_METADATA_MIGRATION_VERSION, sql: EVIDENCE_METADATA_MIGRATION_SQL },
  { version: BACKTEST_MIGRATION_VERSION, sql: BACKTEST_MIGRATION_SQL },
  { version: PSYCHOLOGY_MIGRATION_VERSION, sql: PSYCHOLOGY_MIGRATION_SQL },
  { version: TAG_MIGRATION_VERSION, sql: TAG_MIGRATION_SQL },
  { version: BACKUP_LOG_MIGRATION_VERSION, sql: BACKUP_LOG_MIGRATION_SQL },
] as const;

function migrationSeal(sql: string): string {
  return bytesToHex(sha256(new TextEncoder().encode(sql)));
}

export async function initializeFoundation(
  connection: SqlConnection,
  now: () => string = () => new Date().toISOString(),
): Promise<void> {
  await connection.exec("PRAGMA foreign_keys = ON");
  await connection.exec(
    "CREATE TABLE IF NOT EXISTS schema_migrations (version TEXT PRIMARY KEY NOT NULL, applied_at TEXT NOT NULL)",
  );
  await connection.exec(
    "CREATE TABLE IF NOT EXISTS schema_migration_seal (version TEXT PRIMARY KEY NOT NULL, sha256 TEXT NOT NULL)",
  );
  for (const migration of MIGRATIONS) {
    const seal = migrationSeal(migration.sql);
    const existing = await connection.get<{ version: string }>(
      "SELECT version FROM schema_migrations WHERE version = ?",
      [migration.version],
    );
    const stored = await connection.get<{ sha256: string }>(
      "SELECT sha256 FROM schema_migration_seal WHERE version = ?",
      [migration.version],
    );
    if (existing) {
      if (stored && stored.sha256 !== seal) {
        throw new Error(`Migration ${migration.version} no longer matches the copy that was applied.`);
      }
      if (!stored) {
        await connection.run("INSERT INTO schema_migration_seal (version, sha256) VALUES (?, ?)", [
          migration.version,
          seal,
        ]);
      }
      continue;
    }
    await connection.exec("BEGIN IMMEDIATE");
    try {
      await connection.exec(migration.sql);
      await connection.run("INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)", [
        migration.version,
        now(),
      ]);
      await connection.run("INSERT INTO schema_migration_seal (version, sha256) VALUES (?, ?)", [
        migration.version,
        seal,
      ]);
      await connection.exec("COMMIT");
    } catch (error) {
      await connection.exec("ROLLBACK");
      throw error;
    }
  }
}

export async function assertIntegrity(connection: SqlConnection): Promise<void> {
  const row = await connection.get<{ integrity_check?: string }>(
    "PRAGMA integrity_check",
  );
  if (row?.integrity_check !== "ok") {
    throw new Error("PRAGMA integrity_check did not return ok.");
  }
}
