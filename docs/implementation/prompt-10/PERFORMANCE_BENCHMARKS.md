# Performance

Environment: Node v22.23.4, `node:sqlite` in memory, Vitest, Linux. This is not a phone frame-time measurement.

The timed section is `loadFacts` for the live population, `populationReport`, and one count-by-day series. Inserts are not included.

| Trades | Milliseconds |
| ---: | ---: |
| 100 | 2 |
| 1,000 | 17 |
| 10,000 | 144 |
| 50,000 | 507 |

Amounts stay text. The query joins the existing backtest-link index and does not add a migration. No extra index was added: these timings did not show a sequential scan problem that a new index would need to fix, and the joins already have primary keys on `trade_id`.

An earlier run in the same environment recorded 4, 21, 172, and 735 ms. The table is the later isolated Vitest run. Both are the same query path. Neither is a device frame time.
