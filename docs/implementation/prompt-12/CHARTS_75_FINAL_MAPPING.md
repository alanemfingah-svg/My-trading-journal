# 75 source charts

`docs/implementation/prompt-12/CHARTS_75_TEST_MATRIX.json` is the mapping produced from `SOURCE_CHARTS`.

Counts: 75 ids, 51 column, 19 donut, 5 line. Every spec is `renderable`. Source type is kept. A donut of signed values is drawn as bars and the source type stays donut.

`=mCk` uses the recovered ratio: closed trades whose Actual RR marker is not zero, wins are marker greater than zero, rounded to two decimal places of the ratio. Lookup win-rate charts use three decimal places. This is not the exact-marker-1 win rate and not exact Notion parity.

The live Notion view `view://e0d32844-b64c-822d-aca6-08f51284e2fd` (Cumulative) was read. Its `relation_contains` filters on Account and Model are `{"type":"exact"}` with no page id. The same shape is in the export. The local filter requires an account and a model, and uses the screen selection as the current-page target. It does not drop the filter and does not pick an arbitrary page.

RJAH is Finance Tracker balance, not trading Net PnL.
