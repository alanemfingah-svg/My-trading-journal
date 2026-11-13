# Dependency runtime

The graph is the corrected export `formula-dependencies.json`. Counts checked by the engine test:

- 3,924 edges
- 1,604 same-database edges
- 2,320 cross-database edges
- 613 formula-to-formula edges
- 0 cycles
- 102 formulas with no formula dependency
- 321 formulas with formula dependencies
- Longest chain: 4

A node is a collection id plus a property id. Names are not the identity. The runtime still tracks a visiting set so a future cycle becomes `circular-dependency` instead of unbounded recursion.

`formulasAffectedBy` walks the edges in reverse. Changing one property yields the formulas that depend on it, including through other formulas. Relation targets that are still unresolved are not given invented tables. If evaluation reaches one, the result is an unresolved dependency, not an empty success.
