import { useEffect, useState } from "react";

import { LOCAL_EXPORT_LABEL, sealArchive } from "../backup/archive";
import { inspectDriveConfig } from "../backup/drive";
import { latestBackup, recordBackupAttempt } from "../backup/log";
import { getActiveJournal } from "../database/active-journal";
import { EmptyState, InformationNotice, PrimaryButton, ScreenContainer, ScreenHeader, SearchField, SecondaryButton } from "../design-system/components";
import { SupportingText } from "../design-system/text";

const MISSING_DRIVE_CLIENT = "GOOGLE_OAUTH_CLIENT_ID";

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
      const archive = sealArchive(passphrase, new TextEncoder().encode(JSON.stringify({ label: LOCAL_EXPORT_LABEL })));
      await recordBackupAttempt(connection, { channel: "local", status: "prepared", message: LOCAL_EXPORT_LABEL, contentSha256: archive.contentSha256 });
      setMessage(LOCAL_EXPORT_LABEL);
      await reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The local export was not created.");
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
      <SecondaryButton label="Back up to Google Drive" onPress={() => { void driveBackup(); }} />
      <SupportingText>{message}</SupportingText>
    </ScreenContainer>
  );
}
