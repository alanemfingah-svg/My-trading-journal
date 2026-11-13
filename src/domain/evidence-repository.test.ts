import { describe, expect, it } from "vitest";

import { openNodeMemoryDatabase } from "../database/node-connection";
import { initializeFoundation } from "../database/open-journal";
import type { AttachmentDirectory } from "../storage/attachments";
import { annotationHistory, createMark, emptyAnnotation, zoomScale } from "./annotation";
import { createTrade } from "./trade-repository";
import { deleteOriginalEvidence, importEvidence, listEvidence, readOriginalBytes, reorderEvidence, saveAnnotation, thumbnailPolicy, unlinkEvidence, unreferencedFiles, updateEvidence } from "./evidence-repository";

function directory(): AttachmentDirectory & { files: Map<string, Uint8Array> } {
  const files = new Map<string, Uint8Array>();
  return {
    files,
    async write(path, bytes) {
      files.set(path, bytes);
    },
    async read(path) {
      return files.get(path) ?? null;
    },
    async remove(path) {
      files.delete(path);
    },
    async move(from, to) {
      const bytes = files.get(from);
      if (!bytes) throw new Error("missing");
      files.set(to, bytes);
      files.delete(from);
    },
  };
}

function png(marker: number): Uint8Array {
  const bytes = new Uint8Array(24);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0x0d, 0x49, 0x48, 0x44, 0x52]);
  bytes[19] = marker;
  bytes[23] = 1;
  return bytes;
}

const key = new Uint8Array(32).fill(7);

describe("trade evidence", () => {
  it("stores original bytes, links several images, and keeps the file after unlinking", async () => {
    const connection = openNodeMemoryDatabase();
    await initializeFoundation(connection);
    const store = directory();
    const trade = await createTrade(connection, { title: "Trade" });
    const other = await createTrade(connection, { title: "Other" });
    const first = png(1);
    const imported = await importEvidence({ connection, directory: store, tradeId: trade, key, files: [
      { bytes: first, originalFileName: "chart.png", claimedMimeType: "image/png" },
      { bytes: png(2), originalFileName: "chart.png", claimedMimeType: "image/png" },
      { bytes: Uint8Array.from([1, 2, 3]), originalFileName: "chart.png", claimedMimeType: "image/png" },
    ], stage: "execution" });
    expect(imported.map((item) => item.state)).toEqual(["attached", "attached", "failed"]);
    const again = await importEvidence({ connection, directory: store, tradeId: other, key, files: [{ bytes: first, originalFileName: "chart.png", claimedMimeType: "image/png" }] });
    expect(again[0]?.duplicate).toBe(true);
    const rows = await listEvidence(connection, trade);
    expect(rows).toHaveLength(2);
    expect(rows[0]?.stage).toBe("execution");
    expect(rows[0]?.width).toBe(1);
    expect(new Set(rows.map((row) => row.attachmentId)).size).toBe(2);
    const original = await readOriginalBytes({ connection, directory: store, attachmentId: rows[0]!.attachmentId, key });
    expect(original.ok && original.sha256).toBe(rows[0]?.sha256);
    const before = original.ok ? original.bytes : null;
    const history = annotationHistory(emptyAnnotation(rows[0]!.attachmentId, 1, 1));
    history.add(createMark({ id: "m1", type: "arrow", x: 0.1, y: 0.2, x2: 0.4, y2: 0.5, color: "#8C3A32", strokeWidth: 2, opacity: 1, label: "stop" }));
    expect(history.undo()).toBe(true);
    expect(history.redo()).toBe(true);
    await saveAnnotation(connection, history.current());
    const after = await readOriginalBytes({ connection, directory: store, attachmentId: rows[0]!.attachmentId, key });
    expect(after.ok && before && after.bytes).toEqual(before);
    await unlinkEvidence(connection, trade, rows[0]!.attachmentId);
    expect(await listEvidence(connection, trade)).toHaveLength(1);
    const removed = await deleteOriginalEvidence({ connection, directory: store, attachmentId: rows[0]!.attachmentId, confirmed: true });
    expect(removed.deleted).toBe(false);
    await unlinkEvidence(connection, other, rows[0]!.attachmentId);
    const gone = await deleteOriginalEvidence({ connection, directory: store, attachmentId: rows[0]!.attachmentId, confirmed: true });
    expect(gone.deleted).toBe(true);
    expect(thumbnailPolicy().generated).toBe(false);
    expect(unreferencedFiles(["kept.png", "orphan.png", "note.json", "copy.partial"], ["attachments/kept.png"])).toEqual(["orphan.png"]);
    expect(zoomScale(1, "in")).toBeGreaterThan(1);
    await connection.close();
  });

  it("reorders and rejects an impossible image", async () => {
    const connection = openNodeMemoryDatabase();
    await initializeFoundation(connection);
    const store = directory();
    const trade = await createTrade(connection, { title: "Trade" });
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 1]);
    const webp = new Uint8Array(12);
    webp.set([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
    const imported = await importEvidence({ connection, directory: store, tradeId: trade, key, files: [
      { bytes: jpeg, originalFileName: "a.jpg", claimedMimeType: "image/jpeg" },
      { bytes: webp, originalFileName: "b.webp", claimedMimeType: "image/webp" },
    ] });
    const ids = imported.map((item) => item.attachmentId).filter((id): id is string => id !== null);
    await reorderEvidence(connection, trade, [...ids].reverse());
    await updateEvidence(connection, trade, ids[0]!, { stage: "context", caption: "Before entry" });
    const listed = await listEvidence(connection, trade);
    expect(listed[0]?.attachmentId).toBe(ids[1]);
    expect(listed.find((item) => item.attachmentId === ids[0])?.caption).toBe("Before entry");
    const started = performance.now();
    await importEvidence({
      connection,
      directory: store,
      tradeId: trade,
      key,
      files: Array.from({ length: 20 }, (_, index) => ({ bytes: png(index + 3), originalFileName: `n${index}.png`, claimedMimeType: "image/png" as const })),
    });
    expect(performance.now() - started).toBeLessThan(10000);
    expect(await listEvidence(connection, trade)).toHaveLength(22);
    await connection.close();
  });
});
