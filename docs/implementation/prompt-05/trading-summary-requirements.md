# Trading Summary requirements

A later summary must support one account and a consolidated set of eligible accounts. The contracted measures are closed trades, wins, losses, break-even, win rate, gross PnL, fees, net PnL, best trade, worst trade, actual RR, and the filters date, model, symbol, and session.

Win, Loss, and Break-even come from the manual marker `actual_rr_achieved_w_1_l_1_be_0` (source property `MB>A`): W(+1), L(-1), BE(0). That marker is not Actual RR and not the Outcome formula. Outcome remains the long formula for Prompt 06. The sign of Net PnL does not classify a trade.

Net PnL is Gross PnL minus Fees once formulas run. Duration is `dateBetween` in minutes. `#Day` is the weekday `dddd`. `Backtest?` is Account type equal to Backtest, not a column on the trade.

Win-rate formulas differ across Accounts, Models, and Reports. A proposed consolidated definition, wins divided by wins plus losses and excluding break-even, is not applied. `consolidatedWinRateRequiresApproval` is true.

Source metrics stay labeled as source. Any new metric must be labeled an owner-requested enhancement. None of these figures are calculated in Prompt 05.
