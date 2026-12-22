# My Trader's Master Journal — Prompt 01 Blueprint

Evidence labels used below: `[NOTION VERIFIED]`, `[USER SPECIFIED]`, `[TECHNICAL RECOMMENDATION]`, `[UNVERIFIED]`, `[BLOCKED]`. No screenshot pack was attached, so nothing is `[SCREENSHOT VERIFIED]`. No Notion page, row, or setting was changed. Personal trade amounts were not exported.

## A. Notion Access Verification

Connected workspace: **Espace de AI DIGITAL PRODUCTS**. Both source pages opened:

- [Trader's Master Journal](https://app.notion.com/p/3b232844b64c834bbb9281f2228c62ed), last edited 2026-10-27.
- [System Database](https://app.notion.com/p/2a332844b64c8362a10381fb30be2fa7), locked, last edited 2026-10-26.

What the integration can do: search, page bodies, data-source schemas, select and status options, relation targets and cardinality, saved view filters and chart configs, and title-only catalog names.

What it cannot do, and must not be treated as audited:

- `formulaCode://` URLs return `validation_error`. Every formula body is `[BLOCKED]`.
- Notion button blocks return as `unknown`. Deposit, Withdrawal, Save Today/Month/Year Report, habit Done, and every Quick Action label and action are `[BLOCKED]`.
- SQL cannot read formula or rollup columns (`notAvailableInQuerySql`).
- Three relation targets return 404 for this integration: Market Direction `collection://3f0a8f99-d332-45d9-981d-403040854a4c`, Trading Plan `collection://2279a196-6e7d-80e1-970c-000b14c0f4cd`, and a separate `psychology` source `collection://aa6688a3-b329-42db-b550-f02248683b78`. These are not the accessible Psychology Tracker.
- Page templates exist as URLs. Their button automations were not readable.

To unblock formulas, the owner needs to paste or screenshot each formula from the Notion formula editor, or share the databases with an integration that can return formula source. Until then, no formula will be invented.

## B. Complete Database Inventory

The System Database page lists exactly the 74 databases in the prompt, in the same seven groups. Each has a page URL and a `collection://` id. That inventory is `[NOTION VERIFIED]`.

The trade ledger is **not** one of those 74. `[NOTION VERIFIED]` **Trades** is `collection://ae732844-b64c-83ac-bc3d-877f1583856a`. Item 2, **Transactions / Database**, is deposits and withdrawals only: Type, Amount, Date, Notes, one Account. It is not the journal.

**Empty_DB** is a one-column spacer used by hidden linked views (filter: Name is empty). It is not a product module.

Full property schemas were read for Trades plus 32 of the 74: Advance Report, Transactions, Accounts, Symbols, Models, Bias Review, Market Sessions, Trading / Research, Trade Mistakes, Bias, Markets, Pre-Trade Checklist, Entry Rules, Exit Rules, System Setting, Daily Reports, Weekly Report, LeaderBoard, Psychology Tracker, Books, Resources Items, Notes, Tasks, Habits, Habits Records, Goals Tracker, Charts, FinanceTracker Accounts, Expenses, Incomes, Categories, and Empty_DB.

Identity, page URL, and collection id are verified for the other 42. Their property lists are still `[UNVERIFIED]` and must be fetched at the start of Prompt 03 before those tables are migrated: Time Frames, Confluences, Entry Signal, Trading Order Types, Types of Trades, the six Bias STATS databases, After-Action Report, Lesson Learned, Key Levels, Trade Timeline, Setup Grade, Market Conditions, SL Management, TP Management, News Impact, Entry Performance, Monthly Reports, Yearly Reports, the four Date reports, Books Categories, Book Authors, Books Quotes, Books Stats, Resources Categories, Resources Type, Notebooks, Note Type, Task-Tags, Habits Setting, Goals Tracker / Tasks, Goals Tracker / Areas, FinanceTracker transfers, goals, and subscriptions.

## C. Database Schema Findings

### Trades — the journal `[NOTION VERIFIED]`

User-entered: Trade (title), ID (auto-increment), Status (Open in progress, Closed complete), Account (one), Symbol (one), Model (one), Entry / Exit Date (range, `YYYY/MM/DD`, time `H:mm`), Position (Buy, Sell), % Risk, S/L Pips, Gross PnL (dollar), Fees (dollar), Actual RR achieved labeled `W(+1), L(-1), BE(0)` (number, manual), Max RR reached, Screenshots (files).

Relations, one unless noted: Bias, Entry Performance, Entry TimeFrame, News Impact, Order Type, Session, Setup Grade, Type of Trade, Weekly Report. Many-to-many: Bias Review, Confluences, Entry Signal, Key Levels, LeaderBoard, Market Conditions, Mistakes, Psychology Tracker, SL Management, TP Management, and a second relation Trade Mistakes STATS to the same Trade Mistakes database.

Formulas, source `[BLOCKED]`: Net PnL, Outcome, Backtest?, #Year, #Month, #Day, #Hour, #Duration in Minutes. Created time is system-generated.

Default template: Trade (`7ad32844-b64c-83b1-b088-01f45c33c9c5`).

Views: **Trades** and **Gallery** hide rows whose Backtest? formula is true, newest created first. **Open** also requires Status Open. Gallery cover is Screenshots.

### Accounts `[NOTION VERIFIED]`

Title `account`. Type select: Live, Evaluation, Backtest, Challange (original spelling). Manual numbers: Goal (dollar, 0 decimals), Deposit Amount, Withdrawal Amount. Buttons: Deposit, Withdrawal, Save Today Report, Save Monthly Report, Save Yearly Report. Relations: Live Trades (many), Transactions, Advance Report, Daily Report, Monthly Report, Yearly Reports.

Formulas, all `[BLOCKED]`: Initial Balance, Current Balance, Total Deposited, Total Withdrawn, Net PnL, Trades, %Win Rate, Goal Progress, plus a parallel set prefixed `!Today`, `!This Month`, and `!This Year` (balance, trades, win rate, PnL, RR, best trade, worst trade, models, best month, and date labels). Those `!` fields are what the Trading Summary galleries display. They are calculated, not typed.

### Models `[NOTION VERIFIED]`

Title Model. Status default Paused; also In Testing, Active. Manual: Show Metrics checkbox, Filter by Date. Symbol is one. Many-to-many with Confluences, Time Frames, Types of Trades, Sessions, News Impact, Trade Errors, and the four Date reports. Live Trades is many.

Formulas, source `[BLOCKED]`, names only: %Win Rate (without BE), Trades (%WR), Trade Outcomes, Average SL (Pips), Average Max Reached R/R, RR Summary, %Risk, Winning Streaks, Lossing Streaks, PnL, Performance Summary, Statistical Edge, Sharpe & Sortino Ratios, Average Trades Duration, (H)-Trades, (H) Trades !BE.

Inaccessible relations on this database: Market Direction, Trading Plan, and `psychology`.

### Symbols, sessions, markets, mistakes, bias `[NOTION VERIFIED]`

Symbols have the same performance-formula family as sessions (win rate, outcomes, average and total R/R, captured R/R %, streaks, net P/L, profit, loss, average SL, average duration). Market is one. Catalog names present today, not to be seeded: OIL, GBPUSD, US100, XAUUSD, NZDUSD, BTCUSD, AUDUSD, EURUSD, USDCHF, USDCAD, US30, USDJPY, US500. GBPJPY is not in this list.

Markets: Bonds, Other, Commoditay, Forex, Cryptocurrency, Stocks. Formulas: Trades, Outcomes, WR%.

Sessions: Asia, New York, Out of Session, London Close, London Open.

Bias: Bullish, Bearish, Range. Schema is only Name plus Trades.

Trade Mistakes include a checkbox **Mistake (Excluded from Stats)** and **Show STATS**, plus two separate trade relations (Live Trades and Trades_STATS). Labels include Forgotten Trade Plan, Overconfidence, Wrong Entry Point, Wrong Exit Point, Ignored Stop Loss, Risk Management Error, Emotional Trading, and others. One row is titled `do not remove this row` and Bias Review views explicitly exclude that phrase. That is a Notion view hack, not a product feature.

### Other audited structures

- Bias Review: Date, Instrument, Forecasted Bias, Confidence (High, Medium, Low), Bias Correct? checkbox, Archived, related reviews, trades. No score formula.
- Psychology Tracker: one row per day. Mood before and after (10 options), mood during (Overconfidence, Fear, Regret, Impulse, Revenge, FOMO, Hesitation, Indecision, Focus, Boredom, Greed), Trading Plan Followed? (No, Partially, Mostly, Yes 100%), My Performance (1–5 stars), free-text mistakes and reflection. PnL, WR%, Trades, Models are formulas `[BLOCKED]`.
- System Setting: two checkboxes, Display Trading Results and Display Backtesting Results.
- Advance Report: account snapshot formulas including a property named Drawdown. Source `[BLOCKED]`. The existence of the name does not prove a standard peak-to-trough definition.
- Daily Reports: persisted pages with Notes, Performance Rating 1–5, Cover, and formula snapshots. A button named Daily Reports. Monthly and yearly schemas are not yet fetched; weekly is fetched and is also mostly formulas.
- LeaderBoard: a select `S` chooses the dimension (Trades, Models, Accounts, Instruments, Type of Trade, Sessions, Entry TimeFrame, Confluences, Entry Signal, S/L Pips, % Risk, Years, Months, Hours). Ranking numbers are formulas `[BLOCKED]`.
- Books: Pages, Pages Read, Progress (%) formula `[BLOCKED]`, Status (Not started, Next, Wish List, Reading, Finished; default Not started), Favorite, Yearly Reading Goal, Rating stars, cover image, Started, Finished, one Author, many Categories and Quotes, one Books Stats.
- Notes: Notebook, Type, Status (Inbox, Processing, Completed, Pinned, Archived), created and edited times.
- Tasks: Due Date, Priority (Low, Medium, High), Status as a select (To Do, In Progress, Done, Review, Archived), one Tag. Hours, Minutes, Time, and `p?` are formulas `[BLOCKED]`.
- Habits: color, description, archived, Done and !Done buttons, records relation. Formulas `[BLOCKED]`: Today ?, Streak, This Week, This Month, This Year, Monthly Completion, STATS, Month.
- Habit Records: Name, Date, Habits. This is the completion log. It is separate from the dashboard streak widget.
- Goals Tracker: Name, Deadline, Archived, Areas, related tasks, auto ID. Progress and two unnamed formulas are `[BLOCKED]`.
- FinanceTracker Accounts are a different database from trading Accounts. Manual Initial Amount. Relations to incomes, expenses, transfers in, transfers out, and finance goals. Current Balance, inAmount, outAmout, and Stats are formulas `[BLOCKED]`. There is no relation to trading Accounts.
- Expenses: Name, Amount, date, one finance account, many categories. Incomes: Name, Amount, date, one account, Categories select currently containing only Trading. Categories: Monthly Budget and formula usage, including the misspelled Useage-bar.
- Charts database: title only. It does not store chart definitions. Charts are saved views on Trades.
- Checklist, Entry Rules, and Exit Rules: a name, a checkbox, and one Model. They are model playbooks, not per-trade answers.

Dollar number format is a Notion display setting. It is not proof that every account is USD. `[UNVERIFIED]`

## D. Formula and Calculation Register

No formula source was readable. Confidence for every row below is **blocked**. Dependencies are inferred only from property names and relations, and are marked as such. They are not implementations.

- Net PnL on Trades. Inputs likely Gross PnL and Fees. Logic `[BLOCKED]`. Missing fees and zero PnL `[UNVERIFIED]`.
- Outcome on Trades. Separate from the manual Actual RR field. Do not assume Outcome equals that number.
- Actual RR. Manual number whose label says win +1, loss -1, break-even 0. It can store other magnitudes because it is a free number. `[NOTION VERIFIED]` type, `[UNVERIFIED]` whether users only enter -1, 0, and 1.
- Backtest?. Used as a checkbox formula in live views (`every` result is false). The page instruction says a backtest is a trade on an account whose Type is Backtest. The formula body that implements that is `[BLOCKED]`.
- Account balance family. Names imply initial balance, deposits, withdrawals, and net PnL. Exact order, sign of withdrawals, and whether open trades count are `[BLOCKED]`.
- Win rate. Models expose both a win rate and **%Win Rate (without BE)**. Break-even is therefore a deliberate special case, but the numerator and denominator are `[BLOCKED]`.
- Duration. `#Duration in Minutes` exists on Trades and average duration exists on Models, Symbols, Sessions, and Mistakes. Whether it uses the end of Entry / Exit Date is `[UNVERIFIED]`.
- Streaks on Models. Separate winning and losing formulas. Treatment of break-even inside a streak is `[BLOCKED]`. These are trading streaks.
- Habit Streak. Separate formula on Habits, fed by Habit Records. `[BLOCKED]`. Not the same system as the dashboard widget.
- Sharpe, Sortino, and Statistical Edge on Models. Names only. Risk-free rate, period, and sample rules are `[BLOCKED]`. Do not substitute textbook definitions without approval.
- Book Progress (%). Inputs are Pages and Pages Read. Division rule, zero pages, and pages read above total are `[BLOCKED]`. The new app must still compute progress from those two numbers, per `[USER SPECIFIED]`.
- Finance Current Balance and budget Usage. `[BLOCKED]`. Trading accounts and finance accounts stay separate.
- Drawdown on Advance Report. Name only. A chart of drawdown is allowed only after the definition is approved.
- Date boundaries and timezone. Notion did not expose a timezone. The live TradingView chart embed uses `Etc/UTC`. Stored trade times may not. `[UNVERIFIED]`
- Rounding. Only Goal uses precision 0. Other dollar fields use Notion dollar format. Exact rounding `[UNVERIFIED]`.

Any improved definition (true equity-curve drawdown, time-weighted return, a documented Sharpe) will be written beside the original, not substituted for it.

## E. Original Application Structure

The same sidebar is repeated on Dashboard, Journal, System, Backtesting, Bias Review, Chart, News, Research, Leaderboard, Tasks, Goals, Habits, Notebook, Bookshelf, Resources, Finance Tracker, and Escape. `[NOTION VERIFIED]`

Primary: Dashboard, Journal, System, Backtesting (the Notion label is misspelled Backtesing), Bias Review, Chart, News, Research, Leaderboard.

Secondary: Tasks, Goals, Habits, Notebook, Bookshelf, Resources, Finance Tracker, Escape, System Database.

Dashboard composition:

- Six Quick Action buttons. Labels and actions `[BLOCKED]`. The requested set Accounts, Settings, Models, New Trade, New Task, New Goal, New Note, and Streaks is `[USER SPECIFIED]` and is not yet confirmed as those six buttons.
- A browser-local streak widget, storage key `streakWidget.v1`. One completion per local calendar day. Missing a day resets current to 0 and keeps max. This is not the Habits database. `[NOTION VERIFIED]` via the embed source.
- A life-progress widget, key `lifeWidget.v1`, with a placeholder date of birth and an 80-year span stored only in the browser. That placeholder is not the owner's identity and will not be copied.
- Trading Summary galleries: Today, Current Week, This Month, This Year, driven by the account `!` formulas and weekly report formulas.
- Linked Trades views: Cumulative, Daily, Weekly, Monthly, and R/R. Cumulative is a line of sum of Net PnL by day, cumulative, grouped by Account, excluding Status group In progress. Daily is the same without cumulative. Weekly and Monthly are columns. R/R is a line of sum of Actual RR by day, side by side by account. Account and Model filters are present but their saved values are empty, so they do not currently restrict rows.
- Left rail linked views: reading books, today's tasks, today's habits, goals, pinned notes, pinned resources, active research, recent bias reviews, and the three model checklists.
- News column and a column headed Trading Economics.

Journal adds a live chart embed and the live-only trade table. Backtesting is the same Trades database with the instruction to pick an account of type Backtest. System currently shows the Entry Signal database. Chart page sections: Profitability Analysis (cumulative, daily, weekly, monthly P/L), Win Rate Breakdown, Risk & Reward Analysis, Trades Count Overview. The last three view configs were not opened in this pass. `[UNVERIFIED]` beyond their section titles.

Streaks is both a Habits formula and a separate dashboard widget. It is not its own navigation item.

## F. Functional Requirements

Trading core `[NOTION VERIFIED]` unless noted: plan and record trades; separate live and backtest by account type; accounts with goals, deposits, withdrawals, and period summaries; models with status and a metric toggle; symbols under markets; sessions, bias, confluences, signals, order types, trade types, key levels, market conditions, SL and TP management, setup grade, entry performance, news impact; checklists per model; research watchlist with planned entry, stop, target, and status; bias reviews with a correct/incorrect flag; psychology days; mistakes with a stats-exclusion flag; leaderboard dimensions; persisted daily reports and report buttons; screenshots.

New decision review `[USER SPECIFIED]`: separate financial outcome from decision quality. Questions are listed in section I. This does not exist as a scored Notion database.

Analytics `[NOTION VERIFIED]` structure, `[USER SPECIFIED]` presentation: the chart sections above, KPI cards with the requested colors, live versus backtest comparison, automatic updates, filter-aware charts, and a real empty state. No chart quota.

Knowledge `[NOTION VERIFIED]`: books with real page progress, authors, categories, quotes, yearly goal flag, notes, notebooks, resources with URL, file, pin, category, and type.

Productivity `[NOTION VERIFIED]`: tasks, tags, habits, habit records, goals, areas, goal tasks. Habit streaks and trading streaks stay separate. `[USER SPECIFIED]`

Finance `[NOTION VERIFIED]`: budgets, accounts, incomes, expenses, month and year views, goals, subscriptions, transfers, categories. Not merged with trading accounts.

Escape `[NOTION VERIFIED]`: an entertainment embed, kept, not deleted.

Navigation improvements `[USER SPECIFIED]` and `[TECHNICAL RECOMMENDATION]`: search, filters, contextual actions, responsive layout, collapsible navigation. English names stay. Backtesing, Challange, Commoditay, Lossing, and outAmout can be shown with corrected labels only after the owner agrees; the stored original spelling stays recoverable.

## G. Trading Journal Data Model

```mermaid
erDiagram
  TradingAccount ||--o{ Trade : books
  TradingAccount ||--o{ CashTransaction : deposits_withdrawals
  TradingAccount ||--o{ PeriodReport : snapshots
  Market ||--o{ Symbol : classifies
  Symbol ||--o{ Trade : instrument
  Model ||--o{ Trade : strategy
  Model ||--o{ PlaybookItem : checklist_rules
  Trade }o--|| Session : during
  Trade }o--|| Bias : uses
  Trade }o--o{ Confluence : has
  Trade }o--o{ Mistake : records
  Trade }o--o{ PsychologyDay : reflects
  Trade }o--o{ BiasReview : tests
  Trade ||--o| DecisionReview : judged_separately
  FinanceAccount ||--o{ Income : receives
  FinanceAccount ||--o{ Expense : pays
  FinanceAccount ||--o{ Transfer : moves
```

`DecisionReview` is new. It links to a trade and does not change Net PnL. FinanceAccount has no foreign key to TradingAccount. Live and backtest are the same Trade table, distinguished by account type, matching Notion. A `ledger` value of live or backtest can be stored redundantly only after the Backtest? formula is recovered, so the app does not invent the rule.

Lookup rows (sessions, biases, mistake labels, markets) are owner data. The new database starts empty. The names found in Notion are a reference list the owner may choose to re-enter. They will not be seeded.

## H. Financial and Trading Analytics

Verified chart behavior to reproduce:

- Cumulative and period P/L sum **Net PnL**, grouped by entry date, split by account.
- Open trades are excluded from the dashboard performance charts.
- R/R chart sums the manual Actual RR field, not a calculated R multiple.
- Best and worst trade, period win rate, and period RR already exist as account formulas whose math is blocked.
- Model and symbol pages repeat win rate, R/R, streaks, and duration.

Requested additions that are not a verified Notion chart: a polished equity curve, drawdown only after a definition is approved, yearly charts, distributions, model and symbol and account comparisons, frequency, and streak charts. `[USER SPECIFIED]` plus `[TECHNICAL RECOMMENDATION]`.

Chart library recommendation: **Apache ECharts** for the analytical charts, because it covers line, bar, distribution, heatmap, and small multiples in one maintained library and has no series quota. **TradingView Lightweight Charts** can draw the equity curve from our own numbers; it is open source and is not the licensed Charting Library. Official TradingView **embed widgets** stay the market-display layer. Widget prices are never inputs to PnL.

Empty data: every chart renders an explicit zero state. No sample curve.

KPI colors from the owner: total trades blue, wins green, losses red, break-even yellow, plus win rate, net PnL, total RR, best trade, and worst trade. Notion's own charts use a red theme; the card colors are a new requirement.

## I. Trade Decision Quality System

`[USER SPECIFIED]`. A profitable trade is not automatically a good decision. A losing trade is not automatically a bad one.

Store, per closed trade, independently of Outcome and Net PnL:

- Before and during: bias alignment, sentiment support or contradiction, momentum support, forced entry, stop placement versus structure, process adherence, emotional reaction, sufficiency of evidence, stated expectation, and information available at the time.
- After: what happened, whether the thesis stayed valid, whether execution matched the plan, correct decisions, incorrect decisions, factors outside control, the next change, one lesson, and one next-trade action.

Each item is a structured answer (yes, no, partial, or not applicable, plus a short note), not a hidden score. A later summary may count process adherence only if the owner approves that count. It will never be computed from PnL.

Connections to existing modules: Bias and Bias Review answer thesis quality. Psychology Tracker already has plan-followed and emotion lists at day level. Trade Mistakes record named errors and can be excluded from stats. After-Action Report and Lesson Learned are the narrative stores once their schemas are read. The new review references those rows. It does not replace them.

## J. External Integration Feasibility

The column titled Trading Economics is a **TradingView economic-calendar widget**, not tradingeconomics.com. `[NOTION VERIFIED]`

Embeds actually in use:

- Journal live chart: TradingView Advanced Chart widget, default `FX:EURUSD`, daily, UTC, dark, symbol change allowed.
- Market overview: TradingView market overview. Tabs are Indices, Stocks, Forex, Commodities, Crypto, and Bonds. Nasdaq is `FOREXCOM:NSXUSD`. Gold is `TVC:GOLD`.
- **USDT** is not a journal symbol and not a standalone overview ticker. It appears only as the quote currency on Binance pairs such as `BINANCE:ETHUSDT`. `[NOTION VERIFIED]`
- News: TradingView timeline, all symbols, plus a Dukascopy online-news applet.
- Calendar headed Trading Economics: TradingView events widget, importance and a fixed country list.
- Interest rates: Dukascopy interest-rate calendar.
- Forex heatmap: TradingView heatmap for EUR, USD, JPY, GBP, CHF, AUD, CAD, NZD, CNY.
- Earnings: Finlogix earning calendar.
- Correlation and market hours: Myfxbook widgets.
- Escape: `musicforprogramming.net/latest/`. Keep it as an external embed.
- Dashboard also has the local streak widget and life-progress widget described above.

TradingView widgets can be embedded with their required copyright and a link to TradingView. They are display-only. Real-time versus delayed depends on the symbol and the exchange, and the widget FAQ says the widgets are not a data license. The commercial Charting Library and a custom datafeed are not required and should not be licensed for this personal app. No scraping.

Trading Economics official API is a paid data service. Do not create an account or spend credits. Version 1 should keep the TradingView calendar widget already in the workspace. A Trading Economics subscription is a later decision with the price confirmed from their current plan page before any purchase.

## K. Architecture Recommendation

Recommended stack: a private **Cursor app**, one Next.js codebase, Postgres declared with `cursor-app.json`, and the Cursor identity helper for a private single-owner login. No users table and no extra auth library. The app is also a PWA so it can be installed on Android from the browser.

Why this one: the product is one owner, developed in Cursor, and must keep data across phone and desktop. Cursor private publishing already supplies sign-in, a Postgres database, and secret storage. A public multi-tenant service would add cost and risk without a requirement.

Alternatives: stay in Notion, which keeps the formulas but keeps the chart limit and the current interface; or a self-hosted VPS, which gives more file-storage control and adds servers, patching, and a monthly bill that needs approval.

Database: normalized Postgres. Trades, trading accounts, cash transactions, lookups, reviews, books, tasks, habits, and finance tables. Checks for required relations. Money stored as numeric, not floating point. A single TypeScript calculation module with tests. The module may not claim Notion parity until each formula is recovered.

Charts: ECharts plus Lightweight Charts, as above.

Market data: official widget embeds only.

Screenshots: Postgres is confirmed for structured data. Durable object storage is **not** confirmed in the Cursor app platform. `[UNVERIFIED]` Recommendation: a storage interface, files kept with the app's private data, and a full export. A paid bucket such as S3 or R2 is not selected unless the owner approves a price. Large screenshot history is the main capacity risk.

Backup: an in-app export of JSON or CSV for every table plus the screenshot files. Restore is tested before release. That is the protection against losing years of history.

Mobile: one responsive shell, collapsible navigation, large trade-entry controls, charts that scroll rather than shrink into unreadability.

Cursor the coding assistant does not provide a free AI runtime inside the finished app. No in-app model is assumed.

## L. Privacy, Security and Data Protection

The published app is private. Only the signed-in owner opens it. Every row is stored for that owner. The database starts empty: no sample trades, accounts, books, or PnL.

Trading, backtesting, personal finance, and learning stay in separate tables. Secrets, if a future integration needs one, are bound through Cursor app secrets and never written into the repo. Widget embeds do not receive journal data.

Exports are owner-initiated. Notion remains the untouched original until the owner decides otherwise. This project will not copy existing trades into the new app unless a later prompt explicitly asks for a migration.

## M. Fifteen-Prompt Roadmap

Each prompt ends only when its acceptance checks pass, not when files exist.

1. **Source audit and blueprint.** This document. Acceptance: access is honest, all 74 databases are identified, Trades is recognized as extra, formulas are marked blocked, and no app code exists.
2. **Foundation.** Private app shell, Postgres connection, identity, empty migrations for the audited tables, PWA manifest, design principles, and no sample data. Acceptance: the app boots to an empty signed-in shell and the database has tables but zero trades.
3. **Data model and calculation engine.** Finish the 42 unread schemas. Implement only approved calculations. Blocked formulas stay behind named gaps and tests that fail if someone treats a guess as parity. Acceptance: schema review matches Notion types, and every calculation test cites verified or explicitly approved logic.
4. **Design system and shell.** Navigation matching section E, responsive drawer, search, empty states. Acceptance: every primary and secondary destination opens, including Escape, on a phone-width and a desktop-width layout.
5. **Trading configuration.** Accounts, markets, symbols, models, sessions, timeframes, biases, confluences, signals, settings. Acceptance: the owner can create each lookup, and lists start empty.
6. **Live trades.** Create, edit, and close a trade with the verified fields. Acceptance: a trade saves, reopens, and filters by account, symbol, model, and status.
7. **Review and evidence.** Screenshots, timeline, thesis, and lesson links. Acceptance: a screenshot survives a reload and appears on the trade.
8. **Backtesting.** Same trade flow on backtest accounts, with live and backtest separated the way the verified views intend, once Backtest? is confirmed. Acceptance: a backtest account's trades do not appear in the live journal.
9. **Analytics.** ECharts dashboards, equity curve, the verified P/L and R/R charts, KPI cards, filters, empty state. Acceptance: zero trades show an empty state; one closed trade changes the curve; open trades stay off the performance charts.
10. **Market intelligence.** Bias Review and the approved widgets: TradingView chart, overview, tape, heatmap, calendar, Dukascopy, Finlogix, and Myfxbook. Acceptance: widgets render and no widget value is written into PnL.
11. **Psychology and decision quality.** Psychology Tracker plus the section I review. Acceptance: a winning trade can be saved with a poor process answer, and a losing trade with a sound one, and neither answer changes PnL.
12. **Knowledge.** Bookshelf with Pages Read / Total Pages, notes, resources. Acceptance: 50 of 200 pages shows 25 percent, and zero pages does not show a decorative percent.
13. **Productivity.** Tasks, goals, habits, records, and both streak systems kept distinct. Acceptance: a habit streak does not change when a trade wins.
14. **Finance, backup, remaining integrations.** Finance tracker and a tested export and restore. Acceptance: a finance transfer does not change a trading balance, and a restore reproduces the exported rows.
15. **Quality and private release.** Calculation, security, mobile, and integrity tests, then private publish. Acceptance: the owner can sign in on desktop and Android, data persists, and the export file restores into an empty database.

## N. Unresolved Issues

- Formula source for every calculated property, especially Net PnL, Outcome, Backtest?, balances, both win rates, streaks, Sharpe, Sortino, book progress, and finance balances.
- Button automations for deposits, withdrawals, report snapshots, habits, and quick actions.
- Property schemas for the 42 databases listed in section B.
- The three 404 relation targets.
- Whether Actual RR is only -1, 0, and 1.
- Timezone of Entry / Exit Date.
- Whether dollar format means USD for every account.
- Chart view configs for Win Rate Breakdown, Risk & Reward Analysis, and Trades Count Overview.
- Dashboard button labels, so the eight requested quick actions can be matched to the six existing buttons.
- Durable file storage limits for years of screenshots on a Cursor private app.
- Current Trading Economics price, only if the owner later wants that paid API.
- Owner approval before any corrected spelling replaces Backtesing, Challange, Commoditay, or Lossing in the interface.

## O. Final Readiness Assessment

Prompt 02 is ready to begin **after the owner approves this blueprint**. The foundation work does not depend on the missing formulas: app shell, private access, empty Postgres, and the tables whose schemas were verified.

Prompt 03 is not ready to claim calculation parity. Building guessed Notion formulas would violate the source-of-truth rule. The first task inside Prompt 03 is to finish the unread schemas and to receive the formula bodies, or the owner's written approval of replacement definitions, one calculation at a time.

No application code, database, dependency, or Notion change should be made before that approval.
