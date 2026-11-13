# Prompt 03 — Notion data model reconstruction

This directory is the forensic reconstruction and the implementation blueprint for the Android journal. It is not an implementation.

Branch: `cursor/notion-data-model-310c`, based on foundation commit `45be847`.

Revision 03-R corrected the relation storage and replaced name-matched formula edges with property-id edges. Read `review-gate-03R.md` before the earlier pages. The package is ready for owner review. It is not approved for business-schema implementation. No collection is marked complete, `~DIU` is unresolved, and three relation targets are unresolved.

## What was verified

- 75 collections and 848 properties from the audit schema.
- 423 formula expressions, with `~DIU` rechecked in the live Trading / Research schema.
- 215 relations and 1 rollup. The three missing targets were requested again and still have no schema.
- 16 automations and 24 actions, read from the stored definitions and not executed.
- 69 template pages, opened without creating rows.
- 309 views, past the earlier 250-row stop, each joined to a collection.
- Reference books, authors, the quote, and resource category and type joins. Personal reading progress was excluded.

## What was not done

- No business SQLite table, migration, formula implementation, automation, screen, seed, or APK.
- No edit to `docs/source-audit/` or to the application source.
- No change to Notion.
- PR #1 and PR #2 were not merged. PR #2 has no reported GitHub checks.

## Foundation limits that remain

SQLCipher has not been verified in an Android binary. No APK has been built. Backup encryption is disabled. The cryptographic tests were JavaScript tests. Google Drive OAuth does not exist and Drive was not accessed.

## How to read the package

1. `review-gate-03R.md` for what survived review and what was corrected.
2. `database-coverage-matrix.md` for the 75 collections.
3. `canonical-data-model.md` and `source-to-sqlite-mapping.md` for the future tables.
4. `relation-graph-analysis.md` for cardinality and the missing targets.
5. `formula-engine-specification.md` and `formula-dependency-analysis.md` for calculation.
6. `automation-behavior-specification.md`, `template-reconstruction.md`, and `view-and-dashboard-specification.md`.
7. `reference-catalog-mapping.md` for the seed that was specified and not run.
8. `migration-plan.md` and `test-and-parity-plan.md` for the next prompt.
9. `unresolved-items-and-risk-register.md` and `evidence-index.md`.

The JSON exports are the exhaustive records. The markdown explains the decisions and points at those records.

## Evidence labels

`[DIRECTLY VERIFIED IN NOTION UI]`, `[VERIFIED IN NOTION SCHEMA]`, `[AUDIT EXPORT]`, `[REPOSITORY EVIDENCE]`, `[INFERRED]`, `[TECHNICAL RECOMMENDATION]`, `[NOT SPECIFIED]`, `[UNRESOLVED]`, `[BLOCKED]`.
