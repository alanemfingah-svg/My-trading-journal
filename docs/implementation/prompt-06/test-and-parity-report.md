# Tests and parity

Commands run on this branch:

- `npx tsc --noEmit`
- `npx expo lint`
- `npx vitest run`

The final suite is 14 files and 39 tests. `npx tsc --noEmit` and `npx expo lint` completed without errors.

Formula tests cover:

- Parsing all 423 expressions.
- Blocking only `Ax[v`.
- The documented `empty`, `week`, `day`, `date`, `round`, and `divide` examples.
- One non-error call for each of the 60 functions.
- Net PnL `10.50 - 0.25 = 10.25`.
- Outcome Maximum Profit on a synthetic closed win.
- Evaluation of all 422 compiled formulas against an empty synthetic record.
- Cache miss on a new dependency version and deletion on invalidation.
- Consolidated win rate: 50.00 with one break-even excluded, and unavailable when the denominator is zero.
- 10,000 Net PnL evaluations in 36 ms on this machine. That batch is the measured figure. Separate SQLite timings for 1, 100, and 1,000 records with cross-database joins were not taken. Correctness was not relaxed for speed.

Parity is limited to the cases above. A passing typecheck is not formula parity. A parsed formula is not a verified formula.
