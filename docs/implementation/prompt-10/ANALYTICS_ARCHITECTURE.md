# Analytics architecture

| Layer | Module | Responsibility |
| --- | --- | --- |
| Source data | `src/analytics/load-facts.ts` | Reads trade rows, account type, labels, run link, phase, snapshot hash, and result currency. Amounts stay text. |
| Population | `src/analytics/population.ts` | Live, run membership, and source Backtest? are separate predicates. |
| Metrics | `src/domain/backtest-metrics.ts` | Pure decimal metrics shared by backtesting and the screens. |
| Aggregation | `src/analytics/series.ts` | Turns facts into a report and chart series. |
| Time | `src/analytics/periods.ts` | Calendar buckets from the recorded date. |
| Contracts | `ChartData`, `PopulationReport`, `ChartSourceSpec` | Status, unit, currency, included and excluded counts. |
| Rendering | `src/charts/layout.ts`, `src/charts/ChartFigure.tsx` | Screen coordinates only. |
| Presentation | Dashboard, journal, configuration editors, backtesting, bias review, finance tracker, Chart tab | Calls the same functions. |

Screens do not reimplement win rate or net. A journal change publishes `subscribeJournalChanges`, and the panels reload. There is no second persistent analytics cache.

`tradingSummary` still returns counts and the owner-requested win-rate extension. Money stays unset there because a trading account has no verified currency column. The analytics panel adds the decimal report beside it.
