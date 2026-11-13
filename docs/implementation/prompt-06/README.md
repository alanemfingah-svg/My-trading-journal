# Prompt 06 — Formula compatibility engine

This prompt adds a local Notion-formula compatibility layer for the recovered Trader's Master Journal expressions. It does not render charts, create trades, or change Notion.

The engine lives in `src/calculations/formula/`. Screen components do not evaluate formulas.

## What is verified

- All 423 recovered expressions parse.
- 422 compile because every called function is in the 60-function inventory and the property tokens come from stable collection and property ids.
- One formula stays blocked: Trading / Research `!p` (`Ax[v`) because of the unresolved token `~DIU`.
- Net PnL (`}u<f`, `Gross PnL-Fees`) evaluates `10.50 - 0.25` to the decimal string `10.25`.
- The Maximum Profit branch of Outcome (`[SUI`) evaluates to the source styled text for a synthetic win at full R.
- Documented Notion examples for `empty(0)`, `empty("")`, `empty([])`, `empty(false)`, ISO `week`, `day`, `date`, `round(-0.6)`, and `divide(5, 10)` pass against the help page read on 2026-11-13.

## What is not verified

Compilation is not Notion output parity. Null behavior is not established for every function. The workspace timezone was not read. `formatDate` token `L`, multi-item `format`, `sqrt` trailing digits, and datetime display remain partial.

## Layout

| Path | Role |
| --- | --- |
| `src/calculations/formula/parse.ts` | Tokenizer and parser |
| `src/calculations/formula/evaluate.ts` | Interpreter |
| `src/calculations/formula/compile.ts` | Catalog compiler |
| `src/calculations/formula/cache.ts` | Derived-result cache |
| `src/calculations/formula/metrics.ts` | Consolidated win-rate extension |
| `src/database/migrations.ts` | Additive migration `003_formula_cache` |
| `docs/implementation/prompt-06/` | This documentation |
