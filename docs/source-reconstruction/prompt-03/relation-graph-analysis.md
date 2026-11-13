# Relation graph

Revision 03-R, 2026-11-13. This file replaces the Prompt 03 cardinality table. That table treated a missing reciprocal property as no explicit limit, and it stored both sides of one Notion relationship as separate SQLite objects. The previous text remains in git history at `1171849`.

215 relation properties describe 147 underlying relationships. Evidence: `[AUDIT EXPORT]` `relation.limit` and `relation.property` in `docs/source-audit/exports/notion-sources.json`. The machine-readable rows are `exports/relation-cardinality.json`.

## Both directions

A limit of 1 is a maximum of one related page on that property. A null limit is no explicit maximum on that property. Neither fact sets a minimum. No schema flag establishes mandatory participation, and a template default does not create one. Every verified direction is `0..1` or `0..N`.

| Property direction | Count |
| --- | ---: |
| Source property allows 0..1 | 82 |
| Source property allows 0..N | 133 |
| Opposite side verified 0..N | 95 |
| Opposite side verified 0..1 | 48 |
| Opposite side unresolved | 72 |

The 72 unresolved opposite sides are 67 properties whose target collection exists but whose reciprocal property id is null, plus the 5 properties whose target collection is absent.

## One relationship, one storage object

| Relationship kind | Count | Storage |
| --- | ---: | --- |
| Reciprocal pair, one side 0..1 and the other 0..N | 48 | One nullable foreign key on the 0..1 side. Not unique. |
| Reciprocal pair, both sides 0..N | 20 | One junction. Unique pair. No target-side unique constraint. |
| Self-reciprocal, 0..N | 7 | One junction. The property is its own reverse. |
| One-sided, this side 0..1 | 34 | Nullable foreign key. The opposite maximum is not enforced. |
| One-sided, this side 0..N | 33 | One junction. No target-side unique constraint. |
| Unresolved target | 5 | Metadata only. No table and no foreign key. |

`Accounts.Live Trades` (`jfT@`, 0..N) and `Trades.Account` (`Dj<V`, 0..1) are one relationship. The foreign key is `trades.account`. The junction `trading_accounts__live_trades` must not be created.

Deletion behavior is `[TECHNICAL RECOMMENDATION]`: restrict deletion of a referenced row. The source schema does not declare `ON DELETE`.

Junction `position` is a `[TECHNICAL RECOMMENDATION]`. Notion stores ordered relation lists, and formulas call `first`, `last`, and `at`. The business meaning of manual order on each individual relation is `[NOT SPECIFIED]`.

## Finance and trading accounts

`trading_accounts` is Notion `Accounts` (`3f532844-b64c-8360-8457-078c86896fbc`). `finance_accounts` is Notion `FinanceTracker / Accounts` (`1dd32844-b64c-8332-b29b-87b796bcd2a5`). No foreign key connects them.

## Missing targets

These five properties stay unresolved. `Psychology Tracker` (`e4f32844-b64c-83b1-8a90-87cf619cacfc`) is a different collection.

The signed-in session was checked again on 2026-11-13. Each missing id returns a role wrapper without a record body. `[DIRECTLY VERIFIED IN NOTION UI]` for the absence. `[UNRESOLVED]` for the schema.

## Rollup

`Task-Tags DataBase.Tasks` (`dMbS`) counts `title` through relation `swnF`. It is computed. It is not an editable count.

## Per-relation mapping

| Source database | Property | Property id | Source to target | Target to source | Reciprocal | Storage |
| --- | --- | --- | --- | --- | --- | --- |
| Advance Report | Account | `unsL` | 0..1 | 0..N | Advance Report | foreign key on this property |
| Accounts | Advance Report | `JoFz` | 0..N | 0..1 | Account | inverse, no second table |
| Accounts | Transactions | `?yB~` | 0..N | 0..1 | Account | inverse, no second table |
| Transactions / Database | Account | `ZHbx` | 0..1 | 0..N | Transactions | foreign key on this property |
| Accounts | Monthly Report | `:LRM` | 0..N | 0..1 | Account | inverse, no second table |
| Monthly Reports | Account | `=ETv` | 0..1 | 0..N | Monthly Report | foreign key on this property |
| Accounts | Daily Report | `` i`f[ `` | 0..N | 0..1 | Account | inverse, no second table |
| Daily Reports | Account | `=ETv` | 0..1 | 0..N | Daily Report | foreign key on this property |
| Accounts | Live Trades | `jfT@` | 0..N | 0..1 | Account | inverse, no second table |
| Trades | Account | `Dj<V` | 0..1 | 0..N | Live Trades | foreign key on this property |
| Accounts | Yearly Reports | `o|Xc` | 0..N | 0..1 | Account | inverse, no second table |
| Yearly Reports | Account | `=ETv` | 0..1 | 0..N | Yearly Reports | foreign key on this property |
| Trade Mistakes | Symbol | `TOl\` | 0..1 | 0..N | Trade Errors | foreign key on this property |
| Symbols | Trade Errors | `<Tud` | 0..N | 0..1 | Symbol | inverse, no second table |
| Symbols | Date Hour Report | `>hjP` | 0..N | 0..1 | Symbol | inverse, no second table |
| Date Hour Report | Symbol | `WSIE` | 0..1 | 0..N | Date Hour Report | foreign key on this property |
| Time Frames | Symbol | `rhL@` | 0..1 | 0..N | Time Frames | foreign key on this property |
| Symbols | Time Frames | `C\jj` | 0..N | 0..1 | Symbol | inverse, no second table |
| Symbols | Market Direction | `E\d}` | 0..N | unresolved | none | no table |
| Types of Trades | Symbol | `SBny` | 0..1 | 0..N | Types of Trades | foreign key on this property |
| Symbols | Types of Trades | `FJbM` | 0..N | 0..1 | Symbol | inverse, no second table |
| Date Year Report | Symbol | `>Cf{` | 0..1 | 0..N | Dates Report | foreign key on this property |
| Symbols | Dates Report | `` I`V| `` | 0..N | 0..1 | Symbol | inverse, no second table |
| Models | Symbol | `_\^X` | 0..1 | 0..N | Models | foreign key on this property |
| Symbols | Models | `S[pS` | 0..N | 0..1 | Symbol | inverse, no second table |
| Symbols | Date Day Report | `Uda;` | 0..N | 0..1 | Symbol | inverse, no second table |
| Date Day Report | Symbol | `u[^?` | 0..1 | 0..N | Date Day Report | foreign key on this property |
| Market Sessions | Symbol | `O{]~` | 0..1 | 0..N | Sessions | foreign key on this property |
| Symbols | Sessions | `]CHB` | 0..N | 0..1 | Symbol | inverse, no second table |
| Confluences | Symbol | `mtJv` | 0..1 | 0..N | Confluences | foreign key on this property |
| Symbols | Confluences | `iKmz` | 0..N | 0..1 | Symbol | inverse, no second table |
| Symbols | Setting | `lgC;` | 0..N | unresolved | none | owns the junction |
| Date Month Report | Symbol | `gEi|` | 0..1 | 0..N | Date Month Report | foreign key on this property |
| Symbols | Date Month Report | `luml` | 0..N | 0..1 | Symbol | inverse, no second table |
| Trades | Symbol | `paAz` | 0..1 | 0..N | Live Trades | foreign key on this property |
| Symbols | Live Trades | `mUNL` | 0..N | 0..1 | Symbol | inverse, no second table |
| Markets | Symbols | `On}Y` | 0..N | 0..1 | Market | inverse, no second table |
| Symbols | Market | `{CoE` | 0..1 | 0..N | Symbols | foreign key on this property |
| News Impact | Symbol | `yGEU` | 0..1 | 0..N | News Impact | foreign key on this property |
| Symbols | News Impact | `}Ai[` | 0..N | 0..1 | Symbol | inverse, no second table |
| Symbols | psychology | `}aYm` | 0..N | unresolved | none | no table |
| Time Frames | Setting | `If<|` | 0..N | unresolved | none | owns the junction |
| Time Frames | Model | `L>ek` | 0..1 | 0..N | Time Frames | foreign key on this property |
| Models | Time Frames | `hflF` | 0..N | 0..1 | Model | inverse, no second table |
| Time Frames | Live Trades | `ZQC@` | 0..N | 0..1 | Entry TimeFrame | inverse, no second table |
| Trades | Entry TimeFrame | `` `}wz `` | 0..1 | 0..N | Live Trades | foreign key on this property |
| Models | Live Trades | `:Se=` | 0..N | 0..1 | Model | inverse, no second table |
| Trades | Model | `peir` | 0..1 | 0..N | Live Trades | foreign key on this property |
| News Impact | Model | `@mGc` | 0..1 | 0..N | News Impact | foreign key on this property |
| Models | News Impact | `;>|h` | 0..N | 0..1 | Model | inverse, no second table |
| Models | Trading Plan | `=Dy~` | 0..N | unresolved | none | no table |
| Confluences | Model | `RHwk` | 0..1 | 0..N | Confluences | foreign key on this property |
| Models | Confluences | `=yJq` | 0..N | 0..1 | Model | inverse, no second table |
| Models | Types of Trades | `IA@S` | 0..N | 0..1 | Model | inverse, no second table |
| Types of Trades | Model | `qij~` | 0..1 | 0..N | Types of Trades | foreign key on this property |
| Models | Market Direction | `W=ee` | 0..N | unresolved | none | no table |
| Trade Mistakes | Model | `S[wt` | 0..1 | 0..N | Trade Errors | foreign key on this property |
| Models | Trade Errors | `YfUu` | 0..N | 0..1 | Model | inverse, no second table |
| Models | Date Day Report | `Y}oN` | 0..N | 0..1 | Model | inverse, no second table |
| Date Day Report | Model | `mF~A` | 0..1 | 0..N | Date Day Report | foreign key on this property |
| Market Sessions | Model | `PbFf` | 0..1 | 0..N | Sessions | foreign key on this property |
| Models | Sessions | `]~s<` | 0..N | 0..1 | Model | inverse, no second table |
| Models | psychology | `` `pqG `` | 0..N | unresolved | none | no table |
| Models | Date Hour Report | `eX{p` | 0..N | 0..1 | Model | inverse, no second table |
| Date Hour Report | Model | `}B>L` | 0..1 | 0..N | Date Hour Report | foreign key on this property |
| Date Year Report | Model | `yvFk` | 0..1 | 0..N | Date Year Report | foreign key on this property |
| Models | Date Year Report | `lYa_` | 0..N | 0..1 | Model | inverse, no second table |
| Date Month Report | Model | `kgBn` | 0..1 | 0..N | Date Month Report | foreign key on this property |
| Models | Date Month Report | `wvZ{` | 0..N | 0..1 | Model | inverse, no second table |
| Models | Setting | `zMqH` | 0..N | unresolved | none | owns the junction |
| Confluences | Live Trades | `B@Sf` | 0..N | 0..N | Confluences | owns the junction |
| Trades | Confluences | `QzM=` | 0..N | 0..N | Live Trades | inverse, no second table |
| Confluences | Setting | `F<NI` | 0..N | unresolved | none | owns the junction |
| Trades | Entry Signal | `v}La` | 0..N | 0..N | Live Trades | owns the junction |
| Entry Signal | Live Trades | `B@Sf` | 0..N | 0..N | Entry Signal | inverse, no second table |
| Entry Signal | Model | `RHwk` | 0..1 | unresolved | none | foreign key on this property |
| Entry Signal | Setting | `\dAV` | 0..N | unresolved | none | owns the junction |
| Entry Signal | Symbol | `mtJv` | 0..1 | unresolved | none | foreign key on this property |
| Trading Order Types | Symbol | `ftWz` | 0..1 | unresolved | none | foreign key on this property |
| Trading Order Types | Setting | `nalm` | 0..N | unresolved | none | owns the junction |
| Trading Order Types | Model | `` qH`A `` | 0..1 | unresolved | none | foreign key on this property |
| Trading Order Types | Live Trades | `rBNc` | 0..N | 0..1 | Order Type | inverse, no second table |
| Trades | Order Type | `Tcs_` | 0..1 | 0..N | Live Trades | foreign key on this property |
| Types of Trades | Setting | `<;Ta` | 0..N | unresolved | none | owns the junction |
| Trades | Type of Trade | `jGck` | 0..1 | 0..N | Live Trades | foreign key on this property |
| Types of Trades | Live Trades | `s[=W` | 0..N | 0..1 | Type of Trade | inverse, no second table |
| Bias Review | Instrument | `HA~g` | 0..1 | unresolved | none | foreign key on this property |
| Trades | Bias Review | `{:~j` | 0..N | 0..N | Trades | owns the junction |
| Bias Review | Trades | `Rqwc` | 0..N | 0..N | Bias Review | inverse, no second table |
| Bias Review | Related Bias Review | `XL?E` | 0..N | 0..N | Related Bias Review | owns the junction |
| Bias Review | Forecasted Bias | `{D>n` | 0..1 | unresolved | none | foreign key on this property |
| Bias STATS / Year | Bias Review | `@H;b` | 0..N | unresolved | none | owns the junction |
| Bias STATS / Current Year | Bias Review | `@H;b` | 0..N | unresolved | none | owns the junction |
| Bias STATS / Month | Bias Review | `@H;b` | 0..N | unresolved | none | owns the junction |
| Bias STATS / Current Month | Bias Review | `@H;b` | 0..N | unresolved | none | owns the junction |
| Bias STATS / Week Days | Bias Review | `@H;b` | 0..N | unresolved | none | owns the junction |
| Bias STATS / Current Week | Bias Review | `@H;b` | 0..N | unresolved | none | owns the junction |
| Market Sessions | Live Trades | `` `\\k `` | 0..N | 0..1 | Session | inverse, no second table |
| Trades | Session | `tN>j` | 0..1 | 0..N | Live Trades | foreign key on this property |
| Market Sessions | Setting | `ckki` | 0..N | unresolved | none | owns the junction |
| After-Action Report | Trade | `wG|B` | 0..1 | unresolved | none | foreign key on this property |
| Lesson Learned | Trade | `OmeL` | 0..1 | unresolved | none | foreign key on this property |
| Key Levels | Symbol | `O{]~` | 0..1 | unresolved | none | foreign key on this property |
| Key Levels | Model | `PbFf` | 0..1 | unresolved | none | foreign key on this property |
| Key Levels | Live Trades | `` `\\k `` | 0..N | 0..N | Key Levels | owns the junction |
| Trades | Key Levels | `PqI~` | 0..N | 0..N | Live Trades | inverse, no second table |
| Key Levels | Setting | `ckki` | 0..N | unresolved | none | owns the junction |
| Trade Timeline | Trade | `XFWy` | 0..1 | unresolved | none | foreign key on this property |
| Setup Grade | Symbol | `O{]~` | 0..1 | unresolved | none | foreign key on this property |
| Setup Grade | Model | `PbFf` | 0..1 | unresolved | none | foreign key on this property |
| Setup Grade | Live Trades | `` `\\k `` | 0..N | 0..1 | Setup Grade | inverse, no second table |
| Trades | Setup Grade | `GnHd` | 0..1 | 0..N | Live Trades | foreign key on this property |
| Setup Grade | Setting | `r~kp` | 0..N | unresolved | none | owns the junction |
| Market Conditions | Setting | `Ed>G` | 0..N | unresolved | none | owns the junction |
| Market Conditions | Symbol | `O{]~` | 0..1 | unresolved | none | foreign key on this property |
| Market Conditions | Model | `PbFf` | 0..1 | unresolved | none | foreign key on this property |
| Trades | Market Conditions | `` `snr `` | 0..N | 0..N | Live Trades | owns the junction |
| Market Conditions | Live Trades | `` `\\k `` | 0..N | 0..N | Market Conditions | inverse, no second table |
| SL Management | Symbol | `O{]~` | 0..1 | unresolved | none | foreign key on this property |
| SL Management | Model | `PbFf` | 0..1 | unresolved | none | foreign key on this property |
| SL Management | Setting | `Q@A>` | 0..N | unresolved | none | owns the junction |
| Trades | SL Management | `mufL` | 0..N | 0..N | Live Trades | owns the junction |
| SL Management | Live Trades | `` `\\k `` | 0..N | 0..N | SL Management | inverse, no second table |
| TP Management | Setting | `@|<j` | 0..N | unresolved | none | owns the junction |
| TP Management | Symbol | `O{]~` | 0..1 | unresolved | none | foreign key on this property |
| TP Management | Model | `PbFf` | 0..1 | unresolved | none | foreign key on this property |
| TP Management | Live Trades | `` `\\k `` | 0..N | 0..N | TP Management | owns the junction |
| Trades | TP Management | `PQkl` | 0..N | 0..N | Live Trades | inverse, no second table |
| Trading / Research | Model | `yRxw` | 0..1 | unresolved | none | foreign key on this property |
| Trading / Research | Ticker | `}FR{` | 0..1 | unresolved | none | foreign key on this property |
| Trade Mistakes | Setting | `\>>e` | 0..N | unresolved | none | owns the junction |
| Trade Mistakes | Related Trade Mistakes | `` m`KI `` | 0..N | 0..N | Related Trade Mistakes | owns the junction |
| Trade Mistakes | Trades_STATS | `vcp?` | 0..N | 0..N | Trade Mistakes STATS | owns the junction |
| Trades | Trade Mistakes STATS | `^{DJ` | 0..N | 0..N | Trades_STATS | inverse, no second table |
| Trade Mistakes | Live Trades | `` yQ;` `` | 0..N | 0..N | Mistakes | owns the junction |
| Trades | Mistakes | `^g{[` | 0..N | 0..N | Live Trades | inverse, no second table |
| News Impact | Live Trades | `AfJK` | 0..N | 0..1 | News Impact | inverse, no second table |
| Trades | News Impact | `BTWG` | 0..1 | 0..N | Live Trades | foreign key on this property |
| News Impact | Setting | `rPxj` | 0..N | unresolved | none | owns the junction |
| Entry Performance | Order Type | `:XCv` | 0..1 | unresolved | none | foreign key on this property |
| Entry Performance | News Impact | `E|sd` | 0..1 | unresolved | none | foreign key on this property |
| Entry Performance | Related check_entries (don't change) | `UebD` | 0..N | 0..N | Related check_entries (don't change) | owns the junction |
| Entry Performance | SL Management | `W|Lu` | 0..N | unresolved | none | owns the junction |
| Entry Performance | Symbol | `XOdT` | 0..1 | unresolved | none | foreign key on this property |
| Entry Performance | Key Levels | `` Ymh` `` | 0..N | unresolved | none | owns the junction |
| Entry Performance | Session | `Zj|<` | 0..1 | unresolved | none | foreign key on this property |
| Entry Performance | Entry Signal | `\bYd` | 0..1 | unresolved | none | foreign key on this property |
| Entry Performance | TP Management | `b[[b` | 0..N | unresolved | none | owns the junction |
| Trades | Entry Performance | `UtLc` | 0..1 | 0..N | All_Trades (don't change) | foreign key on this property |
| Entry Performance | All_Trades (don't change) | `evkJ` | 0..N | 0..1 | Entry Performance | inverse, no second table |
| Entry Performance | Market Conditions | `e{\J` | 0..N | unresolved | none | owns the junction |
| Entry Performance | Time Frame | `f^jG` | 0..1 | unresolved | none | foreign key on this property |
| Entry Performance | Bais | `h}q>` | 0..1 | unresolved | none | foreign key on this property |
| Entry Performance | Confluences | `tF^>` | 0..N | unresolved | none | owns the junction |
| Entry Performance | Setting | `vLnv` | 0..N | unresolved | none | owns the junction |
| Entry Performance | Model | `{HRU` | 0..1 | unresolved | none | foreign key on this property |
| Markets | Setting | `GLWK` | 0..N | unresolved | none | owns the junction |
| Markets | Model | `W^Nv` | 0..1 | unresolved | none | foreign key on this property |
| Pre-Trade Checklist | Model | `PXTa` | 0..1 | unresolved | none | foreign key on this property |
| Entry Rules | Model | `PXTa` | 0..1 | unresolved | none | foreign key on this property |
| Exit Rules | Model | `m<OP` | 0..1 | unresolved | none | foreign key on this property |
| Bias | Trades | `` }@:` `` | 0..N | 0..1 | Bias | inverse, no second table |
| Trades | Bias | `lP{z` | 0..1 | 0..N | Trades | foreign key on this property |
| Trades | Psychology Tracker | `@@T~` | 0..N | 0..N | &Trades | owns the junction |
| Psychology Tracker | &Trades | `~R|t` | 0..N | 0..N | Psychology Tracker | inverse, no second table |
| Trades | Weekly Report | `Jvg@` | 0..1 | 0..N | Trades | foreign key on this property |
| Weekly Report | Trades | `gWa@` | 0..N | 0..1 | Weekly Report | inverse, no second table |
| Trades | LeaderBoard | `Vv_p` | 0..N | 0..N | Trades | owns the junction |
| LeaderBoard | Trades | `HSvB` | 0..N | 0..N | LeaderBoard | inverse, no second table |
| Weekly Report | Account | `^<PL` | 0..1 | unresolved | none | foreign key on this property |
| Weekly Report | Related Weekly_Report_DB | `loNf` | 0..N | 0..N | Related Weekly_Report_DB | owns the junction |
| LeaderBoard | Related LeaderBoard | `ZJCQ` | 0..N | 0..N | Related LeaderBoard | owns the junction |
| Psychology Tracker | Related Psychology Tracker | `RZgJ` | 0..N | 0..N | Related Psychology Tracker | owns the junction |
| Date Year Report | Setting | `rUS>` | 0..N | unresolved | none | owns the junction |
| Date Month Report | Setting | `yJUL` | 0..N | unresolved | none | owns the junction |
| Date Day Report | Setting | `zEeM` | 0..N | unresolved | none | owns the junction |
| Date Hour Report | Setting | `swqI` | 0..N | unresolved | none | owns the junction |
| Books | Categories | `` <V`: `` | 0..N | 0..N | Books | owns the junction |
| Books Categories | Books | `WymG` | 0..N | 0..N | Categories | inverse, no second table |
| Books | Quotes | `dvs[` | 0..N | 0..N | Books | owns the junction |
| Books Quotes | Books | `S;?R` | 0..N | 0..N | Quotes | inverse, no second table |
| Books Stats | Books | `M}Ys` | 0..N | 0..1 | Books Stats | inverse, no second table |
| Books | Books Stats | `mA>u` | 0..1 | 0..N | Books | foreign key on this property |
| Book Authors | Books | `ASfe` | 0..N | 0..1 | Author | inverse, no second table |
| Books | Author | `n|l<` | 0..1 | 0..N | Books | foreign key on this property |
| Books Stats | Related Book Stats | `GViu` | 0..N | 0..N | Related Book Stats | owns the junction |
| Resources Items | Categories | `HBy@` | 0..N | 0..N | Resources | owns the junction |
| Resources Categories | Resources | `Ab;h` | 0..N | 0..N | Categories | inverse, no second table |
| Resources Type | Resources | `dcWe` | 0..N | 0..N | Type | owns the junction |
| Resources Items | Type | `TV\C` | 0..N | 0..N | Resources | inverse, no second table |
| Notes | Notebook | `hO]~` | 0..1 | 0..N | Notes | foreign key on this property |
| Notebooks | Notes | `\?i_` | 0..N | 0..1 | Notebook | inverse, no second table |
| Note Type | Notes | `wX{n` | 0..N | 0..1 | Type | inverse, no second table |
| Notes | Type | `f?eD` | 0..1 | 0..N | Notes | foreign key on this property |
| Tasks DataBase | Tag | `` S`bT `` | 0..1 | 0..N | Task_List | foreign key on this property |
| Task-Tags DataBase | Task_List | `swnF` | 0..N | 0..1 | Tag | inverse, no second table |
| Habits | Habits Records | `Ecll` | 0..N | 0..N | Habits | owns the junction |
| Habits Records | Habits | `Siwt` | 0..N | 0..N | Habits Records | inverse, no second table |
| Habits | Habits Setting | `rKJq` | 0..N | unresolved | none | owns the junction |
| Goals Tracker / Tasks | Goals Tracker | `` dp`S `` | 0..N | 0..N | Goals Tracker / Tasks | owns the junction |
| Goals Tracker | Goals Tracker / Tasks | `<L]g` | 0..N | 0..N | Goals Tracker | inverse, no second table |
| Goals Tracker / Areas | Goals Tracker | `:o@r` | 0..N | 0..N | Areas | owns the junction |
| Goals Tracker | Areas | `l_d\` | 0..N | 0..N | Goals Tracker | inverse, no second table |
| FinanceTracker / Accounts | Goals | `:<Sf` | 0..N | 0..N | Saving Accounts | owns the junction |
| FinanceTracker / Goals | Saving Accounts | `PM]d` | 0..N | 0..N | Goals | inverse, no second table |
| FinanceTracker / Accounts | Incomes | `QkDC` | 0..N | 0..1 | Account | inverse, no second table |
| FinanceTracker / Incomes | Account | `~L;=` | 0..1 | 0..N | Incomes | foreign key on this property |
| FinanceTracker / Accounts | Account Transfers In | `ayTH` | 0..N | 0..1 | ToAccount | inverse, no second table |
| FinanceTracker / Accounts Transfers | ToAccount | `nNQz` | 0..1 | 0..N | Account Transfers In | foreign key on this property |
| FinanceTracker / Accounts | Expenses | `stny` | 0..N | 0..1 | Account | inverse, no second table |
| FinanceTracker / Expenses | Account | `~L;=` | 0..1 | 0..N | Expenses | foreign key on this property |
| FinanceTracker / Accounts | Account Transfers out | `~qJS` | 0..N | 0..1 | fromAccount | inverse, no second table |
| FinanceTracker / Accounts Transfers | fromAccount | `X=lD` | 0..1 | 0..N | Account Transfers out | foreign key on this property |
| FinanceTracker / Expenses | Categories / Budgets | `CJON` | 0..N | 0..N | Expenses | owns the junction |
| FinanceTracker / Categories | Expenses | `Y;hX` | 0..N | 0..N | Categories / Budgets | inverse, no second table |
