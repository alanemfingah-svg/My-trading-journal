# Chart mapping

`src/analytics/map-source-chart.ts` is the mapping. `src/analytics/source-registry.ts` is the generated result and is checked against the catalog in `src/analytics/analytics.test.ts`.

A chart is renderable only when all of these hold:

- it is on the Trades collection;
- its filter list is empty;
- the measure is count, Net PnL, the Actual RR marker, or Max RR;
- the group is one verified single-value column (account, model, symbol, session, timeframe, position, type of trade, order type, title, or entry day).

Otherwise the status is `unavailable` and the reason is stored. The usual reasons are:

- source filters are present but their relation or status target is not a verified id, so they are not applied;
- the value is the `%Win Rate` formula `=mCk`, whose percent formatting is not treated as verified;
- the value is Finance Tracker Current Balance `RJAH`;
- the chart is not on Trades.

Many-valued relations are not grouped, because one trade would be counted once per linked row.

The Chart tab can draw the two renderable source charts on the selected local population. That population is labeled as local. It is not a substitute for a source filter.
