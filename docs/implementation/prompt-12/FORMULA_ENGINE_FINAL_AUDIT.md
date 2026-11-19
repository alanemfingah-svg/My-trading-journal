# Formula audit

`src/calculations/formula/engine.test.ts` expects 423 expressions, 422 compiled, and one blocked property `Ax[v` because the expression contains `~DIU`.

A Notion search for `~DIU` returned no page. It is not treated as Direction. The engine does not emit a number for that reference.

`empty(0)`, `empty("")`, and `empty([])` stay true. `empty(false)` stays false. `week()` of 2023-01-02 is ISO week 1. The 60 function calls in that test return a non-error value for the documented examples.

`FORMULA_PARITY_MATRIX.json` records each catalog expression. Compiled does not mean exact Notion parity. `}u<f` is the verified subtraction.
