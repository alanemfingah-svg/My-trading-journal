# Sync readiness

`local_change_log` stores entity, id, operation, version, time, payload hash, sync state, and tombstone. `recordChange` runs inside the same transaction as the business write in configuration, finance, and decision review. The payload hashed for those calls is the field set already stored, not a key.

`compareRevisions` merges distinct fields and conflicts when the same field differs or a tombstone meets an edit. Nothing is overwritten silently.

No public server and no PC app are created. The phone remains usable alone.
