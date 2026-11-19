import { addMoney, type MoneyValue } from "../calculations/decimal";
import type { SqlConnection } from "../database/types";

export type JournalChange = {
  type: "record.created" | "record.updated" | "record.deleted";
  table: string;
  id: string;
};

type Listener = (change: JournalChange) => void;
const listeners = new Set<Listener>();
let revision = 0;

export function dataRevision(): number {
  return revision;
}

export function subscribeJournalChanges(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function publishJournalChange(change: JournalChange): void {
  revision += 1;
  for (const listener of listeners) listener(change);
}

export const streakDomains = {
  trading: "trading-win-loss-streak",
  model: "model-streak",
  habit: "habit-streak",
  browserWidget: "historical-browser-streak-widget",
} as const;

export const executionClasses = ["Win", "Loss", "Break-even"] as const;
export const financialResults = ["positive", "negative", "zero", "unavailable"] as const;

export const summaryMetrics = [
  { id: "closed-trades", classification: "source-supported", calculatedIn: "prompt-10" },
  { id: "winning-trades", classification: "source-supported", calculatedIn: "prompt-10" },
  { id: "losing-trades", classification: "source-supported", calculatedIn: "prompt-10" },
  { id: "break-even-trades", classification: "source-supported", calculatedIn: "prompt-10" },
  { id: "win-rate", classification: "source-formula-preserved", calculatedIn: "prompt-06" },
  { id: "gross-pnl", classification: "source-supported", calculatedIn: "prompt-10" },
  { id: "fees", classification: "source-supported", calculatedIn: "prompt-10" },
  { id: "net-pnl", classification: "source-supported", calculatedIn: "prompt-10" },
  { id: "best-trade", classification: "source-supported", calculatedIn: "prompt-10" },
  { id: "worst-trade", classification: "source-supported", calculatedIn: "prompt-10" },
  { id: "actual-rr", classification: "manual-source-value", calculatedIn: "not-a-formula" },
] as const;

export function consolidatedWinRateRequiresApproval(): true {
  return true;
}

export function sumMoneyIfSameCurrency(values: readonly MoneyValue[]): MoneyValue {
  return values.reduce((total, value) => addMoney(total, value));
}

export type TradeQuery = {
  accountId?: string;
  accountType?: string;
  status?: "Open" | "Closed";
};

export async function listTradeIds(connection: SqlConnection, query: TradeQuery = {}): Promise<string[]> {
  const clauses = ["1 = 1"];
  const params: string[] = [];
  if (query.accountId) {
    clauses.push("trades.account = ?");
    params.push(query.accountId);
  }
  if (query.accountType) {
    clauses.push("trading_accounts.type = ?");
    params.push(query.accountType);
  }
  if (query.status) {
    clauses.push("trades.status = ?");
    params.push(query.status);
  }
  const rows = await connection.all<{ id: string }>(
    `SELECT DISTINCT trades.id AS id
     FROM trades
     LEFT JOIN trading_accounts ON trading_accounts.id = trades.account
     WHERE ${clauses.join(" AND ")}
     ORDER BY trades.id`,
    params,
  );
  return rows.map((row) => row.id);
}
