import { normalizeDecimal } from "../calculations/decimal";
import type { SqlConnection, SqlValue } from "../database/types";
import { publishJournalChange } from "./analytics-contract";
import { executionClass, tradeFormulas, type ShownFormula, type TradeDateValue } from "./trade-calculations";
import { consolidatedWinRate, type ClosedTrade, type ExecutionClass } from "../calculations/formula/metrics";
import { classifyMarker } from "./backtest-metrics";
import { TRADE_COLLECTION_ID, reviewFields, tradeFields, type ReviewColumn } from "./trade-layout";

export class TradeError extends Error {
  readonly field: string | null;

  constructor(message: string, field: string | null = null) {
    super(message);
    this.name = "TradeError";
    this.field = field;
  }
}

const ATTACHMENT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export type TradeInput = {
  readonly title?: string | null;
  readonly status?: "Open" | "Closed" | null;
  readonly position?: "Buy" | "Sell" | null;
  readonly accountId?: string | null;
  readonly symbolId?: string | null;
  readonly modelId?: string | null;
  readonly entry?: TradeDateValue | null;
  readonly decimals?: Partial<Record<"risk" | "s_l_pips" | "max_rr_reached" | "gross_pnl" | "fees" | "actual_rr_achieved_w_1_l_1_be_0", string | null>>;
  readonly relations?: Partial<Record<string, string | null | readonly string[]>>;
  readonly review?: Partial<Record<ReviewColumn, string | null>>;
  readonly screenshotIds?: readonly string[];
  readonly expectedFingerprint?: string;
};

export type TradeRecord = {
  readonly id: string;
  readonly title: string;
  readonly status: string | null;
  readonly position: string | null;
  readonly accountId: string | null;
  readonly accountType: string | null;
  readonly accountLabel: string | null;
  readonly symbolId: string | null;
  readonly symbolLabel: string | null;
  readonly modelId: string | null;
  readonly modelLabel: string | null;
  readonly entry: TradeDateValue | null;
  readonly decimals: Record<string, string | null>;
  readonly relations: Record<string, readonly string[]>;
  readonly review: Record<string, string | null>;
  readonly screenshotIds: readonly string[];
  readonly formulas: readonly ShownFormula[];
  readonly classification: ExecutionClass | "Unclassified";
  readonly fingerprint: string;
  readonly createdTime: string | null;
};

const SCALAR: Record<string, string> = {
  title: "trade",
  status: "status",
  position: "position",
  accountId: "account",
  symbolId: "symbol",
  modelId: "model",
};

const DECIMAL_COLUMNS = ["risk", "s_l_pips", "max_rr_reached", "gross_pnl", "fees", "actual_rr_achieved_w_1_l_1_be_0"] as const;

function blank(value: string | null | undefined): string | null {
  if (value === undefined || value === null) return null;
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}

function quote(identifier: string): string {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(identifier)) throw new TradeError("The field is not available.");
  return `"${identifier}"`;
}

export function encodeEntry(entry: TradeDateValue | null | undefined): string | null {
  if (!entry || (!entry.start && !entry.end)) return null;
  const start = normalizeDate(entry.start, entry.isDateTime, "Entry / Exit Date");
  const end = entry.end ? normalizeDate(entry.end, entry.isDateTime, "Entry / Exit Date") : null;
  if (start && end && end < start) throw new TradeError("The exit is earlier than the entry.", "entry_exit_date");
  return JSON.stringify({ start, end, isDateTime: entry.isDateTime });
}

function calendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}

function clockTime(value: string): boolean {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return false;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  return hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59;
}

function normalizeDate(value: string | null, isDateTime: boolean, field: string): string | null {
  if (!value) return null;
  const [date, time] = value.split("T");
  if (!date || !calendarDate(date)) {
    throw new TradeError("The date is not a calendar date.", field);
  }
  if (!isDateTime) return date;
  if (!time || !clockTime(time)) throw new TradeError("The time is not HH:mm.", field);
  return `${date}T${time}`;
}

export function decodeEntry(stored: string | null): TradeDateValue | null {
  if (!stored) return null;
  const parsed = JSON.parse(stored) as TradeDateValue;
  return { start: parsed.start, end: parsed.end, isDateTime: parsed.isDateTime };
}

function decimal(value: string | null | undefined, column: string): string | null {
  const text = blank(value);
  if (text === null) return null;
  try {
    return normalizeDecimal(text);
  } catch {
    throw new TradeError("The number must be an exact decimal.", column);
  }
}

async function exists(connection: SqlConnection, table: string, id: string): Promise<boolean> {
  const row = await connection.get<{ id: string }>(`SELECT id FROM ${quote(table)} WHERE id = ?`, [id]);
  return Boolean(row);
}

async function replaceJunction(connection: SqlConnection, tradeId: string, propertyId: string, ids: readonly string[]): Promise<void> {
  const field = tradeFields.find((item) => item.propertyId === propertyId && item.junction);
  if (!field?.junction || !field.targetTable) throw new TradeError("The relationship is not available.", propertyId);
  if (new Set(ids).size !== ids.length) throw new TradeError("The relationship repeats a record.", propertyId);
  for (const id of ids) {
    if (!(await exists(connection, field.targetTable, id))) throw new TradeError("The related record does not exist.", propertyId);
  }
  const tradeColumn = field.junction.tradeSide;
  const otherColumn = tradeColumn === "source_id" ? "target_id" : "source_id";
  await connection.run(`DELETE FROM ${quote(field.junction.table)} WHERE ${quote(tradeColumn)} = ?`, [tradeId]);
  for (const [index, id] of ids.entries()) {
    await connection.run(
      `INSERT INTO ${quote(field.junction.table)} (${quote(tradeColumn)}, ${quote(otherColumn)}, position) VALUES (?, ?, ?)`,
      [tradeId, id, index],
    );
  }
}

function relationIds(input: TradeInput, propertyId: string): readonly string[] | undefined {
  const value = input.relations?.[propertyId];
  if (value === undefined) return undefined;
  if (value === null) return [];
  return typeof value === "string" ? [value] : value;
}

async function writeScalars(connection: SqlConnection, id: string, input: TradeInput, mode: "create" | "update", now: string): Promise<void> {
  const columns: string[] = [];
  const values: SqlValue[] = [];
  const title = blank(input.title);
  if (mode === "create" && !title) throw new TradeError("The trade needs a title.", "trade");
  if (input.title !== undefined) {
    columns.push("trade");
    values.push(title ?? "");
  }
  if (input.status !== undefined) {
    if (input.status !== null && input.status !== "Open" && input.status !== "Closed") throw new TradeError("Status must be Open or Closed.", "status");
    columns.push("status");
    values.push(input.status);
  } else if (mode === "create") {
    columns.push("status");
    values.push("Open");
  }
  if (input.position !== undefined) {
    if (input.position !== null && input.position !== "Buy" && input.position !== "Sell") throw new TradeError("Position must be Buy or Sell.", "position");
    columns.push("position");
    values.push(input.position);
  }
  for (const [key, column] of Object.entries(SCALAR)) {
    if (key === "title" || key === "status" || key === "position") continue;
    const value = input[key as "accountId"];
    if (value === undefined) continue;
    const table = tradeFields.find((field) => field.column === column)?.targetTable;
    if (value !== null && table && !(await exists(connection, table, value))) throw new TradeError("The related record does not exist.", column);
    columns.push(column);
    values.push(value);
  }
  if (input.entry !== undefined) {
    columns.push("entry_exit_date");
    values.push(encodeEntry(input.entry));
  }
  for (const column of DECIMAL_COLUMNS) {
    if (!input.decimals || !(column in input.decimals)) continue;
    columns.push(column);
    values.push(decimal(input.decimals[column], column));
  }
  if (mode === "create") {
    columns.push("created_time");
    values.push(now);
    await connection.run(
      `INSERT INTO trades (id, ${columns.map(quote).join(", ")}) VALUES (?, ${columns.map(() => "?").join(", ")})`,
      [id, ...values],
    );
    return;
  }
  if (columns.length > 0) {
    await connection.run(
      `UPDATE trades SET ${columns.map((column) => `${quote(column)} = ?`).join(", ")} WHERE id = ?`,
      [...values, id],
    );
  }
}

async function writeReview(connection: SqlConnection, tradeId: string, review: TradeInput["review"]): Promise<void> {
  if (!review) return;
  const existing = await connection.get<{ id: string }>("SELECT id FROM decision_review WHERE trade_id = ?", [tradeId]);
  const assignments = reviewFields
    .filter((field) => review[field.column] !== undefined)
    .map((field) => [field.column, blank(review[field.column])] as const);
  if (assignments.length === 0) return;
  if (assignments.every(([, value]) => value === null)) {
    if (!existing) return;
    const structured = await connection.get<{ document_json: string | null }>("SELECT document_json FROM decision_review WHERE id = ?", [existing.id]);
    if (structured?.document_json) {
      await connection.run(
        `UPDATE decision_review SET ${assignments.map(([column]) => `${quote(column)} = ?`).join(", ")} WHERE id = ?`,
        [...assignments.map(([, value]) => value), existing.id],
      );
      return;
    }
    await connection.run("DELETE FROM decision_review WHERE id = ?", [existing.id]);
    return;
  }
  if (!existing) {
    await connection.run(
      `INSERT INTO decision_review (id, trade_id, ${assignments.map(([column]) => quote(column)).join(", ")}) VALUES (?, ?, ${assignments.map(() => "?").join(", ")})`,
      [crypto.randomUUID(), tradeId, ...assignments.map(([, value]) => value)],
    );
    return;
  }
  await connection.run(
    `UPDATE decision_review SET ${assignments.map(([column]) => `${quote(column)} = ?`).join(", ")} WHERE id = ?`,
    [...assignments.map(([, value]) => value), existing.id],
  );
}

async function writeScreenshots(connection: SqlConnection, tradeId: string, ids: readonly string[] | undefined): Promise<void> {
  if (!ids) return;
  if (new Set(ids).size !== ids.length) throw new TradeError("A screenshot is listed twice.", "DUhU");
  for (const id of ids) {
    if (!ATTACHMENT_ID.test(id)) throw new TradeError("A screenshot must be a stable attachment id, not a temporary address.", "DUhU");
  }
  await connection.run("DELETE FROM trade_screenshot_link WHERE trade_id = ?", [tradeId]);
  for (const [index, id] of ids.entries()) {
    await connection.run("INSERT INTO trade_screenshot_link (trade_id, attachment_id, position) VALUES (?, ?, ?)", [tradeId, id, index]);
  }
}

async function clearFormulaCache(connection: SqlConnection): Promise<void> {
  await connection.run("DELETE FROM formula_result_cache");
}

async function persist(connection: SqlConnection, id: string, input: TradeInput, mode: "create" | "update", now: string, closing = false, ownsTransaction = true): Promise<void> {
  if (ownsTransaction) await connection.exec("BEGIN IMMEDIATE");
  try {
    if (mode === "update") {
      const current = await readTrade(connection, id);
      if (!current) throw new TradeError("The trade no longer exists.");
      if (!input.expectedFingerprint || input.expectedFingerprint !== current.fingerprint) {
        throw new TradeError("This trade was saved somewhere else. Reload it before saving again.");
      }
      if (current.status === "Closed" && input.status === "Open") throw new TradeError("Reopening is not a source behavior.");
      if (!closing && current.status === "Open" && input.status === "Closed") throw new TradeError("Use Close Trade to close this record.");
    }
    await writeScalars(connection, id, input, mode, now);
    if (input.relations) {
      for (const field of tradeFields) {
        if (field.kind !== "relation" || !field.column || !field.targetTable || field.column === "account" || field.column === "symbol" || field.column === "model") continue;
        const value = input.relations[field.propertyId];
        if (value === undefined) continue;
        const target = value === null ? null : typeof value === "string" ? value : (value[0] ?? null);
        if (target !== null && !(await exists(connection, field.targetTable, target))) throw new TradeError("The related record does not exist.", field.column);
        await connection.run(`UPDATE trades SET ${quote(field.column)} = ? WHERE id = ?`, [target, id]);
      }
      for (const field of tradeFields) {
        if (!field.junction) continue;
        const ids = relationIds(input, field.propertyId);
        if (ids) await replaceJunction(connection, id, field.propertyId, ids);
      }
      for (const field of tradeFields.filter((item) => item.kind === "relation" && item.column)) {
        const value = input.relations[field.propertyId];
        if (value === undefined || Array.isArray(value)) continue;
      }
    }
    await writeReview(connection, id, input.review);
    await writeScreenshots(connection, id, input.screenshotIds);
    await clearFormulaCache(connection);
    if (ownsTransaction) await connection.exec("COMMIT");
  } catch (error) {
    if (ownsTransaction) await connection.exec("ROLLBACK");
    if (error instanceof TradeError) throw error;
    throw new TradeError("The trade could not be saved.");
  }
  if (ownsTransaction) publishJournalChange({ type: mode === "create" ? "record.created" : "record.updated", table: "trades", id });
}

export async function createTrade(connection: SqlConnection, input: TradeInput, now: () => string = () => new Date().toISOString(), ownsTransaction = true): Promise<string> {
  const id = crypto.randomUUID();
  await persist(connection, id, input, "create", now(), false, ownsTransaction);
  return id;
}

export async function updateTrade(connection: SqlConnection, id: string, input: TradeInput, now: () => string = () => new Date().toISOString()): Promise<void> {
  await persist(connection, id, input, "update", now());
}

export async function closeTrade(connection: SqlConnection, id: string, input: TradeInput & { readonly confirmed: boolean }, now: () => string = () => new Date().toISOString()): Promise<void> {
  if (!input.confirmed) throw new TradeError("Closing needs an explicit confirmation.");
  const current = await readTrade(connection, id);
  if (!current) throw new TradeError("The trade no longer exists.");
  if (current.status !== "Open") throw new TradeError("Only an open trade can be closed.");
  if (!input.expectedFingerprint) throw new TradeError("Reload the trade before closing it.");
  await persist(connection, id, { ...input, status: "Closed", expectedFingerprint: input.expectedFingerprint }, "update", now(), true);
}

export async function deleteTrade(connection: SqlConnection, id: string, ownsTransaction = true): Promise<void> {
  const blockers = ["after_action_report", "lesson_learned", "trade_timeline", "decision_review"];
  if (ownsTransaction) await connection.exec("BEGIN IMMEDIATE");
  try {
    const runLink = await connection.get<{ trade_id: string }>("SELECT trade_id FROM backtest_trade_link WHERE trade_id = ?", [id]);
    if (runLink) throw new TradeError("This trade belongs to a backtest observation. Remove the observation with the trade.");
    for (const table of blockers) {
      const column = table === "decision_review" ? "trade_id" : "trade";
      const row = await connection.get<{ id: string }>(`SELECT id FROM ${quote(table)} WHERE ${quote(column)} = ?`, [id]);
      if (row) throw new TradeError(`This trade is still linked from ${table}.`);
    }
    for (const field of tradeFields) {
      if (!field.junction) continue;
      await connection.run(`DELETE FROM ${quote(field.junction.table)} WHERE ${quote(field.junction.tradeSide)} = ?`, [id]);
    }
    await connection.run("DELETE FROM trade_screenshot_link WHERE trade_id = ?", [id]);
    const present = await connection.get<{ id: string }>("SELECT id FROM trades WHERE id = ?", [id]);
    if (!present) throw new TradeError("The trade no longer exists.");
    await connection.run("DELETE FROM trades WHERE id = ?", [id]);
    await clearFormulaCache(connection);
    if (ownsTransaction) await connection.exec("COMMIT");
  } catch (error) {
    if (ownsTransaction) await connection.exec("ROLLBACK");
    if (error instanceof TradeError) throw error;
    throw new TradeError("The trade could not be deleted.");
  }
  if (ownsTransaction) publishJournalChange({ type: "record.deleted", table: "trades", id });
}

async function linkedIds(connection: SqlConnection, tradeId: string, propertyId: string): Promise<string[]> {
  const field = tradeFields.find((item) => item.propertyId === propertyId);
  if (!field?.junction) return [];
  const other = field.junction.tradeSide === "source_id" ? "target_id" : "source_id";
  const rows = await connection.all<{ id: string }>(
    `SELECT ${quote(other)} AS id FROM ${quote(field.junction.table)} WHERE ${quote(field.junction.tradeSide)} = ? ORDER BY position`,
    [tradeId],
  );
  return rows.map((row) => row.id);
}

export async function readTrade(connection: SqlConnection, id: string): Promise<TradeRecord | null> {
  const row = await connection.get<Record<string, SqlValue>>(
    `SELECT trades.*, trading_accounts.type AS account_type, trading_accounts.account AS account_label,
            symbols.name AS symbol_label, models.model AS model_label
     FROM trades
     LEFT JOIN trading_accounts ON trading_accounts.id = trades.account
     LEFT JOIN symbols ON symbols.id = trades.symbol
     LEFT JOIN models ON models.id = trades.model
     WHERE trades.id = ?`,
    [id],
  );
  if (!row) return null;
  const relations: Record<string, readonly string[]> = {};
  for (const field of tradeFields) {
    if (field.kind !== "relation" || !field.column) continue;
    const stored = row[field.column];
    relations[field.propertyId] = stored == null || stored === "" ? [] : [String(stored)];
  }
  for (const field of tradeFields.filter((item) => item.junction)) {
    relations[field.propertyId] = await linkedIds(connection, id, field.propertyId);
  }
  const reviewRow = await connection.get<Record<string, SqlValue>>("SELECT * FROM decision_review WHERE trade_id = ?", [id]);
  const review: Record<string, string | null> = {};
  for (const field of reviewFields) review[field.column] = reviewRow?.[field.column] == null ? null : String(reviewRow[field.column]);
  const shots = await connection.all<{ attachment_id: string }>("SELECT attachment_id FROM trade_screenshot_link WHERE trade_id = ? ORDER BY position", [id]);
  const decimals: Record<string, string | null> = {};
  for (const column of DECIMAL_COLUMNS) decimals[column] = row[column] == null ? null : String(row[column]);
  const entry = decodeEntry(row.entry_exit_date == null ? null : String(row.entry_exit_date));
  const formulas = tradeFormulas({
    grossPnl: decimals.gross_pnl ?? null,
    fees: decimals.fees ?? null,
    actualRr: decimals.actual_rr_achieved_w_1_l_1_be_0 ?? null,
    maxRr: decimals.max_rr_reached ?? null,
    accountId: row.account == null ? null : String(row.account),
    accountType: row.account_type == null ? null : String(row.account_type),
    entry,
  });
  const fingerprint = JSON.stringify({
    title: row.trade,
    status: row.status,
    position: row.position,
    account: row.account,
    symbol: row.symbol,
    model: row.model,
    entry: row.entry_exit_date,
    decimals,
    relations,
    review,
    screenshots: shots.map((shot) => shot.attachment_id),
  });
  return {
    id,
    title: row.trade == null ? "" : String(row.trade),
    status: row.status == null ? null : String(row.status),
    position: row.position == null ? null : String(row.position),
    accountId: row.account == null ? null : String(row.account),
    accountType: row.account_type == null ? null : String(row.account_type),
    accountLabel: row.account_label == null ? null : String(row.account_label),
    symbolId: row.symbol == null ? null : String(row.symbol),
    symbolLabel: row.symbol_label == null ? null : String(row.symbol_label),
    modelId: row.model == null ? null : String(row.model),
    modelLabel: row.model_label == null ? null : String(row.model_label),
    entry,
    decimals,
    relations,
    review,
    screenshotIds: shots.map((shot) => shot.attachment_id),
    formulas,
    classification: executionClass(decimals.actual_rr_achieved_w_1_l_1_be_0 ?? null),
    fingerprint,
    createdTime: row.created_time == null ? null : String(row.created_time),
  };
}

export type TradeListQuery = {
  readonly text?: string;
  readonly status?: "Open" | "Closed";
  readonly accountIds?: readonly string[];
  readonly accountType?: string;
  readonly backtest?: boolean;
  readonly runLinked?: boolean;
  readonly symbolId?: string;
  readonly modelId?: string;
  readonly sessionId?: string;
  readonly runId?: string;
  readonly markerClass?: "win" | "loss" | "break-even" | "unclassified" | "absent";
  readonly limit?: number;
  readonly offset?: number;
};

export async function listTrades(connection: SqlConnection, query: TradeListQuery = {}): Promise<{ id: string; title: string; status: string | null; accountId: string | null }[]> {
  const clauses = ["1 = 1"];
  const params: SqlValue[] = [];
  if (query.status) {
    clauses.push("trades.status = ?");
    params.push(query.status);
  }
  if (query.accountIds && query.accountIds.length > 0) {
    clauses.push(`trades.account IN (${query.accountIds.map(() => "?").join(", ")})`);
    params.push(...query.accountIds);
  }
  if (query.accountType) {
    clauses.push("trading_accounts.type = ?");
    params.push(query.accountType);
  }
  if (query.backtest === true) clauses.push("trading_accounts.type = 'Backtest'");
  if (query.backtest === false) {
    clauses.push("(trading_accounts.type IS NULL OR trading_accounts.type <> 'Backtest')");
    clauses.push("NOT EXISTS (SELECT 1 FROM backtest_trade_link WHERE backtest_trade_link.trade_id = trades.id)");
  }
  if (query.runLinked === true) clauses.push("EXISTS (SELECT 1 FROM backtest_trade_link WHERE backtest_trade_link.trade_id = trades.id)");
  if (query.runLinked === false) clauses.push("NOT EXISTS (SELECT 1 FROM backtest_trade_link WHERE backtest_trade_link.trade_id = trades.id)");
  if (query.symbolId) {
    clauses.push("trades.symbol = ?");
    params.push(query.symbolId);
  }
  if (query.modelId) {
    clauses.push("trades.model = ?");
    params.push(query.modelId);
  }
  if (query.sessionId) {
    clauses.push("trades.session = ?");
    params.push(query.sessionId);
  }
  if (query.runId) {
    clauses.push("EXISTS (SELECT 1 FROM backtest_trade_link WHERE backtest_trade_link.trade_id = trades.id AND backtest_trade_link.run_id = ?)");
    params.push(query.runId);
  }
  if (query.markerClass === "win") clauses.push("trades.actual_rr_achieved_w_1_l_1_be_0 = '1'");
  if (query.markerClass === "loss") clauses.push("trades.actual_rr_achieved_w_1_l_1_be_0 = '-1'");
  if (query.markerClass === "break-even") clauses.push("trades.actual_rr_achieved_w_1_l_1_be_0 = '0'");
  if (query.markerClass === "absent") clauses.push("trades.actual_rr_achieved_w_1_l_1_be_0 IS NULL");
  if (query.markerClass === "unclassified") clauses.push("trades.actual_rr_achieved_w_1_l_1_be_0 IS NOT NULL AND trades.actual_rr_achieved_w_1_l_1_be_0 NOT IN ('1', '-1', '0')");
  if (query.text && query.text.trim()) {
    const needle = `%${query.text.trim().replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
    clauses.push("(trades.trade LIKE ? ESCAPE '\\' OR symbols.name LIKE ? ESCAPE '\\')");
    params.push(needle, needle);
  }
  const limit = Math.min(query.limit ?? 50, 100);
  const offset = query.offset ?? 0;
  params.push(limit, offset);
  return connection.all(
    `SELECT DISTINCT trades.id AS id, trades.trade AS title, trades.status AS status, trades.account AS accountId
     FROM trades
     LEFT JOIN trading_accounts ON trading_accounts.id = trades.account
     LEFT JOIN symbols ON symbols.id = trades.symbol
     WHERE ${clauses.join(" AND ")}
     ORDER BY trades.created_time, trades.id
     LIMIT ? OFFSET ?`,
    params,
  );
}

export type TradingSummary = {
  readonly closed: number;
  readonly open: number;
  readonly wins: number;
  readonly losses: number;
  readonly breakEven: number;
  readonly unclassified: number;
  readonly absent: number;
  readonly consolidatedWinRate: ReturnType<typeof consolidatedWinRate>;
  readonly monetaryAggregate: null;
  readonly monetaryReason: string;
  readonly formulaCompatibility: "partial";
};

export async function tradingSummary(connection: SqlConnection, filter: { accountIds?: readonly string[]; accountType?: string } = {}): Promise<TradingSummary> {
  const clauses = ["NOT EXISTS (SELECT 1 FROM backtest_trade_link WHERE backtest_trade_link.trade_id = trades.id)"];
  if (!filter.accountType) clauses.push("(trading_accounts.type IS NULL OR trading_accounts.type <> 'Backtest')");
  const params: SqlValue[] = [];
  if (filter.accountIds && filter.accountIds.length > 0) {
    clauses.push(`trades.account IN (${filter.accountIds.map(() => "?").join(", ")})`);
    params.push(...filter.accountIds);
  }
  if (filter.accountType) {
    clauses.push("trading_accounts.type = ?");
    params.push(filter.accountType);
  }
  const rows = await connection.all<{ id: string; status: string | null; marker: string | null; account: string | null; type: string | null }>(
    `SELECT DISTINCT trades.id AS id, trades.status AS status, trades.actual_rr_achieved_w_1_l_1_be_0 AS marker,
            trades.account AS account, trading_accounts.type AS type
     FROM trades
     LEFT JOIN trading_accounts ON trading_accounts.id = trades.account
     WHERE ${clauses.join(" AND ")}`,
    params,
  );
  const closedRows = rows.filter((row) => row.status === "Closed");
  const marked = closedRows.map((row) => ({ row, marker: classifyMarker(row.marker) }));
  const samples: ClosedTrade[] = marked
    .filter((item) => item.marker !== "absent")
    .map((item) => ({
      id: item.row.id,
      accountId: item.row.account ?? "",
      accountType: item.row.type,
      closed: true,
      classification: item.marker as Exclude<ReturnType<typeof classifyMarker>, "absent">,
      currency: null,
      grossPnl: null,
      fees: null,
      netPnl: null,
    }));
  return {
    closed: closedRows.length,
    open: rows.filter((row) => row.status === "Open").length,
    wins: samples.filter((row) => row.classification === "Win").length,
    losses: samples.filter((row) => row.classification === "Loss").length,
    breakEven: samples.filter((row) => row.classification === "Break-even").length,
    unclassified: samples.filter((row) => row.classification === "Unclassified").length,
    absent: marked.filter((item) => item.marker === "absent").length,
    consolidatedWinRate: consolidatedWinRate(samples),
    monetaryAggregate: null,
    monetaryReason: "No verified trading-account currency exists, so amounts are not added together.",
    formulaCompatibility: "partial",
  };
}

export async function listRelationChoices(connection: SqlConnection, propertyId: string): Promise<{ id: string; label: string | null }[]> {
  const field = tradeFields.find((item) => item.propertyId === propertyId);
  if (!field?.targetTable || !field.labelColumn) return [];
  return connection.all<{ id: string; label: string | null }>(
    `SELECT id, ${quote(field.labelColumn)} AS label FROM ${quote(field.targetTable)} ORDER BY label COLLATE NOCASE, id`,
  );
}

export function createSubmitGate() {
  let busy = false;
  return async function run<T>(work: () => Promise<T>): Promise<{ accepted: true; value: T } | { accepted: false }> {
    if (busy) return { accepted: false };
    busy = true;
    try {
      return { accepted: true, value: await work() };
    } finally {
      busy = false;
    }
  };
}

export const tradeCollectionId = TRADE_COLLECTION_ID;
