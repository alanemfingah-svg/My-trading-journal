# Chart engine

The 75 source views stay in `src/analytics/source-registry.ts`. A chart is executed by `factsForChart` and `chartFromFacts`, then drawn by `ChartFigure`.

Week and month charts use the source `groupBy` grain. Week labels are ISO weeks of the stored civil date. The Notion timezone is unknown, so a week label is not claimed as exact Notion parity. Month labels are the civil `YYYY-MM`.

Net PnL is still Gross minus Fees, and only when both operands exist. Amounts with no stored currency are summed and keep a null currency. Two explicit currencies are not summed. An unlabeled amount is not added to an explicit currency. A cumulative line stops at the first currency change instead of adding across currencies.

`relation_contains` without a page id still requires an account and a model. A selected account, model, symbol, session, or run on a screen is applied as well. The filter is not dropped.

Money is not summed with SQLite `SUM`, because that uses binary floating point. The decimal sum stays in `decimal.js`. `loadFacts` selects only the columns a chart needs and does not read the formula cache.

`src/analytics/chart-matrix.test.ts` compares every source id with an expected series for one synthetic fixture, and also checks the cumulative, week, month, position, and account win-rate figures by hand. Screens that show source charts subscribe to journal changes. A newer load replaces an older one. Closing the database and opening it again rebuilds the chart from the stored trades.

`~DIU` is not a measure or a group on any of the 75 charts. It stays blocked in the formula engine and does not become a number.

There is no Reports destination in the navigation registry. The Chart tab lists all 75 charts. Dashboard, Journal, Account, Model, Symbol, Session, Backtesting, and Finance Tracker show the source charts for their dimension.
