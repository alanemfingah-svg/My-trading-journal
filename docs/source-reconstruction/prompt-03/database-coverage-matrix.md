# Database coverage matrix

Verification date: 2026-11-13.

No database is marked complete. Schema, properties, relations, formula expressions, view records, and template definitions were inspected. Personal rows were not audited. A database with an empty template body was still inspected: the body is empty.

Evidence: `[AUDIT EXPORT]` for schema counts, `[DIRECTLY VERIFIED IN NOTION UI]` for the 309 view records and 69 template pages.

| Database | Collection id | Roles | Properties | Formulas | Relations | Views | Template | Complete |
| --- | --- | --- | ---: | ---: | ---: | ---: | --- | --- |
| Advance Report | `1d532844-b64c-8352-b727-87e4b075d925` | derived_or_formula_driven, reporting | 10 | 8 | 1 | 2 | inspected, empty body | no |
| Transactions / Database | `55232844-b64c-824c-89af-8736180e520f` | primary_transactional | 6 | 0 | 1 | 2 | inspected, empty body | no |
| Accounts | `3f532844-b64c-8360-8457-078c86896fbc` | primary_transactional, trading_accounts | 52 | 36 | 6 | 7 | inspected, empty body | no |
| Symbols | `cb932844-b64c-83a2-9ae5-87aa4f204257` | reference_or_lookup | 30 | 13 | 16 | 3 | inspected, 7 blocks | no |
| Time Frames | `43732844-b64c-8397-af0b-0788c4106852` | reference_or_lookup | 18 | 13 | 4 | 3 | inspected, 7 blocks | no |
| Models | `a0b32844-b64c-82f1-862e-079eaaae97ea` | reference_or_lookup | 36 | 16 | 16 | 4 | inspected, 6 blocks | no |
| Confluences | `2a832844-b64c-8346-9222-07db263cdc4e` | reference_or_lookup | 18 | 13 | 4 | 3 | inspected, 7 blocks | no |
| Entry Signal | `dd132844-b64c-82bf-a07c-07e75ed68958` | reference_or_lookup | 18 | 13 | 4 | 3 | inspected, 7 blocks | no |
| Trading Order Types | `5eb32844-b64c-835c-8643-8726933e231a` | reference_or_lookup | 18 | 13 | 4 | 3 | inspected, empty body | no |
| Types of Trades | `c1332844-b64c-839c-bb3e-078af1de2437` | reference_or_lookup | 19 | 14 | 4 | 3 | inspected, 8 blocks | no |
| Bias Review | `fab32844-b64c-82e6-b60c-87f8b2ff0c43` | primary_transactional, decision_quality | 9 | 0 | 4 | 2 | inspected, 5 blocks | no |
| Bias STATS / Year | `07232844-b64c-8308-8ecf-875710804087` | derived_or_formula_driven, reporting | 7 | 5 | 1 | 1 | inspected, empty body | no |
| Bias STATS / Current Year | `0cb32844-b64c-82b7-9d41-87c6e702e670` | derived_or_formula_driven, reporting | 8 | 6 | 1 | 1 | inspected, empty body | no |
| Bias STATS / Month | `40e32844-b64c-8317-b13c-87d16117b5a1` | derived_or_formula_driven, reporting | 7 | 5 | 1 | 1 | inspected, empty body | no |
| Bias STATS / Current Month | `31c32844-b64c-826b-a492-0740d5b65feb` | derived_or_formula_driven, reporting | 8 | 6 | 1 | 1 | inspected, empty body | no |
| Bias STATS / Week Days | `ba832844-b64c-8246-bf27-87f0446a4767` | derived_or_formula_driven, reporting | 7 | 5 | 1 | 1 | inspected, empty body | no |
| Bias STATS / Current Week | `23732844-b64c-8284-b7c1-877eed494b4b` | derived_or_formula_driven, reporting | 8 | 6 | 1 | 1 | inspected, empty body | no |
| Market Sessions | `82b32844-b64c-8348-8f54-07554f4e4b82` | reference_or_lookup | 18 | 13 | 4 | 3 | inspected, 7 blocks | no |
| After-Action Report | `cfa32844-b64c-837e-9c49-0772b00dadd7` | primary_transactional, decision_quality | 4 | 0 | 1 | 1 | inspected, empty body | no |
| Lesson Learned | `2f232844-b64c-82ba-b3e9-87be0f1b76ae` | primary_transactional, decision_quality | 4 | 1 | 1 | 1 | inspected, empty body | no |
| Key Levels | `18532844-b64c-83d4-8c4f-071b99d123d4` | reference_or_lookup | 18 | 13 | 4 | 3 | inspected, 7 blocks | no |
| Trade Timeline | `f0632844-b64c-8217-93e9-87560ec35b1d` | primary_transactional | 8 | 0 | 1 | 1 | inspected, empty body | no |
| Setup Grade | `54e32844-b64c-83e2-85e8-87b11b9c86fe` | reference_or_lookup | 18 | 13 | 4 | 2 | inspected, 8 blocks | no |
| Market Conditions | `f5d32844-b64c-83da-bb11-07b9e5228135` | reference_or_lookup | 18 | 13 | 4 | 3 | inspected, 7 blocks | no |
| SL Management | `b5732844-b64c-83dc-8bae-07ecdf5c400a` | reference_or_lookup | 18 | 13 | 4 | 3 | inspected, 8 blocks | no |
| TP Management | `6da32844-b64c-8213-9424-879e3983aa30` | reference_or_lookup | 18 | 13 | 4 | 3 | inspected, 8 blocks | no |
| Trading / Research | `86532844-b64c-8322-9611-070f3874c7e0` | primary_transactional | 12 | 2 | 2 | 6 | inspected, 4 blocks | no |
| Trade Mistakes | `74332844-b64c-8210-92fe-077091aa536a` | reference_or_lookup, decision_quality | 16 | 7 | 6 | 2 | inspected, 8 blocks | no |
| News Impact | `9bb32844-b64c-8390-80d1-87e029b14b20` | reference_or_lookup | 19 | 14 | 4 | 2 | inspected, 8 blocks | no |
| Entry Performance | `e4f32844-b64c-83da-80e3-070e592f78a1` | derived_or_formula_driven, reporting | 34 | 14 | 16 | 2 | inspected, empty body | no |
| Markets | `00532844-b64c-83a4-99f4-078bcee4616e` | reference_or_lookup | 7 | 3 | 3 | 2 | inspected, empty body | no |
| Pre-Trade Checklist | `ef332844-b64c-8317-bb9f-87e8cea56f3b` | reference_or_lookup | 3 | 0 | 1 | 2 | inspected, empty body | no |
| Entry Rules | `afb32844-b64c-8389-aab5-07e641148104` | reference_or_lookup | 3 | 0 | 1 | 2 | inspected, empty body | no |
| Exit Rules | `8e332844-b64c-823b-a029-07307a805230` | reference_or_lookup | 3 | 0 | 1 | 2 | inspected, empty body | no |
| System Setting | `20732844-b64c-838b-a702-0760251c2bbd` | configuration | 3 | 0 | 0 | 2 | none on source | no |
| Bias | `20532844-b64c-830a-a965-078d9564e365` | reference_or_lookup | 2 | 0 | 1 | 1 | none on source | no |
| Trades | `ae732844-b64c-83ac-bc3d-877f1583856a` | primary_transactional | 44 | 8 | 23 | 68 | inspected, 3 blocks | no |
| Daily Reports | `d0432844-b64c-8342-8b97-07c590e3c0f4` | primary_transactional, reporting | 14 | 7 | 1 | 5 | inspected, empty body | no |
| Weekly Report | `b9e32844-b64c-8207-90a6-0765acd55916` | primary_transactional, reporting | 13 | 8 | 3 | 2 | inspected, empty body | no |
| Monthly Reports | `b7b32844-b64c-833d-bd1a-07202e0c1bb2` | primary_transactional, reporting | 15 | 8 | 1 | 5 | inspected, empty body | no |
| Yearly Reports | `cff32844-b64c-827b-a3fc-07c7258d1de6` | primary_transactional, reporting | 17 | 10 | 1 | 5 | inspected, empty body | no |
| LeaderBoard | `b9232844-b64c-8315-b227-87888cf1b299` | derived_or_formula_driven, reporting | 11 | 7 | 2 | 7 | inspected, empty body | no |
| Psychology Tracker | `e4f32844-b64c-83b1-8a90-87cf619cacfc` | primary_transactional, decision_quality | 18 | 7 | 2 | 1 | inspected, empty body | no |
| Date Year Report | `1fa32844-b64c-83ac-ba77-075aceb4b619` | derived_or_formula_driven, reporting | 8 | 4 | 3 | 2 | inspected, empty body | no |
| Date Month Report | `8f232844-b64c-83e5-a1fe-87e82ff64a8e` | derived_or_formula_driven, reporting | 8 | 4 | 3 | 2 | inspected, empty body | no |
| Date Day Report | `f0132844-b64c-825e-b497-073a71997b4f` | derived_or_formula_driven, reporting | 14 | 10 | 3 | 2 | inspected, empty body | no |
| Date Hour Report | `fd432844-b64c-824f-a257-0717db958f4e` | derived_or_formula_driven, reporting | 15 | 11 | 3 | 2 | none on source | no |
| Books | `63b32844-b64c-826a-b184-87803975f863` | reference_or_lookup, personal_library_container | 18 | 4 | 4 | 5 | inspected, 2 blocks | no |
| Books Categories | `ab432844-b64c-8307-924a-873ae1e577bb` | reference_or_lookup | 3 | 1 | 1 | 2 | inspected, empty body | no |
| Book Authors | `30632844-b64c-820b-ab48-07272fe4c474` | reference_or_lookup | 4 | 1 | 1 | 1 | inspected, empty body | no |
| Books Quotes | `daa32844-b64c-82e0-a0f6-07daef62f863` | reference_or_lookup | 4 | 1 | 1 | 6 | inspected, empty body | no |
| Books Stats | `5de32844-b64c-8322-896c-872977ee245f` | derived_or_formula_driven, reporting | 4 | 1 | 2 | 1 | inspected, empty body | no |
| Resources Categories | `d0232844-b64c-8375-8a55-87cb6d496503` | reference_or_lookup | 3 | 1 | 1 | 2 | inspected, empty body | no |
| Resources Type | `81732844-b64c-83d7-a883-875cfbd8934a` | reference_or_lookup | 3 | 1 | 1 | 2 | inspected, empty body | no |
| Resources Items | `82c32844-b64c-83ec-bf92-878c8c37790a` | reference_or_lookup | 7 | 0 | 2 | 7 | inspected, 3 blocks | no |
| Notebooks | `8bc32844-b64c-82c4-88d7-072402c8ccbd` | reference_or_lookup | 6 | 3 | 1 | 2 | inspected, empty body | no |
| Notes | `39632844-b64c-82a4-b69c-07c446493cdc` | primary_transactional | 6 | 0 | 2 | 12 | inspected, empty body | no |
| Note Type | `24a32844-b64c-8221-b226-07e29e84f2fe` | reference_or_lookup | 3 | 1 | 1 | 2 | inspected, empty body | no |
| Charts | `4d232844-b64c-8245-a501-0759fe1123a6` | structural | 1 | 0 | 0 | 1 | none on source | no |
| Tasks DataBase | `be532844-b64c-83c9-8547-87574165e68a` | primary_transactional | 9 | 4 | 1 | 11 | inspected, 2 blocks | no |
| Task-Tags DataBase | `d9f32844-b64c-8243-993b-87452d7047b0` | reference_or_lookup | 7 | 4 | 1 | 2 | inspected, empty body | no |
| Habits | `89032844-b64c-8302-8e1e-87ae6d99a5ca` | primary_transactional | 16 | 8 | 2 | 9 | inspected, empty body | no |
| Habits Records | `e1532844-b64c-828d-a95f-87e940c1fd4d` | primary_transactional | 3 | 0 | 1 | 1 | none on source | no |
| Habits Setting | `e1332844-b64c-82f1-ace8-07cf3169e68a` | configuration | 4 | 0 | 0 | 2 | inspected, empty body | no |
| Goals Tracker | `a3a32844-b64c-82ff-8df2-0775e7508b45` | primary_transactional | 10 | 4 | 2 | 4 | inspected, 1 blocks | no |
| Goals Tracker / Tasks | `78432844-b64c-830a-9240-87c803518341` | primary_transactional | 4 | 0 | 1 | 1 | inspected, empty body | no |
| Goals Tracker / Areas | `49732844-b64c-820a-b668-87e4e9b7f9ec` | reference_or_lookup | 4 | 2 | 1 | 2 | inspected, empty body | no |
| FinanceTracker / Accounts | `1dd32844-b64c-8332-b29b-87b796bcd2a5` | primary_transactional, finance_accounts | 11 | 4 | 5 | 3 | inspected, empty body | no |
| FinanceTracker / Expenses | `3ff32844-b64c-82ff-aa87-079c6b9e1371` | primary_transactional, finance | 5 | 0 | 2 | 10 | inspected, empty body | no |
| FinanceTracker / Incomes | `9a832844-b64c-8264-a17d-87cd05af9f5d` | primary_transactional, finance | 5 | 0 | 1 | 10 | inspected, empty body | no |
| FinanceTracker / Categories | `40c32844-b64c-82aa-8483-0738b15178be` | reference_or_lookup, finance | 7 | 4 | 1 | 2 | inspected, empty body | no |
| FinanceTracker / Accounts Transfers | `d3332844-b64c-834f-96c3-07ec39d083df` | primary_transactional, finance | 5 | 0 | 2 | 2 | inspected, empty body | no |
| FinanceTracker / Goals | `a8332844-b64c-8214-9060-8751c3e39f0a` | primary_transactional, finance | 8 | 3 | 1 | 6 | inspected, empty body | no |
| FinanceTracker / Subscriptions | `1c132844-b64c-821d-95b0-07557ec114d0` | primary_transactional, finance | 5 | 1 | 0 | 2 | inspected, empty body | no |
| Empty_DB | `d5d32844-b64c-83c1-aba8-0725baf9b94e` | structural_spacer | 1 | 0 | 0 | 14 | none on source | no |

## How to read a row

- Properties, formulas, and relations come from the signed-in schema export and were rechecked against the live Trading / Research collection.
- Views are `collection_view` records whose `collection_pointer` matches the collection id. Duplicate view names stay separate because each row in `exports/view-catalog.json` has its own id.
- Template "none on source" means the schema export stored no template page id. The other 69 templates were opened as blocks without creating a row.
- The five relations whose targets are missing are still counted on their source databases. See `relation-graph-analysis.md`.
