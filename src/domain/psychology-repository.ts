import type { SqlConnection } from "../database/types";
import { publishJournalChange } from "./analytics-contract";
import { recordChange } from "./change-log";
import { normalizeDecisionDocument, reviewHasContent, type DecisionDocument } from "./psychology";

export async function saveDecisionReview(connection: SqlConnection, tradeId: string, document: DecisionDocument, lesson: string): Promise<void> {
  const existing = await connection.get<{ id: string }>("SELECT id FROM decision_review WHERE trade_id = ?", [tradeId]);
  const filled = reviewHasContent(document, lesson);
  if (!filled && !existing) return;
  const id = existing?.id ?? crypto.randomUUID();
  const now = new Date().toISOString();
  const json = JSON.stringify(document);
  await connection.exec("BEGIN IMMEDIATE");
  try {
    if (!filled && existing) {
      await connection.run("DELETE FROM decision_review WHERE id = ?", [existing.id]);
      await recordChange(connection, { entity: "decision_review", entityId: existing.id, operation: "delete", payload: { tradeId }, tombstone: true });
    } else if (existing) {
      await connection.run("UPDATE decision_review SET document_json = ?, lesson_learned = ?, updated_at = ? WHERE id = ?", [json, lesson, now, id]);
      await recordChange(connection, { entity: "decision_review", entityId: id, operation: "update", payload: { tradeId, lesson } });
    } else {
      await connection.run("INSERT INTO decision_review (id, trade_id, document_json, lesson_learned, updated_at) VALUES (?, ?, ?, ?, ?)", [id, tradeId, json, lesson, now]);
      await recordChange(connection, { entity: "decision_review", entityId: id, operation: "create", payload: { tradeId, lesson } });
    }
    await connection.exec("COMMIT");
  } catch (error) {
    await connection.exec("ROLLBACK");
    throw error;
  }
  publishJournalChange({ type: filled ? (existing ? "record.updated" : "record.created") : "record.deleted", table: "decision_review", id });
}

export async function markTradeBias(connection: SqlConnection, tradeId: string, biasId: string): Promise<void> {
  const id = crypto.randomUUID();
  await connection.exec("BEGIN IMMEDIATE");
  try {
    await connection.run(
      "INSERT INTO trade_bias_mark (id, trade_id, bias_id, hypothesis, note) VALUES (?, ?, ?, 1, NULL) ON CONFLICT (trade_id, bias_id) DO NOTHING",
      [id, tradeId, biasId],
    );
    await recordChange(connection, { entity: "trade_bias_mark", entityId: id, operation: "create", payload: { tradeId, biasId } });
    await connection.exec("COMMIT");
  } catch (error) {
    await connection.exec("ROLLBACK");
    throw error;
  }
  publishJournalChange({ type: "record.created", table: "trade_bias_mark", id });
}

export async function markTradeMistake(connection: SqlConnection, tradeId: string, mistakeId: string): Promise<void> {
  const id = crypto.randomUUID();
  await connection.exec("BEGIN IMMEDIATE");
  try {
    await connection.run(
      "INSERT INTO trade_mistake_mark (id, trade_id, mistake_id, note) VALUES (?, ?, ?, NULL) ON CONFLICT (trade_id, mistake_id) DO NOTHING",
      [id, tradeId, mistakeId],
    );
    await recordChange(connection, { entity: "trade_mistake_mark", entityId: id, operation: "create", payload: { tradeId, mistakeId } });
    await connection.exec("COMMIT");
  } catch (error) {
    await connection.exec("ROLLBACK");
    throw error;
  }
  publishJournalChange({ type: "record.created", table: "trade_mistake_mark", id });
}

export async function readDecisionReview(connection: SqlConnection, tradeId: string): Promise<{ readonly document: DecisionDocument; readonly lesson: string } | null> {
  const row = await connection.get<{ document_json: string | null; lesson_learned: string | null }>(
    "SELECT document_json, lesson_learned FROM decision_review WHERE trade_id = ?",
    [tradeId],
  );
  if (!row?.document_json) return null;
  return { document: normalizeDecisionDocument(JSON.parse(row.document_json)), lesson: row.lesson_learned ?? "" };
}

export async function listSelfReportTags(connection: SqlConnection): Promise<{ id: string; name: string; enabled: boolean; custom: boolean }[]> {
  const rows = await connection.all<{ id: string; name: string; enabled: number; custom: number }>(
    "SELECT id, name, enabled, custom FROM self_report_tag ORDER BY custom, name",
  );
  return rows.map((row) => ({ id: row.id, name: row.name, enabled: row.enabled === 1, custom: row.custom === 1 }));
}

export async function addCustomTag(connection: SqlConnection, name: string): Promise<void> {
  const trimmed = name.trim();
  if (!trimmed) throw new Error("A tag needs a name.");
  const existing = await connection.get<{ id: string }>("SELECT id FROM self_report_tag WHERE lower(name) = lower(?)", [trimmed]);
  if (existing) throw new Error("That tag already exists.");
  const id = crypto.randomUUID();
  await connection.exec("BEGIN IMMEDIATE");
  try {
    await connection.run("INSERT INTO self_report_tag (id, name, enabled, custom) VALUES (?, ?, 1, 1)", [id, trimmed]);
    await recordChange(connection, { entity: "self_report_tag", entityId: id, operation: "create", payload: { name: trimmed } });
    await connection.exec("COMMIT");
  } catch (error) {
    await connection.exec("ROLLBACK");
    throw error;
  }
  publishJournalChange({ type: "record.created", table: "self_report_tag", id });
}

export async function setTagEnabled(connection: SqlConnection, id: string, enabled: boolean): Promise<void> {
  await connection.exec("BEGIN IMMEDIATE");
  try {
    await connection.run("UPDATE self_report_tag SET enabled = ? WHERE id = ?", [enabled ? 1 : 0, id]);
    await recordChange(connection, { entity: "self_report_tag", entityId: id, operation: "update", payload: { enabled } });
    await connection.exec("COMMIT");
  } catch (error) {
    await connection.exec("ROLLBACK");
    throw error;
  }
  publishJournalChange({ type: "record.updated", table: "self_report_tag", id });
}
