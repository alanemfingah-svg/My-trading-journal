# Canonical data model

This is the model the next implementation prompt will build. No business table is created in this prompt.

Evidence labels: source identities are `[AUDIT EXPORT]` and, where restated below, `[DIRECTLY VERIFIED IN NOTION UI]`. Physical table and column choices are `[TECHNICAL RECOMMENDATION]`.

## Identity

Every business row gets a device-generated text primary key. `source_page_id` stores the Notion page id when a row is imported and stays null for rows created on Android.

`source_database` and `source_property` remember the Notion collection id, property id, original name, source type, application table, and application column. A renamed label does not move a column. A new property id adds a mapping row. A missing property id is reported and is not deleted automatically.

The foundation tables `schema_migrations` and `app_settings` already exist. They are not business tables.

## Domains

Trading journal rows live in `trades`. Trading accounts live in `trading_accounts`. Trading money movements live in `trading_transactions`. Finance accounts, expenses, incomes, transfers, goals, subscriptions, and categories use the `finance_*` tables. No foreign key crosses from `finance_accounts` to `trading_accounts`.

Symbols, models, sessions, order types, confluences, key levels, market conditions, SL management, and TP management stay separate lookup tables. Reports, bias statistics, and date reports stay separate derived tables. Tasks, goals, habits, habit records, books, authors, quotes, resources, notes, and notebooks stay separate tables. `Empty_DB` does not become a table.

The full column list, with source property ids, is `exports/source-to-sqlite-mapping.json`.

## Trades

Stored inputs include Status (`Open`, `Closed`), the account foreign key, the symbol foreign key, the model foreign key, Entry / Exit Date, Position (`Buy`, `Sell`), risk, stop-loss pips, Gross PnL, Fees, the manual Actual RR number, Max RR reached, and the screenshot link.

`Net PnL` is the formula `Gross PnL-Fees`. It is cached and is not an input.

`Backtest?` is the formula `Account.map(current.Type).format() == "Backtest"`. There is no independent backtest column.

`Outcome` is the long conditional formula. It does not write Actual RR.

`#Day` is `formatDate(Entry / Exit Date, "dddd")`.

`#Duration in Minutes` is `dateBetween(Entry / Exit Date.dateEnd(), Entry / Exit Date.dateStart(), "minutes")`.

Gross PnL and Fees use canonical decimal text. SQLite `REAL` is not their type.

Revision 03-R: a reciprocal pair is stored once. A limit of 1 becomes a nullable foreign key on that side and is unique only when both sides are limited to one, which does not occur in this schema. A property with no explicit limit shares that foreign key when its reciprocal is the limited side; otherwise it uses one junction. A missing reciprocal does not mean the other side is unlimited. The five relations aimed at missing collections are not given a foreign key or a junction table. See `relation-graph-analysis.md`.

## Decision quality

Bias Review, Trade Mistakes, Psychology Tracker, After-Action Report, and Lesson Learned are separate records linked to a trade. A win can be a poor decision. A loss can be a good decision. No score in those tables updates Net PnL, Outcome, or Actual RR. No scoring formula is invented.

## Numbers

Every Notion number is stored as canonical decimal text, including counts that the source typed as number, until a later prompt proves a specific field is a non-financial integer. Formula number caches use the same text form. Checkbox formulas cache as integers. Styled formula output is display-only.
