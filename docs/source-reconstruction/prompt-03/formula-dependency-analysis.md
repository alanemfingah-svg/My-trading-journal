# Formula dependency analysis

`exports/formula-dependencies.json` contains one directed edge for each same-database property name that a formula expression uses. The match is longest-name-first, outside quoted strings, and it does not treat a formula as depending on itself.

Verification date: 2026-11-13. The edges are `[INFERRED]` from the verified expression text and the verified property names. They are not a second copy of the expressions.

## What the graph shows

- 423 formulas are nodes.
- One formula, `Trading / Research / !p`, has an unresolved property token `~DIU`.
- Same-database formula-to-formula edges were searched for cycles. The search found none.
- Cross-database references appear as names such as `current.Net PnL` inside a formula whose database is not Trades. Those names are real dependencies on the related row. The edge list records the source formula and the matched name when that name exists in the same database. A name that exists only on the related database is still visible in the original expression and must be implemented with the relation, not dropped.
- `Setting.first()` is a cross-database read of `System Setting`. Report and statistics formulas that mention it depend on that configuration row.

## Calculation order

1. Manual numbers, text, dates, selects, and status values.
2. Relations.
3. The one rollup, `Task-Tags DataBase.Tasks`.
4. Formulas that read only manual fields and relations. `Net PnL`, `#Day`, `#Duration in Minutes`, and `Backtest?` are in this group. `Backtest?` also needs `Accounts.Type`.
5. `Outcome`, which reads the manual Actual RR number and `Max RR reached`.
6. Statistics formulas that filter `Live Trades` and read `Net PnL`, `Backtest?`, and `System Setting`.
7. Styled display formulas after the numbers they wrap.

A formula is not implemented before every property it names exists. `!p` is not implemented until `~DIU` is identified.

## Circular dependencies

No same-database formula cycle was found. If a later audit finds one, it is reported and left intact. It is not broken by deleting an edge.
