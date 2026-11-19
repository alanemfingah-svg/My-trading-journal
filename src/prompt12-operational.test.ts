import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { chartCacheKey, factsForChart, financeSeries, loadFinanceBalances } from "./analytics/chart-query";
import { loadFacts } from "./analytics/load-facts";
import { chartsAffectedBy } from "./analytics/map-source-chart";
import { SOURCE_CHARTS } from "./analytics/source-registry";
import { chartFromFacts } from "./analytics/series";
import { originOf, type TradeFact } from "./analytics/population";
import { openNodeFileDatabase, openNodeMemoryDatabase } from "./database/node-connection";
import { initializeFoundation } from "./database/open-journal";
import { dataRevision, publishJournalChange } from "./domain/analytics-contract";
import { createConfiguration } from "./domain/configuration-repository";
import { addFinanceMovement, createFinanceAccount } from "./domain/finance-repository";
import { deleteTrade, readTrade, updateTrade } from "./domain/trade-repository";
import { decisionScore, emptyDecisionDocument } from "./domain/psychology";
import { readDecisionReview, saveDecisionReview } from "./domain/psychology-repository";
import { MARKET_RESOURCES } from "./market-intelligence/catalog";
import { planResourceRefresh, refreshTreasury } from "./market-intelligence/refresh";
import { compareRevisions, inspectPairingOffer } from "./sync/pairing";

function fact(patch: Partial<TradeFact> & Pick<TradeFact, "id">): TradeFact {
  const runId = patch.runId ?? null;
  const accountType = patch.accountType ?? "Live";
  return {
    status: "Closed",
    accountId: "acct",
    accountLabel: "Desk",
    accountType,
    symbolId: "sym",
    symbolLabel: "EURUSD",
    modelId: "model",
    modelLabel: "ORB",
    sessionId: null,
    sessionLabel: null,
    timeframeId: null,
    timeframeLabel: null,
    position: "Buy",
    typeOfTradeId: null,
    orderTypeId: null,
    title: patch.id,
    grossPnl: "10",
    fees: "1",
    netPnl: "9",
    currency: "USD",
    actualRr: "1",
    maxRr: "2",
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

describe("prompt 12 operations", () => {
  it("draws every source chart, including an empty journal", () => {
    expect(SOURCE_CHARTS).toHaveLength(75);
    expect(SOURCE_CHARTS.filter((chart) => chart.status !== "renderable")).toEqual([]);
    const types = SOURCE_CHARTS.map((chart) => chart.sourceType);
    expect(types.filter((type) => type === "column")).toHaveLength(51);
    expect(types.filter((type) => type === "donut")).toHaveLength(19);
    expect(types.filter((type) => type === "line")).toHaveLength(5);
    for (const chart of SOURCE_CHARTS) {
      const data = chart.localMeasure === "finance-balance" ? financeSeries([]) : chartFromFacts([], chart);
      expect(data.status).toBe("empty");
      expect(data.message.length).toBeGreaterThan(0);
      expect(chart.dependsOn.length).toBeGreaterThan(0);
    }
    const win = SOURCE_CHARTS.find((chart) => chart.measureProperty === "=mCk");
    expect(win?.localMeasure).toBe("win-rate");
    const drawn = chartFromFacts([
      fact({ id: "win", actualRr: "1" }),
      fact({ id: "loss", actualRr: "-1" }),
      fact({ id: "flat", actualRr: "0" }),
      fact({ id: "open", status: "Open", actualRr: "1" }),
    ], { ...win!, localGroup: "account" });
    expect(drawn.series[0]?.points[0]?.value).toBe("0.5");
    const filtered = factsForChart([
      fact({ id: "kept" }),
      fact({ id: "open", status: "Open" }),
      fact({ id: "loose", accountId: null }),
    ], { localFilter: "exclude-open", relationScope: "require-account-and-model" }, { accountId: "acct" });
    expect(filtered.map((item) => item.id)).toEqual(["kept"]);
    const hour = chartFromFacts([
      fact({ id: "dated", entryStart: "2026-01-15" }),
      fact({ id: "timed", entryStart: "2026-01-15T09:30:00" }),
    ], { id: "hour", name: "Hour", localGroup: "hour", localMeasure: "count", stackProperty: null, cumulative: false, renderer: "bar" });
    expect(hour.excluded).toBe(1);
    expect(hour.series[0]?.points.map((point) => point.label)).toEqual(["09:00"]);
    const shared = chartFromFacts([fact({ id: "multi" })], {
      id: "tags", name: "Tags", localGroup: "confluence", localMeasure: "count", stackProperty: null, cumulative: false, renderer: "bar",
    }, { confluence: new Map([["multi", [{ id: "a", label: "A" }, { id: "b", label: "B" }]]]) });
    expect(shared.series[0]?.points).toHaveLength(2);
    expect(chartsAffectedBy(SOURCE_CHARTS, "finance_accounts").every((chart) => chart.localMeasure === "finance-balance")).toBe(true);
  });

  it("refreshes charts after commit and keeps them after the database reopens", async () => {
    const path = join(mkdtempSync(join(tmpdir(), "tmj-")), "journal.sqlite");
    const connection = openNodeFileDatabase(path);
    await initializeFoundation(connection);
    await connection.run("INSERT INTO trading_accounts (id, account, type) VALUES ('acct', 'Desk', 'Live')");
    await connection.run("INSERT INTO models (id, model) VALUES ('model', 'ORB')");
    await connection.run("INSERT INTO symbols (id, name) VALUES ('sym', 'EURUSD')");
    await connection.run("INSERT INTO trades (id, trade, account, model, status, gross_pnl, fees, actual_rr_achieved_w_1_l_1_be_0) VALUES ('t1', 'Synthetic', 'acct', 'model', 'Closed', '10', '1', '1')");
    const before = dataRevision();
    publishJournalChange({ type: "record.created", table: "trades", id: "t1" });
    expect(dataRevision()).toBe(before + 1);
    const first = await loadFacts(connection);
    expect(first).toHaveLength(1);
    expect(first[0]?.netPnl).toBe("9");
    const key = chartCacheKey({ viewId: "chart", population: "all", period: "all", accountId: "acct", modelId: "model", currency: "USD", revision: dataRevision() });
    await connection.run("UPDATE trades SET gross_pnl = '4', fees = '1' WHERE id = 't1'");
    publishJournalChange({ type: "record.updated", table: "trades", id: "t1" });
    const edited = await loadFacts(connection);
    expect(edited[0]?.netPnl).toBe("3");
    expect(chartCacheKey({ viewId: "chart", population: "all", period: "all", accountId: "acct", modelId: "model", currency: "USD", revision: dataRevision() })).not.toBe(key);
    await connection.run("DELETE FROM trades WHERE id = 't1'");
    publishJournalChange({ type: "record.deleted", table: "trades", id: "t1" });
    await connection.close();
    const reopened = openNodeFileDatabase(path);
    expect(await loadFacts(reopened)).toEqual([]);
    const financeId = await createFinanceAccount(reopened, { name: "Cash", currency: "USD", initialAmount: "100" });
    await addFinanceMovement(reopened, { kind: "expense", accountId: financeId, amount: "40", name: "Data", date: "2026-01-02" });
    expect((await loadFinanceBalances(reopened))[0]?.balance).toBe("60");
    const marks = (score: 1 | 5) => Object.fromEntries(Object.keys(emptyDecisionDocument().criteria).map((id) => [id, { score, notApplicable: false }]));
    const winning = { ...emptyDecisionDocument(), criteria: marks(1) };
    const losing = { ...emptyDecisionDocument(), criteria: marks(5) };
    expect(decisionScore(winning).score).toBe("1.00");
    expect(decisionScore(losing).score).toBe("5.00");
    await reopened.run("INSERT INTO trades (id, trade, status, actual_rr_achieved_w_1_l_1_be_0, gross_pnl, fees) VALUES ('win', 'Win', 'Closed', '1', '20', '0')");
    await reopened.run("INSERT INTO trades (id, trade, status, actual_rr_achieved_w_1_l_1_be_0, gross_pnl, fees) VALUES ('loss', 'Loss', 'Closed', '-1', '-20', '0')");
    await saveDecisionReview(reopened, "win", winning, "Poor process");
    await saveDecisionReview(reopened, "loss", losing, "Sound process");
    const storedWin = await readDecisionReview(reopened, "win");
    expect(storedWin?.document.criteria["setup-quality"]?.score).toBe(1);
    expect(storedWin?.lesson).toBe("Poor process");
    await reopened.close();
    const persisted = openNodeFileDatabase(path);
    expect((await loadFinanceBalances(persisted))[0]?.balance).toBe("60");
    expect(await readDecisionReview(persisted, "loss")).not.toBeNull();
    const current = await readTrade(persisted, "win");
    await updateTrade(persisted, "win", { review: { lesson_learned: null }, expectedFingerprint: current?.fingerprint });
    expect((await readDecisionReview(persisted, "win"))?.document.criteria["setup-quality"]?.score).toBe(1);
    await saveDecisionReview(persisted, "win", emptyDecisionDocument(), "");
    expect(await persisted.get("SELECT id FROM decision_review WHERE trade_id = 'win'")).toBeNull();
    await deleteTrade(persisted, "win");
    const log = await persisted.get<{ n: number }>("SELECT COUNT(*) AS n FROM local_change_log");
    expect(Number(log?.n)).toBeGreaterThan(0);
    await persisted.close();
  });

  it("saves IQT Edge as a provider and refuses a secret-bearing pairing offer", async () => {
    const connection = openNodeMemoryDatabase();
    await initializeFoundation(connection);
    const providers = await connection.all<{ name: string }>("SELECT name FROM account_provider");
    expect(providers.map((item) => item.name)).toContain("IQT Edge");
    const id = await createConfiguration(connection, "trading_accounts", {
      account: "Synthetic desk",
      type: "Live",
      currency: "USD",
      initial_balance: "1000",
      provider_id: "provider-iqt-edge",
    });
    const stored = await connection.get<{ provider_id: string; type: string }>("SELECT provider_id, type FROM trading_accounts WHERE id = ?", [id]);
    expect(stored).toEqual({ provider_id: "provider-iqt-edge", type: "Live" });
    expect(inspectPairingOffer({ offerId: "offer-1234", expiresAt: "2026-11-20T00:00:00.000Z", deviceName: "Desk", secret: "no" }, "2026-11-19T00:00:00.000Z").ok).toBe(false);
    expect(inspectPairingOffer({ offerId: "offer-1234", expiresAt: "2026-11-20T00:00:00.000Z", deviceName: "Desk" }, "2026-11-19T00:00:00.000Z").ok).toBe(true);
    expect(compareRevisions(
      [{ field: "note", value: "a", version: 2 }],
      [{ field: "title", value: "b", version: 1 }],
    ).status).toBe("merge");
    expect(compareRevisions(
      [{ field: "note", value: "a", version: 2 }],
      [{ field: "note", value: "b", version: 3 }],
    ).status).toBe("conflict");
    await connection.close();
  });

  it("refreshes an official feed when stale and does not fetch an external page", async () => {
    const calls: string[] = [];
    const fetcher = async (url: string) => {
      calls.push(url);
      return { ok: true, json: async () => ({ data: [{ auction_date: "2026-11-12", issue_date: "2026-11-17", record_date: "2026-11-13", maturity_date: "2027-11-15", security_type: "Bill", security_term: "52-Week", cusip: "912797" }], meta: { page: 1, "total-pages": 2 } }) };
    };
    const stale = await refreshTreasury({ online: true, cache: { provider: "us-treasury", resource: "auctions_query", fetchedAt: "2026-11-01T00:00:00.000Z", page: { records: [], page: 1, totalPages: 1 } }, now: "2026-11-13T00:00:00.000Z", lastError: null, fetcher });
    expect(stale.action).toBe("refresh");
    expect(stale.calls).toBe(1);
    expect(stale.cache?.page.records[0]?.auctionDate).toBe("2026-11-12");
    expect(calls[0]).toContain("page%5Bnumber%5D=1");
    const fresh = await refreshTreasury({ online: true, cache: stale.cache, now: "2026-11-13T01:00:00.000Z", lastError: null, fetcher });
    expect(fresh.action).toBe("use-cache");
    expect(fresh.calls).toBe(0);
    const offline = await refreshTreasury({ online: false, cache: null, now: "2026-11-13T00:00:00.000Z", lastError: null, fetcher });
    expect(offline.action).toBe("stay-offline");
    expect(offline.calls).toBe(0);
    const failed = await refreshTreasury({ online: true, cache: null, now: "2026-11-13T00:00:00.000Z", lastError: null, fetcher: async () => ({ ok: false, json: async () => null }) });
    expect(failed.action).toBe("hold-error");
    expect(failed.cache).toBeNull();
    const held = await refreshTreasury({ online: true, cache: null, now: "2026-11-13T00:00:00.000Z", lastError: "The Treasury feed returned an error.", fetcher });
    expect(held.action).toBe("hold-error");
    expect(held.calls).toBe(0);
    const retried = await refreshTreasury({ online: true, cache: null, now: "2026-11-13T00:00:00.000Z", lastError: "The Treasury feed returned an error.", force: true, fetcher });
    expect(retried.action).toBe("refresh");
    expect(retried.calls).toBe(1);
    const external = MARKET_RESOURCES.filter((item) => item.integration === "external_link");
    expect(external.length).toBeGreaterThan(0);
    for (const resource of external) {
      expect(planResourceRefresh({ resource, online: true, fetchedAt: null, now: "2026-11-13T00:00:00.000Z", lastError: null }).action).toBe("open-external");
    }
    expect(calls).toHaveLength(2);
  });
});
