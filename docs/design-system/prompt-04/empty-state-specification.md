# Empty-state specification

An empty state names the destination and says what a real record will do there. It does not say “Coming soon”, and it does not fill the gap with an example trade, a zero result, or a sample chart.

| Screen | Empty meaning |
| --- | --- |
| Dashboard | Summaries, charts, activity, goals, and habits wait for the owner’s records. The only figure treatment is the words “No figure”. |
| Journal | The first trade will appear in the list. This version does not save one. Open and Closed filter an empty list. |
| Chart | The five chart families need journal records. No line is drawn. |
| Bookshelf | The four reference titles are shown. Reading progress is absent on purpose. |
| Finance Tracker | Finance entries are separate from trading accounts. No balance is shown. |
| Research | A research entry can start later. `~DIU` is not an input. |
| News | No source is connected and nothing is scraped. |
| Leaderboard | No other traders are invented. |
| New Trade, New Task, New Goal, New Note | The screen is inactive. Save is disabled and explains that nothing is created. |
| Streaks | No streak number is calculated. |

The same `EmptyState` component is used. The title and message change with the screen. Placeholder panels add the section name, such as Cumulative or Forecast, so the structure is visible before data exists.
