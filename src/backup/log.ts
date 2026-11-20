import type { SqlConnection } from "../database/types";

export async function recordBackupAttempt(
  connection: SqlConnection,
  input: { readonly channel: "local" | "drive"; readonly status: "prepared" | "completed" | "not-transferred" | "failed"; readonly message: string; readonly contentSha256?: string | null; readonly at?: string },
): Promise<void> {
  await connection.run(
    "INSERT INTO backup_log (id, channel, created_at, status, message, content_sha256) VALUES (?, ?, ?, ?, ?, ?)",
    [crypto.randomUUID(), input.channel, input.at ?? new Date().toISOString(), input.status, input.message, input.contentSha256 ?? null],
  );
}

export async function latestBackup(connection: SqlConnection): Promise<{ channel: string; createdAt: string; status: string; message: string } | null> {
  const row = await connection.get<{ channel: string; created_at: string; status: string; message: string }>(
    "SELECT channel, created_at, status, message FROM backup_log ORDER BY created_at DESC, id DESC LIMIT 1",
  );
  if (!row) return null;
  return { channel: row.channel, createdAt: row.created_at, status: row.status, message: row.message };
}
