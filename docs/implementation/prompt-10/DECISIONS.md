# Decisions

React Native SVG 15.16.0 is the drawing library because Expo SDK 58 documents that version. A higher chart kit was not added.

The 75 source ids are preserved. A chart is drawn only when its exported filter list is empty and its measure and group are known. Applying `relation_contains` without a target id would have been a guess.

Signed Net PnL donuts are drawn as bars. A pie would hide the sign.

Live, run membership, and the source Backtest? account type are three predicates. The formula column is not written to force them together.

Net PnL is computed from gross and fees in the analytics read. The cached formula column is not the source of the chart.

Cumulative curves without an initial capital are labeled cumulative Net PnL.

Expectancy of an incomplete closed set is `partial`, with the excluded count, rather than a silent average of every closed trade.

No analytics migration was added. Existing primary keys and the run-link index cover the joins that were measured.

GitHub Actions uses `actions/checkout@v7` and `actions/setup-node@v7` with Node 22, which matches the Expo SDK 58 minimum of 22.13. The workflow runs `npm ci`, `tsc`, `expo lint`, and Vitest. It does not build an APK and does not use secrets.
