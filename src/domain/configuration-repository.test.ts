import { describe, expect, it } from "vitest";

import { openNodeMemoryDatabase } from "../database/node-connection";
import { initializeFoundation } from "../database/open-journal";
import { subscribeJournalChanges } from "./analytics-contract";
import { ConfigurationError, createConfiguration, deleteConfiguration, readConfiguration, updateConfiguration } from "./configuration-repository";

describe("trading configuration", () => {
  it("creates, edits, and refuses an unsafe account delete", async () => {
    const connection = openNodeMemoryDatabase();
    await initializeFoundation(connection);
    const events: string[] = [];
    const stop = subscribeJournalChanges((event) => events.push(event.type));
    const id = await createConfiguration(connection, "trading_accounts", {
      account: "  Main  ",
      type: "Live",
      goal: "1.50",
      deposit_amount: null,
      withdrawal_amount: "",
    });
    const stored = await readConfiguration(connection, "trading_accounts", id);
    expect(stored?.account).toBe("Main");
    expect(stored?.goal).toBe("1.5");
    expect(stored?.withdrawal_amount).toBeNull();
    await updateConfiguration(connection, "trading_accounts", id, { ...stored, type: "Backtest", account: "Main" });
    expect((await readConfiguration(connection, "trading_accounts", id))?.type).toBe("Backtest");
    await expect(createConfiguration(connection, "trading_accounts", { type: "Challenge" })).rejects.toBeInstanceOf(ConfigurationError);
    await createConfiguration(connection, "trading_accounts", { account: "Amounts", deposit_amount: "20.00" });
    expect(await connection.get("SELECT count(*) AS n FROM trading_transactions")).toEqual({ n: 0 });
    await connection.run("INSERT INTO trades (id, account) VALUES ('trade-1', ?)", [id]);
    await expect(deleteConfiguration(connection, "trading_accounts", id)).rejects.toThrow(/still referenced/);
    const untouched = await connection.get<{ outcome: string | null }>("SELECT outcome FROM trades WHERE id = 'trade-1'");
    expect(untouched?.outcome).toBeNull();
    expect(events).toContain("record.created");
    stop();
    await connection.close();
  });

  it("preserves model status and does not require the missing trading plan", async () => {
    const connection = openNodeMemoryDatabase();
    await initializeFoundation(connection);
    const id = await createConfiguration(connection, "models", { model: "Opening range", status: "In Testing" });
    expect((await readConfiguration(connection, "models", id))?.status).toBe("In Testing");
    await expect(createConfiguration(connection, "models", { model: "Other", status: "Archived" })).rejects.toBeInstanceOf(ConfigurationError);
    const symbol = await createConfiguration(connection, "symbols", { name: "EURUSD" });
    expect((await readConfiguration(connection, "symbols", symbol))?.name).toBe("EURUSD");
    await connection.close();
  });
});
