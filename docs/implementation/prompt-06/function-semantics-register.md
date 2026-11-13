# Function semantics

The inventory has 60 functions. The earlier 59-function list is not restored. Each function has an interpreter case and a non-error smoke call in `engine.test.ts`.

| Status | Meaning |
| --- | --- |
| documented-example-verified | A published Notion example passes |
| partial | The call runs on a typed value. Null, timezone, or rounding parity is not fully established |

Documented examples that pass: `empty(0)`, `empty("")`, `empty([])`, `empty(false)` is false, `week(parseDate("2023-01-02")) = 1`, `day(parseDate("2023-07-10")) = 1`, `date(parseDate("2023-07-10")) = 10`, `round(-0.6) = -1`, `divide(5, 10) = 0.5`.

`false` is not treated as empty. A missing number is not coerced to zero; arithmetic returns `missing-number`. A non-boolean condition returns `unsupported-truthiness` except an empty condition, which is treated as false and marked inferred.

`format` of a one-item list returns that item's text. That is what `Backtest?` needs. Joining several items is partial. `formatNumber` only changes display text. It does not convert currency. `style` wraps a value and does not change the number inside it.

`sqrt` uses decimal.js. The official `sqrt(7)` example looks like a JavaScript float. This engine does not claim those trailing digits.

The machine-readable register is `exports/function-runtime-registry.json`.
