import { describe, expect, it } from "vitest";

import { openNodeMemoryDatabase } from "../database/node-connection";
import { initializeFoundation } from "../database/open-journal";
import { loadFinanceBalances } from "../analytics/chart-query";
import { addFinanceMovement, createFinanceAccount, createFinanceCategory, deleteFinanceMovement, FinanceError, listFinanceLedger } from "./finance-repository";

describe("finance ledger", () => {
  it("updates both accounts in one transfer and refuses a missing rate", async () => {
    const connection = openNodeMemoryDatabase();
    await initializeFoundation(connection);
    const cash = await createFinanceAccount(connection, { name: "Cash", currency: "USD", initialAmount: "100" });
    const bank = await createFinanceAccount(connection, { name: "Bank", currency: "USD", initialAmount: "0" });
    const euro = await createFinanceAccount(connection, { name: "Euro", currency: "EUR" });
    await addFinanceMovement(connection, { kind: "transfer", accountId: cash, toAccountId: bank, amount: "40", name: "Move", date: "2026-02-01" });
    const balances = await loadFinanceBalances(connection);
    expect(balances.find((item) => item.id === cash)?.balance).toBe("60");
    expect(balances.find((item) => item.id === bank)?.balance).toBe("40");
    expect(balances.find((item) => item.id === euro)?.balance).toBeNull();
    await expect(addFinanceMovement(connection, { kind: "transfer", accountId: cash, toAccountId: euro, amount: "1", name: "Convert", date: "2026-02-02" })).rejects.toBeInstanceOf(FinanceError);
    expect(await connection.get("SELECT id FROM finance_transfers WHERE name = 'Convert'")).toBeNull();
    const category = await createFinanceCategory(connection, "Data");
    const expense = await addFinanceMovement(connection, { kind: "expense", accountId: cash, amount: "10", name: "Feed", date: "2026-02-03", categoryId: category });
    expect(await listFinanceLedger(connection, { query: "feed" })).toHaveLength(1);
    await deleteFinanceMovement(connection, "expense", expense);
    expect(await connection.get("SELECT source_id FROM finance_expenses__categories_budgets WHERE source_id = ?", [expense])).toBeNull();
    expect(await connection.get("SELECT id FROM finance_expenses WHERE id = ?", [expense])).toBeNull();
    expect((await loadFinanceBalances(connection)).find((item) => item.id === cash)?.balance).toBe("60");
    await connection.close();
  });
});
