# Metrics

These are application-extension descriptions. They are not the Notion chart formulas. The label on the run screen says “Extension metrics”.

| Metric | Rule | When unavailable |
| --- | --- | --- |
| Take rate | taken / (taken + skipped) | No observations. |
| Win rate | closed wins / (closed wins + closed losses) | No classified win or loss. Break-even, open, unclassified, and a missing `MB>A` are outside the denominator. |
| Class counts | exact `1` win, `-1` loss, `0` break-even. Anything else unclassified. Null or blank is absent, not a loss. | — |
| Net sum | Sum of Net PnL for closed trades that have both a net and an explicit currency, in one currency. | No such trade, or more than one currency. Missing rows make the result partial, with included and excluded counts. |
| Profit factor | Total positive nets / absolute total negative nets. | Any closed trade lacks a net or a currency. Zero losses return `no_loss_observations`, not a number. |
| Expectancy | Mean net of every closed trade. | Any closed trade lacks a net or a currency. |
| Monetary drawdown | Peak-to-trough of the cumulative net, ordered by exit time then id. | Any closed trade lacks a net, an exit time, or a currency. This is not an intratrade drawdown. |
| Percent drawdown | Same curve started from a positive initial capital in the same currency. | Capital missing, not positive, or in another currency. |
| Calculated gross | `(exit - entry) × quantity × multiplier` for a linear position. Quantity is signed: positive long, negative short. | Any input missing or not a plain decimal. Status `incomplete_inputs` lists the gaps. |

Net PnL used here is Gross PnL minus Fees, and only when both operands exist. The formula engine remains the display path on the trade screen. A missing operand is not zero.

A positive net with classification Loss, and a negative net with classification Win, stay in their source classes. The money does not change the class.
