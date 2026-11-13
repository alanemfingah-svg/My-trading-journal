# Phase A

Prompt 06 commit `73ce433e210d935fca05f213ab7fec5cbbc9de58` is the parent. Migration 002 was loaded again in Prompt 06 and was not regenerated. This prompt adds only `004_trade_evidence`.

Trades has 44 source properties. The manual marker is `MB>A`. There is no second property named Actual RR. Net PnL is `}u<f`. Outcome is `[SUI`. Gross PnL and Fees stay text decimals. Formula columns stay null after a save.

The formula engine still has two verified formula cases and 420 partial formulas. This journal uses that engine and shows the compatibility status. An empty-record smoke test is not treated as parity.

No Prompt 05 or Prompt 06 defect required a rewrite of a sealed migration.
