import { isSealedAttachment, openAttachment, sealAttachment } from "./attachment-cipher";

export type AttachmentFailureCode =
  | "missing-source"
  | "invalid-content"
  | "interrupted-copy"
  | "missing-file"
  | "hash-mismatch"
  | "authentication-failed"
  | "invalid-key";

export type AttachmentRecord = {
  readonly id: string;
  readonly relativePath: string;
  readonly originalFileName: string | null;
  readonly mimeType: string;
  readonly byteSize: number;
  readonly sha256: string;
  readonly createdAt: string;
};

export type AttachmentResult =
  | { ok: true; record: AttachmentRecord }
  | { ok: false; code: AttachmentFailureCode; message: string };

export interface AttachmentDirectory {
  write(relativePath: string, bytes: Uint8Array): Promise<void>;
  read(relativePath: string): Promise<Uint8Array | null>;
  remove(relativePath: string): Promise<void>;
  move(fromRelativePath: string, toRelativePath: string): Promise<void>;
}

export interface AttachmentSource {
  read(): Promise<Uint8Array | null>;
}

const IMAGE_MIME = /^image\/[a-z0-9.+-]+$/;

function extensionFor(mimeType: string): string {
  const subtype = mimeType.slice("image/".length).replace(/[^a-z0-9]+/g, "");
  if (subtype === "jpeg") {
    return "jpg";
  }
  return subtype.length > 0 ? subtype : "img";
}

function textBytes(value: string): Uint8Array {
  return new TextEncoder().encode(value);
}

export async function importAttachment(input: {
  source: AttachmentSource;
  mimeType: string | null;
  originalFileName: string | null;
  directory: AttachmentDirectory;
  createId: () => string;
  sha256: (bytes: Uint8Array) => Promise<string>;
  key: Uint8Array;
  now?: () => string;
}): Promise<AttachmentResult> {
  let bytes: Uint8Array | null;
  try {
    bytes = await input.source.read();
  } catch {
    return {
      ok: false,
      code: "missing-source",
      message: "The selected image could not be read.",
    };
  }
  if (bytes === null) {
    return {
      ok: false,
      code: "missing-source",
      message: "The selected image is no longer available.",
    };
  }
  if (bytes.byteLength === 0 || input.mimeType === null || !IMAGE_MIME.test(input.mimeType)) {
    return {
      ok: false,
      code: "invalid-content",
      message: "The selection is empty or is not an image.",
    };
  }

  const id = input.createId();
  const relativePath = `attachments/${id}.${extensionFor(input.mimeType)}`;
  const partialPath = `attachments/${id}.partial`;
  const metadataPath = `attachments/${id}.json`;
  const sha256 = await input.sha256(bytes);
  const record: AttachmentRecord = {
    id,
    relativePath,
    originalFileName: input.originalFileName,
    mimeType: input.mimeType,
    byteSize: bytes.byteLength,
    sha256,
    createdAt: (input.now ?? (() => new Date().toISOString()))(),
  };

  let container: Uint8Array;
  try {
    container = sealAttachment({ plaintext: bytes, key: input.key, attachmentId: id });
  } catch {
    return { ok: false, code: "invalid-key", message: "The attachment key is not a 32-byte AES-256 key." };
  }
  const containerSha256 = await input.sha256(container);

  try {
    await input.directory.write(partialPath, container);
    const copied = await input.directory.read(partialPath);
    const opened = copied === null ? null : openAttachment({ container: copied, key: input.key, attachmentId: id });
    if (copied === null || opened === null || !opened.ok || (await input.sha256(opened.plaintext)) !== sha256) {
      throw new Error("The sealed image did not open to the source hash.");
    }
    await input.directory.move(partialPath, relativePath);
    await input.directory.write(metadataPath, textBytes(JSON.stringify({
      ...record,
      contentSha256: sha256,
      containerSha256,
      encryption: "aes-256-gcm",
      formatVersion: 1,
    })));
    const stored = await readAttachmentPlaintext({
      record,
      directory: input.directory,
      key: input.key,
      sha256: input.sha256,
    });
    if (!stored.ok) {
      throw new Error("The stored image disappeared after the copy.");
    }
  } catch {
    await removeQuietly(input.directory, partialPath);
    await removeQuietly(input.directory, relativePath);
    await removeQuietly(input.directory, metadataPath);
    return {
      ok: false,
      code: "interrupted-copy",
      message: "The image copy did not finish. No attachment was kept.",
    };
  }

  return { ok: true, record };
}

async function removeQuietly(
  directory: AttachmentDirectory,
  relativePath: string,
): Promise<void> {
  try {
    await directory.remove(relativePath);
  } catch {
    // The cleanup path reports the original failure to the caller.
  }
}

export async function readStoredAttachment(input: {
  record: AttachmentRecord;
  directory: AttachmentDirectory;
  key: Uint8Array;
  sha256: (bytes: Uint8Array) => Promise<string>;
}): Promise<AttachmentResult> {
  const opened = await readAttachmentPlaintext(input);
  if (!opened.ok) {
    return opened;
  }
  return { ok: true, record: input.record };
}

export async function readAttachmentPlaintext(input: {
  record: Pick<AttachmentRecord, "id" | "relativePath" | "sha256">;
  directory: AttachmentDirectory;
  key: Uint8Array;
  sha256: (bytes: Uint8Array) => Promise<string>;
}): Promise<{ ok: true; bytes: Uint8Array } | { ok: false; code: AttachmentFailureCode; message: string }> {
  const stored = await input.directory.read(input.record.relativePath);
  if (stored === null) {
    return { ok: false, code: "missing-file", message: "The stored image is missing." };
  }
  const opened = openAttachment({ container: stored, key: input.key, attachmentId: input.record.id });
  if (!opened.ok) {
    return {
      ok: false,
      code: opened.code === "invalid-key" ? "invalid-key" : "authentication-failed",
      message: "The stored image could not be authenticated.",
    };
  }
  if ((await input.sha256(opened.plaintext)) !== input.record.sha256) {
    return { ok: false, code: "hash-mismatch", message: "The stored image does not match its recorded hash." };
  }
  return { ok: true, bytes: opened.plaintext };
}

export async function migratePlaintextAttachment(input: {
  record: AttachmentRecord;
  directory: AttachmentDirectory;
  key: Uint8Array;
  sha256: (bytes: Uint8Array) => Promise<string>;
}): Promise<AttachmentResult> {
  const stored = await input.directory.read(input.record.relativePath);
  if (stored === null) {
    return { ok: false, code: "missing-file", message: "The stored image is missing." };
  }
  if (isSealedAttachment(stored)) {
    const opened = await readAttachmentPlaintext(input);
    return opened.ok ? { ok: true, record: input.record } : opened;
  }
  if ((await input.sha256(stored)) !== input.record.sha256) {
    return { ok: false, code: "hash-mismatch", message: "The plaintext image does not match its recorded hash." };
  }
  const partialPath = `${input.record.relativePath}.migrating`;
  let container: Uint8Array;
  try {
    container = sealAttachment({ plaintext: stored, key: input.key, attachmentId: input.record.id });
  } catch {
    return { ok: false, code: "invalid-key", message: "The attachment key is not a 32-byte AES-256 key." };
  }
  try {
    await input.directory.write(partialPath, container);
    const copied = await input.directory.read(partialPath);
    const opened = copied === null ? null : openAttachment({ container: copied, key: input.key, attachmentId: input.record.id });
    if (copied === null || opened === null || !opened.ok || (await input.sha256(opened.plaintext)) !== input.record.sha256) {
      throw new Error("The migrated image did not match the original.");
    }
    await input.directory.move(partialPath, input.record.relativePath);
    const confirmed = await readAttachmentPlaintext(input);
    if (!confirmed.ok) {
      throw new Error("The migrated image could not be read.");
    }
  } catch {
    await removeQuietly(input.directory, partialPath);
    return { ok: false, code: "interrupted-copy", message: "The plaintext image was left unchanged because sealing did not finish." };
  }
  return { ok: true, record: input.record };
}
