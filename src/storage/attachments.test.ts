import { createHash } from "node:crypto";

import { describe, expect, it } from "vitest";

import {
  importAttachment,
  readStoredAttachment,
  type AttachmentDirectory,
} from "./attachments";

function sha256(bytes: Uint8Array): Promise<string> {
  return Promise.resolve(createHash("sha256").update(bytes).digest("hex"));
}

function memoryDirectory(failMove = false): AttachmentDirectory & {
  files: Map<string, Uint8Array>;
} {
  const files = new Map<string, Uint8Array>();
  return {
    files,
    async write(relativePath, bytes) {
      files.set(relativePath, bytes);
    },
    async read(relativePath) {
      const value = files.get(relativePath);
      return value ? new Uint8Array(value) : null;
    },
    async remove(relativePath) {
      files.delete(relativePath);
    },
    async move(fromRelativePath, toRelativePath) {
      if (failMove) {
        throw new Error("move failed");
      }
      const bytes = files.get(fromRelativePath);
      if (!bytes) {
        throw new Error("missing partial");
      }
      files.set(toRelativePath, bytes);
      files.delete(fromRelativePath);
    },
  };
}

const png = new Uint8Array([1, 2, 3, 4]);
const key = new Uint8Array(32).fill(9);

describe("attachments", () => {
  it("copies bytes into a private relative path and keeps them after the source is gone", async () => {
    const directory = memoryDirectory();
    let available = true;
    const result = await importAttachment({
      source: {
        async read() {
          return available ? png : null;
        },
      },
      mimeType: "image/png",
      originalFileName: "chart.png",
      directory,
      createId: () => "attachment-1",
      sha256,
      key,
      now: () => "2026-11-12T00:00:00.000Z",
    });
    available = false;
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.record.relativePath).toBe("attachments/attachment-1.png");
    expect(result.record.relativePath.startsWith("content:")).toBe(false);
    const stored = await readStoredAttachment({
      record: result.record,
      directory,
      sha256,
      key,
    });
    expect(stored.ok).toBe(true);
  });

  it("reports a missing picker file and an interrupted copy without keeping a partial", async () => {
    const missing = await importAttachment({
      source: { async read() { return null; } },
      mimeType: "image/jpeg",
      originalFileName: null,
      directory: memoryDirectory(),
      createId: () => "missing",
      sha256,
      key,
    });
    expect(missing).toMatchObject({ ok: false, code: "missing-source" });

    const invalid = await importAttachment({
      source: { async read() { return png; } },
      mimeType: "text/plain",
      originalFileName: null,
      directory: memoryDirectory(),
      createId: () => "invalid",
      sha256,
      key,
    });
    expect(invalid).toMatchObject({ ok: false, code: "invalid-content" });

    const directory = memoryDirectory(true);
    const interrupted = await importAttachment({
      source: { async read() { return png; } },
      mimeType: "image/png",
      originalFileName: null,
      directory,
      createId: () => "partial",
      sha256,
      key,
    });
    expect(interrupted).toMatchObject({ ok: false, code: "interrupted-copy" });
    expect(directory.files.size).toBe(0);
  });
});
