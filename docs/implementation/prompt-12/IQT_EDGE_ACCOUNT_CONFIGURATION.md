# IQT Edge

Migration `007_psychology_finance_sync` inserts the provider row `IQT Edge`. It is not an account type. Account types stay Live, Evaluation, Backtest, and Challange.

`createConfiguration` can store `provider_id`, `currency`, and `initial_balance` on `trading_accounts`. The operational test creates a synthetic Live account with provider `provider-iqt-edge`. No real account is added. No password or login id is stored.
