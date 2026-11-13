# Validation

- A study title is required. The time zone must be accepted by `Intl` as an IANA name. `UTC` is accepted. The Notion workspace zone is not assumed.
- Calendar dates reject impossible days such as 31 February. Times past 23:59 are rejected. A date is not turned into an invented UTC instant.
- In-sample and out-of-sample periods need both ends, and the end cannot precede the start. Overlap uses the calendar day, so a date and a same-day time overlap.
- A taken observation without a trade is refused. A skipped observation with a trade is refused.
- A non-Backtest account is refused. No account is created.
- Structural snapshot text is written once.
- An empty or mismatched study fingerprint is refused. Closing a trade also requires the current fingerprint.
- A finished run is not deleted and does not lose observations.
- A run that still has an observation or a trade is not deleted.
- Journal deletion of a linked trade is refused.
