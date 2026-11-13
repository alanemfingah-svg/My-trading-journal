# Phase A — Prompt 05 audit

Parent commit: `0b6d2f13bbb898a1e1829f93b18b9b73f6f6ca32`.

Migration `002_canonical_business` was not edited. Its SQL was loaded into an isolated memory database and inspected with `sqlite_master` and `PRAGMA`.

## Measured objects in migration 002

| Object | Count |
| --- | --- |
| Tables | 147 |
| Views | 0 |
| Non-internal indexes | 220 |
| Tables whose names contain `__` | 60 |
| Other tables | 87 |
| `PRAGMA foreign_key_list` rows | 203 |
| `REAL` columns | 0 |

The 87 non-junction tables are 74 source-collection tables, `decision_review`, and 12 metadata tables (`schema_migration_seal`, `schema_extension`, `source_collection`, `source_property`, `source_view`, `source_template`, `source_automation`, `source_rollup`, `formula_definition`, `formula_dependency`, `formula_function`, `unresolved_relation`).

`Empty_DB` has no physical table. There is no `trading_accounts__live_trades` junction. `trades` still has an `account` foreign key, so Trades.Account and Accounts.Live Trades remain one relationship. There is no `market_direction` table and no `trading_plan` table. The psychology business table is `psychology_tracker`, which is not the unresolved collection `aa6688a3-b329-42db-b550-f02248683b78`.

## Foreign keys

The generator's relation-mapping count remains 82. The physical constraint count is 203:

- 120 rows from 60 junction tables, two parents each.
- 83 rows on ordinary tables.

The extra column constraint beyond the 82 mappings is `decision_review.trade_id`, the owner-requested extension. That is one relationship, not a second copy of a source relation. No correction to migration 002 was required.

## Additive cache migration

`003_formula_cache` creates `formula_result_cache` and one index. It does not alter 001 or 002. The migration runner still seals each version and rolls back a failed transaction. Formula results are not written into manual source columns.

## Configuration and theme

Account types still include Live, Evaluation, Backtest, and the source spelling Challange. The missing Trading Plan relation is not mandatory. The warm Prompt 04 palette and the existing navigation destinations were not changed for this engine.

## Limitations left open

SQLCipher on a native Android binary, an APK, TalkBack, hardware back, production backup encryption, Google Drive OAuth, the three missing relation targets, `~DIU`, and empty report-formula behavior are not solved here.
