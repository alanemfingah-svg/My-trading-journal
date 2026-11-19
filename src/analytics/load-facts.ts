import { Decimal } from "decimal.js";

import { canonicalize } from "../calculations/decimal";
import type { SqlConnection, SqlValue } from "../database/types";
import { strictDecimal } from "../domain/backtest-metrics";
import { decodeEntry } from "../domain/trade-repository";
import { originOf, type Population, type TradeFact } from "./population";

export type FactQuery = {
  readonly population?: Population;
  readonly accountId?: string;
  readonly modelId?: string;
  readonly symbolId?: string;
  readonly sessionId?: string;
  readonly runId?: string;
  readonly phase?: string;
};

function netOf(gross: string | null, fees: string | null): string | null {
  const left = strictDecimal(gross);
  const right = strictDecimal(fees);
  if (left === null || right === null) return null;
  return canonicalize(new Decimal(left).minus(right));
}

export async function loadFacts(connection: SqlConnection, query: FactQuery = {}): Promise<TradeFact[]> {
  const clauses = ["1 = 1"];
  const params: SqlValue[] = [];
  if (query.population === "live") {
    clauses.push("(trading_accounts.type IS NULL OR trading_accounts.type <> 'Backtest')");
    clauses.push("backtest_trade_link.trade_id IS NULL");
  } else if (query.population === "run") {
    clauses.push("backtest_trade_link.trade_id IS NOT NULL");
  } else if (query.population === "source-backtest") {
    clauses.push("trading_accounts.type = 'Backtest'");
  }
  if (query.accountId) {
    clauses.push("trades.account = ?");
    params.push(query.accountId);
  }
  if (query.modelId) {
    clauses.push("trades.model = ?");
    params.push(query.modelId);
  }
  if (query.symbolId) {
    clauses.push("trades.symbol = ?");
    params.push(query.symbolId);
  }
  if (query.sessionId) {
    clauses.push("trades.session = ?");
    params.push(query.sessionId);
  }
  if (query.runId) {
    clauses.push("backtest_trade_link.run_id = ?");
    params.push(query.runId);
  }
  if (query.phase) {
    clauses.push("backtest_run.phase = ?");
    params.push(query.phase);
  }
  const rows = await connection.all<Record<string, SqlValue>>(
    `SELECT trades.id AS id, trades.status AS status, trades.account AS account_id, trading_accounts.account AS account_label,
            trading_accounts.type AS account_type, trades.symbol AS symbol_id, symbols.name AS symbol_label,
            trades.model AS model_id, models.model AS model_label, trades.session AS session_id, market_sessions.session AS session_label,
            trades.entry_timeframe AS timeframe_id, time_frames.timeframe AS timeframe_label, trades.position AS position,
            trades.type_of_trade AS type_of_trade, trades.order_type AS order_type, trades.trade AS title,
            trades.news_impact AS news_id,
            trades.gross_pnl AS gross, trades.fees AS fees, trades.actual_rr_achieved_w_1_l_1_be_0 AS marker,
            trades.max_rr_reached AS max_rr, trades.entry_exit_date AS entry, backtest_trade_link.run_id AS run_id,
            backtest_trade_inputs.result_currency AS currency, backtest_run.phase AS phase, backtest_run.snapshot_sha256 AS snapshot
     FROM trades
     LEFT JOIN trading_accounts ON trading_accounts.id = trades.account
     LEFT JOIN symbols ON symbols.id = trades.symbol
     LEFT JOIN models ON models.id = trades.model
     LEFT JOIN market_sessions ON market_sessions.id = trades.session
     LEFT JOIN time_frames ON time_frames.id = trades.entry_timeframe
     LEFT JOIN backtest_trade_link ON backtest_trade_link.trade_id = trades.id
     LEFT JOIN backtest_trade_inputs ON backtest_trade_inputs.trade_id = trades.id
     LEFT JOIN backtest_run ON backtest_run.id = backtest_trade_link.run_id
     WHERE ${clauses.join(" AND ")}
     ORDER BY trades.id`,
    params,
  );
  const typeLabels = new Map((await connection.all<{ id: string; label: string | null }>("SELECT id, trade_type AS label FROM types_of_trades")).map((row) => [row.id, row.label]));
  const orderLabels = new Map((await connection.all<{ id: string; label: string | null }>("SELECT id, type AS label FROM trading_order_types")).map((row) => [row.id, row.label]));
  const newsLabels = new Map((await connection.all<{ id: string; label: string | null }>("SELECT id, level AS label FROM news_impact")).map((row) => [row.id, row.label]));
  const facts: TradeFact[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    const id = String(row.id);
    if (seen.has(id)) continue;
    seen.add(id);
    const entry = decodeEntry(row.entry === null ? null : String(row.entry));
    const runId = row.run_id === null ? null : String(row.run_id);
    const accountType = row.account_type === null ? null : String(row.account_type);
    const status = row.status === "Open" || row.status === "Closed" ? row.status : null;
    facts.push({
      id,
      status,
      accountId: row.account_id === null ? null : String(row.account_id),
      accountLabel: row.account_label === null ? null : String(row.account_label),
      accountType,
      symbolId: row.symbol_id === null ? null : String(row.symbol_id),
      symbolLabel: row.symbol_label === null ? null : String(row.symbol_label),
      modelId: row.model_id === null ? null : String(row.model_id),
      modelLabel: row.model_label === null ? null : String(row.model_label),
      sessionId: row.session_id === null ? null : String(row.session_id),
      sessionLabel: row.session_label === null ? null : String(row.session_label),
      timeframeId: row.timeframe_id === null ? null : String(row.timeframe_id),
      timeframeLabel: row.timeframe_label === null ? null : String(row.timeframe_label),
      position: row.position === null ? null : String(row.position),
      typeOfTradeId: row.type_of_trade === null ? null : String(row.type_of_trade),
      typeOfTradeLabel: row.type_of_trade === null ? null : typeLabels.get(String(row.type_of_trade)) ?? null,
      orderTypeId: row.order_type === null ? null : String(row.order_type),
      orderTypeLabel: row.order_type === null ? null : orderLabels.get(String(row.order_type)) ?? null,
      newsImpactId: row.news_id === null ? null : String(row.news_id),
      newsLabel: row.news_id === null ? null : newsLabels.get(String(row.news_id)) ?? null,
      title: row.title === null ? null : String(row.title),
      grossPnl: row.gross === null ? null : String(row.gross),
      fees: row.fees === null ? null : String(row.fees),
      netPnl: netOf(row.gross === null ? null : String(row.gross), row.fees === null ? null : String(row.fees)),
      currency: row.currency === null || String(row.currency).trim() === "" ? null : String(row.currency),
      actualRr: row.marker === null ? null : String(row.marker),
      maxRr: row.max_rr === null ? null : String(row.max_rr),
      entryStart: entry?.start ?? null,
      exitAt: entry?.end ?? null,
      runId,
      phase: row.phase === null ? null : String(row.phase),
      snapshotSha256: row.snapshot === null ? null : String(row.snapshot),
      sourceBacktest: accountType === "Backtest",
      runMember: runId !== null,
      origin: originOf(accountType, runId),
    });
  }
  return facts;
}
