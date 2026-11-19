# Backtesting regression

`selectPopulation` still defines live as not a run member and not a Backtest account. Run membership is the link table. `Backtest?` remains the account type. A trade id is loaded once.

The existing backtest repository tests were not rewritten. They ran in the same Vitest suite.
