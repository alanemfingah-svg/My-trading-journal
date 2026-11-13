# Formula dependency analysis

Revision 03-R, 2026-11-13. The Prompt 03 graph matched property names inside each formula's own database. That graph is superseded. Property names are not globally unique: 98 names occur in more than one collection, including Status, Name, Account, Type, and Date. The previous edges are not an implementation source.

## Identity

Every dependency now comes from a `formula2.code` `fpp` token. Each token carries a property id and a collection id. `[AUDIT EXPORT]` from `docs/source-audit/exports/notion-sources.json`. A name is not used as the identity.

`exports/formula-dependencies.json` schema version `prompt-03r` contains the edges. `exports/formula-catalog.json` repeats the token list on each formula as `tokenReferences`.

## Graph

| Measure | Count |
| --- | ---: |
| Formulas | 423 |
| Unique token edges | 3924 |
| Same-database edges | 1604 |
| Cross-database edges | 2320 |
| Formula-to-formula edges | 613 |
| Unresolved edges | 1 |
| Ambiguous edges | 0 |
| Edges whose relation target collection is absent | 0 |
| Independent formulas | 102 |
| Dependent formulas | 321 |
| Longest formula chain | 4 formulas |
| Cycles, including cross-database | 0 |

Independent means the formula does not reference another formula. It may still reference manual fields, relations, or the unresolved token. Dependent means it references at least one formula property, in its own collection or another collection.

The longest chain is four formula properties. Calculation order follows those edges. A formula is not evaluated before the formula properties it tokens.

## What the name match got wrong

The previous file had 1,674 edges, all labeled `same_database_name_match`, and no cross-database edges.

71 of those edges do not correspond to a same-database token:

- 33 bound a local property because the same name also exists on the related collection that the token actually identifies.
- 38 matched a name that appears in the expression text, including text inside quotes, without a same-database token for that property.

The one same-database token the name matcher could not bind is `~DIU`. It remains unresolved. It was not assigned to `Direction`.

## `~DIU`

`Trading / Research / !p` (`Ax[v`) contains three tokens for property `~DIU` on collection `86532844-b64c-8322-9611-070f3874c7e0`. The live schema has 12 properties and does not contain `~DIU`. The expression stays `ifs([~DIU]=="🔥 High",3,[~DIU]=="⭐ Medium",2,[~DIU]=="🤔 Low",1,0)`. The formula is not executable.

## Cross-database reads

A token whose collection id differs from the formula's collection is a cross-database dependency. Notion reaches that property through a relation, `map`, `filter`, or `current`. The edge records the target collection id from the token. It does not guess which relation was used when several relations could lead there.

No formula token points at the five relation properties whose target collections are missing. Those relations still have no target schema. Their absence is a relation blocker, not a hidden formula edge.

## Rollup

The only rollup is `Task-Tags DataBase.Tasks` (`dMbS`). An edge whose target type is `rollup` is marked `rollup`. The count is computed from relation `swnF`. It is not an input.

## Order

1. Manual numbers, text, dates, selects, and status values.
2. Relations, using the cardinality in `relation-cardinality.json`.
3. The Task-Tags count rollup.
4. Formulas in dependency order. `Net PnL`, `#Day`, `#Duration in Minutes`, and `Backtest?` read inputs and, for `Backtest?`, `Accounts.Type`.
5. `Outcome`, which reads the manual Actual RR value and `Max RR reached`.
6. Statistics formulas that cross into `Trades` and `System Setting`.
7. `style`, `format`, `formatDate`, and `formatNumber` after the values they wrap.

`!p` stays out of the executable order until `~DIU` is identified.
