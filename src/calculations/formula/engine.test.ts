import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { openNodeMemoryDatabase } from "../../database/node-connection";
import { initializeFoundation } from "../../database/open-journal";
import { invalidateFormulaCache, readFormulaCache, writeFormulaCache } from "./cache";
import { compileCatalog, schemaFrom } from "./compile";
import { isoWeek } from "./dates";
import { evaluateCompiled, type FormulaStore } from "./evaluate";
import { consolidatedWinRate } from "./metrics";
import { parseFormula } from "./parse";
import type { FormulaValue, PageRef } from "./types";

const properties = JSON.parse(readFileSync("docs/source-reconstruction/prompt-03/exports/property-register.json", "utf8")).properties as {
  databaseId: string;
  propertyId: string;
  property: string;
  type: string;
}[];
const catalog = JSON.parse(readFileSync("docs/source-reconstruction/prompt-03/exports/formula-catalog.json", "utf8")).formulas as {
  databaseId: string;
  propertyId: string;
  expression: string;
  tokenReferences: { collectionId: string; propertyId: string }[];
  unresolvedTokens: string[];
}[];
const relations = JSON.parse(readFileSync("docs/source-reconstruction/prompt-03/exports/relation-cardinality.json", "utf8")).relationProperties as {
  sourceCollectionId: string;
  sourcePropertyId: string;
  targetCollectionId: string | null;
  targetResolved: boolean;
}[];
const dependencies = JSON.parse(readFileSync("docs/source-reconstruction/prompt-03/exports/formula-dependencies.json", "utf8")) as {
  edgeCount: number;
  cycleCount: number;
  independentFormulaCount: number;
  dependentFormulaCount: number;
  longestFormulaChain: number;
};

const compiled = compileCatalog({ properties, formulas: catalog, relations });
const schema = schemaFrom(compiled.properties, relations);
const byKey = new Map(compiled.formulas.map((formula) => [`${formula.collectionId}\u0000${formula.propertyId}`, formula]));

function runExpression(expression: string, phrases: string[] = []): FormulaValue {
  const ast = parseFormula(expression, phrases);
  return evaluateCompiled(
    { collectionId: "synthetic", propertyId: "expr", expression, ast, status: "compiled", timeDependent: false, functions: [] },
    {
      schema,
      store: { read: () => ({ type: "empty" }), related: () => [] },
      compiled: byKey,
      clock: new Date("2023-01-02T00:00:00Z"),
      timeZone: "UTC",
      page: { collectionId: "synthetic", id: "row" },
    },
  );
}

describe("formula engine", () => {
  it("accounts for every source expression and blocks only ~DIU", () => {
    expect(compiled.formulas).toHaveLength(423);
    expect(compiled.formulas.filter((formula) => formula.status === "parse-error")).toEqual([]);
    const blocked = compiled.formulas.filter((formula) => formula.status === "blocked");
    expect(blocked.map((formula) => formula.propertyId)).toEqual(["Ax[v"]);
    expect(blocked[0]?.expression).toContain("[~DIU]");
    expect(compiled.formulas.filter((formula) => formula.status === "compiled")).toHaveLength(422);
    expect(dependencies.edgeCount).toBe(3924);
    expect(dependencies.cycleCount).toBe(0);
    expect(dependencies.independentFormulaCount).toBe(102);
    expect(dependencies.dependentFormulaCount).toBe(321);
    expect(dependencies.longestFormulaChain).toBe(4);
    expect(isoWeek({ year: 2023, month: 1, day: 2 })).toBe(1);
  });

  it("follows the documented empty, week, and arithmetic examples", () => {
    expect(runExpression("empty(0)")).toEqual({ type: "boolean", value: true });
    expect(runExpression('empty("")')).toEqual({ type: "boolean", value: true });
    expect(runExpression("empty([])")).toEqual({ type: "boolean", value: true });
    expect(runExpression("empty(false)")).toEqual({ type: "boolean", value: false });
    expect(runExpression('parseDate("2023-01-02").week()')).toEqual({ type: "number", value: "1" });
    expect(runExpression('day(parseDate("2023-07-10"))')).toEqual({ type: "number", value: "1" });
    expect(runExpression('date(parseDate("2023-07-10"))')).toEqual({ type: "number", value: "10" });
    expect(runExpression("round(-0.6)")).toEqual({ type: "number", value: "-1" });
    expect(runExpression("divide(5, 10)")).toEqual({ type: "number", value: "0.5" });
    expect(runExpression("1 / 0").type).toBe("error");
    const calls = [
      "abs(-10)", "and(true, false)", "at([1, 2, 3], 1)", "ceil(0.4)", "concat([1], [2])",
      'contains("Notion", "ot")', 'date(parseDate("2023-07-10"))', 'dateAdd(parseDate("2023-01-01"), 1, "days")',
      'dateBetween(parseDate("2023-01-02"), parseDate("2023-01-01"), "days")', 'dateEnd(parseDate("2023-01-01"))',
      'dateStart(parseDate("2023-01-01"))', 'dateSubtract(parseDate("2023-01-02"), 1, "days")', 'day(parseDate("2023-07-10"))',
      "divide(5, 10)", "empty(0)", "every([1, 2], current > 0)", "filter([1, 2, 3], current > 1)", "first([1, 2])",
      "flat([[1], [2]])", "floor(0.4)", "format(1234)", 'formatDate(parseDate("2023-07-10"), "YYYY-MM-DD")',
      'formatNumber(1.2, "usd", 0)', "if(true, 1, 2)", "ifs(false, 1, true, 2, 3)", "includes([1, 2], 2)",
      'join(["a", "b"], ", ")', "last([1, 2])", 'length("hello")', 'let(person, "Ada", person)', "lets(a, 1, b, 2, a + b)",
      "map([1, 2], current + 1)", "max(1, 3)", "mean(1, 2, 3)", "median(1, 2, 4)", "min(1, 3)", "mod(5, 2)",
      'month(parseDate("2023-07-10"))', "multiply(5, 10)", "not(false)", "now()", "or(false, true)",
      'parseDate("2023-01-02")', 'repeat("0", 2)', 'replace("aa", "a", "b")', 'replaceAll("aa", "a", "b")',
      "reverse([1, 2])", "round(0.4)", "slice([1, 2, 3], 1)", "sort([3, 1, 2])", 'split("a,b", ",")', "sqrt(4)",
      'style("Notion", "blue")', 'substring("Notion", 0, 3)', "sum(1, 2, 3)", 'toNumber("2")', "today()",
      "unique([1, 1, 2])", 'week(parseDate("2023-01-02"))', 'year(parseDate("2023-07-10"))',
    ];
    const failed = calls.filter((expression) => runExpression(expression).type === "error");
    expect(failed).toEqual([]);
  });

  it("evaluates ten thousand Net PnL calculations", () => {
    const net = compiled.formulas.find((formula) => formula.propertyId === "}u<f");
    expect(net).toBeDefined();
    const tradeCollection = net?.collectionId ?? "";
    const gross = schema.propertyByName(tradeCollection, "Gross PnL")?.propertyId;
    const fees = schema.propertyByName(tradeCollection, "Fees")?.propertyId;
    const manual = new Map<string, FormulaValue>();
    if (gross) manual.set(gross, { type: "number", value: "10.50" });
    if (fees) manual.set(fees, { type: "number", value: "0.25" });
    const store: FormulaStore = { read: (_page, propertyId) => manual.get(propertyId) ?? { type: "empty" }, related: () => [] };
    const started = performance.now();
    for (let index = 0; index < 10000; index += 1) {
      evaluateCompiled(net!, { schema, store, compiled: byKey, clock: new Date("2026-01-01T00:00:00Z"), timeZone: "UTC", page: { collectionId: tradeCollection, id: String(index) } });
    }
    const elapsed = performance.now() - started;
    expect(elapsed).toBeLessThan(8000);
    expect(elapsed).toBeGreaterThan(0);
  });

  it("keeps Net PnL, Backtest, and Outcome on the source expressions", () => {
    const net = compiled.formulas.find((formula) => formula.propertyId === "}u<f");
    const backtest = compiled.formulas.find((formula) => formula.propertyId === "vb>f");
    const outcome = compiled.formulas.find((formula) => formula.propertyId === "[SUI");
    expect(net?.expression).toBe("Gross PnL-Fees");
    expect(backtest?.expression).toContain('== "Backtest"');
    expect(outcome?.expression).toContain("Maximum Profit");
    expect(outcome?.expression).toContain("Capital Protected");
    const idOf = (collectionId: string, name: string) => schema.propertyByName(collectionId, name)?.propertyId;
    const tradeCollection = net?.collectionId ?? "";
    const gross = idOf(tradeCollection, "Gross PnL");
    const fees = idOf(tradeCollection, "Fees");
    const marker = idOf(tradeCollection, "Actual RR achieved: W(+1), L(-1), BE(0)");
    const maxRr = idOf(tradeCollection, "Max RR reached");
    const manual = new Map<string, FormulaValue>();
    if (gross) manual.set(gross, { type: "number", value: "10.50" });
    if (fees) manual.set(fees, { type: "number", value: "0.25" });
    if (marker) manual.set(marker, { type: "number", value: "1" });
    if (maxRr) manual.set(maxRr, { type: "number", value: "1" });
    const store: FormulaStore = {
      read: (_page: PageRef, propertyId: string) => manual.get(propertyId) ?? { type: "empty" },
      related: () => [],
    };
    const result = net ? evaluateCompiled(net, { schema, store, compiled: byKey, clock: new Date("2026-01-01T00:00:00Z"), timeZone: "UTC", page: { collectionId: tradeCollection, id: "trade" } }) : { type: "empty" as const };
    expect(result).toEqual({ type: "number", value: "10.25" });
    if (outcome && net) {
      manual.set(net.propertyId, { type: "number", value: "10.25" });
      const text = evaluateCompiled(outcome, { schema, store, compiled: byKey, clock: new Date("2026-01-01T00:00:00Z"), timeZone: "UTC", page: { collectionId: tradeCollection, id: "trade" } });
      expect(text.type === "styled" ? text.value : text).toMatchObject({ type: "text", value: "🚀 Maximum Profit!" });
    }
  });

  it("does not replace a source win rate and keeps the extension separate", () => {
    const rate = consolidatedWinRate([
      { id: "a", accountId: "1", accountType: "Live", closed: true, classification: "Win", currency: null, grossPnl: null, fees: null, netPnl: null },
      { id: "b", accountId: "1", accountType: "Live", closed: true, classification: "Loss", currency: null, grossPnl: null, fees: null, netPnl: null },
      { id: "c", accountId: "1", accountType: "Live", closed: true, classification: "Break-even", currency: "USD", grossPnl: "1", fees: "2", netPnl: "-1" },
      { id: "d", accountId: "2", accountType: "Backtest", closed: true, classification: "Win", currency: null, grossPnl: null, fees: null, netPnl: null },
    ], { accountType: "Live" });
    expect(rate.percent).toBe("50.00");
    expect(rate.breakEven).toBe(1);
    expect(rate.denominator).toBe(2);
    expect(rate.label).toContain("OWNER-REQUESTED");
    expect(consolidatedWinRate([]).percent).toBeNull();
  });

  it("evaluates every compiled formula on an empty record without throwing", () => {
    for (const formula of compiled.formulas) {
      if (formula.status !== "compiled") continue;
      const value = evaluateCompiled(formula, {
        schema,
        store: { read: () => ({ type: "empty" }), related: () => [] },
        compiled: byKey,
        clock: new Date("2026-01-15T12:00:00Z"),
        timeZone: "UTC",
        page: { collectionId: formula.collectionId, id: "empty-record" },
      });
      expect(value.type).not.toBeUndefined();
    }
  });

  it("invalidates a cached formula without keeping a stale result", async () => {
    const connection = openNodeMemoryDatabase();
    await initializeFoundation(connection);
    await writeFormulaCache(connection, {
      collectionId: "c",
      recordId: "r",
      propertyId: "p",
      dependencyVersion: "1",
      status: "evaluated",
      resultJson: '{"type":"number","value":"1"}',
      errorCategory: null,
      evaluatedAt: "2026-01-01T00:00:00Z",
    });
    expect(await readFormulaCache(connection, { collectionId: "c", recordId: "r", propertyId: "p", dependencyVersion: "2" })).toBeNull();
    await invalidateFormulaCache(connection, [{ collectionId: "c", propertyId: "p" }]);
    expect(await readFormulaCache(connection, { collectionId: "c", recordId: "r", propertyId: "p", dependencyVersion: "1" })).toBeNull();
    await connection.close();
  });
});
