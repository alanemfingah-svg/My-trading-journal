# Decisions

1. The protocol tables are an application extension. The Notion page is a filtered view of Trades. The extension is not described as a source database.
2. Simulated trades use `trades` plus `backtest_trade_link`. There is no second trade table.
3. Run membership is the experiment link. The source formula `Backtest?` stays the account-type formula and is not written. A non-Backtest account cannot be linked. A missing account is allowed and leaves the formula unchecked.
4. Live journal queries exclude run links. The default summary also excludes account type Backtest, so an unlinked Backtest-account trade does not inflate the home numbers. Asking for that account type still returns it.
5. Price inputs live in `backtest_trade_inputs`. They are not named as Notion properties. Calculated gross replaces Gross PnL only when the caller sets `applyCalculatedGross`. The screen does not set it.
6. A missing decimal input is incomplete. It is not replaced with zero.
7. A missing currency is excluded and makes a money total partial or unavailable. The study currency is not copied onto the trade.
8. In-sample and out-of-sample runs need closed calendar periods and must not overlap the opposite phase.
9. Finished runs are kept. Empty unfinished runs can be deleted only inside a transaction that re-checks the status.
10. No new dependency was added. `decimal.js` and `@noble/hashes` were already in the app.
