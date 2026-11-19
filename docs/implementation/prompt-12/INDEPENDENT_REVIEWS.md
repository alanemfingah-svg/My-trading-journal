# Independent reviews

Eight read-only reviews read the working tree. Material findings were fixed on this branch.

| Review | Result | Fix |
| --- | --- | --- |
| Charts and refresh | The chart screen did not pass the selected account or model into the relation filter, and overlapping loads could finish out of order. | The screen has account and model fields, and a load token drops a stale result. |
| Formulas | No material defect. `~DIU` does not become a number. | None. |
| Journal, backtest, finance populations | No material defect in the separation of live, backtest, and finance. | None. |
| Cryptography | No material defect in AES-GCM, AAD, or the 1/5/10/20 MB seal tests. | None. |
| Market providers | A failed Treasury fetch could not be retried, and a stale refresh asked for the next page. | The button forces a new fetch of page 1. An automatic retry still waits while the last error is set. |
| Psychology | The lesson was not reloaded, and saving a trade could delete a structured review. | The reader returns the lesson. A blank legacy save keeps `document_json`. An empty structured save deletes the row so it does not block trade deletion. |
| Sync | Configuration delete did not write a tombstone. | Delete runs in the same transaction as the change log. |
| Adversarial | The same review and refresh defects, plus a finance event that named only the account, and a partial configuration update that cleared omitted fields. | Finance publishes the movement and both transfer accounts. An update writes only the fields that were sent. |

A trade counted in several confluence groups is stated on the chart. Those groups are not added into one total. Cumulative order stays off when the groups are not dates.
