# Relation implementation

The reconciled model has 215 relation properties and 147 relationships.

| Storage | Count | Implementation |
| --- | --- | --- |
| Nullable foreign key | 82 | One column, `ON DELETE RESTRICT`, not unique |
| Junction to create | 60 | `source_id`, `target_id`, `position`, composite primary key |
| Junction flag false | 83 | No second table |
| Unresolved target | 5 | Metadata only |

Trades.Account holds the foreign key. Accounts.Live Trades does not. They are one relationship: `trades.account` references `trading_accounts`. There is no `trading_accounts__live_trades` table.

No relationship has both a foreign key and a second junction. Minimum participation is 0, so source columns are nullable. Sixty-seven opposite-side maximums stay unknown; no upper bound was invented.

Junction uniqueness is the pair of ids. `position` is ordering only. Self-relations use the same shape. Foreign keys are enforced. Deleting a referenced account fails and leaves history in place.

The older “73 suppressed junctions” figure is not the current `createTable: false` count of 83. This schema follows the current flags: 60 tables created, 83 not created.
