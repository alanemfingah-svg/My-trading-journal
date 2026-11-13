# Progress ledger

## Completed

- Phase A: sealed migrations 001–003 were not edited. Isolated introspection from Prompt 06 still holds for 002: 147 tables, 0 views, 60 junctions, 203 foreign-key rows, 0 REAL columns. Migration 004 is additive.
- Notion read of collection `ae732844-b64c-83ac-bc3d-877f1583856a` and template page `7ad32844-b64c-83b1-b088-01f45c33c9c5`. No save, no button, no row created.
- Domain, repository, four-stage screen, summary refresh, and tests.

## Decisions

- Net PnL, Outcome, and the other trade formulas are calculated for display and are not written into the formula columns.
- Classification reads `MB>A` only when the stored decimal is exactly 1, -1, or 0.
- Reopen is not offered.
- Currency stays unknown. Notion's dollar number format is not treated as USD.
- Deletion is refused while a decision review, lesson, timeline, or after-action row exists.

## Tests

`npx tsc --noEmit`, `npx expo lint`, and `npx vitest run` (15 files, 48 tests before the export test) passed on this branch.

## Limitations

Workspace timezone, `~DIU`, the three missing relation targets, template tokens MXIZ and dUXA, 420 partial formulas, SQLCipher on a device, TalkBack, and an APK remain open.
