import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { openNodeMemoryDatabase } from "../database/node-connection";
import { initializeFoundation } from "../database/open-journal";
import { ChartFigure } from "../charts/ChartFigure";
import { barBoxes, chartSummary, donutArcs, linePoints, tooltipText } from "../charts/layout";
import { ThemeProvider } from "../design-system/theme";
import { calculatedGross, cumulativeNet, extremeTrade, winRate, type BacktestSample } from "../domain/backtest-metrics";
import { createStudy, recordObservation, runReport, startRun } from "../domain/backtest-repository";
import { listTrades, tradingSummary } from "../domain/trade-repository";
import { loadFacts } from "./load-facts";
import { mapSourceChart } from "./map-source-chart";
import { calendarBucket, withinPeriod } from "./periods";
import { originOf, selectPopulation, type TradeFact } from "./population";
import { chartFromFacts, classificationChart, populationReport, type ChartData } from "./series";
import { SOURCE_CHARTS } from "./source-registry";

const catalog = JSON.parse(readFileSync("docs/source-reconstruction/prompt-03/exports/view-catalog.json", "utf8")) as {
  views: { id: string; type: string; name: string | null; database?: string; filters?: unknown[]; chart?: object | null; collectionId?: string }[];
};

function fact(patch: Partial<TradeFact> & Pick<TradeFact, "id">): TradeFact {
  const runId = patch.runId ?? null;
  const accountType = patch.accountType ?? null;
  return {
    status: "Closed",
    accountId: null,
    accountLabel: null,
    accountType,
    symbolId: null,
    symbolLabel: null,
    modelId: null,
    modelLabel: null,
    sessionId: null,
    sessionLabel: null,
    timeframeId: null,
    timeframeLabel: null,
    position: null,
    typeOfTradeId: null,
    orderTypeId: null,
    title: patch.id,
    grossPnl: null,
    fees: null,
    netPnl: null,
    currency: null,
    actualRr: null,
    maxRr: null,
    entryStart: "2026-01-15",
    exitAt: "2026-01-16",
    runId,
    phase: null,
    snapshotSha256: null,
    sourceBacktest: accountType === "Backtest",
    runMember: runId !== null,
    origin: originOf(accountType, runId),
    ...patch,
  };
}

function sample(patch: Partial<BacktestSample> & Pick<BacktestSample, "id">): BacktestSample {
  return {
    closed: true,
    actualRr: null,
    grossPnl: null,
    fees: null,
    netPnl: null,
    currency: "USD",
    exitAt: "2026-01-16",
    symbolId: null,
    timeframeId: null,
    sessionId: null,
    ...patch,
  };
}

describe("source chart registry", () => {
  it("keeps all 309 view ids and all 75 chart ids", () => {
    const views = catalog.views;
    expect(views).toHaveLength(309);
    expect(new Set(views.map((view) => view.id)).size).toBe(309);
    const charts = views.filter((view) => view.type === "chart");
    expect(charts).toHaveLength(75);
    expect(SOURCE_CHARTS.map((chart) => chart.id)).toEqual(charts.map((chart) => chart.id));
    expect(SOURCE_CHARTS.filter((chart) => chart.status === "renderable")).toHaveLength(75);
    expect(SOURCE_CHARTS.filter((chart) => chart.status === "unavailable")).toHaveLength(0);
    expect(SOURCE_CHARTS.every((chart) => chart.localGroup !== "none" && chart.localMeasure !== "none" && chart.renderer !== "none")).toBe(true);
    expect(SOURCE_CHARTS.every((chart, index) => chart.reason.length > 0 && JSON.stringify(chart) === JSON.stringify(mapSourceChart(charts[index]!)))).toBe(true);
    expect(SOURCE_CHARTS.filter((chart) => chart.name === "Weekly" || chart.name === "Weekly P/L").every((chart) => chart.localGroup === "week")).toBe(true);
    expect(SOURCE_CHARTS.filter((chart) => chart.name === "Monthly" || chart.name === "Monthly P/L").every((chart) => chart.localGroup === "month")).toBe(true);
    expect(SOURCE_CHARTS.filter((chart) => chart.localGroup === "week")).toHaveLength(3);
    expect(SOURCE_CHARTS.filter((chart) => chart.localGroup === "month")).toHaveLength(2);
  });
});

describe("populations", () => {
  const live = fact({ id: "live", accountType: "Live" });
  const accountBacktest = fact({ id: "account", accountType: "Backtest" });
  const runOnly = fact({ id: "run", accountType: "Live", runId: "run-1" });
  const both = fact({ id: "both", accountType: "Backtest", runId: "run-1" });
  const rows = [live, accountBacktest, runOnly, both];

  it("counts a run trade once and keeps it out of live", () => {
    expect(new Set(rows.map((row) => row.id)).size).toBe(4);
    expect(selectPopulation(rows, "live").map((row) => row.id)).toEqual(["live"]);
    expect(selectPopulation(rows, "run").map((row) => row.id)).toEqual(["run", "both"]);
    expect(selectPopulation(rows, "source-backtest").map((row) => row.id)).toEqual(["account", "both"]);
    expect(selectPopulation(rows, "all")).toHaveLength(4);
    expect(runOnly.sourceBacktest).toBe(false);
    expect(runOnly.runMember).toBe(true);
  });
});

describe("financial metrics", () => {
  it("does not infer a class from PnL and does not turn an absent marker into a loss", () => {
    const rows = [
      sample({ id: "win", actualRr: "1", netPnl: "-5", grossPnl: "-4", fees: "1" }),
      sample({ id: "loss", actualRr: "-1", netPnl: "8", grossPnl: "9", fees: "1" }),
      sample({ id: "be", actualRr: "0", netPnl: "0", grossPnl: "1", fees: "1" }),
      sample({ id: "other", actualRr: "2", netPnl: "1", grossPnl: "1", fees: "0" }),
      sample({ id: "absent", actualRr: null, netPnl: "-3", grossPnl: "-3", fees: "0" }),
    ];
    const rate = winRate(rows);
    expect(rate).toEqual({ status: "available", value: "0.5" });
    const report = populationReport([
      fact({ id: "win", actualRr: "1", netPnl: "-5", grossPnl: "-4", fees: "1", currency: "USD" }),
      fact({ id: "loss", actualRr: "-1", netPnl: "8", grossPnl: "9", fees: "1", currency: "USD" }),
    ]);
    expect(report.wins).toBe(1);
    expect(report.losses).toBe(1);
    expect(report.winRate.status).toBe("available");
  });

  it("keeps currencies apart and names a partial extreme", () => {
    const mixed = populationReport([
      fact({ id: "usd", netPnl: "2", grossPnl: "2", fees: "0", currency: "USD" }),
      fact({ id: "eur", netPnl: "4", grossPnl: "4", fees: "0", currency: "EUR" }),
    ]);
    expect(mixed.net.status).toBe("unavailable");
    expect(mixed.currencies).toEqual(["EUR", "USD"]);
    const partial = extremeTrade([
      sample({ id: "known", netPnl: "3", currency: "USD" }),
      sample({ id: "missing", netPnl: null, currency: null }),
    ], "best");
    expect(partial.status).toBe("partial");
    if (partial.status === "partial") expect(partial.excluded).toBe(1);
  });

  it("draws cumulative net without calling a missing capital an equity curve", () => {
    const curve = cumulativeNet([
      sample({ id: "a", netPnl: "2", exitAt: "2026-01-02" }),
      sample({ id: "b", netPnl: "-1", exitAt: "2026-01-03" }),
    ]);
    expect(curve.status).toBe("available");
    if (curve.status === "available") expect(curve.points.map((point) => point.cumulative)).toEqual(["2", "1"]);
    const chart = chartFromFacts([
      fact({ id: "a", accountId: "desk", accountLabel: "Desk", netPnl: "2", grossPnl: "2", fees: "0", currency: "USD" }),
      fact({ id: "b", accountId: "desk", accountLabel: "Desk", netPnl: "1", grossPnl: "1", fees: "0", currency: "EUR" }),
    ], { id: "net", name: "Net", localGroup: "account", localMeasure: "net", stackProperty: null, cumulative: false, renderer: "bar" });
    expect(chart.status).toBe("unavailable");
    expect(chart.series[0]?.points[0]?.value).toBeNull();
    const unlabeled = chartFromFacts([
      fact({ id: "plain-a", accountId: "desk", accountLabel: "Desk", netPnl: "2", grossPnl: "3", fees: "1", currency: null }),
      fact({ id: "plain-b", accountId: "desk", accountLabel: "Desk", netPnl: "4", grossPnl: "4", fees: "0", currency: null }),
    ], { id: "net", name: "Net", localGroup: "account", localMeasure: "net", stackProperty: null, cumulative: false, renderer: "bar" });
    expect(unlabeled.series[0]?.points[0]?.value).toBe("6");
    expect(unlabeled.series[0]?.points[0]?.currency).toBeNull();
    const mixedBlank = chartFromFacts([
      fact({ id: "plain", accountId: "desk", accountLabel: "Desk", netPnl: "2", grossPnl: "2", fees: "0", currency: null }),
      fact({ id: "coded", accountId: "desk", accountLabel: "Desk", netPnl: "4", grossPnl: "4", fees: "0", currency: "EUR" }),
    ], { id: "net", name: "Net", localGroup: "account", localMeasure: "net", stackProperty: null, cumulative: false, renderer: "bar" });
    expect(mixedBlank.series[0]?.points[0]?.value).toBeNull();
    const split = chartFromFacts([
      fact({ id: "a", accountId: "desk", accountLabel: "Desk", netPnl: "2", grossPnl: "2", fees: "0", currency: "USD" }),
      fact({ id: "b", accountId: "other", accountLabel: "Other", netPnl: "4", grossPnl: "4", fees: "0", currency: "USD" }),
      fact({ id: "c", accountId: "other", accountLabel: "Other", netPnl: "1", grossPnl: "1", fees: "0", currency: "EUR" }),
    ], { id: "net", name: "Net", localGroup: "account", localMeasure: "net", stackProperty: null, cumulative: false, renderer: "bar" });
    expect(split.status).toBe("partial");
    expect(chartFromFacts([
      fact({ id: "bad", actualRr: "bogus" }),
    ], { id: "marker", name: "Marker", localGroup: "account", localMeasure: "marker-sum", stackProperty: null, cumulative: false, renderer: "bar" }).status).toBe("unavailable");
  });

  it("averages expectancy only for closed trades that have a currency", () => {
    const { expectancy: rate } = populationReport([
      fact({ id: "known", netPnl: "4", grossPnl: "4", fees: "0", currency: "USD" }),
      fact({ id: "missing", netPnl: null, currency: null }),
    ]);
    expect(rate.status).toBe("partial");
    if (rate.status === "partial") expect(rate.value).toBe("4");
  });

  it("leaves an unknown contract incomplete", () => {
    expect(calculatedGross({ entryPrice: "1", exitPrice: "2", quantity: "1", contractMultiplier: null, resultCurrency: "USD" }).status).toBe("incomplete_inputs");
  });
});

describe("calendar buckets", () => {
  it("uses the recorded calendar date", () => {
    expect(calendarBucket("2026-01-15", "day")).toBe("2026-01-15");
    expect(calendarBucket("2026-01-15", "month")).toBe("2026-01");
    expect(calendarBucket("2026-01-15", "quarter")).toBe("2026-Q1");
    expect(calendarBucket("2026-01-15", "year")).toBe("2026");
    expect(calendarBucket("2024-12-30", "week")).toBe("2025-W01");
    expect(calendarBucket("2026-02-31", "day")).toBeNull();
    expect(calendarBucket("not-a-date", "day")).toBeNull();
    expect(withinPeriod("2026-01-15", "2026-01-15", "2026-01-15")).toBe(true);
    expect(withinPeriod("2026-01-14", "2026-01-15", "2026-01-16")).toBe(false);
  });
});

describe("chart geometry", () => {
  it("keeps the decimal string and gives an empty chart no fake point", () => {
    const boxes = barBoxes([{ id: "loss", label: "Loss", value: "-1.50" }], 100, 40);
    expect(boxes[0]?.value).toBe("-1.50");
    expect(boxes[0]?.height).toBeGreaterThan(0);
    expect(boxes[0]?.y).toBe(0);
    const signed: ChartData = {
      status: "partial",
      message: "One value is absent.",
      unit: "money",
      included: 4,
      excluded: 0,
      series: [{
        id: "signed",
        label: "Signed",
        points: [
          { id: "up", label: "Up", value: "2", currency: null },
          { id: "down", label: "Down", value: "-1.50", currency: null },
          { id: "flat", label: "Flat", value: "0", currency: null },
          { id: "gap", label: "Gap", value: null, currency: null },
        ],
      }],
    };
    const html = renderToStaticMarkup(createElement(ThemeProvider, null, createElement(ChartFigure, { title: "Signed", data: signed, kind: "bar" })));
    const rects = [...html.matchAll(/<rect\b[^>]*>/g)].map((match) => {
      const tag = match[0];
      const read = (name: string) => Number(tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1] ?? "NaN");
      return { y: read("y"), height: read("height") };
    });
    const width = Number(html.match(/<svg\b[^>]*\swidth="([^"]+)"/)?.[1]);
    const height = Number(html.match(/<svg\b[^>]*\sheight="([^"]+)"/)?.[1]);
    const drawn = barBoxes(signed.series[0]!.points, width, height).filter((box) => box.value !== null);
    const baseline = drawn.find((box) => box.value === "0")?.y;
    expect(rects).toHaveLength(3);
    expect(html).toContain(chartSummary("Signed", signed.series[0]!.points));
    expect(drawn.map((box) => box.value)).toEqual(["2", "-1.50", "0"]);
    expect(rects[0]?.height).toBeGreaterThan(0);
    expect(rects[0]?.y).toBeLessThan(baseline ?? 0);
    expect((rects[0]?.y ?? 0) + (rects[0]?.height ?? 0)).toBeCloseTo(baseline ?? NaN);
    expect(rects[1]?.height).toBeGreaterThan(0);
    expect(rects[1]?.y).toBeCloseTo(baseline ?? NaN);
    expect(rects[2]?.height).toBe(0);
    expect(rects[2]?.y).toBeCloseTo(baseline ?? NaN);
    expect(linePoints([{ id: "a", label: "a", value: null }], 100, 40)).toEqual([]);
    expect(donutArcs([{ id: "a", label: "a", value: "0" }])).toEqual([]);
    expect(tooltipText("January", "1.25", "money", "USD")).toBe("January: 1.25 USD (money)");
    expect(chartSummary("Classification", [])).toContain("No values");
    expect(classificationChart([]).status).toBe("empty");
  });
});

describe("stored analytics", () => {
  it("separates the source formula from run membership", async () => {
    const connection = openNodeMemoryDatabase();
    await initializeFoundation(connection);
    await connection.run("INSERT INTO trading_accounts (id, account, type) VALUES ('live', 'Live desk', 'Live')");
    await connection.run("INSERT INTO trading_accounts (id, account, type) VALUES ('bt', 'Backtest desk', 'Backtest')");
    await connection.run("INSERT INTO trades (id, trade, account, status, actual_rr_achieved_w_1_l_1_be_0) VALUES ('live-trade', 'Live', 'live', 'Closed', '1')");
    await connection.run("INSERT INTO trades (id, trade, account, status) VALUES ('account-trade', 'Account', 'bt', 'Closed')");
    const study = await createStudy(connection, { title: "Study", timeZone: "UTC", phase: "exploratory" });
    const run = await startRun(connection, study);
    await recordObservation(connection, run, { observedAt: "2026-03-01", timeZone: "UTC", decision: "taken", trade: { title: "Simulated", status: "Closed" } });
    const liveSummary = await tradingSummary(connection);
    expect(liveSummary.wins).toBe(1);
    expect(liveSummary.absent).toBe(0);
    expect(await listTrades(connection, { backtest: true })).toHaveLength(1);
    expect(await listTrades(connection, { backtest: false })).toHaveLength(1);
    expect(await listTrades(connection, { runLinked: true })).toHaveLength(1);
    const facts = await loadFacts(connection);
    expect(facts).toHaveLength(3);
    expect(selectPopulation(facts, "live")).toHaveLength(1);
    expect(selectPopulation(facts, "run")).toHaveLength(1);
    const report = await runReport(connection, run);
    expect(report.observationTimeline).toHaveLength(1);
    expect(report.byModel).toBeTypeOf("object");
    await connection.close();
  });

  it("writes calculated gross only after confirmation and keeps the snapshot stable", async () => {
    const connection = openNodeMemoryDatabase();
    await initializeFoundation(connection);
    const first = await createStudy(connection, { title: "Same", timeZone: "UTC", phase: "in-sample", periodStart: "2024-01-01", periodEnd: "2024-06-01" });
    const second = await createStudy(connection, { title: "Same", timeZone: "UTC", phase: "in-sample", periodStart: "2024-01-01", periodEnd: "2024-06-01" });
    const left = await startRun(connection, first);
    const right = await startRun(connection, second);
    const leftRun = await connection.get<{ snapshot_sha256: string; snapshot_json: string }>("SELECT snapshot_sha256, snapshot_json FROM backtest_run WHERE id = ?", [left]);
    const rightRun = await connection.get<{ snapshot_sha256: string }>("SELECT snapshot_sha256 FROM backtest_run WHERE id = ?", [right]);
    expect(leftRun?.snapshot_sha256).toBe(rightRun?.snapshot_sha256);
    expect(Object.keys(JSON.parse(leftRun?.snapshot_json ?? "{}"))).toEqual([...Object.keys(JSON.parse(leftRun?.snapshot_json ?? "{}"))].sort());
    await recordObservation(connection, left, {
      observedAt: "2024-02-01",
      timeZone: "UTC",
      decision: "taken",
      trade: { title: "Priced", status: "Closed" },
      prices: { mode: "calculated", applyCalculatedGross: true, entryPrice: "1.5", exitPrice: "2.5", quantity: "2", contractMultiplier: "10", resultCurrency: "USD" },
    });
    const gross = await connection.get<{ gross_pnl: string | null }>("SELECT gross_pnl FROM trades ORDER BY created_time DESC LIMIT 1");
    expect(gross?.gross_pnl).toBe("20");
    await recordObservation(connection, left, {
      observedAt: "2024-02-02",
      timeZone: "UTC",
      decision: "taken",
      trade: { title: "Held", status: "Closed" },
      prices: { mode: "manual", applyCalculatedGross: false, entryPrice: "1", exitPrice: "3", quantity: "1", contractMultiplier: "1", resultCurrency: "USD" },
    });
    const held = await connection.get<{ gross_pnl: string | null }>("SELECT gross_pnl FROM trades WHERE trade = 'Held'");
    expect(held?.gross_pnl).toBeNull();
    await connection.close();
  });

  it("measures local sqlite aggregation", async () => {
    const connection = openNodeMemoryDatabase();
    await initializeFoundation(connection);
    const sizes = [100, 1000, 10000, 50000];
    const timings: { size: number; milliseconds: number }[] = [];
    for (const size of sizes) {
      await connection.exec("DELETE FROM trades");
      await connection.exec("BEGIN");
      for (let index = 0; index < size; index += 1) {
        await connection.run("INSERT INTO trades (id, trade, status, gross_pnl, fees, actual_rr_achieved_w_1_l_1_be_0, entry_exit_date) VALUES (?, ?, 'Closed', ?, '0', '1', ?)", [
          `t-${size}-${index}`,
          "Trade",
          index % 2 === 0 ? "2" : "-1",
          JSON.stringify({ start: "2026-01-15", end: "2026-01-16", isDateTime: false }),
        ]);
      }
      await connection.exec("COMMIT");
      const started = performance.now();
      const facts = await loadFacts(connection, { population: "live" });
      populationReport(facts);
      chartFromFacts(facts, { id: "volume", name: "Volume", localGroup: "day", localMeasure: "count", stackProperty: null, cumulative: false, renderer: "bar" });
      timings.push({ size, milliseconds: Math.round(performance.now() - started) });
    }
    expect(timings.map((timing) => timing.size)).toEqual(sizes);
    expect(timings.every((timing) => timing.milliseconds >= 0)).toBe(true);
    console.info("analytics sqlite timings", timings);
    await connection.close();
  }, 60_000);
});
