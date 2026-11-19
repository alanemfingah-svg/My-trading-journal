import { normalizeDecimal } from "../calculations/decimal";
import { configurationManifest } from "../database/generated/configuration-manifest";
import type { SqlConnection, SqlValue } from "../database/types";
import { publishJournalChange } from "./analytics-contract";
import { recordChange } from "./change-log";

export class ConfigurationError extends Error {
  readonly field: string | null;

  constructor(message: string, field: string | null = null) {
    super(message);
    this.name = "ConfigurationError";
    this.field = field;
  }
}

type ConfigField = {
  column: string;
  label: string;
  kind: string;
  cardinality?: string;
  targetTable?: string;
  junctionTable?: string;
  options?: readonly string[] | null;
};

export type ConfigurationValues = Record<string, string | null | readonly string[]>;

const IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]*$/;

function quote(identifier: string): string {
  if (!IDENTIFIER.test(identifier)) {
    throw new ConfigurationError("The configuration table is not available.");
  }
  return `"${identifier}"`;
}

export function configurationTable(table: string) {
  return configurationManifest.find((item) => item.table === table);
}

function fieldsOf(table: string): readonly ConfigField[] {
  const spec = configurationTable(table);
  if (!spec) throw new ConfigurationError("The configuration table is not available.");
  return spec.fields as readonly ConfigField[];
}

function titleColumn(table: string): string | null {
  return fieldsOf(table).find((field) => field.kind === "title")?.column ?? null;
}

function blankToNull(value: string | null | undefined): string | null {
  if (value === undefined || value === null) return null;
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}

function validateScalar(field: ConfigField, value: string | null): SqlValue {
  if (field.kind === "decimal") {
    if (value === null) return null;
    try {
      return normalizeDecimal(value);
    } catch {
      throw new ConfigurationError(`${field.label} must be a precise number.`, field.column);
    }
  }
  if (field.kind === "select" || field.kind === "status") {
    if (value === null) return null;
    if (!(field.options ?? []).includes(value)) {
      throw new ConfigurationError(`${field.label} is not one of the source options.`, field.column);
    }
    return value;
  }
  if (field.kind === "checkbox") {
    if (value === null) return null;
    if (value !== "0" && value !== "1") {
      throw new ConfigurationError(`${field.label} must be checked, unchecked, or empty.`, field.column);
    }
    return Number(value);
  }
  if (field.kind === "title") return value ?? "";
  return value;
}

async function assertExists(connection: SqlConnection, table: string, id: string): Promise<void> {
  const row = await connection.get<{ id: string }>(`SELECT id FROM ${quote(table)} WHERE id = ?`, [id]);
  if (!row) throw new ConfigurationError("The related record does not exist.");
}

export async function listConfiguration(connection: SqlConnection, table: string) {
  const title = titleColumn(table);
  const typeField = fieldsOf(table).find((field) => field.column === "type" || field.column === "status");
  const label = title ? quote(title) : "id";
  const extra = typeField ? `, ${quote(typeField.column)} AS detail` : ", NULL AS detail";
  return connection.all<{ id: string; label: string | null; detail: string | null }>(
    `SELECT id, ${label} AS label${extra} FROM ${quote(table)} ORDER BY label COLLATE NOCASE, id`,
  );
}

export async function readConfiguration(connection: SqlConnection, table: string, id: string): Promise<ConfigurationValues | null> {
  const fields = fieldsOf(table).filter((field) => field.cardinality !== "0..N");
  const columns = fields.map((field) => quote(field.column)).join(", ");
  const row = await connection.get<Record<string, SqlValue>>(`SELECT ${columns} FROM ${quote(table)} WHERE id = ?`, [id]);
  if (!row) return null;
  const values: ConfigurationValues = {};
  for (const field of fields) {
    const stored = row[field.column];
    values[field.column] = stored === null || stored === undefined ? null : String(stored);
  }
  for (const field of fieldsOf(table).filter((item) => item.cardinality === "0..N" && item.junctionTable)) {
    const links = await connection.all<{ target_id: string }>(
      `SELECT target_id FROM ${quote(field.junctionTable!)} WHERE source_id = ? ORDER BY position`,
      [id],
    );
    values[field.column] = links.map((link) => link.target_id);
  }
  return values;
}

async function writeRecord(
  connection: SqlConnection,
  table: string,
  id: string,
  values: ConfigurationValues,
  mode: "create" | "update",
): Promise<void> {
  const scalarFields = fieldsOf(table).filter((field) => field.cardinality !== "0..N");
  const assignments: SqlValue[] = [];
  const columns: string[] = [];
  for (const field of scalarFields) {
    if (mode === "update" && !Object.prototype.hasOwnProperty.call(values, field.column)) continue;
    const incoming = values[field.column];
    if (Array.isArray(incoming)) throw new ConfigurationError("A single relationship received several records.", field.column);
    const scalar = typeof incoming === "string" ? incoming : null;
    const text = blankToNull(scalar);
    if (field.kind === "relation") {
      if (text !== null) await assertExists(connection, field.targetTable!, text);
      assignments.push(text);
    } else if (field.kind === "title") {
      assignments.push(scalar === null ? "" : scalar.trim());
    } else {
      assignments.push(validateScalar(field, text));
    }
    columns.push(field.column);
  }
  await connection.exec("BEGIN IMMEDIATE");
  try {
    if (mode === "create") {
      await connection.run(
        `INSERT INTO ${quote(table)} (id, ${columns.map(quote).join(", ")}) VALUES (?, ${columns.map(() => "?").join(", ")})`,
        [id, ...assignments],
      );
    } else if (columns.length > 0) {
      await connection.run(
        `UPDATE ${quote(table)} SET ${columns.map((column) => `${quote(column)} = ?`).join(", ")} WHERE id = ?`,
        [...assignments, id],
      );
    }
    for (const field of fieldsOf(table).filter((item) => item.cardinality === "0..N" && item.junctionTable && item.targetTable && (mode === "create" || Object.prototype.hasOwnProperty.call(values, item.column)))) {
      const incoming = values[field.column];
      const ids = Array.isArray(incoming) ? incoming : [];
      if (new Set(ids).size !== ids.length) throw new ConfigurationError(`${field.label} repeats a record.`, field.column);
      for (const targetId of ids) await assertExists(connection, field.targetTable!, targetId);
      await connection.run(`DELETE FROM ${quote(field.junctionTable!)} WHERE source_id = ?`, [id]);
      for (const [index, targetId] of ids.entries()) {
        await connection.run(
          `INSERT INTO ${quote(field.junctionTable!)} (source_id, target_id, position) VALUES (?, ?, ?)`,
          [id, targetId, index],
        );
      }
    }
    await recordChange(connection, { entity: table, entityId: id, operation: mode, payload: { columns } });
    await connection.exec("COMMIT");
  } catch (error) {
    await connection.exec("ROLLBACK");
    if (error instanceof ConfigurationError) throw error;
    throw new ConfigurationError("The record could not be saved.");
  }
}

export async function createConfiguration(connection: SqlConnection, table: string, values: ConfigurationValues): Promise<string> {
  const id = crypto.randomUUID();
  await writeRecord(connection, table, id, values, "create");
  publishJournalChange({ type: "record.created", table, id });
  return id;
}

export async function updateConfiguration(
  connection: SqlConnection,
  table: string,
  id: string,
  values: ConfigurationValues,
): Promise<void> {
  const existing = await connection.get<{ id: string }>(`SELECT id FROM ${quote(table)} WHERE id = ?`, [id]);
  if (!existing) throw new ConfigurationError("The record was not found.");
  await writeRecord(connection, table, id, values, "update");
  publishJournalChange({ type: "record.updated", table, id });
}

export async function deleteConfiguration(connection: SqlConnection, table: string, id: string): Promise<void> {
  fieldsOf(table);
  const existing = await connection.get<{ id: string }>(`SELECT id FROM ${quote(table)} WHERE id = ?`, [id]);
  if (!existing) throw new ConfigurationError("The record was not found.");
  await connection.exec("BEGIN IMMEDIATE");
  try {
    await connection.run(`DELETE FROM ${quote(table)} WHERE id = ?`, [id]);
    await recordChange(connection, { entity: table, entityId: id, operation: "delete", payload: { id }, tombstone: true });
    await connection.exec("COMMIT");
  } catch (error) {
    await connection.exec("ROLLBACK");
    if (error instanceof ConfigurationError) throw error;
    throw new ConfigurationError("This record is still referenced, so it was not deleted.");
  }
  publishJournalChange({ type: "record.deleted", table, id });
}
