# Views and dashboards

The earlier export stopped at 250 views. The signed-in session was read again without that cap. 309 `collection_view` records were returned, and every one of them carries a collection pointer. 59 of those records were absent from the 250-row export. Evidence: `[DIRECTLY VERIFIED IN NOTION UI]`, 2026-11-13.

| Type | Count |
| --- | ---: |
| table | 96 |
| chart | 75 |
| list | 59 |
| gallery | 56 |
| board | 18 |
| calendar | 3 |
| timeline | 2 |

149 views have at least one property filter. Filters, sorts, group settings, chart config, and visible property ids are stored per view id in `exports/view-catalog.json`. Two views with the same name remain different rows.

Every one of the 75 collections has at least one view, including `Empty_DB` (14 views) and `Trades` (68 views).

## Source chart family

These are source charts, not proposed charts. The free-plan chart quota is not an Android limit.

### Cumulative

- `e0d32844-b64c-822d-aca6-08f51284e2fd` on `Trades`: line chart, group `day`, aggregation `sum` of `}u<f`. Resolved properties: Entry / Exit Date (Trades), Net PnL (Trades), Account (Trades). Cumulative flag: True.

### Daily

- `33832844-b64c-83aa-8791-8850f4eda57e` on `Trades`: column chart, group `day`, aggregation `sum` of `}u<f`. Resolved properties: Entry / Exit Date (Trades), Net PnL (Trades), Account (Trades). Cumulative flag: False.
- `d3a32844-b64c-8247-a56a-08c63cce62e5` on `Trades`: line chart, group `day`, aggregation `sum` of `MB>A`. Resolved properties: Entry / Exit Date (Trades), Actual RR achieved: W(+1), L(-1), BE(0) (Trades), Account (Trades). Cumulative flag: None.

### Weekly

- `46032844-b64c-82cc-a325-8856b0358bd1` on `Trades`: column chart, group `week`, aggregation `sum` of `}u<f`. Resolved properties: Entry / Exit Date (Trades), Net PnL (Trades). Cumulative flag: None.
- `5f932844-b64c-83c1-a8ae-88c12576aba4` on `Trades`: line chart, group `week`, aggregation `sum` of `MB>A`. Resolved properties: Entry / Exit Date (Trades), Actual RR achieved: W(+1), L(-1), BE(0) (Trades), Account (Trades). Cumulative flag: None.

### Monthly

- `53e32844-b64c-8329-bc8d-08abf4b33160` on `Trades`: column chart, group `month`, aggregation `sum` of `}u<f`. Resolved properties: Entry / Exit Date (Trades), Net PnL (Trades), Account (Trades). Cumulative flag: None.

### R/R

- `04d32844-b64c-83ea-a532-8854b8702c25` on `Trades`: line chart, group `day`, aggregation `sum` of `MB>A`. Resolved properties: Entry / Exit Date (Trades), Actual RR achieved: W(+1), L(-1), BE(0) (Trades), Account (Trades). Cumulative flag: None.

### Total Balance

This chart was outside the original 250-row export.

- `69532844-b64c-8248-a57b-083f6130b2b6` on `FinanceTracker / Accounts`: donut chart, group `exact`, aggregation `sum` of `RJAH`. Resolved properties: Current Balance (FinanceTracker / Accounts). Cumulative flag: None.

The collection pointer is `FinanceTracker / Accounts`. The summed property `RJAH` is that database's `Current Balance` formula. It is not a trading-account balance.

## Android mapping

Each view becomes a query over local rows: the source filter, the source aggregation, the source date bucket, and the source series. Empty results render an empty state. No production chart is fed with synthetic trades. A chart that is only a proposed improvement is not part of this catalog.
