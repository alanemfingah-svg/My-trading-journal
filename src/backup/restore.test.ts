import { createHash } from "node:crypto";

import { bytesToHex, hexToBytes } from "@noble/hashes/utils.js";
import { describe, expect, it } from "vitest";

import {
  beginRestore,
  buildManifest,
  commitRestore,
  previewRestore,
  rollbackRestore,
  stageRestore,
  verifyManifest,
} from "./restore";
import {
  BackupCipherDisabledError,
  createProductionBackupCipher,
  DRIVE_FOLDER,
  DRIVE_SUBFOLDERS,
} from "./contract";
import { deriveBackupKey, openAesGcm, sealAesGcm } from "./candidate-cipher";

function sha256(bytes: Uint8Array): Promise<string> {
  return Promise.resolve(createHash("sha256").update(bytes).digest("hex"));
}

describe("backup contract", () => {
  it("keeps the visible Drive folders and refuses the production cipher", async () => {
    expect(DRIVE_FOLDER).toBe("My Trader's Master Journal");
    expect(DRIVE_SUBFOLDERS).toEqual([
      "Application APK",
      "Source Code",
      "Journal Backups",
      "Recovery",
    ]);
    const cipher = createProductionBackupCipher();
    expect(cipher.enabled).toBe(false);
    await expect(cipher.seal(new Uint8Array())).rejects.toBeInstanceOf(
      BackupCipherDisabledError,
    );
  });

  it("verifies hashes and rolls back a failed restore without replacing current files", async () => {
    const current = [{ relativePath: "journal.db", bytes: new Uint8Array([1]) }];
    const staged = [{ relativePath: "journal.db", bytes: new Uint8Array([2, 3]) }];
    const manifest = await buildManifest({
      header: {
        formatVersion: 1,
        appVersion: "0.1.0",
        schemaVersion: "001_foundation",
        createdAt: "2026-11-12T00:00:00.000Z",
      },
      files: staged,
      sha256,
    });
    expect(manifest.header.encryption).toBe("disabled");
    expect(await verifyManifest({ manifest, files: staged, sha256 })).toEqual({ ok: true });
    const preview = previewRestore({
      manifest,
      currentSchemaVersion: "001_foundation",
    });
    expect(beginRestore(preview, "001_foundation").status).toBe("preview");
    const stagedRestore = stageRestore({ current, staging: null }, staged);
    const rolled = rollbackRestore(stagedRestore.slots, "hash mismatch");
    expect(rolled.slots.current).toEqual(current);
    expect(rolled.slots.staging).toBeNull();
    expect(rolled.phase.status).toBe("rolled-back");
    const committed = commitRestore(stagedRestore.slots);
    expect(committed.slots.current).toEqual(staged);
    expect(committed.phase.status).toBe("committed");
  });

  it("rejects a backup from another schema before staging", () => {
    const preview = previewRestore({
      manifest: {
        header: {
          formatVersion: 1,
          appVersion: "0.1.0",
          schemaVersion: "999",
          createdAt: "2026-11-12T00:00:00.000Z",
          encryption: "disabled",
        },
        files: [],
      },
      currentSchemaVersion: "001_foundation",
    });
    expect(beginRestore(preview, "001_foundation").status).toBe("rolled-back");
  });
});

describe("candidate cipher vectors", () => {
  it("matches the RFC 6070 PBKDF2 SHA-256 vector and a NIST AES-GCM tag", () => {
    const derived = deriveBackupKey("password", new TextEncoder().encode("salt"), 1);
    expect(bytesToHex(derived.subarray(0, 20))).toBe(
      "120fb6cffcf8b32c43e7225256c4f837a86548c9",
    );
    const key = hexToBytes("00000000000000000000000000000000");
    const nonce = hexToBytes("000000000000000000000000");
    const sealed = sealAesGcm(key, nonce, new Uint8Array());
    expect(bytesToHex(sealed)).toBe("58e2fccefa7e3061367f1d57a4e7455a");
    expect(openAesGcm(key, nonce, sealed)).toEqual(new Uint8Array());
  });
});
