# Analytics and the 75 charts

`SOURCE_CHARTS` is built by mapping every `chart` view in `view-catalog.json`. The analytics test requires 75 ids, 2 renderable charts, and 73 unavailable charts, and it requires each spec to equal `mapSourceChart`.

Each filtered chart now names its own property ids and operators in the reason. The relation filters in the export are `relation_contains` with a value type `exact` and no page id. They are not applied.

`=mCk` stays unavailable. `RJAH` stays the Finance Tracker balance and is not drawn as Net PnL. The two renderable Trades charts remain Accounts and Models, and a signed source donut is still drawn as bars while the source type stays donut.

SQLite timings from the existing benchmark, re-run on this branch: 100 trades 4 ms, 1,000 trades 16 ms, 10,000 trades 129 ms, 50,000 trades 421 ms. These are in-memory Node timings, not Android frame times.
