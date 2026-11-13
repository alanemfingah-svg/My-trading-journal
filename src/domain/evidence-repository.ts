import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex } from "@noble/hashes/utils.js";

import type { SqlConnection } from "../database/types";
import { importAttachment, readAttachmentPlaintext, type AttachmentDirectory } from "../storage/attachments";
import { MAX_IMAGE_BYTES, MAX_IMAGES_PER_IMPORT, imageKind, imageSize, mimeForKind } from "../storage/image-signature";
import { ANNOTATION_FORMAT, parseAnnotation, type AnnotationDocument } from "./annotation";
import { publishJournalChange } from "./analytics-contract";

export const evidenceStages = ["context", "execution", "risk", "performance"] as const;
export type EvidenceStage = (typeof evidenceStages)[number];

export type EvidenceItem = {
  readonly attachmentId: string;
  readonly tradeId: string;
  readonly fileName: string | null;
  readonly mimeType: string;
  readonly byteSize: number;
  readonly sha256: string;
  readonly createdAt: string;
  readonly width: number | null;
  readonly height: number | null;
  readonly stage: EvidenceStage | null;
  readonly caption: string | null;
  readonly position: number;
  readonly duplicateOfExistingBytes: boolean;
};

export type ImportFile = {
  readonly bytes: Uint8Array;
  readonly originalFileName: string | null;
  readonly claimedMimeType: string | null;
};

export type ImportFileResult = {
  readonly fileName: string | null;
  readonly state: "attached" | "failed" | "cancelled";
  readonly attachmentId: string | null;
  readonly message: string;
  readonly duplicate: boolean;
};

const STAGE = new Set<string>(evidenceStages);

function hashBytes(bytes: Uint8Array): Promise<string> {
  return Promise.resolve(bytesToHex(sha256(bytes)));
}

async function link(connection: SqlConnection, tradeId: string, attachmentId: string, stage: EvidenceStage | null, caption: string | null): Promise<"linked" | "already"> {
  const existing = await connection.get<{ attachment_id: string }>(
    "SELECT attachment_id FROM trade_screenshot_link WHERE trade_id = ? AND attachment_id = ?",
    [tradeId, attachmentId],
  );
  if (existing) return "already";
  const row = await connection.get<{ next: number }>("SELECT COALESCE(MAX(position), -1) + 1 AS next FROM trade_screenshot_link WHERE trade_id = ?", [tradeId]);
  await connection.run(
    "INSERT INTO trade_screenshot_link (trade_id, attachment_id, position, evidence_stage, caption) VALUES (?, ?, ?, ?, ?)",
    [tradeId, attachmentId, row?.next ?? 0, stage, caption],
  );
  return "linked";
}

export async function importEvidence(input: {
  connection: SqlConnection;
  directory: AttachmentDirectory;
  tradeId: string;
  files: readonly ImportFile[];
  key: Uint8Array;
  stage?: EvidenceStage | null;
  cancelled?: () => boolean;
  now?: () => string;
}): Promise<ImportFileResult[]> {
  if (input.files.length > MAX_IMAGES_PER_IMPORT) {
    return [{ fileName: null, state: "failed", attachmentId: null, message: `Select at most ${MAX_IMAGES_PER_IMPORT} images at once.`, duplicate: false }];
  }
  const results: ImportFileResult[] = [];
  for (const file of input.files) {
    if (input.cancelled?.()) {
      results.push({ fileName: file.originalFileName, state: "cancelled", attachmentId: null, message: "The import was cancelled.", duplicate: false });
      continue;
    }
    if (file.bytes.byteLength === 0 || file.bytes.byteLength > MAX_IMAGE_BYTES) {
      results.push({ fileName: file.originalFileName, state: "failed", attachmentId: null, message: "The image is empty or larger than the 20 MB local limit.", duplicate: false });
      continue;
    }
    const kind = imageKind(file.bytes);
    if (!kind || (file.claimedMimeType !== null && file.claimedMimeType !== mimeForKind(kind) && file.claimedMimeType !== "image/jpg")) {
      results.push({ fileName: file.originalFileName, state: "failed", attachmentId: null, message: "The file is not a PNG, JPEG, or WebP image.", duplicate: false });
      continue;
    }
    const digest = await hashBytes(file.bytes);
    const size = imageSize(file.bytes);
    const existing = await input.connection.get<{ id: string }>("SELECT id FROM attachment WHERE sha256 = ? AND byte_size = ?", [digest, file.bytes.byteLength]);
    let attachmentId = existing?.id ?? null;
    let duplicate = false;
    if (!attachmentId) {
      const imported = await importAttachment({
        source: { async read() { return file.bytes; } },
        mimeType: mimeForKind(kind),
        originalFileName: file.originalFileName,
        directory: input.directory,
        createId: () => crypto.randomUUID(),
        sha256: hashBytes,
        key: input.key,
        now: input.now,
      });
      if (!imported.ok) {
        results.push({ fileName: file.originalFileName, state: "failed", attachmentId: null, message: imported.message, duplicate: false });
        continue;
      }
      const verified = await readAttachmentPlaintext({
        record: imported.record,
        directory: input.directory,
        key: input.key,
        sha256: hashBytes,
      });
      if (!verified.ok) {
        await input.directory.remove(imported.record.relativePath);
        results.push({ fileName: file.originalFileName, state: "failed", attachmentId: null, message: "The stored bytes do not match the hash.", duplicate: false });
        continue;
      }
      await input.connection.exec("BEGIN IMMEDIATE");
      try {
        await input.connection.run(
          `INSERT INTO attachment (id, relative_path, original_file_name, mime_type, byte_size, sha256, created_at, image_width, image_height)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [imported.record.id, imported.record.relativePath, imported.record.originalFileName, imported.record.mimeType, imported.record.byteSize, imported.record.sha256, imported.record.createdAt, size.width, size.height],
        );
        await link(input.connection, input.tradeId, imported.record.id, input.stage ?? null, null);
        await input.connection.exec("COMMIT");
      } catch {
        await input.connection.exec("ROLLBACK");
        await input.directory.remove(imported.record.relativePath);
        await input.directory.remove(`attachments/${imported.record.id}.json`);
        results.push({ fileName: file.originalFileName, state: "failed", attachmentId: null, message: "The trade link was not saved, so the copied file was removed.", duplicate: false });
        continue;
      }
      attachmentId = imported.record.id;
    } else {
      duplicate = true;
      const linked = await link(input.connection, input.tradeId, attachmentId, input.stage ?? null, null);
      if (linked === "already") {
        results.push({ fileName: file.originalFileName, state: "attached", attachmentId, message: "This exact image is already attached to the trade.", duplicate: true });
        continue;
      }
    }
    results.push({
      fileName: file.originalFileName,
      state: "attached",
      attachmentId,
      message: duplicate ? "The same bytes were already stored. This trade now points at that file." : "The image is attached.",
      duplicate,
    });
  }
  if (results.some((item) => item.state === "attached")) publishJournalChange({ type: "record.updated", table: "trades", id: input.tradeId });
  return results;
}

export async function listEvidence(connection: SqlConnection, tradeId: string): Promise<EvidenceItem[]> {
  const rows = await connection.all<{
    attachment_id: string;
    trade_id: string;
    original_file_name: string | null;
    mime_type: string;
    byte_size: number;
    sha256: string;
    created_at: string;
    image_width: number | null;
    image_height: number | null;
    evidence_stage: string | null;
    caption: string | null;
    position: number;
  }>(
    `SELECT link.attachment_id, link.trade_id, attachment.original_file_name, attachment.mime_type, attachment.byte_size,
            attachment.sha256, attachment.created_at, attachment.image_width, attachment.image_height,
            link.evidence_stage, link.caption, link.position
     FROM trade_screenshot_link AS link
     JOIN attachment ON attachment.id = link.attachment_id
     WHERE link.trade_id = ?
     ORDER BY link.position, link.attachment_id`,
    [tradeId],
  );
  return rows.map((row) => ({
    attachmentId: row.attachment_id,
    tradeId: row.trade_id,
    fileName: row.original_file_name,
    mimeType: row.mime_type,
    byteSize: row.byte_size,
    sha256: row.sha256,
    createdAt: row.created_at,
    width: row.image_width,
    height: row.image_height,
    stage: row.evidence_stage && STAGE.has(row.evidence_stage) ? (row.evidence_stage as EvidenceStage) : null,
    caption: row.caption,
    position: row.position,
    duplicateOfExistingBytes: false,
  }));
}

export async function updateEvidence(connection: SqlConnection, tradeId: string, attachmentId: string, change: { stage?: EvidenceStage | null; caption?: string | null; position?: number }): Promise<void> {
  if (change.stage !== undefined) {
    await connection.run("UPDATE trade_screenshot_link SET evidence_stage = ? WHERE trade_id = ? AND attachment_id = ?", [change.stage, tradeId, attachmentId]);
  }
  if (change.caption !== undefined) {
    const caption = change.caption?.trim() ? change.caption.trim() : null;
    await connection.run("UPDATE trade_screenshot_link SET caption = ? WHERE trade_id = ? AND attachment_id = ?", [caption, tradeId, attachmentId]);
  }
  if (change.position !== undefined) {
    await connection.run("UPDATE trade_screenshot_link SET position = ? WHERE trade_id = ? AND attachment_id = ?", [change.position, tradeId, attachmentId]);
  }
}

export async function reorderEvidence(connection: SqlConnection, tradeId: string, attachmentIds: readonly string[]): Promise<void> {
  await connection.exec("BEGIN IMMEDIATE");
  try {
    for (const [index, id] of attachmentIds.entries()) {
      await connection.run("UPDATE trade_screenshot_link SET position = ? WHERE trade_id = ? AND attachment_id = ?", [index, tradeId, id]);
    }
    await connection.exec("COMMIT");
  } catch (error) {
    await connection.exec("ROLLBACK");
    throw error;
  }
}

export async function unlinkEvidence(connection: SqlConnection, tradeId: string, attachmentId: string): Promise<void> {
  await connection.run("DELETE FROM trade_screenshot_link WHERE trade_id = ? AND attachment_id = ?", [tradeId, attachmentId]);
  publishJournalChange({ type: "record.updated", table: "trades", id: tradeId });
}

export async function deleteOriginalEvidence(input: { connection: SqlConnection; directory: AttachmentDirectory; attachmentId: string; confirmed: boolean }): Promise<{ deleted: boolean; message: string }> {
  if (!input.confirmed) return { deleted: false, message: "Deletion needs an explicit confirmation." };
  const links = await input.connection.all<{ trade_id: string }>("SELECT trade_id FROM trade_screenshot_link WHERE attachment_id = ?", [input.attachmentId]);
  if (links.length > 0) return { deleted: false, message: "Remove the image from every trade before deleting the file." };
  const file = await input.connection.get<{ relative_path: string }>("SELECT relative_path FROM attachment WHERE id = ?", [input.attachmentId]);
  const derivatives = await input.connection.all<{ relative_path: string }>("SELECT relative_path FROM attachment_derivative WHERE attachment_id = ?", [input.attachmentId]);
  await input.connection.exec("BEGIN IMMEDIATE");
  try {
    await input.connection.run("DELETE FROM annotation_document WHERE attachment_id = ?", [input.attachmentId]);
    await input.connection.run("DELETE FROM attachment_derivative WHERE attachment_id = ?", [input.attachmentId]);
    await input.connection.run("DELETE FROM attachment WHERE id = ?", [input.attachmentId]);
    await input.connection.exec("COMMIT");
  } catch (error) {
    await input.connection.exec("ROLLBACK");
    throw error;
  }
  if (file) await input.directory.remove(file.relative_path);
  for (const derivative of derivatives) await input.directory.remove(derivative.relative_path);
  return { deleted: true, message: "The original file and its database row were removed after the links were already gone." };
}

export async function saveAnnotation(connection: SqlConnection, document: AnnotationDocument, now = new Date().toISOString()): Promise<string> {
  const json = JSON.stringify(document);
  if (document.format !== ANNOTATION_FORMAT) throw new Error("The annotation format is not supported.");
  const existing = await connection.get<{ id: string }>("SELECT id FROM annotation_document WHERE attachment_id = ?", [document.attachmentId]);
  if (existing) {
    await connection.run("UPDATE annotation_document SET document_json = ?, updated_at = ? WHERE id = ?", [json, now, existing.id]);
    return existing.id;
  }
  const id = crypto.randomUUID();
  await connection.run(
    "INSERT INTO annotation_document (id, attachment_id, document_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
    [id, document.attachmentId, json, now, now],
  );
  return id;
}

export async function readAnnotation(connection: SqlConnection, attachmentId: string): Promise<AnnotationDocument | null> {
  const row = await connection.get<{ document_json: string }>("SELECT document_json FROM annotation_document WHERE attachment_id = ?", [attachmentId]);
  return row ? parseAnnotation(row.document_json, attachmentId) : null;
}

export async function readOriginalBytes(input: { connection: SqlConnection; directory: AttachmentDirectory; attachmentId: string; key: Uint8Array }): Promise<{ ok: true; bytes: Uint8Array; sha256: string } | { ok: false; message: string }> {
  const row = await input.connection.get<{ id: string; relative_path: string; sha256: string }>("SELECT id, relative_path, sha256 FROM attachment WHERE id = ?", [input.attachmentId]);
  if (!row) return { ok: false, message: "This attachment is not recorded." };
  const opened = await readAttachmentPlaintext({
    record: { id: row.id, relativePath: row.relative_path, sha256: row.sha256 },
    directory: input.directory,
    key: input.key,
    sha256: hashBytes,
  });
  if (!opened.ok) return { ok: false, message: opened.code === "missing-file" ? "The image file is missing. The trade is unchanged." : "The image file does not match its recorded hash. The trade is unchanged." };
  return { ok: true, bytes: opened.bytes, sha256: row.sha256 };
}

export async function evidenceBackupEntries(connection: SqlConnection) {
  const files = await connection.all<{ id: string; sha256: string; byte_size: number; mime_type: string; relative_path: string }>(
    "SELECT id, sha256, byte_size, mime_type, relative_path FROM attachment ORDER BY id",
  );
  const links = await connection.all<{ trade_id: string; attachment_id: string; evidence_stage: string | null; position: number }>(
    "SELECT trade_id, attachment_id, evidence_stage, position FROM trade_screenshot_link ORDER BY trade_id, position",
  );
  const notes = await connection.all<{ id: string; attachment_id: string }>("SELECT id, attachment_id FROM annotation_document ORDER BY id");
  return {
    schemaVersion: "prompt-08",
    encryption: "app-private-directory-not-file-encryption",
    files: files.map((file) => ({ id: file.id, sha256: file.sha256, byteSize: file.byte_size, mimeType: file.mime_type, relativePath: file.relative_path })),
    links,
    annotations: notes,
  };
}

export function unreferencedFiles(storedNames: readonly string[], recordedPaths: readonly string[]): string[] {
  const recorded = new Set(recordedPaths.map((path) => path.split("/").pop()));
  return storedNames.filter((name) => !name.endsWith(".json") && !name.endsWith(".partial") && !recorded.has(name));
}

export function thumbnailPolicy(): { generated: false; reason: string } {
  return {
    generated: false,
    reason: "This build has no verified image decoder, so it does not resize the original. The gallery opens the original file. A missing thumbnail is not a missing original.",
  };
}
