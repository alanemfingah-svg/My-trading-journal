import { bytesToHex, hexToBytes } from "@noble/hashes/utils.js";
import { sha256 } from "@noble/hashes/sha2.js";

import type { SqlConnection, SqlValue } from "../database/types";
import type { AttachmentDirectory } from "../storage/attachments";

const IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]*$/;

export type SnapshotFile = {
  readonly relativePath: string;
  readonly sha256: string;
  readonly byteSize: number;
  readonly hex: string | null;
};

export type JournalSnapshot = {
  readonly format: "tmj-journal-snapshot-1";
  readonly schemaVersions: readonly string[];
  readonly counts: Readonly<Record<string, number>>;
  readonly tables: readonly {
    readonly name: string;
    readonly columns: readonly string[];
    readonly rows: readonly (readonly SqlValue[])[];
  }[];
  readonly files: readonly SnapshotFile[];
};

type LiveColumn = {
  readonly name: string;
  readonly notnull: number;
  readonly dflt_value: string | null;
};

export async function exportJournalSnapshot(
  connection: SqlConnection,
  directory?: AttachmentDirectory,
): Promise<JournalSnapshot> {
  const names = await applicationTables(connection);
  const schemaVersions = (await connection.all<{ version: string }>("SELECT version FROM schema_migrations ORDER BY version")).map((row) => row.version);
  const tables = [];
  const counts: Record<string, number> = {};
  for (const name of names) {
    const columns = (await connection.all<LiveColumn>(`PRAGMA table_info(${quote(name)})`)).map((column) => column.name);
    const rows = await connection.all<Record<string, unknown>>(`SELECT ${columns.map(quote).join(", ")} FROM ${quote(name)}`);
    counts[name] = rows.length;
    tables.push({
      name,
      columns,
      rows: rows.map((row) => columns.map((column) => sqlValue(row[column], `${name}.${column}`))),
    });
  }
  const files = await attachmentFiles(connection, directory);
  return { format: "tmj-journal-snapshot-1", schemaVersions, counts, tables, files };
}

export function encodeSnapshot(snapshot: JournalSnapshot): Uint8Array {
  return new TextEncoder().encode(JSON.stringify(snapshot));
}

export function decodeSnapshot(bytes: Uint8Array): JournalSnapshot {
  const parsed = JSON.parse(new TextDecoder().decode(bytes)) as JournalSnapshot;
  if (parsed.format !== "tmj-journal-snapshot-1" || !Array.isArray(parsed.tables) || !Array.isArray(parsed.schemaVersions)) {
    throw new Error("This file is not a compatible journal snapshot. Current data was not replaced.");
  }
  return parsed;
}

export async function restoreJournalSnapshot(
  connection: SqlConnection,
  snapshot: JournalSnapshot,
  directory?: AttachmentDirectory,
): Promise<void> {
  if (snapshot.format !== "tmj-journal-snapshot-1") {
    throw new Error("This file is not a compatible journal snapshot. Current data was not replaced.");
  }
  const current = (await connection.all<{ version: string }>("SELECT version FROM schema_migrations ORDER BY version")).map((row) => row.version);
  if (current.join("\n") !== [...snapshot.schemaVersions].join("\n")) {
    throw new Error("The backup schema does not match this journal. Current data was not replaced.");
  }
  const liveNames = await applicationTables(connection);
  const snapshotNames = snapshot.tables.map((table) => table.name);
  for (const name of liveNames) {
    if (!snapshotNames.includes(name)) {
      throw new Error(`The backup does not include ${name}. Current data was not replaced.`);
    }
  }
  for (const table of snapshot.tables) {
    assertIdentifier(table.name);
    if (!liveNames.includes(table.name)) {
      throw new Error(`The backup names a table this journal does not have (${table.name}). Current data was not replaced.`);
    }
    const liveColumns = await connection.all<LiveColumn>(`PRAGMA table_info(${quote(table.name)})`);
    for (const column of table.columns) assertIdentifier(column);
    for (const column of liveColumns) {
      if (column.notnull && column.dflt_value == null && !table.columns.includes(column.name)) {
        throw new Error(`The backup is missing ${table.name}.${column.name}. Current data was not replaced.`);
      }
    }
    for (const row of table.rows) {
      if (row.length !== table.columns.length) {
        throw new Error(`A ${table.name} row does not match its columns. Current data was not replaced.`);
      }
      row.forEach((value, index) => sqlValue(value, `${table.name}.${table.columns[index]}`));
    }
  }
  for (const file of snapshot.files) {
    if (file.hex === null) continue;
    const bytes = hexToBytes(file.hex);
    if (bytes.byteLength !== file.byteSize || bytesToHex(sha256(bytes)) !== file.sha256) {
      throw new Error(`The attachment ${file.relativePath} does not match its fingerprint. Current data was not replaced.`);
    }
  }

  const previousFiles = new Map<string, Uint8Array | null>();
  if (directory) {
    for (const file of snapshot.files) {
      if (file.hex === null) continue;
      previousFiles.set(file.relativePath, await directory.read(file.relativePath));
      await directory.write(file.relativePath, hexToBytes(file.hex));
    }
  }

  let started = false;
  await connection.exec("PRAGMA foreign_keys = OFF");
  try {
    await connection.exec("BEGIN IMMEDIATE");
    started = true;
    for (const name of liveNames) await connection.run(`DELETE FROM ${quote(name)}`);
    for (const table of snapshot.tables) {
      if (table.columns.length === 0 || table.rows.length === 0) continue;
      const sql = `INSERT INTO ${quote(table.name)} (${table.columns.map(quote).join(", ")}) VALUES (${table.columns.map(() => "?").join(", ")})`;
      for (const row of table.rows) await connection.run(sql, row);
    }
    const violations = await connection.all<{ table: string }>("PRAGMA foreign_key_check");
    if (violations.length > 0) {
      throw new Error(`The restored relations are incomplete (${violations[0]?.table ?? "unknown"}).`);
    }
    for (const [name, count] of Object.entries(snapshot.counts)) {
      const row = await connection.get<{ count: number }>(`SELECT COUNT(*) AS count FROM ${quote(name)}`);
      if (row?.count !== count) throw new Error(`The restored count for ${name} does not match the backup.`);
    }
    await connection.exec("COMMIT");
    started = false;
  } catch (error) {
    if (started) await connection.exec("ROLLBACK");
    if (directory) {
      for (const [path, bytes] of previousFiles) {
        if (bytes) await directory.write(path, bytes);
        else await directory.remove(path);
      }
    }
    throw error instanceof Error ? error : new Error("The restore failed. Current data was not replaced.");
  } finally {
    await connection.exec("PRAGMA foreign_keys = ON");
  }
}

async function attachmentFiles(connection: SqlConnection, directory?: AttachmentDirectory): Promise<SnapshotFile[]> {
  const names = await applicationTables(connection);
  if (!names.includes("attachment")) return [];
  const rows = await connection.all<{ relative_path: string }>("SELECT relative_path FROM attachment ORDER BY relative_path");
  const files: SnapshotFile[] = [];
  for (const row of rows) {
    const bytes = directory ? await directory.read(row.relative_path) : null;
    files.push(bytes
      ? { relativePath: row.relative_path, sha256: bytesToHex(sha256(bytes)), byteSize: bytes.byteLength, hex: bytesToHex(bytes) }
      : { relativePath: row.relative_path, sha256: "", byteSize: 0, hex: null });
  }
  return files;
}

async function applicationTables(connection: SqlConnection): Promise<string[]> {
  const rows = await connection.all<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name");
  return rows.map((row) => {
    assertIdentifier(row.name);
    return row.name;
  });
}

function quote(name: string): string {
  assertIdentifier(name);
  return `"${name}"`;
}

function assertIdentifier(name: string): void {
  if (!IDENTIFIER.test(name)) throw new Error("The backup contains a name that is not a journal identifier.");
}

function sqlValue(value: unknown, label: string): SqlValue {
  if (value === null || typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  throw new Error(`${label} is not text, a number, or empty. Current data was not replaced.`);
}
