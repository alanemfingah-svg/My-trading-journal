# Migration plan for the next implementation prompt

This prompt does not run these packages. Each package is independently verifiable. A package starts only after the packages it reads exist.

Foundation limits stay open through all of them: SQLCipher is unverified on a device, no APK exists, backup encryption stays disabled, and Google Drive is not connected.

## Package A — Provenance tables

Objective: add `source_database` and `source_property` only.

Source: `exports/database-inventory.json` and `exports/property-register.json`.

Tables: `source_database`, `source_property`.

Tests: every collection id and property id from the inventory round-trips. No business table is created.

Acceptance: 75 collection ids and 848 property ids are stored. `Empty_DB` is recorded with a null business table.

## Package B — Reference lookups with no trade formulas

Objective: create lookup tables whose rows are definitions, not user trades.

Databases: Markets, Bias, Note Type, Books Categories, Book Authors, Resources Categories, Resources Type, System Setting, Habits Setting.

Dependencies: Package A. No unresolved relation target is required.

Acceptance: tables migrate, foreign keys inside this set match the relation graph, and the app opens with empty user data.

## Package C — Trading accounts and transactions

Objective: `trading_accounts` and `trading_transactions`.

Source properties include Type with the stored options `Live`, `Evaluation`, `Backtest`, and `Challange`.

Dependencies: Package A.

Acceptance: a transaction row references only `trading_accounts`. `finance_accounts` does not exist yet and is not referenced.

## Package D — Trade inputs

Objective: `trades` manual columns and resolved limit-1 foreign keys to accounts, symbols, and models once those tables exist. Unresolved relations are skipped, not invented.

Dependencies: Packages A and C, plus the lookup tables a foreign key points at.

Formulas are not calculated yet.

Acceptance: Gross PnL and Fees are decimal text. Actual RR accepts values other than -1, 0, and 1. There is no backtest column.

## Package E — Formula runtime

Objective: parser, decimal interpreter, and the functions used by the critical trade formulas.

Dependencies: Package D columns and Package C account type.

First formulas: `Net PnL`, `#Day`, `#Duration in Minutes`, `Backtest?`, then `Outcome`.

`!p` is excluded until `~DIU` is resolved.

Acceptance: the tests in `test-and-parity-plan.md` pass on synthetic rows. Styled output is not numeric.

## Package F — Remaining relations and the rollup

Objective: the 60 junctions and the inverse mappings in `exports/relation-cardinality.json`, plus the Task-Tags count rollup. Do not create a junction whose `createTable` flag is false.

Dependencies: both verified sides of each reciprocal pair. Skip the five unresolved targets. For a one-sided relation, implement the known side and leave the opposite maximum unenforced.

Acceptance: `Trades.Account` and `Accounts.Live Trades` share one foreign key. A limit of 1 cannot store two targets. The rollup count matches a fixture.

## Package G — Derived statistics and reports

Objective: statistics databases and Daily, Weekly, Monthly, and Yearly report tables, then the formulas that filter `Live Trades`.

Dependencies: Packages D, E, and F, plus `System Setting`.

Acceptance: a formula that names `Setting.first()` reads the setting row. Report rows are not created by merely opening a report.

## Package H — Automations

Objective: the 16 services in `exports/automation-catalog.json`.

Dependencies: the tables each action writes. Deposit and withdrawal wait for Packages C and the account amount fields. Save-report waits for Package G. Done and !Done wait for habits tables.

Acceptance: invalid withdrawal inserts nothing; a failed write rolls back; save-report does not create a second report for the same period.

## Package I — Templates and views

Objective: form defaults from `exports/template-catalog.json` and queries from `exports/view-catalog.json`.

Dependencies: the tables and formulas a view aggregates. The Total Balance chart waits for `finance_accounts` and its Current Balance formula.

Unresolved template relations `MXIZ` and `dUXA` are omitted.

Acceptance: charts render only rows that exist locally. Duplicate view names stay distinct.

## Package J — Reference seed

Objective: run the versioned seed in `exports/reference-catalog-mapping.json`.

Dependencies: book, author, quote, and resource tables.

Acceptance: rerunning the seed does not duplicate rows and does not write reading progress. Covers stay absent until files are copied on purpose.

## Package K — Finance domain

Objective: the `finance_*` tables and their formulas, including `outAmout` under its source spelling.

Dependencies: Package A and Package E. No dependency on `trades`.

Acceptance: finance balances are computed from finance rows only.

## Explicitly out of these packages

Business data is not seeded. Google Drive OAuth is not created. An APK is not built. PR #1 and PR #2 are not merged. Notion is not modified.
