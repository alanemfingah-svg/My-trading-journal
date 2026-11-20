import { describe, expect, it } from "vitest";

import {
  assertIntegrity,
  initializeFoundation,
  quoteSqlCipherKey,
  readCipherVersion,
  unlockDatabase,
} from "./open-journal";
import { openNodeMemoryDatabase } from "./node-connection";
import { FOUNDATION_MIGRATION_SQL } from "./migrations";
import type { SqlConnection } from "./types";

class FakeConnection implements SqlConnection {
  cipherVersion: string | null;
  statements: string[] = [];
  closed = false;

  constructor(cipherVersion: string | null) {
    this.cipherVersion = cipherVersion;
  }

  async exec(sql: string) {
    this.statements.push(sql);
    if (sql.startsWith("PRAGMA key") && this.cipherVersion === "reject-key") {
      throw new Error("key rejected");
    }
  }

  async get<T extends Record<string, unknown>>(sql: string) {
    if (sql === "PRAGMA cipher_version") {
      return { cipher_version: this.cipherVersion } as unknown as T;
    }
    return null;
  }

  async all<T extends Record<string, unknown>>() {
    return [] as T[];
  }

  async run() {}

  async close() {
    this.closed = true;
  }
}

describe("SQLCipher unlock", () => {
  it("refuses to continue when cipher_version is missing and deletes only a new file", async () => {
    const connection = new FakeConnection(null);
    let deleted = false;
    const result = await unlockDatabase({
      connection,
      key: "a".repeat(64),
      databaseExistedBeforeOpen: false,
      deleteUnverifiedNewFile: async () => {
        deleted = true;
      },
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe("sqlcipher-unavailable");
    }
    expect(connection.closed).toBe(true);
    expect(connection.statements.some((sql) => sql.startsWith("PRAGMA key"))).toBe(false);
    expect(deleted).toBe(true);
  });

  it("does not delete an existing database when SQLCipher is missing", async () => {
    const connection = new FakeConnection("");
    let deleted = false;
    const result = await unlockDatabase({
      connection,
      key: "ab".repeat(32),
      databaseExistedBeforeOpen: true,
      deleteUnverifiedNewFile: async () => {
        deleted = true;
      },
    });
    expect(result.ok).toBe(false);
    expect(deleted).toBe(false);
    expect(connection.closed).toBe(true);
  });

  it("applies the key only after a cipher version is present", async () => {
    const connection = new FakeConnection("4.6.1");
    const key = "0123456789abcdef".repeat(4);
    const result = await unlockDatabase({
      connection,
      key,
      databaseExistedBeforeOpen: true,
      deleteUnverifiedNewFile: async () => {
        throw new Error("existing database must not be deleted");
      },
    });
    expect(result).toEqual({ ok: true, cipherVersion: "4.6.1" });
    expect(connection.statements).toEqual([quoteSqlCipherKey(key)]);
    expect(connection.closed).toBe(false);
  });
});

describe("foundation migrations", () => {
  it("creates only the foundation tables and can run twice", async () => {
    expect(FOUNDATION_MIGRATION_SQL).not.toMatch(/\bREAL\b/);
    const connection = openNodeMemoryDatabase();
    await initializeFoundation(connection, () => "2026-11-12T00:00:00.000Z");
    await initializeFoundation(connection, () => "2026-11-12T00:00:00.000Z");
    await assertIntegrity(connection);
    const tables = await connection.all<{ name: string }>(
      "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name",
    );
    const names = tables.map((table) => table.name);
    expect(names).toContain("app_settings");
    expect(names).toContain("schema_migrations");
    expect(names).toContain("trading_accounts");
    expect(names).not.toContain("empty_db");
    const settings = await connection.get<{
      trading_timezone: string | null;
      display_currency: string | null;
    }>("SELECT trading_timezone, display_currency FROM app_settings");
    expect(settings).toEqual({
      trading_timezone: null,
      display_currency: null,
    });
    const versions = await connection.all<{ version: string }>(
      "SELECT version FROM schema_migrations",
    );
    expect(versions.map((item) => item.version)).toEqual(["001_foundation", "002_canonical_business", "003_formula_cache", "004_trade_evidence", "005_evidence_metadata", "006_backtesting", "007_psychology_finance_sync", "008_self_report_tags", "009_backup_log"]);
    await connection.close();
  });

  it("reads a null cipher version from a plain SQLite file", async () => {
    const connection = openNodeMemoryDatabase();
    expect(await readCipherVersion(connection)).toBeNull();
    await connection.close();
  });
});
