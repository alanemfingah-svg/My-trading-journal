const forbidden = new Set(["key", "secret", "password", "token", "masterkey", "privatekey"]);

export function inspectPairingOffer(payload: unknown, now: string): { readonly ok: true; readonly offerId: string; readonly expiresAt: string } | { readonly ok: false; readonly reason: string } {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return { ok: false, reason: "The offer is not a pairing record." };
  const record = payload as Record<string, unknown>;
  for (const name of Object.keys(record)) {
    if (forbidden.has(name.toLowerCase().replace(/[^a-z]/g, ""))) return { ok: false, reason: "A pairing offer cannot carry a key or a durable secret." };
  }
  if (typeof record.offerId !== "string" || record.offerId.length < 8) return { ok: false, reason: "The offer has no one-time identifier." };
  if (typeof record.expiresAt !== "string" || record.expiresAt <= now) return { ok: false, reason: "The offer is expired." };
  if (typeof record.deviceName !== "string" || record.deviceName.trim() === "") return { ok: false, reason: "The offer has no device name." };
  return { ok: true, offerId: record.offerId, expiresAt: record.expiresAt };
}

export type FieldRevision = { readonly field: string; readonly value: string; readonly version: number; readonly tombstone?: boolean };

export function compareRevisions(local: readonly FieldRevision[], remote: readonly FieldRevision[]): { readonly status: "merge" | "conflict"; readonly fields: readonly string[]; readonly reason: string } {
  const remoteByField = new Map(remote.map((item) => [item.field, item]));
  const conflicts: string[] = [];
  const merged: string[] = [];
  for (const item of local) {
    const other = remoteByField.get(item.field);
    if (!other) {
      merged.push(item.field);
      continue;
    }
    if (item.value === other.value && !item.tombstone && !other.tombstone) continue;
    if (item.tombstone || other.tombstone || item.value !== other.value) conflicts.push(item.field);
  }
  for (const item of remote) {
    if (!local.some((entry) => entry.field === item.field)) merged.push(item.field);
  }
  if (conflicts.length > 0) return { status: "conflict", fields: conflicts, reason: "The same field changed on both sides, or a deletion meets an edit. Nothing is overwritten." };
  return { status: "merge", fields: merged, reason: "Distinct fields can merge. No field is overwritten silently." };
}
