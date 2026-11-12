import type {
  ArchiveHeader,
  BackupManifest,
  BackupPhase,
  ManifestFile,
  RestorePhase,
  RestorePreview,
} from "./contract";

export type SnapshotFile = {
  readonly relativePath: string;
  readonly bytes: Uint8Array;
};

export async function buildManifest(input: {
  header: Omit<ArchiveHeader, "encryption">;
  files: readonly SnapshotFile[];
  sha256: (bytes: Uint8Array) => Promise<string>;
}): Promise<BackupManifest> {
  const files: ManifestFile[] = [];
  for (const file of input.files) {
    files.push({
      relativePath: file.relativePath,
      sha256: await input.sha256(file.bytes),
      byteSize: file.bytes.byteLength,
    });
  }
  return {
    header: { ...input.header, encryption: "disabled" },
    files,
  };
}

export async function verifyManifest(input: {
  manifest: BackupManifest;
  files: readonly SnapshotFile[];
  sha256: (bytes: Uint8Array) => Promise<string>;
}): Promise<{ ok: true } | { ok: false; relativePath: string }> {
  if (input.files.length !== input.manifest.files.length) {
    return { ok: false, relativePath: input.files[0]?.relativePath ?? "" };
  }
  for (const expected of input.manifest.files) {
    const actual = input.files.find(
      (file) => file.relativePath === expected.relativePath,
    );
    if (!actual) {
      return { ok: false, relativePath: expected.relativePath };
    }
    const hash = await input.sha256(actual.bytes);
    if (hash !== expected.sha256 || actual.bytes.byteLength !== expected.byteSize) {
      return { ok: false, relativePath: expected.relativePath };
    }
  }
  return { ok: true };
}

export function stageBackup(manifest: BackupManifest): BackupPhase {
  return { status: "verified", manifest };
}

export function failBackup(message: string): BackupPhase {
  return { status: "failed", message };
}

export type RestoreSlots = {
  current: readonly SnapshotFile[];
  staging: readonly SnapshotFile[] | null;
};

export function previewRestore(input: {
  manifest: BackupManifest;
  currentSchemaVersion: string;
}): RestorePreview {
  return {
    header: input.manifest.header,
    fileCount: input.manifest.files.length,
    schemaCompatible: input.manifest.header.schemaVersion === input.currentSchemaVersion,
  };
}

export function beginRestore(
  preview: RestorePreview,
  currentSchemaVersion: string,
): RestorePhase {
  if (!preview.schemaCompatible) {
    return {
      status: "rolled-back",
      message: `The backup schema ${preview.header.schemaVersion} does not match ${currentSchemaVersion}.`,
    };
  }
  return { status: "preview", preview };
}

export function stageRestore(
  slots: RestoreSlots,
  files: readonly SnapshotFile[],
): { slots: RestoreSlots; phase: RestorePhase } {
  return {
    slots: { current: slots.current, staging: files },
    phase: { status: "staged" },
  };
}

export function commitRestore(slots: RestoreSlots): {
  slots: RestoreSlots;
  phase: RestorePhase;
} {
  if (slots.staging === null) {
    return {
      slots,
      phase: { status: "rolled-back", message: "There is no staged restore to commit." },
    };
  }
  return {
    slots: { current: slots.staging, staging: null },
    phase: { status: "committed" },
  };
}

export function rollbackRestore(
  slots: RestoreSlots,
  message: string,
): { slots: RestoreSlots; phase: RestorePhase } {
  return {
    slots: { current: slots.current, staging: null },
    phase: { status: "rolled-back", message },
  };
}
