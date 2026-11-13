# Test results

Commands run on this branch:

- `npx tsc --noEmit` passed
- `npx expo lint` passed
- `npx vitest run` passed: 21 files, 86 tests

New tests cover sealing, tamper, wrong key, truncation, swapped attachment id, plaintext migration, interrupted migration, provider count, WebView host policy, Treasury parsing, stale cache, and favorites.

Provider tests use fixtures. They do not call TradingView, Dukascopy, Finlogix, Myfxbook, Barchart, ForexFactory, or the Treasury host.
