# Prompt 04 — Native design system and navigation

This folder records the visual system and navigation built for My Trader's Master Journal. The work is a native Android interface on the existing Expo foundation. It does not implement trading records, formulas, automations, or seed data.

The branch is `cursor/journal-design-system-310c`, based on Prompt 03 review commit `98f09d3a26ef4aa74e6a1884a3a446f5ef1a4709`.

## What was verified

On 2026-11-13 the signed-in Notion page “Trader's Master Journal” contained these labels in the page text: Dashboard, Journal, System, Backtesing, Bias Review, Chart, News, Research, Leaderboard, Tasks, Goals, Habits, Notebook, Bookshelf, Resources, Finance Tracker, Escape, System Database, Accounts, Models, New Trade, New Task, New Goal, and New Note.

Settings and Streaks were not in that page text. They remain utility destinations, not dashboard buttons.

## How to read the rest

- [visual-direction.md](visual-direction.md) — what the product should feel like
- [design-tokens.md](design-tokens.md) and [theme-specification.md](theme-specification.md) — color, type, space, and appearance
- [component-library.md](component-library.md) — reusable components
- [navigation-architecture.md](navigation-architecture.md) and [screen-inventory.md](screen-inventory.md) — routes and screens
- [empty-state-specification.md](empty-state-specification.md) — what an empty screen says
- [accessibility-review.md](accessibility-review.md) and [visual-qa-report.md](visual-qa-report.md) — review limits
- [implementation-decisions.md](implementation-decisions.md) and [unresolved-items.md](unresolved-items.md) — choices and open items

Machine-readable copies live in [exports](exports).
