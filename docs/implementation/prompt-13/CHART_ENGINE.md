# Chart engine

The 75 source views stay in `src/analytics/source-registry.ts`. A chart is executed by `factsForChart` and `chartFromFacts`, then drawn by `ChartFigure`.

Week and month charts use the source `groupBy` grain. Week labels are ISO weeks of the stored civil date. The Notion timezone is unknown, so a week label is not claimed as exact Notion parity. Month labels are the civil `YYYY-MM`.

Net PnL is still Gross minus Fees, and only when both operands exist. Amounts with no stored currency are summed and keep a null currency. Two explicit currencies are not summed. An unlabeled amount is not added to an explicit currency. A cumulative line stops at the first currency change instead of adding across currencies.

`relation_contains` without a page id still requires an account and a model. A selected account, model, symbol, session, or run on a screen is applied as well. The filter is not dropped.

Money is not summed with SQLite `SUM`, because that uses binary floating point. The decimal sum stays in `decimal.js`. `loadFacts` selects only the columns a chart needs and does not read the formula cache.

`src/analytics/chart-matrix.test.ts` compares every source id with `expectedSeries` for one synthetic fixture, and also checks the cumulative, week, month, position, and account win-rate figures by hand. The same test mounts `ChartFigure` for every id. A column emits `rect` marks, a donut emits arc paths, and a line emits `circle` points. An empty population emits the text state and no shape. A zero column emits a baseline rect of height 0. A null emits no bar. Hours P/L keeps its zero in the series. No Android emulator is present on this machine. A stored trade edit is reloaded for all 75 ids: the 20 net charts that had a number change from 9 to 3, and the other 55 keep the same points. Closing the database and opening it again reproduces those 75 results. The screen components subscribe to journal changes, but those screens were not opened.

`~DIU` is not a measure or a group on any of the 75 charts. It stays blocked in the formula engine and does not become a number.

There is no Reports destination in the navigation registry. The Chart tab lists all 75 charts. Dashboard, Journal, Account, Model, Symbol, Session, Backtesting, and Finance Tracker show the source charts for their dimension.
