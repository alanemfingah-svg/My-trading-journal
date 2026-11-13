# Prompt 09 — Backtesting

The Backtesting destination is the menu item whose source label is `Backtesing`. The Notion page titled Backtesting (`df832844-b64c-824f-8bd9-8120adc3c8c7`) shows the existing Trades collection filtered by the formula `Backtest?`. It does not contain a study, a run, or an opportunity collection.

This prompt adds an application extension on top of that page:

- a study stores the protocol;
- a run freezes that protocol;
- an observation records an admissible opportunity as taken or skipped;
- a taken observation creates one row in the existing `trades` table and links it to the run.

No market history is downloaded. No personal trade is seeded. Migrations 001 through 005 are unchanged. Migration `006_backtesting` is additive.

Charts for these metrics belong to Prompt 10.
