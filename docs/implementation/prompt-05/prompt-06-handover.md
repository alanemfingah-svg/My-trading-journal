# Prompt 06 handover

Prompt 06 executes formulas. It should read `formula_definition`, `formula_dependency`, and `formula_function` rather than matching display names.

Preserved facts:

- 423 expressions, 422 resolved, one unresolved. The unresolved expression is `ifs([~DIU]=="🔥 High",3,[~DIU]=="⭐ Medium",2,[~DIU]=="🤔 Low",1,0)` on Trading / Research property `Ax[v`. The live schema has no `~DIU`. Direction `qkpT` is Buy/Sell only.
- 3,924 edges: 1,604 in the same database, 2,320 across databases, 613 formula-to-formula. Zero ambiguous edges and zero cycles. 102 independent formulas, 321 dependent, longest chain 4.
- 60 functions, including `week()` as the ISO week. `day()` is Monday=1 through Sunday=7. `date()` is the day of month. `empty(0)`, `empty("")`, and `empty([])` are true in the source notes and still need compatibility tests.
- Identifiers are `(collectionId, propertyId)`. The same property id can appear in more than one collection.

Do not evaluate a formula while a dependency is unresolved. Do not write a cache value that could be mistaken for a manual entry. Keep `compatibility_status` at `not_executed` until a test proves the function semantics, including null, invalid input, timezone, and division or median precision.

Outcome, Net PnL, Duration, `#Day`, and `Backtest?` belong to this executor. The W/L/BE marker stays a manual number. Decision review must remain unable to change those results.

The empty report formula used by an automation is still unresolved. Leave that action unimplemented.
