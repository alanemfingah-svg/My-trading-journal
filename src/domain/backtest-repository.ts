import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex } from "@noble/hashes/utils.js";
import { Decimal } from "decimal.js";

import { canonicalize } from "../calculations/decimal";
import type { SqlConnection, SqlValue } from "../database/types";
import { publishJournalChange } from "./analytics-contract";
import {
  calculatedGross,
  averageSigned,
  classCounts,
  expectancy,
  extremeTrade,
  groupCount,
  monetaryDrawdown,
  netSum,
  periodsOverlap,
  profitFactor,
  strictDecimal,
  takeRate,
  winRate,
  type Availability,
  type BacktestSample,
  type CalculatedPriceInput,
} from "./backtest-metrics";
import { createTrade, deleteTrade, TradeError, type TradeInput } from "./trade-repository";

export class BacktestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BacktestError";
  }
}

export const phases = ["exploratory", "in-sample", "out-of-sample", "validation"] as const;
export const runStatuses = ["Draft", "Running", "Paused", "Completed", "Abandoned"] as const;
export type BacktestPhase = (typeof phases)[number];
export type RunStatus = (typeof runStatuses)[number];

export type StudyInput = {
  readonly title: string;
  readonly objective?: string | null;
  readonly hypothesis?: string | null;
  readonly modelId?: string | null;
  readonly symbolId?: string | null;
  readonly timeframeId?: string | null;
  readonly rulesText?: string | null;
  readonly eligibilityText?: string | null;
  readonly exclusionText?: string | null;
  readonly executionText?: string | null;
  readonly periodStart?: string | null;
  readonly periodEnd?: string | null;
  readonly timeZone: string;
  readonly phase: BacktestPhase;
  readonly reportingCurrency?: string | null;
  readonly initialCapital?: string | null;
  readonly sampleTarget?: string | null;
  readonly successCriteria?: string | null;
  readonly expectedFingerprint?: string;
};

export type StudyRecord = StudyInput & {
  readonly id: string;
  readonly archived: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly fingerprint: string;
  readonly runCount: number;
};

export type RunRecord = {
  readonly id: string;
  readonly studyId: string;
  readonly parentRunId: string | null;
  readonly status: RunStatus;
  readonly snapshotJson: string;
  readonly snapshotSha256: string;
  readonly periodStart: string | null;
  readonly periodEnd: string | null;
  readonly timeZone: string;
  readonly phase: BacktestPhase;
  readonly startedAt: string | null;
  readonly endedAt: string | null;
  readonly fingerprint: string;
};

export type ObservationInput = {
  readonly observedAt: string;
  readonly timeZone: string;
  readonly symbolId?: string | null;
  readonly timeframeId?: string | null;
  readonly sessionId?: string | null;
  readonly rulesNote?: string | null;
  readonly comment?: string | null;
  readonly decision: "taken" | "skipped";
  readonly skipReason?: string | null;
  readonly trade?: TradeInput;
  readonly prices?: CalculatedPriceInput & { readonly mode: "manual" | "calculated"; readonly applyCalculatedGross?: boolean };
};

function text(value: string | null | undefined): string | null {
  if (value === undefined || value === null) return null;
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}

function fingerprintOf(value: unknown): string {
  return bytesToHex(sha256(new TextEncoder().encode(JSON.stringify(value))));
}

function assertZone(zone: string): string {
  const trimmed = zone.trim();
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: trimmed }).format(new Date());
  } catch {
    throw new BacktestError("The time zone must be a real IANA name.");
  }
  return trimmed;
}

function assertDate(value: string | null | undefined, label: string): string | null {
  const trimmed = text(value);
  if (trimmed === null) return null;
  const date = trimmed.slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) throw new BacktestError(`${label} is not a calendar date.`);
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (probe.getUTCFullYear() !== year || probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day) {
    throw new BacktestError(`${label} is not a real calendar date.`);
  }
  if (trimmed.length > 10) {
    const clock = /^T(\d{2}):(\d{2})/.exec(trimmed.slice(10));
    if (!clock) throw new BacktestError(`${label} has no usable time.`);
    const hour = Number(clock[1]);
    const minute = Number(clock[2]);
    if (hour > 23 || minute > 59) throw new BacktestError(`${label} has an impossible time.`);
  }
  return trimmed;
}

function assertPhase(phase: string): BacktestPhase {
  if (!phases.includes(phase as BacktestPhase)) throw new BacktestError("The test phase is not recognised.");
  return phase as BacktestPhase;
}

function capital(value: string | null | undefined): string | null {
  const trimmed = strictDecimal(value);
  if (trimmed === null) {
    if (text(value) !== null) throw new BacktestError("Initial capital must be a plain decimal.");
    return null;
  }
  return canonicalize(new Decimal(trimmed));
}

function snapshotOf(input: StudyInput): string {
  const value: Record<string, string | null> = {
    eligibilityText: text(input.eligibilityText),
    exclusionText: text(input.exclusionText),
    executionText: text(input.executionText),
    hypothesis: text(input.hypothesis),
    initialCapital: input.initialCapital ?? null,
    modelId: input.modelId ?? null,
    objective: text(input.objective),
    periodEnd: input.periodEnd ?? null,
    periodStart: input.periodStart ?? null,
    phase: input.phase,
    reportingCurrency: text(input.reportingCurrency),
    rulesText: text(input.rulesText),
    sampleTarget: text(input.sampleTarget),
    successCriteria: text(input.successCriteria),
    symbolId: input.symbolId ?? null,
    timeframeId: input.timeframeId ?? null,
    timeZone: input.timeZone,
    title: text(input.title),
  };
  const ordered: Record<string, string | null> = {};
  for (const key of Object.keys(value).sort()) ordered[key] = value[key] ?? null;
  return JSON.stringify(ordered);
}

async function reference(connection: SqlConnection, table: string, id: string | null | undefined): Promise<void> {
  if (!id) return;
  const row = await connection.get<{ id: string }>(`SELECT id FROM ${table} WHERE id = ?`, [id]);
  if (!row) throw new BacktestError(`The selected ${table.replaceAll("_", " ")} record does not exist.`);
}

function studyFingerprint(input: StudyInput, archived: boolean): string {
  return fingerprintOf({ ...input, archived });
}

export async function createStudy(connection: SqlConnection, input: StudyInput, now: () => string = () => new Date().toISOString()): Promise<string> {
  const title = text(input.title);
  if (!title) throw new BacktestError("A study needs a title.");
  const zone = assertZone(input.timeZone);
  const phase = assertPhase(input.phase);
  const periodStart = assertDate(input.periodStart, "The period start");
  const periodEnd = assertDate(input.periodEnd, "The period end");
  if (periodStart && periodEnd && periodStart > periodEnd) throw new BacktestError("The period ends before it starts.");
  if ((phase === "in-sample" || phase === "out-of-sample") && (!periodStart || !periodEnd)) {
    throw new BacktestError("An in-sample or out-of-sample study needs a start and an end.");
  }
  await reference(connection, "models", input.modelId);
  await reference(connection, "symbols", input.symbolId);
  await reference(connection, "time_frames", input.timeframeId);
  const stamp = now();
  const id = crypto.randomUUID();
  const stored: StudyInput = { ...input, title, timeZone: zone, phase, periodStart, periodEnd, initialCapital: capital(input.initialCapital) };
  const fingerprint = studyFingerprint(stored, false);
  await connection.run(
    `INSERT INTO backtest_study (
      id, title, objective, hypothesis, model_id, symbol_id, timeframe_id, rules_text, eligibility_text, exclusion_text,
      execution_text, period_start, period_end, time_zone, phase, reporting_currency, initial_capital, sample_target,
      success_criteria, archived, created_at, updated_at, fingerprint
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)`,
    [
      id, title, text(input.objective), text(input.hypothesis), input.modelId ?? null, input.symbolId ?? null, input.timeframeId ?? null,
      text(input.rulesText), text(input.eligibilityText), text(input.exclusionText), text(input.executionText),
      periodStart, periodEnd, zone, phase, text(input.reportingCurrency), stored.initialCapital ?? null, text(input.sampleTarget),
      text(input.successCriteria), stamp, stamp, fingerprint,
    ],
  );
  return id;
}

export async function updateStudy(connection: SqlConnection, id: string, input: StudyInput, now: () => string = () => new Date().toISOString()): Promise<void> {
  const current = await readStudy(connection, id);
  if (!current) throw new BacktestError("The study no longer exists.");
  if (!input.expectedFingerprint || input.expectedFingerprint !== current.fingerprint) {
    throw new BacktestError("This study was saved somewhere else. Reload it before saving again.");
  }
  const title = text(input.title);
  if (!title) throw new BacktestError("A study needs a title.");
  const zone = assertZone(input.timeZone);
  const phase = assertPhase(input.phase);
  const periodStart = assertDate(input.periodStart, "The period start");
  const periodEnd = assertDate(input.periodEnd, "The period end");
  if (periodStart && periodEnd && periodStart > periodEnd) throw new BacktestError("The period ends before it starts.");
  if ((phase === "in-sample" || phase === "out-of-sample") && (!periodStart || !periodEnd)) {
    throw new BacktestError("An in-sample or out-of-sample study needs a start and an end.");
  }
  const stored: StudyInput = { ...input, title, timeZone: zone, phase, periodStart, periodEnd, initialCapital: capital(input.initialCapital) };
  const fingerprint = studyFingerprint(stored, current.archived);
  await connection.exec("BEGIN IMMEDIATE");
  try {
  const winner = await connection.get<{ id: string }>("SELECT id FROM backtest_study WHERE id = ? AND fingerprint = ?", [id, input.expectedFingerprint]);
  if (!winner) {
    throw new BacktestError("This study was saved somewhere else. Reload it before saving again.");
  }
  await connection.run(
    `UPDATE backtest_study SET title = ?, objective = ?, hypothesis = ?, model_id = ?, symbol_id = ?, timeframe_id = ?,
      rules_text = ?, eligibility_text = ?, exclusion_text = ?, execution_text = ?, period_start = ?, period_end = ?,
      time_zone = ?, phase = ?, reporting_currency = ?, initial_capital = ?, sample_target = ?, success_criteria = ?,
      updated_at = ?, fingerprint = ? WHERE id = ? AND fingerprint = ?`,
    [
      title, text(input.objective), text(input.hypothesis), input.modelId ?? null, input.symbolId ?? null, input.timeframeId ?? null,
      text(input.rulesText), text(input.eligibilityText), text(input.exclusionText), text(input.executionText),
      periodStart, periodEnd, zone, phase, text(input.reportingCurrency), stored.initialCapital ?? null, text(input.sampleTarget),
      text(input.successCriteria), now(), fingerprint, id, input.expectedFingerprint ?? "",
    ],
  );
    await connection.exec("COMMIT");
  } catch (error) {
    await connection.exec("ROLLBACK");
    if (error instanceof BacktestError) throw error;
    throw new BacktestError("The study could not be saved.");
  }
}

export async function archiveStudy(connection: SqlConnection, id: string, expectedFingerprint: string, now: () => string = () => new Date().toISOString()): Promise<void> {
  const current = await readStudy(connection, id);
  if (!current) throw new BacktestError("The study no longer exists.");
  if (!expectedFingerprint || expectedFingerprint !== current.fingerprint) throw new BacktestError("Reload the study before archiving it.");
  const fingerprint = studyFingerprint(current, true);
  await connection.exec("BEGIN IMMEDIATE");
  try {
    const winner = await connection.get<{ id: string }>("SELECT id FROM backtest_study WHERE id = ? AND fingerprint = ?", [id, expectedFingerprint]);
    if (!winner) throw new BacktestError("Reload the study before archiving it.");
    await connection.run("UPDATE backtest_study SET archived = 1, updated_at = ?, fingerprint = ? WHERE id = ? AND fingerprint = ?", [now(), fingerprint, id, expectedFingerprint]);
    await connection.exec("COMMIT");
  } catch (error) {
    await connection.exec("ROLLBACK");
    if (error instanceof BacktestError) throw error;
    throw new BacktestError("The study could not be archived.");
  }
}

export async function readStudy(connection: SqlConnection, id: string): Promise<StudyRecord | null> {
  const row = await connection.get<Record<string, SqlValue>>(
    `SELECT backtest_study.*, (SELECT COUNT(*) FROM backtest_run WHERE study_id = backtest_study.id) AS run_count
     FROM backtest_study WHERE id = ?`,
    [id],
  );
  if (!row) return null;
  return {
    id: String(row.id),
    title: String(row.title),
    objective: row.objective === null ? null : String(row.objective),
    hypothesis: row.hypothesis === null ? null : String(row.hypothesis),
    modelId: row.model_id === null ? null : String(row.model_id),
    symbolId: row.symbol_id === null ? null : String(row.symbol_id),
    timeframeId: row.timeframe_id === null ? null : String(row.timeframe_id),
    rulesText: row.rules_text === null ? null : String(row.rules_text),
    eligibilityText: row.eligibility_text === null ? null : String(row.eligibility_text),
    exclusionText: row.exclusion_text === null ? null : String(row.exclusion_text),
    executionText: row.execution_text === null ? null : String(row.execution_text),
    periodStart: row.period_start === null ? null : String(row.period_start),
    periodEnd: row.period_end === null ? null : String(row.period_end),
    timeZone: String(row.time_zone),
    phase: String(row.phase) as BacktestPhase,
    reportingCurrency: row.reporting_currency === null ? null : String(row.reporting_currency),
    initialCapital: row.initial_capital === null ? null : String(row.initial_capital),
    sampleTarget: row.sample_target === null ? null : String(row.sample_target),
    successCriteria: row.success_criteria === null ? null : String(row.success_criteria),
    archived: row.archived === 1,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    fingerprint: String(row.fingerprint),
    runCount: Number(row.run_count),
  };
}

export async function listStudies(connection: SqlConnection, archived = false): Promise<StudyRecord[]> {
  const rows = await connection.all<{ id: string }>("SELECT id FROM backtest_study WHERE archived = ? ORDER BY updated_at DESC, id", [archived ? 1 : 0]);
  const studies: StudyRecord[] = [];
  for (const row of rows) {
    const study = await readStudy(connection, row.id);
    if (study) studies.push(study);
  }
  return studies;
}

async function assertNoOverlap(connection: SqlConnection, studyId: string, phase: BacktestPhase, start: string | null | undefined, end: string | null | undefined): Promise<void> {
  if (phase !== "in-sample" && phase !== "out-of-sample") return;
  const opposite = phase === "in-sample" ? "out-of-sample" : "in-sample";
  const rows = await connection.all<{ period_start: string | null; period_end: string | null }>(
    "SELECT period_start, period_end FROM backtest_run WHERE study_id = ? AND phase = ?",
    [studyId, opposite],
  );
  if (rows.some((row) => periodsOverlap(start ?? null, end ?? null, row.period_start, row.period_end))) {
    throw new BacktestError("This period overlaps the other sample of the same study.");
  }
}

export async function startRun(connection: SqlConnection, studyId: string, parentRunId: string | null = null, now: () => string = () => new Date().toISOString()): Promise<string> {
  const study = await readStudy(connection, studyId);
  if (!study || study.archived) throw new BacktestError("Choose an active study before starting a run.");
  if (parentRunId) {
    const parent = await readRun(connection, parentRunId);
    if (!parent || parent.studyId !== studyId) throw new BacktestError("The previous run does not belong to this study.");
  }
  if ((study.phase === "in-sample" || study.phase === "out-of-sample") && (!study.periodStart || !study.periodEnd)) {
    throw new BacktestError("An in-sample or out-of-sample run needs a start and an end.");
  }
  await assertNoOverlap(connection, studyId, study.phase, study.periodStart, study.periodEnd);
  const snapshot = snapshotOf(study);
  const stamp = now();
  const id = crypto.randomUUID();
  const fingerprint = fingerprintOf({ id, status: "Running", snapshot });
  await connection.run(
    `INSERT INTO backtest_run (
      id, study_id, parent_run_id, status, snapshot_json, snapshot_sha256, period_start, period_end, time_zone, phase,
      started_at, ended_at, created_at, updated_at, fingerprint
    ) VALUES (?, ?, ?, 'Running', ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?)`,
    [id, studyId, parentRunId, snapshot, fingerprintOf(snapshot), study.periodStart ?? null, study.periodEnd ?? null, study.timeZone, study.phase, stamp, stamp, stamp, fingerprint],
  );
  return id;
}

export async function listRuns(connection: SqlConnection, studyId: string): Promise<RunRecord[]> {
  const rows = await connection.all<{ id: string }>("SELECT id FROM backtest_run WHERE study_id = ? ORDER BY created_at, id", [studyId]);
  const runs: RunRecord[] = [];
  for (const row of rows) {
    const run = await readRun(connection, row.id);
    if (run) runs.push(run);
  }
  return runs;
}

export async function readRun(connection: SqlConnection, id: string): Promise<RunRecord | null> {
  const row = await connection.get<Record<string, SqlValue>>("SELECT * FROM backtest_run WHERE id = ?", [id]);
  if (!row) return null;
  return {
    id: String(row.id),
    studyId: String(row.study_id),
    parentRunId: row.parent_run_id === null ? null : String(row.parent_run_id),
    status: String(row.status) as RunStatus,
    snapshotJson: String(row.snapshot_json),
    snapshotSha256: String(row.snapshot_sha256),
    periodStart: row.period_start === null ? null : String(row.period_start),
    periodEnd: row.period_end === null ? null : String(row.period_end),
    timeZone: String(row.time_zone),
    phase: String(row.phase) as BacktestPhase,
    startedAt: row.started_at === null ? null : String(row.started_at),
    endedAt: row.ended_at === null ? null : String(row.ended_at),
    fingerprint: String(row.fingerprint),
  };
}

async function setStatus(connection: SqlConnection, id: string, from: readonly RunStatus[], to: RunStatus, ended: boolean, now: string): Promise<void> {
  const run = await readRun(connection, id);
  if (!run || !from.includes(run.status)) throw new BacktestError(`A ${run?.status ?? "missing"} run cannot move to ${to}.`);
  const fingerprint = fingerprintOf({ id, status: to, snapshot: run.snapshotJson });
  await connection.run("UPDATE backtest_run SET status = ?, ended_at = ?, updated_at = ?, fingerprint = ? WHERE id = ?", [
    to,
    ended ? now : null,
    now,
    fingerprint,
    id,
  ]);
}

export async function pauseRun(connection: SqlConnection, id: string, now: () => string = () => new Date().toISOString()): Promise<void> {
  await setStatus(connection, id, ["Running"], "Paused", false, now());
}

export async function resumeRun(connection: SqlConnection, id: string, now: () => string = () => new Date().toISOString()): Promise<void> {
  await setStatus(connection, id, ["Paused"], "Running", false, now());
}

export async function completeRun(connection: SqlConnection, id: string, now: () => string = () => new Date().toISOString()): Promise<void> {
  await setStatus(connection, id, ["Running", "Paused"], "Completed", true, now());
}

export async function abandonRun(connection: SqlConnection, id: string, now: () => string = () => new Date().toISOString()): Promise<void> {
  await setStatus(connection, id, ["Running", "Paused"], "Abandoned", true, now());
}

export async function deleteEmptyRun(connection: SqlConnection, id: string, confirmed: boolean): Promise<void> {
  if (!confirmed) throw new BacktestError("Deleting an empty run needs an explicit confirmation.");
  await connection.exec("BEGIN IMMEDIATE");
  try {
    const locked = await readRun(connection, id);
    if (!locked || locked.status === "Completed" || locked.status === "Abandoned") throw new BacktestError("A finished run is kept.");
    const observations = await connection.get<{ count: number }>("SELECT COUNT(*) AS count FROM backtest_observation WHERE run_id = ?", [id]);
    const trades = await connection.get<{ count: number }>("SELECT COUNT(*) AS count FROM backtest_trade_link WHERE run_id = ?", [id]);
    if ((observations?.count ?? 0) > 0 || (trades?.count ?? 0) > 0) throw new BacktestError("A run with observations or trades is archived, not deleted.");
    const children = await connection.get<{ id: string }>("SELECT id FROM backtest_run WHERE parent_run_id = ?", [id]);
    if (children) throw new BacktestError("A run that another run continues cannot be deleted.");
    await connection.run("DELETE FROM backtest_run WHERE id = ? AND status NOT IN ('Completed', 'Abandoned')", [id]);
    await connection.exec("COMMIT");
  } catch (error) {
    await connection.exec("ROLLBACK");
    if (error instanceof BacktestError) throw error;
    throw new BacktestError("The run could not be deleted.");
  }
}

function netOf(gross: string | null, fees: string | null): string | null {
  const left = strictDecimal(gross);
  const right = strictDecimal(fees);
  if (left === null || right === null) return null;
  return canonicalize(new Decimal(left).minus(new Decimal(right)));
}

export async function recordObservation(connection: SqlConnection, runId: string, input: ObservationInput, now: () => string = () => new Date().toISOString()): Promise<{ observationId: string; tradeId: string | null }> {
  const run = await readRun(connection, runId);
  if (!run || (run.status !== "Running" && run.status !== "Paused")) throw new BacktestError("Observations belong to a running or paused run.");
  const observedAt = assertDate(input.observedAt, "The observation time");
  if (!observedAt) throw new BacktestError("An observation needs the time it was seen.");
  const zone = assertZone(input.timeZone);
  if (input.decision === "skipped" && input.trade) throw new BacktestError("A skipped opportunity does not create a trade.");
  if (input.decision === "taken" && !input.trade) throw new BacktestError("A taken opportunity needs its simulated trade.");
  await reference(connection, "symbols", input.symbolId);
  await reference(connection, "time_frames", input.timeframeId);
  await reference(connection, "market_sessions", input.sessionId);
  const observationId = crypto.randomUUID();
  const stamp = now();
  await connection.exec("BEGIN IMMEDIATE");
  try {
    const locked = await readRun(connection, runId);
    if (!locked || (locked.status !== "Running" && locked.status !== "Paused")) throw new BacktestError("Observations belong to a running or paused run.");
    await connection.run(
      `INSERT INTO backtest_observation (
        id, run_id, observed_at, time_zone, symbol_id, timeframe_id, session_id, rules_note, comment, decision, skip_reason, sort_key, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        observationId, runId, observedAt, zone, input.symbolId ?? null, input.timeframeId ?? null, input.sessionId ?? null,
        text(input.rulesNote), text(input.comment), input.decision, text(input.skipReason), `${observedAt}|${observationId}`, stamp,
      ],
    );
    let tradeId: string | null = null;
    if (input.decision === "taken" && input.trade) {
      if (input.trade.accountId) {
        const account = await connection.get<{ type: string }>("SELECT type FROM trading_accounts WHERE id = ?", [input.trade.accountId]);
        if (!account) throw new BacktestError("The selected account does not exist.");
        if (account.type !== "Backtest") throw new BacktestError("A simulated trade cannot use a live, evaluation, or challenge account.");
      }
      const prices = input.prices;
      const tradeInput = { ...input.trade };
      if (prices?.mode === "calculated" && prices.applyCalculatedGross) {
        const gross = calculatedGross(prices);
        if (gross.status !== "available") throw new BacktestError("The calculated result is incomplete.");
        tradeInput.decimals = { ...tradeInput.decimals, gross_pnl: gross.value };
      }
      tradeId = await createTrade(connection, tradeInput, now, false);
      await connection.run("INSERT INTO backtest_trade_link (trade_id, run_id, observation_id) VALUES (?, ?, ?)", [tradeId, runId, observationId]);
      if (prices) {
        await connection.run(
          `INSERT INTO backtest_trade_inputs (trade_id, mode, entry_price, exit_price, quantity, quantity_unit, contract_multiplier, result_currency)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [tradeId, prices.mode, text(prices.entryPrice), text(prices.exitPrice), text(prices.quantity), null, text(prices.contractMultiplier), text(prices.resultCurrency)],
        );
      }
    }
    await connection.exec("COMMIT");
    if (tradeId) publishJournalChange({ type: "record.created", table: "trades", id: tradeId });
    return { observationId, tradeId };
  } catch (error) {
    await connection.exec("ROLLBACK");
    if (error instanceof BacktestError || error instanceof TradeError) throw error;
    throw new BacktestError("The observation could not be saved.");
  }
}

export async function listObservations(connection: SqlConnection, runId: string, offset = 0, limit = 50): Promise<{ id: string; observedAt: string; decision: string; tradeId: string | null }[]> {
  return connection.all(
    `SELECT backtest_observation.id AS id, observed_at AS observedAt, decision, backtest_trade_link.trade_id AS tradeId
     FROM backtest_observation
     LEFT JOIN backtest_trade_link ON backtest_trade_link.observation_id = backtest_observation.id
     WHERE backtest_observation.run_id = ? ORDER BY sort_key LIMIT ? OFFSET ?`,
    [runId, limit, offset],
  );
}

export async function removeObservation(connection: SqlConnection, observationId: string, confirmed: boolean): Promise<void> {
  if (!confirmed) throw new BacktestError("Removing an observation needs an explicit confirmation.");
  const row = await connection.get<{ decision: string; trade_id: string | null; status: string }>(
    `SELECT decision, backtest_trade_link.trade_id AS trade_id, backtest_run.status AS status
     FROM backtest_observation
     JOIN backtest_run ON backtest_run.id = backtest_observation.run_id
     LEFT JOIN backtest_trade_link ON backtest_trade_link.observation_id = backtest_observation.id
     WHERE backtest_observation.id = ?`,
    [observationId],
  );
  if (!row) throw new BacktestError("The observation no longer exists.");
  await connection.exec("BEGIN IMMEDIATE");
  try {
    const locked = await connection.get<{ status: string }>(
      `SELECT backtest_run.status AS status FROM backtest_observation
       JOIN backtest_run ON backtest_run.id = backtest_observation.run_id
       WHERE backtest_observation.id = ?`,
      [observationId],
    );
    if (locked?.status === "Completed" || locked?.status === "Abandoned") throw new BacktestError("A finished run keeps its observations.");
    if (row.trade_id) {
      await connection.run("DELETE FROM backtest_trade_inputs WHERE trade_id = ?", [row.trade_id]);
      await connection.run("DELETE FROM backtest_trade_link WHERE trade_id = ?", [row.trade_id]);
      await deleteTrade(connection, row.trade_id, false);
    }
    await connection.run("DELETE FROM backtest_observation WHERE id = ?", [observationId]);
    await connection.exec("COMMIT");
  } catch (error) {
    await connection.exec("ROLLBACK");
    if (error instanceof BacktestError || error instanceof TradeError) throw error;
    throw new BacktestError("The observation could not be removed.");
  }
}

export async function loadRunSamples(connection: SqlConnection, runId: string): Promise<{ samples: BacktestSample[]; taken: number; skipped: number; currency: string | null; capital: string | null }> {
  const run = await readRun(connection, runId);
  if (!run) throw new BacktestError("The run no longer exists.");
  const snapshot = JSON.parse(run.snapshotJson) as { reportingCurrency?: string | null; initialCapital?: string | null };
  const counts = await connection.get<{ taken: number; skipped: number }>(
    `SELECT SUM(CASE WHEN decision = 'taken' THEN 1 ELSE 0 END) AS taken,
            SUM(CASE WHEN decision = 'skipped' THEN 1 ELSE 0 END) AS skipped
     FROM backtest_observation WHERE run_id = ?`,
    [runId],
  );
  const rows = await connection.all<Record<string, SqlValue>>(
    `SELECT trades.id AS id, trades.status AS status, trades.actual_rr_achieved_w_1_l_1_be_0 AS marker,
            trades.gross_pnl AS gross, trades.fees AS fees, trades.symbol AS symbol, trades.entry_timeframe AS timeframe,
            trades.session AS session, trades.model AS model, backtest_trade_inputs.result_currency AS currency, trades.entry_exit_date AS entry
     FROM backtest_trade_link
     JOIN trades ON trades.id = backtest_trade_link.trade_id
     LEFT JOIN backtest_trade_inputs ON backtest_trade_inputs.trade_id = trades.id
     WHERE backtest_trade_link.run_id = ?`,
    [runId],
  );
  const samples: BacktestSample[] = [];
  for (const row of rows) {
    const gross = row.gross === null ? null : String(row.gross);
    const fees = row.fees === null ? null : String(row.fees);
    let exitAt: string | null = null;
    if (typeof row.entry === "string") {
      try {
        const parsed = JSON.parse(row.entry) as { end?: string | null };
        exitAt = parsed.end ?? null;
      } catch {
        exitAt = null;
      }
    }
    samples.push({
      id: String(row.id),
      closed: row.status === "Closed",
      actualRr: row.marker === null ? null : String(row.marker),
      grossPnl: gross,
      fees,
      netPnl: netOf(gross, fees),
      currency: row.currency === null || String(row.currency).trim() === "" ? null : String(row.currency),
      exitAt,
      symbolId: row.symbol === null ? null : String(row.symbol),
      timeframeId: row.timeframe === null ? null : String(row.timeframe),
      sessionId: row.session === null ? null : String(row.session),
      modelId: row.model === null ? null : String(row.model),
    });
  }
  return {
    samples,
    taken: Number(counts?.taken ?? 0),
    skipped: Number(counts?.skipped ?? 0),
    currency: snapshot.reportingCurrency ?? null,
    capital: snapshot.initialCapital ?? null,
  };
}

export async function runReport(connection: SqlConnection, runId: string) {
  const loaded = await loadRunSamples(connection, runId);
  const run = await readRun(connection, runId);
  const drawdown = monetaryDrawdown(loaded.samples, loaded.capital, loaded.currency);
  return {
    run,
    observations: loaded.taken + loaded.skipped,
    taken: loaded.taken,
    skipped: loaded.skipped,
    takeRate: takeRate(loaded.taken, loaded.skipped),
    classes: classCounts(loaded.samples),
    winRate: winRate(loaded.samples),
    net: netSum(loaded.samples),
    profitFactor: profitFactor(loaded.samples),
    expectancy: expectancy(loaded.samples),
    averageGain: averageSigned(loaded.samples, "gain"),
    averageLoss: averageSigned(loaded.samples, "loss"),
    averageFees: averageSigned(loaded.samples, "fee"),
    bestTrade: extremeTrade(loaded.samples, "best"),
    worstTrade: extremeTrade(loaded.samples, "worst"),
    drawdown,
    bySymbol: groupCount(loaded.samples, "symbolId"),
    byTimeframe: groupCount(loaded.samples, "timeframeId"),
    bySession: groupCount(loaded.samples, "sessionId"),
    byModel: groupCount(loaded.samples, "modelId"),
    openTrades: loaded.samples.filter((sample) => !sample.closed).length,
    tradeTimeline: loaded.samples
      .filter((sample) => sample.closed && sample.exitAt)
      .slice()
      .sort((left, right) => (left.exitAt ?? "").localeCompare(right.exitAt ?? "") || left.id.localeCompare(right.id))
      .map((sample) => ({ id: sample.id, exitAt: sample.exitAt, netPnl: sample.netPnl, currency: sample.currency })),
    observationTimeline: await connection.all<{ id: string; observedAt: string; decision: string }>(
      "SELECT id, observed_at AS observedAt, decision FROM backtest_observation WHERE run_id = ? ORDER BY sort_key",
      [runId],
    ),
    comparableNote: "Runs differ when their snapshot, instrument, timeframe, currency, period, or phase differ.",
  };
}

export function comparisonDifferences(left: RunRecord, right: RunRecord): string[] {
  const differences: string[] = [];
  if (left.snapshotSha256 !== right.snapshotSha256) differences.push("strategy snapshot");
  if (left.phase !== right.phase) differences.push("test phase");
  if (left.periodStart !== right.periodStart || left.periodEnd !== right.periodEnd) differences.push("historical period");
  if (left.timeZone !== right.timeZone) differences.push("time zone");
  return differences;
}

export type { Availability };
