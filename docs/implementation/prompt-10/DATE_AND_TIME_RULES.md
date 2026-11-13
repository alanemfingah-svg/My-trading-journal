# Date and time rules

The Notion time zone is still unknown. A date-only entry (`YYYY-MM-DD`) is bucketed as that calendar date. It is not shifted to UTC and it is not given an invented local hour.

Date-time values use their calendar-date prefix for day, week, month, quarter, and year buckets. The clock is not reinterpreted.

Invalid calendar dates, including 31 February, produce no bucket and are excluded from the time chart.

Week buckets are ISO weeks of that calendar date. Inclusive custom bounds compare the calendar date.

Cumulative Net PnL for a run is ordered by exit time, then id. A chart group that is not a day is not turned into a cumulative line, because name order is not time order.

Drawdown still requires an exit time. A closed trade without one is excluded from the curve.
