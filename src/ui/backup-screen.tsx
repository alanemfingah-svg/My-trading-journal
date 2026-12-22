import { Directory, File, Paths } from "expo-file-system";
import { useEffect, useState } from "react";

import { LOCAL_EXPORT_LABEL, openArchive, sealArchive } from "../backup/archive";
import { inspectDriveConfig } from "../backup/drive";
import { latestBackup, recordBackupAttempt } from "../backup/log";
import { decodeSnapshot, encodeSnapshot, exportJournalSnapshot, restoreJournalSnapshot } from "../backup/snapshot";
import { getActiveJournal } from "../database/active-journal";
import { EmptyState, InformationNotice, PrimaryButton, ScreenContainer, ScreenHeader, SearchField, SecondaryButton } from "../design-system/components";
import { SupportingText } from "../design-system/text";
import { createPrivateAttachmentDirectory } from "../storage/expo-attachments";

const MISSING_DRIVE_CLIENT = "GOOGLE_OAUTH_CLIENT_ID";
const BACKUP_FILE = "journal-backup.tmj.json";

function backupFile(): File {
  const root = new Directory(Paths.document, "backups");
  if (!root.exists) root.create();
  return new File(root, BACKUP_FILE);
}

async function writeBackupFile(bytes: Uint8Array): Promise<void> {
  const file = backupFile();
  if (!file.exists) file.create();
  await file.write(bytes);
}

async function readBackupFile(): Promise<Uint8Array | null> {
  const file = backupFile();
  if (!file.exists) return null;
  return file.bytes();
}

export function BackupScreen() {
  const [passphrase, setPassphrase] = useState("");
  const [message, setMessage] = useState("A backup is encrypted with the passphrase you type. The passphrase is not written into the file. A new device can restore only if you still know it.");
  const [last, setLast] = useState("No backup has been recorded.");
  async function reload() {
    const connection = getActiveJournal();
    if (!connection) {
      setLast("The private database is not open.");
      return;
    }
    const row = await latestBackup(connection);
    setLast(row ? `${row.createdAt} · ${row.channel} · ${row.status}. ${row.message}` : "No backup has been recorded.");
  }
  useEffect(() => {
    // The last backup line is read from SQLite when the screen opens.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, []);
  async function localExport() {
    const connection = getActiveJournal();
    if (!connection) return;
    try {
      const snapshot = await exportJournalSnapshot(connection, createPrivateAttachmentDirectory());
      const archive = sealArchive(passphrase, encodeSnapshot(snapshot));
      await writeBackupFile(new TextEncoder().encode(JSON.stringify(archive)));
      const fileCount = snapshot.files.filter((file) => file.hex !== null).length;
      const message = `${LOCAL_EXPORT_LABEL} ${snapshot.tables.length} tables and ${fileCount} attachment files are in the encrypted file.`;
      await recordBackupAttempt(connection, { channel: "local", status: "prepared", message, contentSha256: archive.contentSha256 });
      setMessage(message);
      await reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The local export was not created.");
    }
  }
  async function localRestore() {
    const connection = getActiveJournal();
    if (!connection) return;
    try {
      const bytes = await readBackupFile();
      if (!bytes) {
        setMessage("No local export file is on this device. Nothing was restored.");
        return;
      }
      const archive = JSON.parse(new TextDecoder().decode(bytes)) as Parameters<typeof openArchive>[1];
      const snapshot = decodeSnapshot(openArchive(passphrase, archive));
      await restoreJournalSnapshot(connection, snapshot, createPrivateAttachmentDirectory());
      const message = "The local export was restored. Google Drive was not used.";
      await recordBackupAttempt(connection, { channel: "local", status: "completed", message, contentSha256: archive.contentSha256 });
      setMessage(message);
      await reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The restore failed. Current data was not replaced.");
    }
  }
  async function driveBackup() {
    const connection = getActiveJournal();
    const result = inspectDriveConfig({ clientId: null, accessToken: null });
    const text = !result.ready && result.missing === MISSING_DRIVE_CLIENT
      ? result.message
      : "Google Drive did not receive a file.";
    if (connection && !result.ready) {
      await recordBackupAttempt(connection, { channel: "drive", status: "not-transferred", message: text });
    }
    setMessage(text);
    await reload();
  }
  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      <ScreenHeader title="Backup and restore" subtitle="The journal stays available offline." />
      <InformationNotice>Google Drive needs GOOGLE_OAUTH_CLIENT_ID and an access token for scope https://www.googleapis.com/auth/drive.file. Neither is configured, so the Drive button cannot upload.</InformationNotice>
      <EmptyState title="Last backup" message={last} />
      <SearchField accessibilityLabel="Recovery passphrase" onChangeText={setPassphrase} placeholder="Recovery passphrase" value={passphrase} />
      <PrimaryButton label="Save local encrypted export" onPress={() => { void localExport(); }} />
      <SecondaryButton label="Restore the local export" onPress={() => { void localRestore(); }} />
      <SecondaryButton label="Back up to Google Drive" onPress={() => { void driveBackup(); }} />
      <SupportingText>An automatic backup is not scheduled. The recovery passphrase is not stored on the device, and Google Drive has no client id.</SupportingText>
      <SupportingText>{message}</SupportingText>
    </ScreenContainer>
  );
}
