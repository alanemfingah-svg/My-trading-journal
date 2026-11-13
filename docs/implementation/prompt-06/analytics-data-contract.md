# Analytics data contract

Prompt 06 does not draw charts. The 309 view identities and 75 chart configurations stay in `source_view`. Duplicate names stay separate. `Total Balance` remains a Finance Tracker chart.

Future screens that should receive calculation results in their own context:

- Dashboard
- Journal
- Account details
- Models
- Backtesting
- Bias Review
- Reports
- Session analysis
- Symbol analysis
- Finance Tracker
- Decision-quality review

Rendering those views remains Prompt 10. This prompt does not replace that inventory with five charts.

After a local record is committed, dependents are invalidated or recalculated from local data. There is no live market feed and no remote calculator. The UI work that refreshes each screen is later. The cache and dependency walk are the mechanism those screens will call.

`src/domain/analytics-contract.ts` from Prompt 05 remains the summary boundary: execution class, financial result, and decision quality are separate, and mixed currencies throw.
