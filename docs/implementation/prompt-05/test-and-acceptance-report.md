# Test and acceptance report

Automated checks run in this environment:

- `npx tsc --noEmit` passed.
- `npx expo lint` passed.
- `npx vitest run` passed: 11 files, 30 tests.

Covered behavior:

- Foundation migration SQL still creates no business table and no REAL column.
- `001_foundation` and `002_canonical_business` apply in order and a second run does not duplicate versions.
- 75 collections, 423 formulas, 3,924 edges, 60 functions, 16 automations, 24 actions, 309 views, 69 templates, 5 unresolved relations, and 1 unresolved formula containing `~DIU`.
- A trade cannot point at a missing account. Type `Challenge` is rejected and `Challange` is accepted.
- Account create, edit, and restricted delete. A decision review does not write outcome or net PnL.
- Distinct trade ids for one account type, and a thrown error when two currencies are added.
- Body, muted, button, and disabled contrast stay at or above 4.5:1.

Not run, and not claimed:

- Android emulator, SQLCipher inside an Android binary, TalkBack, and the hardware back gesture. No `adb` binary is available.
- Formula execution, chart rendering, and automation playback.
- A production restore.

Web preview screenshots, when captured, are browser renders. They are not native Android evidence. The preview cannot open the private database, so configuration saves were verified in the in-memory SQLite tests rather than in the browser.
