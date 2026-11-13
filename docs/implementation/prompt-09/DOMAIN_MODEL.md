# Domain model

Four objects stay separate.

## Study

An application extension. It holds the title, objective, hypothesis, optional model, symbol, and timeframe, the rules text, an IANA time zone, a phase (`exploratory`, `in-sample`, `out-of-sample`, `validation`), an optional reporting currency, and an optional initial capital. Nothing is filled with a personal value.

## Run

One execution of a study. Creating it copies the study into `snapshot_json` and stores the SHA-256 of that text. Later edits of the study do not change the snapshot. Status is `Running`, then `Paused`, `Completed`, or `Abandoned`. A finished run is not restarted. Starting again creates a new run with `parent_run_id`.

In-sample and out-of-sample runs need a start and an end. A new run is refused when its calendar period overlaps the opposite phase of the same study.

## Observation

An admissible opportunity on a running or paused run. `taken` requires exactly one trade, created in the same transaction. `skipped` refuses a trade. The skip reason may be empty. Equal timestamps sort by `observed_at` then the observation id.

## Trade

The canonical `trades` row. `backtest_trade_link` is the experiment membership. A live, evaluation, or challenge account cannot be linked. A Backtest account is optional because the app does not create one. Until an account of type Backtest is selected, the source formula `Backtest?` stays unchecked. The link still keeps the trade out of the live journal.

Deleting the trade through the journal is refused while the link exists. Removing the observation deletes the link and the trade in one transaction. A finished run keeps its observations.
