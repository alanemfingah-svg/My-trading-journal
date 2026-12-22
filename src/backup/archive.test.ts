import { describe, expect, it } from "vitest";

import { openNodeMemoryDatabase } from "../database/node-connection";
import { initializeFoundation } from "../database/open-journal";
import { LOCAL_EXPORT_LABEL, openArchive, sealArchive } from "./archive";
import { inspectDriveConfig, transferEncryptedBackup } from "./drive";
import { latestBackup, recordBackupAttempt } from "./log";

describe("encrypted backup", () => {
  it("round-trips with a passphrase and does not claim a Drive upload", async () => {
    const plaintext = new TextEncoder().encode("journal");
    const archive = sealArchive("correct horse", plaintext, (size) => new Uint8Array(size).fill(7));
    expect(archive.ciphertextHex).not.toContain("journal");
    expect(JSON.stringify(archive)).not.toContain("correct horse");
    expect(openArchive("correct horse", archive)).toEqual(plaintext);
    expect(() => openArchive("wrong horse", archive)).toThrow();
    expect(LOCAL_EXPORT_LABEL).toContain("not uploaded to Google Drive");
    const absent = inspectDriveConfig({ clientId: "" });
    expect(absent.ready).toBe(false);
    if (!absent.ready) expect(absent.missing).toBe("GOOGLE_OAUTH_CLIENT_ID");
    const refused = await transferEncryptedBackup({ clientId: null, accessToken: null, fileName: "journal.tmj", bytes: plaintext, fetchImpl: async () => { throw new Error("network"); } });
    expect(refused.transferred).toBe(false);
    const uploaded = await transferEncryptedBackup({
      clientId: "client",
      accessToken: "token",
      fileName: "journal.tmj",
      bytes: plaintext,
      fetchImpl: async () => new Response(JSON.stringify({ id: "drive-file" }), { status: 200 }),
    });
    expect(uploaded).toEqual({ transferred: true, fileId: "drive-file" });
    const connection = openNodeMemoryDatabase();
    await initializeFoundation(connection);
    await recordBackupAttempt(connection, { channel: "drive", status: "not-transferred", message: refused.transferred ? "" : refused.message, contentSha256: archive.contentSha256, at: "2026-11-20T00:00:00.000Z" });
    await recordBackupAttempt(connection, { channel: "local", status: "prepared", message: LOCAL_EXPORT_LABEL, contentSha256: archive.contentSha256, at: "2026-11-20T00:01:00.000Z" });
    expect((await latestBackup(connection))?.channel).toBe("local");
    await connection.close();
  });
});
