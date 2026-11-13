# Decision quality

A winning trade can still be a poor decision. Decision review does not update Net PnL, Outcome, or Actual RR.

The source already has `bias_review`, `trade_mistakes`, `psychology_tracker`, `after_action_report`, and `lesson_learned`. Those tables stay. They are not reused as a substitute for the requested review.

`decision_review` is an owner-requested extension. It stores a text primary key, a restricted foreign key to `trades`, and text columns: `bias_alignment`, `instrument_thesis`, `market_sentiment`, `sentiment_alignment`, `momentum`, `entry_quality`, `stop_placement`, `market_movement`, `take_profit_logic`, `plan_compliance`, `emotional_response`, `process_mistake`, `lesson_learned`, `corrective_action`, and `review_timing`. There is no score and no trigger that writes back to `trades`.

The dedicated review screen belongs to Prompt 12.
