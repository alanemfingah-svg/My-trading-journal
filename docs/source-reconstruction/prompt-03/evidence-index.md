# Evidence index

Verification date: 2026-11-13.

| Claim | Label | Where it was checked |
| --- | --- | --- |
| 75 collections, 848 properties, 423 formulas, 215 relations, 1 rollup, 16 automations, 24 actions | `[AUDIT EXPORT]` | `docs/source-audit/exports/` |
| Foundation commit `45be847` contains only `schema_migrations` and `app_settings` | `[REPOSITORY EVIDENCE]` | `src/database/migrations.ts` on `cursor/notion-data-model-310c` |
| PR #2 is open, mergeable, and has no reported checks or reviews | `[REPOSITORY EVIDENCE]` | GitHub pull request 2 |
| 309 view records, 59 beyond the 250-row export, filters on 149, 75 charts | `[DIRECTLY VERIFIED IN NOTION UI]` | signed-in `syncRecordValues` for `collection_view` |
| Every view's collection pointer joins to one of the 75 collections | `[DIRECTLY VERIFIED IN NOTION UI]` | `format.collection_pointer` |
| `~DIU` is absent and still referenced by `!p` | `[DIRECTLY VERIFIED IN NOTION UI]` | collection `86532844-b64c-8322-9611-070f3874c7e0` |
| Market Direction, Trading Plan, and psychology ids have no readable record | `[DIRECTLY VERIFIED IN NOTION UI]` and Notion API 404 | sync, page chunk, and `notion-fetch` |
| 69 template blocks opened; 21 have bodies; 48 are empty | `[DIRECTLY VERIFIED IN NOTION UI]` | template page ids from the audit, read as blocks |
| Resource category and type joins | `[DIRECTLY VERIFIED IN NOTION UI]` | resource, category, and type pages |
| Book titles, page counts, authors, and the quote | `[DIRECTLY VERIFIED IN NOTION UI]` | book and author pages; reading progress excluded |
| Total Balance donut sums FinanceTracker Current Balance | `[DIRECTLY VERIFIED IN NOTION UI]` | view `69532844-b64c-8248-a57b-083f6130b2b6` |
| SQLite table shapes and the formula interpreter | `[TECHNICAL RECOMMENDATION]` | this directory |
| 3,924 formula edges from `fpp` tokens, 0 cycles across databases, 71 rejected name matches | `[AUDIT EXPORT]` | `formula2.code` in `notion-sources.json`; revision 03-R |
| 147 relationships and 72 unresolved opposite cardinalities | `[AUDIT EXPORT]` | `relation.limit` and `relation.property` |
| What Notion does when a save-report formula returns empty | `[UNRESOLVED]` | button not executed |

The signed-in browser session was used read-only. No Notion page, property, formula, view, template, or automation was saved or run.

Application source files were not edited. No business migration, seed, or APK was created.

## Artifact list

Narrative documents are in `docs/source-reconstruction/prompt-03/`. Machine-readable exports are in `docs/source-reconstruction/prompt-03/exports/`.

JSON files were parsed with Python's `json` parser after they were written.
