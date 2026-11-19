# Automatic refresh

`publishJournalChange` runs after the SQLite commit and increments `dataRevision`. Chart cache keys include view id, population, period, account, model, currency, and revision. There is no second persistent cache. Reopening the database reads SQLite again.

Each chart lists `dependsOn`. `chartsAffectedBy` returns the charts whose dependency includes the changed table.

Internet feeds use `planResourceRefresh` and `refreshTreasury`. A stale Treasury cache refreshes only when online. Offline does not call the network. An error keeps the previous cache when one exists and does not invent a row. External providers are not fetched.
