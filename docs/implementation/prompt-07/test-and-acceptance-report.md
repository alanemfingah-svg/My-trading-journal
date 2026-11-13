# Tests

`npx tsc --noEmit` and `npx expo lint` completed with no errors. `npx vitest run` passed 16 files and 49 tests, covering the previous suites plus the trade tests: property coverage, open create, Net PnL and break-even classification, rollback, stale edit, close, refused reopen, junction uniqueness, account filters, refused delete, double submit, and 1,000 inserted trades listed without duplicate ids.

These tests run on Node with an in-memory SQLite database. They are not a device test. SQLCipher, TalkBack, hardware back, and an APK were not exercised. The web preview was not used as proof of Android behavior. A save stays disabled when the private database is closed.
