# Source to SQLite mapping

`exports/source-to-sqlite-mapping.json` lists every source database, the proposed table, every column, every junction, and the source property id for each.

The mapping was not applied. `src/database/migrations.ts` still contains only `schema_migrations` and `app_settings`.

## Naming

- The table name is a readable slug. `Accounts` becomes `trading_accounts`. `FinanceTracker / Accounts` becomes `finance_accounts`. `Transactions / Database` becomes `trading_transactions`.
- The column name is a readable slug of the source property name. The source property id stays on the column record and is the stable identity.
- `Empty_DB` has `"sqliteTable": null`.

## Column classes

| Source type | SQLite |
| --- | --- |
| title, text, select, status, url, multi_select, date, created time | TEXT |
| checkbox | INTEGER |
| number | TEXT canonical decimal |
| formula | cache column, not an input; numeric caches are decimal text |
| rollup | computed count |
| relation, limit 1, target exists | nullable foreign key on that property; not unique unless the reciprocal is also limit 1 |
| relation, no explicit limit, reciprocal is limit 1 | inverse of that foreign key; no second table |
| relation, no explicit limit on both verified sides | one shared junction |
| relation, reciprocal property absent | foreign key or junction for the known side only; opposite maximum unresolved |
| relation, target collection absent | metadata only; `createTable` false |
| file | link to the existing private attachment store |
| button | no column; the automation catalog owns the behavior |

## Provenance

`source_database` and `source_property` are the change-detection layer. A future Notion audit compares ids. It does not overwrite the Android model because a display name changed.

## Indexes

Each table indexes `source_page_id`. Foreign keys and the trade date, status, and account columns are the first query indexes when the tables are created. The exact index list for charts is the set of fields named by `exports/view-catalog.json`.
