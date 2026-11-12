export type BackupEncryptionState = "disabled";

export type ArchiveHeader = {
  readonly formatVersion: 1;
  readonly appVersion: string;
  readonly schemaVersion: string;
  readonly createdAt: string;
  readonly encryption: BackupEncryptionState;
};

export type ManifestFile = {
  readonly relativePath: string;
  readonly sha256: string;
  readonly byteSize: number;
};

export type BackupManifest = {
  readonly header: ArchiveHeader;
  readonly files: readonly ManifestFile[];
};

export type RestorePreview = {
  readonly header: ArchiveHeader;
  readonly fileCount: number;
  readonly schemaCompatible: boolean;
};

export type BackupPhase =
  | { readonly status: "idle" }
  | { readonly status: "staging" }
  | { readonly status: "verified"; readonly manifest: BackupManifest }
  | { readonly status: "failed"; readonly message: string };

export type RestorePhase =
  | { readonly status: "idle" }
  | { readonly status: "preview"; readonly preview: RestorePreview }
  | { readonly status: "staged" }
  | { readonly status: "committed" }
  | { readonly status: "rolled-back"; readonly message: string };

export const DRIVE_FOLDER = "My Trader's Master Journal";

export const DRIVE_SUBFOLDERS = [
  "Application APK",
  "Source Code",
  "Journal Backups",
  "Recovery",
] as const;

export class BackupCipherDisabledError extends Error {
  readonly code = "backup-cipher-disabled";

  constructor() {
    super(
      "Backup encryption is disabled until AES-256-GCM has been verified on an Android binary.",
    );
    this.name = "BackupCipherDisabledError";
  }
}

export interface BackupCipher {
  readonly enabled: false;
  readonly reason: string;
  seal(plaintext: Uint8Array): Promise<Uint8Array>;
  open(payload: Uint8Array): Promise<Uint8Array>;
}

export function createProductionBackupCipher(): BackupCipher {
  const reason =
    "The candidate AES-256-GCM and PBKDF2 implementation has test vectors in the JavaScript test runner. It is not enabled because this session has not observed it inside an Android binary.";
  return {
    enabled: false,
    reason,
    async seal() {
      throw new BackupCipherDisabledError();
    },
    async open() {
      throw new BackupCipherDisabledError();
    },
  };
}
