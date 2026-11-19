# Chart data sources

Trade charts read `loadFacts`. Net PnL is Gross minus Fees when both exist. The formula cache is not the chart value.

Hour uses a time in the stored entry. A date-only trade is excluded. Weekday uses the stored civil date. The Notion timezone is unknown.

Multi-value groups use the stored junctions: `confluences__live_trades`, `key_levels__live_trades`, `tp_management__live_trades`, `trades__entry_signal`, `trades__market_conditions`, `trades__sl_management`. A trade contributes to each linked value. Those groups are not summed into one total.

Finance charts read `loadFinanceBalances`.
