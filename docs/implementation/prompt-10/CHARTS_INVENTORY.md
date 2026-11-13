# Chart inventory

Source chart types in the 75 views:

| Source type | Count |
| --- | ---: |
| column | 51 |
| donut | 19 |
| line | 5 |

Aggregations seen on those views:

| Aggregation | Count |
| --- | ---: |
| sum of Net PnL `}u<f` | 27 |
| sum of Max RR `jmBO` | 16 |
| count | 15 |
| missing aggregation (`results_reducer`, usually `%Win Rate` `=mCk`) | 13 |
| sum of Actual RR marker `MB>A` | 3 |
| sum of Finance Tracker Current Balance `RJAH` | 1 |

Ten charts also stack by Account `Dj<V`. Two line charts set `axisCumulative`.

No histogram, scatter, heatmap, candlestick, or waterfall view is in the export. Those renderers were not added.

Coverage measured from `mapSourceChart`:

| Category | Count |
| --- | ---: |
| Source charts identified | 75 |
| Configurations reread | 75 |
| Charts mapped | 75 |
| Charts with a local renderer | 2 |
| Unavailable with a reason | 73 |
| Untreated | 0 |

The two renderable charts are the unfiltered Trades donuts "Accounts" (`dca32844-b64c-839a-9f84-0848ebc28798`) and "Models" (`15d32844-b64c-82f9-af1f-08911c647d19`). Both sum Net PnL. Signed values are drawn as bars so a loss is not a pie slice. The source type remains `donut` on the spec.
