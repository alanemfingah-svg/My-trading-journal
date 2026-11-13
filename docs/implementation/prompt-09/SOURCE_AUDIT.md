# Source audit

Read on 13 November 2026 from Notion, without editing a page and without querying trade rows.

## Source

| Item | Identity | Role |
| --- | --- | --- |
| Menu spelling | `Backtesing` | Sidebar link. The page title is Backtesting. |
| Page | `df832844-b64c-824f-8bd9-8120adc3c8c7` | Navigation page under Trading & Performance. |
| Inline database | `db032844-b64c-832d-b63e-81968e4c24f6`, title Vue de Trades | The Trades collection, not a new database. |
| Trades collection | `ae732844-b64c-83ac-bc3d-877f1583856a` | The only trade store. |
| Page instruction | “When logging backtests, select an Account with Account Type > Backtest.” | Account type, not a separate trade table. |
| `Backtest?` | formula `vb>f` | `Account.map(current.Type).format() == "Backtest"`. Not a stored checkbox. |
| `MB>A` | number | Actual RR achieved: W(+1), L(-1), BE(0). Manual. |
| `}u<f` | formula | Net PnL = Gross PnL - Fees. |
| Views on that page | Backtest `2e832844-b64c-8203-aeaa-08c7ab070767`, Open `a0f32844-b64c-8338-bf39-88a45ae7a40e`, Backtest Gallery `69432844-b64c-8396-9110-882e1a26c2f3` | Each filters formula `Backtest?` to true. Open also filters Status Open. |
| Prices | none | No Entry Price or Exit Price property. |
| Study, run, observation | none | No source collection uses those names. |

The 68 Trades views and the chart pages were not redrawn. Their identifiers stay in the Prompt 03 reconstruction. Prompt 10 renders charts.

## Already in the app

`trades` and its relations, the formula engine, the four-stage journal, and private screenshots. The formula column `trades.backtest` is not written. Journal filters that ask for backtests use the account type, and this prompt also excludes run-linked trades from the live list.

## Extension

`backtest_study`, `backtest_run`, `backtest_observation`, `backtest_trade_link`, and `backtest_trade_inputs`. The last table holds optional price inputs. Those inputs are not Notion properties. A calculated gross is written into the existing Gross PnL column only when `applyCalculatedGross` is explicit.

## Gaps

The workspace time zone of Notion is still unknown. Dollar number format is display formatting, not a currency code. No exchange rate exists in the source.
