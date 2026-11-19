import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex } from "@noble/hashes/utils.js";

import type { SqlConnection } from "../database/types";

export async function recordChange(
  connection: SqlConnection,
  input: { readonly entity: string; readonly entityId: string; readonly operation: string; readonly payload: unknown; readonly tombstone?: boolean; readonly at?: string },
): Promise<void> {
  const previous = await connection.get<{ version: number | null }>(
    "SELECT MAX(version) AS version FROM local_change_log WHERE entity = ? AND entity_id = ?",
    [input.entity, input.entityId],
  );
  const version = Number(previous?.version ?? 0) + 1;
  const payloadHash = bytesToHex(sha256(new TextEncoder().encode(JSON.stringify(input.payload))));
  await connection.run(
    `INSERT INTO local_change_log (id, entity, entity_id, operation, version, changed_at, payload_hash, sync_state, tombstone)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'local', ?)`,
    [crypto.randomUUID(), input.entity, input.entityId, input.operation, version, input.at ?? new Date().toISOString(), payloadHash, input.tombstone ? 1 : 0],
  );
}
