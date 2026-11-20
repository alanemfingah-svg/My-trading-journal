import { normalizeDecimal } from "../calculations/decimal";
import type { SqlConnection } from "../database/types";
import { publishJournalChange } from "./analytics-contract";
import { recordChange } from "./change-log";

export class FinanceError extends Error {}

function precise(value: string): string {
  try {
    return normalizeDecimal(value);
  } catch {
    throw new FinanceError("The amount must be a precise number.");
  }
}

export async function createFinanceAccount(
  connection: SqlConnection,
  input: { readonly name: string; readonly currency: string; readonly initialAmount?: string | null },
): Promise<string> {
  const name = input.name.trim();
  const currency = input.currency.trim().toUpperCase();
  if (!name) throw new FinanceError("The account needs a name.");
  if (!/^[A-Z]{3}$/.test(currency)) throw new FinanceError("The currency must be a three-letter code. It is not converted.");
  const initial = input.initialAmount == null || input.initialAmount.trim() === "" ? null : precise(input.initialAmount);
  const id = crypto.randomUUID();
  await connection.exec("BEGIN IMMEDIATE");
  try {
    await connection.run("INSERT INTO finance_accounts (id, name, initial_amount, currency) VALUES (?, ?, ?, ?)", [id, name, initial, currency]);
    await recordChange(connection, { entity: "finance_accounts", entityId: id, operation: "create", payload: { name, currency, initial } });
    await connection.exec("COMMIT");
  } catch (error) {
    await connection.exec("ROLLBACK");
    throw error;
  }
  publishJournalChange({ type: "record.created", table: "finance_accounts", id });
  return id;
}

async function accountCurrency(connection: SqlConnection, id: string): Promise<string> {
  const row = await connection.get<{ currency: string | null }>("SELECT currency FROM finance_accounts WHERE id = ?", [id]);
  if (!row) throw new FinanceError("The finance account does not exist.");
  const currency = row.currency?.trim().toUpperCase() ?? "";
  if (!/^[A-Z]{3}$/.test(currency)) throw new FinanceError("The account has no currency, so the movement is not saved.");
  return currency;
}

export async function createFinanceCategory(connection: SqlConnection, name: string): Promise<string> {
  const label = name.trim();
  if (!label) throw new FinanceError("The category needs a name.");
  const id = crypto.randomUUID();
  await connection.exec("BEGIN IMMEDIATE");
  try {
    await connection.run("INSERT INTO finance_categories (id, name) VALUES (?, ?)", [id, label]);
    await recordChange(connection, { entity: "finance_categories", entityId: id, operation: "create", payload: { name: label } });
    await connection.exec("COMMIT");
  } catch (error) {
    await connection.exec("ROLLBACK");
    throw error;
  }
  return id;
}

export async function addFinanceMovement(
  connection: SqlConnection,
  input: {
    readonly kind: "income" | "expense" | "transfer";
    readonly accountId: string;
    readonly toAccountId?: string;
    readonly amount: string;
    readonly name: string;
    readonly date: string;
    readonly categoryId?: string | null;
    readonly incomeCategory?: string | null;
  },
): Promise<string> {
  const value = precise(input.amount);
  if (!input.date.trim()) throw new FinanceError("The movement needs a date.");
  const id = crypto.randomUUID();
  const table = input.kind === "income" ? "finance_incomes" : input.kind === "expense" ? "finance_expenses" : "finance_transfers";
  await connection.exec("BEGIN IMMEDIATE");
  try {
    if (input.kind === "transfer") {
      if (!input.toAccountId || input.toAccountId === input.accountId) throw new FinanceError("A transfer needs two different accounts.");
      const from = await accountCurrency(connection, input.accountId);
      const to = await accountCurrency(connection, input.toAccountId);
      if (from !== to) throw new FinanceError("These accounts use different currencies. No exchange rate was provided, so the transfer was not saved.");
      await connection.run(
        "INSERT INTO finance_transfers (id, amount, fromaccount, toaccount, date, name) VALUES (?, ?, ?, ?, ?, ?)",
        [id, value, input.accountId, input.toAccountId, input.date, input.name],
      );
    } else {
      await accountCurrency(connection, input.accountId);
      const dateColumn = input.kind === "income" ? "income_date" : "expenses_date";
      if (input.kind === "income") {
        const category = input.incomeCategory?.trim() || null;
        if (category !== null && category !== "Trading") throw new FinanceError("The only income category in the source model is Trading.");
        await connection.run(`INSERT INTO finance_incomes (id, amount, account, name, income_date, categories) VALUES (?, ?, ?, ?, ?, ?)`, [id, value, input.accountId, input.name, input.date, category]);
      } else {
        await connection.run(`INSERT INTO finance_expenses (id, amount, account, name, ${dateColumn}) VALUES (?, ?, ?, ?, ?)`, [id, value, input.accountId, input.name, input.date]);
        if (input.categoryId) {
          const category = await connection.get("SELECT id FROM finance_categories WHERE id = ?", [input.categoryId]);
          if (!category) throw new FinanceError("The expense category does not exist.");
          await connection.run(
            "INSERT INTO finance_expenses__categories_budgets (source_id, target_id, position) VALUES (?, ?, 0)",
            [id, input.categoryId],
          );
        }
      }
    }
    await recordChange(connection, { entity: table, entityId: id, operation: "create", payload: { amount: value, accountId: input.accountId } });
    await connection.exec("COMMIT");
  } catch (error) {
    await connection.exec("ROLLBACK");
    if (error instanceof FinanceError) throw error;
    throw new FinanceError("The finance movement could not be saved.");
  }
  publishJournalChange({ type: "record.created", table, id });
  publishJournalChange({ type: "record.updated", table: "finance_accounts", id: input.accountId });
  if (input.kind === "transfer" && input.toAccountId) {
    publishJournalChange({ type: "record.updated", table: "finance_accounts", id: input.toAccountId });
  }
  return id;
}

export type FinanceLedgerRow = {
  readonly id: string;
  readonly kind: "income" | "expense" | "transfer";
  readonly name: string;
  readonly amount: string;
  readonly date: string;
  readonly accountId: string;
  readonly toAccountId: string | null;
};

export async function listFinanceLedger(
  connection: SqlConnection,
  filter: { readonly query?: string; readonly kind?: "income" | "expense" | "transfer" | "all"; readonly accountId?: string } = {},
): Promise<FinanceLedgerRow[]> {
  const query = filter.query?.trim().toLowerCase() ?? "";
  const kind = filter.kind ?? "all";
  const rows: FinanceLedgerRow[] = [];
  if (kind === "all" || kind === "income") {
    const incomes = await connection.all<{ id: string; name: string | null; amount: string; income_date: string | null; account: string }>(
      "SELECT id, name, amount, income_date, account FROM finance_incomes",
    );
    for (const row of incomes) rows.push({ id: row.id, kind: "income", name: row.name ?? "", amount: row.amount, date: row.income_date ?? "", accountId: row.account, toAccountId: null });
  }
  if (kind === "all" || kind === "expense") {
    const expenses = await connection.all<{ id: string; name: string | null; amount: string; expenses_date: string | null; account: string }>(
      "SELECT id, name, amount, expenses_date, account FROM finance_expenses",
    );
    for (const row of expenses) rows.push({ id: row.id, kind: "expense", name: row.name ?? "", amount: row.amount, date: row.expenses_date ?? "", accountId: row.account, toAccountId: null });
  }
  if (kind === "all" || kind === "transfer") {
    const transfers = await connection.all<{ id: string; name: string | null; amount: string; date: string | null; fromaccount: string; toaccount: string }>(
      "SELECT id, name, amount, date, fromaccount, toaccount FROM finance_transfers",
    );
    for (const row of transfers) rows.push({ id: row.id, kind: "transfer", name: row.name ?? "", amount: row.amount, date: row.date ?? "", accountId: row.fromaccount, toAccountId: row.toaccount });
  }
  return rows
    .filter((row) => !filter.accountId || row.accountId === filter.accountId || row.toAccountId === filter.accountId)
    .filter((row) => !query || `${row.name} ${row.amount} ${row.date}`.toLowerCase().includes(query))
    .sort((left, right) => right.date.localeCompare(left.date) || left.id.localeCompare(right.id));
}

export async function deleteFinanceMovement(connection: SqlConnection, kind: "income" | "expense" | "transfer", id: string): Promise<void> {
  const table = kind === "income" ? "finance_incomes" : kind === "expense" ? "finance_expenses" : "finance_transfers";
  await connection.exec("BEGIN IMMEDIATE");
  try {
    if (kind === "expense") await connection.run("DELETE FROM finance_expenses__categories_budgets WHERE source_id = ?", [id]);
    const existing = await connection.get(`SELECT id FROM ${table} WHERE id = ?`, [id]);
    if (!existing) throw new FinanceError("The movement does not exist.");
    await connection.run(`DELETE FROM ${table} WHERE id = ?`, [id]);
    await recordChange(connection, { entity: table, entityId: id, operation: "delete", payload: { id }, tombstone: true });
    await connection.exec("COMMIT");
  } catch (error) {
    await connection.exec("ROLLBACK");
    if (error instanceof FinanceError) throw error;
    throw new FinanceError("The movement was not deleted.");
  }
  publishJournalChange({ type: "record.deleted", table, id });
}
