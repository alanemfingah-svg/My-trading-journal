# Finance Tracker

`createFinanceAccount` stores a name, a three-letter currency, and an optional opening amount. No row is seeded. Balance is opening amount plus incomes minus expenses plus transfers in minus transfers out. `current_balance` is not read. Mixed or missing currency is not summed and is not converted.

The Finance Tracker screen can create an account and draws `financeSeries`. Trading Net PnL is not an input.
