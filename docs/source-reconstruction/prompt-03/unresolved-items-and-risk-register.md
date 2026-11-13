# Unresolved items and risk register

Nothing in this list is closed by renaming it or by substituting a nearby database.

### Trading / Research !p references ~DIU

Status: [UNRESOLVED].

Evidence: Live collection schema has 12 properties and no ~DIU. Formula code tokens still contain property ~DIU three times. Direction qkpT options are Buy and Sell.

Impact: The priority score cannot be calculated until the owner identifies the missing select or restores it.

Next investigation: Ask the owner whether ~DIU was a deleted Priority select. Do not map it to Direction.

### Market Direction collection 3f0a8f99-d332-45d9-981d-403040854a4c

Status: [UNRESOLVED].

Evidence: Notion fetch returned 404. Signed-in syncRecordValues returned a role wrapper and no record body. loadCachedPageChunk returned HTTP 400. Workspace search found Market Conditions, Market Sessions, and Markets, none with this id.

Impact: Symbols.Market Direction and the second relation that uses this id cannot be given a foreign key.

Next investigation: Owner confirms whether the database was deleted. Keep the id.

### Trading Plan collection 2279a196-6e7d-80e1-970c-000b14c0f4cd

Status: [UNRESOLVED].

Evidence: Notion fetch returned 404. Collection sync role was none with no body. Page-chunk read returned an empty payload.

Impact: The Models relation to this id stays unresolved.

Next investigation: Owner confirms deletion or restoration. Do not substitute another plan database.

### psychology collection aa6688a3-b329-42db-b550-f02248683b78

Status: [UNRESOLVED].

Evidence: Notion fetch returned 404. Collection sync role was none with no body. Psychology Tracker is a different collection, e4f32844-b64c-83b1-8a90-87cf619cacfc.

Impact: The lowercase psychology relation on Models and Symbols stays unresolved.

Next investigation: Do not point this relation at Psychology Tracker.

### Two trade-template relation targets did not return a title

Status: [UNRESOLVED].

Evidence: Revision 03-R. `MXIZ` and `dUXA` are absent from the current schema. Pages `25a9a196-6e7d-8080-8cf0-fcc5d78207eb` and `25a9a196-6e7d-8047-a3c1-e7e2e48dff34` returned a role wrapper and no record body. Page-chunk reads returned HTTP 200 with an empty payload. This is an unavailable record, not a verified empty title. Advance Report `QYKv`, Models `ZFVb`, and Exit Rules `a~HU` are also absent property ids.

Impact: Those two template defaults cannot be reproduced.

Next investigation: Owner opens the trade template and names the two linked pages.

### Template image files were not copied

Status: [UNRESOLVED].

Evidence: Nested template blocks include image types. Signed file URLs were not stored.

Impact: Template layout can be reproduced as sections. Example images cannot.

Next investigation: A later prompt can copy structural images only after the owner accepts file storage.

### Most views were read as collection_view records, not by clicking each view editor

Status: [PARTIALLY VERIFIED].

Evidence: 309 collection_view records were read, including filters and chart_config. The original export stopped at 250. Property visibility ids were captured. A manual click-through of every view tab was not done.

Impact: A view setting that exists only in the editor UI and not in the record would still be missing.

Next investigation: Spot-check any view the owner says disagrees with the catalog.

### Foundation limits remain open

Status: [UNRESOLVED].

Evidence: [REPOSITORY EVIDENCE] SQLCipher has not been verified in an Android binary. No APK. No emulator in the foundation run. Backup encryption is disabled. PBKDF2 and AES-GCM tests were JavaScript tests. No Google Drive OAuth client and no Drive access.

Impact: This data model is not yet proven on a device.

Next investigation: A later prompt, with an emulator or device, verifies SQLCipher and leaves Drive disabled until the owner authorizes it.

### PR #2 has no reported checks

Status: [UNRESOLVED].

Evidence: GitHub reports no checks on cursor/journal-foundation-310c. The PR is open, mergeable, and has no reviews.

Impact: Local foundation tests are not the same as a GitHub check.

Next investigation: Owner reviews PR #2. This prompt does not merge it.

### Notion's behavior when a save-report formula returns empty was not executed

Status: [UNRESOLVED].

Evidence: The create formula returns the account only when no report exists for the period. The button was not clicked.

Impact: Android must not create a duplicate. Whether Notion itself inserts a blank page on an empty formula was not observed.

Next investigation: Do not test this by clicking the live button. Confirm with the owner or a copy workspace.


## Spelling

Stored values stay recoverable. A display alias is not applied until the owner accepts it.

| Stored value | Where | Proposed display alias | Owner decision |
| --- | --- | --- | --- |
| Challange | Accounts.Type option | Challenge | required |
| Lossing | LeaderBoard formula property | Losing | required |
| Lossing Streaks | formula property name | Losing Streaks | required |
| outAmout | FinanceTracker / Accounts formula | Out amount | required |
| Commoditay | Markets page title | Commodity | required |
| Backtesing | navigation link text; the page title is Backtesting | Backtesting | required |

## Revision 03-R

The name-matched formula graph and the per-property junction rule are withdrawn. Use `review-gate-03R.md`. 72 relation properties still have an unresolved opposite maximum. 60 functions are identified, and their null, timezone, and invalid-input behavior is only partially known. Those gaps block formula and relation implementation. They do not block the design-system prompt.

## Privacy risk

Book pages contain personal reading progress. Those values were read during verification and were not written into this directory. Signed file URLs for covers were not written into git. Template images were not copied.

## Foundation risk

The data model assumes the Prompt 02 SQLCipher database. That database has not been opened in an Android binary. Treating this specification as device-proven would overstate the foundation.
