# Relation and rollup register

Cardinality: a stored `limit` of 1 is a single-page relation. No stored limit is recorded as unlimited in the schema payload. A missing target schema is not replaced.

## Relations whose target schema is not in the workspace

These are the three previously inaccessible sources. They are referenced, and their schemas were not returned.

- Symbols.Market Direction → `3f0a8f99-d332-45d9-981d-403040854a4c`
- Symbols.psychology → `aa6688a3-b329-42db-b550-f02248683b78`
- Models.Trading Plan → `2279a196-6e7d-80e1-970c-000b14c0f4cd`
- Models.Market Direction → `3f0a8f99-d332-45d9-981d-403040854a4c`
- Models.psychology → `aa6688a3-b329-42db-b550-f02248683b78`

## Rollups

- Task-Tags DataBase.Tasks: aggregation `count`, target property type `title`, relation property id `swnF`.

## All relations

| Database | Property | Target | Reverse property | Limit |
| --- | --- | --- | --- | --- |
| Accounts | Advance Report | Advance Report | Account | none stored |
| Accounts | Daily Report | Daily Reports | Account | none stored |
| Accounts | Live Trades | Trades | Account | none stored |
| Accounts | Monthly Report | Monthly Reports | Account | none stored |
| Accounts | Transactions | Transactions / Database | Account | none stored |
| Accounts | Yearly Reports | Yearly Reports | Account | none stored |
| Advance Report | Account | Accounts | Advance Report | 1 |
| After-Action Report | Trade | Trades |  | 1 |
| Bias | Trades | Trades | Bias | none stored |
| Bias Review | Forecasted Bias | Bias |  | 1 |
| Bias Review | Instrument | Symbols |  | 1 |
| Bias Review | Related Bias Review | Bias Review | Related Bias Review | none stored |
| Bias Review | Trades | Trades | Bias Review | none stored |
| Bias STATS / Current Month | Bias Review | Bias Review |  | none stored |
| Bias STATS / Current Week | Bias Review | Bias Review |  | none stored |
| Bias STATS / Current Year | Bias Review | Bias Review |  | none stored |
| Bias STATS / Month | Bias Review | Bias Review |  | none stored |
| Bias STATS / Week Days | Bias Review | Bias Review |  | none stored |
| Bias STATS / Year | Bias Review | Bias Review |  | none stored |
| Book Authors | Books | Books | Author | none stored |
| Books | Author | Book Authors | Books | 1 |
| Books | Books Stats | Books Stats | Books | 1 |
| Books | Categories | Books Categories | Books | none stored |
| Books | Quotes | Books Quotes | Books | none stored |
| Books Categories | Books | Books | Categories | none stored |
| Books Quotes | Books | Books | Quotes | none stored |
| Books Stats | Books | Books | Books Stats | none stored |
| Books Stats | Related Book Stats | Books Stats | Related Book Stats | none stored |
| Confluences | Live Trades | Trades | Confluences | none stored |
| Confluences | Model | Models | Confluences | 1 |
| Confluences | Setting | System Setting |  | none stored |
| Confluences | Symbol | Symbols | Confluences | 1 |
| Daily Reports | Account | Accounts | Daily Report | 1 |
| Date Day Report | Model | Models | Date Day Report | 1 |
| Date Day Report | Setting | System Setting |  | none stored |
| Date Day Report | Symbol | Symbols | Date Day Report | 1 |
| Date Hour Report | Model | Models | Date Hour Report | 1 |
| Date Hour Report | Setting | System Setting |  | none stored |
| Date Hour Report | Symbol | Symbols | Date Hour Report | 1 |
| Date Month Report | Model | Models | Date Month Report | 1 |
| Date Month Report | Setting | System Setting |  | none stored |
| Date Month Report | Symbol | Symbols | Date Month Report | 1 |
| Date Year Report | Model | Models | Date Year Report | 1 |
| Date Year Report | Setting | System Setting |  | none stored |
| Date Year Report | Symbol | Symbols | Dates Report | 1 |
| Entry Performance | All_Trades (don't change) | Trades | Entry Performance | none stored |
| Entry Performance | Bais | Bias |  | 1 |
| Entry Performance | Confluences | Confluences |  | none stored |
| Entry Performance | Entry Signal | Entry Signal |  | 1 |
| Entry Performance | Key Levels | Key Levels |  | none stored |
| Entry Performance | Market Conditions | Market Conditions |  | none stored |
| Entry Performance | Model | Models |  | 1 |
| Entry Performance | News Impact | News Impact |  | 1 |
| Entry Performance | Order Type | Trading Order Types |  | 1 |
| Entry Performance | Related check_entries (don't change) | Entry Performance | Related check_entries (don't change) | none stored |
| Entry Performance | SL Management | SL Management |  | none stored |
| Entry Performance | Session | Market Sessions |  | 1 |
| Entry Performance | Setting | System Setting |  | none stored |
| Entry Performance | Symbol | Symbols |  | 1 |
| Entry Performance | TP Management | TP Management |  | none stored |
| Entry Performance | Time Frame | Time Frames |  | 1 |
| Entry Rules | Model | Models |  | 1 |
| Entry Signal | Live Trades | Trades | Entry Signal | none stored |
| Entry Signal | Model | Models |  | 1 |
| Entry Signal | Setting | System Setting |  | none stored |
| Entry Signal | Symbol | Symbols |  | 1 |
| Exit Rules | Model | Models |  | 1 |
| FinanceTracker / Accounts | Account Transfers In | FinanceTracker / Accounts Transfers | ToAccount | none stored |
| FinanceTracker / Accounts | Account Transfers out | FinanceTracker / Accounts Transfers | fromAccount | none stored |
| FinanceTracker / Accounts | Expenses | FinanceTracker / Expenses | Account | none stored |
| FinanceTracker / Accounts | Goals | FinanceTracker / Goals | Saving Accounts | none stored |
| FinanceTracker / Accounts | Incomes | FinanceTracker / Incomes | Account | none stored |
| FinanceTracker / Accounts Transfers | ToAccount | FinanceTracker / Accounts | Account Transfers In | 1 |
| FinanceTracker / Accounts Transfers | fromAccount | FinanceTracker / Accounts | Account Transfers out | 1 |
| FinanceTracker / Categories | Expenses | FinanceTracker / Expenses | Categories / Budgets | none stored |
| FinanceTracker / Expenses | Account | FinanceTracker / Accounts | Expenses | 1 |
| FinanceTracker / Expenses | Categories / Budgets | FinanceTracker / Categories | Expenses | none stored |
| FinanceTracker / Goals | Saving Accounts | FinanceTracker / Accounts | Goals | none stored |
| FinanceTracker / Incomes | Account | FinanceTracker / Accounts | Incomes | 1 |
| Goals Tracker | Areas | Goals Tracker / Areas | Goals Tracker | none stored |
| Goals Tracker | Goals Tracker / Tasks | Goals Tracker / Tasks | Goals Tracker | none stored |
| Goals Tracker / Areas | Goals Tracker | Goals Tracker | Areas | none stored |
| Goals Tracker / Tasks | Goals Tracker | Goals Tracker | Goals Tracker / Tasks | none stored |
| Habits | Habits Records | Habits Records | Habits | none stored |
| Habits | Habits Setting | Habits Setting |  | none stored |
| Habits Records | Habits | Habits | Habits Records | none stored |
| Key Levels | Live Trades | Trades | Key Levels | none stored |
| Key Levels | Model | Models |  | 1 |
| Key Levels | Setting | System Setting |  | none stored |
| Key Levels | Symbol | Symbols |  | 1 |
| LeaderBoard | Related LeaderBoard | LeaderBoard | Related LeaderBoard | none stored |
| LeaderBoard | Trades | Trades | LeaderBoard | none stored |
| Lesson Learned | Trade | Trades |  | 1 |
| Market Conditions | Live Trades | Trades | Market Conditions | none stored |
| Market Conditions | Model | Models |  | 1 |
| Market Conditions | Setting | System Setting |  | none stored |
| Market Conditions | Symbol | Symbols |  | 1 |
| Market Sessions | Live Trades | Trades | Session | none stored |
| Market Sessions | Model | Models | Sessions | 1 |
| Market Sessions | Setting | System Setting |  | none stored |
| Market Sessions | Symbol | Symbols | Sessions | 1 |
| Markets | Model | Models |  | 1 |
| Markets | Setting | System Setting |  | none stored |
| Markets | Symbols | Symbols | Market | none stored |
| Models | Confluences | Confluences | Model | none stored |
| Models | Date Day Report | Date Day Report | Model | none stored |
| Models | Date Hour Report | Date Hour Report | Model | none stored |
| Models | Date Month Report | Date Month Report | Model | none stored |
| Models | Date Year Report | Date Year Report | Model | none stored |
| Models | Live Trades | Trades | Model | none stored |
| Models | Market Direction | 3f0a8f99-d332-45d9-981d-403040854a4c |  | none stored |
| Models | News Impact | News Impact | Model | none stored |
| Models | Sessions | Market Sessions | Model | none stored |
| Models | Setting | System Setting |  | none stored |
| Models | Symbol | Symbols | Models | 1 |
| Models | Time Frames | Time Frames | Model | none stored |
| Models | Trade Errors | Trade Mistakes | Model | none stored |
| Models | Trading Plan | 2279a196-6e7d-80e1-970c-000b14c0f4cd |  | none stored |
| Models | Types of Trades | Types of Trades | Model | none stored |
| Models | psychology | aa6688a3-b329-42db-b550-f02248683b78 |  | none stored |
| Monthly Reports | Account | Accounts | Monthly Report | 1 |
| News Impact | Live Trades | Trades | News Impact | none stored |
| News Impact | Model | Models | News Impact | 1 |
| News Impact | Setting | System Setting |  | none stored |
| News Impact | Symbol | Symbols | News Impact | 1 |
| Note Type | Notes | Notes | Type | none stored |
| Notebooks | Notes | Notes | Notebook | none stored |
| Notes | Notebook | Notebooks | Notes | 1 |
| Notes | Type | Note Type | Notes | 1 |
| Pre-Trade Checklist | Model | Models |  | 1 |
| Psychology Tracker | &Trades | Trades | Psychology Tracker | none stored |
| Psychology Tracker | Related Psychology Tracker | Psychology Tracker | Related Psychology Tracker | none stored |
| Resources Categories | Resources | Resources Items | Categories | none stored |
| Resources Items | Categories | Resources Categories | Resources | none stored |
| Resources Items | Type | Resources Type | Resources | none stored |
| Resources Type | Resources | Resources Items | Type | none stored |
| SL Management | Live Trades | Trades | SL Management | none stored |
| SL Management | Model | Models |  | 1 |
| SL Management | Setting | System Setting |  | none stored |
| SL Management | Symbol | Symbols |  | 1 |
| Setup Grade | Live Trades | Trades | Setup Grade | none stored |
| Setup Grade | Model | Models |  | 1 |
| Setup Grade | Setting | System Setting |  | none stored |
| Setup Grade | Symbol | Symbols |  | 1 |
| Symbols | Confluences | Confluences | Symbol | none stored |
| Symbols | Date Day Report | Date Day Report | Symbol | none stored |
| Symbols | Date Hour Report | Date Hour Report | Symbol | none stored |
| Symbols | Date Month Report | Date Month Report | Symbol | none stored |
| Symbols | Dates Report | Date Year Report | Symbol | none stored |
| Symbols | Live Trades | Trades | Symbol | none stored |
| Symbols | Market | Markets | Symbols | 1 |
| Symbols | Market Direction | 3f0a8f99-d332-45d9-981d-403040854a4c |  | none stored |
| Symbols | Models | Models | Symbol | none stored |
| Symbols | News Impact | News Impact | Symbol | none stored |
| Symbols | Sessions | Market Sessions | Symbol | none stored |
| Symbols | Setting | System Setting |  | none stored |
| Symbols | Time Frames | Time Frames | Symbol | none stored |
| Symbols | Trade Errors | Trade Mistakes | Symbol | none stored |
| Symbols | Types of Trades | Types of Trades | Symbol | none stored |
| Symbols | psychology | aa6688a3-b329-42db-b550-f02248683b78 |  | none stored |
| TP Management | Live Trades | Trades | TP Management | none stored |
| TP Management | Model | Models |  | 1 |
| TP Management | Setting | System Setting |  | none stored |
| TP Management | Symbol | Symbols |  | 1 |
| Task-Tags DataBase | Task_List | Tasks DataBase | Tag | none stored |
| Tasks DataBase | Tag | Task-Tags DataBase | Task_List | 1 |
| Time Frames | Live Trades | Trades | Entry TimeFrame | none stored |
| Time Frames | Model | Models | Time Frames | 1 |
| Time Frames | Setting | System Setting |  | none stored |
| Time Frames | Symbol | Symbols | Time Frames | 1 |
| Trade Mistakes | Live Trades | Trades | Mistakes | none stored |
| Trade Mistakes | Model | Models | Trade Errors | 1 |
| Trade Mistakes | Related Trade Mistakes | Trade Mistakes | Related Trade Mistakes | none stored |
| Trade Mistakes | Setting | System Setting |  | none stored |
| Trade Mistakes | Symbol | Symbols | Trade Errors | 1 |
| Trade Mistakes | Trades_STATS | Trades | Trade Mistakes STATS | none stored |
| Trade Timeline | Trade | Trades |  | 1 |
| Trades | Account | Accounts | Live Trades | 1 |
| Trades | Bias | Bias | Trades | 1 |
| Trades | Bias Review | Bias Review | Trades | none stored |
| Trades | Confluences | Confluences | Live Trades | none stored |
| Trades | Entry Performance | Entry Performance | All_Trades (don't change) | 1 |
| Trades | Entry Signal | Entry Signal | Live Trades | none stored |
| Trades | Entry TimeFrame | Time Frames | Live Trades | 1 |
| Trades | Key Levels | Key Levels | Live Trades | none stored |
| Trades | LeaderBoard | LeaderBoard | Trades | none stored |
| Trades | Market Conditions | Market Conditions | Live Trades | none stored |
| Trades | Mistakes | Trade Mistakes | Live Trades | none stored |
| Trades | Model | Models | Live Trades | 1 |
| Trades | News Impact | News Impact | Live Trades | 1 |
| Trades | Order Type | Trading Order Types | Live Trades | 1 |
| Trades | Psychology Tracker | Psychology Tracker | &Trades | none stored |
| Trades | SL Management | SL Management | Live Trades | none stored |
| Trades | Session | Market Sessions | Live Trades | 1 |
| Trades | Setup Grade | Setup Grade | Live Trades | 1 |
| Trades | Symbol | Symbols | Live Trades | 1 |
| Trades | TP Management | TP Management | Live Trades | none stored |
| Trades | Trade Mistakes STATS | Trade Mistakes | Trades_STATS | none stored |
| Trades | Type of Trade | Types of Trades | Live Trades | 1 |
| Trades | Weekly Report | Weekly Report | Trades | 1 |
| Trading / Research | Model | Models |  | 1 |
| Trading / Research | Ticker | Symbols |  | 1 |
| Trading Order Types | Live Trades | Trades | Order Type | none stored |
| Trading Order Types | Model | Models |  | 1 |
| Trading Order Types | Setting | System Setting |  | none stored |
| Trading Order Types | Symbol | Symbols |  | 1 |
| Transactions / Database | Account | Accounts | Transactions | 1 |
| Types of Trades | Live Trades | Trades | Type of Trade | none stored |
| Types of Trades | Model | Models | Types of Trades | 1 |
| Types of Trades | Setting | System Setting |  | none stored |
| Types of Trades | Symbol | Symbols | Types of Trades | 1 |
| Weekly Report | Account | Accounts |  | 1 |
| Weekly Report | Related Weekly_Report_DB | Weekly Report | Related Weekly_Report_DB | none stored |
| Weekly Report | Trades | Trades | Weekly Report | none stored |
| Yearly Reports | Account | Accounts | Yearly Reports | 1 |
