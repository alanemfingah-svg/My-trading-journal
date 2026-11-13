import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { openNodeMemoryDatabase } from "../database/node-connection";
import { initializeFoundation } from "../database/open-journal";
import { journalSections, tradeFields } from "./trade-layout";
import { tradeFormulaSource } from "./trade-formula-source";
import { TradeError, closeTrade, createSubmitGate, createTrade, deleteTrade, listTrades, readTrade, tradingSummary, updateTrade } from "./trade-repository";

const catalog = JSON.parse(readFileSync("docs/source-reconstruction/prompt-03/exports/formula-catalog.json", "utf8")).formulas as {
  database: string;
  propertyId: string;
  expression: string;
}[];
const properties = JSON.parse(readFileSync("docs/source-reconstruction/prompt-03/exports/property-register.json", "utf8")).properties as {
  database: string;
  propertyId: string;
  property: string;
}[];

async function database() {
  const connection = openNodeMemoryDatabase();
  await initializeFoundation(connection);
  return connection;
}

async function account(connection: Awaited<ReturnType<typeof database>>, type: string, label: string) {
  const id = crypto.randomUUID();
  await connection.run("INSERT INTO trading_accounts (id, account, type) VALUES (?, ?, ?)", [id, label, type]);
  return id;
}

describe("trade journal", () => {
  it("maps every Trades property into the four stages in order", () => {
    const source = properties.filter((property) => property.database === "Trades");
    expect(tradeFields).toHaveLength(source.length);
    expect(new Set(tradeFields.map((field) => field.propertyId)).size).toBe(source.length);
    for (const property of source) {
      expect(tradeFields.find((field) => field.propertyId === property.propertyId)?.name).toBe(property.property);
    }
    const first = (section: (typeof journalSections)[number]) => tradeFields.findIndex((field) => field.section === section);
    expect(journalSections).toEqual(["context", "execution", "risk", "performance"]);
    expect(first("context")).toBeLessThan(first("execution"));
    expect(first("execution")).toBeLessThan(first("risk"));
    expect(first("risk")).toBeLessThan(first("performance"));
    for (const formula of tradeFormulaSource) {
      const sourceFormula = catalog.find((item) => item.database === "Trades" && item.propertyId === formula.propertyId);
      expect(formula.expression).toBe(sourceFormula?.expression);
    }
  });

  it("saves an open trade without inventing an exit and keeps formula columns empty", async () => {
    const connection = await database();
    const id = await createTrade(connection, { title: "Trade", position: "Buy", decimals: { risk: "1.50" } }, () => "2026-03-01T00:00:00.000Z");
    const row = await connection.get<{ status: string; net_pnl: string | null; outcome: string | null; risk: string; created_time: string }>(
      "SELECT status, net_pnl, outcome, risk, created_time FROM trades WHERE id = ?",
      [id],
    );
    expect(row).toMatchObject({ status: "Open", net_pnl: null, outcome: null, risk: "1.5", created_time: "2026-03-01T00:00:00.000Z" });
    const trade = await readTrade(connection, id);
    expect(trade?.formulas.find((formula) => formula.propertyId === "}u<f")?.compatibility).toBe("unavailable");
    await expect(createTrade(connection, { title: "Bad", decimals: { fees: "1.2.3" } })).rejects.toBeInstanceOf(TradeError);
    const still = await connection.get("SELECT id FROM trades WHERE trade = 'Bad'");
    expect(still).toBeNull();
    await connection.close();
  });

  it("keeps Net PnL, classification, and outcome apart", async () => {
    const connection = await database();
    const id = await createTrade(connection, {
      title: "Closed example",
      status: "Closed",
      decimals: { gross_pnl: "10.50", fees: "0.25", actual_rr_achieved_w_1_l_1_be_0: "0", max_rr_reached: "1" },
    });
    const trade = await readTrade(connection, id);
    expect(trade?.formulas.find((formula) => formula.propertyId === "}u<f")).toMatchObject({ display: "10.25", compatibility: "verified-subtraction" });
    expect(trade?.classification).toBe("Break-even");
    expect(trade?.formulas.find((formula) => formula.propertyId === "[SUI")?.compatibility).not.toBe("verified-subtraction");
    const stored = await connection.get<{ net_pnl: string | null }>("SELECT net_pnl FROM trades WHERE id = ?", [id]);
    expect(stored?.net_pnl).toBeNull();
    await connection.close();
  });

  it("rolls back a missing relation and rejects a stale edit", async () => {
    const connection = await database();
    const id = await createTrade(connection, { title: "Trade" });
    const first = await readTrade(connection, id);
    await expect(updateTrade(connection, id, { accountId: "missing-account", expectedFingerprint: first?.fingerprint })).rejects.toBeInstanceOf(TradeError);
    expect((await readTrade(connection, id))?.accountId).toBeNull();
    await updateTrade(connection, id, { position: "Sell", expectedFingerprint: first?.fingerprint });
    await expect(updateTrade(connection, id, { position: "Buy", expectedFingerprint: first?.fingerprint })).rejects.toThrow(/Reload/);
    expect((await readTrade(connection, id))?.position).toBe("Sell");
    await connection.close();
  });

  it("closes once, refuses reopen, and keeps the prior row when closing is not confirmed", async () => {
    const connection = await database();
    const id = await createTrade(connection, { title: "Trade", decimals: { gross_pnl: "0" } });
    await expect(closeTrade(connection, id, { confirmed: false })).rejects.toBeInstanceOf(TradeError);
    expect((await readTrade(connection, id))?.status).toBe("Open");
    const open = await readTrade(connection, id);
    await expect(closeTrade(connection, id, { confirmed: true, expectedFingerprint: "" })).rejects.toThrow(/Reload/);
    await closeTrade(connection, id, { confirmed: true, expectedFingerprint: open?.fingerprint, entry: { start: "2026-01-02", end: "2026-01-03", isDateTime: false } });
    const closed = await readTrade(connection, id);
    expect(closed?.status).toBe("Closed");
    expect(closed?.decimals.gross_pnl).toBe("0");
    await expect(closeTrade(connection, id, { confirmed: true })).rejects.toThrow(/open trade/);
    await expect(updateTrade(connection, id, { status: "Open", expectedFingerprint: closed?.fingerprint })).rejects.toThrow(/Reopening/);
    await connection.close();
  });

  it("links both sides of a relation without duplicating the trade", async () => {
    const connection = await database();
    const confluence = crypto.randomUUID();
    await connection.run("INSERT INTO confluences (id, name) VALUES (?, ?)", [confluence, "Level"]);
    const id = await createTrade(connection, { title: "Trade", relations: { "QzM=": [confluence, confluence] } }).catch((error: unknown) => error);
    expect(id).toBeInstanceOf(TradeError);
    const saved = await createTrade(connection, { title: "Trade", relations: { "QzM=": [confluence] } });
    const rows = await connection.all("SELECT source_id, target_id FROM confluences__live_trades");
    expect(rows).toEqual([{ source_id: confluence, target_id: saved }]);
    const listed = await listTrades(connection, { text: "Trade" });
    expect(listed).toHaveLength(1);
    await connection.close();
  });

  it("separates accounts and does not add money", async () => {
    const connection = await database();
    const live = await account(connection, "Live", "Live one");
    const backtest = await account(connection, "Backtest", "Backtest one");
    await createTrade(connection, { title: "Win", status: "Closed", accountId: live, decimals: { actual_rr_achieved_w_1_l_1_be_0: "1", gross_pnl: "5" } });
    await createTrade(connection, { title: "Loss", status: "Closed", accountId: live, decimals: { actual_rr_achieved_w_1_l_1_be_0: "-1", gross_pnl: "-2" } });
    await createTrade(connection, { title: "Even", status: "Closed", accountId: live, decimals: { actual_rr_achieved_w_1_l_1_be_0: "0", fees: "1", gross_pnl: "0" } });
    await createTrade(connection, { title: "Test", status: "Closed", accountId: backtest, decimals: { actual_rr_achieved_w_1_l_1_be_0: "1" } });
    const liveSummary = await tradingSummary(connection, { accountType: "Live" });
    expect(liveSummary.wins).toBe(1);
    expect(liveSummary.losses).toBe(1);
    expect(liveSummary.breakEven).toBe(1);
    expect(liveSummary.consolidatedWinRate.percent).toBe("50.00");
    expect(liveSummary.consolidatedWinRate.denominator).toBe(2);
    expect(liveSummary.monetaryAggregate).toBeNull();
    const liveRows = await listTrades(connection, { accountIds: [live], backtest: false });
    expect(liveRows).toHaveLength(3);
    expect(await listTrades(connection, { backtest: true })).toHaveLength(1);
    await connection.close();
  });

  it("refuses to delete a reviewed trade and accepts a second tap only once", async () => {
    const connection = await database();
    const id = await createTrade(connection, { title: "Trade", review: { lesson_learned: "Wait for the level." } });
    const financial = await connection.get<{ gross_pnl: string | null }>("SELECT gross_pnl FROM trades WHERE id = ?", [id]);
    expect(financial?.gross_pnl).toBeNull();
    await expect(deleteTrade(connection, id)).rejects.toThrow(/decision_review/);
    expect(await readTrade(connection, id)).not.toBeNull();
    await connection.run("DELETE FROM decision_review WHERE trade_id = ?", [id]);
    await deleteTrade(connection, id);
    expect(await readTrade(connection, id)).toBeNull();
    const gate = createSubmitGate();
    let calls = 0;
    const first = gate(async () => {
      calls += 1;
      const second = await gate(async () => "again");
      expect(second.accepted).toBe(false);
      return "saved";
    });
    await expect(first).resolves.toEqual({ accepted: true, value: "saved" });
    expect(calls).toBe(1);
    await connection.close();
  });

  it("keeps single relations, blank reviews, and real calendar dates", async () => {
    const connection = await database();
    const session = crypto.randomUUID();
    await connection.run("INSERT INTO market_sessions (id, session) VALUES (?, ?)", [session, "London"]);
    const id = await createTrade(connection, { title: "Trade", relations: { "tN>j": [session] }, review: { lesson_learned: "" } });
    const trade = await readTrade(connection, id);
    expect(trade?.relations["tN>j"]).toEqual([session]);
    expect(await connection.get("SELECT id FROM decision_review WHERE trade_id = ?", [id])).toBeNull();
    await deleteTrade(connection, id);
    await expect(createTrade(connection, { title: "Bad date", entry: { start: "2026-02-31", end: null, isDateTime: false } })).rejects.toThrow(/calendar/);
    await expect(createTrade(connection, { title: "Bad time", entry: { start: "2026-02-28T99:99", end: null, isDateTime: true } })).rejects.toThrow(/time/);
    const open = await createTrade(connection, { title: "Open" });
    await expect(updateTrade(connection, open, { title: "Changed" })).rejects.toThrow(/Reload/);
    const shown = (await readTrade(connection, open))?.formulas.find((formula) => formula.propertyId === "[SUI");
    expect(shown?.display ?? "").not.toContain("Loss");
    const dated = await createTrade(connection, { title: "Dated", entry: { start: "2026-01-15", end: null, isDateTime: false } });
    const formulas = (await readTrade(connection, dated))?.formulas ?? [];
    expect(formulas.find((formula) => formula.propertyId === "A:BQ")?.display).toBe("0");
    expect(formulas.find((formula) => formula.propertyId === "i_~`")?.display).toBe("2026");
    await connection.close();
  });

  it("lists a thousand synthetic trades without repeating ids", async () => {
    const connection = await database();
    const started = performance.now();
    for (let index = 0; index < 1000; index += 1) {
      await connection.run("INSERT INTO trades (id, trade, status) VALUES (?, ?, ?)", [crypto.randomUUID(), `Trade ${index}`, index % 2 === 0 ? "Open" : "Closed"]);
    }
    const page = await listTrades(connection, { status: "Closed", limit: 100 });
    expect(page).toHaveLength(100);
    expect(new Set(page.map((row) => row.id)).size).toBe(100);
    expect(performance.now() - started).toBeLessThan(20000);
    await connection.close();
  });
});
