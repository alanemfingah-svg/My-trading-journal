# Review gate 03-R

Adversarial review of Prompt 03. This is not a new main prompt. The project still has 15 main prompts.

Date: 2026-11-13. Branch: `cursor/notion-data-model-310c`. Reviewed commit: `1171849c5961095a6cd1ca1db9da4e5bdeb35c3a`. Notion was read and not modified. Application source was not modified.

Machine-readable result: `review-gate-03R.json`.

## Conclusions that survived

- 75 collections, 848 properties, 423 formulas, 215 relation properties, 1 rollup, 16 automations, 24 actions, 309 views, and 69 template ids.
- View types add up to 309: 96 tables, 75 charts, 59 lists, 56 galleries, 18 boards, 3 calendars, 2 timelines. View ids are unique. Every view has a collection id.
- `Total Balance` (`69532844-b64c-8248-a57b-083f6130b2b6`) is a Finance Tracker donut on `Current Balance` (`RJAH`), grouped by title. It is not a trading chart.
- Cumulative, the Net PnL Daily columns, the Net PnL Weekly columns, the Net PnL Monthly columns, and the R/R line chart remain distinct views. A second Daily and a second Weekly chart sum Actual RR and keep their own ids.
- `~DIU` is still absent. Market Direction, Trading Plan, and psychology are still absent. Psychology Tracker is still a different collection.
- `Net PnL` is `Gross PnL-Fees`. `Backtest?` follows account type. Actual RR is a manual number. Outcome is the conditional formula. `#Day` is `formatDate(..., "dddd")`. Duration uses `dateBetween` in minutes.
- Trading accounts and finance accounts stay separate.
- No personal trade, balance, reading-progress value, signed URL, or credential is in this directory.
- PR #2 still has no reported GitHub checks. PR #1 and PR #2 were not merged.

## Conclusions that were corrected

### Relations

Prompt 03 counted 82, 48, 80, and 5 by reading a null reciprocal limit as "no explicit limit on the other side." A null `relation.property` means the reciprocal property is absent. It does not mean the other side is unlimited.

The corrected property counts are 82 source maxima of one, 133 source maxima that are not stated, 95 verified opposite maxima that are not stated, 48 verified opposite maxima of one, and 72 unresolved opposite sides.

Those 215 properties are 147 relationships:

- 48 pairs are 0..1 on one side and 0..N on the other. One nullable foreign key, not unique, on the 0..1 side.
- 20 pairs are 0..N on both sides. One junction.
- 7 properties are their own reverse. One junction each.
- 34 one-sided properties are 0..1. A nullable foreign key does not enforce an unknown opposite maximum.
- 33 one-sided properties are 0..N. One junction, without a target-side unique constraint.
- 5 properties point at a missing collection. No table and no foreign key.

Prompt 03 created a foreign key for every limit of 1 and a separate junction for every property without a limit. That stored `Trades.Account` and `Accounts.Live Trades` twice. The corrected mapping marks 73 of those junction objects `createTable: false`. 60 junctions remain, matching the relationships that actually need one.

No relation is 1..1 or 1..N. Mandatory participation is not established.

### Formulas

The previous dependency file matched names in the same database. It had 1,674 edges and no cross-database edges. Rebuilding from `formula2.code` tokens produces 3,924 edges: 1,604 same-database, 2,320 cross-database, 613 formula-to-formula, 1 unresolved, and 0 ambiguous.

71 previous same-database edges do not match a same-database token. 33 of them attached a local property when the token identified the same name on another collection. 38 matched text that had no same-database token.

Cycle search on the full formula-to-formula graph, including cross-database edges, found 0 cycles. 102 formulas do not depend on another formula. 321 do. The longest chain is 4 formulas.

### Functions

The inventory is 60 functions, not 59. `week()` is used as `.week()` and is documented by Notion as the ISO week number, 1 through 53. Matches such as `Profit (` were inside quoted display text and are not functions.

Official signatures were read from Notion Help formula syntax on 2026-11-13. Null behavior is documented for `empty`: 0, empty text, and `[]` are empty. A stored zero is empty in Notion. Other functions do not have a documented null result, invalid-input result, or workspace timezone. `parseDate("2022-01-01T00:00Z")` in the official example renders as a zoned clock time, so timezone matters, and this workspace zone was not read. `sqrt`, `mean`, `median`, and division are not exact-decimal money operations. The inventory is identified and only partially specified.

`style`, `format`, `formatDate`, and `formatNumber` produce display text. They must not be stored as numeric results.

### Templates

69 ids, 21 non-empty bodies, and 48 empty bodies survived. Inspection is not uniform:

- 46 empty bodies with no absent property.
- 2 empty bodies whose default property id is absent from the current schema: Advance Report `QYKv` = `0.02`, Exit Rules `a~HU` = `General`.
- 5 structures inspected without an absent property or an embedded image or linked view: Bias Review, Trading / Research, Books, Resources Items, and Tasks DataBase.
- 14 non-empty templates remain partial because they contain an image or a linked view that was identified and not copied.
- Models has body content and an absent property `ZFVb` = `0.02`.
- Trades has body content plus `MXIZ` and `dUXA`.

`MXIZ` and `dUXA` are not in any current collection schema. Their page targets returned a role wrapper and no record. `loadCachedPageChunk` returned HTTP 200 with an empty payload. That is an unavailable record, not a verified empty title. No row was created to inspect them.

### Automations and views

16 automations and 24 distinct ordered actions survived. They were not executed. The empty save-report formula remains unresolved. The Android rule is narrower than an unknown Notion result: if the condition does not select the account, create no report.

309 views and the chart family survived. Duplicate names stay separate by id.

### Reference files

Four books, three authors, one quote, six resources, four categories, and eleven types survived. Original URL strings were kept, including `Tradingview.com` and `forexfactory.com`.

Book covers are the file property `cover image` (`cRaU`). Author images are `Image` (`~v?>`). The token is an uploaded Notion file, annotation `a`, with display names `2.png` or `images.png`. There is no stable asset id separate from the signed URL. The URL was not stored and the file was not downloaded. Van K. Tharp has no image. Personal reading progress was not read again.

## Decision

Prompt 03 is not approved for business-schema implementation. The corrected package is ready for the owner to accept or reject.

Prompt 04, the native design system and navigation, can begin. It must not create business tables, implement formulas, or build a screen whose only source is Market Direction, Trading Plan, or psychology.

| Blocker | Effect | Carried forward |
| --- | --- | --- |
| `~DIU` | Blocks evaluation of `!p` only | Formula phase |
| Market Direction, Trading Plan, psychology | Block five foreign keys and any feature that needs those collections | Relation phase |
| 67 one-sided relations | Opposite maximum is unknown and must not be invented | Relation phase |
| `MXIZ`, `dUXA`, `QYKv`, `ZFVb`, `a~HU` | Template defaults whose property ids are absent | Template phase |
| Empty report formula | Notion result unknown; Android creates nothing unless the account is selected | Automation phase |
| Formula null, timezone, and precision | Blocks parity claims for the formula engine | Formula phase |
| Cover files | No stable id; not copied | Reference seed, only after owner authorization |
| SQLCipher, APK, backup encryption, Google Drive | Unchanged foundation limits | Later device and backup work |

## What this review did not do

No business table, migration, formula, automation, screen, seed, APK, Drive access, or Notion edit.
