# Currency and decimals

Amounts, prices, quantities, multipliers, and capital are plain decimal strings. `strictDecimal` accepts only an optional sign, digits, and an optional fraction. Hex, binary, and scientific forms are rejected. Arithmetic uses `decimal.js`. The canonical string comes from the existing `canonicalize` helper.

A missing Gross PnL or Fees makes Net PnL null. A null is not stored as zero.

A trade currency is the optional `result_currency` on `backtest_trade_inputs`. The study reporting currency is not copied onto a trade. It is used only as the capital currency when a percent drawdown is requested.

Different currencies are not added. No rate is downloaded. A conversion is not performed, because no rate, direction, date, and source are stored.

The Notion dollar format on Gross PnL and Fees remains a display format. It is not a currency code.
