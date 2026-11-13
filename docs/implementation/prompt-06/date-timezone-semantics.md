# Dates and timezones

The Notion workspace timezone was not available through a read-only inspection in this prompt. The engine therefore requires an explicit timezone argument. Tests pass `UTC`. Source parity for zoned display stays pending until the owner confirms the workspace zone.

`now()` and `today()` use the injected clock. They do not call the system clock directly, so tests stay deterministic. Formulas that use them are time-dependent and are not treated as permanently cached.

Date-only values stay year, month, and day. They are not rewritten to a local midnight timestamp.

`week` uses ISO numbering. `week` of 2023-01-02 is 1. `day` of 2023-07-10 is 1, which is Monday. `date` of that day is 10.

`formatDate` supports the tokens found in the corpus, with English month and weekday names as a deterministic context, not a claim of locale parity. Token `L` is rendered as `YYYY-MM-DD` and is partial.

`dateBetween` supports the documented units used here: years, quarters, months, weeks, days, hours, and minutes. Calendar differences for date-only values use UTC dates. Differences that need a true zoned datetime are partial.

Official `parseDate` examples on the help page display in a zone that is not identified as the owner's workspace. This engine does not assume that zone.
