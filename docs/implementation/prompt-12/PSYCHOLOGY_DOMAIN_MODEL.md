# Psychology domain

Notion was read without opening a personal row.

Psychology Tracker `27532844-b64c-828d-8405-0154f56e474e` is a daily log: Day, mood before, during, and after, plan followed, notes, and a relation to Trades. It is not collection `aa6688a3-b329-42db-b550-f02248683b78`. That missing collection stays missing.

Bias Review `c9832844-b64c-8314-bc3f-81e6fb260187` has Name, Date, Instrument, Forecasted Bias, Confidence, and Bias Correct. The local `bias_review` table already stores that shape.

Trade Mistakes `a2e32844-b64c-8229-a879-810cf8a849a6` has Mistake, Model, Symbol, Live Trades, and Trades_STATS. The app does not add a second Mistakes property on the trade. Marks use `trade_mistake_mark`.

A review row is written only by `saveDecisionReview`. The document has before, during, and after notes, eight criteria, a checklist, and an optional plan snapshot.
