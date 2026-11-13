# Data flow

1. The owner opens Menu, then Backtesting. The route is `/destination/backtesting`. The four tabs stay Dashboard, Journal, Chart, and Menu.
2. Creating a study writes `backtest_study` and a fingerprint. An empty or stale fingerprint cannot update or archive it. The update runs inside `BEGIN IMMEDIATE` and matches the stored fingerprint.
3. Starting a run inserts `backtest_run` as Running and freezes the snapshot.
4. Pause and resume change only the status. Finish sets Completed. A new run points at the finished one and copies the study as it is now, not by rewriting the old snapshot.
5. A skipped observation inserts one row and no trade.
6. A taken observation inserts the observation, the trade, the link, and any price inputs, then commits. A rejected account rolls the observation back.
7. The taken path opens the existing trade screen. The four stages stay Context, Execution, Risk Management, and Performance Review. Screenshots stay optional.
8. The trade screen shows the run id when a link exists.
9. Metrics are computed from the linked trades when the run screen is opened. They are not stored as a second Net PnL.
10. Comparing two runs lists the snapshot, phase, period, and time zone differences. It does not draw a chart.
