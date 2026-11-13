# Test and parity plan

Tests use synthetic fixtures in the unit-test database. They do not write the owner's Notion workspace or the owner's journal file.

Where a numeric expected value would require a personal trade, the test checks structure and semantics and records the expected-value comparison as not yet verified. Nothing in this plan claims parity has been achieved.

## Formula parsing

- Parse all 423 expressions without `eval`.
- `Trading / Research / !p` parses and keeps the unresolved token `~DIU`. Evaluation returns an unresolved result, not a guessed number.

## Dependency order

- `Net PnL` is scheduled after Gross PnL and Fees.
- `Outcome` is scheduled after Actual RR and Max RR reached.
- `Backtest?` is scheduled after the account relation and `Accounts.Type`.
- A fixture with a planted cycle fails the build rather than dropping an edge. The id-based graph, including cross-database formula edges, has no cycle.
- A same-database name match is not accepted when the token's collection id differs.
- `empty(0)` is true, matching the official Notion rule. A zero is not coerced into a non-empty value.
- `week()` is the ISO week. `day()` is Monday=1 through Sunday=7. `#Day` remains `formatDate` with `dddd`.

## Exact decimal

- `Gross PnL-Fees` for inputs `10.10` and `0.10` is `10.00` canonical text.
- A value such as `0.1` plus `0.2` does not use binary floating point.
- SQLite `REAL` is rejected as the authoritative column type for Gross PnL, Fees, and Net PnL.

## Nulls

- Empty Gross PnL or empty Fees follows the source operator. The test records Notion's result once it is confirmed on a synthetic pair. Until then the assertion is "the engine does not coerce empty to zero unless the expression says so."

## Dates

- `#Day` of a known Wednesday fixture is `Wednesday` when the format token is `dddd`.
- `#Duration in Minutes` uses `dateEnd` minus `dateStart` in minutes, matching `dateBetween(Entry / Exit Date.dateEnd(), Entry / Exit Date.dateStart(), "minutes")`.

## Relations and rollup

- A limit-1 relation rejects a second target.
- A no-limit relation stores several junction rows and preserves position.
- The five unresolved targets have no foreign key.
- Task-Tags rollup count equals the number of linked tasks in the fixture.

## Outcome, backtest, drawdown

- Outcome for a synthetic Actual RR above zero and a Max RR ratio of at least 0.9 follows the first matching branch of the source formula.
- Actual RR values `2`, `-0.5`, and `0` are stored. The column does not reject them.
- `Backtest?` is true only when the related account type is `Backtest`.
- Drawdown uses the Advance Report expression from the catalog. The test fails if that expression is replaced.

## Reports and automations

- Save Yearly Report creates one row when the account has no report whose created time is in the current year, and no row when one exists.
- Deposit of `0` or an empty amount inserts nothing and shows the invalid-amount path.
- Withdrawal above the source `!Current Balance` inserts nothing.
- A thrown error after a withdrawal insert rolls the transaction back.
- Daily, Monthly, and Yearly report buttons do not create a page.
- Done creates one habit record. !Done removes today's link and leaves the habit row.

## Templates and migration

- The Trades form default Status is `Open` and the default title path used by the template is `Trade`.
- The New Trade action title `Trade #` is covered separately.
- Migration from an empty foundation database creates only the tables in the approved package and can be applied twice without duplicate rows.
- The reference seed is idempotent and writes no reading progress.
