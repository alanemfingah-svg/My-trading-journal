# Consolidated Win Rate

Label: `[OWNER-REQUESTED ANALYTICS EXTENSION]`.

Definition:

Winning closed trades / (Winning closed trades + Losing closed trades) × 100

Rules:

- Closed trades only.
- Classification uses property `MB>A`.
- Break-even trades are counted for display and excluded from the denominator.
- Open trades and unclassified trades are excluded.
- A zero denominator returns an unavailable state, not `0%`.
- The result exposes wins, losses, break-even count, and the denominator.
- Account and account-type filters are arguments. They do not double-count a trade.
- Account and Model source formulas are not modified.

This metric is application analytics. It is not a recovered Notion formula.
