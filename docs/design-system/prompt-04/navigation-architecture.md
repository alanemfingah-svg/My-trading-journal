# Navigation architecture

## Registry

`src/navigation/destinations.ts` is the typed registry. There are 26 destinations.

| Group | Count | Ids |
| --- | --- | --- |
| Primary | 9 | dashboard, journal, system, backtesting, bias-review, chart, news, research, leaderboard |
| Secondary | 9 | tasks, goals, habits, notebook, bookshelf, resources, finance-tracker, escape, system-database |
| Quick action | 6 | accounts, models, new-trade, new-task, new-goal, new-note |
| Utility | 2 | settings, streaks |

Ids do not change when a visible label changes. `sourceLabel` keeps Backtesing and LeaderBoard. `verifiedInNotion` is false for Settings and Streaks, and their evidence is `user-requirement`.

The four tabs are Dashboard (`/`), Journal (`/journal`), Chart (`/chart`), and Menu (`/menu`). Menu is the directory. It is not one of the 26 Notion destinations.

Every other id routes to `/destination/:id`. Tab destinations opened from the menu use the tab route, so the same screen is not stacked twice.

## Menu

The directory has four headings: Primary, Secondary, Quick actions, and Utility. Search calls `filterDestinations` on titles, source labels, and the short destination summary. It does not read trades, notes, or balances.

## Quick actions

The dashboard shows the six verified actions and an Actions control that opens the same set in a sheet. Choosing one opens an inactive screen. New Trade, New Task, New Goal, and New Note state that nothing is saved.

## Back behavior

- The tab root stays in the tab navigator.
- A destination pushed from a tab or from the menu pops with the system back gesture and with the on-screen Back button.
- An open action sheet consumes the hardware back press and closes.
- Escape does not load its page until Open external page is pressed. The URL is `https://musicforprogramming.net/latest/`, already recorded in the Prompt 01 blueprint.

## Parents

System Database records System as its parent. The four “new” actions record Journal, Tasks, Goals, and Notebook as parents. Those links are metadata. They do not create a deeper stack by themselves.
