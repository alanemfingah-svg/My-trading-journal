# Refresh tests

`src/prompt12-operational.test.ts` creates a synthetic account, model, symbol, and trade in a temporary SQLite file, publishes the change after the write, reloads facts, edits the trade, deletes it, closes the connection, and reopens the file.

The same test saves a finance account and an expense, then checks the balance after reopen. It also saves two decision reviews and reads them after reopen.

`src/market-intelligence/refresh.ts` is tested for a stale refresh, a fresh cache, offline, an error response, and external resources that must not be fetched.
