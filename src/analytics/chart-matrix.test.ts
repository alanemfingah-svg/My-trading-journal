import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { openNodeFileDatabase } from "../database/node-connection";
import { initializeFoundation } from "../database/open-journal";
import { createFinanceAccount } from "../domain/finance-repository";
import { Decimal } from "decimal.js";

import { canonicalize } from "../calculations/decimal";
import { chartCacheKey, factsForChart, financeSeries, loadFinanceBalances } from "./chart-query";
import { createLoadGate } from "./load-gate";
import { loadFacts } from "./load-facts";
import { chartsAffectedBy, type ChartSourceSpec } from "./map-source-chart";
import { calendarBucket } from "./periods";
import { originOf, selectPopulation, type TradeFact } from "./population";
import { chartFromFacts, type ChartMemberships } from "./series";
import { SOURCE_CHARTS } from "./source-registry";

function fact(patch: Partial<TradeFact> & Pick<TradeFact, "id">): TradeFact {
  const runId = patch.runId ?? null;
  const accountType = patch.accountType ?? "Live";
  return {
    status: "Closed",
    accountId: "desk",
    accountLabel: "Desk",
    accountType,
    symbolId: "eurusd",
    symbolLabel: "EURUSD",
    modelId: "orb",
    modelLabel: "ORB",
    sessionId: "london",
    sessionLabel: "London",
    timeframeId: "m15",
    timeframeLabel: "M15",
    position: "Buy",
    typeOfTradeId: "breakout",
    typeOfTradeLabel: "Breakout",
    orderTypeId: "limit",
    orderTypeLabel: "Limit",
    newsImpactId: "high",
    newsLabel: "High",
    title: patch.id,
    grossPnl: null,
    fees: null,
    netPnl: null,
    currency: null,
    actualRr: null,
    maxRr: null,
    entryStart: "2026-01-05T09:30:00.000Z",
    exitAt: "2026-01-05T10:00:00.000Z",
    runId,
    phase: null,
    snapshotSha256: null,
    ...patch,
    sourceBacktest: patch.sourceBacktest ?? accountType === "Backtest",
    runMember: patch.runMember ?? runId !== null,
    origin: originOf(patch.accountType ?? accountType, patch.runId ?? runId),
  };
}

const liveFacts: TradeFact[] = [
  fact({ id: "win", entryStart: "2026-01-05T09:30:00.000Z", grossPnl: "10", fees: "1", netPnl: "9", actualRr: "1", maxRr: "2" }),
  fact({ id: "loss", position: "Sell", typeOfTradeId: "reversal", typeOfTradeLabel: "Reversal", orderTypeId: "market", orderTypeLabel: "Market", newsImpactId: null, newsLabel: null, entryStart: "2026-01-12", grossPnl: "4", fees: "1", netPnl: "3", actualRr: "-1", maxRr: "1" }),
  fact({ id: "be", entryStart: "2026-01-06T15:00:00.000Z", grossPnl: "3", fees: "3", netPnl: "0", actualRr: "0", maxRr: "0.5" }),
  fact({ id: "open", status: "Open", entryStart: "2026-02-02T10:00:00.000Z", grossPnl: null, fees: null, netPnl: null, actualRr: null, maxRr: null }),
  fact({ id: "nomodel", modelId: null, modelLabel: null, entryStart: "2026-01-08T11:00:00.000Z", grossPnl: "8", fees: "1", netPnl: "7", actualRr: "1", maxRr: "3" }),
  fact({ id: "eur", accountId: "other", accountLabel: "Other", modelId: "other-model", modelLabel: "Other model", symbolId: "gbpusd", symbolLabel: "GBPUSD", sessionId: "ny", sessionLabel: "New York", timeframeId: "h1", timeframeLabel: "H1", newsImpactId: "low", newsLabel: "Low", entryStart: "2026-02-03T09:00:00.000Z", grossPnl: "20", fees: "0", netPnl: "20", actualRr: "1", maxRr: "4", currency: "EUR" }),
  fact({ id: "backtest", accountId: "bt", accountLabel: "Lab", accountType: "Backtest", sourceBacktest: true, entryStart: "2026-01-05T09:30:00.000Z", grossPnl: "100", fees: "0", netPnl: "100", actualRr: "1", maxRr: "5", currency: "USD" }),
];

const memberships = {
  confluence: new Map([
    ["win", [{ id: "a", label: "News" }, { id: "b", label: "Level" }]],
    ["loss", [{ id: "a", label: "News" }]],
  ]),
  "key-level": new Map([["win", [{ id: "k1", label: "Daily" }]]]),
  "entry-signal": new Map([["win", [{ id: "e1", label: "Close" }]]]),
  "market-condition": new Map([["win", [{ id: "c1", label: "Trend" }]]]),
  sl: new Map([["win", [{ id: "s1", label: "Structure" }]]]),
  tp: new Map([["win", [{ id: "p1", label: "Fixed" }]]]),
};

const financeFixture = [
  { id: "cash", label: "Cash", currency: "USD", balance: "60", reason: "" },
  { id: "blank", label: "Blank", currency: null, balance: null, reason: "no currency" },
];

function bucketOf(fact: TradeFact, chart: ChartSourceSpec): { id: string; label: string } | null {
  if (chart.localGroup === "day" || chart.localGroup === "week" || chart.localGroup === "month") {
    const bucket = calendarBucket(fact.entryStart, chart.localGroup);
    return bucket ? { id: bucket, label: bucket } : null;
  }
  if (chart.localGroup === "weekday") {
    const day = fact.entryStart?.slice(0, 10) ?? "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
    const date = new Date(`${day}T00:00:00Z`);
    const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    return { id: String(date.getUTCDay()), label: names[date.getUTCDay()] ?? day };
  }
  if (chart.localGroup === "hour") {
    if (!fact.entryStart?.includes("T")) return null;
    const hour = fact.entryStart.slice(11, 13);
    return /^\d{2}$/.test(hour) ? { id: hour, label: `${hour}:00` } : null;
  }
  if (chart.localGroup === "news") return fact.newsImpactId ? { id: fact.newsImpactId, label: fact.newsLabel ?? fact.newsImpactId } : null;
  const multi = ["confluence", "key-level", "entry-signal", "market-condition", "sl", "tp"] as const;
  if (multi.includes(chart.localGroup as (typeof multi)[number])) return null;
  const fields = {
    account: [fact.accountId, fact.accountLabel, "No account"],
    model: [fact.modelId, fact.modelLabel, "No model"],
    symbol: [fact.symbolId, fact.symbolLabel, "No symbol"],
    session: [fact.sessionId, fact.sessionLabel, "No session"],
    timeframe: [fact.timeframeId, fact.timeframeLabel, "No timeframe"],
    position: [fact.position, fact.position, "No position"],
    "trade-type": [fact.typeOfTradeId, fact.typeOfTradeLabel, "No type"],
    "order-type": [fact.orderTypeId, fact.orderTypeLabel, "No order type"],
    title: [fact.id, fact.title, "Untitled"],
  } as const;
  const field = fields[chart.localGroup as keyof typeof fields];
  if (!field) return null;
  return { id: field[0] ?? "unset", label: field[1] ?? field[0] ?? field[2] };
}

function measureOf(facts: readonly TradeFact[], chart: ChartSourceSpec): { value: string | null; currency: string | null } {
  if (chart.localMeasure === "count") return { value: String(facts.length), currency: null };
  if (chart.localMeasure === "win-rate") {
    const classified = facts.filter((fact) => fact.status === "Closed" && fact.actualRr !== null && fact.actualRr !== "0");
    if (classified.length === 0) return { value: null, currency: null };
    const wins = classified.filter((fact) => Number(fact.actualRr) > 0).length;
    const scale = new Decimal(10).pow(chart.roundDigits ?? 3);
    const value = canonicalize(new Decimal(wins).dividedBy(classified.length).times(scale).toDecimalPlaces(0, Decimal.ROUND_HALF_UP).dividedBy(scale));
    return { value, currency: null };
  }
  if (chart.localMeasure === "net") {
    const closed = facts.filter((fact) => fact.status === "Closed" && fact.netPnl !== null);
    const labeled = [...new Set(closed.flatMap((fact) => fact.currency ? [fact.currency] : []))];
    const unlabeled = closed.some((fact) => !fact.currency);
    if (closed.length === 0 || labeled.length > 1 || (labeled.length === 1 && unlabeled)) return { value: null, currency: null };
    const value = canonicalize(closed.reduce((total, fact) => total.plus(fact.netPnl ?? "0"), new Decimal(0)));
    return { value, currency: labeled[0] ?? null };
  }
  const field = chart.localMeasure === "marker-sum" ? "actualRr" : "maxRr";
  const present = facts.flatMap((fact) => fact[field] ? [fact[field]] : []);
  if (present.length === 0) return { value: null, currency: null };
  return { value: canonicalize(present.reduce((total, value) => total.plus(value), new Decimal(0))), currency: null };
}

function expectedSeries(chart: ChartSourceSpec, rows: readonly TradeFact[], links: ChartMemberships) {
  if (chart.localMeasure === "finance-balance") {
    return financeSeries(financeFixture).series.map((series) => ({
      id: series.id,
      points: series.points.map((point) => [point.label, point.value, point.currency] as const),
    }));
  }
  const multi = links[chart.localGroup as keyof ChartMemberships];
  const cells = new Map<string, { stack: string; label: string; facts: TradeFact[] }>();
  for (const fact of rows) {
    const groups = multi ? (multi.get(fact.id) ?? []) : [bucketOf(fact, chart)].flatMap((group) => group ? [group] : []);
    for (const group of groups) {
      const stack = chart.stackProperty === "Dj<V" ? fact.accountId ?? "unset" : "all";
      const key = `${stack}\u0000${group.id}`;
      const current = cells.get(key) ?? { stack, label: group.label, facts: [] };
      if (!current.facts.some((item) => item.id === fact.id)) current.facts.push(fact);
      cells.set(key, current);
    }
  }
  const series = new Map<string, { id: string; points: { label: string; value: string | null; currency: string | null }[] }>();
  for (const cell of cells.values()) {
    const measured = measureOf(cell.facts, chart);
    const current = series.get(cell.stack) ?? { id: cell.stack, points: [] };
    current.points.push({ label: cell.label, value: measured.value, currency: measured.currency });
    series.set(cell.stack, current);
  }
  return [...series.values()].map((item) => {
    const points = item.points.slice().sort((left, right) => left.label.localeCompare(right.label));
    if (!(chart.cumulative && chart.localMeasure === "net" && chart.localGroup === "day")) {
      return { id: item.id, points: points.map((point) => [point.label, point.value, point.currency] as const) };
    }
    let running = new Decimal(0);
    let seen: string | null | undefined;
    let blocked = false;
    return {
      id: item.id,
      points: points.map((point) => {
        if (blocked || point.value === null) return [point.label, blocked && point.value !== null ? null : point.value, point.currency] as const;
        if (seen === undefined) seen = point.currency;
        else if (seen !== point.currency) {
          blocked = true;
          return [point.label, null, point.currency] as const;
        }
        running = running.plus(point.value);
        return [point.label, canonicalize(running), point.currency] as const;
      }),
    };
  });
}

function pointsOf(id: string, scope: { accountId?: string } = {}) {
  const chart = SOURCE_CHARTS.find((item) => item.id === id);
  if (!chart) throw new Error(id);
  const facts = factsForChart(selectPopulation(liveFacts, "live"), chart, scope);
  const data = chart.localMeasure === "finance-balance" ? financeSeries([]) : chartFromFacts(facts, chart, memberships);
  return data.series.map((series) => ({
    id: series.id,
    points: series.points.map((point) => [point.label, point.value, point.currency] as const),
  }));
}

describe("each source chart", () => {
  it("draws an individual result for all 75 ids", () => {
    expect(SOURCE_CHARTS).toHaveLength(75);
    expect(new Set(SOURCE_CHARTS.map((chart) => chart.id)).size).toBe(75);
    const blocked: string[] = [];
    for (const chart of SOURCE_CHARTS) {
      const facts = factsForChart(selectPopulation(liveFacts, "live"), chart);
      const data = chart.localMeasure === "finance-balance"
        ? financeSeries(financeFixture)
        : chartFromFacts(facts, chart, memberships);
      const actual = data.series.map((series) => ({
        id: series.id,
        points: series.points.map((point) => [point.label, point.value, point.currency] as const),
      }));
      expect(actual).toEqual(expectedSeries(chart, facts, memberships));
      expect(data.message.length).toBeGreaterThan(0);
      const numeric = data.series.some((series) => series.points.some((point) => point.value !== null));
      if (!numeric) blocked.push(`${chart.id} ${chart.name} ${chart.localGroup} ${chart.localMeasure}`);
      for (const series of data.series) {
        for (const point of series.points) {
          if (point.value !== null) expect(point.value).toMatch(/^-?\d+(\.\d+)?$/);
        }
      }
    }
    expect(blocked).toEqual([]);
    expect(pointsOf("e0d32844-b64c-822d-aca6-08f51284e2fd")).toEqual([
      { id: "desk", points: [["2026-01-05", "9", null], ["2026-01-06", "9", null], ["2026-01-12", "12", null]] },
      { id: "other", points: [["2026-02-03", "20", "EUR"]] },
    ]);
    expect(pointsOf("46032844-b64c-82cc-a325-8856b0358bd1")).toEqual([
      { id: "all", points: [["2026-W02", "9", null], ["2026-W03", "3", null], ["2026-W06", "20", "EUR"]] },
    ]);
    expect(pointsOf("53e32844-b64c-8329-bc8d-08abf4b33160")).toEqual([
      { id: "desk", points: [["2026-01", "12", null]] },
      { id: "other", points: [["2026-02", "20", "EUR"]] },
    ]);
    expect(pointsOf("b8932844-b64c-8284-8af8-88b9318a99b0")).toEqual([
      { id: "all", points: [["Buy", "4", null], ["Sell", "1", null]] },
    ]);
    const accounts = pointsOf("db232844-b64c-833c-8d69-083193ada62c");
    expect(accounts).toEqual([
      { id: "all", points: [["Desk", "0.67", null], ["Other", "1", null]] },
    ]);
    expect(pointsOf("4b932844-b64c-83b8-ad5b-88d5cdb299e1", { accountId: "desk" })[0]?.points.every((point) => point[0] === "Desk")).toBe(true);
    expect(factsForChart(selectPopulation(liveFacts, "live"), SOURCE_CHARTS[0]!, { accountId: "desk" }).some((item) => item.accountId === "other")).toBe(false);
  });

  it("drops a stale load and keeps a chart current after restart", async () => {
    const gate = createLoadGate();
    const first = gate.start();
    const second = gate.start();
    expect(gate.isCurrent(first)).toBe(false);
    expect(gate.isCurrent(second)).toBe(true);
    const path = join(mkdtempSync(join(tmpdir(), "tmj-chart-")), "journal.sqlite");
    const connection = openNodeFileDatabase(path);
    await initializeFoundation(connection);
    await connection.run("INSERT INTO trading_accounts (id, account, type) VALUES ('desk', 'Desk', 'Live')");
    await connection.run("INSERT INTO models (id, model) VALUES ('orb', 'ORB')");
    await connection.run("INSERT INTO trades (id, trade, account, model, status, gross_pnl, fees, entry_exit_date) VALUES ('win', 'Synthetic', 'desk', 'orb', 'Closed', '10', '1', ?)", [JSON.stringify({ start: "2026-01-05T09:30:00.000Z", end: null, isDateTime: true })]);
    const daily = SOURCE_CHARTS.find((chart) => chart.id === "33832844-b64c-83aa-8791-8850f4eda57e");
    const beforeKey = chartCacheKey({ viewId: daily!.id, population: "live", period: "all", accountId: "desk", modelId: "orb", symbolId: "", sessionId: "", currency: "", revision: 1 });
    const firstDraw = chartFromFacts(factsForChart(await loadFacts(connection, { population: "live" }), daily!, { accountId: "desk" }), daily!);
    expect(firstDraw.series[0]?.points[0]?.value).toBe("9");
    await connection.run("UPDATE trades SET gross_pnl = '4' WHERE id = 'win'");
    const edited = chartFromFacts(factsForChart(await loadFacts(connection, { population: "live" }), daily!, { accountId: "desk" }), daily!);
    expect(edited.series[0]?.points[0]?.value).toBe("3");
    expect(chartCacheKey({ viewId: daily!.id, population: "live", period: "all", accountId: "desk", modelId: "orb", symbolId: "", sessionId: "", currency: "", revision: 2 })).not.toBe(beforeKey);
    expect(chartsAffectedBy(SOURCE_CHARTS, "trades").some((chart) => chart.localMeasure === "finance-balance")).toBe(false);
    const financeId = await createFinanceAccount(connection, { name: "Cash", currency: "USD", initialAmount: "100" });
    expect((await loadFinanceBalances(connection)).find((item) => item.id === financeId)?.balance).toBe("100");
    await connection.close();
    const reopened = openNodeFileDatabase(path);
    const again = chartFromFacts(factsForChart(await loadFacts(reopened, { population: "live" }), daily!, { accountId: "desk" }), daily!);
    expect(again.series[0]?.points[0]?.value).toBe("3");
    expect((await loadFinanceBalances(reopened))[0]?.balance).toBe("100");
    await reopened.close();
  });
});
