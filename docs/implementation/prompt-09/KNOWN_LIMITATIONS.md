# Known limitations

## Still open from Prompt 08

- Screenshot files are not encrypted. The private directory is not cryptographic protection.
- SQLCipher has not been verified on a device.
- The Android image picker has not been run on a device.
- Annotation marks are not a finger-drawn canvas. There is no flattened export and no generated thumbnail.
- Originals stay immutable. A derivative must not replace them.

## This prompt

- No market feed, candle series, or broker connection. Those belong to Prompt 11.
- Charts are tables of numbers. Drawing them belongs to Prompt 10.
- The source `Backtest?` formula is true only when the account type is Backtest. A run link without that account is experiment membership, and the formula stays unchecked. The app does not invent the account.
- Notion’s workspace time zone is unknown. Each study stores the zone the owner enters.
- No currency conversion is available.
- Percent drawdown is not an intratrade or intrabar drawdown.
- TalkBack, hardware back, and a phone layout were not run.
- The 100-observation timing was not recorded separately. The 1,000-row and 10,000-sample timings were.
- GitHub reported no check runs on pull requests 8 and 9. There is no Actions result to treat as green.

## Later prompts

- Prompt 10: analytics and the source charts, using these metric contracts.
- Prompt 11: market integrations.
- Prompt 12: the psychological review.
- Prompt 13: library and resources.
- Prompt 14: Finance Tracker, backup, and restore design.
- Prompt 15: device SQLCipher, real restore, attachment encryption verification, and the APK.
