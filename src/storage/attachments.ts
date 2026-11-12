export type AttachmentFailureCode =
  | "missing-source"
  | "invalid-content"
  | "interrupted-copy"
  | "missing-file"
  | "hash-mismatch";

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

  try {
    await input.directory.write(partialPath, bytes);
    const copied = await input.directory.read(partialPath);
    if (copied === null || (await input.sha256(copied)) !== sha256) {
      throw new Error("The copied image did not match the source hash.");
    }
    await input.directory.move(partialPath, relativePath);
    await input.directory.write(metadataPath, textBytes(JSON.stringify(record)));
    const stored = await input.directory.read(relativePath);
    if (stored === null) {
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
  sha256: (bytes: Uint8Array) => Promise<string>;
}): Promise<AttachmentResult> {
  const bytes = await input.directory.read(input.record.relativePath);
  if (bytes === null) {
    return {
      ok: false,
      code: "missing-file",
      message: "The stored image is missing.",
    };
  }
  const sha256 = await input.sha256(bytes);
  if (sha256 !== input.record.sha256) {
    return {
      ok: false,
      code: "hash-mismatch",
      message: "The stored image does not match its recorded hash.",
    };
  }
  return { ok: true, record: input.record };
}
