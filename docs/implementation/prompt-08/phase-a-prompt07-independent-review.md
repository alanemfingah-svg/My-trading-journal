# Prompt 07 review

An independent read of the journal code found eight defects. All eight were corrected on this branch:

1. Single relations such as Session were saved but omitted from the read model and the fingerprint.
2. An edit did not reload the fingerprint, so the next save was rejected.
3. An empty fingerprint skipped the stale-save check.
4. A blank review row was inserted and then blocked deletion.
5. A missing Actual RR compared as text and could show a loss branch.
6. `formatDate` left the tokens H and Y unchanged.
7. Impossible dates such as 2026-02-31 and times such as 99:99 were accepted.
8. The journal list stopped at the oldest 50 rows.

Sealed migrations 001, 002, and 003 were not rewritten. Migration 004 was not rewritten.
