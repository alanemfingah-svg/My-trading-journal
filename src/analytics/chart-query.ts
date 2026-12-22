import { Decimal } from "decimal.js";

import { canonicalize } from "../calculations/decimal";
import type { SqlConnection } from "../database/types";
import { strictDecimal } from "../domain/backtest-metrics";
import type { ChartSourceSpec, LocalGroup } from "./map-source-chart";
import type { TradeFact } from "./population";
import type { ChartData, ChartMemberships } from "./series";

const junctions: readonly { group: LocalGroup; table: string; trade: "source_id" | "target_id"; tag: "source_id" | "target_id"; labelTable: string; labelColumn: string }[] = [
  { group: "confluence", table: "confluences__live_trades", trade: "target_id", tag: "source_id", labelTable: "confluences", labelColumn: "name" },
  { group: "key-level", table: "key_levels__live_trades", trade: "target_id", tag: "source_id", labelTable: "key_levels", labelColumn: "key_level" },
  { group: "tp", table: "tp_management__live_trades", trade: "target_id", tag: "source_id", labelTable: "tp_management", labelColumn: "tp" },
  { group: "entry-signal", table: "trades__entry_signal", trade: "source_id", tag: "target_id", labelTable: "entry_signal", labelColumn: "name" },
  { group: "market-condition", table: "trades__market_conditions", trade: "source_id", tag: "target_id", labelTable: "market_conditions", labelColumn: "condition" },
  { group: "sl", table: "trades__sl_management", trade: "source_id", tag: "target_id", labelTable: "sl_management", labelColumn: "sl" },
];

export function factsForChart(
  facts: readonly TradeFact[],
  spec: Pick<ChartSourceSpec, "localFilter" | "relationScope">,
  scope: { readonly accountId?: string; readonly modelId?: string; readonly symbolId?: string; readonly sessionId?: string; readonly runId?: string } = {},
): TradeFact[] {
  return facts.filter((fact) => {
    if (spec.localFilter === "exclude-open" && fact.status === "Open") return false;
    if (spec.relationScope === "require-account-and-model" && (!fact.accountId || !fact.modelId)) return false;
    if (scope.accountId && fact.accountId !== scope.accountId) return false;
    if (scope.modelId && fact.modelId !== scope.modelId) return false;
    if (scope.symbolId && fact.symbolId !== scope.symbolId) return false;
    if (scope.sessionId && fact.sessionId !== scope.sessionId) return false;
    if (scope.runId && fact.runId !== scope.runId) return false;
    return true;
  });
}

export async function loadChartMemberships(connection: SqlConnection): Promise<ChartMemberships> {
  const memberships: ChartMemberships = {};
  for (const junction of junctions) {
    const rows = await connection.all<{ trade_id: string; tag_id: string; label: string | null }>(
      `SELECT ${junction.trade} AS trade_id, ${junction.tag} AS tag_id, labels.${junction.labelColumn} AS label
       FROM ${junction.table}
       LEFT JOIN ${junction.labelTable} AS labels ON labels.id = ${junction.tag}
       ORDER BY trade_id, tag_id`,
    );
    const grouped = new Map<string, { id: string; label: string }[]>();
    for (const row of rows) {
      const current = grouped.get(row.trade_id) ?? [];
      current.push({ id: row.tag_id, label: row.label ?? row.tag_id });
      grouped.set(row.trade_id, current);
    }
    memberships[junction.group] = grouped;
  }
  return memberships;
}

export type FinanceBalance = {
  readonly id: string;
  readonly label: string;
  readonly currency: string | null;
  readonly balance: string | null;
  readonly reason: string;
};

export async function loadFinanceBalances(connection: SqlConnection): Promise<FinanceBalance[]> {
  const accounts = await connection.all<{ id: string; name: string | null; initial_amount: string | null; currency: string | null }>(
    "SELECT id, name, initial_amount, currency FROM finance_accounts ORDER BY name, id",
  );
  const balances: FinanceBalance[] = [];
  for (const account of accounts) {
    const currency = account.currency?.trim() ? account.currency : null;
    const incomes = await connection.all<{ amount: string | null }>("SELECT amount FROM finance_incomes WHERE account = ?", [account.id]);
    const expenses = await connection.all<{ amount: string | null }>("SELECT amount FROM finance_expenses WHERE account = ?", [account.id]);
    const inbound = await connection.all<{ amount: string | null }>("SELECT amount FROM finance_transfers WHERE toaccount = ?", [account.id]);
    const outbound = await connection.all<{ amount: string | null }>("SELECT amount FROM finance_transfers WHERE fromaccount = ?", [account.id]);
    const parts = [account.initial_amount, ...incomes.map((row) => row.amount), ...expenses.map((row) => row.amount), ...inbound.map((row) => row.amount), ...outbound.map((row) => row.amount)];
    if (parts.some((value) => value !== null && strictDecimal(value) === null)) {
      balances.push({ id: account.id, label: account.name || "Untitled account", currency, balance: null, reason: "One amount is not a precise number." });
      continue;
    }
    if (!currency) {
      balances.push({ id: account.id, label: account.name || "Untitled account", currency: null, balance: null, reason: "The account has no currency, so its balance is not summed." });
      continue;
    }
    const opening = strictDecimal(account.initial_amount);
    if (opening === null) {
      balances.push({ id: account.id, label: account.name || "Untitled account", currency, balance: null, reason: "The opening amount is missing, so it is not treated as zero." });
      continue;
    }
    let total = new Decimal(opening);
    for (const row of incomes) total = total.plus(strictDecimal(row.amount) ?? "0");
    for (const row of expenses) total = total.minus(strictDecimal(row.amount) ?? "0");
    for (const row of inbound) total = total.plus(strictDecimal(row.amount) ?? "0");
    for (const row of outbound) total = total.minus(strictDecimal(row.amount) ?? "0");
    balances.push({ id: account.id, label: account.name || "Untitled account", currency, balance: canonicalize(total), reason: "Balance from entered operations." });
  }
  return balances;
}

export function financeSeries(balances: readonly FinanceBalance[]): ChartData {
  if (balances.length === 0) {
    return { status: "empty", message: "Finance Tracker has no accounts. Total Balance stays empty until you enter one. It is not a trading curve.", unit: "money", series: [], included: 0, excluded: 0 };
  }
  const excluded = balances.filter((item) => item.balance === null).length;
  return {
    status: excluded === balances.length ? "unavailable" : excluded > 0 ? "partial" : "available",
    message: "Balance is initial amount plus incomes minus expenses plus transfers in minus transfers out. Trading Net PnL is not included.",
    unit: "money",
    included: balances.length - excluded,
    excluded,
    series: [{
      id: "finance",
      label: "Balance",
      points: balances.map((item) => ({ id: item.id, label: item.currency ? `${item.label} (${item.currency})` : item.label, value: item.balance, currency: item.currency })),
    }],
  };
}

export function chartCacheKey(input: {
  readonly viewId: string;
  readonly population: string;
  readonly period: string;
  readonly accountId: string;
  readonly modelId: string;
  readonly symbolId?: string;
  readonly sessionId?: string;
  readonly currency: string;
  readonly revision: number;
}): string {
  return [input.viewId, input.population, input.period, input.accountId, input.modelId, input.symbolId ?? "", input.sessionId ?? "", input.currency, String(input.revision)].join("|");
}
