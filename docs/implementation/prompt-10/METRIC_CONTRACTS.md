# Metric contracts

Classification uses the Actual RR marker through `classifyMarker`:

| Stored value | Class |
| --- | --- |
| `1` | Win |
| `-1` | Loss |
| `0` | Break-even |
| any other present value | Unclassified |
| null or blank | Absent |

Absent is not a loss and is not zero. The class is never taken from PnL.

Win rate is wins / (wins + losses) on closed trades. Break-even, open, unclassified, and absent are outside the denominator. A zero denominator is `unavailable`, not zero.

Net PnL is gross minus fees, and only when both operands are canonical decimals. The formula cache column is not read.

Profit factor is total positive net divided by the absolute total negative net, in one currency, for a complete closed set. No losses returns `no_loss_observations`.

Expectancy is the average net of closed trades that have a net and one shared currency. If some closed trades are missing those fields, the status is `partial` and the excluded count is returned. Mixed currencies are `unavailable`.

Average gain, average loss, and average fees stay `unavailable` unless every closed trade in that population has the required value and one currency.

Best and worst trade are the extreme net in one currency. Missing rows make the result `partial` and do not mean a better decision.

Monetary drawdown walks closed trades by exit time in one currency. The percent needs a positive initial capital in that same currency. Without capital, the curve is cumulative Net PnL, not an equity curve.

Take rate is taken / (taken + skipped) on the run's observations.

Open trades are counted and are not given a realized result.
