# Test results

Commands run on this branch after the review fixes:

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | Passed, no errors |
| `npx expo lint` | Passed after the dependency-array warning was removed |
| `npx vitest run` | 19 files, 79 tests, all passed |

Node reported the experimental SQLite warning. That warning is from the runtime, not a failed test.

The analytics file covers the 309 ids, the 75 chart ids, live versus run versus source Backtest?, win rate, mixed currency, partial expectancy, partial extremes, cumulative net, invalid dates, ISO week, empty geometry, calculated gross confirmation, snapshot key order, and the SQLite timings.

No device or TalkBack run was part of this suite.
