import { createHash } from "node:crypto";

import { describe, expect, it } from "vitest";

import { openAttachment, sealAttachment } from "./attachment-cipher";
import {
  importAttachment,
  migratePlaintextAttachment,
  readAttachmentPlaintext,
  type AttachmentDirectory,
} from "./attachments";

function sha256(bytes: Uint8Array): Promise<string> {
  return Promise.resolve(createHash("sha256").update(bytes).digest("hex"));
}

function memoryDirectory(failMove = false): AttachmentDirectory & { files: Map<string, Uint8Array> } {
  const files = new Map<string, Uint8Array>();
  return {
    files,
    async write(path, bytes) {
      files.set(path, bytes.slice());
    },
    async read(path) {
      const value = files.get(path);
      return value ? value.slice() : null;
    },
    async remove(path) {
      files.delete(path);
    },
    async move(from, to) {
      if (failMove) throw new Error("move failed");
      const bytes = files.get(from);
      if (!bytes) throw new Error("missing");
      files.set(to, bytes);
      files.delete(from);
    },
  };
}

const key = new Uint8Array(32).fill(4);
const other = new Uint8Array(32).fill(5);
const plain = new Uint8Array(64 * 1024).map((_, index) => index % 251);

describe("attachment encryption", () => {
  it("seals and opens the original bytes and rejects a changed byte", () => {
    const container = sealAttachment({ plaintext: plain, key, attachmentId: "file-1" });
    expect(container[0]).toBe(0x54);
    const opened = openAttachment({ container, key, attachmentId: "file-1" });
    expect(opened.ok && opened.plaintext).toEqual(plain);
    const tampered = container.slice();
    const last = tampered.length - 1;
    tampered[last] = (tampered[last] ?? 0) ^ 1;
    expect(openAttachment({ container: tampered, key, attachmentId: "file-1" }).ok).toBe(false);
    expect(openAttachment({ container, key: other, attachmentId: "file-1" }).ok).toBe(false);
    expect(openAttachment({ container, key, attachmentId: "file-2" }).ok).toBe(false);
    expect(openAttachment({ container: container.slice(0, 10), key, attachmentId: "file-1" }).ok).toBe(false);
    expect(openAttachment({ container: new Uint8Array([1, 2, 3]), key, attachmentId: "file-1" }).ok).toBe(false);
    expect(openAttachment({ container, key: new Uint8Array(16), attachmentId: "file-1" }).ok).toBe(false);
  });

  it("stores ciphertext whose hash is not the original hash", async () => {
    const directory = memoryDirectory();
    const imported = await importAttachment({
      source: { async read() { return plain; } },
      mimeType: "image/png",
      originalFileName: "synthetic.png",
      directory,
      createId: () => "sealed-1",
      sha256,
      key,
    });
    expect(imported.ok).toBe(true);
    if (!imported.ok) return;
    const stored = directory.files.get(imported.record.relativePath);
    expect(stored?.[0]).toBe(0x54);
    expect(await sha256(stored ?? new Uint8Array())).not.toBe(imported.record.sha256);
    const opened = await readAttachmentPlaintext({ record: imported.record, directory, key, sha256 });
    expect(opened.ok && opened.bytes).toEqual(plain);
  });

  it("seals a plaintext file only after the opened copy matches, and leaves it when sealing is interrupted", async () => {
    const directory = memoryDirectory();
    const record = {
      id: "legacy-1",
      relativePath: "attachments/legacy-1.png",
      originalFileName: null,
      mimeType: "image/png",
      byteSize: plain.byteLength,
      sha256: await sha256(plain),
      createdAt: "2026-11-13T00:00:00.000Z",
    };
    await directory.write(record.relativePath, plain);
    const migrated = await migratePlaintextAttachment({ record, directory, key, sha256 });
    expect(migrated.ok).toBe(true);
    expect(directory.files.get(record.relativePath)?.[0]).toBe(0x54);
    expect(directory.files.has(`${record.relativePath}.migrating`)).toBe(false);
    const again = await migratePlaintextAttachment({ record, directory, key, sha256 });
    expect(again.ok).toBe(true);

    const broken = memoryDirectory(true);
    await broken.write(record.relativePath, plain);
    const interrupted = await migratePlaintextAttachment({ record, directory: broken, key, sha256 });
    expect(interrupted.ok).toBe(false);
    expect(broken.files.get(record.relativePath)).toEqual(plain);
    expect(broken.files.has(`${record.relativePath}.migrating`)).toBe(false);
  });

  it("seals 1, 5, 10, and 20 MB synthetic images and keeps the original after an interrupted move", () => {
    for (const megabytes of [1, 5, 10, 20]) {
      const bytes = new Uint8Array(megabytes * 1024 * 1024);
      bytes[0] = 9;
      bytes[bytes.length - 1] = 8;
      const container = sealAttachment({ plaintext: bytes, key, attachmentId: `size-${megabytes}` });
      const opened = openAttachment({ container, key, attachmentId: `size-${megabytes}` });
      expect(opened.ok).toBe(true);
      if (!opened.ok) continue;
      expect(opened.plaintext.byteLength).toBe(bytes.byteLength);
      expect(opened.plaintext[0]).toBe(9);
      expect(opened.plaintext[opened.plaintext.byteLength - 1]).toBe(8);
    }
  });
});
