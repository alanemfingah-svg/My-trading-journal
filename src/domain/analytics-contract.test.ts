import { describe, expect, it } from "vitest";

import { CurrencyError } from "../calculations/decimal";
import { openNodeMemoryDatabase } from "../database/node-connection";
import { initializeFoundation } from "../database/open-journal";
import { listTradeIds, streakDomains, sumMoneyIfSameCurrency } from "./analytics-contract";

describe("analytics contract", () => {
  it("counts each trade once and keeps account types apart", async () => {
    const connection = openNodeMemoryDatabase();
    await initializeFoundation(connection);
    await connection.run("INSERT INTO trading_accounts (id, account, type) VALUES ('live', 'Live desk', 'Live')");
    await connection.run("INSERT INTO trading_accounts (id, account, type) VALUES ('test', 'Backtest desk', 'Backtest')");
    await connection.run("INSERT INTO trades (id, account, status) VALUES ('t1', 'live', 'Closed')");
    await connection.run("INSERT INTO trades (id, account, status) VALUES ('t2', 'test', 'Open')");
    expect(await listTradeIds(connection)).toEqual(["t1", "t2"]);
    expect(await listTradeIds(connection, { accountType: "Live", status: "Closed" })).toEqual(["t1"]);
    expect(await listTradeIds(connection, { accountType: "Backtest" })).toEqual(["t2"]);
    await connection.run(
      "INSERT INTO decision_review (id, trade_id, lesson_learned) VALUES ('review-1', 't1', 'Process was sound')",
    );
    const trade = await connection.get<{ outcome: string | null; net_pnl: string | null }>(
      "SELECT outcome, net_pnl FROM trades WHERE id = 't1'",
    );
    expect(trade).toEqual({ outcome: null, net_pnl: null });
    await connection.close();
  });

  it("refuses to add different currencies and keeps streak domains separate", () => {
    expect(() =>
      sumMoneyIfSameCurrency([
        { amount: "1.25", currency: "USD" },
        { amount: "2.00", currency: "XAF" },
      ]),
    ).toThrow(CurrencyError);
    expect(sumMoneyIfSameCurrency([
      { amount: "1.25", currency: "USD" },
      { amount: "2.00", currency: "USD" },
    ])).toEqual({ amount: "3.25", currency: "USD" });
    expect(new Set(Object.values(streakDomains)).size).toBe(4);
  });
});