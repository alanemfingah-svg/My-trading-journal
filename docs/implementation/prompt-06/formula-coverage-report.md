# Formula coverage

| Stage | Count |
| --- | --- |
| Expressions loaded from the catalog | 423 |
| Parsed | 423 |
| Type-checked to the token-and-function inventory | 422 |
| Executable on a synthetic empty record without throwing | 422 |
| Semantic parity verified against a golden case | 2 formulas, plus documented function examples |
| Partially compatible | 420 |
| Blocked | 1 |

The blocked formula is collection `86532844-b64c-8322-9611-070f3874c7e0`, property `Ax[v`, token `~DIU`. Direction was not substituted.

The two formula golden cases are Net PnL `}u<f` and the Maximum Profit branch of Outcome `[SUI`. The other 420 compiled formulas keep their source text and can be evaluated, but their outputs were not compared with Notion. An empty-record run only proves they return a typed value or a structured error.

No formula was dropped. No formula was replaced with a familiar trading formula.
