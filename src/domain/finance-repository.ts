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

export async function addFinanceMovement(
  connection: SqlConnection,
  input: { readonly kind: "income" | "expense" | "transfer"; readonly accountId: string; readonly toAccountId?: string; readonly amount: string; readonly name: string; readonly date: string },
): Promise<string> {
  const value = precise(input.amount);
  const id = crypto.randomUUID();
  const table = input.kind === "income" ? "finance_incomes" : input.kind === "expense" ? "finance_expenses" : "finance_transfers";
  await connection.exec("BEGIN IMMEDIATE");
  try {
    if (input.kind === "transfer") {
      if (!input.toAccountId || input.toAccountId === input.accountId) throw new FinanceError("A transfer needs two different accounts.");
      await connection.run(
        "INSERT INTO finance_transfers (id, amount, fromaccount, toaccount, date, name) VALUES (?, ?, ?, ?, ?, ?)",
        [id, value, input.accountId, input.toAccountId, input.date, input.name],
      );
    } else {
      const dateColumn = input.kind === "income" ? "income_date" : "expenses_date";
      await connection.run(`INSERT INTO ${table} (id, amount, account, name, ${dateColumn}) VALUES (?, ?, ?, ?, ?)`, [id, value, input.accountId, input.name, input.date]);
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
