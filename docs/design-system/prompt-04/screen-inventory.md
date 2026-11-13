# Screen inventory

Twenty-six registry screens plus the Menu directory. Details and empty copy are in `src/navigation/screen-blueprints.ts` and `exports/screen-inventory.json`.

## Classification

Verified in the Notion page text on 2026-11-13, preserved as destinations, and rebuilt as native screens:

Dashboard, Journal, System, Backtesting (source Backtesing), Bias Review, Chart, News, Research, Leaderboard (source LeaderBoard), Tasks, Goals, Habits, Notebook, Bookshelf, Resources, Finance Tracker, Escape, System Database, Accounts, Models, New Trade, New Task, New Goal, New Note.

Proposed application screens, not verified dashboard buttons:

Settings, Streaks, and the Menu directory.

## Native structure

- Dashboard: summary placeholders, the words “No figure”, the six quick actions, and a link to the journal.
- Journal: search, All / Open / Closed, and an inactive New Trade entry. No rows are loaded.
- System: verified areas, plus a warning that Market Direction, Trading Plan, and the missing psychology collection are omitted.
- Backtesting: its own empty destination. No backtest flag and no sample tests.
- Bias Review: Forecast, Confidence, observed result, and review status as separate explanations. No score.
- Chart: Cumulative, Daily, Weekly, Monthly, and R/R kept as separate empty panels. No chart library and no series.
- News: no headlines and no feed.
- Research: an entry point, with the missing `~DIU` field named and omitted.
- Leaderboard: private, with no sample traders.
- Bookshelf: four verified reference titles and an explicit statement that progress is not recorded.
- Resources: verified names, with no automatic navigation to those sites.
- Finance Tracker: separate from trading accounts, with no balances.
- Escape: the external page opens only from its button.
- System Database: a readable index. Internal identifiers and unresolved targets are not listed as modules.
- Accounts and Models: empty shells, without balances or unresolved plan fields.
- Settings: system appearance, without a stored preference.
- Streaks: a statement that habit streaks, trade streaks, and the old browser widget are different and that none is calculated.

## Deferred

Creating or editing a record, calculating PnL, drawing charts, connecting news, and seeding reference rows are later prompts. The screens name that work. They do not perform it.
