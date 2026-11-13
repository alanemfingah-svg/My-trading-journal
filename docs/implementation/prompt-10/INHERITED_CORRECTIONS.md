# Inherited corrections

## 1.1 Backtest? and run membership

Origin: Prompt 09 decision and Prompt 10 requirement.

Inspected: `listTrades`, `tradingSummary`, `selectPopulation`, `loadFacts`.

The source formula stays "account type is Backtest". It is not written. A run link is a separate predicate. Live SQL and the live population exclude both a Backtest account and a run link. A trade with a run and a non-Backtest account is a run trade and is absent from live. The same id is not returned twice.

Tests: `separates the source formula from run membership` and `counts a run trade once`.

## 1.2 Prompt 09 metrics

Inspected: `backtest-metrics.ts`, `runReport`, the run screen.

Already present: observations, taken, skipped, take rate, open, closed, classes, win rate, net, profit factor, expectancy, drawdown, by symbol, timeframe, and session.

Added to the shared layer and the run screen: average gain, average loss, average fees, best trade, worst trade, by model, trade timeline, observation timeline. Sample coverage is the included and excluded counts on partial results. Currency limits are the mixed-currency unavailable state. Frozen parameters are the snapshot hash. Phase is on the run.

## 1.3 In-sample and out-of-sample

Inspected: `phases`, `periodsOverlap`, study period fields, run phase.

Phases remain exploratory, in-sample, out-of-sample, and validation. Overlap uses calendar-day bounds and does not treat a missing endpoint as overlap. The run screen shows the phase. A label is not treated as proof of an independent sample. The analytics panel can filter on the run phase.

## 1.4 Snapshot

Inspected: `snapshotOf`.

Keys are written in sorted order. Two studies with the same fields produce the same hash. Editing a study does not rewrite an existing run snapshot; `updateStudy` does not touch `backtest_run`. The test `writes calculated gross only after confirmation and keeps the snapshot stable` checks the hash and the key order.

## 1.5 Calculated price

Inspected: `calculatedGross`, `recordObservation`, the opportunity form.

The form now collects entry, exit, signed quantity, multiplier, and result currency, and previews the result. Gross PnL is copied only when the toggle is on and every input is present. A missing multiplier stays `incomplete_inputs`. The unconfirmed path stores the inputs and leaves gross null. Tested.

## 1.6 Prompt 08 evidence

No evidence code was changed. Files are still not encrypted. The private directory is not encryption. Annotations do not modify originals. Screenshots stay optional. Nothing here treats a screenshot as a market price or invents a thumbnail. The Android picker and device checks remain open for the device prompt.
