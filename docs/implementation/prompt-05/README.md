# Prompt 05 — Canonical domain schema

This package turns the reconciled Prompt 03-R source model into a local SQLite schema, a trading configuration surface, and an analytics contract. It does not calculate formulas, run automations, draw charts, seed personal activity, or produce an APK.

The parent commit is Prompt 04 `8b8227eeb3db3711ae24cd382d1743662d1d99d1` on `cursor/journal-design-system-310c`. This work lives on `cursor/journal-domain-schema-310c`.

Machine-readable exports are in `exports/`. Narrative files in this directory describe the same decisions. `scripts/generate-canonical-schema.mjs` regenerates the migration and the mapping exports from the Prompt 03-R JSON. Do not edit the generated SQL by hand.

Evidence for the source counts remains in `docs/source-reconstruction/prompt-03/exports/`. Prompt 05 did not modify Notion.
