# Test results

Environment: Node, in-memory SQLite, this cloud agent. Not a phone, not SQLCipher on a device, not an APK.

Commands, after the review fixes:

- `npx tsc --noEmit` — exit 0
- `npx expo lint` — exit 0
- `npx vitest run` — 18 files, 67 tests, all passed

The backtest file covers study edits, a frozen snapshot, pause and resume, a second run, taken and skipped pairing, a live account refusal, rollback of a rejected taken observation, impossible dates, equal timestamps, live summary isolation, overlapping in-sample and out-of-sample periods, archive, 1,000 skipped observations inserted and paged in under 10 seconds, and the metric report of those 1,000 rows in under 5 seconds.

Metric cases cover classification `1`, `-1`, `0`, `2`, `-0.5`, and null; a missing fee; long and short calculated gross; a missing multiplier; a null currency excluded from a USD partial sum; profit factor with no losses; drawdown money and percent; drawdown refused when an exit time is missing; and 10,000 in-memory samples classified in under 2 seconds.

A separate 100-row timing was not recorded. The 1,000-row database timing and the 10,000-row memory timing were.

Closing a trade with an empty fingerprint is refused. The journal test was updated to pass the current fingerprint.
