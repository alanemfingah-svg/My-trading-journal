# Relation graph

215 relation properties and 1 rollup are represented individually in `exports/relation-graph.json`.

Verification date: 2026-11-13. Relation rows are `[AUDIT EXPORT]`. The three missing targets were rechecked on 2026-11-13 in the signed-in session and through the Notion API. `[DIRECTLY VERIFIED IN NOTION UI]` for the absence check. `[UNRESOLVED]` for the mapping.

## Cardinality

A Notion `limit` of 1 stays one. A null limit stays "no explicit limit". It is not relabeled many-to-many.

| Cardinality label | Count |
| --- | ---: |
| at most one on the source, no explicit limit on the target | 82 |
| no explicit limit on the source, at most one on the target | 48 |
| no explicit limit on either side | 80 |
| unresolved target | 5 |

## SQLite representation

- Source limit 1 and a resolved target: a nullable foreign key on the source table.
- No explicit limit: a junction table with `source_id`, `target_id`, and `position`, unique on the pair.
- Unresolved target: keep the source property and the missing collection id. Do not create a stand-in table and do not attach the relation to a database that only shares a display name.
- Deletion behavior is `[TECHNICAL RECOMMENDATION]`. The source export does not declare `ON DELETE`. Lookup targets should restrict deletion. Optional links may set null. Junction rows may be removed without deleting the trade or the lookup row.

## Finance and trading accounts

`trading_accounts` is the SQLite table for Notion `Accounts` (`3f532844-b64c-8360-8457-078c86896fbc`). `finance_accounts` is the SQLite table for Notion `FinanceTracker / Accounts` (`1dd32844-b64c-8332-b29b-87b796bcd2a5`). No foreign key connects them.

## Missing targets

| Source database | Property | Property target id | Status |
| --- | --- | --- | --- |
| Symbols | Market Direction | `3f0a8f99-d332-45d9-981d-403040854a4c` | TARGET_SCHEMA_NOT_IN_WORKSPACE |
| Symbols | psychology | `aa6688a3-b329-42db-b550-f02248683b78` | TARGET_SCHEMA_NOT_IN_WORKSPACE |
| Models | Trading Plan | `2279a196-6e7d-80e1-970c-000b14c0f4cd` | TARGET_SCHEMA_NOT_IN_WORKSPACE |
| Models | Market Direction | `3f0a8f99-d332-45d9-981d-403040854a4c` | TARGET_SCHEMA_NOT_IN_WORKSPACE |
| Models | psychology | `aa6688a3-b329-42db-b550-f02248683b78` | TARGET_SCHEMA_NOT_IN_WORKSPACE |

`Psychology Tracker` (`e4f32844-b64c-83b1-8a90-87cf619cacfc`) is a real database and is not the target named `psychology`.

## Rollup

`Task-Tags DataBase.Tasks` aggregates `count` of `title` through relation property `swnF`. The Android value is computed. It is not an editable count.

## Reciprocal relations

Where the export stored `reverseProperty` and `reversePropertyId`, the graph keeps both. A missing reverse id on an unresolved target stays null.
