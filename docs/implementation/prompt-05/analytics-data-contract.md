# Analytics data contract

Prompt 05 prepares queries and identifiers. Prompt 10 calculates summaries and charts. Prompt 06 executes formulas.

`listTradeIds` returns distinct trade ids for one account, an account type, or every account. Open and Closed stay filters. Joins do not duplicate a trade. The query does not add money.

`sumMoneyIfSameCurrency` uses `addMoney` and throws when currencies differ. There is no per-account currency column. Consolidated money totals are therefore unavailable. Count queries may still run. A labelled comparison of separate currencies is a later presentation, not a false total.

`subscribeJournalChanges` receives `record.created`, `record.updated`, and `record.deleted` after a configuration transaction commits. There is no remote realtime channel.

The five principal trading charts stay distinct source views: Cumulative, Daily, Weekly, Monthly, and R/R. Total Balance remains the Finance Tracker donut, not a trading chart. All 309 view identities stay in `source_view`. Equity curve, profit factor, and expectancy are not implemented and are not labeled as Notion source.

`exports/analytics-data-contract.json` matches `src/domain/analytics-contract.ts`.
