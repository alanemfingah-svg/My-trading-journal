import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { CANONICAL_MIGRATION_SQL } from "./generated/canonical-migration-sql";
import { openNodeMemoryDatabase } from "./node-connection";
import { initializeFoundation } from "./open-journal";

const business = JSON.parse(readFileSync("docs/implementation/prompt-05/exports/business-schema.json", "utf8")) as {
  physicalTables: number;
  junctionTables: number;
  foreignKeys: number;
  unresolvedRelations: number;
  formulas: number;
  formulaEdges: number;
  functions: number;
};

describe("canonical business schema", () => {
  it("matches the reconciled source counts and keeps foundation tables", async () => {
    expect(business).toMatchObject({
      physicalTables: 74,
      junctionTables: 60,
      foreignKeys: 82,
      unresolvedRelations: 5,
      formulas: 423,
      formulaEdges: 3924,
      functions: 60,
    });
    expect(CANONICAL_MIGRATION_SQL).not.toMatch(/\bREAL\b/);
    const connection = openNodeMemoryDatabase();
    await initializeFoundation(connection);
    await initializeFoundation(connection);
    const tables = await connection.all<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table'");
    const names = new Set(tables.map((table) => table.name));
    expect(names.has("app_settings")).toBe(true);
    expect(names.has("trading_accounts")).toBe(true);
    expect(names.has("trades")).toBe(true);
    expect(names.has("decision_review")).toBe(true);
    expect(names.has("empty_db")).toBe(false);
    expect(names.has("market_direction")).toBe(false);
    expect(names.has("trading_plan")).toBe(false);
    expect(names.has("trading_accounts__live_trades")).toBe(false);
    expect(await connection.get("SELECT count(*) AS n FROM source_collection")).toEqual({ n: 75 });
    expect(await connection.get("SELECT count(*) AS n FROM formula_definition")).toEqual({ n: 423 });
    expect(await connection.get("SELECT count(*) AS n FROM formula_dependency")).toEqual({ n: 3924 });
    expect(await connection.get("SELECT count(*) AS n FROM formula_function")).toEqual({ n: 60 });
    expect(await connection.get("SELECT count(*) AS n FROM source_automation")).toEqual({ n: 16 });
    expect(await connection.get("SELECT sum(action_count) AS n FROM source_automation")).toEqual({ n: 24 });
    expect(await connection.get("SELECT count(*) AS n FROM source_view")).toEqual({ n: 309 });
    expect(await connection.get("SELECT count(*) AS n FROM source_template")).toEqual({ n: 69 });
    expect(await connection.get("SELECT count(*) AS n FROM unresolved_relation")).toEqual({ n: 5 });
    expect(await connection.get("SELECT count(*) AS n FROM formula_definition WHERE resolution_status = 'unresolved'")).toEqual({ n: 1 });
    const diu = await connection.get<{ expression: string }>(
      "SELECT expression FROM formula_definition WHERE expression LIKE '%~DIU%'",
    );
    expect(diu?.expression).toContain("~DIU");
    expect(diu?.expression).not.toContain("Direction");
    await connection.close();
  });

  it("rejects a trade that points at a missing account and keeps decimals as text", async () => {
    const connection = openNodeMemoryDatabase();
    await initializeFoundation(connection);
    await expect(connection.run("INSERT INTO trades (id, account) VALUES ('t1', 'missing')")).rejects.toThrow(/FOREIGN KEY/i);
    await connection.run("INSERT INTO trading_accounts (id, account, type, goal) VALUES ('a1', 'Desk', 'Challange', '10.50')");
    const stored = await connection.get<{ goal: string }>("SELECT goal FROM trading_accounts WHERE id = 'a1'");
    expect(stored?.goal).toBe("10.50");
    await expect(connection.run("INSERT INTO trading_accounts (id, type) VALUES ('a2', 'Challenge')")).rejects.toThrow(/CHECK/i);
    await connection.close();
  });

  it("keeps the six exports aligned with their schema", () => {
    const directory = "docs/implementation/prompt-05/exports";
    const business = JSON.parse(readFileSync(`${directory}/business-schema.json`, "utf8"));
    const requirements = JSON.parse(readFileSync(`${directory}/requirement-traceability.json`, "utf8"));
    const analytics = JSON.parse(readFileSync(`${directory}/analytics-data-contract.json`, "utf8"));
    const migrations = JSON.parse(readFileSync(`${directory}/migration-catalog.json`, "utf8"));
    expect(business.physicalTables).toBe(74);
    expect(business.views).toBe(309);
    expect(requirements.requirements).toHaveLength(50);
    expect(new Set(requirements.requirements.map((item: { id: string }) => item.id)).size).toBe(50);
    for (const item of requirements.requirements) {
      expect(item.id).toMatch(/^REQ-\d{3}$/);
      expect(item.description).toBeTruthy();
      expect(item.verification).toBeTruthy();
      expect(typeof item.ownerApprovalRequired).toBe("boolean");
    }
    expect(analytics.calculatedNow).toBe(false);
    expect(analytics.consolidatedWinRateRequiresApproval).toBe(true);
    expect(analytics.summaryMetrics).toHaveLength(11);
    expect(migrations.migrations.map((item: { version: string }) => item.version)).toEqual([
      "001_foundation",
      "002_canonical_business",
      "003_formula_cache",
      "004_trade_evidence",
      "005_evidence_metadata",
      "006_backtesting",
    ]);
    expect(migrations.migrations[1].sha256).toBe(business.sqlSha256);
  });
});
