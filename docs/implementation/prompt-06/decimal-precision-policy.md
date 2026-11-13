# Decimal precision

Policy version: `prompt-06-decimal-1`.

decimal.js 10.6.0 remains the numeric engine. A clone uses precision 34 and half-even rounding for general arithmetic. `round()` uses half-up so `round(-0.6)` is `-1`, matching the documented example.

Authoritative amounts stay canonical decimal strings. SQLite columns for money stay `TEXT`. There is no `REAL` column in migration 002. JavaScript `number` is not the financial result.

Internal precision, database serialization, and display precision are separate. `format` and `formatNumber` do not change the stored decimal. Nothing rounds every amount to two places.

Division by zero returns `division-by-zero`. A blank numeric input returns `missing-number` rather than zero. Non-terminating operations such as square root, mean, and median are approximate at the stated precision. They are not infinitely exact.

`addMoney` still rejects mixed or unknown currencies. `formatNumber("usd")` in a source formula is a display label, not a conversion.
