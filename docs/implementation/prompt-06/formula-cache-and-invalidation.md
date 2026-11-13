# Cache and invalidation

Migration `003_formula_cache` adds `formula_result_cache`. The primary key is collection id, record id, and property id. A row also stores the formula version, AST version, serialized typed result, dependency version, evaluation status, evaluation time, and an error category.

The cache is derived. It is not a manual source column. Configuration saves do not write calculated values over Gross PnL, Fees, Actual RR, or Outcome.

A read misses when the dependency version differs. `invalidateFormulaCache` deletes rows for the affected formulas. `formulasAffectedBy` finds those formulas from the dependency edges. A stale row is not returned as a current result.

Formulas that use `now()` or `today()` are time-dependent. They must be recalculated from the injected clock rather than kept as a permanent cache entry. If invalidation cannot be shown to cover a change, recompute instead of serving the old financial value.

The cache test writes one synthetic row, rejects a newer dependency version, deletes the row, and confirms the old version is gone. No personal trade is stored.
