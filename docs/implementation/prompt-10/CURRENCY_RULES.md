# Currency rules

No exchange rate is added in this prompt.

A trade's result currency is `backtest_trade_inputs.result_currency` when that row exists. Trading accounts and live trades have no verified currency column. An unknown currency stays unknown.

Sums, averages, extremes, profit factor, expectancy, and cumulative curves run inside one explicit currency. Two currencies produce `unavailable` or a null chart bucket, not a converted total.

The finance tracker dollar format is display only. Current Balance (`RJAH`) is not calculated and is not shown as a trading result.

`decimal.js` and `canonicalize` own the stored numbers. SVG `Number` values are coordinates in `layout.ts` and are not written back.
