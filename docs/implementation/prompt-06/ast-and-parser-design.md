# AST and parser

`parseFormula` returns a versioned tree. Node kinds used by the 423 expressions are literal, property reference, unary, binary, comparison, logical, conditional, call, method, list, let, and unresolved.

A property node keeps the display phrase for reading and the collection and property ids from the token that matched it. Two properties with the same name in different collections stay different nodes.

`[SUI` and the other source ids are matched from the catalog, not from a handwritten rewrite.

`~DIU` becomes an unresolved node. The parser does not substitute Direction (`qkpT`).

The parser does not emit SQL and does not interpolate a formula into JavaScript.
