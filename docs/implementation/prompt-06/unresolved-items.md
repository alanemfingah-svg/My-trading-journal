# Unresolved items

## ~DIU

Trading / Research `!p` (`Ax[v`) references property id `~DIU`. The expression is preserved. The formula is blocked. It does not return a fabricated empty value. Direction (`qkpT`) is not a replacement.

## Missing relation targets

These collections still have no schema:

- Market Direction `3f0a8f99-d332-45d9-981d-403040854a4c`
- Trading Plan `2279a196-6e7d-80e1-970c-000b14c0f4cd`
- psychology `aa6688a3-b329-42db-b550-f02248683b78`

Psychology Tracker is a different collection and is not a substitute. No formula token in the corrected graph requires one of these targets (`edgesRequiringUnavailableCollection` is 0). If a later evaluation reaches one, the result is an unresolved dependency.

## Semantics still partial

- Null behavior for functions other than the documented `empty` cases.
- Workspace timezone. Tests use an explicit UTC context.
- `formatDate` token `L`.
- Multi-item `format` joining.
- `sqrt` trailing digits versus the official floating-looking example.
- Zoned datetime display.
- Non-boolean truthiness. The engine refuses it instead of copying JavaScript.
- Empty condition treated as false. This is inferred.
- Page-versus-one-item-list equality. This is inferred for `current.Account == Account`.
- Mean, median, and other approximate reductions versus Notion's numeric output.
- Outcome branches other than Maximum Profit.
- Drawdown output versus Notion.
- Source Win Rate outputs versus Notion. The expressions are compiled, not certified.

## Still outside this prompt

SQLCipher on a device, an APK, TalkBack, hardware back, production backup encryption, Google Drive OAuth, chart components, and trade entry screens.
