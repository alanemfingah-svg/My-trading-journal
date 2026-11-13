# Trading calculation semantics

Three dimensions stay separate.

Execution classification uses the manual number property `MB>A`, named `Actual RR achieved: W(+1), L(-1), BE(0)`. Win, loss, and break-even are not inferred from the sign of Net PnL. The property is not restricted to the range -1 to 1 by this engine.

Financial result is Gross PnL, Fees, Net PnL, currency, and missing data. Net PnL property `}u<f` is exactly `Gross PnL-Fees`. A break-even classification can still have a negative Net PnL when fees are present.

Decision quality lives on `decision_review`. A profitable trade can be a poor decision. The review row does not write Outcome or Net PnL.

Outcome property `[SUI` is the source `ifs` over exit quality: Maximum Profit, Great Exit, Profit Taken, Winning Trade Turned Loser, Loss Review Setup, Winner to BE but Fees Lost, Winner to Breakeven, Breakeven but Fees Lost, and Capital Protected. It is not Actual RR. One synthetic branch, Maximum Profit, was evaluated. The other branches remain compiled from the same expression and were not each given a golden fixture.

`Backtest?` property `vb>f` is `Account.map(current.Type).format() == "Backtest"`. There is no second backtest flag.

`#Day` property `E=FZ` is `formatDate(Entry / Exit Date, "dddd")`, the weekday name. Duration property `f<cg` is `dateBetween(Entry / Exit Date.dateEnd(), Entry / Exit Date.dateStart(), "minutes")`. Drawdown property `xN?R` keeps the recovered expression, including `-9e9`.

Source Win Rate formulas stay per collection. They are not rewritten to one denominator.

Metrics without a recovered definition are not given a number. That includes expectancy, profit factor, average R, and streak lengths. The contracts name them as undefined until a source expression or an owner decision exists.

Counts may later be combined across accounts. Amounts may not be summed across different or unknown currencies. No USD, EUR, or XAF rate is invented.
