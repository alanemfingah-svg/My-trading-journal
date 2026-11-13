import { describe, expect, it } from "vitest";

import { executionClass, tradeFormulas } from "./trade-calculations";
import {
  calculatedGross,
  expectancy,
  monetaryDrawdown,
  netSum,
  profitFactor,
  takeRate,
  winRate,
  type BacktestSample,
} from "./backtest-metrics";
import {
  BacktestError,
  archiveStudy,
  completeRun,
  createStudy,
  deleteEmptyRun,
  listObservations,
  pauseRun,
  readRun,
  readStudy,
  recordObservation,
  removeObservation,
  resumeRun,
  runReport,
  startRun,
  updateStudy,
} from "./backtest-repository";
import { createTrade, deleteTrade, listTrades, tradingSummary } from "./trade-repository";
import { openNodeMemoryDatabase } from "../database/node-connection";
import { initializeFoundation } from "../database/open-journal";

async function database() {
  const connection = openNodeMemoryDatabase();
  await initializeFoundation(connection);
  return connection;
}

async function study(connection: Awaited<ReturnType<typeof database>>, phase: "exploratory" | "in-sample" | "out-of-sample" | "validation" = "exploratory") {
  return createStudy(connection, {
    title: "London open",
    objective: "Count admissible opens",
    hypothesis: "The rule is stable",
    timeZone: "UTC",
    phase,
    periodStart: "2024-01-01",
    periodEnd: "2024-03-31",
    rulesText: "Rules v1",
    reportingCurrency: "USD",
    initialCapital: "10000",
  });
}

function sample(partial: Partial<BacktestSample> & Pick<BacktestSample, "id">): BacktestSample {
  return {
    closed: true,
    actualRr: null,
    grossPnl: null,
    fees: null,
    netPnl: null,
    currency: "USD",
    exitAt: "2024-01-02",
    symbolId: null,
    timeframeId: null,
    sessionId: null,
    ...partial,
  };
}

describe("backtesting protocol", () => {
  it("freezes a run snapshot when the study later changes", async () => {
    const connection = await database();
    const id = await study(connection);
    const runId = await startRun(connection, id);
    const before = await readRun(connection, runId);
    const current = await readStudy(connection, id);
    await updateStudy(connection, id, { ...current!, title: "London open revised", expectedFingerprint: current!.fingerprint });
    const after = await readRun(connection, runId);
    expect(after?.snapshotSha256).toBe(before?.snapshotSha256);
    expect(after?.snapshotJson).toContain("London open");
    expect(after?.snapshotJson.includes("revised")).toBe(false);
  });

  it("rejects a blank fingerprint and a stale study edit", async () => {
    const connection = await database();
    const id = await study(connection);
    const current = await readStudy(connection, id);
    await expect(updateStudy(connection, id, { ...current!, title: "Other", expectedFingerprint: "" })).rejects.toBeInstanceOf(BacktestError);
    await expect(updateStudy(connection, id, { ...current!, title: "Other", expectedFingerprint: "stale" })).rejects.toBeInstanceOf(BacktestError);
  });

  it("pauses, resumes, completes, and refuses to delete a referenced run", async () => {
    const connection = await database();
    const id = await study(connection);
    const runId = await startRun(connection, id);
    await pauseRun(connection, runId);
    await resumeRun(connection, runId);
    await recordObservation(connection, runId, { observedAt: "2024-01-02T10:00", timeZone: "UTC", decision: "skipped" });
    await expect(deleteEmptyRun(connection, runId, true)).rejects.toBeInstanceOf(BacktestError);
    await completeRun(connection, runId);
    await expect(resumeRun(connection, runId)).rejects.toBeInstanceOf(BacktestError);
    const again = await startRun(connection, id, runId);
    expect((await readRun(connection, again))?.parentRunId).toBe(runId);
    expect((await readRun(connection, runId))?.snapshotSha256).toBe((await readRun(connection, again))?.snapshotSha256);
  });

  it("keeps a taken observation and its trade together", async () => {
    const connection = await database();
    const runId = await startRun(connection, await study(connection));
    await expect(recordObservation(connection, runId, { observedAt: "2024-01-02T10:00", timeZone: "UTC", decision: "taken" })).rejects.toBeInstanceOf(BacktestError);
    await expect(recordObservation(connection, runId, {
      observedAt: "2024-01-02T10:00", timeZone: "UTC", decision: "skipped", trade: { title: "No" },
    })).rejects.toBeInstanceOf(BacktestError);
    const live = crypto.randomUUID();
    await connection.run("INSERT INTO trading_accounts (id, account, type) VALUES (?, 'Live book', 'Live')", [live]);
    await expect(recordObservation(connection, runId, {
      observedAt: "2024-01-02T10:00", timeZone: "UTC", decision: "taken", trade: { title: "Bad", accountId: live },
    })).rejects.toBeInstanceOf(BacktestError);
    const saved = await recordObservation(connection, runId, {
      observedAt: "2024-01-02T10:00", timeZone: "UTC", decision: "taken", trade: { title: "Taken", status: "Open", decimals: { gross_pnl: "25.50", fees: "1.25", actual_rr_achieved_w_1_l_1_be_0: "1" } },
    });
    expect(saved.tradeId).toBeTruthy();
    const rows = await connection.all<{ decision: string; trade_id: string }>(
      "SELECT decision, trade_id FROM backtest_observation JOIN backtest_trade_link ON observation_id = backtest_observation.id",
    );
    expect(rows).toEqual([{ decision: "taken", trade_id: saved.tradeId }]);
    await expect(deleteTrade(connection, saved.tradeId!)).rejects.toThrow(/observation/);
    await removeObservation(connection, saved.observationId, true);
    expect(await connection.get("SELECT id FROM trades WHERE id = ?", [saved.tradeId])).toBeNull();
    expect(await connection.get("SELECT id FROM backtest_observation WHERE id = ?", [saved.observationId])).toBeNull();
  });

  it("rejects impossible dates and keeps equal timestamps ordered", async () => {
    const connection = await database();
    const runId = await startRun(connection, await study(connection));
    await expect(recordObservation(connection, runId, { observedAt: "2024-02-31T10:00", timeZone: "UTC", decision: "skipped" })).rejects.toBeInstanceOf(BacktestError);
    await expect(recordObservation(connection, runId, { observedAt: "2024-01-02T99:99", timeZone: "UTC", decision: "skipped" })).rejects.toBeInstanceOf(BacktestError);
    await recordObservation(connection, runId, { observedAt: "2024-01-02T10:00", timeZone: "UTC", decision: "skipped" });
    await recordObservation(connection, runId, { observedAt: "2024-01-02T10:00", timeZone: "UTC", decision: "skipped" });
    const page = await listObservations(connection, runId, 0, 1);
    const next = await listObservations(connection, runId, 1, 1);
    expect(page[0]?.id).not.toBe(next[0]?.id);
  });

  it("does not let a simulated trade change the live summary", async () => {
    const connection = await database();
    const live = crypto.randomUUID();
    await connection.run("INSERT INTO trading_accounts (id, account, type) VALUES (?, 'Live book', 'Live')", [live]);
    await createTrade(connection, { title: "Real", status: "Closed", accountId: live, decimals: { actual_rr_achieved_w_1_l_1_be_0: "1", gross_pnl: "10", fees: "0" } });
    const runId = await startRun(connection, await study(connection));
    await recordObservation(connection, runId, {
      observedAt: "2024-01-03T10:00", timeZone: "UTC", decision: "taken",
      trade: { title: "Sim", status: "Closed", decimals: { actual_rr_achieved_w_1_l_1_be_0: "-1", gross_pnl: "-40", fees: "1" } },
    });
    const liveSummary = await tradingSummary(connection, { accountType: "Live" });
    expect(liveSummary.closed).toBe(1);
    expect(liveSummary.wins).toBe(1);
    expect(liveSummary.losses).toBe(0);
    const journal = await listTrades(connection, { backtest: false });
    expect(journal.map((row) => row.title)).toEqual(["Real"]);
    const report = await runReport(connection, runId);
    expect(report.classes.losses).toBe(1);
    expect(report.classes.wins).toBe(0);
  });

  it("flags an out-of-sample period that overlaps the in-sample run", async () => {
    const connection = await database();
    const id = await study(connection, "in-sample");
    await startRun(connection, id);
    const current = await readStudy(connection, id);
    await updateStudy(connection, id, { ...current!, phase: "out-of-sample", expectedFingerprint: current!.fingerprint });
    await expect(startRun(connection, id)).rejects.toBeInstanceOf(BacktestError);
  });

  it("archives a study and refuses a blank title", async () => {
    const connection = await database();
    await expect(createStudy(connection, { title: " ", timeZone: "UTC", phase: "exploratory" })).rejects.toBeInstanceOf(BacktestError);
    const id = await study(connection);
    const current = await readStudy(connection, id);
    await archiveStudy(connection, id, current!.fingerprint);
    await expect(startRun(connection, id)).rejects.toBeInstanceOf(BacktestError);
  });

  it("pages one thousand synthetic observations", async () => {
    const connection = await database();
    const runId = await startRun(connection, await study(connection));
    const started = Date.now();
    await connection.exec("BEGIN");
    for (let index = 0; index < 1000; index += 1) {
      const id = crypto.randomUUID();
      const stamp = `2024-01-02T10:00|${String(index).padStart(4, "0")}`;
      await connection.run(
        "INSERT INTO backtest_observation (id, run_id, observed_at, time_zone, decision, sort_key, created_at) VALUES (?, ?, '2024-01-02T10:00', 'UTC', 'skipped', ?, '2024-01-02T10:00:00.000Z')",
        [id, runId, stamp],
      );
    }
    await connection.exec("COMMIT");
    const elapsed = Date.now() - started;
    const page = await listObservations(connection, runId, 50, 50);
    expect(page).toHaveLength(50);
    expect(elapsed).toBeLessThan(10000);
    const reportStarted = Date.now();
    const report = await runReport(connection, runId);
    expect(report.skipped).toBe(1000);
    expect(report.takeRate.status).toBe("available");
    expect(Date.now() - reportStarted).toBeLessThan(5000);
  });
});

describe("backtest metrics", () => {
  it("keeps classification apart from money", () => {
    expect(executionClass("1")).toBe("Win");
    expect(executionClass("-1")).toBe("Loss");
    expect(executionClass("0")).toBe("Break-even");
    expect(executionClass("2")).toBe("Unclassified");
    expect(executionClass("-0.5")).toBe("Unclassified");
    expect(executionClass(null)).toBe("Unclassified");
    const rows = [
      sample({ id: "a", actualRr: "-1", netPnl: "50", grossPnl: "50", fees: "0" }),
      sample({ id: "b", actualRr: "1", netPnl: "-20", grossPnl: "-20", fees: "0", exitAt: "2024-01-03" }),
    ];
    const rate = winRate(rows);
    expect(rate.status).toBe("available");
    if (rate.status === "available") expect(rate.value).toBe("0.5");
  });

  it("leaves Net PnL unavailable when an operand is missing", () => {
    const shown = tradeFormulas({ grossPnl: "10", fees: null, actualRr: null, maxRr: null, accountId: null, accountType: null, entry: null });
    expect(shown.find((item) => item.propertyId === "}u<f")?.display ?? "").not.toBe("10");
    const missing = sample({ id: "a", grossPnl: "10", fees: null, netPnl: null });
    expect(profitFactor([missing]).status).toBe("unavailable");
  });

  it("calculates price results only when every input exists", () => {
    expect(calculatedGross({ entryPrice: "1.1000", exitPrice: "1.1050", quantity: "2", contractMultiplier: "100000", resultCurrency: "USD" })).toEqual({ status: "available", value: "1000" });
    expect(calculatedGross({ entryPrice: "1.1050", exitPrice: "1.1000", quantity: "-2", contractMultiplier: "100000", resultCurrency: "USD" })).toEqual({ status: "available", value: "1000" });
    const incomplete = calculatedGross({ entryPrice: "1", exitPrice: null, quantity: "1", contractMultiplier: null, resultCurrency: "USD" });
    expect(incomplete.status).toBe("incomplete_inputs");
    if (incomplete.status === "incomplete_inputs") expect(incomplete.missing).toEqual(["exit price", "contract multiplier"]);
  });

  it("does not invent a profit factor or a percent drawdown", () => {
    const profits = [sample({ id: "a", netPnl: "10", exitAt: "2024-01-02" }), sample({ id: "b", netPnl: "5", exitAt: "2024-01-03" })];
    expect(profitFactor(profits).status).toBe("no_loss_observations");
    const mixed = [sample({ id: "a", netPnl: "10", exitAt: "2024-01-02" }), sample({ id: "b", netPnl: "-4", exitAt: "2024-01-03" })];
    expect(profitFactor(mixed)).toMatchObject({ status: "available", value: "2.5" });
    expect(expectancy(mixed)).toMatchObject({ status: "available", value: "3" });
    const drawdown = monetaryDrawdown(mixed, null, null);
    expect(drawdown.money).toMatchObject({ status: "available", value: "4" });
    expect(drawdown.percent.status).toBe("unavailable");
    expect(monetaryDrawdown(mixed, "100", "USD").percent.status).toBe("available");
    const undated = monetaryDrawdown([sample({ id: "a", netPnl: "-500", exitAt: null }), sample({ id: "b", netPnl: "40" })], "100", "USD");
    expect(undated.money.status).toBe("unavailable");
    const mixedCurrency = netSum([sample({ id: "a", netPnl: "10", currency: "USD" }), sample({ id: "b", netPnl: "-50", currency: null, exitAt: "2024-01-03" })]);
    expect(mixedCurrency.status).toBe("partial");
    if (mixedCurrency.status === "partial") expect(mixedCurrency.value).toBe("10");
    const omitted = calculatedGross({ entryPrice: "1", exitPrice: "2", quantity: "3", contractMultiplier: undefined as unknown as null, resultCurrency: "USD" });
    expect(omitted.status).toBe("incomplete_inputs");
    expect(takeRate(0, 0).status).toBe("unavailable");
    expect(winRate([]).status).toBe("unavailable");
  });

  it("refuses to add different currencies", () => {
    const rows = [sample({ id: "a", netPnl: "10", currency: "USD" }), sample({ id: "b", netPnl: "10", currency: "EUR", exitAt: "2024-01-03" })];
    expect(profitFactor(rows).status).toBe("unavailable");
  });

  it("measures ten thousand in-memory samples", () => {
    const rows = Array.from({ length: 10000 }, (_, index) => sample({
      id: String(index).padStart(5, "0"),
      actualRr: index % 2 === 0 ? "1" : "-1",
      netPnl: index % 2 === 0 ? "1.25" : "-0.75",
      exitAt: `2024-01-01T00:${String(index % 60).padStart(2, "0")}`,
    }));
    const started = Date.now();
    const result = winRate(rows);
    expect(result.status).toBe("available");
    expect(Date.now() - started).toBeLessThan(2000);
  });
});
