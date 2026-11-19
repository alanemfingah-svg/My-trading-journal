# Master completion ledger

| ID | Origin | Domain | Requirement | File | Evidence | State | Defect | Correction | Test | Result | Final |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P12-CHARTS | 10, 11, 12 | Charts | 75 charts render | src/analytics/map-source-chart.ts | view catalog and live Cumulative view | 73 were unavailable | filters had no page id | local relation scope and recovered measures | prompt12-operational.test.ts | 75 renderable, empty state works | FIXED_IN_PROMPT_12 |
| P12-REFRESH | 12 | Charts | refresh after commit and reopen | src/domain/analytics-contract.ts | in-memory listeners only | listeners died on restart | persistence is SQLite | revision plus reopen test | prompt12-operational.test.ts | file reopen kept finance and reviews | FIXED_IN_PROMPT_12 |
| P12-FORMULA | 06, 12 | Formulas | 423 expressions, ~DIU blocked | src/calculations/formula/engine.test.ts | formula catalog | one unresolved token | none new | search found no ~DIU page | engine.test.ts | 422 compiled, 1 blocked | VERIFIED_COMPLETE |
| P12-FINANCE | 12 | Finance | RJAH from operations | src/domain/finance-repository.ts | finance tables existed without currency | balance not calculated | cache column unused | currency column and operation sum | prompt12-operational.test.ts | 100 minus 40 is 60 | FIXED_IN_PROMPT_12 |
| P12-IQT | 12 | Accounts | IQT Edge provider | src/database/migrations.ts | no provider catalog | provider missing | none | seeded provider, not a type | prompt12-operational.test.ts | synthetic Live account saved | FIXED_IN_PROMPT_12 |
| P12-MARKET | 11, 12 | Market | usable within provider limits | src/market-intelligence/refresh.ts | URLs and widgets existed | refresh was manual only | no offline test | planner and Treasury refresh | prompt12-operational.test.ts | stale refreshes, offline does not fetch | COMPLETED_WITH_NATIVE_ADAPTATION |
| P12-CRYPTO | 08, 11, 12 | Files | large-file seal | src/storage/attachment-cipher.test.ts | 64 KB test | size gap | none | 1, 5, 10, 20 MB synthetic | attachment-cipher.test.ts | passed | VERIFIED_COMPLETE |
| P12-PSYCH | 12 | Psychology | score independent of PnL | src/domain/psychology.ts | decision_review existed | no structured score | none | document on the same table | prompt12-operational.test.ts | win score 1, loss score 5 | FIXED_IN_PROMPT_12 |
| P12-SYNC | 12 | Sync | change log and QR contract | src/sync/pairing.ts | no log | future PC not specified in code | none | log plus offer check | prompt12-operational.test.ts | secret offer rejected | NOT_YET_DUE |
| P12-DEVICE | 15 | Android | device Keystore and APK | none | not run | not due | none | none | none | not run | NOT_YET_DUE |
