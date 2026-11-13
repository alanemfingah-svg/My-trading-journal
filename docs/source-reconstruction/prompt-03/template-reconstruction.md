# Template reconstruction

69 template pages were opened by id through the signed-in record API. No "new page from template" action was used, and no template was saved.

Evidence: `[DIRECTLY VERIFIED IN NOTION UI]`. Date: 2026-11-13.

21 templates have child blocks. 48 templates have an empty content array. An empty body is an inspected result, not a missing file.

Six databases have no template id in the source: System Setting, Bias, Date Hour Report, Charts, Habits Records, and Empty_DB.

## What was recovered

- Default titles include `Trade` on Trades, `account` on Accounts, `Report #` on Advance Report, `Daily Report`, `Monthly Report`, `Yearly Report`, and `Model #`.
- The Trades template also sets Status to `Open` and several relations to structural rows titled `do not remove this row`, `Don't Remove This Row`, `all`, `All`, or `Setting`.
- Two Trades template relations, property ids `MXIZ` and `dUXA`, are absent from the current schema. Their page targets returned no record body on 2026-11-13. That is an unavailable record, not a verified empty title. `[UNRESOLVED]`.
- Advance Report `QYKv`, Models `ZFVb`, and Exit Rules `a~HU` are also absent from the current schema. Their stored defaults are `0.02`, `0.02`, and `General`. Do not invent properties for them.
- Repeated section headings inside lookup templates include Definition, Key Insights & Notes, Visual Examples, and When to Use It. Bias Review sections include Bias Reason, Actual Price Action, Review Notes, and Screenshots.
- Image blocks and linked collection views were identified. Images were not copied. Linked rows were not read.

A template body does not create a database property. The Android form applies the recovered defaults and sections only.

The New Trade automation sets the title `Trade #`. The Trades template title is `Trade`. Those are different source paths and both stay.

| Database | Template id | Title | Body | Defaults | Limitations |
| --- | --- | --- | --- | ---: | --- |
| Advance Report | `c8d32844-b64c-8301-89f7-01d79ecf74ad` | Report # | empty | 1 |  |
| Transactions / Database | `0d432844-b64c-8383-a8d9-01efa691a858` | (empty) | empty | 0 |  |
| Accounts | `6ff32844-b64c-82ff-8623-81b01b4aa5bd` | account | empty | 0 |  |
| Symbols | `8c432844-b64c-8345-a18f-01fcb8568580` | (empty) | 7 blocks | 1 | Image blocks were identified and not copied. |
| Time Frames | `b2f32844-b64c-83f7-8baf-8198cf229d03` | (empty) | 7 blocks | 1 | Image blocks were identified and not copied. |
| Models | `99832844-b64c-83da-9a4b-01b7cfce721f` | Model # | 6 blocks | 3 | A linked collection view is present. Its rows were not read. |
| Confluences | `98832844-b64c-8347-ad03-0103bd0cd296` | (empty) | 7 blocks | 1 | Image blocks were identified and not copied. |
| Entry Signal | `75632844-b64c-831c-a935-01c67c751fe3` | (empty) | 7 blocks | 1 | Image blocks were identified and not copied. |
| Trading Order Types | `41632844-b64c-8261-9366-81b7b05844e1` | (empty) | empty | 1 |  |
| Types of Trades | `d6732844-b64c-82f1-9f3c-01b1e2f37177` | (empty) | 8 blocks | 1 | Image blocks were identified and not copied. |
| Bias Review | `cce32844-b64c-8244-9c3e-0170afa2d6cb` | (empty) | 5 blocks | 2 | A linked collection view is present. Its rows were not read. |
| Bias STATS / Year | `f8a32844-b64c-837a-b332-0131603ed0b2` | (empty) | empty | 1 |  |
| Bias STATS / Current Year | `d1132844-b64c-8291-9d30-019e497d64cb` | (empty) | empty | 1 |  |
| Bias STATS / Month | `8ed32844-b64c-8254-b42d-81861a4f5b5e` | (empty) | empty | 1 |  |
| Bias STATS / Current Month | `27932844-b64c-824c-9d74-016a1a0f7016` | (empty) | empty | 1 |  |
| Bias STATS / Week Days | `77c32844-b64c-831c-be66-019ed62a69cb` | (empty) | empty | 1 |  |
| Bias STATS / Current Week | `5b532844-b64c-83a8-8c24-817f41a217ec` | (empty) | empty | 1 |  |
| Market Sessions | `e1032844-b64c-8268-8b9a-016fcc5e60dd` | (empty) | 7 blocks | 1 | Image blocks were identified and not copied. |
| After-Action Report | `8a032844-b64c-8201-b48c-810ec8f90582` | (empty) | empty | 0 |  |
| Lesson Learned | `b6f32844-b64c-8307-923e-01c49e717bd3` | (empty) | empty | 0 |  |
| Key Levels | `f0232844-b64c-8268-9eec-81585b5caa1e` | (empty) | 7 blocks | 1 | Image blocks were identified and not copied. |
| Trade Timeline | `a2232844-b64c-82b9-b3eb-01218af25712` | (empty) | empty | 0 |  |
| Setup Grade | `49832844-b64c-8271-9ed5-810047c3ddb2` | (empty) | 8 blocks | 1 | Image blocks were identified and not copied. |
| Market Conditions | `24332844-b64c-83c2-889c-81ddd3ba8a33` | (empty) | 7 blocks | 1 | Image blocks were identified and not copied. |
| SL Management | `bf132844-b64c-8222-a726-0164bb26eb05` | (empty) | 8 blocks | 1 | Image blocks were identified and not copied. |
| TP Management | `10c32844-b64c-8215-9952-8184c0e4119f` | (empty) | 8 blocks | 1 | Image blocks were identified and not copied. |
| Trading / Research | `39b32844-b64c-8327-acea-814e91a11bd0` | ‣ | 4 blocks | 0 |  |
| Trade Mistakes | `fdf32844-b64c-831e-b1f1-01c76bfd91c9` | (empty) | 8 blocks | 2 | Image blocks were identified and not copied. |
| News Impact | `9c432844-b64c-8379-8682-817d94735dbb` | (empty) | 8 blocks | 1 | Image blocks were identified and not copied. |
| Entry Performance | `eb832844-b64c-828f-9402-81c6bf7b99e8` | (empty) | empty | 2 |  |
| Markets | `caa32844-b64c-83e0-879f-814ff0e1dc74` | (empty) | empty | 1 |  |
| Pre-Trade Checklist | `1e032844-b64c-820b-bf4b-01822b93484b` | (empty) | empty | 0 |  |
| Entry Rules | `83432844-b64c-8254-9e95-01364c782bbf` | (empty) | empty | 0 |  |
| Exit Rules | `02632844-b64c-8394-ac45-012a1bfc7025` | (empty) | empty | 1 |  |
| Trades | `7ad32844-b64c-83b1-b088-01f45c33c9c5` | Trade | 3 blocks | 9 | One or more default relations point at a page whose title could not be read. |
| Daily Reports | `93132844-b64c-8360-8d07-01d1c3ea8881` | Daily Report | empty | 1 |  |
| Weekly Report | `93332844-b64c-83e9-82d6-81c8de75200a` | Ignore | empty | 0 |  |
| Monthly Reports | `40132844-b64c-82c5-a2cf-815e30ca7b6b` | Monthly Report | empty | 1 |  |
| Yearly Reports | `d5c32844-b64c-830a-9631-019bca3fdebd` | Yearly Report | empty | 1 |  |
| LeaderBoard | `b3832844-b64c-836c-b0d2-81627cb3508c` | (empty) | empty | 1 |  |
| Psychology Tracker | `a0932844-b64c-8366-9a8b-013c6788e5bc` | ‣ | empty | 2 |  |
| Date Year Report | `da532844-b64c-8251-ad1f-815a820cc328` | (empty) | empty | 1 |  |
| Date Month Report | `bdd32844-b64c-8320-96aa-81d4bce0c5ce` | (empty) | empty | 1 |  |
| Date Day Report | `06232844-b64c-8231-964f-01b28d31c3c4` | (empty) | empty | 1 |  |
| Books | `0fb32844-b64c-83c4-a6aa-819e75222c2f` | (empty) | 2 blocks | 2 |  |
| Books Categories | `15b32844-b64c-8293-9139-81a2d3deac0c` | (empty) | empty | 0 |  |
| Book Authors | `cbb32844-b64c-821a-8a49-811e522e5a61` | (empty) | empty | 0 |  |
| Books Quotes | `2cb32844-b64c-83a0-9aca-810940d5f461` | (empty) | empty | 1 |  |
| Books Stats | `f4032844-b64c-8201-a71e-813c450549ff` | Ignore | empty | 0 |  |
| Resources Categories | `b4a32844-b64c-82fc-980c-01f0f035789c` | (empty) | empty | 0 |  |
| Resources Type | `0f932844-b64c-824a-94c1-81bd6073e36c` | (empty) | empty | 0 |  |
| Resources Items | `6ec32844-b64c-8354-b4b6-815eec54531d` | (empty) | 3 blocks | 1 |  |
| Notebooks | `81b32844-b64c-825e-b674-01066ba0d18e` | (empty) | empty | 1 |  |
| Notes | `13732844-b64c-82d6-88ff-01406d16dc31` | (empty) | empty | 2 |  |
| Note Type | `47532844-b64c-8377-81a3-01a9bf914c19` | (empty) | empty | 0 |  |
| Tasks DataBase | `4a732844-b64c-82fa-be23-012e275147b6` | (empty) | 2 blocks | 2 |  |
| Task-Tags DataBase | `35e32844-b64c-8273-bec4-8114d3a4d6ed` | (empty) | empty | 0 |  |
| Habits | `c1932844-b64c-8379-a252-01fb180542cb` | (empty) | empty | 2 |  |
| Habits Setting | `57f32844-b64c-8366-aeb4-814cb2cb096f` | Ignore | empty | 0 |  |
| Goals Tracker | `d1432844-b64c-83fb-b4e9-01ab8af32b4c` | (empty) | 1 blocks | 1 | A linked collection view is present. Its rows were not read. |
| Goals Tracker / Tasks | `18a32844-b64c-8227-92d3-81cf601ee667` | (empty) | empty | 0 |  |
| Goals Tracker / Areas | `49932844-b64c-82c4-93f4-8138dba5d857` | (empty) | empty | 0 |  |
| FinanceTracker / Accounts | `95932844-b64c-82c7-bc3a-01ef9efc47d0` | (empty) | empty | 0 |  |
| FinanceTracker / Expenses | `75232844-b64c-8391-8087-019d65830eaa` | (empty) | empty | 1 |  |
| FinanceTracker / Incomes | `42f32844-b64c-8350-b390-0116128a73ae` | (empty) | empty | 1 |  |
| FinanceTracker / Categories | `c5832844-b64c-8336-8fb2-013bafb27dbc` | (empty) | empty | 0 |  |
| FinanceTracker / Accounts Transfers | `51832844-b64c-83d8-90ea-819813055776` | (empty) | empty | 1 |  |
| FinanceTracker / Goals | `ab832844-b64c-83fd-ba92-012500a99104` | (empty) | empty | 1 |  |
| FinanceTracker / Subscriptions | `24132844-b64c-82f4-b4da-01450dea2204` | (empty) | empty | 1 |  |
