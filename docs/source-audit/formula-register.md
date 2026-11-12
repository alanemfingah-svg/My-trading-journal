# Formula register

Evidence: signed-in Notion collection schema, field `formula2.code`, read on 12 November 2026 through the owner's browser session. Property tokens were replaced with the current property names from the same schemas. The text is the formula the editor stores. It was not rewritten into another syntax and it was not inferred from a result.

Formula properties: **423**. Expressions recovered: **423**. Expressions whose every property reference resolved: **422**. One formula still cites a property id that is not in the current schema.

Personal numeric results were not copied. A screenshot of the journal table was discarded because it showed account results.

## Priority formulas

### Trades — Net PnL

Result type: `{'type': 'number'}`. Status: `SOURCE_VERIFIED`.

```text
Gross PnL-Fees
```

### Trades — Outcome

Result type: `{'type': 'text'}`. Status: `SOURCE_VERIFIED`.

```text
ifs(
	Actual RR achieved: W(+1), L(-1), BE(0) > 0 and 
	Actual RR achieved: W(+1), L(-1), BE(0) / Max RR reached >= 0.9, 
		style("🚀 Maximum Profit!","green,green_background,c"),
	
	Actual RR achieved: W(+1), L(-1), BE(0) > 0 and 
	Actual RR achieved: W(+1), L(-1), BE(0) / Max RR reached >= 0.6,
		style("✅ Great Exit!","green,green_background,c"),
	
	Actual RR achieved: W(+1), L(-1), BE(0) > 0,
		style("💰 Profit Taken","green,green_background,c"),

	Actual RR achieved: W(+1), L(-1), BE(0) < 0 and Max RR reached > 0,
		style("💔 Winning Trade Turned Loser","red,red_background,c"),
	
	Actual RR achieved: W(+1), L(-1), BE(0) < 0,
		style("🔴 Loss, Review Setup","red,red_background,c"),

	Actual RR achieved: W(+1), L(-1), BE(0) == 0 and Max RR reached > 0 and Net PnL < 0,
		style("⚠️ Winner to BE but Fees Lost","orange,orange_background,c"),

	Actual RR achieved: W(+1), L(-1), BE(0) == 0 and Max RR reached > 0 and Net PnL >= 0,
		style("🟡 Winner to Breakeven","yellow,yellow_background,c"),

	Actual RR achieved: W(+1), L(-1), BE(0) == 0 and Max RR reached == 0 and Net PnL < 0,
		style("⚠️ Breakeven but Fees Lost","orange,orange_background,c"),

	style("🔵 Capital Protected","blue,blue_background,c")
)
```

### Trades — Backtest?

Result type: `{'type': 'checkbox'}`. Status: `SOURCE_VERIFIED`.

```text
Account.map(current.Type).format() == "Backtest"
```

### Trades — #Year

Result type: `{'type': 'text'}`. Status: `SOURCE_VERIFIED`.

```text
formatDate(Entry / Exit Date, "Y")
```

### Trades — #Month

Result type: `{'type': 'text'}`. Status: `SOURCE_VERIFIED`.

```text
formatDate(Entry / Exit Date, "MMMM")
```

### Trades — #Day

Result type: `{'type': 'text'}`. Status: `SOURCE_VERIFIED`.

```text
formatDate(Entry / Exit Date, "dddd")
```

### Trades — #Hour

Result type: `{'type': 'text'}`. Status: `SOURCE_VERIFIED`.

```text
formatDate(Entry / Exit Date, "H")
```

### Trades — #Duration in Minutes

Result type: `{'type': 'number'}`. Status: `SOURCE_VERIFIED`.

```text
dateBetween(Entry / Exit Date.dateEnd(), Entry / Exit Date.dateStart(), "minutes")
```

### Accounts — Initial Balance

Result type: `{'type': 'text'}`. Status: `SOURCE_VERIFIED`.

```text
lets(
	ib, Transactions.filter(current.Amount>0).sort(current.Date).reverse().first().Amount,
	"Initial Balance: " + style(ifs(ib, "$"+ib,"$0"), "gray,b")
)
```

### Accounts — Current Balance

Result type: `{'type': 'text'}`. Status: `SOURCE_VERIFIED`.

```text
let(
	pnl, Live Trades.map(current).filter(
		current.Status!="Open").map(current.Net PnL).sum(),
	current_b,
	sum(
	pnl,
	Transactions.filter(
		not(current.Account.empty()) and 
		not(current.Amount.empty())
	).map(current.Amount).sum()),
	
	style(
		current_b > 0 ?
			current_b.formatNumber("usd"):"$0",
		"blue"
	)
)
```

### Accounts — !Current Balance

Result type: `{'type': 'number'}`. Status: `SOURCE_VERIFIED`.

```text
lets(
	pnl, Live Trades.map(current).filter(
		current.Status!="Open").map(current.Net PnL).sum(),
	current_b,
	sum(
	pnl,
	Transactions.filter(
		not(current.Account.empty()) and 
		not(current.Amount.empty())
	).map(current.Amount).sum()),
	
	current_b > 0 ? current_b:0
)
```

### Accounts — Total Deposited

Result type: `{'type': 'text'}`. Status: `SOURCE_VERIFIED`.

```text
lets(
	d, Transactions.filter(current.Amount >0).map(current.Amount).sum(),
	"Total Deposited: " + style("$" + d, "gray,b")
)
```

### Accounts — Total Withdrawn

Result type: `{'type': 'text'}`. Status: `SOURCE_VERIFIED`.

```text
lets(
	w, Transactions.filter(current.Amount <0).map(current.Amount).sum(),
	"Total Withdrawn: " + style("$" + abs(w), "gray,b")
)
```

### Accounts — Net PnL

Result type: `{'type': 'text'}`. Status: `SOURCE_VERIFIED`.

```text
lets(
	pnl, Live Trades.map(current).filter(
		current.Status!="Open").map(current.Net PnL).sum(),
	pnl_f, pnl.formatNumber("usd", 1),
	
	init_b, Transactions.filter(
		not(current.Amount.empty())).sort(current.Created time).first().Amount,
	
	gain, ifs((round((pnl / init_b*100)*10) /10) <1, round((pnl / init_b*100)*10) /10,
		round(pnl / init_b*100)),
	
	if(
		pnl == 0, style("$0", "green"),
		pnl < 0 ? style("▼ -"+pnl_f.replace("-","") + " " + style("-%" + abs(gain), "c"), "red") : 
			style("▲ +"+pnl_f + " " + style("+%" + gain, "c"), "green")
	)
)
```

### Accounts — Trades

Result type: `{'type': 'text'}`. Status: `SOURCE_VERIFIED`.

```text
Live Trades.map(current).filter(current.Status!="Open").length().format().style("blue")
```

### Accounts — %Win Rate

Result type: `{'type': 'number'}`. Status: `SOURCE_VERIFIED`.

```text
lets(
	filtered_trades_n_be, 
	Live Trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) != 0 and 
		current.Status !="Open"),
	win_trades, filtered_trades_n_be.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0)>0).length(),
	round((win_trades / filtered_trades_n_be.length()) * 100) / 100
)
```

### Accounts — Goal Progress

Result type: `{'type': 'text'}`. Status: `SOURCE_VERIFIED`.

```text
lets(
	bar, style(substring("●●●●●●●●●●  ", 0, floor((!Current Balance/ Goal) * 10)), "red") + substring("○○○○○○○○○○ ", 0, ceil(10 - ((!Current Balance / Goal) * 10))),
	
	str, bar + " " + Current Balance + style(" / ","b") + 
	style(Goal.formatNumber("usd"),"blue"),
	
	ifs(
		Goal.empty() or Goal == 0, style("None", "blue,b"),
		!Current Balance/Goal >= 1, 
			style("Achieved ✅", "blue,b"),
		!Current Balance == 0 and Trades.toNumber() > 0, style("Loss ☹", "blue,b"),
		str
	)
)
```

### Models — %Win Rate (without BE)

Result type: `{'type': 'number'}`. Status: `SOURCE_VERIFIED`.

```text
lets(
	is_custom_date, not(Filter by Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Filter by Date.dateEnd(),
		Filter by Date.dateStart(), "days") == 0 : 
		false,
	is_symbol, not(Symbol.empty()),
	
	filtered_trades,
	if(
		is_symbol,
		Live Trades.filter(
		current.Symbol == Symbol and 
		current.Status != "Open" and 
		current.Actual RR achieved: W(+1), L(-1), BE(0) != 0),
		Live Trades.filter(
		current.Status != "Open" and 
		current.Actual RR achieved: W(+1), L(-1), BE(0) != 0)
	),

	filtered_trades,
	filtered_trades.filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Filter by Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Filter by Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Filter by Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	filtered_trades, filtered_trades.filter(
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		) and current.Status != "Open"
	),
	round(filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0)>0).length() / 
			filtered_trades.length() * 1000) / 1000
)
```

### Models — Winning Streaks

Result type: `{'type': 'text'}`. Status: `SOURCE_VERIFIED`.

```text
if(Show Metrics, lets(
    is_custom_date, not(Filter by Date.empty()),
    is_s_day, if(is_custom_date, dateBetween(Filter by Date.dateEnd(), Filter by Date.dateStart(), "days") == 0, false),
    is_symbol, not(Symbol.empty()),

    filtered_trades, Live Trades
        .filter(current.Status != "Open")
        .filter(if(is_symbol, current.Symbol == Symbol, true))
        .filter(
            if(is_custom_date and not(is_s_day),
                current.Entry / Exit Date.dateStart() >= Filter by Date.dateStart() and current.Entry / Exit Date.dateEnd() <= Filter by Date.dateEnd(),
            if(is_custom_date and is_s_day,
                current.Entry / Exit Date.dateStart().formatDate("L") == Filter by Date.dateStart().formatDate("L"),
                true
            ))
        )
        .sort(current.Entry / Exit Date.dateStart()),
		filtered_trades, filtered_trades.filter(
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
	),

    outcomes, filtered_trades.map(
        ifs(
            current.Actual RR achieved: W(+1), L(-1), BE(0) < 0, "L",
            current.Actual RR achieved: W(+1), L(-1), BE(0) > 0, "W",
            "B" 
        )
    ),
   
    streaks, if(outcomes.empty(), [],
        outcomes.join("").replaceAll("B", "L").split("L")
        .filter(current.length() > 0)
        .map(current.length())
    ),

    max_streak, if(streaks.empty(), 0, streaks.max()),
    avg_streak, if(streaks.empty(), 0, streaks.mean()),
    
    most_frequent_streak_data, if(streaks.empty(), [0, 0], 
        streaks.unique().map(let(
            streak_len, current,
            [streaks.filter(current == streak_len).length(), streak_len]
        )).sort().last()
    ),

    prefix, style("| ", "b", "red"),
		
		prefix + 
		"Max W Streak: " + style(round(max_streak),"blue,b") + "\n" +
		prefix +
		"Avg W Streak: " + style(round(avg_streak),"blue,b") + "\n" +
		prefix +
		"Most W Streak: " + 
			style(
				ifs(streaks.empty(), "(0%)", 
					most_frequent_streak_data.last() + " " +
					"(" + round( (most_frequent_streak_data.first() / streaks.length())*100 ) + "%)"
				)
			,"blue,b")
		
), "")
```

### Models — Lossing Streaks

Result type: `{'type': 'text'}`. Status: `SOURCE_VERIFIED`.

```text
if(Show Metrics, lets(
    is_custom_date, not(Filter by Date.empty()),
    is_s_day, if(is_custom_date, dateBetween(Filter by Date.dateEnd(), Filter by Date.dateStart(), "days") == 0, false),
    is_symbol, not(Symbol.empty()),

    filtered_trades, Live Trades
        .filter(current.Status != "Open")
        .filter(if(is_symbol, current.Symbol == Symbol, true))
        .filter(
            if(is_custom_date and not(is_s_day),
                current.Entry / Exit Date.dateStart() >= Filter by Date.dateStart() and current.Entry / Exit Date.dateEnd() <= Filter by Date.dateEnd(),
            if(is_custom_date and is_s_day,
                current.Entry / Exit Date.dateStart().formatDate("L") == Filter by Date.dateStart().formatDate("L"),
                true
            ))
        )
        .sort(current.Entry / Exit Date.dateStart()),
		
		filtered_trades, filtered_trades.filter(
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
	),

    outcomes, filtered_trades.map(
        ifs(
            current.Actual RR achieved: W(+1), L(-1), BE(0) < 0, "L",
            current.Actual RR achieved: W(+1), L(-1), BE(0) > 0, "W",
            "B" 
        )
    ),
   
    streaks, if(outcomes.empty(), [],
        outcomes.join("").replaceAll("B", "W").split("W")
        .filter(current.length() > 0)
        .map(current.length())
    ),

    max_streak, if(streaks.empty(), 0, streaks.max()),
    avg_streak, if(streaks.empty(), 0, streaks.mean()),
    
    most_frequent_streak_data, if(streaks.empty(), [0, 0], 
        streaks.unique().map(let(
            streak_len, current,
            [streaks.filter(current == streak_len).length(), streak_len]
        )).sort().last()
    ),

    prefix, style("| ", "b", "red"),
		
		prefix + 
		"Max L Streak: " + style(round(max_streak),"blue,b") + "\n" +
		prefix +
		"Avg L Streak: " + style(round(avg_streak),"blue,b") + "\n" +
		prefix +
		"Most L Streak: " + 
			style(
				ifs(streaks.empty(), "(0%)", 
					most_frequent_streak_data.last() + " " +
					"(" + round( (most_frequent_streak_data.first() / streaks.length())*100 ) + "%)"
				)
			,"blue,b")
		
), "")
```

### Models — Sharpe & Sortino Ratios

Result type: `{'type': 'text'}`. Status: `SOURCE_VERIFIED`.

```text
Show Metrics ? /* show metrics */
lets(
  is_custom_date, not(Filter by Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Filter by Date.dateEnd(),
		Filter by Date.dateStart(), "days") == 0 : 
		false,
	is_symbol, not(Symbol.empty()),
	
	filtered_trades, 
	if(
		is_symbol,
		Live Trades.filter(
			current.Symbol == Symbol and 
			current.Status != "Open" and 
			current.Actual RR achieved: W(+1), L(-1), BE(0) != 0
		),
		Live Trades.filter(
		current.Status != "Open" and 
		current.Actual RR achieved: W(+1), L(-1), BE(0) != 0)
	),

	filtered_trades,
	filtered_trades.filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Filter by Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Filter by Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Filter by Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	filtered_trades, filtered_trades.filter(
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
	),

  winning_trades, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0).length(),
  losing_trades, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) < 0).length(),
  gross_profit, filtered_trades.filter(current.Net PnL > 0).map(current.Net PnL).sum(),
  gross_loss, filtered_trades.filter(current.Net PnL < 0).map(current.Net PnL).sum(),
  total_trades, winning_trades + losing_trades,

  total_risk, filtered_trades.map(current.% Risk).sum(),
  weighted_returns, filtered_trades.map(current.Net PnL * (current.% Risk / total_risk)),
  average_return, if(total_trades > 0, weighted_returns.sum(), 0),

  squared_deviations, if(total_trades > 1, filtered_trades.map((current.Net PnL - average_return) ^ 2 * (current.% Risk / total_risk)).sum(), []),
  variance, if(total_trades > 1, squared_deviations.sum() / (total_trades - 1), 0),
  stdev_returns, variance ^ 0.5,

  sharpe_ratio, if(stdev_returns == 0, "Undefined", average_return / stdev_returns),

  negative_returns, filtered_trades.filter(current.Net PnL < 0).map(current.Net PnL),
  num_negative_returns, negative_returns.length(),
  average_negative_return, if(num_negative_returns > 0, negative_returns.sum() / num_negative_returns, 0),
  squared_deviations_downside, if(num_negative_returns > 1, negative_returns.map((current - average_negative_return) ^ 2).sum(), 0),
  variance_downside, if(num_negative_returns > 1, squared_deviations_downside / (num_negative_returns - 1), 0),
  downside_deviation, if(num_negative_returns > 1, variance_downside ^ 0.5, 0),

  sortino_ratio, if(downside_deviation == 0, "Undefined", average_return / downside_deviation),

  /* Output */
  style("| ", "b", "red") + "Sharpe Ratio: " + if(sharpe_ratio == "Undefined", style(sharpe_ratio, "b", "red"), style(format(round(sharpe_ratio * 100) / 100), "b", if(sharpe_ratio > 0, "green", "red"))) + "\n" +
  style("| ", "b", "red") + "Sortino Ratio: " + if(sortino_ratio == "Undefined", style(sortino_ratio, "b", "red"), style(format(round(sortino_ratio * 100) / 100), "b", if(sortino_ratio > 0, "green", "red")))
)
:""
```

### Models — Statistical Edge

Result type: `{'type': 'text'}`. Status: `SOURCE_VERIFIED`.

```text
Show Metrics ? /* show metrics */
lets(
	
	is_custom_date, not(Filter by Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Filter by Date.dateEnd(),
		Filter by Date.dateStart(), "days") == 0 : 
		false,
	is_symbol, not(Symbol.empty()),
	
	filtered_trades, 
	if(
		is_symbol,
		Live Trades.filter(
			current.Symbol == Symbol and 
			current.Status != "Open" and 
			current.Actual RR achieved: W(+1), L(-1), BE(0) != 0
		),
		Live Trades.filter(
		current.Status != "Open" and 
		current.Actual RR achieved: W(+1), L(-1), BE(0) != 0)
	),

	filtered_trades,
	filtered_trades.filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Filter by Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Filter by Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Filter by Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	filtered_trades, filtered_trades.filter(
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
	),

total_trades, filtered_trades.length(),

  win_rate_percentage, %Win Rate (without BE) * 100,

  avg_r_r, if(total_trades == 0, 0, filtered_trades.map(current.Actual RR achieved: W(+1), L(-1), BE(0) / current.% Risk).mean()),

  bewr_percentage, if(avg_r_r == 0, 0, 1 / (1 + avg_r_r) * 100),

  statistical_edge, if(bewr_percentage == 0, 0, (win_rate_percentage - bewr_percentage) / bewr_percentage),



  style("| ", "b", "red") + "Statistical Edge (SE): " +
  if(statistical_edge == 0, style("0", "b", "blue"),
    style(
      format(round(statistical_edge * 100) / 100),
      "b",
      if(statistical_edge > 0.3, "green", if(statistical_edge < 0.3, "red", ""))
    )
  ) + "\n" +
  style("| ", "b", "red") + "Win Rate: " +
    style(
      format(round(win_rate_percentage * 100) / 100) + "%",
      "b",
      "blue"
    )
   + "\n" +
   style("| ", "b", "red") + "BEWR: " +
    style(
      format(round(bewr_percentage * 100) / 100) + "%",
      "b",
      "blue"
    )
)
:""
```

### Books — Progress (%)

Result type: `{'type': 'text'}`. Status: `SOURCE_VERIFIED`.

```text
( format(round(Pages Read / Pages * 100)) +"%   " + (style(substring("■■■■■■■■■■ ", 0, floor((Pages Read/ Pages) * 10)), "red") + substring("□□□□□□□□□□ ", 0, ceil(10 - ((Pages Read / Pages) * 10)))) )
```

### Habits — Streak

Result type: `{'type': 'text'}`. Status: `SOURCE_VERIFIED`.

```text
lets(
readingRecords, Habits Records.map(current.Date.formatDate("YYYY-MM-DD").parseDate()).unique().sort(),
readingRecordsPushed, Habits Records.map(current.Date.formatDate("YYYY-MM-DD").parseDate()).sort().slice(1).concat([now()]),
breakOff, readingRecordsPushed.filter(current.dateBetween(readingRecords.at(index), "days") > 1).sort().last(),
"🔥 " + if(breakOff.empty(), readingRecords.length(), readingRecords.filter(current >= breakOff).length()) + " days"
)
```

### FinanceTracker / Accounts — Current Balance

Result type: `{'type': 'number'}`. Status: `SOURCE_VERIFIED`.

```text
sum(
	Initial Amount,
	Incomes.map(current.Amount).sum(),
	Expenses.map(current.Amount).sum().multiply(-1),
	inAmount,
	outAmout
)
```

### Advance Report — Drawdown

Result type: `{'type': 'text'}`. Status: `SOURCE_VERIFIED`.

```text
lets(
    all_trades, Account.map(current.Live Trades).flat().sort(current.Entry / Exit Date),

    if(empty(all_trades), "No Trades",
        lets(
            balance_history, all_trades.map(
                lets(
                    map_trade_date, current.Entry / Exit Date,

                    cumulative_pnl, all_trades.filter(
                        current.Entry / Exit Date <= map_trade_date
                    ).map(current.Net PnL).sum(),
                    
                    total_transactions, Account.map(
                        current.Transactions.filter(
                            current.Date <= map_trade_date
                        ).map(current.Amount).sum()
                    ).sum(),

                    [map_trade_date, total_transactions + cumulative_pnl]
                )
            ),
            list_length, length(balance_history),

            local_peaks, balance_history.filter(
                let(
                    prev_balance, if(index > 0, balance_history.at(index - 1).at(1), -9e9),
                    current_balance, current.at(1),
                    next_balance, if(index < list_length - 1, balance_history.at(index + 1).at(1), -9e9),
                    current_balance > prev_balance and current_balance > next_balance
                )
            ),
            
            drawdown_list, local_peaks.map(
                lets(
                    peak_balance, current.at(1),
                    peak_date, current.at(0),
                    balances_after, balance_history.filter(current.at(0) > peak_date),
                    trough_balance, balances_after.map(current.at(1)).min(),

                    if(empty(trough_balance) or peak_balance <= 0, 0, (peak_balance - trough_balance) / peak_balance)
                )
            ).filter(current > 0),

            max_dd, if(empty(drawdown_list), 0, drawdown_list.max()),
            avg_dd, if(empty(drawdown_list), 0, drawdown_list.mean()),
						px, style("| ", "red,b"),

            px +"Max DD: " + 
							style(format(round(max_dd * 1000) / 10) + "%", "blue,b") + "\n" +
            px +"Avg DD: " + 
							style(format(round(avg_dd * 1000) / 10) + "%", "blue,b")
        )
    )
)
```

## Every formula

### Accounts

#### !Current Balance

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	pnl, Live Trades.map(current).filter(
		current.Status!="Open").map(current.Net PnL).sum(),
	current_b,
	sum(
	pnl,
	Transactions.filter(
		not(current.Account.empty()) and 
		not(current.Amount.empty())
	).map(current.Amount).sum()),
	
	current_b > 0 ? current_b:0
)
```

#### !Date This Month

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
" " + style(today().formatDate("YYYY, MMMM"),"red,i,b") + 
if(
Monthly Report.filter(
	current.Report Created Time.formatDate("YYYY-MM") == 
		today().formatDate("YYYY-MM")).length() > 0," 💾☑", "")
```

#### !Date This Year

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
" " + style(today().formatDate("YYYY"),"red,i,b") + 
if(
Yearly Reports.filter(
	current.Report Created Time.formatDate("YYYY") == 
		today().formatDate("YYYY")).length() > 0," 💾☑", "")
```

#### !Date Today

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
" " + style(today().formatDate("MMMM D, Y"),"red,b,i") + 
if(
Daily Report.filter(
	current.Report Date.formatDate("MMMM D, Y") == 
		today().formatDate("MMMM D, Y")).length() > 0," 💾☑", "")
```

#### !This Month / Best-Trade

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
  filtered_trades, 
  Live Trades.filter(
      current.Entry / Exit Date.formatDate("YYYY-MM") == now().formatDate("YYYY-MM") and 
			current.Status != "Open"
   ),

  max, filtered_trades.filter(current.Net PnL >0).sort(current.Net PnL).last(), 

	style("| ", "b", "red") + "Best Trade: " + 
  
	ifs(
		max,
		max + "  " + style("+$" + max.Net PnL, "green,c"),
		style(0, "blue,b")
	)
)
```

#### !This Month / Current-Balance

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	net_pnl, Live Trades.filter(
			current.Status != "Open" and 
			current.Entry / Exit Date.formatDate("YYYY-MM") <= now().formatDate("YYYY-MM")).map(
				current.Net PnL).flat().sum(),
	
	transactions, Transactions.filter(
			current.Created time <= now()
			).map(current.Amount).flat().sum(),
			
	current_balance, sum(net_pnl, transactions),
	style("| ", "b", "red") + "Current Balance: " +
	style("$" + replaceAll(format(current_balance), "\\B(?=(\\d{3})+(?!\\d))", ","), "blue")
)
```

#### !This Month / Models

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
  trades, Live Trades.filter(
      current.Entry / Exit Date.formatDate("YYYY-MM") == now().formatDate("YYYY-MM") and 
			current.Status != "Open"
  ),
	
  models, trades.map(
		lets(
			current_model, current.Model,
			
			current_pnl, trades.filter(
				current.Model == current_model
			).map(current.Net PnL).sum(),
			
			style("∗ ", "blue") + current_model + "  " +
			ifs(
				current_pnl >= 0,
				style("+$" + current_pnl, "green,c,b"),
				style("-$" + abs(current_pnl), "red,c,b")
			) + "\n"
			
		)
		
	),
	
	
	ifs(models.length() > 0, 
		style("| ", "red,b") + " Models: " + "\n" + models.unique().join(""), 
			style("| ", "red,b") + " Models: " + style("0", "blue,b"))
)
```

#### !This Month / PnL

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
			current.Entry / Exit Date.formatDate("YYYY-MM") == now().formatDate("YYYY-MM") and 
			current.Status != "Open"),
	
	total_pnl, filtered_trades.map(current.Net PnL).sum(),
	
	trans, Transactions.filter(
			current.Created time <= now().formatDate("YYYY-MM-01").parseDate()
			.dateAdd(1, "months").dateSubtract(1,"days")
		).map(current.Amount).sum(),
	
	prev_pnl, Live Trades.filter(
			current.Entry / Exit Date <=
				now().formatDate("YYYY-MM-01").parseDate()
			.dateAdd(1, "months").dateSubtract(1,"days") and 
			current.Status != "Open").map(current.Net PnL).sum(),
	
	gain, ifs((round((total_pnl / (prev_pnl+trans)*100)*10) /10) <1, 
		round((total_pnl / (prev_pnl+trans)*100)*10) /10, round(total_pnl / (prev_pnl+trans)*100)),
			
	gross_profit, filtered_trades.filter(current.Net PnL > 0).map(current.Net PnL).sum(),
	gross_loss, filtered_trades.filter(current.Net PnL < 0).map(current.Net PnL).sum(),
	

	net_pnl, Live Trades.filter(
			current.Status != "Open" and 
			current.Entry / Exit Date.formatDate("YYYY-MM") == 
			now().formatDate("YYYY-MM")).map(
				current.Net PnL).sum(),
	
	
	
	style("| ", "b", "red") + "PnL: " + 
	if(
		total_pnl == 0,
		style("$0", "green"),
		total_pnl > 0 ? style("▲ +$" + total_pnl + " " + style("+%" + gain,"c,b"), "green") :
		style("▼ -$" + abs(total_pnl) + " " + style("-%" + abs(gain), "c,b"), "red")
	)
)
```

#### !This Month / RR

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
			current.Entry / Exit Date.formatDate("YYYY-MM") == now().formatDate("YYYY-MM") and 
			current.Status != "Open"),
	
	avg_rr, filtered_trades.map(current.Actual RR achieved: W(+1), L(-1), BE(0)).sum(),
	
	style("| ", "red,b") + "Total R/R: " + style(round(avg_rr *10) /10, "blue,b")
)
```

#### !This Month / Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		current.Entry / Exit Date.formatDate("YYYY-MM") == now().formatDate("YYYY-MM") and 
		current.Status!="Open"),
	
	all, filtered_trades.length().format().style("blue_background,c,b,blue"),
	win, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) > 0
	).length().format().style("green_background,c,b,green"),
	loss, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) < 0
	).length().format().style("red_background,c,b,red"),
	be, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) == 0
	).length().format().style("yellow_background,c,b,yellow"),
		
	style("| ", "b", "red") + "Trades: " + all + " " + win + " " + loss + " " + be
)
```

#### !This Month / WR

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		current.Entry / Exit Date.formatDate("YYYY-MM") == now().formatDate("YYYY-MM") and 
		current.Status!="Open" and current.Actual RR achieved: W(+1), L(-1), BE(0) !=0),
	win, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
	
	wr, round((win/filtered_trades.length()) *100 *100)/100,
	style("| ", "red,b") + "WinRate: " + style(format(wr) + "%", "blue,b")
)
```

#### !This Month / Worst-Trade

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
  filtered_trades, 
  Live Trades.filter(
      current.Entry / Exit Date.formatDate("YYYY-MM") == now().formatDate("YYYY-MM") and 
			current.Status != "Open"
   ),

  min, filtered_trades.filter(current.Net PnL <0).sort(current.Net PnL).first(), 

	style("| ", "b", "red") + "Worst Trade: " + 
  
	ifs(
		min,
		min + "  " + style("-$" + abs(min.Net PnL), "red,c"),
		style(0, "blue,b")
	)
)
```

#### !This Year / Best-Month

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	trades_filtered, Live Trades.filter(
			current.Status != "Open" and 
			current.Entry / Exit Date.formatDate("YYYY") == now().formatDate("YYYY")
		),
		
	worst, trades_filtered.map(current.#Month).unique().map(
		lets(
			current_month, current,
			
			pnl, trades_filtered.filter(
				current.#Month == current_month
			).map(
				current.Net PnL
			).sum(),
			
			format(pnl) + "|" + current
		)
	).sort().last().split("|"),
	
	month, worst.last(), pnl, toNumber(worst.first()).sum(),
	month.empty() ? "":
	ifs(pnl>0,
		style("| ", "b", "red") + "BestYMonth: " + style(month,"blue,b") + " " + if(pnl >= 0, 
			style(if(pnl>0, "+", "") + "$"+format(pnl), "green,c,b"),
			style("-$"+format(abs(pnl)), "red,c,b"))
		)
)
```

#### !This Year / Best-Trade

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
  filtered_trades, 
	  Live Trades.filter(
	          current.Entry / Exit Date.formatDate("YYYY") == now().formatDate("YYYY") and 
						current.Status != "Open"),

  max, filtered_trades.filter(current.Net PnL >0).sort(current.Net PnL).last(), 

	style("| ", "b", "red") + "Best Trade: " + 
  
	ifs(
		max,
		max + "  " + style("+$" + max.Net PnL, "green,c"),
		style(0, "blue,b")
	)
)
```

#### !This Year / Current-Balance

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	net_pnl, Live Trades.filter(
			current.Status != "Open" and 
			current.Entry / Exit Date.formatDate("YYYY") <= now().formatDate("YYYY")).map(
				current.Net PnL).flat().sum(),
	
	transactions, Transactions.filter(
			current.Created time <= now()
			).map(current.Amount).flat().sum(),
			
	current_balance, sum(net_pnl, transactions),
	style("| ", "b", "red") + "Current Balance: " +
	style("$" + replaceAll(format(current_balance), "\\B(?=(\\d{3})+(?!\\d))", ","), "blue")
)
```

#### !This Year / Models

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
  trades, Live Trades.filter(
      current.Entry / Exit Date.formatDate("YYYY") == now().formatDate("YYYY") and 
			current.Status != "Open"
  ),
	
  models, trades.map(
		lets(
			current_model, current.Model,
			
			current_pnl, trades.filter(
				current.Model == current_model
			).map(current.Net PnL).sum(),
			
			style("∗ ", "blue") + current_model + "  " +
			ifs(
				current_pnl >= 0,
				style("+$" + current_pnl, "green,c,b"),
				style("-$" + abs(current_pnl), "red,c,b")
			) + "\n"
			
		)
		
	),
	
	
	ifs(models.length() > 0, 
		style("| ", "red,b") + " Models: " + "\n" + models.unique().join(""), 
			style("| ", "red,b") + " Models: " + style("0", "blue,b"))
)
```

#### !This Year / PnL

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
			current.Entry / Exit Date.formatDate("YYYY") == now().formatDate("YYYY") and 
			current.Status != "Open"),
	
	total_pnl, filtered_trades.map(current.Net PnL).sum(),
	
	trans, Transactions.filter(
			current.Created time <= now().formatDate("YYYY").parseDate()
			.dateAdd(1, "years").dateSubtract(1,"days")
		).map(current.Amount).sum(),
	
	prev_pnl, Live Trades.filter(
			current.Entry / Exit Date <=
				now().formatDate("YYYY").parseDate()
			.dateSubtract(1,"days") and 
			current.Status != "Open").map(current.Net PnL).sum(),
	
	gain, ifs((round((total_pnl / (prev_pnl+trans)*100)*10) /10) <1, 
		round((total_pnl / (prev_pnl+trans)*100)*10) /10, round(total_pnl / (prev_pnl+trans)*100)),
			
	gross_profit, filtered_trades.filter(current.Net PnL > 0).map(current.Net PnL).sum(),
	gross_loss, filtered_trades.filter(current.Net PnL < 0).map(current.Net PnL).sum(),
	

	net_pnl, Live Trades.filter(
			current.Status != "Open" and 
			current.Entry / Exit Date.formatDate("YYYY-MM") == 
			now().formatDate("YYYY-MM")).map(
				current.Net PnL).sum(),
	
	
	
	style("| ", "b", "red") + "PnL: " + 
	if(
		total_pnl == 0,
		style("$0", "green"),
		total_pnl > 0 ? style("▲ +$" + total_pnl + " " + style("+%" + gain,"c,b"), "green") :
		style("▼ -$" + abs(total_pnl) + " " + style("-%" + abs(gain), "c,b"), "red")
	)
)
```

#### !This Year / RR

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
			current.Entry / Exit Date.formatDate("YYYY") == now().formatDate("YYYY") and 
			current.Status != "Open"),
	
	avg_rr, filtered_trades.map(current.Actual RR achieved: W(+1), L(-1), BE(0)).sum(),
	
	style("| ", "red,b") + "Total R/R: " + style(round(avg_rr *10) /10, "blue,b")
)
```

#### !This Year / Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		current.Entry / Exit Date.formatDate("YYYY") == now().formatDate("YYYY") and 
		current.Status!="Open"),
	
	all, filtered_trades.length().format().style("blue_background,c,b,blue"),
	win, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) > 0
	).length().format().style("green_background,c,b,green"),
	loss, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) < 0
	).length().format().style("red_background,c,b,red"),
	be, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) == 0
	).length().format().style("yellow_background,c,b,yellow"),
		
	style("| ", "b", "red") + "Trades: " + all + " " + win + " " + loss + " " + be
)
```

#### !This Year / WR

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		current.Entry / Exit Date.formatDate("YYYY") == now().formatDate("YYYY") and 
		current.Status!="Open" and current.Actual RR achieved: W(+1), L(-1), BE(0) !=0),
	win, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
	
	wr, round((win/filtered_trades.length()) *100 *100)/100,
	style("| ", "red,b") + "WinRate: " + style(format(wr) + "%", "blue,b")
)
```

#### !This Year / Worst-Trade

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
  filtered_trades, 
  Live Trades.filter(
      current.Entry / Exit Date.formatDate("YYYY") == now().formatDate("YYYY") and 
			current.Status != "Open"
   ),

  min, filtered_trades.filter(current.Net PnL <0).sort(current.Net PnL).first(), 

	style("| ", "b", "red") + "Worst Trade: " + 
  
	ifs(
		min,
		min + "  " + style("-$" + abs(min.Net PnL), "red,c"),
		style(0, "blue,b")
	)
)
```

#### !Today / Best-Trade

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
  filtered_trades, 
	  Live Trades.filter(
	          current.Entry / Exit Date.formatDate("YYYY-MM-DD") == now().formatDate("YYYY-MM-DD") and 
						current.Status != "Open"),

  max_pnl, filtered_trades.map(current.Net PnL).max(), 
  trade, filtered_trades.filter(current.Net PnL >= max_pnl and current.Net PnL > 0), 
	
	style("| ", "b", "red") + "Best Trade: " + 
  if(trade.length() > 0,
	  trade + "  " +  style( max_pnl>0 ? "+$"+max_pnl:0 , max_pnl>0 ? "green,c,b":"blue"),
			style(0, "b", "blue")
	)
)
```

#### !Today / Current-Balance

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	net_pnl, Live Trades.filter(
			current.Status != "Open" and 
			current.Entry / Exit Date.formatDate("YYYY-MM-DD") <= now().formatDate("YYYY-MM-DD")).map(
				current.Net PnL).flat().sum(),
	
	transactions, Transactions.filter(
			current.Created time <= now()
			).map(current.Amount).flat().sum(),
			
	current_balance, sum(net_pnl, transactions),
	style("| ", "b", "red") + "Current Balance: " +
	style("$" + replaceAll(format(current_balance), "\\B(?=(\\d{3})+(?!\\d))", ","), "blue")
)
```

#### !Today / PnL

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	total_pnl, Live Trades.filter(
			current.Entry / Exit Date.formatDate("YYYY-MM-DD") == now().formatDate("YYYY-MM-DD") and 
			current.Status != "Open").map(
				current.Net PnL).sum(),
	
	trans, Transactions.filter(
			current.Created time < now()
		).map(current.Amount).sum(),
	
	prev_pnl, Live Trades.filter(
			current.Entry / Exit Date.formatDate("YYYY-MM-DD").parseDate() < 
				now().formatDate("YYYY-MM-DD").parseDate() and 
			current.Status != "Open").map(current.Net PnL).sum(),
			
	gain, ifs((round((total_pnl / (prev_pnl+trans)*100)*10) /10) <1, 
		round((total_pnl / (prev_pnl+trans)*100)*10) /10, round(total_pnl / (prev_pnl+trans)*100)),
	
	style("| ", "b", "red") + "PnL: " +
	if(
		total_pnl == 0,
		style("$0", "green"),
		total_pnl > 0 ? 
			style("▲ +$" + total_pnl + " " + style("+%" +gain,"c,b"), "green"):
				style("▼ -$" + abs(total_pnl) + " " + style("-%" + abs(gain), "c,b"), "red")
	)
)

```

#### !Today / RR

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	avg_rr, Live Trades.filter(
			current.Entry / Exit Date.formatDate("YYYY-MM-DD") == now().formatDate("YYYY-MM-DD") and 
			current.Status != "Open").map(
				current.Actual RR achieved: W(+1), L(-1), BE(0)).sum(),
	style("| ", "red,b") + "Total R/R: " + style(round(avg_rr *10) /10, "blue,b")
)

```

#### !Today / Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		current.Entry / Exit Date.formatDate("MMMM D, Y") == now().formatDate("MMMM D, Y") and 
		current.Status!="Open"),
	
	all, filtered_trades.length().format().style("blue_background,c,b,blue"),
	win, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) > 0
	).length().format().style("green_background,c,b,green"),
	loss, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) < 0
	).length().format().style("red_background,c,b,red"),
	be, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) == 0
	).length().format().style("yellow_background,c,b,yellow"),
		
	style("| ", "b", "red") + "Trades: " + all + " " + win + " " + loss + " " + be
)
```

#### !Today / WR

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		current.Entry / Exit Date.formatDate("MMMM D, Y") == now().formatDate("MMMM D, Y") and 
		current.Status!="Open" and current.Actual RR achieved: W(+1), L(-1), BE(0) !=0),
	win, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
	
	wr, round((win/filtered_trades.length()) *100*100)/100,
	style("| ", "red,b") + "WinRate: " + style(format(wr) + "%", "blue,b")
)
```

#### !Today / Worst-Trade

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
  filtered_trades, 
  Live Trades.filter(
      current.Entry / Exit Date.formatDate("YYYY-MM-DD") == now().formatDate("YYYY-MM-DD") and 
			current.Status != "Open"
   ),

  min_pnl, filtered_trades.map(current.Net PnL).min(), 
  trade, filtered_trades.filter(current.Net PnL <= min_pnl and current.Net PnL < 0), 

	style("| ", "b", "red") + "Worst Trade: " + 
  if(trade.length() > 0,
	  trade + " " +  style( min_pnl<0 ? style("-$"+abs(min_pnl),"c,b"):0 , min_pnl<0 ? "red":"blue"),
			style(0, "b", "blue")
	)
)
```

#### %Win Rate

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades_n_be, 
	Live Trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) != 0 and 
		current.Status !="Open"),
	win_trades, filtered_trades_n_be.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0)>0).length(),
	round((win_trades / filtered_trades_n_be.length()) * 100) / 100
)
```

#### Current Balance

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
let(
	pnl, Live Trades.map(current).filter(
		current.Status!="Open").map(current.Net PnL).sum(),
	current_b,
	sum(
	pnl,
	Transactions.filter(
		not(current.Account.empty()) and 
		not(current.Amount.empty())
	).map(current.Amount).sum()),
	
	style(
		current_b > 0 ?
			current_b.formatNumber("usd"):"$0",
		"blue"
	)
)
```

#### Goal Progress

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	bar, style(substring("●●●●●●●●●●  ", 0, floor((!Current Balance/ Goal) * 10)), "red") + substring("○○○○○○○○○○ ", 0, ceil(10 - ((!Current Balance / Goal) * 10))),
	
	str, bar + " " + Current Balance + style(" / ","b") + 
	style(Goal.formatNumber("usd"),"blue"),
	
	ifs(
		Goal.empty() or Goal == 0, style("None", "blue,b"),
		!Current Balance/Goal >= 1, 
			style("Achieved ✅", "blue,b"),
		!Current Balance == 0 and Trades.toNumber() > 0, style("Loss ☹", "blue,b"),
		str
	)
)
```

#### Initial Balance

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	ib, Transactions.filter(current.Amount>0).sort(current.Date).reverse().first().Amount,
	"Initial Balance: " + style(ifs(ib, "$"+ib,"$0"), "gray,b")
)
```

#### Net PnL

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	pnl, Live Trades.map(current).filter(
		current.Status!="Open").map(current.Net PnL).sum(),
	pnl_f, pnl.formatNumber("usd", 1),
	
	init_b, Transactions.filter(
		not(current.Amount.empty())).sort(current.Created time).first().Amount,
	
	gain, ifs((round((pnl / init_b*100)*10) /10) <1, round((pnl / init_b*100)*10) /10,
		round(pnl / init_b*100)),
	
	if(
		pnl == 0, style("$0", "green"),
		pnl < 0 ? style("▼ -"+pnl_f.replace("-","") + " " + style("-%" + abs(gain), "c"), "red") : 
			style("▲ +"+pnl_f + " " + style("+%" + gain, "c"), "green")
	)
)
```

#### Total Deposited

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	d, Transactions.filter(current.Amount >0).map(current.Amount).sum(),
	"Total Deposited: " + style("$" + d, "gray,b")
)
```

#### Total Withdrawn

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	w, Transactions.filter(current.Amount <0).map(current.Amount).sum(),
	"Total Withdrawn: " + style("$" + abs(w), "gray,b")
)
```

#### Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Live Trades.map(current).filter(current.Status!="Open").length().format().style("blue")
```

### Advance Report

#### %Win Rate

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Account.map(current.%Win Rate).sum()
```

#### Current Balance

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Account.empty() ? "" :
lets(
	current_balance, Account.map(current.!Current Balance).sum(),
	current_balance.formatNumber("usd")
)
```

#### Drawdown

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
    all_trades, Account.map(current.Live Trades).flat().sort(current.Entry / Exit Date),

    if(empty(all_trades), "No Trades",
        lets(
            balance_history, all_trades.map(
                lets(
                    map_trade_date, current.Entry / Exit Date,

                    cumulative_pnl, all_trades.filter(
                        current.Entry / Exit Date <= map_trade_date
                    ).map(current.Net PnL).sum(),
                    
                    total_transactions, Account.map(
                        current.Transactions.filter(
                            current.Date <= map_trade_date
                        ).map(current.Amount).sum()
                    ).sum(),

                    [map_trade_date, total_transactions + cumulative_pnl]
                )
            ),
            list_length, length(balance_history),

            local_peaks, balance_history.filter(
                let(
                    prev_balance, if(index > 0, balance_history.at(index - 1).at(1), -9e9),
                    current_balance, current.at(1),
                    next_balance, if(index < list_length - 1, balance_history.at(index + 1).at(1), -9e9),
                    current_balance > prev_balance and current_balance > next_balance
                )
            ),
            
            drawdown_list, local_peaks.map(
                lets(
                    peak_balance, current.at(1),
                    peak_date, current.at(0),
                    balances_after, balance_history.filter(current.at(0) > peak_date),
                    trough_balance, balances_after.map(current.at(1)).min(),

                    if(empty(trough_balance) or peak_balance <= 0, 0, (peak_balance - trough_balance) / peak_balance)
                )
            ).filter(current > 0),

            max_dd, if(empty(drawdown_list), 0, drawdown_list.max()),
            avg_dd, if(empty(drawdown_list), 0, drawdown_list.mean()),
						px, style("| ", "red,b"),

            px +"Max DD: " + 
							style(format(round(max_dd * 1000) / 10) + "%", "blue,b") + "\n" +
            px +"Avg DD: " + 
							style(format(round(avg_dd * 1000) / 10) + "%", "blue,b")
        )
    )
)
```

#### Goal

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'unknown'}`.

```text

Account.empty() ? "" :
Account.map(current).map(current.Goal Progress)
```

#### In/Out

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Account.empty() ? "" :
lets(
  transactions, Account.map(current.Transactions).flat(),
  net, transactions.map(current.Amount).sum(),
  withdrawals, transactions.filter(current.Amount < 0).map(current.Amount).sum(),
  deposits, transactions.filter(current.Amount > 0).map(current.Amount).sum(),

  style("| ", "b", "red") + "Net Change: " + (net < 0 ? style("-$" + format(abs(net)), "red") : style("$" + format(abs(net)), "green")) + "\n" +

  style("| ", "b", "red") + "Withdrawals: " + style("$" + format(abs(withdrawals)), "blue") + "\n" +

  style("| ", "b", "red") + "Deposits: " + style("$" + format(abs(deposits)), "blue")
)
```

#### Largest & Average P/L

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Account.empty() ? "" :
	lets(
		trades, Account.map(current.Live Trades).flat(),
		w_trades, trades.filter(current.Net PnL>0 and current.Status!="Open").map(
			current.Net PnL
		),
		l_trades, trades.filter(current.Net PnL<0 and current.Status!="Open").map(
			current.Net PnL
		),
		
		pfx, style("| ", "red,b"),
		pfx + "Max: " + style("Profit ( ","blue") + 
			style("$" + round(w_trades.max()), "green") + style(" )", "blue") + ", " +
			style("Loss ( ", "blue") +
			ifs(l_trades.length() >0, style("-$" + abs(round(l_trades.min())), "red"),
				style("$0", "green")) + style(" )", "blue") + "\n" +
		
		pfx + "Avg: " + style("Profit ( ","blue") + 
			style("$" + round(w_trades.mean()), "green") + style(" )", "blue") + ", " +
			style("Loss ( ", "blue") +
			ifs(l_trades.length() >0, style("-$" + abs(round(l_trades.mean())), "red"),
				style("$0", "green")) + style(" )", "blue")
	)
```

#### PnL

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Account.empty() ? "" :
lets(
	filtered_trades, 
	Account.map(current.Live Trades.filter(current.Status != "Open" and current.Net PnL != 0)).flat(),
	
	total_pnl , filtered_trades.map(current.Net PnL).sum(),
	gross_profit, filtered_trades.filter(current.Net PnL > 0).map(current.Net PnL).sum(),
	gross_loss, filtered_trades.filter(current.Net PnL < 0).map(current.Net PnL).sum(),
	
	style("| ", "b", "red") + "Net P/L: " + 
	style(format(total_pnl >= 0 ? "$" + total_pnl :
		"$"+ abs(total_pnl)), total_pnl >= 0 ? "green":"red") + "\n" +
	
	style("| ", "b", "red") + "Gross Profit: " + 
	if(
		gross_profit >= 0,
		style("$" + format(gross_profit), "green"), 
		style("$0", "green")
	) + "\n" +
	
	style("| ", "b", "red") + "Gross Loss: " + 
	if(
		gross_loss < 0,
		style("-$" + format(abs(gross_loss)), "red"), 
		style("$0", "green")
	)
	
)
```

#### Trades (%WR)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Account.empty() ? "" :
lets(
	filtered_trades,
	Account.map(current.Live Trades.filter(current.Status != "Open")).flat(),
	
	total_trades, filtered_trades.length(),
	long_trades, filtered_trades.filter(current.Position == "Buy"),
	long_winrate, round((long_trades.filter(current.Net PnL>0 and current.Net PnL != 0).length() / long_trades.filter(current.Net PnL != 0).length()) * 10) / 10,
	
	short_trades, filtered_trades.filter(current.Position == "Sell"),
	short_winrate, round((short_trades.filter(current.Net PnL>0 and current.Net PnL != 0).length() / short_trades.filter(current.Net PnL != 0).length()) * 10) / 10,
	
	
	style("| ", "b", "red") + "Total Trades: " + style(total_trades, "b" , "blue") + "\n" +
	
	style("| ", "b", "red") + "Long Trades: " + style(long_trades.length(), "b", "blue") + 
	style(" (%" + (long_winrate*100) + ")", "i" ) + "\n" +
	
	style("| ", "b", "red") + "Short Trades: " + style(short_trades.length(), "b", "blue") +
	style(" (%" + (short_winrate*100) + ")", "i" )

)
```

### Bias STATS / Current Month

#### Bias Accuracy %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
round(Correct Bias Reviews/Total Bias Reviews *100) /100
```

#### Correct Bias Reviews

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Related Bias Review.filter(
	"Week " + format(ceil(date(current.Date) / 7)) == Name and 
	now().formatDate("YYYY, MM") == current.Date.formatDate("YYYY, MM") and 
	current.Bias Correct?
)).flat().length()
```

#### Current?

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'checkbox'}`.

```text
"Week " + format(ceil(date(today()) / 7)) == Name
```

#### Total Bias Reviews

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Related Bias Review.filter(
	"Week " + format(ceil(date(current.Date) / 7)) == Name and 
	now().formatDate("YYYY, MM") == current.Date.formatDate("YYYY, MM")
)).flat().length()
```

#### Total Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Trades.filter(
	"Week " + format(ceil(date(current.Entry / Exit Date) / 7)) == Name and 
	now().formatDate("YYYY, MM") == current.Entry / Exit Date.formatDate("YYYY, MM")
)).flat().length()
```

#### Wrong Bias Reviews

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Related Bias Review.filter(
	"Week " + format(ceil(date(current.Date) / 7)) == Name and 
	now().formatDate("YYYY, MM") == current.Date.formatDate("YYYY, MM") and 
	not(current.Bias Correct?)
)).flat().length()
```

### Bias STATS / Current Week

#### Bias Accuracy %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
round(Correct Bias Reviews/Total Bias Reviews *100) /100
```

#### Correct Bias Reviews

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Related Bias Review.filter(
	current.Date.formatDate("YYYY, W") == now().formatDate("YYYY, W") and 
	current.Date.formatDate("dddd") == Name and 
	current.Bias Correct?
)).flat().length()
```

#### Current?

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'checkbox'}`.

```text
now().formatDate("dddd") == Name
```

#### Total Bias Reviews

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Related Bias Review.filter(
	current.Date.formatDate("YYYY, W") == now().formatDate("YYYY, W") and 
	current.Date.formatDate("dddd") == Name
)).flat().length()
```

#### Total Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Trades.filter(
	current.Entry / Exit Date.formatDate("YYYY, W") == now().formatDate("YYYY, W") and 
	current.Entry / Exit Date.formatDate("dddd") == Name
)).flat().length()
```

#### Wrong Bias Reviews

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Related Bias Review.filter(
	current.Date.formatDate("YYYY, W") == now().formatDate("YYYY, W") and 
	current.Date.formatDate("dddd") == Name and 
	not(current.Bias Correct?)
)).flat().length()
```

### Bias STATS / Current Year

#### Bias Accuracy %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
round(Correct Bias Reviews/Total Bias Reviews *100) /100
```

#### Correct Bias Reviews

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Related Bias Review.filter(
	current.Date.formatDate("MM") == Name and 
	now().formatDate("YYYY, MM") == current.Date.formatDate("YYYY, MM") and 
	current.Bias Correct?
)).flat().length()
```

#### Current?

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'checkbox'}`.

```text
now().formatDate("MM") == Name
```

#### Total Bias Reviews

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Related Bias Review.filter(
	current.Date.formatDate("MM") == Name and 
	now().formatDate("YYYY, MM") == current.Date.formatDate("YYYY, MM")
)).flat().length()
```

#### Total Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Trades.filter(
	current.Entry / Exit Date.formatDate("MM") == Name and 
	now().formatDate("YYYY, MM") == current.Entry / Exit Date.formatDate("YYYY, MM")
)).flat().length()
```

#### Wrong Bias Reviews

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Related Bias Review.filter(
	current.Date.formatDate("MM") == Name and 
	now().formatDate("YYYY, MM") == current.Date.formatDate("YYYY, MM") and 
	not(current.Bias Correct?)
)).flat().length()
```

### Bias STATS / Month

#### Bias Accuracy %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
round(Correct Bias Reviews/Total Bias Reviews *100) /100
```

#### Correct Bias Reviews

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Related Bias Review.filter(
	current.Date.formatDate("MM") == Name and 
	current.Bias Correct?
)).flat().length()
```

#### Total Bias Reviews

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Related Bias Review.filter(
	current.Date.formatDate("MM") == Name
)).flat().length()
```

#### Total Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Trades.filter(
	current.Entry / Exit Date.formatDate("MM") == Name
)).flat().length()
```

#### Wrong Bias Reviews

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Related Bias Review.filter(
	current.Date.formatDate("MM") == Name and 
	not(current.Bias Correct?)
)).flat().length()
```

### Bias STATS / Week Days

#### Bias Accuracy %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
round(Correct Bias Reviews/Total Bias Reviews *100) /100
```

#### Correct Bias Reviews

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Related Bias Review.filter(
	current.Date.formatDate("dddd") == Name and 
	current.Bias Correct?
)).flat().length()
```

#### Total Bias Reviews

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Related Bias Review.filter(
	current.Date.formatDate("dddd") == Name
)).flat().length()
```

#### Total Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Trades.filter(
	current.Entry / Exit Date.formatDate("dddd") == Name
)).flat().length()
```

#### Wrong Bias Reviews

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Related Bias Review.filter(
	current.Date.formatDate("dddd") == Name and 
	not(current.Bias Correct?)
)).flat().length()
```

### Bias STATS / Year

#### Bias Accuracy %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
round(Correct Bias Reviews/Total Bias Reviews *100) /100
```

#### Correct Bias Reviews

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Related Bias Review.filter(
	current.Date.formatDate("YYYY") == Name and 
	current.Bias Correct?
)).flat().length()
```

#### Total Bias Reviews

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Related Bias Review.filter(
	current.Date.formatDate("YYYY") == Name
)).flat().length()
```

#### Total Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Trades.filter(
	current.Entry / Exit Date.formatDate("YYYY") == Name
)).flat().length()
```

#### Wrong Bias Reviews

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Bias Review.map(current.Related Bias Review.filter(
	current.Date.formatDate("YYYY") == Name and 
	not(current.Bias Correct?)
)).flat().length()
```

### Book Authors

#### (H)-Books

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
style("| ", "b", "red") + "Books: " + style(Books.length(), "blue")
```

### Books

#### (H)-Author

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
style("| ", "b", "red") + "Author: " + style(Author, "blue")
```

#### (H)-Pages

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
style("| ", "b", "red") + "Pages: " + style(Pages, "blue")
```

#### Progress  Stats

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	_pages, Pages.empty() or Pages<=0 ? "Unset Pages":Pages,
	_pages_read, 
		ifs(Pages Read.empty(), 0, 
		not(Pages.empty()) and Pages Read>Pages, Pages,
		Pages Read),
	
	_pages_read + " / " + _pages + "  pages read"
)
```

#### Progress (%)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
( format(round(Pages Read / Pages * 100)) +"%   " + (style(substring("■■■■■■■■■■ ", 0, floor((Pages Read/ Pages) * 10)), "red") + substring("□□□□□□□□□□ ", 0, ceil(10 - ((Pages Read / Pages) * 10)))) )
```

### Books Categories

#### (H)-Books

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
style("| ", "b", "red") + "Books: " + style(Books.length(), "blue")
```

### Books Quotes

#### Book

Status: `SOURCE_VERIFIED`. Result type: `{'of': {'type': 'block', 'collection': {'id': '06640abe-a705-48cc-b5c0-d34bd638e500', 'table': 'collection', 'spaceId': '5894205c-8ffb-4f8b-a8f9-31130f1df9a1'}}, 'type': 'array'}`.

```text
Books
```

### Books Stats

#### Stats

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'unknown'}`.

```text
ifs(
	Name == "Total Books",
	Related Book Stats.map(current.Books.length()),
	
	Name == "Books Read",
	Related Book Stats.map(current.Books.filter(current.Status == "Finished").length()),
	
	Name == "Yearly Reading Goals",
	lets(
		goal, Related Book Stats.map(current.Books.filter(
			current.Yearly Reading Goal).length()).sum(),
		finished, Related Book Stats.map(current.Books.filter(
			current.Yearly Reading Goal and current.Status == "Finished").length()).sum(),
		format(finished) + " / " + goal + "   " + 
			(style(substring("■■■■■■■■■■ ", 0, floor((finished/ goal) * 10)), "red") + 
				substring("□□□□□□□□□□ ", 0, ceil(10 - ((finished / goal) * 10)))) + 
				"  " +format(round(finished / goal * 100)) +"%"
	),
	
	Name == "Pages Read (Active Books)",
	lets(
		pages, Related Book Stats.map(current.Books.filter(
			current.Status == "Reading").map(current.Pages).sum()).sum(),
		finished, Related Book Stats.map(current.Books.filter(
			current.Status == "Reading").map(
			lets(
				pages, current.Pages,
				pages_read, current.Pages Read,
				pages_read >= pages ? pages:pages_read
			)
		).sum()).sum(),
		format(finished) + " / " + format(pages) + "   " + 
			(style(substring("■■■■■■■■■■ ", 0, floor((finished/ pages) * 10)), "red") + 
				substring("□□□□□□□□□□ ", 0, ceil(10 - ((finished / pages) * 10)))) + 
				"  " +format(round(finished / pages * 100)) +"%"
	)
)
```

### Confluences

#### Average R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).mean(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Average SL (Pips)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_won, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) > 0
	).map(current.S/L Pips).mean(),
	average_won, average_won.empty() ? 0 : round(average_won),
	
	average_loss, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) < 0
	).map(current.S/L Pips).mean(),
	average_loss, average_loss.empty() ? 0 : round(average_loss),
	
	average_be, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) == 0
	).map(current.S/L Pips).mean(),
	average_be, average_be.empty() ? 0 : round(average_be),
	
	n_won, average_won.format().length(),
	n_loss, average_loss.format().length(),
	n_be, average_be.format().length(),
	
	style(
	style(style(" Win ( " + format(average_won) + " )", "green") + 
	ifs(
		n_won == 0, "       ",
		n_won == 1, "      ",
		n_won == 2, "    ",
		n_won == 3, "   ",
		n_won == 4, "  ",
		""
	) +
	style(" Loss ( " + format(average_loss) + " )", "red") + 
	ifs(
		n_loss == 0, "       ",
		n_loss == 1, "      ",
		n_loss == 2, "    ",
		n_loss == 3, "   ",
		n_loss == 4, "  ",
		""
	) +
	style(" Be ( " + format(average_be) + " )", "grey")) + " "
	,"b")
)
```

#### Average Trade Duration

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(Trades == 0, "", 
  let(
    filtered_trades, Live Trades.filter(
			ifs(not(Model.empty()), current.Model == Model, true) and 
			ifs(not(Symbol.empty()), current.Symbol == Symbol, true) and 
			current.Status != "Open" and or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
			
		),
    
    win_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0),
    loss_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) < 0),
    be_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) == 0),
    
    avg_win_mins, if(win_t.length() > 0, round(win_t.map(current.#Duration in Minutes).mean()), 0),
    avg_loss_mins, if(loss_t.length() > 0, round(loss_t.map(current.#Duration in Minutes).mean()), 0),
    avg_be_mins, if(be_t.length() > 0, round(be_t.map(current.#Duration in Minutes).mean()), 0),

    win_d, floor(avg_win_mins / 1440),
    win_h, floor((avg_win_mins % 1440) / 60),
    win_m, avg_win_mins % 60,

    loss_d, floor(avg_loss_mins / 1440),
    loss_h, floor((avg_loss_mins % 1440) / 60),
    loss_m, avg_loss_mins % 60,

    be_d, floor(avg_be_mins / 1440),
    be_h, floor((avg_be_mins % 1440) / 60),
    be_m, avg_be_mins % 60,

    win_display, if(avg_win_mins == 0, "0m", join([if(win_d > 0, format(win_d) + "d", ""), if(win_h > 0, format(win_h) + "h", ""), if(win_m > 0, format(win_m) + "m", "")], " ")),
    loss_display, if(avg_loss_mins == 0, "0m", join([if(loss_d > 0, format(loss_d) + "d", ""), if(loss_h > 0, format(loss_h) + "h", ""), if(loss_m > 0, format(loss_m) + "m", "")], " ")),
    be_display, if(avg_be_mins == 0, "0m", join([if(be_d > 0, format(be_d) + "d", ""), if(be_h > 0, format(be_h) + "h", ""), if(be_m > 0, format(be_m) + "m", "")], " ")),

    style(
      style("Win: " + win_display, "green") + "  |  " +
      style("Loss: " + loss_display, "red") + "  |  " +
      style("B/E: " + be_display, "gray"),
    "b")
  )
)
```

#### Captured R/R %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	achieved, filtered_trades.map(current.Actual RR achieved: W(+1), L(-1), BE(0)).sum(),
	reached, filtered_trades.map(current.Max RR reached).sum(),
	round((achieved/reached) *100) /100
)
```

#### Loss

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	loss, filtered_trades.filter(current.Net PnL <0).map(current.Net PnL)
	.sum(),
	loss < 0 ? style(loss.formatNumber("usd") , "red,b") : 
		style(loss.formatNumber("usd") , "green,b")
	
)
```

#### Most R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	most_rr, filtered_trades.map(current.Max RR reached).unique().map(
		lets(
			current_rr, current,
			count_rr, filtered_trades.map(current.Max RR reached).filter(current== current_rr).length(),
			[count_rr, current_rr]
		)
	),
	most_rr, most_rr.sort().last().last(),
	n, most_rr.format().length(),
	style(" " + style(most_rr ? most_rr:0, "b") +
	 ifs(
		n == 0, "   ",
		n == 1, "  ",
		n == 2, " ",
		""
	) + "  " +
	"(%"+format((round((filtered_trades.filter(current.Max RR reached == most_rr).length() / 
	filtered_trades.length())*10)/10)*100)+")", "i") + " "
)
```

#### Net P/L

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	pnl, filtered_trades.map(current.Net PnL).sum(),
	pnl >= 0 ? style(pnl.formatNumber("usd"), "green,b") : 
		style(pnl.formatNumber("usd"), "red,b")
)
```

#### Outcomes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades >0 ? 
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	win, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
	loss, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) <0).length(),
	be, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) ==0).length(),
	style(win, "green_background,green,c") + " " +
	style(loss, "red_background,red,c") + " " +
	style(be, "yellow_background,yellow,c")
) : ""
```

#### Profit

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	profit, filtered_trades.filter(current.Net PnL >0).map(current.Net PnL)
	.sum().formatNumber("usd"),
	
	style(profit , "green,b")
)
```

#### Total R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).sum(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	filtered_trades.length()
)
```

#### Win / Loss / BE > Avg Streak

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	outcomes, filtered_trades.map(
		ifs(
			current.Actual RR achieved: W(+1), L(-1), BE(0) < 0, "L",
      current.Actual RR achieved: W(+1), L(-1), BE(0) > 0, "W",
      "B" 
    )
  ),
   
  win_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "L").split("L")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	loss_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	be_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("L", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),
	
	style(ifs(win_s.empty(),0,win_s), "green_background,green,c") + " " +
	style(ifs(loss_s.empty(),0,loss_s), "red_background,red,c") + " " +
	style(ifs(be_s.empty(),0,be_s), "yellow_background,yellow,c")
)
```

#### Win Rate %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status != "Open",
			current.Actual RR achieved: W(+1), L(-1), BE(0) != 0,
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	).flat(),
	won, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0).length(),
	round((won/filtered_trades.length())*1000)/1000
)
```

### Daily Reports

#### %WR

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
if(
	Account,
	round((
		Account.map(current.Live Trades.filter(
			current.Entry / Exit Date.formatDate("YYYY-MM-DD") == for Day and 
			current.Actual RR achieved: W(+1), L(-1), BE(0) > 0 and 
			current.Status != "Open")).flat().length() / 
			
		Account.map(
			current.Live Trades.filter(
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == for Day and 
				current.Status != "Open" and 
				current.Actual RR achieved: W(+1), L(-1), BE(0) != 0)).flat().length()
	)*100)/100,
0
)
```

#### Best Trade

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(
  Account, 
  lets(
    filtered_trades, 
    Account.map(
        current.Live Trades.filter(
            current.Entry / Exit Date.formatDate("YYYY-MM-DD") == for Day and 
						current.Status != "Open"
        )
    ).flat(),

    max, filtered_trades.filter(current.Net PnL >0).sort(current.Net PnL).last(), 

		ifs(
			max,
			max + "  " + style("+$" + max.Net PnL, "green,c"),
			style(0, "blue,b")
		)
  ),
  "" 
)
```

#### Current Balance

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(
	Account,
		lets(
			net_pnl, Account.map(
				current.Live Trades.filter(
					current.Status != "Open" and 
					current.Entry / Exit Date.formatDate("YYYY-MM-DD") <= for Day).map(
						current.Net PnL)).flat().sum(),
			
			transactions, Account.map(
				current.Transactions.filter(
					current.Created time <= Report Date
					).map(current.Amount)).flat().sum(),
					
			current_balance, sum(net_pnl, transactions),
			style(current_balance.formatNumber("usd"), "blue")),
	
	""
)
```

#### PnL

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(
	Account,
	lets(
		total_pnl, Account.map(
			current.Live Trades.filter(
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == for Day and 
				current.Status != "Open")).flat().map(
					current.Net PnL).sum(),
		
		trans, Account.map(
			current.Transactions.filter(
				current.Created time < Report Date
			).map(current.Amount).sum()
		).sum(),
		prev_pnl, Account.map(
			current.Live Trades.filter(
				current.Entry / Exit Date.formatDate("YYYY-MM-DD").parseDate() < for Day.parseDate() and 
				current.Status != "Open")).flat().map(
					current.Net PnL).sum(),
		gain, round(total_pnl / (prev_pnl+trans)*100) < 1 ? 
		(round(total_pnl / (prev_pnl+trans) *1000)/1000)*100 : 
		round(total_pnl / (prev_pnl+trans)*100),
		
		if(
			total_pnl == 0,
			style("$0", "green"),
			total_pnl > 0 ? 
				style("+$" + total_pnl + " ( +%" + gain+" )", "green"):
					style("-$" + abs(total_pnl) + " ( -%" + abs(gain) + " )", "red")
		)
	),
	""
)

```

#### Total Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(
	Account,	
	style(
		Account.map(
			current.Live Trades.filter(
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == for Day and 
				current.Status != "Open")).flat().length(),
		"b",
		"blue"
	),
	""
)
```

#### Worst Trade

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(
  Account, 
  lets(
    filtered_trades, 
    Account.map(
        current.Live Trades.filter(
            current.Entry / Exit Date.formatDate("YYYY-MM-DD") == for Day and 
						current.Status != "Open"
        )
    ).flat(),

    min, filtered_trades.filter(current.Net PnL <0).sort(current.Net PnL).first(),

		ifs(
			min,
			min + "  " + style("-$" + abs(min.Net PnL), "red,c"),
			style(0, "blue,b")
		)
  ),
  "" 
)
```

#### for Day

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
formatDate(Report Date, "YYYY-MM-DD")

```

### Date Day Report

#### %Win Rate

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Model.empty() ? 0: 
lets(
	filtered_trades, Model.map(current.Live Trades.filter(
		and(
			current.Status != "Open",
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			current.Actual RR achieved: W(+1), L(-1), BE(0) != 0,
			current.#Day == Day,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	)).flat(),
	
	won, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0)>0).length(),
	
	round((won/filtered_trades.length())*1000)/1000
)
```

#### (H) Trades !BE

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
let(
	trades, Model.map(current.Live Trades).flat(),
	if(
		Model and Symbol,
		trades.filter(current.Model == Model and current.Symbol == Symbol and current.#Day == Day and current.Status != "Open" and current.Net PnL != 0).length(),
		if(
			Model,
			trades.filter(current.Model == Model and current.#Day == Day and current.Status != "Open" and current.Net PnL != 0).length(),
			if(
				Symbol,
				trades.filter(current.Symbol == Symbol and current.#Day == Day and current.Status != "Open" and current.Net PnL != 0).length(),
				trades.filter(current.#Day == Day and current.Status != "Open" and current.Net PnL != 0).length()
			)
		)
	)
)
```

#### Average R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Model.map(current.Live Trades.filter(
		and(
			current.Status!="Open",
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			current.#Day == Day,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		))).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).mean(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Average SL (Pips)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Model.map(current.Live Trades.filter(
		and(
			current.Status!="Open",
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			current.#Day == Day,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		))).flat(),
	
	average_won, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) > 0
	).map(current.S/L Pips).mean(),
	average_won, average_won.empty() ? 0 : round(average_won),
	
	average_loss, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) < 0
	).map(current.S/L Pips).mean(),
	average_loss, average_loss.empty() ? 0 : round(average_loss),
	
	average_be, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) == 0
	).map(current.S/L Pips).mean(),
	average_be, average_be.empty() ? 0 : round(average_be),
	
	n_won, average_won.format().length(),
	n_loss, average_loss.format().length(),
	n_be, average_be.format().length(),
	
	style(style(" Win ( " + format(average_won) + " )", "green") + 
	ifs(
		n_won == 0, "       ",
		n_won == 1, "      ",
		n_won == 2, "    ",
		n_won == 3, "   ",
		n_won == 4, "  ",
		""
	) +
	style(" Loss ( " + format(average_loss) + " )", "red") + 
	ifs(
		n_loss == 0, "       ",
		n_loss == 1, "      ",
		n_loss == 2, "    ",
		n_loss == 3, "   ",
		n_loss == 4, "  ",
		""
	) +
	style(" Be ( " + format(average_be) + " )", "grey"),"b") + " "
)
```

#### Average Trade Duration

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Model.map(current.Live Trades.filter(
		and(
			current.Status!="Open",
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			current.#Day == Day,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		))).flat(),
	
	win_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0),
    loss_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) < 0),
    be_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) == 0),
    
    avg_win_mins, if(win_t.length() > 0, round(win_t.map(current.#Duration in Minutes).mean()), 0),
    avg_loss_mins, if(loss_t.length() > 0, round(loss_t.map(current.#Duration in Minutes).mean()), 0),
    avg_be_mins, if(be_t.length() > 0, round(be_t.map(current.#Duration in Minutes).mean()), 0),

    win_d, floor(avg_win_mins / 1440),
    win_h, floor((avg_win_mins % 1440) / 60),
    win_m, avg_win_mins % 60,

    loss_d, floor(avg_loss_mins / 1440),
    loss_h, floor((avg_loss_mins % 1440) / 60),
    loss_m, avg_loss_mins % 60,

    be_d, floor(avg_be_mins / 1440),
    be_h, floor((avg_be_mins % 1440) / 60),
    be_m, avg_be_mins % 60,

    win_display, if(avg_win_mins == 0, "0m", join([if(win_d > 0, format(win_d) + "d", ""), if(win_h > 0, format(win_h) + "h", ""), if(win_m > 0, format(win_m) + "m", "")], " ")),
    loss_display, if(avg_loss_mins == 0, "0m", join([if(loss_d > 0, format(loss_d) + "d", ""), if(loss_h > 0, format(loss_h) + "h", ""), if(loss_m > 0, format(loss_m) + "m", "")], " ")),
    be_display, if(avg_be_mins == 0, "0m", join([if(be_d > 0, format(be_d) + "d", ""), if(be_h > 0, format(be_h) + "h", ""), if(be_m > 0, format(be_m) + "m", "")], " ")),

    style(
      style("Win: " + win_display, "green") + "  |  " +
      style("Loss: " + loss_display, "red") + "  |  " +
      style("B/E: " + be_display, "gray"),
    "b")
)
```

#### Captured R/R %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Model.map(current.Live Trades.filter(
		and(
			current.Status!="Open",
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			current.#Day == Day,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		))).flat(),
	
	achieved, filtered_trades.map(current.Actual RR achieved: W(+1), L(-1), BE(0)).sum(),
	reached, filtered_trades.map(current.Max RR reached).sum(),
	round((achieved/reached) *100) /100
)
```

#### Most R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Model.map(current.Live Trades.filter(
		and(
			current.Status!="Open",
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			current.#Day == Day,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		))).flat(),
	
	most_rr, filtered_trades.map(current.Max RR reached).unique().map(
		lets(
			current_rr, current,
			count_rr, filtered_trades.map(current.Max RR reached).filter(current== current_rr).length(),
			[count_rr, current_rr]
		)
	),
	most_rr, most_rr.sort().last().last(),
	n, most_rr.format().length(),
	style(" " + style(most_rr ? most_rr:0, "b") +
	 ifs(
		n == 0, "   ",
		n == 1, "  ",
		n == 2, " ",
		""
	) + "  " +
	"(%"+format((round((filtered_trades.filter(current.Max RR reached == most_rr).length() / 
	filtered_trades.length())*10)/10)*100)+")", "i") + " "
)
```

#### Outcomes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Model.empty() ? "Select Model": 
ifs(Trades >0,
	lets(
	trades, Model.map(current.Live Trades.filter(
		and(
			current.Status != "Open",
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			current.#Day == Day,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	)).flat(),
	win, trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
	loss, trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) <0).length(),
	be, trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) ==0).length(),
	style(win, "green_background,green,c") + " " +
	style(loss, "red_background,red,c") + " " +
	style(be, "yellow_background,yellow,c")
	)
,"")
```

#### Total R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Model.map(current.Live Trades.filter(
		and(
			current.Status!="Open",
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			current.#Day == Day,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		))).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).sum(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'unknown'}`.

```text
Model.empty() ? "Select Model": 
Model.map(current.Live Trades.filter(
	and(
		current.Status != "Open",
		not(Symbol.empty()) ? current.Symbol == Symbol:true,
		current.#Day == Day,
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
	)
)).flat().length()
```

### Date Hour Report

#### !BE

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	h, if(contains(Hours, "00:"), 0,
if(contains(Hours, "01:"), 1,
if(contains(Hours, "02:"), 2,
if(contains(Hours, "03:"), 3,
if(contains(Hours, "04:"), 4,
if(contains(Hours, "05:"), 5,
if(contains(Hours, "06:"), 6,
if(contains(Hours, "07:"), 7,
if(contains(Hours, "08:"), 8,
if(contains(Hours, "09:"), 9,
if(contains(Hours, "10:"), 10,
if(contains(Hours, "11:"), 11,
if(contains(Hours, "12:"), 12,
if(contains(Hours, "13:"), 13,
if(contains(Hours, "14:"), 14,
if(contains(Hours, "15:"), 15,
if(contains(Hours, "16:"), 16,
if(contains(Hours, "17:"), 17,
if(contains(Hours, "18:"), 18,
if(contains(Hours, "19:"), 19,
if(contains(Hours, "20:"), 20,
if(contains(Hours, "21:"), 21,
if(contains(Hours, "22:"), 22,
if(contains(Hours, "23:"), 23, 0)))))))))))))))))))))))),
	
	if(
		Model and Symbol,
		Model.map(current.Live Trades).flat().filter(current.Model == Model and current.Symbol == Symbol and current.#Hour.contains(h) and current.Status != "Open" and  current.Net PnL != 0).length(),
		if(
			Model,
			Model.map(current.Live Trades).flat().filter(current.Model == Model and current.#Hour.contains(h) and current.Status != "Open" and current.Net PnL != 0).length(),
			if(
				Symbol,
				Symbol.map(current.Live Trades).flat().filter(current.Symbol == Symbol and current.#Hour.contains(h) and current.Status != "Open" and current.Net PnL != 0).length(),
				0
			)
		)
	)
)
```

#### Average R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	h, 
	ifs(
		contains(Hours, "00:"), 0,
		contains(Hours, "01:"), 1,
		contains(Hours, "02:"), 2,
		contains(Hours, "03:"), 3,
		contains(Hours, "04:"), 4,
		contains(Hours, "05:"), 5,
		contains(Hours, "06:"), 6,
		contains(Hours, "07:"), 7,
		contains(Hours, "08:"), 8,
		contains(Hours, "09:"), 9,
		contains(Hours, "10:"), 10,
		contains(Hours, "11:"), 11,
		contains(Hours, "12:"), 12,
		contains(Hours, "13:"), 13,
		contains(Hours, "14:"), 14,
		contains(Hours, "15:"), 15,
		contains(Hours, "16:"), 16,
		contains(Hours, "17:"), 17,
		contains(Hours, "18:"), 18,
		contains(Hours, "19:"), 19,
		contains(Hours, "20:"), 20,
		contains(Hours, "21:"), 21,
		contains(Hours, "22:"), 22,
		contains(Hours, "23:"), 23, 0
	),
	
	Trades == 0 ? "": 
	lets(
		filtered_trades, Model.map(current.Live Trades.filter(
			and(
				current.Status != "Open",
				not(Symbol.empty()) ? current.Symbol == Symbol:true,
				current.#Hour.contains(h),
				or(
				Setting.first().Display Trading Results and not(current.Backtest?),
				Setting.first().Display Backtesting Results and current.Backtest?
				)
			)
		)).flat(),
	  average_rr, filtered_trades.map(current.Max RR reached).mean(),
		average_rr, average_rr.empty() ? 0 : average_rr,
		
		format(round(average_rr*100)/100)
	)
)
```

#### Average SL (Pips)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	h, 
	ifs(
		contains(Hours, "00:"), 0,
		contains(Hours, "01:"), 1,
		contains(Hours, "02:"), 2,
		contains(Hours, "03:"), 3,
		contains(Hours, "04:"), 4,
		contains(Hours, "05:"), 5,
		contains(Hours, "06:"), 6,
		contains(Hours, "07:"), 7,
		contains(Hours, "08:"), 8,
		contains(Hours, "09:"), 9,
		contains(Hours, "10:"), 10,
		contains(Hours, "11:"), 11,
		contains(Hours, "12:"), 12,
		contains(Hours, "13:"), 13,
		contains(Hours, "14:"), 14,
		contains(Hours, "15:"), 15,
		contains(Hours, "16:"), 16,
		contains(Hours, "17:"), 17,
		contains(Hours, "18:"), 18,
		contains(Hours, "19:"), 19,
		contains(Hours, "20:"), 20,
		contains(Hours, "21:"), 21,
		contains(Hours, "22:"), 22,
		contains(Hours, "23:"), 23, 0
	),
	
	Trades == 0 ? "": 
	lets(
		filtered_trades, Model.map(current.Live Trades.filter(
			and(
				current.Status != "Open",
				not(Symbol.empty()) ? current.Symbol == Symbol:true,
				current.#Hour.contains(h),
				or(
				Setting.first().Display Trading Results and not(current.Backtest?),
				Setting.first().Display Backtesting Results and current.Backtest?
				)
			)
		)).flat(),
	  
		average_won, filtered_trades.filter(
			current.Actual RR achieved: W(+1), L(-1), BE(0) > 0
		).map(current.S/L Pips).mean(),
		average_won, average_won.empty() ? 0 : round(average_won),
		
		average_loss, filtered_trades.filter(
			current.Actual RR achieved: W(+1), L(-1), BE(0) < 0
		).map(current.S/L Pips).mean(),
		average_loss, average_loss.empty() ? 0 : round(average_loss),
		
		average_be, filtered_trades.filter(
			current.Actual RR achieved: W(+1), L(-1), BE(0) == 0
		).map(current.S/L Pips).mean(),
		average_be, average_be.empty() ? 0 : round(average_be),
		
		n_won, average_won.format().length(),
		n_loss, average_loss.format().length(),
		n_be, average_be.format().length(),
		
		style(style(" Win ( " + format(average_won) + " )", "green") + 
		ifs(
			n_won == 0, "       ",
			n_won == 1, "      ",
			n_won == 2, "    ",
			n_won == 3, "   ",
			n_won == 4, "  ",
			""
		) +
		style(" Loss ( " + format(average_loss) + " )", "red") + 
		ifs(
			n_loss == 0, "       ",
			n_loss == 1, "      ",
			n_loss == 2, "    ",
			n_loss == 3, "   ",
			n_loss == 4, "  ",
			""
		) +
		style(" Be ( " + format(average_be) + " )","grey"),"b") + " "
	)
)
```

#### Average Trade Duration

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	h, 
	ifs(
		contains(Hours, "00:"), 0,
		contains(Hours, "01:"), 1,
		contains(Hours, "02:"), 2,
		contains(Hours, "03:"), 3,
		contains(Hours, "04:"), 4,
		contains(Hours, "05:"), 5,
		contains(Hours, "06:"), 6,
		contains(Hours, "07:"), 7,
		contains(Hours, "08:"), 8,
		contains(Hours, "09:"), 9,
		contains(Hours, "10:"), 10,
		contains(Hours, "11:"), 11,
		contains(Hours, "12:"), 12,
		contains(Hours, "13:"), 13,
		contains(Hours, "14:"), 14,
		contains(Hours, "15:"), 15,
		contains(Hours, "16:"), 16,
		contains(Hours, "17:"), 17,
		contains(Hours, "18:"), 18,
		contains(Hours, "19:"), 19,
		contains(Hours, "20:"), 20,
		contains(Hours, "21:"), 21,
		contains(Hours, "22:"), 22,
		contains(Hours, "23:"), 23, 0
	),
	
	Trades == 0 ? "": 
	lets(
		filtered_trades, Model.map(current.Live Trades.filter(
			and(
				current.Status != "Open",
				not(Symbol.empty()) ? current.Symbol == Symbol:true,
				current.#Hour.contains(h),
				or(
				Setting.first().Display Trading Results and not(current.Backtest?),
				Setting.first().Display Backtesting Results and current.Backtest?
				)
			)
		)).flat(),
	  
		win_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0),
    loss_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) < 0),
    be_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) == 0),
    
    avg_win_mins, if(win_t.length() > 0, round(win_t.map(current.#Duration in Minutes).mean()), 0),
    avg_loss_mins, if(loss_t.length() > 0, round(loss_t.map(current.#Duration in Minutes).mean()), 0),
    avg_be_mins, if(be_t.length() > 0, round(be_t.map(current.#Duration in Minutes).mean()), 0),

    win_d, floor(avg_win_mins / 1440),
    win_h, floor((avg_win_mins % 1440) / 60),
    win_m, avg_win_mins % 60,

    loss_d, floor(avg_loss_mins / 1440),
    loss_h, floor((avg_loss_mins % 1440) / 60),
    loss_m, avg_loss_mins % 60,

    be_d, floor(avg_be_mins / 1440),
    be_h, floor((avg_be_mins % 1440) / 60),
    be_m, avg_be_mins % 60,

    win_display, if(avg_win_mins == 0, "0m", join([if(win_d > 0, format(win_d) + "d", ""), if(win_h > 0, format(win_h) + "h", ""), if(win_m > 0, format(win_m) + "m", "")], " ")),
    loss_display, if(avg_loss_mins == 0, "0m", join([if(loss_d > 0, format(loss_d) + "d", ""), if(loss_h > 0, format(loss_h) + "h", ""), if(loss_m > 0, format(loss_m) + "m", "")], " ")),
    be_display, if(avg_be_mins == 0, "0m", join([if(be_d > 0, format(be_d) + "d", ""), if(be_h > 0, format(be_h) + "h", ""), if(be_m > 0, format(be_m) + "m", "")], " ")),

    style(
      style("Win: " + win_display, "green") + "  |  " +
      style("Loss: " + loss_display, "red") + "  |  " +
      style("B/E: " + be_display, "gray"),
    "b")
	)
)
```

#### Captured R/R %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	h, 
	ifs(
		contains(Hours, "00:"), 0,
		contains(Hours, "01:"), 1,
		contains(Hours, "02:"), 2,
		contains(Hours, "03:"), 3,
		contains(Hours, "04:"), 4,
		contains(Hours, "05:"), 5,
		contains(Hours, "06:"), 6,
		contains(Hours, "07:"), 7,
		contains(Hours, "08:"), 8,
		contains(Hours, "09:"), 9,
		contains(Hours, "10:"), 10,
		contains(Hours, "11:"), 11,
		contains(Hours, "12:"), 12,
		contains(Hours, "13:"), 13,
		contains(Hours, "14:"), 14,
		contains(Hours, "15:"), 15,
		contains(Hours, "16:"), 16,
		contains(Hours, "17:"), 17,
		contains(Hours, "18:"), 18,
		contains(Hours, "19:"), 19,
		contains(Hours, "20:"), 20,
		contains(Hours, "21:"), 21,
		contains(Hours, "22:"), 22,
		contains(Hours, "23:"), 23, 0
	),
	
	lets(
		filtered_trades, Model.map(current.Live Trades.filter(
			and(
				current.Status != "Open",
				not(Symbol.empty()) ? current.Symbol == Symbol:true,
				current.#Hour.contains(h),
				or(
				Setting.first().Display Trading Results and not(current.Backtest?),
				Setting.first().Display Backtesting Results and current.Backtest?
				)
			)
		)).flat(),
	
	achieved, filtered_trades.map(current.Actual RR achieved: W(+1), L(-1), BE(0)).sum(),
	reached, filtered_trades.map(current.Max RR reached).sum(),
	round((achieved/reached) *100) /100

	)
)
```

#### Most R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	h, 
	ifs(
		contains(Hours, "00:"), 0,
		contains(Hours, "01:"), 1,
		contains(Hours, "02:"), 2,
		contains(Hours, "03:"), 3,
		contains(Hours, "04:"), 4,
		contains(Hours, "05:"), 5,
		contains(Hours, "06:"), 6,
		contains(Hours, "07:"), 7,
		contains(Hours, "08:"), 8,
		contains(Hours, "09:"), 9,
		contains(Hours, "10:"), 10,
		contains(Hours, "11:"), 11,
		contains(Hours, "12:"), 12,
		contains(Hours, "13:"), 13,
		contains(Hours, "14:"), 14,
		contains(Hours, "15:"), 15,
		contains(Hours, "16:"), 16,
		contains(Hours, "17:"), 17,
		contains(Hours, "18:"), 18,
		contains(Hours, "19:"), 19,
		contains(Hours, "20:"), 20,
		contains(Hours, "21:"), 21,
		contains(Hours, "22:"), 22,
		contains(Hours, "23:"), 23, 0
	),
	
	Trades == 0 ? "": 
	lets(
		filtered_trades, Model.map(current.Live Trades.filter(
			and(
				current.Status != "Open",
				not(Symbol.empty()) ? current.Symbol == Symbol:true,
				current.#Hour.contains(h),
				or(
				Setting.first().Display Trading Results and not(current.Backtest?),
				Setting.first().Display Backtesting Results and current.Backtest?
				)
			)
		)).flat(),
	  
		most_rr, filtered_trades.map(current.Max RR reached).unique().map(
			lets(
				current_rr, current,
				count_rr, filtered_trades.map(current.Max RR reached).filter(current== current_rr).length(),
				[count_rr, current_rr]
			)
		),
		most_rr, most_rr.sort().last().last(),
		n, most_rr.format().length(),
		style(" " + style(most_rr ? most_rr:0, "b") +
		 ifs(
			n == 0, "   ",
			n == 1, "  ",
			n == 2, " ",
			""
		) + "  " +
		"(%"+format((round((filtered_trades.filter(current.Max RR reached == most_rr).length() / 
		filtered_trades.length())*10)/10)*100)+")", "i") + " "
	)
)
```

#### Outcomes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	h, if(contains(Hours, "00:"), 0,
if(contains(Hours, "01:"), 1,
if(contains(Hours, "02:"), 2,
if(contains(Hours, "03:"), 3,
if(contains(Hours, "04:"), 4,
if(contains(Hours, "05:"), 5,
if(contains(Hours, "06:"), 6,
if(contains(Hours, "07:"), 7,
if(contains(Hours, "08:"), 8,
if(contains(Hours, "09:"), 9,
if(contains(Hours, "10:"), 10,
if(contains(Hours, "11:"), 11,
if(contains(Hours, "12:"), 12,
if(contains(Hours, "13:"), 13,
if(contains(Hours, "14:"), 14,
if(contains(Hours, "15:"), 15,
if(contains(Hours, "16:"), 16,
if(contains(Hours, "17:"), 17,
if(contains(Hours, "18:"), 18,
if(contains(Hours, "19:"), 19,
if(contains(Hours, "20:"), 20,
if(contains(Hours, "21:"), 21,
if(contains(Hours, "22:"), 22,
if(contains(Hours, "23:"), 23, 0)))))))))))))))))))))))),
	
	Model.empty() ? "Select Model": 
	ifs(Trades >0,
		lets(
		trades, Model.map(current.Live Trades.filter(
			and(
				current.Status != "Open",
				not(Symbol.empty()) ? current.Symbol == Symbol:true,
				current.#Hour.contains(h),
				or(
				Setting.first().Display Trading Results and not(current.Backtest?),
				Setting.first().Display Backtesting Results and current.Backtest?
				)
			)
		)).flat(),
		win, trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
		loss, trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) <0).length(),
		be, trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) ==0).length(),
		style(win, "green_background,green,c") + " " +
		style(loss, "red_background,red,c") + " " +
		style(be, "yellow_background,yellow,c")
		)
	,"")
)
```

#### Total R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	h, 
	ifs(
		contains(Hours, "00:"), 0,
		contains(Hours, "01:"), 1,
		contains(Hours, "02:"), 2,
		contains(Hours, "03:"), 3,
		contains(Hours, "04:"), 4,
		contains(Hours, "05:"), 5,
		contains(Hours, "06:"), 6,
		contains(Hours, "07:"), 7,
		contains(Hours, "08:"), 8,
		contains(Hours, "09:"), 9,
		contains(Hours, "10:"), 10,
		contains(Hours, "11:"), 11,
		contains(Hours, "12:"), 12,
		contains(Hours, "13:"), 13,
		contains(Hours, "14:"), 14,
		contains(Hours, "15:"), 15,
		contains(Hours, "16:"), 16,
		contains(Hours, "17:"), 17,
		contains(Hours, "18:"), 18,
		contains(Hours, "19:"), 19,
		contains(Hours, "20:"), 20,
		contains(Hours, "21:"), 21,
		contains(Hours, "22:"), 22,
		contains(Hours, "23:"), 23, 0
	),
	
	Trades == 0 ? "": 
	lets(
		filtered_trades, Model.map(current.Live Trades.filter(
			and(
				current.Status != "Open",
				not(Symbol.empty()) ? current.Symbol == Symbol:true,
				current.#Hour.contains(h),
				or(
				Setting.first().Display Trading Results and not(current.Backtest?),
				Setting.first().Display Backtesting Results and current.Backtest?
				)
			)
		)).flat(),
	  average_rr, filtered_trades.map(current.Max RR reached).sum(),
		average_rr, average_rr.empty() ? 0 : average_rr,
		
		format(round(average_rr*100)/100)
	)
)
```

#### Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'unknown'}`.

```text
lets(
	h, if(contains(Hours, "00:"), 0,
if(contains(Hours, "01:"), 1,
if(contains(Hours, "02:"), 2,
if(contains(Hours, "03:"), 3,
if(contains(Hours, "04:"), 4,
if(contains(Hours, "05:"), 5,
if(contains(Hours, "06:"), 6,
if(contains(Hours, "07:"), 7,
if(contains(Hours, "08:"), 8,
if(contains(Hours, "09:"), 9,
if(contains(Hours, "10:"), 10,
if(contains(Hours, "11:"), 11,
if(contains(Hours, "12:"), 12,
if(contains(Hours, "13:"), 13,
if(contains(Hours, "14:"), 14,
if(contains(Hours, "15:"), 15,
if(contains(Hours, "16:"), 16,
if(contains(Hours, "17:"), 17,
if(contains(Hours, "18:"), 18,
if(contains(Hours, "19:"), 19,
if(contains(Hours, "20:"), 20,
if(contains(Hours, "21:"), 21,
if(contains(Hours, "22:"), 22,
if(contains(Hours, "23:"), 23, 0)))))))))))))))))))))))),
	
	Model.empty() ? "Select Model": 
	Model.map(current.Live Trades.filter(
		and(
			current.Status != "Open",
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			current.#Hour.contains(h),
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	)).flat().length()
)
```

#### WR%

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	h, if(contains(Hours, "00:"), 0,
if(contains(Hours, "01:"), 1,
if(contains(Hours, "02:"), 2,
if(contains(Hours, "03:"), 3,
if(contains(Hours, "04:"), 4,
if(contains(Hours, "05:"), 5,
if(contains(Hours, "06:"), 6,
if(contains(Hours, "07:"), 7,
if(contains(Hours, "08:"), 8,
if(contains(Hours, "09:"), 9,
if(contains(Hours, "10:"), 10,
if(contains(Hours, "11:"), 11,
if(contains(Hours, "12:"), 12,
if(contains(Hours, "13:"), 13,
if(contains(Hours, "14:"), 14,
if(contains(Hours, "15:"), 15,
if(contains(Hours, "16:"), 16,
if(contains(Hours, "17:"), 17,
if(contains(Hours, "18:"), 18,
if(contains(Hours, "19:"), 19,
if(contains(Hours, "20:"), 20,
if(contains(Hours, "21:"), 21,
if(contains(Hours, "22:"), 22,
if(contains(Hours, "23:"), 23, 0)))))))))))))))))))))))),
	
	Model.empty() ? 0: 
	lets(
		filtered_trades, Model.map(current.Live Trades.filter(
			and(
				current.Status != "Open",
				not(Symbol.empty()) ? current.Symbol == Symbol:true,
				current.Actual RR achieved: W(+1), L(-1), BE(0) != 0,
				current.#Hour.contains(h),
				or(
				Setting.first().Display Trading Results and not(current.Backtest?),
				Setting.first().Display Backtesting Results and current.Backtest?
				)
			)
		)).flat(),
		
		won, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0)>0).length(),
		
		round((won/filtered_trades.length())*1000)/1000
	)
)
```

#### Win / Loss / BE > Avg Streak

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades >0 ? 
lets(
	h, 
	ifs(
		contains(Hours, "00:"), 0,
		contains(Hours, "01:"), 1,
		contains(Hours, "02:"), 2,
		contains(Hours, "03:"), 3,
		contains(Hours, "04:"), 4,
		contains(Hours, "05:"), 5,
		contains(Hours, "06:"), 6,
		contains(Hours, "07:"), 7,
		contains(Hours, "08:"), 8,
		contains(Hours, "09:"), 9,
		contains(Hours, "10:"), 10,
		contains(Hours, "11:"), 11,
		contains(Hours, "12:"), 12,
		contains(Hours, "13:"), 13,
		contains(Hours, "14:"), 14,
		contains(Hours, "15:"), 15,
		contains(Hours, "16:"), 16,
		contains(Hours, "17:"), 17,
		contains(Hours, "18:"), 18,
		contains(Hours, "19:"), 19,
		contains(Hours, "20:"), 20,
		contains(Hours, "21:"), 21,
		contains(Hours, "22:"), 22,
		contains(Hours, "23:"), 23, 0
	),
	
	lets(
		filtered_trades, Model.map(current.Live Trades.filter(
			and(
				current.Status != "Open",
				not(Symbol.empty()) ? current.Symbol == Symbol:true,
				current.#Hour.contains(h),
				or(
				Setting.first().Display Trading Results and not(current.Backtest?),
				Setting.first().Display Backtesting Results and current.Backtest?
				)
			)
		)).flat(),
	
	outcomes, filtered_trades.map(
		ifs(
			current.Actual RR achieved: W(+1), L(-1), BE(0) < 0, "L",
      current.Actual RR achieved: W(+1), L(-1), BE(0) > 0, "W",
      "B" 
    )
  ),
   
  win_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "L").split("L")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	loss_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	be_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("L", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),
	
	style(ifs(win_s.empty(),0,win_s), "green_background,green,c") + " " +
	style(ifs(loss_s.empty(),0,loss_s), "red_background,red,c") + " " +
	style(ifs(be_s.empty(),0,be_s), "yellow_background,yellow,c")

	)
):""
```

### Date Month Report

#### %Win Rate

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Model.empty() ? 0: 
lets(
	filtered_trades, Model.map(current.Live Trades.filter(
		and(
			current.Status != "Open",
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			current.Actual RR achieved: W(+1), L(-1), BE(0) != 0,
			current.#Month == Month,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	)).flat(),
	
	won, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0)>0).length(),
	
	round((won/filtered_trades.length())*1000)/1000
)
```

#### (H) Trades !BE

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
let(
	trades, Model.map(current.Live Trades).flat(),
	if(
		Model and Symbol,
		trades.filter(current.Model == Model and current.Symbol == Symbol and current.#Month == Month and current.Status != "Open" and current.Net PnL != 0).length(),
		if(
			Model,
			trades.filter(current.Model == Model and current.#Month == Month and current.Status != "Open" and current.Net PnL != 0).length(),
			if(
				Symbol,
				trades.filter(current.Symbol == Symbol and current.#Month == Month and current.Status != "Open" and current.Net PnL != 0).length(),
				trades.filter(current.#Month == Month and current.Status != "Open" and current.Net PnL != 0).length()
			)
		)
	)
)
```

#### Outcomes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Model.empty() ? "Select Model" : 
ifs(Trades >0,
lets(
	trades,
	Model.map(current.Live Trades.filter(
		and(
			current.Status != "Open",
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			current.#Month == Month,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	)).flat(),
	win, trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
	loss, trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) <0).length(),
	be, trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) ==0).length(),
	
	style(win, "green_background,green,c") + " " +
	style(loss, "red_background,red,c") + " " +
	style(be, "yellow_background,yellow,c")
), "")
```

#### Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'unknown'}`.

```text
Model.empty() ? "Select Model": 
Model.map(current.Live Trades.filter(
	and(
		current.Status != "Open",
		not(Symbol.empty()) ? current.Symbol == Symbol:true,
		current.#Month == Month,
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
	)
)).flat().length()
```

### Date Year Report

#### %Win Rate

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Model.empty() ? 0: 
lets(
	filtered_trades, Model.map(current.Live Trades.filter(
		and(
			current.Status != "Open",
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			current.Actual RR achieved: W(+1), L(-1), BE(0) != 0,
			current.#Year == Year,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	)).flat(),
	
	won, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0)>0).length(),
	
	round((won/filtered_trades.length())*1000)/1000
)
```

#### (H) Trades !BE

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
let(
	trades, Model.map(current.Live Trades).flat(),
	if(
		Model and Symbol,
		trades.filter(current.Model == Model and current.Symbol == Symbol and current.#Year == Year and current.Status != "Open" and current.Net PnL != 0).length(),
		if(
			Model,
			trades.filter(current.Model == Model and current.#Year == Year and current.Status != "Open" and current.Net PnL != 0).length(),
			if(
				Symbol,
				trades.filter(current.Symbol == Symbol and current.#Year == Year and current.Status != "Open" and current.Net PnL != 0).length(),
				trades.filter(current.#Year == Year and current.Status != "Open" and current.Net PnL != 0).length()
			)
		)
	)
)
```

#### Outcomes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Model.empty() ? "Select Model": 
lets(
	trades,
	Model.map(current.Live Trades.filter(
	and(
		current.Status != "Open",
		not(Symbol.empty()) ? current.Symbol == Symbol:true,
		current.#Year == Year,
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
	)
	)).flat(),
	
	win, trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
	loss, trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) <0).length(),
	be, trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) ==0).length(),
	style(win, "green_background,green,c") + " " +
	style(loss, "red_background,red,c") + " " +
	style(be, "yellow_background,yellow,c")
)
```

#### Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'unknown'}`.

```text
Model.empty() ? "Select Model": 
Model.map(current.Live Trades.filter(
	and(
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		),
		current.Status != "Open",
		not(Symbol.empty()) ? current.Symbol == Symbol:true,
		current.#Year == Year
	)
)).flat().length()
```

### Entry Performance

#### Average R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	is_custom_date, not(Custom Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Custom Date.dateEnd(),
		Custom Date.dateStart(), "days") == 0 : 
		false,
	
	filtered_trades,
	Related check_entries (don't change).map(
		current.All_Trades (don't change)).flat().filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Custom Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Custom Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Custom Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	
	filtered_trades, filtered_trades.filter(
		and(
			lets(
				current_cond, current.Market Conditions,
				Market Conditions.every(current_cond.includes(current))),
			lets(
				current_cond, current.Confluences,
				Confluences.every(current_cond.includes(current))),
			lets(
				current_cond, current.Key Levels,
				Key Levels.every(current_cond.includes(current))),
			lets(
				current_cond, current.TP Management,
				TP Management.every(current_cond.includes(current))),
			lets(
				current_cond, current.SL Management,
				SL Management.every(current_cond.includes(current))),
			
			not(Model.empty()) ? current.Model == Model : true,
			not(Symbol.empty()) ? current.Symbol == Symbol : true,
			not(News Impact.empty()) ? current.News Impact == News Impact : true,
			not(Session.empty()) ? current.Session == Session : true,
			not(Time Frame.empty()) ? current.Entry TimeFrame == Time Frame : true,
			not(Order Type.empty()) ? current.Order Type == Order Type : true,
			not(Bais.empty()) ? current.Bias == Bais : true,
			not(Position.empty()) ? current.Position == Position : true,
			not(Entry Signal.empty()) ? current.Entry Signal == Entry Signal : true,
			not(( S/L PIPS ) <= X.empty()) ? if(not(( S/L PIPS ) <= X<=0), 
				current.S/L Pips <= ( S/L PIPS ) <= X, true) : true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	).flat(),
	avg_rr, filtered_trades.map(current.Max RR reached).mean(),
	format(round(avg_rr*10)/10)
)
```

#### Average Trade Duration

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	is_custom_date, not(Custom Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Custom Date.dateEnd(),
		Custom Date.dateStart(), "days") == 0 : 
		false,
	
	filtered_trades,
	Related check_entries (don't change).map(
		current.All_Trades (don't change)).flat().filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Custom Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Custom Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Custom Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	
	filtered_trades, filtered_trades.filter(
		and(
			lets(
				current_cond, current.Market Conditions,
				Market Conditions.every(current_cond.includes(current))),
			lets(
				current_cond, current.Confluences,
				Confluences.every(current_cond.includes(current))),
			lets(
				current_cond, current.Key Levels,
				Key Levels.every(current_cond.includes(current))),
			lets(
				current_cond, current.TP Management,
				TP Management.every(current_cond.includes(current))),
			lets(
				current_cond, current.SL Management,
				SL Management.every(current_cond.includes(current))),
			
			not(Model.empty()) ? current.Model == Model : true,
			not(Symbol.empty()) ? current.Symbol == Symbol : true,
			not(News Impact.empty()) ? current.News Impact == News Impact : true,
			not(Session.empty()) ? current.Session == Session : true,
			not(Time Frame.empty()) ? current.Entry TimeFrame == Time Frame : true,
			not(Order Type.empty()) ? current.Order Type == Order Type : true,
			not(Bais.empty()) ? current.Bias == Bais : true,
			not(Position.empty()) ? current.Position == Position : true,
			not(Entry Signal.empty()) ? current.Entry Signal == Entry Signal : true,
			not(( S/L PIPS ) <= X.empty()) ? if(not(( S/L PIPS ) <= X<=0), 
				current.S/L Pips <= ( S/L PIPS ) <= X, true) : true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	).flat(),
	
  let(
	
    win_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0),
    loss_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) < 0),
    be_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) == 0),
    
    avg_win_mins, if(win_t.length() > 0, round(win_t.map(current.#Duration in Minutes).mean()), 0),
    avg_loss_mins, if(loss_t.length() > 0, round(loss_t.map(current.#Duration in Minutes).mean()), 0),
    avg_be_mins, if(be_t.length() > 0, round(be_t.map(current.#Duration in Minutes).mean()), 0),

    win_d, floor(avg_win_mins / 1440),
    win_h, floor((avg_win_mins % 1440) / 60),
    win_m, avg_win_mins % 60,

    loss_d, floor(avg_loss_mins / 1440),
    loss_h, floor((avg_loss_mins % 1440) / 60),
    loss_m, avg_loss_mins % 60,

    be_d, floor(avg_be_mins / 1440),
    be_h, floor((avg_be_mins % 1440) / 60),
    be_m, avg_be_mins % 60,

    win_display, if(avg_win_mins == 0, "0m", join([if(win_d > 0, format(win_d) + "d", ""), if(win_h > 0, format(win_h) + "h", ""), if(win_m > 0, format(win_m) + "m", "")], " ")),
    loss_display, if(avg_loss_mins == 0, "0m", join([if(loss_d > 0, format(loss_d) + "d", ""), if(loss_h > 0, format(loss_h) + "h", ""), if(loss_m > 0, format(loss_m) + "m", "")], " ")),
    be_display, if(avg_be_mins == 0, "0m", join([if(be_d > 0, format(be_d) + "d", ""), if(be_h > 0, format(be_h) + "h", ""), if(be_m > 0, format(be_m) + "m", "")], " ")),

    style(
      style("Win: " + win_display, "green") + "  |  " +
      style("Loss: " + loss_display, "red") + "  |  " +
      style("B/E: " + be_display, "gray"),
    "b")
  )

)
```

#### Captured R/R %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	is_custom_date, not(Custom Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Custom Date.dateEnd(),
		Custom Date.dateStart(), "days") == 0 : 
		false,
	
	filtered_trades,
	Related check_entries (don't change).map(
		current.All_Trades (don't change)).flat().filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Custom Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Custom Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Custom Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	
	filtered_trades, filtered_trades.filter(
		and(
			lets(
				current_cond, current.Market Conditions,
				Market Conditions.every(current_cond.includes(current))),
			lets(
				current_cond, current.Confluences,
				Confluences.every(current_cond.includes(current))),
			lets(
				current_cond, current.Key Levels,
				Key Levels.every(current_cond.includes(current))),
			lets(
				current_cond, current.TP Management,
				TP Management.every(current_cond.includes(current))),
			lets(
				current_cond, current.SL Management,
				SL Management.every(current_cond.includes(current))),
			
			not(Model.empty()) ? current.Model == Model : true,
			not(Symbol.empty()) ? current.Symbol == Symbol : true,
			not(News Impact.empty()) ? current.News Impact == News Impact : true,
			not(Session.empty()) ? current.Session == Session : true,
			not(Time Frame.empty()) ? current.Entry TimeFrame == Time Frame : true,
			not(Order Type.empty()) ? current.Order Type == Order Type : true,
			not(Bais.empty()) ? current.Bias == Bais : true,
			not(Position.empty()) ? current.Position == Position : true,
			not(Entry Signal.empty()) ? current.Entry Signal == Entry Signal : true,
			not(( S/L PIPS ) <= X.empty()) ? if(not(( S/L PIPS ) <= X<=0), 
				current.S/L Pips <= ( S/L PIPS ) <= X, true) : true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	).flat(),
	
	achieved, filtered_trades.map(current.Actual RR achieved: W(+1), L(-1), BE(0)).sum(),
	reached, filtered_trades.map(current.Max RR reached).sum(),
	round((achieved/reached) *100) /100

)
```

#### Loss

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	is_custom_date, not(Custom Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Custom Date.dateEnd(),
		Custom Date.dateStart(), "days") == 0 : 
		false,
	
	filtered_trades,
	Related check_entries (don't change).map(
		current.All_Trades (don't change)).flat().filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Custom Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Custom Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Custom Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	
	filtered_trades, filtered_trades.filter(
		and(
			lets(
				current_cond, current.Market Conditions,
				Market Conditions.every(current_cond.includes(current))),
			lets(
				current_cond, current.Confluences,
				Confluences.every(current_cond.includes(current))),
			lets(
				current_cond, current.Key Levels,
				Key Levels.every(current_cond.includes(current))),
			lets(
				current_cond, current.TP Management,
				TP Management.every(current_cond.includes(current))),
			lets(
				current_cond, current.SL Management,
				SL Management.every(current_cond.includes(current))),
			
			not(Model.empty()) ? current.Model == Model : true,
			not(Symbol.empty()) ? current.Symbol == Symbol : true,
			not(News Impact.empty()) ? current.News Impact == News Impact : true,
			not(Session.empty()) ? current.Session == Session : true,
			not(Time Frame.empty()) ? current.Entry TimeFrame == Time Frame : true,
			not(Order Type.empty()) ? current.Order Type == Order Type : true,
			not(Bais.empty()) ? current.Bias == Bais : true,
			not(Position.empty()) ? current.Position == Position : true,
			not(Entry Signal.empty()) ? current.Entry Signal == Entry Signal : true,
			not(( S/L PIPS ) <= X.empty()) ? if(not(( S/L PIPS ) <= X<=0), 
				current.S/L Pips <= ( S/L PIPS ) <= X, true) : true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	).flat(),
	loss, filtered_trades.filter(current.Net PnL <0).map(current.Net PnL)
	.sum(),
	loss < 0 ? style(loss.formatNumber("usd") , "red,b") : 
		style(loss.formatNumber("usd") , "green,b")
)
```

#### Most R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	is_custom_date, not(Custom Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Custom Date.dateEnd(),
		Custom Date.dateStart(), "days") == 0 : 
		false,
	
	filtered_trades,
	Related check_entries (don't change).map(
		current.All_Trades (don't change)).flat().filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Custom Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Custom Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Custom Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	
	filtered_trades, filtered_trades.filter(
		and(
			lets(
				current_cond, current.Market Conditions,
				Market Conditions.every(current_cond.includes(current))),
			lets(
				current_cond, current.Confluences,
				Confluences.every(current_cond.includes(current))),
			lets(
				current_cond, current.Key Levels,
				Key Levels.every(current_cond.includes(current))),
			lets(
				current_cond, current.TP Management,
				TP Management.every(current_cond.includes(current))),
			lets(
				current_cond, current.SL Management,
				SL Management.every(current_cond.includes(current))),
			
			not(Model.empty()) ? current.Model == Model : true,
			not(Symbol.empty()) ? current.Symbol == Symbol : true,
			not(News Impact.empty()) ? current.News Impact == News Impact : true,
			not(Session.empty()) ? current.Session == Session : true,
			not(Time Frame.empty()) ? current.Entry TimeFrame == Time Frame : true,
			not(Order Type.empty()) ? current.Order Type == Order Type : true,
			not(Bais.empty()) ? current.Bias == Bais : true,
			not(Position.empty()) ? current.Position == Position : true,
			not(Entry Signal.empty()) ? current.Entry Signal == Entry Signal : true,
			not(( S/L PIPS ) <= X.empty()) ? if(not(( S/L PIPS ) <= X<=0), 
				current.S/L Pips <= ( S/L PIPS ) <= X, true) : true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	).flat(),
	most_rr, filtered_trades.map(current.Max RR reached).unique().map(
		lets(
			current_rr, current,
			count_rr, filtered_trades.map(current.Max RR reached).filter(current== current_rr).length(),
			[count_rr, current_rr]
		)
	),
	most_rr, most_rr.sort().last().last(),
	
	style(format(most_rr ? most_rr:0), "b") + " " + 
	style(
		"( " +
		format((round((filtered_trades.filter(current.Max RR reached == most_rr).length() / 
		filtered_trades.length())*10)/10)*100) +
		"% )",
		"i"
	)
)
```

#### Net P/L

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	is_custom_date, not(Custom Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Custom Date.dateEnd(),
		Custom Date.dateStart(), "days") == 0 : 
		false,
	
	filtered_trades,
	Related check_entries (don't change).map(
		current.All_Trades (don't change)).flat().filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Custom Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Custom Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Custom Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	
	filtered_trades, filtered_trades.filter(
		and(
			lets(
				current_cond, current.Market Conditions,
				Market Conditions.every(current_cond.includes(current))),
			lets(
				current_cond, current.Confluences,
				Confluences.every(current_cond.includes(current))),
			lets(
				current_cond, current.Key Levels,
				Key Levels.every(current_cond.includes(current))),
			lets(
				current_cond, current.TP Management,
				TP Management.every(current_cond.includes(current))),
			lets(
				current_cond, current.SL Management,
				SL Management.every(current_cond.includes(current))),
			
			not(Model.empty()) ? current.Model == Model : true,
			not(Symbol.empty()) ? current.Symbol == Symbol : true,
			not(News Impact.empty()) ? current.News Impact == News Impact : true,
			not(Session.empty()) ? current.Session == Session : true,
			not(Time Frame.empty()) ? current.Entry TimeFrame == Time Frame : true,
			not(Order Type.empty()) ? current.Order Type == Order Type : true,
			not(Bais.empty()) ? current.Bias == Bais : true,
			not(Position.empty()) ? current.Position == Position : true,
			not(Entry Signal.empty()) ? current.Entry Signal == Entry Signal : true,
			not(( S/L PIPS ) <= X.empty()) ? if(not(( S/L PIPS ) <= X<=0), 
				current.S/L Pips <= ( S/L PIPS ) <= X, true) : true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	).flat(),
	pnl, filtered_trades.map(current.Net PnL).sum(),
	pnl >= 0 ? style(pnl.formatNumber("usd"), "green,b") : 
		style(pnl.formatNumber("usd"), "red,b")
)
```

#### Outcomes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	is_custom_date, not(Custom Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Custom Date.dateEnd(),
		Custom Date.dateStart(), "days") == 0 : 
		false,
	
	filtered_trades,
	Related check_entries (don't change).map(
		current.All_Trades (don't change)).flat().filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Custom Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Custom Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Custom Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	
	filtered_trades, filtered_trades.filter(
		and(
			lets(
				current_cond, current.Market Conditions,
				Market Conditions.every(current_cond.includes(current))),
			lets(
				current_cond, current.Confluences,
				Confluences.every(current_cond.includes(current))),
			lets(
				current_cond, current.Key Levels,
				Key Levels.every(current_cond.includes(current))),
			lets(
				current_cond, current.TP Management,
				TP Management.every(current_cond.includes(current))),
			lets(
				current_cond, current.SL Management,
				SL Management.every(current_cond.includes(current))),
			
			not(Model.empty()) ? current.Model == Model : true,
			not(Symbol.empty()) ? current.Symbol == Symbol : true,
			not(News Impact.empty()) ? current.News Impact == News Impact : true,
			not(Session.empty()) ? current.Session == Session : true,
			not(Time Frame.empty()) ? current.Entry TimeFrame == Time Frame : true,
			not(Order Type.empty()) ? current.Order Type == Order Type : true,
			not(Bais.empty()) ? current.Bias == Bais : true,
			not(Position.empty()) ? current.Position == Position : true,
			not(Entry Signal.empty()) ? current.Entry Signal == Entry Signal : true,
			not(( S/L PIPS ) <= X.empty()) ? if(not(( S/L PIPS ) <= X<=0), 
				current.S/L Pips <= ( S/L PIPS ) <= X, true) : true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	).flat(),
	
	win, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
	loss, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) <0).length(),
	be, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) ==0).length(),
	style(win, "green_background,green,c") + " " +
	style(loss, "red_background,red,c") + " " +
	style(be, "yellow_background,yellow,c")
)
```

#### Performance

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
style(" Performance" + " " + "➡️ ", "", "red_background", "c", "i", "u")
```

#### Profit

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	is_custom_date, not(Custom Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Custom Date.dateEnd(),
		Custom Date.dateStart(), "days") == 0 : 
		false,
	
	filtered_trades,
	Related check_entries (don't change).map(
		current.All_Trades (don't change)).flat().filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Custom Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Custom Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Custom Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	
	filtered_trades, filtered_trades.filter(
		and(
			lets(
				current_cond, current.Market Conditions,
				Market Conditions.every(current_cond.includes(current))),
			lets(
				current_cond, current.Confluences,
				Confluences.every(current_cond.includes(current))),
			lets(
				current_cond, current.Key Levels,
				Key Levels.every(current_cond.includes(current))),
			lets(
				current_cond, current.TP Management,
				TP Management.every(current_cond.includes(current))),
			lets(
				current_cond, current.SL Management,
				SL Management.every(current_cond.includes(current))),
			
			not(Model.empty()) ? current.Model == Model : true,
			not(Symbol.empty()) ? current.Symbol == Symbol : true,
			not(News Impact.empty()) ? current.News Impact == News Impact : true,
			not(Session.empty()) ? current.Session == Session : true,
			not(Time Frame.empty()) ? current.Entry TimeFrame == Time Frame : true,
			not(Order Type.empty()) ? current.Order Type == Order Type : true,
			not(Bais.empty()) ? current.Bias == Bais : true,
			not(Position.empty()) ? current.Position == Position : true,
			not(Entry Signal.empty()) ? current.Entry Signal == Entry Signal : true,
			not(( S/L PIPS ) <= X.empty()) ? if(not(( S/L PIPS ) <= X<=0), 
				current.S/L Pips <= ( S/L PIPS ) <= X, true) : true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	).flat(),
	profit, filtered_trades.filter(current.Net PnL >0).map(current.Net PnL)
	.sum().formatNumber("usd"),
	
	style(profit , "green,b")
)
```

#### S/L PIPS

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	is_custom_date, not(Custom Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Custom Date.dateEnd(),
		Custom Date.dateStart(), "days") == 0 : 
		false,
	
	filtered_trades,
	Related check_entries (don't change).map(
		current.All_Trades (don't change)).flat().filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Custom Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Custom Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Custom Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	
	filtered_trades, filtered_trades.filter(
		and(
			lets(
				current_trade_confluences, current.Confluences.sort(),
				selected_confluences, Confluences.sort(),
				not(Confluences.empty()) ? current_trade_confluences
				.contains(selected_confluences
				) : true
			),
			not(Model.empty()) ? current.Model == Model : true,
			not(Symbol.empty()) ? current.Symbol == Symbol : true,
			not(News Impact.empty()) ? current.News Impact == News Impact : true,
			not(Session.empty()) ? current.Session == Session : true,
			not(Time Frame.empty()) ? current.Entry TimeFrame == Time Frame : true,
			not(Order Type.empty()) ? current.Order Type == Order Type : true,
			not(Bais.empty()) ? current.Bias == Bais : true,
			not(Position.empty()) ? current.Position == Position : true,
			not(Entry Signal.empty()) ? current.Entry Signal == Entry Signal : true,
			not(( S/L PIPS ) <= X.empty()) ? if(not(( S/L PIPS ) <= X<=0), 
				current.S/L Pips <= ( S/L PIPS ) <= X, true) : true
		)
	).flat(),
	
	lets(
	is_custom_date, not(Custom Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Custom Date.dateEnd(),
		Custom Date.dateStart(), "days") == 0 : 
		false,
	
	filtered_trades,
	Related check_entries (don't change).map(
		current.All_Trades (don't change)).flat().filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Custom Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Custom Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Custom Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	
	filtered_trades, filtered_trades.filter(
		and(
			lets(
				current_cond, current.Market Conditions,
				Market Conditions.every(current_cond.includes(current))),
			lets(
				current_cond, current.Confluences,
				Confluences.every(current_cond.includes(current))),
			lets(
				current_cond, current.Key Levels,
				Key Levels.every(current_cond.includes(current))),
			lets(
				current_cond, current.TP Management,
				TP Management.every(current_cond.includes(current))),
			lets(
				current_cond, current.SL Management,
				SL Management.every(current_cond.includes(current))),
			
			not(Model.empty()) ? current.Model == Model : true,
			not(Symbol.empty()) ? current.Symbol == Symbol : true,
			not(News Impact.empty()) ? current.News Impact == News Impact : true,
			not(Session.empty()) ? current.Session == Session : true,
			not(Time Frame.empty()) ? current.Entry TimeFrame == Time Frame : true,
			not(Order Type.empty()) ? current.Order Type == Order Type : true,
			not(Bais.empty()) ? current.Bias == Bais : true,
			not(Position.empty()) ? current.Position == Position : true,
			not(Entry Signal.empty()) ? current.Entry Signal == Entry Signal : true,
			not(( S/L PIPS ) <= X.empty()) ? if(not(( S/L PIPS ) <= X<=0), 
				current.S/L Pips <= ( S/L PIPS ) <= X, true) : true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	).flat(),
	
	average_won, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) > 0
		).map(current.S/L Pips).mean(),
		average_won, average_won.empty() ? 0 : round(average_won),
		
		average_loss, filtered_trades.filter(
			current.Actual RR achieved: W(+1), L(-1), BE(0) < 0
		).map(current.S/L Pips).mean(),
		average_loss, average_loss.empty() ? 0 : round(average_loss),
		
		average_be, filtered_trades.filter(
			current.Actual RR achieved: W(+1), L(-1), BE(0) == 0
		).map(current.S/L Pips).mean(),
		average_be, average_be.empty() ? 0 : round(average_be),
		
		style(
		style(style(" Win ( " + format(average_won) + " )", "green") + " | " +
		style(" Loss ( " + format(average_loss) + " )", "red") + " | " +
		style(" B/E ( " + format(average_be) + " )","grey")) + " "
		,"b")
	)
)
```

#### Total R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	is_custom_date, not(Custom Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Custom Date.dateEnd(),
		Custom Date.dateStart(), "days") == 0 : 
		false,
	
	filtered_trades,
	Related check_entries (don't change).map(
		current.All_Trades (don't change)).flat().filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Custom Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Custom Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Custom Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	
	filtered_trades, filtered_trades.filter(
		and(
			lets(
				current_cond, current.Market Conditions,
				Market Conditions.every(current_cond.includes(current))),
			lets(
				current_cond, current.Confluences,
				Confluences.every(current_cond.includes(current))),
			lets(
				current_cond, current.Key Levels,
				Key Levels.every(current_cond.includes(current))),
			lets(
				current_cond, current.TP Management,
				TP Management.every(current_cond.includes(current))),
			lets(
				current_cond, current.SL Management,
				SL Management.every(current_cond.includes(current))),
			
			not(Model.empty()) ? current.Model == Model : true,
			not(Symbol.empty()) ? current.Symbol == Symbol : true,
			not(News Impact.empty()) ? current.News Impact == News Impact : true,
			not(Session.empty()) ? current.Session == Session : true,
			not(Time Frame.empty()) ? current.Entry TimeFrame == Time Frame : true,
			not(Order Type.empty()) ? current.Order Type == Order Type : true,
			not(Bais.empty()) ? current.Bias == Bais : true,
			not(Position.empty()) ? current.Position == Position : true,
			not(Entry Signal.empty()) ? current.Entry Signal == Entry Signal : true,
			not(( S/L PIPS ) <= X.empty()) ? if(not(( S/L PIPS ) <= X<=0), 
				current.S/L Pips <= ( S/L PIPS ) <= X, true) : true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	).flat(),
	avg_rr, filtered_trades.map(current.Max RR reached).sum(),
	format(round(avg_rr*10)/10)
)
```

#### Trades (percent of all trades)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	is_custom_date, not(Custom Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Custom Date.dateEnd(),
		Custom Date.dateStart(), "days") == 0 : 
		false,
	
	filtered_trades,
	Related check_entries (don't change).map(
		current.All_Trades (don't change)).flat().filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Custom Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Custom Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Custom Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	
	filtered_trades, filtered_trades.filter(
		and(
			lets(
				current_cond, current.Market Conditions,
				Market Conditions.every(current_cond.includes(current))),
			lets(
				current_cond, current.Confluences,
				Confluences.every(current_cond.includes(current))),
			lets(
				current_cond, current.Key Levels,
				Key Levels.every(current_cond.includes(current))),
			lets(
				current_cond, current.TP Management,
				TP Management.every(current_cond.includes(current))),
			lets(
				current_cond, current.SL Management,
				SL Management.every(current_cond.includes(current))),
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			),
				
			not(Model.empty()) ? current.Model == Model : true,
			not(Symbol.empty()) ? current.Symbol == Symbol : true,
			not(News Impact.empty()) ? current.News Impact == News Impact : true,
			not(Session.empty()) ? current.Session == Session : true,
			not(Time Frame.empty()) ? current.Entry TimeFrame == Time Frame : true,
			not(Order Type.empty()) ? current.Order Type == Order Type : true,
			not(Bais.empty()) ? current.Bias == Bais : true,
			not(Position.empty()) ? current.Position == Position : true,
			not(Entry Signal.empty()) ? current.Entry Signal == Entry Signal : true,
			not(( S/L PIPS ) <= X.empty()) ? if(not(( S/L PIPS ) <= X<=0), 
				current.S/L Pips <= ( S/L PIPS ) <= X, true) : true
		)
	).flat(),
	all_trades, Related check_entries (don't change).map(
		current.All_Trades (don't change)).flat().length(),
	
		style(filtered_trades.length(), "b") + " "+
		style(
			"( " + format((round((filtered_trades.length()/all_trades)*10)/10)*100) + "% )", "i"
		)
)
```

#### WR

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	is_custom_date, not(Custom Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Custom Date.dateEnd(),
		Custom Date.dateStart(), "days") == 0 : 
		false,
	
	filtered_trades,
	Related check_entries (don't change).map(
		current.All_Trades (don't change)).flat().filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Custom Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Custom Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Custom Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	
	filtered_trades, filtered_trades.filter(
		and(
			lets(
				current_cond, current.Market Conditions,
				Market Conditions.every(current_cond.includes(current))),
			lets(
				current_cond, current.Confluences,
				Confluences.every(current_cond.includes(current))),
			lets(
				current_cond, current.Key Levels,
				Key Levels.every(current_cond.includes(current))),
			lets(
				current_cond, current.TP Management,
				TP Management.every(current_cond.includes(current))),
			lets(
				current_cond, current.SL Management,
				SL Management.every(current_cond.includes(current))),
			
			not(Model.empty()) ? current.Model == Model : true,
			not(Symbol.empty()) ? current.Symbol == Symbol : true,
			not(News Impact.empty()) ? current.News Impact == News Impact : true,
			not(Session.empty()) ? current.Session == Session : true,
			not(Time Frame.empty()) ? current.Entry TimeFrame == Time Frame : true,
			not(Order Type.empty()) ? current.Order Type == Order Type : true,
			not(Bais.empty()) ? current.Bias == Bais : true,
			not(Position.empty()) ? current.Position == Position : true,
			not(Entry Signal.empty()) ? current.Entry Signal == Entry Signal : true,
			not(( S/L PIPS ) <= X.empty()) ? if(not(( S/L PIPS ) <= X<=0), 
				current.S/L Pips <= ( S/L PIPS ) <= X, true) : true,
			current.Actual RR achieved: W(+1), L(-1), BE(0) != 0,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	).flat(),
	win, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) > 0
	).length(),
	
	round((win/filtered_trades.length())*10)/10
)
```

#### Win / Loss / BE > Avg Streak

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	is_custom_date, not(Custom Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Custom Date.dateEnd(),
		Custom Date.dateStart(), "days") == 0 : 
		false,
	
	filtered_trades,
	Related check_entries (don't change).map(
		current.All_Trades (don't change)).flat().filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Custom Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Custom Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Custom Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	
	filtered_trades, filtered_trades.filter(
		and(
			lets(
				current_cond, current.Market Conditions,
				Market Conditions.every(current_cond.includes(current))),
			lets(
				current_cond, current.Confluences,
				Confluences.every(current_cond.includes(current))),
			lets(
				current_cond, current.Key Levels,
				Key Levels.every(current_cond.includes(current))),
			lets(
				current_cond, current.TP Management,
				TP Management.every(current_cond.includes(current))),
			lets(
				current_cond, current.SL Management,
				SL Management.every(current_cond.includes(current))),
			
			not(Model.empty()) ? current.Model == Model : true,
			not(Symbol.empty()) ? current.Symbol == Symbol : true,
			not(News Impact.empty()) ? current.News Impact == News Impact : true,
			not(Session.empty()) ? current.Session == Session : true,
			not(Time Frame.empty()) ? current.Entry TimeFrame == Time Frame : true,
			not(Order Type.empty()) ? current.Order Type == Order Type : true,
			not(Bais.empty()) ? current.Bias == Bais : true,
			not(Position.empty()) ? current.Position == Position : true,
			not(Entry Signal.empty()) ? current.Entry Signal == Entry Signal : true,
			not(( S/L PIPS ) <= X.empty()) ? if(not(( S/L PIPS ) <= X<=0), 
				current.S/L Pips <= ( S/L PIPS ) <= X, true) : true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	).flat(),
	
	outcomes, filtered_trades.map(
		ifs(
			current.Actual RR achieved: W(+1), L(-1), BE(0) < 0, "L",
      current.Actual RR achieved: W(+1), L(-1), BE(0) > 0, "W",
      "B" 
    )
  ),
   
  win_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "L").split("L")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	loss_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	be_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("L", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),
	
	style(ifs(win_s.empty(),0,win_s), "green_background,green,c") + " " +
	style(ifs(loss_s.empty(),0,loss_s), "red_background,red,c") + " " +
	style(ifs(be_s.empty(),0,be_s), "yellow_background,yellow,c")

)
```

### Entry Signal

#### Average R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).mean(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Average SL (Pips)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
			
		)).flat(),
	
	average_won, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) > 0
	).map(current.S/L Pips).mean(),
	average_won, average_won.empty() ? 0 : round(average_won),
	
	average_loss, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) < 0
	).map(current.S/L Pips).mean(),
	average_loss, average_loss.empty() ? 0 : round(average_loss),
	
	average_be, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) == 0
	).map(current.S/L Pips).mean(),
	average_be, average_be.empty() ? 0 : round(average_be),
	
	n_won, average_won.format().length(),
	n_loss, average_loss.format().length(),
	n_be, average_be.format().length(),
	
	style(
	style(style(" Win ( " + format(average_won) + " )", "green") + 
	ifs(
		n_won == 0, "       ",
		n_won == 1, "      ",
		n_won == 2, "    ",
		n_won == 3, "   ",
		n_won == 4, "  ",
		""
	) +
	style(" Loss ( " + format(average_loss) + " )", "red") + 
	ifs(
		n_loss == 0, "       ",
		n_loss == 1, "      ",
		n_loss == 2, "    ",
		n_loss == 3, "   ",
		n_loss == 4, "  ",
		""
	) +
	style(" Be ( " + format(average_be) + " )", "grey")) + " "
	,"b")
)
```

#### Average Trade Duration

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(Trades == 0, "", 
  let(
    filtered_trades, Live Trades.filter(
			ifs(not(Model.empty()), current.Model == Model, true) and 
			ifs(not(Symbol.empty()), current.Symbol == Symbol, true) and 
			current.Status != "Open" and 
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		),
    
    win_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0),
    loss_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) < 0),
    be_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) == 0),
    
    avg_win_mins, if(win_t.length() > 0, round(win_t.map(current.#Duration in Minutes).mean()), 0),
    avg_loss_mins, if(loss_t.length() > 0, round(loss_t.map(current.#Duration in Minutes).mean()), 0),
    avg_be_mins, if(be_t.length() > 0, round(be_t.map(current.#Duration in Minutes).mean()), 0),

    win_d, floor(avg_win_mins / 1440),
    win_h, floor((avg_win_mins % 1440) / 60),
    win_m, avg_win_mins % 60,

    loss_d, floor(avg_loss_mins / 1440),
    loss_h, floor((avg_loss_mins % 1440) / 60),
    loss_m, avg_loss_mins % 60,

    be_d, floor(avg_be_mins / 1440),
    be_h, floor((avg_be_mins % 1440) / 60),
    be_m, avg_be_mins % 60,

    win_display, if(avg_win_mins == 0, "0m", join([if(win_d > 0, format(win_d) + "d", ""), if(win_h > 0, format(win_h) + "h", ""), if(win_m > 0, format(win_m) + "m", "")], " ")),
    loss_display, if(avg_loss_mins == 0, "0m", join([if(loss_d > 0, format(loss_d) + "d", ""), if(loss_h > 0, format(loss_h) + "h", ""), if(loss_m > 0, format(loss_m) + "m", "")], " ")),
    be_display, if(avg_be_mins == 0, "0m", join([if(be_d > 0, format(be_d) + "d", ""), if(be_h > 0, format(be_h) + "h", ""), if(be_m > 0, format(be_m) + "m", "")], " ")),

    style(
      style("Win: " + win_display, "green") + "  |  " +
      style("Loss: " + loss_display, "red") + "  |  " +
      style("B/E: " + be_display, "gray"),
    "b")
  )
)
```

#### Captured R/R %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	achieved, filtered_trades.map(current.Actual RR achieved: W(+1), L(-1), BE(0)).sum(),
	reached, filtered_trades.map(current.Max RR reached).sum(),
	round((achieved/reached) *100) /100
)
```

#### Loss

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	loss, filtered_trades.filter(current.Net PnL <0).map(current.Net PnL)
	.sum(),
	loss < 0 ? style(loss.formatNumber("usd") , "red,b") : 
		style(loss.formatNumber("usd") , "green,b")
	
)
```

#### Most R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	most_rr, filtered_trades.map(current.Max RR reached).unique().map(
		lets(
			current_rr, current,
			count_rr, filtered_trades.map(current.Max RR reached).filter(current== current_rr).length(),
			[count_rr, current_rr]
		)
	),
	most_rr, most_rr.sort().last().last(),
	n, most_rr.format().length(),
	style(" " + style(most_rr ? most_rr:0, "b") +
	 ifs(
		n == 0, "   ",
		n == 1, "  ",
		n == 2, " ",
		""
	) + "  " +
	"(%"+format((round((filtered_trades.filter(current.Max RR reached == most_rr).length() / 
	filtered_trades.length())*10)/10)*100)+")", "i") + " "
)
```

#### Net P/L

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	pnl, filtered_trades.map(current.Net PnL).sum(),
	pnl >= 0 ? style(pnl.formatNumber("usd"), "green,b") : 
		style(pnl.formatNumber("usd"), "red,b")
)
```

#### Outcomes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades >0 ? 
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	win, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
	loss, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) <0).length(),
	be, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) ==0).length(),
	style(win, "green_background,green,c") + " " +
	style(loss, "red_background,red,c") + " " +
	style(be, "yellow_background,yellow,c")
) : ""
```

#### Profit

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	profit, filtered_trades.filter(current.Net PnL >0).map(current.Net PnL)
	.sum().formatNumber("usd"),
	
	style(profit , "green,b")
)
```

#### Total R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).sum(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	filtered_trades.length()
)
```

#### Win / Loss / BE > Avg Streak

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	outcomes, filtered_trades.map(
		ifs(
			current.Actual RR achieved: W(+1), L(-1), BE(0) < 0, "L",
      current.Actual RR achieved: W(+1), L(-1), BE(0) > 0, "W",
      "B" 
    )
  ),
   
  win_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "L").split("L")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	loss_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	be_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("L", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),
	
	style(ifs(win_s.empty(),0,win_s), "green_background,green,c") + " " +
	style(ifs(loss_s.empty(),0,loss_s), "red_background,red,c") + " " +
	style(ifs(be_s.empty(),0,be_s), "yellow_background,yellow,c")
)
```

#### Win Rate %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status != "Open",
			current.Actual RR achieved: W(+1), L(-1), BE(0) != 0,
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	).flat(),
	won, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0).length(),
	round((won/filtered_trades.length())*1000)/1000
)
```

### FinanceTracker / Accounts

#### Current Balance

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
sum(
	Initial Amount,
	Incomes.map(current.Amount).sum(),
	Expenses.map(current.Amount).sum().multiply(-1),
	inAmount,
	outAmout
)
```

#### Stats

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	incomes, Incomes.map(current.Amount).sum(),
	expenses, Expenses.map(current.Amount).sum(),
	
	"🏦 Current Balance: " + 
		if(
			Current Balance >= 0,
				style( Current Balance.formatNumber("usd"), "blue,b"),
				style(  Current Balance.formatNumber("usd"), "red,b")
		) + "\n" +
	
	"🟢 Total Incomes: " + style(
		incomes.formatNumber("usd"), "green,b") + "\n" +
	"⬆️ Transferred In: " + style(
		inAmount.formatNumber("usd") , "green,b") + "\n" +
	"🔴 Total expenses: " + style(
		expenses.formatNumber("usd"), "red,b") + "\n" +
	"⬇️ Transferred Out: " + style(
		outAmout.formatNumber("usd"), "red,b")
)
```

#### inAmount

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Account Transfers In.map(current.Amount).sum()
```

#### outAmout

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Account Transfers out.map(current.Amount).sum().multiply(-1)
```

### FinanceTracker / Categories

#### Expenses This Month

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Expenses.filter(
	current.Expenses Date.formatDate("YYYY-MM") == now().formatDate("YYYY-MM")).map(
		current.Amount
	).sum()
```

#### Hint

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	hint, 
		ifs(
			Monthly Budget < Expenses This Month, "🔴 OVER BUDGET!",
			Monthly Budget - (Monthly Budget*0.1) <= Expenses This Month and 
				Expenses This Month <= Monthly Budget,
				"⚠️ Getting Close"
		),
	hint
)
```

#### Usage

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
round((Expenses This Month/Monthly Budget)*10)/10
```

#### Useage-bar

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Monthly Budget.empty() ? "⚠️ Set Monthly Budget!" :
style(format((round((Expenses This Month/Monthly Budget)*100)/100)*100) + "%", "blue,b") +" " +

style(substring("●●●●●●●●●●  ", 0, floor((if(Expenses This Month/ Monthly Budget > 1, 1, Expenses This Month/Monthly Budget)) * 10)) , "red") + substring("○○○○○○○○○○ ", 0, ceil(10 - ((if(Expenses This Month / Monthly Budget > 1, 1, Expenses This Month/Monthly Budget)) * 10)))
```

### FinanceTracker / Goals

#### Days Left

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	daysDiff, dateBetween(Target Date, now(), "days"),
	ifs(
		Target Date.empty(), "⚠️ Set Target Date!",
		daysDiff < 0, " Past Duo (" + format(abs(daysDiff)) + " Days Ago)",
		daysDiff == 0, " 🎯 Today!",
		style(" " + daysDiff, "blue,b") + " Days Left"
	)
)
```

#### Progress

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(
    empty(Target Amount) or Target Amount == 0,
    "⚠️ Set Target Amount",
    let(
        progressRatio, Saving Amount / Target Amount,

        cappedProgressRatio, min(progressRatio, 1),
        filledBlocksCount, floor(cappedProgressRatio * 10),
        emptyBlocksCount, 10 - filledBlocksCount,
        filledBar, substring("■■■■■■■■■■", 0, filledBlocksCount),
        emptyBar, substring("□□□□□□□□□□", 0, emptyBlocksCount),
				p, round(progressRatio * 100),
        percentageText, style(" " + format(p > 100 ? "100" : p) + "%", "blue,b"),

        percentageText + " " + style(filledBar, "b", "red") + emptyBar + " " +
				format(Saving Amount / Target Amount >= 1 ? "🏆 GOAL ACHIEVED!" : "")
    )
)
```

#### Saving Amount

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	saving_amount, Saving Accounts.map(current.Current Balance).sum(),
	saving_amount
)
```

### FinanceTracker / Subscriptions

#### Monthly Cost

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Status == "Inactive" or Cost.empty() ? "" : 
style(if(
	Billing=="Monthly", 
	"$" + format(Cost), 
	"$" + format(round((Cost / 12) *10) / 10)), "b")
```

### Goals Tracker

#### !Deadline

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	id, ID.toNumber(),
	color, 
	ifs(
		id % 9 == 0, "brown", id % 8 == 0, "green",
		id % 7 == 0, "yellow", id % 6 == 0, "orange", id % 5 == 0, "gray",
		id % 4 == 0, "purple", id % 3 == 0, "pink", id % 2 == 0, "blue", "red"
	),
	style(Deadline.format(), color)
)
```

#### Formula

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	done, Goals Tracker / Tasks.filter(current.Status == "Done").length(),
	l, Goals Tracker / Tasks.length(),
	id, ID.toNumber(),
	color, 
	ifs(
		id % 9 == 0, "brown", id % 8 == 0, "green",
		id % 7 == 0, "yellow", id % 6 == 0, "orange", id % 5 == 0, "gray",
		id % 4 == 0, "purple", id % 3 == 0, "pink", id % 2 == 0, "blue", "red"
	),
	
	bar, style(substring("●●●●●●●●●●●●●●●●  ", 0, floor((done/ l) * 16)), color) + substring("○○○○○○○○○○○○○○○○ ", 0, ceil(16 - ((done / l) * 16))),
	bar 
)
```

#### Formula 1

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	done, Goals Tracker / Tasks.filter(current.Status == "Done").length(),
	l, Goals Tracker / Tasks.length(),
	
	round((done/l) *100) /100
)
```

#### Progress

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	done, Goals Tracker / Tasks.filter(current.Status == "Done").length(),
	l, Goals Tracker / Tasks.length(),
	
	round((done/l) *100) /100
)
```

### Goals Tracker / Areas

####  

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	goals, Goals Tracker.length(),
	"Total Goals: " + style(goals, ifs(goals>0, "blue,b", "gray"))
)
```

####   

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	l, Goals Tracker.map(current.Goals Tracker / Tasks.length()).sum(),
	done, Goals Tracker.map(current.Goals Tracker / Tasks.filter(
		current.Status == "Done"
	).length()).sum(),
	
	round((done/l) *100) /100
)
```

### Habits

#### Month

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
style(now().formatDate("YYYY, MMM, DD"),Color)
```

#### Monthly Completion

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	d_f, "YYYY-MM",
	completed,
	Habits Records.filter(
		current.Date.formatDate(d_f) == now().formatDate(d_f)
	).map(current.Date.formatDate("YYYY-MM-DD")).unique().length(),
	m_days,  now().formatDate(d_f+"-01").parseDate().dateAdd(1, "months").dateSubtract(1, "days").formatDate("DD").toNumber(),
	"🏆 " + format(round(completed/m_days*100)) + "%"
)
```

#### STATS

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
style(Today ? + "  " +Streak + "  " + Monthly Completion,Color)
```

#### Streak

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
readingRecords, Habits Records.map(current.Date.formatDate("YYYY-MM-DD").parseDate()).unique().sort(),
readingRecordsPushed, Habits Records.map(current.Date.formatDate("YYYY-MM-DD").parseDate()).sort().slice(1).concat([now()]),
breakOff, readingRecordsPushed.filter(current.dateBetween(readingRecords.at(index), "days") > 1).sort().last(),
"🔥 " + if(breakOff.empty(), readingRecords.length(), readingRecords.filter(current >= breakOff).length()) + " days"
)
```

#### This Month

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
 dateFormat, "MMMM D, Y",
date, now(),
numOfDays, date.formatDate("YYYY-MM-01").parseDate().dateAdd(1, "months").dateSubtract(1, "days").formatDate("D").toNumber(),
firstDayOfMonth, date.formatDate("YYYY-MM-01").parseDate(),
 records, Habits Records.map(formatDate(current.Date,dateFormat)),
 month, formatDate(date, "  YYYY MMM  "),
 grid, "0".repeat(numOfDays).split("").map(index).map(dateAdd(firstDayOfMonth, index, "days")).map(
	    lets(
				formatedDate, if(current.date()<10, formatDate(current, " D"), formatDate(current, "D")),
				if(includes(records, formatDate(current, dateFormat)), 
         formatedDate.style(Color + "_background", Color, "c", "b"), 
         formatedDate.style("gray_background", "gray", "c")
       )
      )
     ).map(if(mod(index + 1, 7)==0, current + "\n", current + " ")).join(""),
grid
	)
```

#### This Week

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
 wNum,0,
 dateFormat, "MMMM D, Y",
 readingRecords, Habits Records.map(formatDate(current.Date,dateFormat)),
 today, day(now()),
 startOnMonday, if(today==1,now(),dateSubtract(now(),today - 1,"days")),
 startOnSunday, if(today==7,now(),dateSubtract(now(),today,"days")),
startOfthisWeek, if(Habits Setting.first().Start of Week=="Monday", startOnMonday, startOnSunday),
 firstSunDate, dateSubtract(startOfthisWeek, wNum, "weeks"),
 
 grid, [0,1,2,3,4,5,6]
   .map(repeat(current,1).split("")
    .map(dateAdd(firstSunDate, index*7 + toNumber(current), "days"))
    .map(formatDate(current,dateFormat))
    .map(ifs(includes(readingRecords,current),Habits Setting.first().Icon.split("").first(),current==now().formatDate("MMMM DD, Y"), "⧮", " ").style(Color + "_background", Color, "c", "b"))
    .join(" ")
 )
 .join(" "),
 grid
)
```

#### This Year

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
 weeksNum,Habits Setting.first().Weeks in Heatmap,
 dateFormat, "MMMM D, Y",
 weekLabels, if (Habits Setting.first().Start of Week== "Monday", ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon"], ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]).map(current.style("gray_background","gray","c")),
 readingRecords, Habits Records.map(formatDate(current.Date,dateFormat)),
 today, day(now()),
 startOnMonday, if(today==1,now(),dateSubtract(now(),today - 1,"days")),
 startOnSunday, if(today==7,now(),dateSubtract(now(),today,"days")),
startOfthisWeek, if(Habits Setting.first().Start of Week=="Monday", startOnMonday, startOnSunday),
 firstDateOfWeek, dateSubtract(startOfthisWeek, weeksNum, "weeks"),
 
 grid, [0,1,2,3,4,5,6]
   .map(repeat(current,if(if(Habits Setting.first().Start of Week=="Monday", today>current,today>=current),weeksNum+1,weeksNum)).split("")
    .map(dateAdd(firstDateOfWeek, index*7 + toNumber(current), "days"))
    .map(formatDate(current,dateFormat))
    .map(if(includes(readingRecords,current),Habits Setting.first().Icon.split("").first()," ").style(Color + "_background", Color, "c", "b"))
    .join(" ")
 )
 .map(weekLabels.at(index) +" "+ current)
 .join("\n"),
grid
)
```

#### Today ?

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
 dateFormat, "MMMM D, Y",
 readingRecords, Habits Records.map(formatDate(current.Date, dateFormat)),
 today, formatDate(now(), dateFormat),
	if(includes(readingRecords, today), "🎉 Great job!", "⏳ Still to do!")
)
```

### Key Levels

#### %Win Rate

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status != "Open",
			current.Actual RR achieved: W(+1), L(-1), BE(0) != 0,
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	).flat(),
	won, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0).length(),
	round((won/filtered_trades.length())*1000)/1000
)
```

#### Average R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).mean(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Average S/L (Pips)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_won, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) > 0
	).map(current.S/L Pips).mean(),
	average_won, average_won.empty() ? 0 : round(average_won),
	
	average_loss, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) < 0
	).map(current.S/L Pips).mean(),
	average_loss, average_loss.empty() ? 0 : round(average_loss),
	
	average_be, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) == 0
	).map(current.S/L Pips).mean(),
	average_be, average_be.empty() ? 0 : round(average_be),
	
	n_won, average_won.format().length(),
	n_loss, average_loss.format().length(),
	n_be, average_be.format().length(),
	
	style(
	style(style(" Win ( " + format(average_won) + " )", "green") + 
	ifs(
		n_won == 0, "       ",
		n_won == 1, "      ",
		n_won == 2, "    ",
		n_won == 3, "   ",
		n_won == 4, "  ",
		""
	) +
	style(" Loss ( " + format(average_loss) + " )", "red") + 
	ifs(
		n_loss == 0, "       ",
		n_loss == 1, "      ",
		n_loss == 2, "    ",
		n_loss == 3, "   ",
		n_loss == 4, "  ",
		""
	) +
	style(" Be ( " + format(average_be) + " )", "grey")) + " "
	,"b")
)
```

#### Average Trade Duration

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(Trades == 0, "", 
  let(
    filtered_trades, Live Trades.filter(
			ifs(not(Model.empty()), current.Model == Model, true) and 
			ifs(not(Symbol.empty()), current.Symbol == Symbol, true) and 
			current.Status != "Open" and 
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		),
    
    win_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0),
    loss_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) < 0),
    be_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) == 0),
    
    avg_win_mins, if(win_t.length() > 0, round(win_t.map(current.#Duration in Minutes).mean()), 0),
    avg_loss_mins, if(loss_t.length() > 0, round(loss_t.map(current.#Duration in Minutes).mean()), 0),
    avg_be_mins, if(be_t.length() > 0, round(be_t.map(current.#Duration in Minutes).mean()), 0),

    win_d, floor(avg_win_mins / 1440),
    win_h, floor((avg_win_mins % 1440) / 60),
    win_m, avg_win_mins % 60,

    loss_d, floor(avg_loss_mins / 1440),
    loss_h, floor((avg_loss_mins % 1440) / 60),
    loss_m, avg_loss_mins % 60,

    be_d, floor(avg_be_mins / 1440),
    be_h, floor((avg_be_mins % 1440) / 60),
    be_m, avg_be_mins % 60,

    win_display, if(avg_win_mins == 0, "0m", join([if(win_d > 0, format(win_d) + "d", ""), if(win_h > 0, format(win_h) + "h", ""), if(win_m > 0, format(win_m) + "m", "")], " ")),
    loss_display, if(avg_loss_mins == 0, "0m", join([if(loss_d > 0, format(loss_d) + "d", ""), if(loss_h > 0, format(loss_h) + "h", ""), if(loss_m > 0, format(loss_m) + "m", "")], " ")),
    be_display, if(avg_be_mins == 0, "0m", join([if(be_d > 0, format(be_d) + "d", ""), if(be_h > 0, format(be_h) + "h", ""), if(be_m > 0, format(be_m) + "m", "")], " ")),

    style(
      style("Win: " + win_display, "green") + "  |  " +
      style("Loss: " + loss_display, "red") + "  |  " +
      style("B/E: " + be_display, "gray"),
    "b")
  )
)
```

#### Captured R/R %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	achieved, filtered_trades.map(current.Actual RR achieved: W(+1), L(-1), BE(0)).sum(),
	reached, filtered_trades.map(current.Max RR reached).sum(),
	round((achieved/reached) *100) /100
)
```

#### Loss

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	loss, filtered_trades.filter(current.Net PnL <0).map(current.Net PnL)
	.sum(),
	loss < 0 ? style(loss.formatNumber("usd") , "red,b") : 
		style(loss.formatNumber("usd") , "green,b")
	
)
```

#### Most R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	most_rr, filtered_trades.map(current.Max RR reached).unique().map(
		lets(
			current_rr, current,
			count_rr, filtered_trades.map(current.Max RR reached).filter(current== current_rr).length(),
			[count_rr, current_rr]
		)
	),
	most_rr, most_rr.sort().last().last(),
	n, most_rr.format().length(),
	style(" " + style(most_rr ? most_rr:0, "b") +
	 ifs(
		n == 0, "   ",
		n == 1, "  ",
		n == 2, " ",
		""
	) + "  " +
	"(%"+format((round((filtered_trades.filter(current.Max RR reached == most_rr).length() / 
	filtered_trades.length())*10)/10)*100)+")", "i") + " "
)
```

#### Net P/L

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	pnl, filtered_trades.map(current.Net PnL).sum(),
	pnl >= 0 ? style(pnl.formatNumber("usd"), "green,b") : 
		style(pnl.formatNumber("usd"), "red,b")
)
```

#### Outcomes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades >0 ? 
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	win, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
	loss, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) <0).length(),
	be, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) ==0).length(),
	style(win, "green_background,green,c") + " " +
	style(loss, "red_background,red,c") + " " +
	style(be, "yellow_background,yellow,c")
) : ""
```

#### Profit

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	profit, filtered_trades.filter(current.Net PnL >0).map(current.Net PnL)
	.sum().formatNumber("usd"),
	
	style(profit , "green,b")
)
```

#### Total R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).sum(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	filtered_trades.length()
)
```

#### Win / Loss / BE > Avg Streak

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	outcomes, filtered_trades.map(
		ifs(
			current.Actual RR achieved: W(+1), L(-1), BE(0) < 0, "L",
      current.Actual RR achieved: W(+1), L(-1), BE(0) > 0, "W",
      "B" 
    )
  ),
   
  win_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "L").split("L")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	loss_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	be_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("L", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),
	
	style(ifs(win_s.empty(),0,win_s), "green_background,green,c") + " " +
	style(ifs(loss_s.empty(),0,loss_s), "red_background,red,c") + " " +
	style(ifs(be_s.empty(),0,be_s), "yellow_background,yellow,c")
)
```

### LeaderBoard

#### B/E

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	trades, Related LeaderBoard.map(current.Trades.filter(
		current.Status != "Open"
	).flat().sort().reverse()).flat(),
	
	i_color, "red",
	
	l, 
	ifs(
		S == "Models",
			trades.map(current.Model).unique().map(
					lets(
						current_model, current,
						[trades.filter(current.Model == current_model).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) ==0
						).length(), current_model]
					)
				).filter(current.first() !=0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Accounts",
			trades.map(current.Account).unique().map(
					lets(
						current_ac, current,
						[trades.filter(current.Account == current_ac).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) ==0
						).length(), current_ac]
					)
				).filter(current.first() !=0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Instruments",
			trades.map(current.Symbol).unique().map(
					lets(
						current_sy, current,
						[trades.filter(current.Symbol == current_sy).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) ==0
						).length(), current_sy]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Type of Trade",
			trades.map(current.Type of Trade).unique().map(
					lets(
						current_tot, current,
						[trades.filter(current.Type of Trade == current_tot).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) ==0
						).length(), current_tot]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Sessions",
			trades.map(current.Session).unique().map(
					lets(
						current_s, current,
						[trades.filter(current.Session == current_s).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) ==0
						).length(), current_s]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Entry TimeFrame",
			trades.map(current.Entry TimeFrame).unique().map(
					lets(
						current_etf, current,
						[trades.filter(current.Entry TimeFrame == current_etf).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) ==0
						).length(), current_etf]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Confluences",
		trades.map(current.Confluences.sort()).unique().map(
					lets(
						current_con, current,
						[trades.filter(current.Confluences.sort() == current_con).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) ==0
						).length(), current_con]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + 
						current.last().join("\n    ") + "\n" + style("     ( "+current.first()+" )","blue,b")
			),
		S == "Entry Signal",
			trades.map(current.Entry Signal).unique().map(
					lets(
						current_es, current,
						[trades.filter(current.Entry Signal == current_es).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) ==0
						).length(), current_es]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "S/L Pips",
			trades.map(current.S/L Pips).unique().map(
					lets(
						current_sl, current,
						[trades.filter(current.S/L Pips == current_sl).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) ==0
						).length(), current_sl]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last(),"blue,b") + " S/L Pips )" 
					+ "  > " + style(current.first(),"blue,b")
			),
		S == "% Risk",
			trades.map(current.% Risk).unique().map(
					lets(
						current_rp, current,
						[trades.filter(current.% Risk == current_rp).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) ==0
						).length(), current_rp]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last()+"%","blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b")
			),
	S == "Years",
			trades.map(current.#Year).unique().map(
					lets(
						current_y, current,
						[trades.filter(current.#Year == current_y).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) ==0
						).length(), current_y]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last(),"blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b")
			),
		S == "Months",
			trades.map(current.#Month).unique().map(
					lets(
						current_m, current,
						[trades.filter(current.#Month == current_m).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) ==0
						).length(), current_m]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last(),"blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b")
			),
		S == "Hours",
			trades.map(current.#Hour).unique().map(
					lets(
						current_h, current,
						[trades.filter(current.#Hour == current_h).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) ==0
						).length(), current_h.toNumber()]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(
						ifs(current.last() == 0, "12 AM", 
							current.last() == 12, "12 PM",
							current.last() < 12, format(current.last()) + " AM",
							format(current.last() - 12) + " PM")
						,"blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b")
			)
	),
	
	l.join("\n" + style(repeat("-",35),"red,s") + "\n")
)
```

#### Lossing

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	trades, Related LeaderBoard.map(current.Trades.filter(
		current.Status != "Open"
	).flat().sort().reverse()).flat(),
	
	i_color, "red",
	
	l, 
	ifs(
		S == "Models",
			trades.map(current.Model).unique().map(
					lets(
						current_model, current,
						[trades.filter(current.Model == current_model).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) <0
						).length(), current_model]
					)
				).filter(current.first() !=0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Accounts",
			trades.map(current.Account).unique().map(
					lets(
						current_ac, current,
						[trades.filter(current.Account == current_ac).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) <0
						).length(), current_ac]
					)
				).filter(current.first() !=0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Instruments",
			trades.map(current.Symbol).unique().map(
					lets(
						current_sy, current,
						[trades.filter(current.Symbol == current_sy).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) <0
						).length(), current_sy]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Type of Trade",
			trades.map(current.Type of Trade).unique().map(
					lets(
						current_tot, current,
						[trades.filter(current.Type of Trade == current_tot).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) <0
						).length(), current_tot]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Sessions",
			trades.map(current.Session).unique().map(
					lets(
						current_s, current,
						[trades.filter(current.Session == current_s).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) <0
						).length(), current_s]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Entry TimeFrame",
			trades.map(current.Entry TimeFrame).unique().map(
					lets(
						current_etf, current,
						[trades.filter(current.Entry TimeFrame == current_etf).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) <0
						).length(), current_etf]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Confluences",
		trades.map(current.Confluences.sort()).unique().map(
					lets(
						current_con, current,
						[trades.filter(current.Confluences.sort() == current_con).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) <0
						).length(), current_con]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + 
						current.last().join("\n    ") + "\n" + style("     ( "+current.first()+" )","blue,b")
			),
		S == "Entry Signal",
			trades.map(current.Entry Signal).unique().map(
					lets(
						current_es, current,
						[trades.filter(current.Entry Signal == current_es).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) <0
						).length(), current_es]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "S/L Pips",
			trades.map(current.S/L Pips).unique().map(
					lets(
						current_sl, current,
						[trades.filter(current.S/L Pips == current_sl).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) <0
						).length(), current_sl]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last(),"blue,b") + " S/L Pips )" 
					+ "  > " + style(current.first(),"blue,b")
			),
		S == "% Risk",
			trades.map(current.% Risk).unique().map(
					lets(
						current_rp, current,
						[trades.filter(current.% Risk == current_rp).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) <0
						).length(), current_rp]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last()+"%","blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b")
			),
	S == "Years",
			trades.map(current.#Year).unique().map(
					lets(
						current_y, current,
						[trades.filter(current.#Year == current_y).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) <0
						).length(), current_y]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last(),"blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b")
			),
		S == "Months",
			trades.map(current.#Month).unique().map(
					lets(
						current_m, current,
						[trades.filter(current.#Month == current_m).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) <0
						).length(), current_m]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last(),"blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b")
			),
		S == "Hours",
			trades.map(current.#Hour).unique().map(
					lets(
						current_h, current,
						[trades.filter(current.#Hour == current_h).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) <0
						).length(), current_h.toNumber()]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(
						ifs(current.last() == 0, "12 AM", 
							current.last() == 12, "12 PM",
							current.last() < 12, format(current.last()) + " AM",
							format(current.last() - 12) + " PM")
						,"blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b")
			)
	),
	
	l.join("\n" + style(repeat("-",35),"red,s") + "\n")
)
```

#### R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	trades, Related LeaderBoard.map(current.Trades.filter(
		current.Status != "Open"
	).flat().sort().reverse()).flat(),
	
	i_color, "red",
	
	l, 
	ifs(
		S == "Trades",
				trades.sort(current.Max RR reached).reverse().map(
					style(index+1+ ": ",i_color) + current + "  " + 
						style(current.Max RR reached, "blue,b")
				).slice(0, 5),
		S == "Models",
			trades.map(current.Model).unique().map(
					lets(
						current_model, current,
						[trades.filter(current.Model == current_model)
						.map(current.Max RR reached).sum(), current_model]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + current.last() + "  " + 
						style(current.first(),"blue,b")
			),
		S == "Accounts",
			trades.map(current.Account).unique().map(
					lets(
						current_account, current,
						[trades.filter(current.Account == current_account)
						.map(current.Max RR reached).sum(), current_account]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + current.last() + "  " + 
						style(current.first(),"blue,b")
			),
		S == "Instruments",
			trades.map(current.Symbol).unique().map(
					lets(
						current_instruments, current,
						[trades.filter(current.Symbol == current_instruments)
						.map(current.Max RR reached).sum(), current_instruments]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + current.last() + "  " + 
						style(current.first(),"blue,b")
			),
		S == "Type of Trade",
			trades.map(current.Type of Trade).unique().map(
					lets(
						current_tot, current,
						[trades.filter(current.Type of Trade == current_tot)
						.map(current.Max RR reached).sum(), current_tot]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + current.last() + "  " + 
						style(current.first(),"blue,b")
			),
		S == "Sessions",
			trades.map(current.Session).unique().map(
					lets(
						current_s, current,
						[trades.filter(current.Session == current_s)
						.map(current.Max RR reached).sum(), current_s]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + current.last() + "  " + 
						style(current.first(),"blue,b")
			),
		S == "Entry TimeFrame",
			trades.map(current.Entry TimeFrame).unique().map(
					lets(
						current_tf, current,
						[trades.filter(current.Entry TimeFrame == current_tf)
						.map(current.Max RR reached).sum(), current_tf]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + current.last() + "  " + 
						style(current.first(),"blue,b")
			),
		S == "Confluences",
		trades.map(current.Confluences.sort()).unique().map(
					lets(
						current_con, current,
						[trades.filter(current.Confluences.sort() == current_con)
						.map(current.Max RR reached).sum(), current_con]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + 
						current.last().join("\n    ") + "\n" + style("     ( "+current.first()+" )","blue,b")
			),
		S == "Entry Signal",
			trades.map(current.Entry Signal).unique().map(
					lets(
						current_ens, current,
						[trades.filter(current.Entry Signal == current_ens)
						.map(current.Max RR reached).sum(), current_ens]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + current.last() + "  " + 
						style(current.first(),"blue,b")
			),
		S == "S/L Pips",
			trades.map(current.S/L Pips).unique().map(
					lets(
						current_sl, current,
						[trades.filter(current.S/L Pips == current_sl)
						.map(current.Max RR reached).sum(), current_sl]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last(),"blue,b") + " S/L Pips )" 
					+ "  > " + style(current.first(),"blue,b") + style(" R/R", "blue")
			),
		S == "% Risk",
			trades.map(current.% Risk).unique().map(
					lets(
						current_rp, current,
						[trades.filter(current.% Risk == current_rp)
						.map(current.Max RR reached).sum(), current_rp]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last()+"%","blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b") + style(" R/R", "blue")
			),
	S == "Years",
			trades.map(current.#Year).unique().map(
					lets(
						current_y, current,
						[trades.filter(current.#Year == current_y)
						.map(current.Max RR reached).sum(), current_y]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last(),"blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b") + style(" R/R", "blue")
			),
		S == "Months",
			trades.map(current.#Month).unique().map(
					lets(
						current_m, current,
						[trades.filter(current.#Month == current_m)
						.map(current.Max RR reached).sum(), current_m]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last(),"blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b") + style(" R/R", "blue")
			),
		S == "Hours",
			trades.map(current.#Hour).unique().map(
					lets(
						current_h, current,
						[trades.filter(current.#Hour == current_h)
						.map(current.Max RR reached).sum(), current_h.toNumber()]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(
						ifs(current.last() == 0, "12 AM", 
							current.last() == 12, "12 PM",
							current.last() < 12, format(current.last()) + " AM",
							format(current.last() - 12) + " PM")
						,"blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b") + style(" R/R", "blue")
			)
	),
	
	l.join("\n" + style(repeat("-",35),"red,s") + "\n")
)
```

#### Total Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	trades, Related LeaderBoard.map(current.Trades.filter(
		current.Status != "Open"
	).flat().sort().reverse()).flat(),
	
	i_color, "red",
	
	l, 
	ifs(
		S == "Models",
			trades.map(current.Model).unique().map(
					lets(
						current_model, current,
						[trades.filter(current.Model == current_model).length(), current_model]
					)
				).filter(current.first() !=0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Accounts",
			trades.map(current.Account).unique().map(
					lets(
						current_ac, current,
						[trades.filter(current.Account == current_ac).length(), current_ac]
					)
				).filter(current.first() !=0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Instruments",
			trades.map(current.Symbol).unique().map(
					lets(
						current_sy, current,
						[trades.filter(current.Symbol == current_sy).length(), current_sy]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Type of Trade",
			trades.map(current.Type of Trade).unique().map(
					lets(
						current_tot, current,
						[trades.filter(current.Type of Trade == current_tot).length(), current_tot]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Sessions",
			trades.map(current.Session).unique().map(
					lets(
						current_s, current,
						[trades.filter(current.Session == current_s).length(), current_s]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Entry TimeFrame",
			trades.map(current.Entry TimeFrame).unique().map(
					lets(
						current_etf, current,
						[trades.filter(current.Entry TimeFrame == current_etf).length(), current_etf]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Confluences",
		trades.map(current.Confluences.sort()).unique().map(
					lets(
						current_con, current,
						[trades.filter(current.Confluences.sort() == current_con).length(), current_con]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + 
						current.last().join("\n    ") + "\n" + style("     ( "+current.first()+" )","blue,b")
			),
		S == "Entry Signal",
			trades.map(current.Entry Signal).unique().map(
					lets(
						current_es, current,
						[trades.filter(current.Entry Signal == current_es).length(), current_es]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "S/L Pips",
			trades.map(current.S/L Pips).unique().map(
					lets(
						current_sl, current,
						[trades.filter(current.S/L Pips == current_sl).length(), current_sl]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last(),"blue,b") + " S/L Pips )" 
					+ "  > " + style(current.first(),"blue,b")
			),
		S == "% Risk",
			trades.map(current.% Risk).unique().map(
					lets(
						current_rp, current,
						[trades.filter(current.% Risk == current_rp).length(), current_rp]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last()+"%","blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b")
			),
	S == "Years",
			trades.map(current.#Year).unique().map(
					lets(
						current_y, current,
						[trades.filter(current.#Year == current_y).length(), current_y]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last(),"blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b")
			),
		S == "Months",
			trades.map(current.#Month).unique().map(
					lets(
						current_m, current,
						[trades.filter(current.#Month == current_m).length(), current_m]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last(),"blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b")
			),
		S == "Hours",
			trades.map(current.#Hour).unique().map(
					lets(
						current_h, current,
						[trades.filter(current.#Hour == current_h).length(), current_h.toNumber()]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(
						ifs(current.last() == 0, "12 AM", 
							current.last() == 12, "12 PM",
							current.last() < 12, format(current.last()) + " AM",
							format(current.last() - 12) + " PM")
						,"blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b")
			)
	),
	
	l.join("\n" + style(repeat("-",35),"red,s") + "\n")
)
```

#### W Streak

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	trades, Related LeaderBoard.map(current.Trades.filter(
		current.Status != "Open"
	).flat().sort().reverse()).flat(),
	
	i_color, "red",
	
	l, 
	ifs(
		S == "Models",
			trades.map(current.Model).unique().map(
					lets(
						current_model, current,
						[trades.filter(current.Model == current_model).map(
							ifs(current.Actual RR achieved: W(+1), L(-1), BE(0) >0, "W",
								 current.Actual RR achieved: W(+1), L(-1), BE(0) <0, "L", "B")
						).join("").replaceAll("B", "W").split("L").map(current.length()).mean().round()
						, current_model]
					)
				).filter(current.first() !=0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Accounts",
			trades.map(current.Account).unique().map(
					lets(
						current_ac, current,
						[trades.filter(current.Account == current_ac).map(
							ifs(current.Actual RR achieved: W(+1), L(-1), BE(0) >0, "W",
								 current.Actual RR achieved: W(+1), L(-1), BE(0) <0, "L", "B")
						).join("").replaceAll("B", "W").split("L").map(current.length()).mean().round()
						, current_ac]
					)
				).filter(current.first() !=0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Instruments",
			trades.map(current.Symbol).unique().map(
					lets(
						current_sy, current,
						[trades.filter(current.Symbol == current_sy).map(
							ifs(current.Actual RR achieved: W(+1), L(-1), BE(0) >0, "W",
								 current.Actual RR achieved: W(+1), L(-1), BE(0) <0, "L", "B")
						).join("").replaceAll("B", "W").split("L").map(current.length()).mean().round()
						, current_sy]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Type of Trade",
			trades.map(current.Type of Trade).unique().map(
					lets(
						current_tot, current,
						[trades.filter(current.Type of Trade == current_tot).map(
							ifs(current.Actual RR achieved: W(+1), L(-1), BE(0) >0, "W",
								 current.Actual RR achieved: W(+1), L(-1), BE(0) <0, "L", "B")
						).join("").replaceAll("B", "W").split("L").map(current.length()).mean().round()
						, current_tot]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Sessions",
			trades.map(current.Session).unique().map(
					lets(
						current_s, current,
						[trades.filter(current.Session == current_s).map(
							ifs(current.Actual RR achieved: W(+1), L(-1), BE(0) >0, "W",
								 current.Actual RR achieved: W(+1), L(-1), BE(0) <0, "L", "B")
						).join("").replaceAll("B", "W").split("L").map(current.length()).mean().round()
						, current_s]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Entry TimeFrame",
			trades.map(current.Entry TimeFrame).unique().map(
					lets(
						current_etf, current,
						[trades.filter(current.Entry TimeFrame == current_etf).map(
							ifs(current.Actual RR achieved: W(+1), L(-1), BE(0) >0, "W",
								 current.Actual RR achieved: W(+1), L(-1), BE(0) <0, "L", "B")
						).join("").replaceAll("B", "W").split("L").map(current.length()).mean().round()
						, current_etf]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Confluences",
		trades.map(current.Confluences.sort()).unique().map(
					lets(
						current_con, current,
						[trades.filter(current.Confluences.sort() == current_con)
						.map(
							ifs(current.Actual RR achieved: W(+1), L(-1), BE(0) >0, "W",
								 current.Actual RR achieved: W(+1), L(-1), BE(0) <0, "L", "B")
						).join("").replaceAll("B", "W").split("L").map(current.length()).mean().round(),
						 current_con]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + 
						current.last().join("\n    ") + "\n" + style("     ( "+current.first()+" )","blue,b")
			),
		S == "Entry Signal",
			trades.map(current.Entry Signal).unique().map(
					lets(
						current_es, current,
						[trades.filter(current.Entry Signal == current_es).map(
							ifs(current.Actual RR achieved: W(+1), L(-1), BE(0) >0, "W",
								 current.Actual RR achieved: W(+1), L(-1), BE(0) <0, "L", "B")
						).join("").replaceAll("B", "W").split("L").map(current.length()).mean().round()
						, current_es]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "S/L Pips",
			trades.map(current.S/L Pips).unique().map(
					lets(
						current_sl, current,
						[trades.filter(current.S/L Pips == current_sl)
						.map(
							ifs(current.Actual RR achieved: W(+1), L(-1), BE(0) >0, "W",
								 current.Actual RR achieved: W(+1), L(-1), BE(0) <0, "L", "B")
						).join("").replaceAll("B", "W").split("L").map(current.length()).mean().round(),
						 current_sl]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last(),"blue,b") + " S/L Pips )" 
					+ "  > " + style(current.first(),"blue,b")
			),
		S == "% Risk",
			trades.map(current.% Risk).unique().map(
					lets(
						current_rp, current,
						[trades.filter(current.% Risk == current_rp)
						.map(
							ifs(current.Actual RR achieved: W(+1), L(-1), BE(0) >0, "W",
								 current.Actual RR achieved: W(+1), L(-1), BE(0) <0, "L", "B")
						).join("").replaceAll("B", "W").split("L").map(current.length()).mean().round(),
						current_rp]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last()+"%","blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b")
			),
	S == "Years",
			trades.map(current.#Year).unique().map(
					lets(
						current_y, current,
						[trades.filter(current.#Year == current_y)
						.map(
							ifs(current.Actual RR achieved: W(+1), L(-1), BE(0) >0, "W",
								 current.Actual RR achieved: W(+1), L(-1), BE(0) <0, "L", "B")
						).join("").replaceAll("B", "W").split("L").map(current.length()).mean().round(),
						 current_y]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last(),"blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b")
			),
		S == "Months",
			trades.map(current.#Month).unique().map(
					lets(
						current_m, current,
						[trades.filter(current.#Month == current_m)
						.map(
							ifs(current.Actual RR achieved: W(+1), L(-1), BE(0) >0, "W",
								 current.Actual RR achieved: W(+1), L(-1), BE(0) <0, "L", "B")
						).join("").replaceAll("B", "W").split("L").map(current.length()).mean().round(),
						 current_m]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last(),"blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b")
			),
		S == "Hours",
			trades.map(current.#Hour).unique().map(
					lets(
						current_h, current,
						[trades.filter(current.#Hour == current_h)
						.map(
							ifs(current.Actual RR achieved: W(+1), L(-1), BE(0) >0, "W",
								 current.Actual RR achieved: W(+1), L(-1), BE(0) <0, "L", "B")
						).join("").replaceAll("B", "W").split("L").map(current.length()).mean().round(),
						 current_h.toNumber()]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(
						ifs(current.last() == 0, "12 AM", 
							current.last() == 12, "12 PM",
							current.last() < 12, format(current.last()) + " AM",
							format(current.last() - 12) + " PM")
						,"blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b")
			)
	),
	
	l.join("\n" + style(repeat("-",35),"red,s") + "\n")
)
```

#### Winning

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	trades, Related LeaderBoard.map(current.Trades.filter(
		current.Status != "Open"
	).flat().sort().reverse()).flat(),
	
	i_color, "red",
	
	l, 
	ifs(
		S == "Models",
			trades.map(current.Model).unique().map(
					lets(
						current_model, current,
						[trades.filter(current.Model == current_model).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) >0
						).length(), current_model]
					)
				).filter(current.first() !=0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Accounts",
			trades.map(current.Account).unique().map(
					lets(
						current_ac, current,
						[trades.filter(current.Account == current_ac).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) >0
						).length(), current_ac]
					)
				).filter(current.first() !=0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Instruments",
			trades.map(current.Symbol).unique().map(
					lets(
						current_sy, current,
						[trades.filter(current.Symbol == current_sy).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) >0
						).length(), current_sy]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Type of Trade",
			trades.map(current.Type of Trade).unique().map(
					lets(
						current_tot, current,
						[trades.filter(current.Type of Trade == current_tot).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) >0
						).length(), current_tot]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Sessions",
			trades.map(current.Session).unique().map(
					lets(
						current_s, current,
						[trades.filter(current.Session == current_s).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) >0
						).length(), current_s]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Entry TimeFrame",
			trades.map(current.Entry TimeFrame).unique().map(
					lets(
						current_etf, current,
						[trades.filter(current.Entry TimeFrame == current_etf).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) >0
						).length(), current_etf]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "Confluences",
		trades.map(current.Confluences.sort()).unique().map(
					lets(
						current_con, current,
						[trades.filter(current.Confluences.sort() == current_con).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) >0
						).length(), current_con]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + 
						current.last().join("\n    ") + "\n" + style("     ( "+current.first()+" )","blue,b")
			),
		S == "Entry Signal",
			trades.map(current.Entry Signal).unique().map(
					lets(
						current_es, current,
						[trades.filter(current.Entry Signal == current_es).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) >0
						).length(), current_es]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5)
				.map(style(index+1 + ": ", i_color) + current.last() + "  " + 
					style(current.first(), "blue,b")),
		S == "S/L Pips",
			trades.map(current.S/L Pips).unique().map(
					lets(
						current_sl, current,
						[trades.filter(current.S/L Pips == current_sl).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) >0
						).length(), current_sl]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last(),"blue,b") + " S/L Pips )" 
					+ "  > " + style(current.first(),"blue,b")
			),
		S == "% Risk",
			trades.map(current.% Risk).unique().map(
					lets(
						current_rp, current,
						[trades.filter(current.% Risk == current_rp).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) >0
						).length(), current_rp]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last()+"%","blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b")
			),
	S == "Years",
			trades.map(current.#Year).unique().map(
					lets(
						current_y, current,
						[trades.filter(current.#Year == current_y).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) >0
						).length(), current_y]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last(),"blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b")
			),
		S == "Months",
			trades.map(current.#Month).unique().map(
					lets(
						current_m, current,
						[trades.filter(current.#Month == current_m).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) >0
						).length(), current_m]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last(),"blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b")
			),
		S == "Hours",
			trades.map(current.#Hour).unique().map(
					lets(
						current_h, current,
						[trades.filter(current.#Hour == current_h).filter(
							current.Actual RR achieved: W(+1), L(-1), BE(0) >0
						).length(), current_h.toNumber()]
					)
				).filter(current.first() != 0).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(
						ifs(current.last() == 0, "12 AM", 
							current.last() == 12, "12 PM",
							current.last() < 12, format(current.last()) + " AM",
							format(current.last() - 12) + " PM")
						,"blue,b") + " )" 
					+ "  > " + style(current.first(),"blue,b")
			)
	),
	
	l.join("\n" + style(repeat("-",35),"red,s") + "\n")
)
```

#### profit

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	trades, Related LeaderBoard.map(current.Trades.filter(
		current.Status != "Open" and current.Net PnL >0
	).flat().sort().reverse()).flat(),
	
	i_color, "red",
	
	l, 
	ifs(
		S == "Trades",
				trades.sort(current.Net PnL).reverse().map(
					style(index+1+ ": ",i_color) + current + "  " + 
						style("$" + current.Net PnL, "green")
				).slice(0, 5),
		S == "Models",
			trades.map(current.Model).unique().map(
					lets(
						current_model, current,
						[trades.filter(current.Model == current_model)
						.map(current.Net PnL).sum(), current_model]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + current.last() + "  " + 
						style("$"+current.first(),"green")
			),
		S == "Accounts",
			trades.map(current.Account).unique().map(
					lets(
						current_account, current,
						[trades.filter(current.Account == current_account)
						.map(current.Net PnL).sum(), current_account]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + current.last() + "  " + 
						style("$"+current.first(),"green")
			),
		S == "Instruments",
			trades.map(current.Symbol).unique().map(
					lets(
						current_instruments, current,
						[trades.filter(current.Symbol == current_instruments)
						.map(current.Net PnL).sum(), current_instruments]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + current.last() + "  " + 
						style("$"+current.first(),"green")
			),
		S == "Type of Trade",
			trades.map(current.Type of Trade).unique().map(
					lets(
						current_tot, current,
						[trades.filter(current.Type of Trade == current_tot)
						.map(current.Net PnL).sum(), current_tot]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + current.last() + "  " + 
						style("$"+current.first(),"green")
			),
		S == "Sessions",
			trades.map(current.Session).unique().map(
					lets(
						current_s, current,
						[trades.filter(current.Session == current_s)
						.map(current.Net PnL).sum(), current_s]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + current.last() + "  " + 
						style("$"+current.first(),"green")
			),
		S == "Entry TimeFrame",
			trades.map(current.Entry TimeFrame).unique().map(
					lets(
						current_tf, current,
						[trades.filter(current.Entry TimeFrame == current_tf)
						.map(current.Net PnL).sum(), current_tf]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + current.last() + "  " + 
						style("$"+current.first(),"green")
			),
		S == "Confluences",
		trades.map(current.Confluences.sort()).unique().map(
					lets(
						current_con, current,
						[trades.filter(current.Confluences.sort() == current_con)
						.map(current.Net PnL).sum(), current_con]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + 
						current.last().join("\n    ") + "\n" + style("    $"+current.first(),"green")
			),
		S == "Entry Signal",
			trades.map(current.Entry Signal).unique().map(
					lets(
						current_ens, current,
						[trades.filter(current.Entry Signal == current_ens)
						.map(current.Net PnL).sum(), current_ens]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + current.last() + "  " + 
						style("$"+current.first(),"green")
			),
		S == "S/L Pips",
			trades.map(current.S/L Pips).unique().map(
					lets(
						current_sl, current,
						[trades.filter(current.S/L Pips == current_sl)
						.map(current.Net PnL).sum(), current_sl]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last(),"blue,b") + " S/L Pips )" 
					+ "  " + style("$"+current.first(),"green")
			),
		S == "% Risk",
			trades.map(current.% Risk).unique().map(
					lets(
						current_rp, current,
						[trades.filter(current.% Risk == current_rp)
						.map(current.Net PnL).sum(), current_rp]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last()+"%","blue,b") + " )  " 
					+ style("$"+current.first(),"green")
			),
		S == "Years",
			trades.map(current.#Year).unique().map(
					lets(
						current_y, current,
						[trades.filter(current.#Year == current_y)
						.map(current.Net PnL).sum(), current_y]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last(),"blue,b") + " )  " 
					+ style("$"+current.first(),"green")
			),
		S == "Months",
			trades.map(current.#Month).unique().map(
					lets(
						current_m, current,
						[trades.filter(current.#Month == current_m)
						.map(current.Net PnL).sum(), current_m]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(current.last(),"blue,b") + " )  " 
					+ style("$"+current.first(),"green")
			),
		S == "Hours",
			trades.map(current.#Hour).unique().map(
					lets(
						current_h, current,
						[trades.filter(current.#Hour == current_h)
						.map(current.Net PnL).sum(), current_h.toNumber()]
					)
				).sort(current.first()).reverse().slice(0, 5).map(
					style(index+1+": ", i_color) + "( " +style(
						ifs(current.last() == 0, "12 AM", 
							current.last() == 12, "12 PM",
							current.last() < 12, format(current.last()) + " AM",
							format(current.last() - 12) + " PM")
						,"blue,b") + " )  " 
					+ style("$"+current.first(),"green")
			)
	),
	l.join("\n" + style(repeat("-",35),"red,s") + "\n")
)
```

### Lesson Learned

#### S

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
style(Created time.format() + " >>> " + Trade,"red")
```

### Market Conditions

#### %Win Rate

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status != "Open",
			current.Actual RR achieved: W(+1), L(-1), BE(0) != 0,
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	).flat(),
	won, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0).length(),
	round((won/filtered_trades.length())*1000)/1000
)
```

#### Average R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).mean(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Average S/L (Pips)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_won, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) > 0
	).map(current.S/L Pips).mean(),
	average_won, average_won.empty() ? 0 : round(average_won),
	
	average_loss, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) < 0
	).map(current.S/L Pips).mean(),
	average_loss, average_loss.empty() ? 0 : round(average_loss),
	
	average_be, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) == 0
	).map(current.S/L Pips).mean(),
	average_be, average_be.empty() ? 0 : round(average_be),
	
	n_won, average_won.format().length(),
	n_loss, average_loss.format().length(),
	n_be, average_be.format().length(),
	
	style(
	style(style(" Win ( " + format(average_won) + " )", "green") + 
	ifs(
		n_won == 0, "       ",
		n_won == 1, "      ",
		n_won == 2, "    ",
		n_won == 3, "   ",
		n_won == 4, "  ",
		""
	) +
	style(" Loss ( " + format(average_loss) + " )", "red") + 
	ifs(
		n_loss == 0, "       ",
		n_loss == 1, "      ",
		n_loss == 2, "    ",
		n_loss == 3, "   ",
		n_loss == 4, "  ",
		""
	) +
	style(" Be ( " + format(average_be) + " )", "grey")) + " "
	,"b")
)
```

#### Average Trade Duration

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(Trades == 0, "", 
  let(
    filtered_trades, Live Trades.filter(
			ifs(not(Model.empty()), current.Model == Model, true) and 
			ifs(not(Symbol.empty()), current.Symbol == Symbol, true) and 
			current.Status != "Open" and 
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		),
    
    win_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0),
    loss_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) < 0),
    be_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) == 0),
    
    avg_win_mins, if(win_t.length() > 0, round(win_t.map(current.#Duration in Minutes).mean()), 0),
    avg_loss_mins, if(loss_t.length() > 0, round(loss_t.map(current.#Duration in Minutes).mean()), 0),
    avg_be_mins, if(be_t.length() > 0, round(be_t.map(current.#Duration in Minutes).mean()), 0),

    win_d, floor(avg_win_mins / 1440),
    win_h, floor((avg_win_mins % 1440) / 60),
    win_m, avg_win_mins % 60,

    loss_d, floor(avg_loss_mins / 1440),
    loss_h, floor((avg_loss_mins % 1440) / 60),
    loss_m, avg_loss_mins % 60,

    be_d, floor(avg_be_mins / 1440),
    be_h, floor((avg_be_mins % 1440) / 60),
    be_m, avg_be_mins % 60,

    win_display, if(avg_win_mins == 0, "0m", join([if(win_d > 0, format(win_d) + "d", ""), if(win_h > 0, format(win_h) + "h", ""), if(win_m > 0, format(win_m) + "m", "")], " ")),
    loss_display, if(avg_loss_mins == 0, "0m", join([if(loss_d > 0, format(loss_d) + "d", ""), if(loss_h > 0, format(loss_h) + "h", ""), if(loss_m > 0, format(loss_m) + "m", "")], " ")),
    be_display, if(avg_be_mins == 0, "0m", join([if(be_d > 0, format(be_d) + "d", ""), if(be_h > 0, format(be_h) + "h", ""), if(be_m > 0, format(be_m) + "m", "")], " ")),

    style(
      style("Win: " + win_display, "green") + "  |  " +
      style("Loss: " + loss_display, "red") + "  |  " +
      style("B/E: " + be_display, "gray"),
    "b")
  )
)
```

#### Captured R/R %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	achieved, filtered_trades.map(current.Actual RR achieved: W(+1), L(-1), BE(0)).sum(),
	reached, filtered_trades.map(current.Max RR reached).sum(),
	round((achieved/reached) *100) /100
)
```

#### Loss

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	loss, filtered_trades.filter(current.Net PnL <0).map(current.Net PnL)
	.sum(),
	loss < 0 ? style(loss.formatNumber("usd") , "red,b") : 
		style(loss.formatNumber("usd") , "green,b")
	
)
```

#### Most R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	most_rr, filtered_trades.map(current.Max RR reached).unique().map(
		lets(
			current_rr, current,
			count_rr, filtered_trades.map(current.Max RR reached).filter(current== current_rr).length(),
			[count_rr, current_rr]
		)
	),
	most_rr, most_rr.sort().last().last(),
	n, most_rr.format().length(),
	style(" " + style(most_rr ? most_rr:0, "b") +
	 ifs(
		n == 0, "   ",
		n == 1, "  ",
		n == 2, " ",
		""
	) + "  " +
	"(%"+format((round((filtered_trades.filter(current.Max RR reached == most_rr).length() / 
	filtered_trades.length())*10)/10)*100)+")", "i") + " "
)
```

#### Net P/L

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	pnl, filtered_trades.map(current.Net PnL).sum(),
	pnl >= 0 ? style(pnl.formatNumber("usd"), "green,b") : 
		style(pnl.formatNumber("usd"), "red,b")
)
```

#### Outcomes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades >0 ? 
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	win, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
	loss, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) <0).length(),
	be, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) ==0).length(),
	style(win, "green_background,green,c") + " " +
	style(loss, "red_background,red,c") + " " +
	style(be, "yellow_background,yellow,c")
) : ""
```

#### Profit

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	profit, filtered_trades.filter(current.Net PnL >0).map(current.Net PnL)
	.sum().formatNumber("usd"),
	
	style(profit , "green,b")
)
```

#### Total R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).sum(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	filtered_trades.length()
)
```

#### Win / Loss / BE > Avg Streak

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	outcomes, filtered_trades.map(
		ifs(
			current.Actual RR achieved: W(+1), L(-1), BE(0) < 0, "L",
      current.Actual RR achieved: W(+1), L(-1), BE(0) > 0, "W",
      "B" 
    )
  ),
   
  win_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "L").split("L")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	loss_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	be_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("L", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),
	
	style(ifs(win_s.empty(),0,win_s), "green_background,green,c") + " " +
	style(ifs(loss_s.empty(),0,loss_s), "red_background,red,c") + " " +
	style(ifs(be_s.empty(),0,be_s), "yellow_background,yellow,c")
)
```

### Market Sessions

#### %Win Rate

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status != "Open",
			current.Actual RR achieved: W(+1), L(-1), BE(0) != 0,
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	).flat(),
	won, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0).length(),
	round((won/filtered_trades.length())*1000)/1000
)
```

#### Average R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).mean(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Average S/L (Pips)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_won, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) > 0
	).map(current.S/L Pips).mean(),
	average_won, average_won.empty() ? 0 : round(average_won),
	
	average_loss, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) < 0
	).map(current.S/L Pips).mean(),
	average_loss, average_loss.empty() ? 0 : round(average_loss),
	
	average_be, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) == 0
	).map(current.S/L Pips).mean(),
	average_be, average_be.empty() ? 0 : round(average_be),
	
	n_won, average_won.format().length(),
	n_loss, average_loss.format().length(),
	n_be, average_be.format().length(),
	
	style(
	style(style(" Win ( " + format(average_won) + " )", "green") + 
	ifs(
		n_won == 0, "       ",
		n_won == 1, "      ",
		n_won == 2, "    ",
		n_won == 3, "   ",
		n_won == 4, "  ",
		""
	) +
	style(" Loss ( " + format(average_loss) + " )", "red") + 
	ifs(
		n_loss == 0, "       ",
		n_loss == 1, "      ",
		n_loss == 2, "    ",
		n_loss == 3, "   ",
		n_loss == 4, "  ",
		""
	) +
	style(" Be ( " + format(average_be) + " )", "grey")) + " "
	,"b")
)
```

#### Average Trade Duration

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(Trades == 0, "", 
  let(
    filtered_trades, Live Trades.filter(
			ifs(not(Model.empty()), current.Model == Model, true) and 
			ifs(not(Symbol.empty()), current.Symbol == Symbol, true) and 
			current.Status != "Open" and 
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		),
    
    win_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0),
    loss_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) < 0),
    be_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) == 0),
    
    avg_win_mins, if(win_t.length() > 0, round(win_t.map(current.#Duration in Minutes).mean()), 0),
    avg_loss_mins, if(loss_t.length() > 0, round(loss_t.map(current.#Duration in Minutes).mean()), 0),
    avg_be_mins, if(be_t.length() > 0, round(be_t.map(current.#Duration in Minutes).mean()), 0),

    win_d, floor(avg_win_mins / 1440),
    win_h, floor((avg_win_mins % 1440) / 60),
    win_m, avg_win_mins % 60,

    loss_d, floor(avg_loss_mins / 1440),
    loss_h, floor((avg_loss_mins % 1440) / 60),
    loss_m, avg_loss_mins % 60,

    be_d, floor(avg_be_mins / 1440),
    be_h, floor((avg_be_mins % 1440) / 60),
    be_m, avg_be_mins % 60,

    win_display, if(avg_win_mins == 0, "0m", join([if(win_d > 0, format(win_d) + "d", ""), if(win_h > 0, format(win_h) + "h", ""), if(win_m > 0, format(win_m) + "m", "")], " ")),
    loss_display, if(avg_loss_mins == 0, "0m", join([if(loss_d > 0, format(loss_d) + "d", ""), if(loss_h > 0, format(loss_h) + "h", ""), if(loss_m > 0, format(loss_m) + "m", "")], " ")),
    be_display, if(avg_be_mins == 0, "0m", join([if(be_d > 0, format(be_d) + "d", ""), if(be_h > 0, format(be_h) + "h", ""), if(be_m > 0, format(be_m) + "m", "")], " ")),

    style(
      style("Win: " + win_display, "green") + "  |  " +
      style("Loss: " + loss_display, "red") + "  |  " +
      style("B/E: " + be_display, "gray"),
    "b")
  )
)
```

#### Captured R/R %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	achieved, filtered_trades.map(current.Actual RR achieved: W(+1), L(-1), BE(0)).sum(),
	reached, filtered_trades.map(current.Max RR reached).sum(),
	round((achieved/reached) *100) /100
)
```

#### Loss

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	loss, filtered_trades.filter(current.Net PnL <0).map(current.Net PnL)
	.sum(),
	loss < 0 ? style(loss.formatNumber("usd") , "red,b") : 
		style(loss.formatNumber("usd") , "green,b")
	
)
```

#### Most R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	most_rr, filtered_trades.map(current.Max RR reached).unique().map(
		lets(
			current_rr, current,
			count_rr, filtered_trades.map(current.Max RR reached).filter(current== current_rr).length(),
			[count_rr, current_rr]
		)
	),
	most_rr, most_rr.sort().last().last(),
	n, most_rr.format().length(),
	style(" " + style(most_rr ? most_rr:0, "b") +
	 ifs(
		n == 0, "   ",
		n == 1, "  ",
		n == 2, " ",
		""
	) + "  " +
	"(%"+format((round((filtered_trades.filter(current.Max RR reached == most_rr).length() / 
	filtered_trades.length())*10)/10)*100)+")", "i") + " "
)
```

#### Net P/L

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	pnl, filtered_trades.map(current.Net PnL).sum(),
	pnl >= 0 ? style(pnl.formatNumber("usd"), "green,b") : 
		style(pnl.formatNumber("usd"), "red,b")
)
```

#### Outcomes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades >0 ? 
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	win, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
	loss, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) <0).length(),
	be, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) ==0).length(),
	style(win, "green_background,green,c") + " " +
	style(loss, "red_background,red,c") + " " +
	style(be, "yellow_background,yellow,c")
) : ""
```

#### Profit

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	profit, filtered_trades.filter(current.Net PnL >0).map(current.Net PnL)
	.sum().formatNumber("usd"),
	
	style(profit , "green,b")
)
```

#### Total R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).sum(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	filtered_trades.length()
)
```

#### Win / Loss / BE > Avg Streak

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	outcomes, filtered_trades.map(
		ifs(
			current.Actual RR achieved: W(+1), L(-1), BE(0) < 0, "L",
      current.Actual RR achieved: W(+1), L(-1), BE(0) > 0, "W",
      "B" 
    )
  ),
   
  win_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "L").split("L")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	loss_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	be_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("L", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),
	
	style(ifs(win_s.empty(),0,win_s), "green_background,green,c") + " " +
	style(ifs(loss_s.empty(),0,loss_s), "red_background,red,c") + " " +
	style(ifs(be_s.empty(),0,be_s), "yellow_background,yellow,c")
)
```

### Markets

#### Outcomes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades > 0 ? 
lets(
	trades, Symbols.map(current.Live Trades.filter(
		current.Status != "Open" and 
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			) and 
		ifs(not(Model.empty()), current.Model == Model, true))).flat(),
	win, trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
	loss, trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) <0).length(),
	be, trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) ==0).length(),
	style(win, "green_background,green,c") + " " +
	style(loss, "red_background,red,c") + " " +
	style(be, "yellow_background,yellow,c")
) : ""
```

#### Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Symbols.map(
		current.Live Trades.filter(
			current.Status != "Open" and 
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			) )).flat(),
	
	filtered_trades, not(Model.empty()) ? filtered_trades.filter(
		current.Model == Model) : 
	filtered_trades,
	
	filtered_trades.length()
)
```

#### WR%

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Symbols.map(
		current.Live Trades.filter(
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			) and 
			current.Status != "Open" and 
			current.Actual RR achieved: W(+1), L(-1), BE(0) != 0)).flat(),
	
	filtered_trades, not(Model.empty()) ? filtered_trades.filter(
		current.Model == Model) : 
	filtered_trades,
	
	won, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0).length(),
	round(won / filtered_trades.length() * 100) / 100
)
```

### Models

#### %Risk

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Show Metrics ? /* show metrics */
lets(
	is_custom_date, not(Filter by Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Filter by Date.dateEnd(),
		Filter by Date.dateStart(), "days") == 0 : 
		false,
	is_symbol, not(Symbol.empty()),
	
	filtered_trades, is_symbol ? Live Trades.filter(
		current.Symbol == Symbol and 
		current.Status != "Open") : 
		Live Trades.filter(
		current.Status != "Open"),
	
	filtered_trades,
	filtered_trades.filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Filter by Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Filter by Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Filter by Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	filtered_trades, filtered_trades.filter(
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
	),
	
	averag_risk, round((filtered_trades.map(current.% Risk).sum() / 
		filtered_trades.length())*100)/100,
	median_risk, round((filtered_trades.map(current.% Risk).median())*100)/100,
	
	mode_risk, filtered_trades.map(current.% Risk).unique().map(
		lets(
			current_risk, current,
			count_risk, filtered_trades.map(current.% Risk).filter(current== current_risk).length(),
			[count_risk, current_risk]
		)
	),
	most_risk, mode_risk.sort().last().last(),

	style("| ", "b", "red") + "Average Risk: " + 
		style("%" +format(averag_risk), "b", "blue") + "\n" +
		
	style("| ", "b", "red") + "Median Risk: " + 
		style("%" +format(median_risk), "b", "blue") + "\n" 	+
	
	style("| ", "b", "red") + "Most Risk: " + 
		style("%" +format(most_risk), "b", "blue")
)
:""
```

#### %Win Rate (without BE)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	is_custom_date, not(Filter by Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Filter by Date.dateEnd(),
		Filter by Date.dateStart(), "days") == 0 : 
		false,
	is_symbol, not(Symbol.empty()),
	
	filtered_trades,
	if(
		is_symbol,
		Live Trades.filter(
		current.Symbol == Symbol and 
		current.Status != "Open" and 
		current.Actual RR achieved: W(+1), L(-1), BE(0) != 0),
		Live Trades.filter(
		current.Status != "Open" and 
		current.Actual RR achieved: W(+1), L(-1), BE(0) != 0)
	),

	filtered_trades,
	filtered_trades.filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Filter by Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Filter by Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Filter by Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	filtered_trades, filtered_trades.filter(
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		) and current.Status != "Open"
	),
	round(filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0)>0).length() / 
			filtered_trades.length() * 1000) / 1000
)
```

#### (H) Trades !BE

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
if(
	Model and Symbol,
	Live Trades.map(current).filter(current.Symbol == Symbol and current.Status!="Open" and current.Net PnL != 0).length(),
	Live Trades.map(current).filter(current.Status != "Open" and current.Net PnL != 0).length()
)
```

#### (H)-Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
if(
	Model and Symbol,
	Live Trades.map(current).filter(current.Symbol == Symbol and current.Status!="Open").length(),
	Live Trades.map(current).filter(current.Status != "Open").length()
)
```

#### Average Max Reached R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Show Metrics ? /* show metrics */
lets(
	is_custom_date, not(Filter by Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Filter by Date.dateEnd(),
		Filter by Date.dateStart(), "days") == 0 : 
		false,
	is_symbol, not(Symbol.empty()),
	
	filtered_trades, is_symbol ? Live Trades.filter(
		current.Symbol == Symbol and 
		current.Status != "Open") : 
		Live Trades.filter(
		current.Status != "Open"),
	
	filtered_trades,
	filtered_trades.filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Filter by Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Filter by Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Filter by Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	filtered_trades, filtered_trades.filter(
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
	),
	
	won, 
	round(filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0)>0).map(current.Max RR reached).mean() * 10) / 10,
	loss, 
	round(filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0)<0).map(current.Max RR reached).mean() * 10) / 10,
	be, 
	round(filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0)==0).map(current.Max RR reached).mean() * 10) / 10,
	all,
	round(filtered_trades.map(current.Max RR reached).mean() * 10) / 10,
	
	
	mode_rr, filtered_trades.map(current.Max RR reached).unique().map(
		lets(
			current_rr, current,
			count_rr, filtered_trades.map(current.Max RR reached).filter(current== current_rr).length(),
			[count_rr, current_rr]
		)
	),
	most_rr, mode_rr.sort().last().last(),
	

	
	

	style("| ", "b", "red") + "All: " + style(all ? all:0, "b", "blue") + "  " + 
	style("| ", "b", "red") + "Won: " + style(won ? won:0, "b", "blue") + 
	"\n" +
	style("| ", "b", "red") + "Loss: " + style(loss ? loss:0, "b", "blue") + "   " +
	style("| ", "b", "red") + "BE: " + style(be ? be:0, "b", "blue") + "\n" + 
	style("| ", "b", "red") + "Most R/R: " + style(most_rr ? most_rr:0, "b", "blue") + " " +
	"(%"+format((round((filtered_trades.filter(current.Max RR reached == most_rr).length() / 
	filtered_trades.length())*10)/10)*100)+")"
)
:""
```

#### Average SL (Pips)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Show Metrics ? /* show metrics */
lets(
	is_custom_date, not(Filter by Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Filter by Date.dateEnd(),
		Filter by Date.dateStart(), "days") == 0 : 
		false,
	is_symbol, not(Symbol.empty()),
	
	filtered_trades, is_symbol ? Live Trades.filter(
		current.Symbol == Symbol and 
		current.Status != "Open") : 
		Live Trades.filter(
		current.Status != "Open"),
	
	filtered_trades,
	filtered_trades.filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Filter by Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Filter by Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Filter by Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	filtered_trades, filtered_trades.filter(
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
	),
	
	won, 
	round(filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0)>0).map(current.S/L Pips).mean() * 1)/1,
	loss, 
	round(filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0)<0).map(current.S/L Pips).mean() * 1)/1,
	be, 
	round(filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0)==0).map(current.S/L Pips).mean() * 1)/1,
	

		style("| ", "b", "red") + "Avg. Won: " + style(won ? won:0, "b", "blue") + "\n" +
		style("| ", "b", "red") + "Avg. Loss: " + style(loss ? loss:0, "b", "blue") + "\n" +
		style("| ", "b", "red") + "Avg. BE: " + style(be ? be:0, "b", "blue")
	
)
:""
```

#### Average Trades Duration

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Show Metrics ? /* show metrics */
lets(
  is_custom_date, not(Filter by Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Filter by Date.dateEnd(),
		Filter by Date.dateStart(), "days") == 0 : 
		false,
	is_symbol, not(Symbol.empty()),
	
	filtered_trades, is_symbol ? Live Trades.filter(
		current.Symbol == Symbol and 
		current.Status != "Open") : 
		Live Trades.filter(
		current.Status != "Open"),
	
	filtered_trades,
	filtered_trades.filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Filter by Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Filter by Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Filter by Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	filtered_trades, filtered_trades.filter(
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
	),

  avg_duration_all_minutes, if(
    filtered_trades.length() > 0,
    filtered_trades.map(current.#Duration in Minutes).mean(),
    0
  ),
  winning_trades, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0),
  avg_duration_winning_minutes, if(
    winning_trades.length() > 0,
    winning_trades.map(current.#Duration in Minutes).mean(),
    0
  ),
  losing_trades, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) < 0),
  avg_duration_losing_minutes, if(
    losing_trades.length() > 0,
    losing_trades.map(current.#Duration in Minutes).mean(),
    0
  ),

  formatted_avg_duration_all, if(
    avg_duration_all_minutes < 60,
    format(round(avg_duration_all_minutes * 100) / 100) + " minutes",
    if(
      avg_duration_all_minutes < 1440,
      format(floor(avg_duration_all_minutes / 60)) + " hours " + format(round(avg_duration_all_minutes % 60)) + " minutes",
      format(floor(avg_duration_all_minutes / 1440)) + " days " + format(floor(mod(avg_duration_all_minutes,1440) / 60)) + " hours " + format(round(avg_duration_all_minutes % 60)) + " minutes"
    )
  ),
  formatted_avg_duration_winning, if(
    avg_duration_winning_minutes < 60,
    format(round(avg_duration_winning_minutes * 100) / 100) + " minutes",
    if(
      avg_duration_winning_minutes < 1440,
      format(floor(avg_duration_winning_minutes / 60)) + " hours " + format(round(avg_duration_winning_minutes % 60)) + " minutes",
      format(floor(avg_duration_winning_minutes / 1440)) + " days " + format(floor(mod(avg_duration_winning_minutes, 1440) / 60)) + " hours " + format(round(avg_duration_winning_minutes % 60)) + " minutes"
    )
  ),
  formatted_avg_duration_losing, if(
    avg_duration_losing_minutes < 60,
    format(round(avg_duration_losing_minutes * 100) / 100) + " minutes",
    if(
      avg_duration_losing_minutes < 1440,
      format(floor(avg_duration_losing_minutes / 60)) + " hours " + format(round(avg_duration_losing_minutes % 60)) + " minutes",
      format(floor(avg_duration_losing_minutes / 1440)) + " days " + format(floor(mod(avg_duration_losing_minutes, 1440) / 60)) + " hours " + format(round(avg_duration_losing_minutes % 60)) + " minutes"
    )
  ),

  /*  Output  */
  style("| ", "b", "red") + "All: " + style(formatted_avg_duration_all, "i", "blue") + "\n" +
  style("| ", "b", "red") + "Winning: " + style(formatted_avg_duration_winning, "i", "blue") + "\n" +
  style("| ", "b", "red") + "Lossing: " + style(formatted_avg_duration_losing, "i", "blue")
)
:""
```

#### Lossing Streaks

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(Show Metrics, lets(
    is_custom_date, not(Filter by Date.empty()),
    is_s_day, if(is_custom_date, dateBetween(Filter by Date.dateEnd(), Filter by Date.dateStart(), "days") == 0, false),
    is_symbol, not(Symbol.empty()),

    filtered_trades, Live Trades
        .filter(current.Status != "Open")
        .filter(if(is_symbol, current.Symbol == Symbol, true))
        .filter(
            if(is_custom_date and not(is_s_day),
                current.Entry / Exit Date.dateStart() >= Filter by Date.dateStart() and current.Entry / Exit Date.dateEnd() <= Filter by Date.dateEnd(),
            if(is_custom_date and is_s_day,
                current.Entry / Exit Date.dateStart().formatDate("L") == Filter by Date.dateStart().formatDate("L"),
                true
            ))
        )
        .sort(current.Entry / Exit Date.dateStart()),
		
		filtered_trades, filtered_trades.filter(
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
	),

    outcomes, filtered_trades.map(
        ifs(
            current.Actual RR achieved: W(+1), L(-1), BE(0) < 0, "L",
            current.Actual RR achieved: W(+1), L(-1), BE(0) > 0, "W",
            "B" 
        )
    ),
   
    streaks, if(outcomes.empty(), [],
        outcomes.join("").replaceAll("B", "W").split("W")
        .filter(current.length() > 0)
        .map(current.length())
    ),

    max_streak, if(streaks.empty(), 0, streaks.max()),
    avg_streak, if(streaks.empty(), 0, streaks.mean()),
    
    most_frequent_streak_data, if(streaks.empty(), [0, 0], 
        streaks.unique().map(let(
            streak_len, current,
            [streaks.filter(current == streak_len).length(), streak_len]
        )).sort().last()
    ),

    prefix, style("| ", "b", "red"),
		
		prefix + 
		"Max L Streak: " + style(round(max_streak),"blue,b") + "\n" +
		prefix +
		"Avg L Streak: " + style(round(avg_streak),"blue,b") + "\n" +
		prefix +
		"Most L Streak: " + 
			style(
				ifs(streaks.empty(), "(0%)", 
					most_frequent_streak_data.last() + " " +
					"(" + round( (most_frequent_streak_data.first() / streaks.length())*100 ) + "%)"
				)
			,"blue,b")
		
), "")
```

#### Performance Summary

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Show Metrics ? /* show metrics */
lets(
  is_custom_date, not(Filter by Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Filter by Date.dateEnd(),
		Filter by Date.dateStart(), "days") == 0 : 
		false,
	is_symbol, not(Symbol.empty()),
	
	filtered_trades, 
	if(
		is_symbol,
		Live Trades.filter(
			current.Symbol == Symbol and 
			current.Status != "Open" and 
			current.Actual RR achieved: W(+1), L(-1), BE(0) != 0
		),
		Live Trades.filter(
		current.Status != "Open" and 
		current.Actual RR achieved: W(+1), L(-1), BE(0) != 0)
	),

	filtered_trades,
	filtered_trades.filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Filter by Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Filter by Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Filter by Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	filtered_trades, filtered_trades.filter(
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
	),
	
  winning_trades, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0).length(),
  losing_trades, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) < 0).length(),
  gross_profit, filtered_trades.filter(current.Net PnL > 0).map(current.Net PnL).sum(),
  gross_loss, filtered_trades.filter(current.Net PnL < 0).map(current.Net PnL).sum(),
  total_trades, winning_trades + losing_trades,
  win_rate, if(total_trades == 0, 0, winning_trades / total_trades),
  loss_rate, if(total_trades == 0, 0, losing_trades / total_trades),
  avg_win, if(winning_trades == 0, 0, gross_profit / winning_trades),
  avg_loss, if(losing_trades == 0, 0, if(gross_loss == 0, 0, gross_loss / losing_trades)),
  profit_factor, if(gross_loss == 0, if(gross_profit > 0, "Infinity", if(gross_profit == 0, "0", "Undefined")), gross_profit / abs(gross_loss)),
  avg_return_per_trade, if(total_trades == 0, 0, (gross_profit + gross_loss) / total_trades),
  pnl_values, filtered_trades.map(current.Net PnL.replace(",", "").toNumber()),
  avg_pnl, pnl_values.mean(),
  squared_deviations, pnl_values.map((current - avg_pnl) ^ 2),
  variance, squared_deviations.sum() / pnl_values.length(),
  sd_pnl, sqrt(variance),
  se_pnl, if(pnl_values.length() > 0, sd_pnl / sqrt(pnl_values.length()), 0),
  /* Output */
  style("| ", "b", "red") + "Profit Factor: " + if(profit_factor == "Infinity" or profit_factor == "Undefined" or profit_factor == "0", style(profit_factor, "b", if(profit_factor == "Infinity", "green", if(profit_factor == "Undefined", "", "red"))), style(format(round(profit_factor * 100) / 100), "b", if(profit_factor >= 1, "green", "red"))) + "\n" +

  style("| ", "b", "red") + "Average Return per Trade: " + style(if(avg_return_per_trade >= 0, format("$" + round(avg_return_per_trade*100)/100), format("-$" + abs(round(avg_return_per_trade*100)/100))), "b", if(avg_return_per_trade >= 0, "green", "red"))+ "\n" +

  style("| ", "b", "red") + "Standard Error of Average PnL: " + style(format("$" + round(se_pnl * 100) / 100), "b", if(se_pnl == 0 or se_pnl > 0, "green", "red"))
)
:""
```

#### PnL

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Show Metrics ? /* show metrics */
lets(
	is_custom_date, not(Filter by Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Filter by Date.dateEnd(),
		Filter by Date.dateStart(), "days") == 0 : 
		false,
	is_symbol, not(Symbol.empty()),
	
	filtered_trades, is_symbol ? Live Trades.filter(
		current.Symbol == Symbol and 
		current.Status != "Open") : 
		Live Trades.filter(
		current.Status != "Open"),
	
	filtered_trades,
	filtered_trades.filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Filter by Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Filter by Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Filter by Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	filtered_trades, filtered_trades.filter(
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
	),
	

	gross_profit, filtered_trades.filter(current.Net PnL > 0).map(current.Net PnL).sum(),
	gross_loss, filtered_trades.filter(current.Net PnL < 0).map(current.Net PnL).sum(),
		total_pnl , gross_profit + gross_loss,
	
	style("| ", "b", "red") + "Net P/L: " + 
	style(format(total_pnl>= 0 ? "$"+total_pnl:"-$" + abs(total_pnl)), 
		total_pnl>= 0 ? "green":"red") + "\n" +
	
	style("| ", "b", "red") + "Gross Profit: " + 
	if(
		gross_profit >= 0,
		style("$" + format(gross_profit), "green"), 
		style("$0", "blue")
	) + "\n" +
	
	style("| ", "b", "red") + "Gross Loss: " + 
	if(
		gross_loss < 0,
		style("-$" + format(abs(gross_loss)), "red"), 
		style("$0", "blue")
	)
	
)
:""
```

#### RR Summary

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Show Metrics ? /* show metrics */
lets(
	is_custom_date, not(Filter by Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Filter by Date.dateEnd(),
		Filter by Date.dateStart(), "days") == 0 : 
		false,
	is_symbol, not(Symbol.empty()),
	
	filtered_trades, is_symbol ? Live Trades.filter(
		current.Symbol == Symbol and 
		current.Status != "Open") : 
		Live Trades.filter(
		current.Status != "Open"),
	
	filtered_trades,
	filtered_trades.filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Filter by Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Filter by Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Filter by Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	filtered_trades, filtered_trades.filter(
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
	),
	
	achieved, filtered_trades.map(current.Actual RR achieved: W(+1), L(-1), BE(0)).sum(),
	reached, filtered_trades.map(current.Max RR reached).sum(),
	Captured, (round((achieved / reached) *10) /10) *100,
	
	style("| ", "b", "red") + "Actual Achieved: " + style(achieved, "b", "blue") + "\n" +
	style("| ", "b", "red") + "Max Reached: " + style(reached, "b", "blue") + "\n" +
	style("| ", "b", "red") + "Captured R/R %: " + style(Captured+"%", "b", "blue") 
)
:""
```

#### Sharpe & Sortino Ratios

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Show Metrics ? /* show metrics */
lets(
  is_custom_date, not(Filter by Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Filter by Date.dateEnd(),
		Filter by Date.dateStart(), "days") == 0 : 
		false,
	is_symbol, not(Symbol.empty()),
	
	filtered_trades, 
	if(
		is_symbol,
		Live Trades.filter(
			current.Symbol == Symbol and 
			current.Status != "Open" and 
			current.Actual RR achieved: W(+1), L(-1), BE(0) != 0
		),
		Live Trades.filter(
		current.Status != "Open" and 
		current.Actual RR achieved: W(+1), L(-1), BE(0) != 0)
	),

	filtered_trades,
	filtered_trades.filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Filter by Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Filter by Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Filter by Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	filtered_trades, filtered_trades.filter(
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
	),

  winning_trades, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0).length(),
  losing_trades, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) < 0).length(),
  gross_profit, filtered_trades.filter(current.Net PnL > 0).map(current.Net PnL).sum(),
  gross_loss, filtered_trades.filter(current.Net PnL < 0).map(current.Net PnL).sum(),
  total_trades, winning_trades + losing_trades,

  total_risk, filtered_trades.map(current.% Risk).sum(),
  weighted_returns, filtered_trades.map(current.Net PnL * (current.% Risk / total_risk)),
  average_return, if(total_trades > 0, weighted_returns.sum(), 0),

  squared_deviations, if(total_trades > 1, filtered_trades.map((current.Net PnL - average_return) ^ 2 * (current.% Risk / total_risk)).sum(), []),
  variance, if(total_trades > 1, squared_deviations.sum() / (total_trades - 1), 0),
  stdev_returns, variance ^ 0.5,

  sharpe_ratio, if(stdev_returns == 0, "Undefined", average_return / stdev_returns),

  negative_returns, filtered_trades.filter(current.Net PnL < 0).map(current.Net PnL),
  num_negative_returns, negative_returns.length(),
  average_negative_return, if(num_negative_returns > 0, negative_returns.sum() / num_negative_returns, 0),
  squared_deviations_downside, if(num_negative_returns > 1, negative_returns.map((current - average_negative_return) ^ 2).sum(), 0),
  variance_downside, if(num_negative_returns > 1, squared_deviations_downside / (num_negative_returns - 1), 0),
  downside_deviation, if(num_negative_returns > 1, variance_downside ^ 0.5, 0),

  sortino_ratio, if(downside_deviation == 0, "Undefined", average_return / downside_deviation),

  /* Output */
  style("| ", "b", "red") + "Sharpe Ratio: " + if(sharpe_ratio == "Undefined", style(sharpe_ratio, "b", "red"), style(format(round(sharpe_ratio * 100) / 100), "b", if(sharpe_ratio > 0, "green", "red"))) + "\n" +
  style("| ", "b", "red") + "Sortino Ratio: " + if(sortino_ratio == "Undefined", style(sortino_ratio, "b", "red"), style(format(round(sortino_ratio * 100) / 100), "b", if(sortino_ratio > 0, "green", "red")))
)
:""
```

#### Statistical Edge

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Show Metrics ? /* show metrics */
lets(
	
	is_custom_date, not(Filter by Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Filter by Date.dateEnd(),
		Filter by Date.dateStart(), "days") == 0 : 
		false,
	is_symbol, not(Symbol.empty()),
	
	filtered_trades, 
	if(
		is_symbol,
		Live Trades.filter(
			current.Symbol == Symbol and 
			current.Status != "Open" and 
			current.Actual RR achieved: W(+1), L(-1), BE(0) != 0
		),
		Live Trades.filter(
		current.Status != "Open" and 
		current.Actual RR achieved: W(+1), L(-1), BE(0) != 0)
	),

	filtered_trades,
	filtered_trades.filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Filter by Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Filter by Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Filter by Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	filtered_trades, filtered_trades.filter(
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
	),

total_trades, filtered_trades.length(),

  win_rate_percentage, %Win Rate (without BE) * 100,

  avg_r_r, if(total_trades == 0, 0, filtered_trades.map(current.Actual RR achieved: W(+1), L(-1), BE(0) / current.% Risk).mean()),

  bewr_percentage, if(avg_r_r == 0, 0, 1 / (1 + avg_r_r) * 100),

  statistical_edge, if(bewr_percentage == 0, 0, (win_rate_percentage - bewr_percentage) / bewr_percentage),



  style("| ", "b", "red") + "Statistical Edge (SE): " +
  if(statistical_edge == 0, style("0", "b", "blue"),
    style(
      format(round(statistical_edge * 100) / 100),
      "b",
      if(statistical_edge > 0.3, "green", if(statistical_edge < 0.3, "red", ""))
    )
  ) + "\n" +
  style("| ", "b", "red") + "Win Rate: " +
    style(
      format(round(win_rate_percentage * 100) / 100) + "%",
      "b",
      "blue"
    )
   + "\n" +
   style("| ", "b", "red") + "BEWR: " +
    style(
      format(round(bewr_percentage * 100) / 100) + "%",
      "b",
      "blue"
    )
)
:""
```

#### Trade Outcomes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Show Metrics ? /* show metrics */
lets(
	is_custom_date, not(Filter by Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Filter by Date.dateEnd(),
		Filter by Date.dateStart(), "days") == 0 : 
		false,
	is_symbol, not(Symbol.empty()),
	
	filtered_trades, is_symbol ? Live Trades.filter(
		current.Symbol == Symbol and 
		current.Status != "Open") : 
		Live Trades.filter(
		current.Status != "Open"),
	
	filtered_trades,
	filtered_trades.filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Filter by Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Filter by Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Filter by Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	filtered_trades, filtered_trades.filter(
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
	),
	
	win, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0).length(),
	loss, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) < 0).length(),
	be, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) == 0).length(),
	
	/* outputs */
	style("| ", "b", "red") + "Won: " + style(win, "b" , "blue") + "\n" +
	style("| ", "b", "red") + "Loss: " + style(loss, "b" , "blue") + "\n" +
	style("| ", "b", "red") + "BE: " + style(be, "b" , "blue")
	
	
)
:""
```

#### Trades (%WR)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Show Metrics ? /* show metrics */
lets(
	is_custom_date, not(Filter by Date.empty()),
	is_s_day, is_custom_date ? 
		dateBetween(Filter by Date.dateEnd(),
		Filter by Date.dateStart(), "days") == 0 : 
		false,
	is_symbol, not(Symbol.empty()),
	
	filtered_trades, is_symbol ? Live Trades.filter(
		current.Symbol == Symbol and 
		current.Status != "Open") : 
		Live Trades.filter(
		current.Status != "Open"),
	
	filtered_trades,
	filtered_trades.filter(
		if(
			is_custom_date and not(is_s_day),
			and(current.Entry / Exit Date.dateStart() >= Filter by Date.dateStart(),
			current.Entry / Exit Date.dateEnd() <= Filter by Date.dateEnd()),
			if(
				is_custom_date and is_s_day,
				current.Entry / Exit Date.formatDate("YYYY-MM-DD") == 
				Filter by Date.formatDate("YYYY-MM-DD"),
				true
			)
		) 
	),
	filtered_trades, filtered_trades.filter(
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
	),
	
	total_trades, filtered_trades.length(),
	
	long_trades, filtered_trades.filter(current.Position == "Buy"),
	long_winrate, round((long_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0)>0 and current.Actual RR achieved: W(+1), L(-1), BE(0) != 0).length() / long_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) != 0).length()) * 10) / 10,
	
	short_trades, filtered_trades.filter(current.Position == "Sell"),
	short_winrate, round((short_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0)>0 and current.Actual RR achieved: W(+1), L(-1), BE(0) != 0).length() / short_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) != 0).length()) * 10) / 10,
	
	style("| ", "b", "red") + "Total Trades: " + style(total_trades, "b" , "blue") + "\n" +
	
	style("| ", "b", "red") + "Long Trades: " + style(long_trades.length(), "b", "blue") + 
	style(" (%" + (long_winrate*100) + ")", "i" ) + "\n" +
	
	style("| ", "b", "red") + "Short Trades: " + style(short_trades.length(), "b", "blue") +
	style(" (%" + (short_winrate*100) + ")", "i" )
)
:""
```

#### Winning Streaks

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(Show Metrics, lets(
    is_custom_date, not(Filter by Date.empty()),
    is_s_day, if(is_custom_date, dateBetween(Filter by Date.dateEnd(), Filter by Date.dateStart(), "days") == 0, false),
    is_symbol, not(Symbol.empty()),

    filtered_trades, Live Trades
        .filter(current.Status != "Open")
        .filter(if(is_symbol, current.Symbol == Symbol, true))
        .filter(
            if(is_custom_date and not(is_s_day),
                current.Entry / Exit Date.dateStart() >= Filter by Date.dateStart() and current.Entry / Exit Date.dateEnd() <= Filter by Date.dateEnd(),
            if(is_custom_date and is_s_day,
                current.Entry / Exit Date.dateStart().formatDate("L") == Filter by Date.dateStart().formatDate("L"),
                true
            ))
        )
        .sort(current.Entry / Exit Date.dateStart()),
		filtered_trades, filtered_trades.filter(
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
	),

    outcomes, filtered_trades.map(
        ifs(
            current.Actual RR achieved: W(+1), L(-1), BE(0) < 0, "L",
            current.Actual RR achieved: W(+1), L(-1), BE(0) > 0, "W",
            "B" 
        )
    ),
   
    streaks, if(outcomes.empty(), [],
        outcomes.join("").replaceAll("B", "L").split("L")
        .filter(current.length() > 0)
        .map(current.length())
    ),

    max_streak, if(streaks.empty(), 0, streaks.max()),
    avg_streak, if(streaks.empty(), 0, streaks.mean()),
    
    most_frequent_streak_data, if(streaks.empty(), [0, 0], 
        streaks.unique().map(let(
            streak_len, current,
            [streaks.filter(current == streak_len).length(), streak_len]
        )).sort().last()
    ),

    prefix, style("| ", "b", "red"),
		
		prefix + 
		"Max W Streak: " + style(round(max_streak),"blue,b") + "\n" +
		prefix +
		"Avg W Streak: " + style(round(avg_streak),"blue,b") + "\n" +
		prefix +
		"Most W Streak: " + 
			style(
				ifs(streaks.empty(), "(0%)", 
					most_frequent_streak_data.last() + " " +
					"(" + round( (most_frequent_streak_data.first() / streaks.length())*100 ) + "%)"
				)
			,"blue,b")
		
), "")
```

### Monthly Reports

#### Best Trade

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(
  Account, 
  lets(
    filtered_trades, 
    Account.map(
        current.Live Trades.filter(
            current.Entry / Exit Date.formatDate("YYYY-MM") == Report Month and 
						current.Status != "Open"
        )
    ).flat(),

    max, filtered_trades.filter(current.Net PnL >0).sort(current.Net PnL).last(),

		ifs(
			max,
			max + "  " + style("+$" + max.Net PnL, "green,c"),
			style(0, "blue,b")
		)
  ),
  "" 
)
```

#### In/Out

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Account.empty() ? "" :
lets(
  transactions, Account.map(current.Transactions.filter(
		formatDate(current.Created time, "YYYY-MM") ==  Report Month
	)).flat(),
  net, transactions.map(current.Amount).sum(),
  withdrawals, transactions.filter(current.Amount < 0).map(current.Amount).sum(),
  deposits, transactions.filter(current.Amount > 0).map(current.Amount).sum(),


	style("| ", "b", "red") + "Net Change: " + (net < 0 ? style("-$" + format(abs(net)), "red") : style("$" + format(abs(net)), "green")) + "\n" +
	
  style("| ", "b", "red") + "Withdrawals: " + style("$" + format(abs(withdrawals)), "blue") + "\n" +

  style("| ", "b", "red") + "Deposits: " + style("$" + format(abs(deposits)), "blue")
)
```

#### Models

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
  trades, Account.map(
    current.Live Trades.filter(
      current.Entry / Exit Date.formatDate("YYYY-MM") == Report Month and 
			current.Status != "Open"
    )
  ).flat(),
  
  models, trades.map( current.Model ).unique(),

  if(
    Account,
    models.map(
      style( (index + 1) + ": ", "blue" ) + 
      models.at(index) +  "  " + 
      if(
        models.at(index).map(
          current.Live Trades.filter(
            current.Entry / Exit Date.formatDate("YYYY-MM") == Report Month and 
            current.Account == Account and 
						current.Status != "Open"
          )
        ).flat().map(
          current.Net PnL
        ).sum() > 0,
        style( "(+$" + models.at(index).map(
            current.Live Trades.filter(
              current.Entry / Exit Date.formatDate("YYYY-MM") == Report Month and 
              current.Account == Account and 
							current.Status != "Open"
            )
          ).flat().map(
            current.Net PnL
          ).sum() + ")", "green"
        ),
        style( "(-$" + 
          abs(
            models.at(index).map(
              current.Live Trades.filter(
                current.Entry / Exit Date.formatDate("YYYY-MM") == Report Month and 
                current.Account == Account
              )
            ).flat().map(
              current.Net PnL
            ).sum()
          ) + ")", "red"
        )
      ) + 
      if( index != models.length() - 1, "\n", "" )
    ).join(""),
    ""
  )
)
```

#### Report Month

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
formatDate(Report Created Time, "YYYY-MM")


```

#### Total PnL

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Account.empty() ? "" :
lets(
	filtered_trades, Account.map(
		current.Live Trades.filter(
			current.Entry / Exit Date.formatDate("YYYY-MM") == Report Month and 
			current.Status != "Open")).flat(),
	
	total_pnl, filtered_trades.map(current.Net PnL).sum(),
	
	trans, Account.map(
		current.Transactions.filter(
			current.Created time <= Report Created Time.formatDate("YYYY-MM-01").parseDate()
			.dateAdd(1, "months").dateSubtract(1,"days")
		).map(current.Amount).sum()
	).sum(),
	
	prev_pnl, Account.map(
		current.Live Trades.filter(
			current.Entry / Exit Date <=
				Report Created Time.formatDate("YYYY-MM-01").parseDate()
			.dateAdd(1, "months").dateSubtract(1,"days") and 
			current.Status != "Open").map(current.Net PnL).sum()).sum(),
	
	gain, round(total_pnl / (prev_pnl+trans)*100) < 1 ? 
		(round(total_pnl / (prev_pnl+trans) *1000)/1000)*100 : 
		round(total_pnl / (prev_pnl+trans)*100),
			
	gross_profit, filtered_trades.filter(current.Net PnL > 0).map(current.Net PnL).sum(),
	gross_loss, filtered_trades.filter(current.Net PnL < 0).map(current.Net PnL).sum(),
	

	net_pnl, Account.map(
		current.Live Trades.filter(
			current.Status != "Open" and 
			current.Entry / Exit Date.formatDate("YYYY-MM") <= 
			Report Created Time.formatDate("YYYY-MM")).map(
				current.Net PnL)).flat().sum(),
	
	transactions, Account.map(
		current.Transactions.filter(
			current.Created time.formatDate("YYYY-MM") <= Report Month
			).map(current.Amount)).flat().sum(),
			
	current_balance, sum(net_pnl, transactions),
	
	


	style("| ", "b", "red") + "Current Balance: " + style(current_balance > 0 ? "$" + current_balance:"$" + 0, current_balance >= 0 ? "green":"red") + "\n" +
	
	style("| ", "b", "red") + "Net P/L: " + 
	if(
		total_pnl == 0,
		style("$0", "green"),
		total_pnl > 0 ? style("+$" + total_pnl + " (+%" + gain + " )", "green") :
		style("-$" + abs(total_pnl) + " ( -%" + abs(gain) + ")", "red")
	) + "\n" +
	
	style("| ", "b", "red") + "Gross Profit: " + style(gross_profit >= 0 ? "$" + gross_profit:"-$"+abs(gross_profit), gross_profit>=0 ? "green":"red") + "\n" +
	
	style("| ", "b", "red") + "Gross Loss: " + style(gross_loss >= 0 ? "$" + gross_loss:"-$"+abs(gross_loss), gross_loss>=0 ? "green":"red")
)
```

#### Total Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(
	Account,
	lets(
		filtered_trades, Account.map(current.Live Trades.filter(
			current.Entry / Exit Date.formatDate("YYYY-MM") == Report Month and 
			current.Status != "Open")).flat(),
			
		loss, filtered_trades.filter(current.Net PnL < 0),
		win, filtered_trades.filter(current.Net PnL > 0),
		be, filtered_trades.filter(current.Net PnL == 0),
		
		style("| ", "b", "red") + "Trades: " + style(filtered_trades.length(), "blue") + "\n" +
		style("| ", "b", "red") + "Win: " + style(win.length(), "blue") + "\n" +
		style("| ", "b", "red") + "loss: " + style(loss.length(), "blue") + "\n" +
		style("| ", "b", "red") + "BE: " + style(be.length(), "blue")
	),
	""
)
```

#### WR%

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
if(
	Account,
	lets(
		filtered_trades, Account.map(current.Live Trades.filter(
			current.Entry / Exit Date.formatDate("YYYY-MM") == Report Month and 
			current.Status != "Open" and 
			current.Actual RR achieved: W(+1), L(-1), BE(0) != 0
		)).flat(),
		
		won, filtered_trades.filter(
			current.Actual RR achieved: W(+1), L(-1), BE(0) > 0
		).length(),
		
		round(
			(won/filtered_trades.length()) * 100
		) / 100
	),
0
)
```

#### Worst Trade

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(
  Account, 
  lets(
    filtered_trades, 
    Account.map(
        current.Live Trades.filter(
            current.Entry / Exit Date.formatDate("YYYY-MM") == Report Month and 
						current.Status != "Open"
        )
    ).flat(),

    max, filtered_trades.filter(current.Net PnL <0).sort(current.Net PnL).first(), 

		ifs(
			max,
			max + "  " + style("-$" + abs(max.Net PnL), "red,c"),
			style(0, "blue,b")
		)
  ),
  "" 
)
```

### News Impact

#### %Win Rate

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			current.Actual RR achieved: W(+1), L(-1), BE(0)!=0,
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	won, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0)>0).length(),
	
	round((won/filtered_trades.length()) * 1000) / 1000
)
```

#### (H) Trades !BE

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
if(
	Model and Symbol,
	Live Trades.map(current).filter(current.Model == Model and current.Symbol == Symbol and current.Status != "Open" and current.Net PnL != 0).length(),
	if(
		Model,
		Live Trades.map(current).filter(current.Model == Model and current.Status != "Open" and current.Net PnL != 0).length(),
		if(
			Symbol,
			Live Trades.map(current).filter(current.Symbol == Symbol and current.Status != "Open" and current.Net PnL != 0).length(),
			Live Trades.map(current).filter(current.Status != "Open" and current.Net PnL != 0).length()
		)
	)
)
```

#### Average R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).mean(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Average SL (Pips)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_won, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) > 0
	).map(current.S/L Pips).mean(),
	average_won, average_won.empty() ? 0 : round(average_won),
	
	average_loss, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) < 0
	).map(current.S/L Pips).mean(),
	average_loss, average_loss.empty() ? 0 : round(average_loss),
	
	average_be, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) == 0
	).map(current.S/L Pips).mean(),
	average_be, average_be.empty() ? 0 : round(average_be),
	
	n_won, average_won.format().length(),
	n_loss, average_loss.format().length(),
	n_be, average_be.format().length(),
	
	style(
	style(style(" Win ( " + format(average_won) + " )", "green") + 
	ifs(
		n_won == 0, "       ",
		n_won == 1, "      ",
		n_won == 2, "    ",
		n_won == 3, "   ",
		n_won == 4, "  ",
		""
	) +
	style(" Loss ( " + format(average_loss) + " )", "red") + 
	ifs(
		n_loss == 0, "       ",
		n_loss == 1, "      ",
		n_loss == 2, "    ",
		n_loss == 3, "   ",
		n_loss == 4, "  ",
		""
	) +
	style(" Be ( " + format(average_be) + " )", "grey")) + " "
	,"b")
)
```

#### Average Trades Duration

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(Trades == 0, "", 
  let(
    filtered_trades, Live Trades.filter(
			ifs(not(Model.empty()), current.Model == Model, true) and 
			ifs(not(Symbol.empty()), current.Symbol == Symbol, true) and 
			current.Status != "Open" and 
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		),
    
    win_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0),
    loss_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) < 0),
    be_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) == 0),
    
    avg_win_mins, if(win_t.length() > 0, round(win_t.map(current.#Duration in Minutes).mean()), 0),
    avg_loss_mins, if(loss_t.length() > 0, round(loss_t.map(current.#Duration in Minutes).mean()), 0),
    avg_be_mins, if(be_t.length() > 0, round(be_t.map(current.#Duration in Minutes).mean()), 0),

    win_d, floor(avg_win_mins / 1440),
    win_h, floor((avg_win_mins % 1440) / 60),
    win_m, avg_win_mins % 60,

    loss_d, floor(avg_loss_mins / 1440),
    loss_h, floor((avg_loss_mins % 1440) / 60),
    loss_m, avg_loss_mins % 60,

    be_d, floor(avg_be_mins / 1440),
    be_h, floor((avg_be_mins % 1440) / 60),
    be_m, avg_be_mins % 60,

    win_display, if(avg_win_mins == 0, "0m", join([if(win_d > 0, format(win_d) + "d", ""), if(win_h > 0, format(win_h) + "h", ""), if(win_m > 0, format(win_m) + "m", "")], " ")),
    loss_display, if(avg_loss_mins == 0, "0m", join([if(loss_d > 0, format(loss_d) + "d", ""), if(loss_h > 0, format(loss_h) + "h", ""), if(loss_m > 0, format(loss_m) + "m", "")], " ")),
    be_display, if(avg_be_mins == 0, "0m", join([if(be_d > 0, format(be_d) + "d", ""), if(be_h > 0, format(be_h) + "h", ""), if(be_m > 0, format(be_m) + "m", "")], " ")),

    style(
      style("Win: " + win_display, "green") + "  |  " +
      style("Loss: " + loss_display, "red") + "  |  " +
      style("B/E: " + be_display, "gray"),
    "b")
  )
)
```

#### Captured R/R %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	achieved, filtered_trades.map(current.Actual RR achieved: W(+1), L(-1), BE(0)).sum(),
	reached, filtered_trades.map(current.Max RR reached).sum(),
	round((achieved/reached) *100) /100
)
```

#### Loss

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	loss, filtered_trades.filter(current.Net PnL <0).map(current.Net PnL)
	.sum(),
	loss < 0 ? style(loss.formatNumber("usd") , "red,b") : 
		style(loss.formatNumber("usd") , "green,b")
	
)
```

#### Most R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	most_rr, filtered_trades.map(current.Max RR reached).unique().map(
		lets(
			current_rr, current,
			count_rr, filtered_trades.map(current.Max RR reached).filter(current== current_rr).length(),
			[count_rr, current_rr]
		)
	),
	most_rr, most_rr.sort().last().last(),
	n, most_rr.format().length(),
	style(" " + style(most_rr ? most_rr:0, "b") +
	 ifs(
		n == 0, "   ",
		n == 1, "  ",
		n == 2, " ",
		""
	) + "  " +
	"(%"+format((round((filtered_trades.filter(current.Max RR reached == most_rr).length() / 
	filtered_trades.length())*10)/10)*100)+")", "i") + " "
)
```

#### Net P/L

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	pnl, filtered_trades.map(current.Net PnL).sum(),
	pnl >= 0 ? style(pnl.formatNumber("usd"), "green,b") : 
		style(pnl.formatNumber("usd"), "red,b")
)
```

#### Outcomes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades >0 ? 
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	win, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
	loss, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) <0).length(),
	be, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) ==0).length(),
	style(win, "green_background,green,c") + " " +
	style(loss, "red_background,red,c") + " " +
	style(be, "yellow_background,yellow,c")
) : ""
```

#### Profit

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	profit, filtered_trades.filter(current.Net PnL >0).map(current.Net PnL)
	.sum().formatNumber("usd"),
	
	style(profit , "green,b")
)
```

#### Total R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).sum(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	filtered_trades.length()
)
```

#### Win / Loss / BE > Avg Streak

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	outcomes, filtered_trades.map(
		ifs(
			current.Actual RR achieved: W(+1), L(-1), BE(0) < 0, "L",
      current.Actual RR achieved: W(+1), L(-1), BE(0) > 0, "W",
      "B" 
    )
  ),
   
  win_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "L").split("L")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	loss_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	be_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("L", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),
	
	style(ifs(win_s.empty(),0,win_s), "green_background,green,c") + " " +
	style(ifs(loss_s.empty(),0,loss_s), "red_background,red,c") + " " +
	style(ifs(be_s.empty(),0,be_s), "yellow_background,yellow,c")
)
```

### Note Type

####  

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	notes, Notes.length(),
	"Total: " + ifs(notes >0, style(notes, "blue,b"), style(notes, "grey"))
)
```

### Notebooks

#### Total

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	total, Notes.length(),
	"Notes: " + style(total, ifs(total >0, "blue,b", "gray"))
)
```

#### Total Notes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Notes.length()
```

#### Total Status

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	notes_status, Notes.map(current.Status).unique(),
	notes_status.map(
		let(
			current_status, current,
			current_status + " : " + style(
				Notes.filter(current.Status == current_status).length(), "blue,b")
		)
	).join("\n")
)
```

### Psychology Tracker

#### !Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
style("| ", "red,b") + "Trades: " + Trades Today
```

#### Mistakes (Trades)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Related Psychology Tracker.map(current.&Trades.filter(
	current.Entry / Exit Date.formatDate("MMMM D, Y") == Date.formatDate("MMMM D, Y")
)).flat().length() ? 
lets(
	mistakes, Related Psychology Tracker.map(current.&Trades.filter(
	current.Entry / Exit Date.formatDate("MMMM D, Y") == Date.formatDate("MMMM D, Y") and 
	current.Mistakes
).map(current.Mistakes).flat()).flat(),
	mistakes.flat().unique().map(
		lets(
			current_m, current,
			count, mistakes.filter(current == current_m).length(),
			[count, current_m]
		)
	).sort(false).map(current.last() + " " + style(current.first(), "blue,b")).join("\n")
) : "No Trades Today"
```

#### Models

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Related Psychology Tracker.map(current.&Trades.filter(
	current.Entry / Exit Date.formatDate("MMMM D, Y") == Date.formatDate("MMMM D, Y")
)).flat().length() ? 
lets(
	trades, Related Psychology Tracker.map(current.&Trades.filter(
	current.Entry / Exit Date.formatDate("MMMM D, Y") == Date.formatDate("MMMM D, Y")
)).flat(),
	models, trades.map(current.Model).unique(),
	models.filter(current).map(
		lets(
			current_model, current,
			pnl, trades.filter(current.Model == current_model).map(current.Net PnL).sum(),
			current_model + " " + 
			ifs( pnl >= 0, style("$" + format(pnl), "green"), style("-$" + format(abs(pnl)), "red") )
		)
	).join("\n")
) : "No Trades Today"
```

#### PnL

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	pnl, Related Psychology Tracker.map(current.&Trades.filter(
		current.Entry / Exit Date.formatDate("MMMM D, Y") == Date.formatDate("MMMM D, Y")
	).map(current.Net PnL)).flat().sum(),
	pnl >=0 ? style("$" + pnl, "green") : style("-$" + abs(pnl), "red")
)
```

#### Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Related Psychology Tracker.map(current.&Trades.filter(
	current.Entry / Exit Date.formatDate("MMMM D, Y") == Date.formatDate("MMMM D, Y")
)).flat().length() ? 
lets(
	trades, Related Psychology Tracker.map(current.&Trades.filter(
		current.Entry / Exit Date.formatDate("MMMM D, Y") == Date.formatDate("MMMM D, Y")
	)).flat().sort(current.Net PnL).reverse().map(
		current + " " + 
		let(
			pnl, current.Net PnL,
			ifs(pnl >= 0, style("$" + pnl, "green"), style("-$" + abs(pnl), "red"))
		)
	),
	trades.join("\n")
) : "No Trades Today"
```

#### Trades Today

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
style(Related Psychology Tracker.map(current.&Trades.filter(
	current.Entry / Exit Date.formatDate("MMMM D, Y") == Date.formatDate("MMMM D, Y")
)).flat().length(), "blue,b")
```

#### WR%

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	trades, Related Psychology Tracker.map(current.&Trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) != 0 and 
		current.Entry / Exit Date.formatDate("MMMM D, Y") == Date.formatDate("MMMM D, Y") and current.Status != "Open"
	)).flat(),
	win, trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0).length(),
	round((win/trades.length()) *100) /100
)
```

### Resources Categories

#### Total

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
"Total: " + style(Resources.length(), Resources.length() >0 ? "blue,b" : "grey")
```

### Resources Type

####  

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
"Total: " + style(Resources.length(), Resources.length() >0 ? "blue,b" : "grey")
```

### SL Management

#### %Win Rate

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status != "Open",
			current.Actual RR achieved: W(+1), L(-1), BE(0) != 0,
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	).flat(),
	won, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0).length(),
	round((won/filtered_trades.length())*1000)/1000
)
```

#### Average R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).mean(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Average S/L (Pips)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_won, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) > 0
	).map(current.S/L Pips).mean(),
	average_won, average_won.empty() ? 0 : round(average_won),
	
	average_loss, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) < 0
	).map(current.S/L Pips).mean(),
	average_loss, average_loss.empty() ? 0 : round(average_loss),
	
	average_be, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) == 0
	).map(current.S/L Pips).mean(),
	average_be, average_be.empty() ? 0 : round(average_be),
	
	n_won, average_won.format().length(),
	n_loss, average_loss.format().length(),
	n_be, average_be.format().length(),
	
	style(
	style(style(" Win ( " + format(average_won) + " )", "green") + 
	ifs(
		n_won == 0, "       ",
		n_won == 1, "      ",
		n_won == 2, "    ",
		n_won == 3, "   ",
		n_won == 4, "  ",
		""
	) +
	style(" Loss ( " + format(average_loss) + " )", "red") + 
	ifs(
		n_loss == 0, "       ",
		n_loss == 1, "      ",
		n_loss == 2, "    ",
		n_loss == 3, "   ",
		n_loss == 4, "  ",
		""
	) +
	style(" Be ( " + format(average_be) + " )", "grey")) + " "
	,"b")
)
```

#### Average Trade Duration

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(Trades == 0, "", 
  let(
    filtered_trades, Live Trades.filter(
			ifs(not(Model.empty()), current.Model == Model, true) and 
			ifs(not(Symbol.empty()), current.Symbol == Symbol, true) and 
			current.Status != "Open" and 
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		),
    
    win_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0),
    loss_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) < 0),
    be_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) == 0),
    
    avg_win_mins, if(win_t.length() > 0, round(win_t.map(current.#Duration in Minutes).mean()), 0),
    avg_loss_mins, if(loss_t.length() > 0, round(loss_t.map(current.#Duration in Minutes).mean()), 0),
    avg_be_mins, if(be_t.length() > 0, round(be_t.map(current.#Duration in Minutes).mean()), 0),

    win_d, floor(avg_win_mins / 1440),
    win_h, floor((avg_win_mins % 1440) / 60),
    win_m, avg_win_mins % 60,

    loss_d, floor(avg_loss_mins / 1440),
    loss_h, floor((avg_loss_mins % 1440) / 60),
    loss_m, avg_loss_mins % 60,

    be_d, floor(avg_be_mins / 1440),
    be_h, floor((avg_be_mins % 1440) / 60),
    be_m, avg_be_mins % 60,

    win_display, if(avg_win_mins == 0, "0m", join([if(win_d > 0, format(win_d) + "d", ""), if(win_h > 0, format(win_h) + "h", ""), if(win_m > 0, format(win_m) + "m", "")], " ")),
    loss_display, if(avg_loss_mins == 0, "0m", join([if(loss_d > 0, format(loss_d) + "d", ""), if(loss_h > 0, format(loss_h) + "h", ""), if(loss_m > 0, format(loss_m) + "m", "")], " ")),
    be_display, if(avg_be_mins == 0, "0m", join([if(be_d > 0, format(be_d) + "d", ""), if(be_h > 0, format(be_h) + "h", ""), if(be_m > 0, format(be_m) + "m", "")], " ")),

    style(
      style("Win: " + win_display, "green") + "  |  " +
      style("Loss: " + loss_display, "red") + "  |  " +
      style("B/E: " + be_display, "gray"),
    "b")
  )
)
```

#### Captured R/R %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	achieved, filtered_trades.map(current.Actual RR achieved: W(+1), L(-1), BE(0)).sum(),
	reached, filtered_trades.map(current.Max RR reached).sum(),
	round((achieved/reached) *100) /100
)
```

#### Loss

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	loss, filtered_trades.filter(current.Net PnL <0).map(current.Net PnL)
	.sum(),
	loss < 0 ? style(loss.formatNumber("usd") , "red,b") : 
		style(loss.formatNumber("usd") , "green,b")
	
)
```

#### Most R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	most_rr, filtered_trades.map(current.Max RR reached).unique().map(
		lets(
			current_rr, current,
			count_rr, filtered_trades.map(current.Max RR reached).filter(current== current_rr).length(),
			[count_rr, current_rr]
		)
	),
	most_rr, most_rr.sort().last().last(),
	n, most_rr.format().length(),
	style(" " + style(most_rr ? most_rr:0, "b") +
	 ifs(
		n == 0, "   ",
		n == 1, "  ",
		n == 2, " ",
		""
	) + "  " +
	"(%"+format((round((filtered_trades.filter(current.Max RR reached == most_rr).length() / 
	filtered_trades.length())*10)/10)*100)+")", "i") + " "
)
```

#### Net P/L

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	pnl, filtered_trades.map(current.Net PnL).sum(),
	pnl >= 0 ? style(pnl.formatNumber("usd"), "green,b") : 
		style(pnl.formatNumber("usd"), "red,b")
)
```

#### Outcomes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades >0 ? 
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	win, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
	loss, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) <0).length(),
	be, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) ==0).length(),
	style(win, "green_background,green,c") + " " +
	style(loss, "red_background,red,c") + " " +
	style(be, "yellow_background,yellow,c")
) : ""
```

#### Profit

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	profit, filtered_trades.filter(current.Net PnL >0).map(current.Net PnL)
	.sum().formatNumber("usd"),
	
	style(profit , "green,b")
)
```

#### Total R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).sum(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	filtered_trades.length()
)
```

#### Win / Loss / BE > Avg Streak

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	outcomes, filtered_trades.map(
		ifs(
			current.Actual RR achieved: W(+1), L(-1), BE(0) < 0, "L",
      current.Actual RR achieved: W(+1), L(-1), BE(0) > 0, "W",
      "B" 
    )
  ),
   
  win_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "L").split("L")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	loss_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	be_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("L", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),
	
	style(ifs(win_s.empty(),0,win_s), "green_background,green,c") + " " +
	style(ifs(loss_s.empty(),0,loss_s), "red_background,red,c") + " " +
	style(ifs(be_s.empty(),0,be_s), "yellow_background,yellow,c")
)
```

### Setup Grade

#### %Win Rate

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status != "Open",
			current.Actual RR achieved: W(+1), L(-1), BE(0) != 0,
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	).flat(),
	won, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0).length(),
	round((won/filtered_trades.length())*1000)/1000
)
```

#### Average R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).mean(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Average S/L (Pips)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_won, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) > 0
	).map(current.S/L Pips).mean(),
	average_won, average_won.empty() ? 0 : round(average_won),
	
	average_loss, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) < 0
	).map(current.S/L Pips).mean(),
	average_loss, average_loss.empty() ? 0 : round(average_loss),
	
	average_be, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) == 0
	).map(current.S/L Pips).mean(),
	average_be, average_be.empty() ? 0 : round(average_be),
	
	n_won, average_won.format().length(),
	n_loss, average_loss.format().length(),
	n_be, average_be.format().length(),
	
	style(
	style(style(" Win ( " + format(average_won) + " )", "green") + 
	ifs(
		n_won == 0, "       ",
		n_won == 1, "      ",
		n_won == 2, "    ",
		n_won == 3, "   ",
		n_won == 4, "  ",
		""
	) +
	style(" Loss ( " + format(average_loss) + " )", "red") + 
	ifs(
		n_loss == 0, "       ",
		n_loss == 1, "      ",
		n_loss == 2, "    ",
		n_loss == 3, "   ",
		n_loss == 4, "  ",
		""
	) +
	style(" Be ( " + format(average_be) + " )", "grey")) + " "
	,"b")
)
```

#### Average Trade Duration

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(Trades == 0, "", 
  let(
    filtered_trades, Live Trades.filter(
			ifs(not(Model.empty()), current.Model == Model, true) and 
			ifs(not(Symbol.empty()), current.Symbol == Symbol, true) and 
			current.Status != "Open" and 
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		),
    
    win_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0),
    loss_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) < 0),
    be_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) == 0),
    
    avg_win_mins, if(win_t.length() > 0, round(win_t.map(current.#Duration in Minutes).mean()), 0),
    avg_loss_mins, if(loss_t.length() > 0, round(loss_t.map(current.#Duration in Minutes).mean()), 0),
    avg_be_mins, if(be_t.length() > 0, round(be_t.map(current.#Duration in Minutes).mean()), 0),

    win_d, floor(avg_win_mins / 1440),
    win_h, floor((avg_win_mins % 1440) / 60),
    win_m, avg_win_mins % 60,

    loss_d, floor(avg_loss_mins / 1440),
    loss_h, floor((avg_loss_mins % 1440) / 60),
    loss_m, avg_loss_mins % 60,

    be_d, floor(avg_be_mins / 1440),
    be_h, floor((avg_be_mins % 1440) / 60),
    be_m, avg_be_mins % 60,

    win_display, if(avg_win_mins == 0, "0m", join([if(win_d > 0, format(win_d) + "d", ""), if(win_h > 0, format(win_h) + "h", ""), if(win_m > 0, format(win_m) + "m", "")], " ")),
    loss_display, if(avg_loss_mins == 0, "0m", join([if(loss_d > 0, format(loss_d) + "d", ""), if(loss_h > 0, format(loss_h) + "h", ""), if(loss_m > 0, format(loss_m) + "m", "")], " ")),
    be_display, if(avg_be_mins == 0, "0m", join([if(be_d > 0, format(be_d) + "d", ""), if(be_h > 0, format(be_h) + "h", ""), if(be_m > 0, format(be_m) + "m", "")], " ")),

    style(
      style("Win: " + win_display, "green") + "  |  " +
      style("Loss: " + loss_display, "red") + "  |  " +
      style("B/E: " + be_display, "gray"),
    "b")
  )
)
```

#### Captured R/R %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	achieved, filtered_trades.map(current.Actual RR achieved: W(+1), L(-1), BE(0)).sum(),
	reached, filtered_trades.map(current.Max RR reached).sum(),
	round((achieved/reached) *100) /100
)
```

#### Loss

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	loss, filtered_trades.filter(current.Net PnL <0).map(current.Net PnL)
	.sum(),
	loss < 0 ? style(loss.formatNumber("usd") , "red,b") : 
		style(loss.formatNumber("usd") , "green,b")
	
)
```

#### Most R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	most_rr, filtered_trades.map(current.Max RR reached).unique().map(
		lets(
			current_rr, current,
			count_rr, filtered_trades.map(current.Max RR reached).filter(current== current_rr).length(),
			[count_rr, current_rr]
		)
	),
	most_rr, most_rr.sort().last().last(),
	n, most_rr.format().length(),
	style(" " + style(most_rr ? most_rr:0, "b") +
	 ifs(
		n == 0, "   ",
		n == 1, "  ",
		n == 2, " ",
		""
	) + "  " +
	"(%"+format((round((filtered_trades.filter(current.Max RR reached == most_rr).length() / 
	filtered_trades.length())*10)/10)*100)+")", "i") + " "
)
```

#### Net P/L

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	pnl, filtered_trades.map(current.Net PnL).sum(),
	pnl >= 0 ? style(pnl.formatNumber("usd"), "green,b") : 
		style(pnl.formatNumber("usd"), "red,b")
)
```

#### Outcomes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades >0 ? 
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	win, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
	loss, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) <0).length(),
	be, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) ==0).length(),
	style(win, "green_background,green,c") + " " +
	style(loss, "red_background,red,c") + " " +
	style(be, "yellow_background,yellow,c")
) : ""
```

#### Profit

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	profit, filtered_trades.filter(current.Net PnL >0).map(current.Net PnL)
	.sum().formatNumber("usd"),
	
	style(profit , "green,b")
)
```

#### Total R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).sum(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	filtered_trades.length()
)
```

#### Win / Loss / BE > Avg Streak

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	outcomes, filtered_trades.map(
		ifs(
			current.Actual RR achieved: W(+1), L(-1), BE(0) < 0, "L",
      current.Actual RR achieved: W(+1), L(-1), BE(0) > 0, "W",
      "B" 
    )
  ),
   
  win_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "L").split("L")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	loss_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	be_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("L", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),
	
	style(ifs(win_s.empty(),0,win_s), "green_background,green,c") + " " +
	style(ifs(loss_s.empty(),0,loss_s), "red_background,red,c") + " " +
	style(ifs(be_s.empty(),0,be_s), "yellow_background,yellow,c")
)
```

### Symbols

#### Average R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).mean(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Average SL (Pips)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
		)).flat(),
	
	average_won, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) > 0
	).map(current.S/L Pips).mean(),
	average_won, average_won.empty() ? 0 : round(average_won),
	
	average_loss, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) < 0
	).map(current.S/L Pips).mean(),
	average_loss, average_loss.empty() ? 0 : round(average_loss),
	
	average_be, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) == 0
	).map(current.S/L Pips).mean(),
	average_be, average_be.empty() ? 0 : round(average_be),
	
	n_won, average_won.format().length(),
	n_loss, average_loss.format().length(),
	n_be, average_be.format().length(),
	
	style(
	style(style(" Win ( " + format(average_won) + " )", "green") + 
	ifs(
		n_won == 0, "       ",
		n_won == 1, "      ",
		n_won == 2, "    ",
		n_won == 3, "   ",
		n_won == 4, "  ",
		""
	) +
	style(" Loss ( " + format(average_loss) + " )", "red") + 
	ifs(
		n_loss == 0, "       ",
		n_loss == 1, "      ",
		n_loss == 2, "    ",
		n_loss == 3, "   ",
		n_loss == 4, "  ",
		""
	) +
	style(" Be ( " + format(average_be) + " )", "grey")) + " "
	,"b")
)
```

#### Average Trade Duration

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(Trades == 0, "", 
  let(
    filtered_trades, Live Trades.filter(current.Status != "Open" and 
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)),
    
    win_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0),
    loss_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) < 0),
    be_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) == 0),
    
    avg_win_mins, if(win_t.length() > 0, round(win_t.map(current.#Duration in Minutes).mean()), 0),
    avg_loss_mins, if(loss_t.length() > 0, round(loss_t.map(current.#Duration in Minutes).mean()), 0),
    avg_be_mins, if(be_t.length() > 0, round(be_t.map(current.#Duration in Minutes).mean()), 0),

    win_d, floor(avg_win_mins / 1440),
    win_h, floor((avg_win_mins % 1440) / 60),
    win_m, avg_win_mins % 60,

    loss_d, floor(avg_loss_mins / 1440),
    loss_h, floor((avg_loss_mins % 1440) / 60),
    loss_m, avg_loss_mins % 60,

    be_d, floor(avg_be_mins / 1440),
    be_h, floor((avg_be_mins % 1440) / 60),
    be_m, avg_be_mins % 60,

    win_display, if(avg_win_mins == 0, "0m", join([if(win_d > 0, format(win_d) + "d", ""), if(win_h > 0, format(win_h) + "h", ""), if(win_m > 0, format(win_m) + "m", "")], " ")),
    loss_display, if(avg_loss_mins == 0, "0m", join([if(loss_d > 0, format(loss_d) + "d", ""), if(loss_h > 0, format(loss_h) + "h", ""), if(loss_m > 0, format(loss_m) + "m", "")], " ")),
    be_display, if(avg_be_mins == 0, "0m", join([if(be_d > 0, format(be_d) + "d", ""), if(be_h > 0, format(be_h) + "h", ""), if(be_m > 0, format(be_m) + "m", "")], " ")),

    style(
      style("Win: " + win_display, "green") + "  |  " +
      style("Loss: " + loss_display, "red") + "  |  " +
      style("B/E: " + be_display, "gray"),
    "b")
  )
)
```

#### Captured R/R %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
		)).flat(),
	
	achieved, filtered_trades.map(current.Actual RR achieved: W(+1), L(-1), BE(0)).sum(),
	reached, filtered_trades.map(current.Max RR reached).sum(),
	round((achieved/reached) *100) /100
)
```

#### Loss

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	loss, filtered_trades.filter(current.Net PnL <0).map(current.Net PnL)
	.sum(),
	loss < 0 ? style(loss.formatNumber("usd") , "red,b") : 
		style(loss.formatNumber("usd") , "green,b")
	
)
```

#### Most R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
		)).flat(),
	
	most_rr, filtered_trades.map(current.Max RR reached).unique().map(
		lets(
			current_rr, current,
			count_rr, filtered_trades.map(current.Max RR reached).filter(current== current_rr).length(),
			[count_rr, current_rr]
		)
	),
	most_rr, most_rr.sort().last().last(),
	n, most_rr.format().length(),
	style(" " + style(most_rr ? most_rr:0, "b") +
	 ifs(
		n == 0, "   ",
		n == 1, "  ",
		n == 2, " ",
		""
	) + "  " +
	"(%"+format((round((filtered_trades.filter(current.Max RR reached == most_rr).length() / 
	filtered_trades.length())*10)/10)*100)+")", "i") + " "
)
```

#### Net P/L

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	pnl, filtered_trades.map(current.Net PnL).sum(),
	pnl >= 0 ? style(pnl.formatNumber("usd"), "green,b") : 
		style(pnl.formatNumber("usd"), "red,b")
)
```

#### Outcomes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades >0 ? 
lets(
	win, Live Trades.filter(current.Status!="Open" and 
		current.Actual RR achieved: W(+1), L(-1), BE(0) >0 and 
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)).length(),
	loss, Live Trades.filter(current.Status!="Open" and 
		current.Actual RR achieved: W(+1), L(-1), BE(0) <0 and 
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)).length(),
	be, Live Trades.filter(current.Status!="Open" and 
		current.Actual RR achieved: W(+1), L(-1), BE(0) ==0 and 
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)).length(),
	style(win, "green_background,green,c") + " " +
	style(loss, "red_background,red,c") + " " +
	style(be, "yellow_background,yellow,c")
) : ""
```

#### Profit

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	profit, filtered_trades.filter(current.Net PnL >0).map(current.Net PnL)
	.sum().formatNumber("usd"),
	
	style(profit , "green,b")
)
```

#### Total R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).sum(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Live Trades.filter(
	current.Status!="Open" and 
	or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)).length()
```

#### Win / Loss / BE > Avg Streak

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades > 0 ? 
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)
		)).flat(),
	
	outcomes, filtered_trades.map(
		ifs(
			current.Actual RR achieved: W(+1), L(-1), BE(0) < 0, "L",
      current.Actual RR achieved: W(+1), L(-1), BE(0) > 0, "W",
      "B" 
    )
  ),
   
  win_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "L").split("L")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	loss_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	be_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("L", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),
	
	style(ifs(win_s.empty(),0,win_s), "green_background,green,c") + " " +
	style(ifs(loss_s.empty(),0,loss_s), "red_background,red,c") + " " +
	style(ifs(be_s.empty(),0,be_s), "yellow_background,yellow,c")
):""
```

#### Win Rate %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		current.Status!="Open" and 
		current.Actual RR achieved: W(+1), L(-1), BE(0)!=0 and 
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
		)).flat(),
	won, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0)>0).length(),
	
	round((won/filtered_trades.length()) * 1000) / 1000
)
```

### TP Management

#### %Win Rate

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status != "Open",
			current.Actual RR achieved: W(+1), L(-1), BE(0) != 0,
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	).flat(),
	won, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0).length(),
	round((won/filtered_trades.length())*1000)/1000
)
```

#### Average R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).mean(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Average S/L (Pips)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_won, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) > 0
	).map(current.S/L Pips).mean(),
	average_won, average_won.empty() ? 0 : round(average_won),
	
	average_loss, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) < 0
	).map(current.S/L Pips).mean(),
	average_loss, average_loss.empty() ? 0 : round(average_loss),
	
	average_be, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) == 0
	).map(current.S/L Pips).mean(),
	average_be, average_be.empty() ? 0 : round(average_be),
	
	n_won, average_won.format().length(),
	n_loss, average_loss.format().length(),
	n_be, average_be.format().length(),
	
	style(
	style(style(" Win ( " + format(average_won) + " )", "green") + 
	ifs(
		n_won == 0, "       ",
		n_won == 1, "      ",
		n_won == 2, "    ",
		n_won == 3, "   ",
		n_won == 4, "  ",
		""
	) +
	style(" Loss ( " + format(average_loss) + " )", "red") + 
	ifs(
		n_loss == 0, "       ",
		n_loss == 1, "      ",
		n_loss == 2, "    ",
		n_loss == 3, "   ",
		n_loss == 4, "  ",
		""
	) +
	style(" Be ( " + format(average_be) + " )", "grey")) + " "
	,"b")
)
```

#### Average Trade Duration

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(Trades == 0, "", 
  let(
    filtered_trades, Live Trades.filter(
			ifs(not(Model.empty()), current.Model == Model, true) and 
			ifs(not(Symbol.empty()), current.Symbol == Symbol, true) and 
			current.Status != "Open" and 
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		),
    
    win_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0),
    loss_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) < 0),
    be_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) == 0),
    
    avg_win_mins, if(win_t.length() > 0, round(win_t.map(current.#Duration in Minutes).mean()), 0),
    avg_loss_mins, if(loss_t.length() > 0, round(loss_t.map(current.#Duration in Minutes).mean()), 0),
    avg_be_mins, if(be_t.length() > 0, round(be_t.map(current.#Duration in Minutes).mean()), 0),

    win_d, floor(avg_win_mins / 1440),
    win_h, floor((avg_win_mins % 1440) / 60),
    win_m, avg_win_mins % 60,

    loss_d, floor(avg_loss_mins / 1440),
    loss_h, floor((avg_loss_mins % 1440) / 60),
    loss_m, avg_loss_mins % 60,

    be_d, floor(avg_be_mins / 1440),
    be_h, floor((avg_be_mins % 1440) / 60),
    be_m, avg_be_mins % 60,

    win_display, if(avg_win_mins == 0, "0m", join([if(win_d > 0, format(win_d) + "d", ""), if(win_h > 0, format(win_h) + "h", ""), if(win_m > 0, format(win_m) + "m", "")], " ")),
    loss_display, if(avg_loss_mins == 0, "0m", join([if(loss_d > 0, format(loss_d) + "d", ""), if(loss_h > 0, format(loss_h) + "h", ""), if(loss_m > 0, format(loss_m) + "m", "")], " ")),
    be_display, if(avg_be_mins == 0, "0m", join([if(be_d > 0, format(be_d) + "d", ""), if(be_h > 0, format(be_h) + "h", ""), if(be_m > 0, format(be_m) + "m", "")], " ")),

    style(
      style("Win: " + win_display, "green") + "  |  " +
      style("Loss: " + loss_display, "red") + "  |  " +
      style("B/E: " + be_display, "gray"),
    "b")
  )
)
```

#### Captured R/R %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	achieved, filtered_trades.map(current.Actual RR achieved: W(+1), L(-1), BE(0)).sum(),
	reached, filtered_trades.map(current.Max RR reached).sum(),
	round((achieved/reached) *100) /100
)
```

#### Loss

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	loss, filtered_trades.filter(current.Net PnL <0).map(current.Net PnL)
	.sum(),
	loss < 0 ? style(loss.formatNumber("usd") , "red,b") : 
		style(loss.formatNumber("usd") , "green,b")
	
)
```

#### Most R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	most_rr, filtered_trades.map(current.Max RR reached).unique().map(
		lets(
			current_rr, current,
			count_rr, filtered_trades.map(current.Max RR reached).filter(current== current_rr).length(),
			[count_rr, current_rr]
		)
	),
	most_rr, most_rr.sort().last().last(),
	n, most_rr.format().length(),
	style(" " + style(most_rr ? most_rr:0, "b") +
	 ifs(
		n == 0, "   ",
		n == 1, "  ",
		n == 2, " ",
		""
	) + "  " +
	"(%"+format((round((filtered_trades.filter(current.Max RR reached == most_rr).length() / 
	filtered_trades.length())*10)/10)*100)+")", "i") + " "
)
```

#### Net P/L

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	pnl, filtered_trades.map(current.Net PnL).sum(),
	pnl >= 0 ? style(pnl.formatNumber("usd"), "green,b") : 
		style(pnl.formatNumber("usd"), "red,b")
)
```

#### Outcomes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades >0 ? 
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	win, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
	loss, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) <0).length(),
	be, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) ==0).length(),
	style(win, "green_background,green,c") + " " +
	style(loss, "red_background,red,c") + " " +
	style(be, "yellow_background,yellow,c")
) : ""
```

#### Profit

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	profit, filtered_trades.filter(current.Net PnL >0).map(current.Net PnL)
	.sum().formatNumber("usd"),
	
	style(profit , "green,b")
)
```

#### Total R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).sum(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	filtered_trades.length()
)
```

#### Win / Loss / BE > Avg Streak

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	outcomes, filtered_trades.map(
		ifs(
			current.Actual RR achieved: W(+1), L(-1), BE(0) < 0, "L",
      current.Actual RR achieved: W(+1), L(-1), BE(0) > 0, "W",
      "B" 
    )
  ),
   
  win_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "L").split("L")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	loss_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	be_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("L", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),
	
	style(ifs(win_s.empty(),0,win_s), "green_background,green,c") + " " +
	style(ifs(loss_s.empty(),0,loss_s), "red_background,red,c") + " " +
	style(ifs(be_s.empty(),0,be_s), "yellow_background,yellow,c")
)
```

### Task-Tags DataBase

#### Complete %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
round(( Task_List.map(current.Status=="Done" or 
	current.Status=="Archived").filter(current).length() / Task_List.map(current.Task).length() ) * 100) / 100
```

#### Done

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	done, Task_List.filter(
		current.Status=="Done" or 
		current.Status == "Archived").length(),
	tasks, Tasks,
	done == tasks and tasks != 0 ? style(format(done)+"/"+format(tasks), "green"): 
	format(done) + "/" + format(tasks)
)
```

#### Hours

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
round(Task_List.map(current.Hours).sum().multiply(100)).divide(100)
```

#### Minutes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Task_List.map(current.Minutes).sum()
```

### Tasks DataBase

#### Hours

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
round((Minutes / 60) * 10) / 10
```

#### Minutes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
dateBetween(Due Date.dateEnd(), Due Date.dateStart(), "minutes")
```

#### Time

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(formatDate(Due Date, "LT") == "12:00 AM", "Any Time",
	formatDate(Due Date, "LT") + "➟ " +
	formatDate(Due Date.dateEnd(), "LT")) + 
	ifs(
		Status == "Done", " ✅",
		Status == "To Do", " ☐",
		Status == "In Progress", " ⏳",
		Status == "Review", " 🔎",
		Status == "Archived", " 📁"
	)  
```

#### p?

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'unknown'}`.

```text
if(Priority == "High", 3, if(Priority == "Medium", 2, if(Priority == "Low", 1,"")))
```

### Time Frames

#### %Win Rate

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status != "Open",
			current.Actual RR achieved: W(+1), L(-1), BE(0) != 0,
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)
	).flat(),
	won, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0).length(),
	round((won/filtered_trades.length())*1000)/1000
)
```

#### Average R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).mean(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Average SL (Pips)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_won, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) > 0
	).map(current.S/L Pips).mean(),
	average_won, average_won.empty() ? 0 : round(average_won),
	
	average_loss, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) < 0
	).map(current.S/L Pips).mean(),
	average_loss, average_loss.empty() ? 0 : round(average_loss),
	
	average_be, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) == 0
	).map(current.S/L Pips).mean(),
	average_be, average_be.empty() ? 0 : round(average_be),
	
	n_won, average_won.format().length(),
	n_loss, average_loss.format().length(),
	n_be, average_be.format().length(),
	
	style(
	style(style(" Win ( " + format(average_won) + " )", "green") + 
	ifs(
		n_won == 0, "       ",
		n_won == 1, "      ",
		n_won == 2, "    ",
		n_won == 3, "   ",
		n_won == 4, "  ",
		""
	) +
	style(" Loss ( " + format(average_loss) + " )", "red") + 
	ifs(
		n_loss == 0, "       ",
		n_loss == 1, "      ",
		n_loss == 2, "    ",
		n_loss == 3, "   ",
		n_loss == 4, "  ",
		""
	) +
	style(" Be ( " + format(average_be) + " )", "grey")) + " "
	,"b")
)
```

#### Average Trade Duration

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(Trades == 0, "", 
  let(
    filtered_trades, Live Trades.filter(
			ifs(not(Model.empty()), current.Model == Model, true) and 
			ifs(not(Symbol.empty()), current.Symbol == Symbol, true) and 
			current.Status != "Open" and 
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		),
    
    win_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0),
    loss_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) < 0),
    be_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) == 0),
    
    avg_win_mins, if(win_t.length() > 0, round(win_t.map(current.#Duration in Minutes).mean()), 0),
    avg_loss_mins, if(loss_t.length() > 0, round(loss_t.map(current.#Duration in Minutes).mean()), 0),
    avg_be_mins, if(be_t.length() > 0, round(be_t.map(current.#Duration in Minutes).mean()), 0),

    win_d, floor(avg_win_mins / 1440),
    win_h, floor((avg_win_mins % 1440) / 60),
    win_m, avg_win_mins % 60,

    loss_d, floor(avg_loss_mins / 1440),
    loss_h, floor((avg_loss_mins % 1440) / 60),
    loss_m, avg_loss_mins % 60,

    be_d, floor(avg_be_mins / 1440),
    be_h, floor((avg_be_mins % 1440) / 60),
    be_m, avg_be_mins % 60,

    win_display, if(avg_win_mins == 0, "0m", join([if(win_d > 0, format(win_d) + "d", ""), if(win_h > 0, format(win_h) + "h", ""), if(win_m > 0, format(win_m) + "m", "")], " ")),
    loss_display, if(avg_loss_mins == 0, "0m", join([if(loss_d > 0, format(loss_d) + "d", ""), if(loss_h > 0, format(loss_h) + "h", ""), if(loss_m > 0, format(loss_m) + "m", "")], " ")),
    be_display, if(avg_be_mins == 0, "0m", join([if(be_d > 0, format(be_d) + "d", ""), if(be_h > 0, format(be_h) + "h", ""), if(be_m > 0, format(be_m) + "m", "")], " ")),

    style(
      style("Win: " + win_display, "green") + "  |  " +
      style("Loss: " + loss_display, "red") + "  |  " +
      style("B/E: " + be_display, "gray"),
    "b")
  )
)
```

#### Captured R/R %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	achieved, filtered_trades.map(current.Actual RR achieved: W(+1), L(-1), BE(0)).sum(),
	reached, filtered_trades.map(current.Max RR reached).sum(),
	round((achieved/reached) *100) /100
)
```

#### Loss

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	loss, filtered_trades.filter(current.Net PnL <0).map(current.Net PnL)
	.sum(),
	loss < 0 ? style(loss.formatNumber("usd") , "red,b") : 
		style(loss.formatNumber("usd") , "green,b")
	
)
```

#### Most R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	most_rr, filtered_trades.map(current.Max RR reached).unique().map(
		lets(
			current_rr, current,
			count_rr, filtered_trades.map(current.Max RR reached).filter(current== current_rr).length(),
			[count_rr, current_rr]
		)
	),
	most_rr, most_rr.sort().last().last(),
	n, most_rr.format().length(),
	style(" " + style(most_rr ? most_rr:0, "b") +
	 ifs(
		n == 0, "   ",
		n == 1, "  ",
		n == 2, " ",
		""
	) + "  " +
	"(%"+format((round((filtered_trades.filter(current.Max RR reached == most_rr).length() / 
	filtered_trades.length())*10)/10)*100)+")", "i") + " "
)
```

#### Net P/L

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	pnl, filtered_trades.map(current.Net PnL).sum(),
	pnl >= 0 ? style(pnl.formatNumber("usd"), "green,b") : 
		style(pnl.formatNumber("usd"), "red,b")
)
```

#### Outcomes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades >0 ? 
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	win, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
	loss, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) <0).length(),
	be, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) ==0).length(),
	style(win, "green_background,green,c") + " " +
	style(loss, "red_background,red,c") + " " +
	style(be, "yellow_background,yellow,c")
) : ""
```

#### Profit

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	profit, filtered_trades.filter(current.Net PnL >0).map(current.Net PnL)
	.sum().formatNumber("usd"),
	
	style(profit , "green,b")
)
```

#### Total R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).sum(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	filtered_trades.length()
)
```

#### Win / Loss / BE > Avg Streak

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	outcomes, filtered_trades.map(
		ifs(
			current.Actual RR achieved: W(+1), L(-1), BE(0) < 0, "L",
      current.Actual RR achieved: W(+1), L(-1), BE(0) > 0, "W",
      "B" 
    )
  ),
   
  win_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "L").split("L")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	loss_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	be_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("L", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),
	
	style(ifs(win_s.empty(),0,win_s), "green_background,green,c") + " " +
	style(ifs(loss_s.empty(),0,loss_s), "red_background,red,c") + " " +
	style(ifs(be_s.empty(),0,be_s), "yellow_background,yellow,c")
)
```

### Trade Mistakes

#### %Win Rate

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			current.Actual RR achieved: W(+1), L(-1), BE(0)!=0,
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	won, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0)>0).length(),
	
	round((won/filtered_trades.length()) * 1000) / 1000
)
```

#### (H) Trades !BE

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
if(
	Model and Symbol,
	Live Trades.map(current).filter(current.Model == Model and current.Symbol == Symbol and current.Status != "Open" and current.Net PnL != 0).length(),
	if(
		Model,
		Live Trades.map(current).filter(current.Model == Model and current.Status != "Open" and current.Net PnL != 0).length(),
		if(
			Symbol,
			Live Trades.map(current).filter(current.Symbol == Symbol and current.Status != "Open" and current.Net PnL != 0).length(),
			Live Trades.map(current).filter(current.Status != "Open" and current.Net PnL != 0).length()
		)
	)
)
```

#### Average Trade Duration

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(Trades == 0, "", 
  let(
    filtered_trades, Live Trades.filter(
			ifs(not(Model.empty()), current.Model == Model, true) and 
			ifs(not(Symbol.empty()), current.Symbol == Symbol, true) and 
			current.Status != "Open" and 
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		),
    
    win_t, filtered_trades.filter(current.Net PnL > 0),
    loss_t, filtered_trades.filter(current.Net PnL < 0),
    be_t, filtered_trades.filter(current.Net PnL == 0 and current.Status != "Open"),
    
    avg_win_mins, if(win_t.length() > 0, round(win_t.map(current.#Duration in Minutes).mean()), 0),
    avg_loss_mins, if(loss_t.length() > 0, round(loss_t.map(current.#Duration in Minutes).mean()), 0),
    avg_be_mins, if(be_t.length() > 0, round(be_t.map(current.#Duration in Minutes).mean()), 0),

    win_d, floor(avg_win_mins / 1440),
    win_h, floor((avg_win_mins % 1440) / 60),
    win_m, avg_win_mins % 60,

    loss_d, floor(avg_loss_mins / 1440),
    loss_h, floor((avg_loss_mins % 1440) / 60),
    loss_m, avg_loss_mins % 60,

    be_d, floor(avg_be_mins / 1440),
    be_h, floor((avg_be_mins % 1440) / 60),
    be_m, avg_be_mins % 60,

    win_display, if(avg_win_mins == 0, "0m", join([if(win_d > 0, format(win_d) + "d", ""), if(win_h > 0, format(win_h) + "h", ""), if(win_m > 0, format(win_m) + "m", "")], " ")),
    loss_display, if(avg_loss_mins == 0, "0m", join([if(loss_d > 0, format(loss_d) + "d", ""), if(loss_h > 0, format(loss_h) + "h", ""), if(loss_m > 0, format(loss_m) + "m", "")], " ")),
    be_display, if(avg_be_mins == 0, "0m", join([if(be_d > 0, format(be_d) + "d", ""), if(be_h > 0, format(be_h) + "h", ""), if(be_m > 0, format(be_m) + "m", "")], " ")),

    style(
      style("Win: " + win_display, "green") + "  |  " +
      style("Loss: " + loss_display, "red") + "  |  " +
      style("B/E: " + be_display, "gray"),
    "b")
  )
)
```

#### Models > Count (WR%)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Show STATS ? 
lets(
	models, Related Trade Mistakes.map(current.Trades_STATS.filter(
		ifs(not(Model.empty()), current.Model == Model, true)
	).map(
		current.Model).unique()).flat(),
	
	filtered_trades, Related Trade Mistakes.map(current.Trades_STATS.filter(
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			) and 
		current.Status != "Open" and 
		ifs(
			Mistake (Excluded from Stats),
			not(current.Mistakes.map(format(current)).includes(format(Mistake))),
			current.Mistakes.map(format(current)).includes(format(Mistake))
		))).flat(),
	models.map(
		lets(
			current_model, current,
			trades, filtered_trades.filter(
				current.Model == current_model and 
				ifs(not(Symbol.empty()), current.Symbol == Symbol, true)),
			not_be, trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) != 0),
			w_r, round((trades.filter(
				current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length() / not_be.length()) *100 *100) /100,
			ifs(
				trades.length() >0, [trades.length(),
				style(current_model,"blue") + "  >  " + style(trades.length(),"blue,b") + " " +
				style("( "+w_r + "% )","blue,i")],
				""
			)
		)
	).filter(current).sort(current.first()).reverse().map(current.last()).join("\n")
) : ""
```

#### Outcomes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades >0 ? 
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	win, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
	loss, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) <0).length(),
	be, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) ==0).length(),
	style(win, "green_background,green,c") + " " +
	style(loss, "red_background,red,c") + " " +
	style(be, "yellow_background,yellow,c")
) : ""
```

#### Symbols

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Show STATS ? 
lets(
	symbols, Related Trade Mistakes.map(current.Trades_STATS.filter(
		ifs(not(Symbol.empty()), current.Symbol == Symbol, true)
	).map(
		current.Symbol).unique()).flat(),
	
	filtered_trades, Related Trade Mistakes.map(current.Trades_STATS.filter(
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			) and 
		current.Status != "Open" and 
		ifs(
			Mistake (Excluded from Stats),
			not(current.Mistakes.map(format(current)).includes(format(Mistake))),
			current.Mistakes.map(format(current)).includes(format(Mistake))
		))).flat(),
	symbols.map(
		lets(
			current_symbols, current,
			trades, filtered_trades.filter(
				current.Symbol == current_symbols and 
				ifs(not(Model.empty()), current.Model == Model, true)),
			not_be, trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) != 0),
			w_r, round((trades.filter(
				current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length() / not_be.length()) *100 *100) /100,
			ifs(
				trades.length() >0, [trades.length(),
				style(current_symbols,"blue") + "  >  " + style(trades.length(),"blue,b") + " " +
				style("( "+w_r + "% )","blue,i")],
				""
			)
		)
	).filter(current).sort(current.first()).reverse().map(current.last()).join("\n")
) : ""
```

#### Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
			
		)).flat(),
	
	filtered_trades.length()
)
```

### Trades

#### #Day

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
formatDate(Entry / Exit Date, "dddd")
```

#### #Duration in Minutes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
dateBetween(Entry / Exit Date.dateEnd(), Entry / Exit Date.dateStart(), "minutes")
```

#### #Hour

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
formatDate(Entry / Exit Date, "H")
```

#### #Month

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
formatDate(Entry / Exit Date, "MMMM")
```

#### #Year

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
formatDate(Entry / Exit Date, "Y")
```

#### Backtest?

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'checkbox'}`.

```text
Account.map(current.Type).format() == "Backtest"
```

#### Net PnL

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Gross PnL-Fees
```

#### Outcome

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
ifs(
	Actual RR achieved: W(+1), L(-1), BE(0) > 0 and 
	Actual RR achieved: W(+1), L(-1), BE(0) / Max RR reached >= 0.9, 
		style("🚀 Maximum Profit!","green,green_background,c"),
	
	Actual RR achieved: W(+1), L(-1), BE(0) > 0 and 
	Actual RR achieved: W(+1), L(-1), BE(0) / Max RR reached >= 0.6,
		style("✅ Great Exit!","green,green_background,c"),
	
	Actual RR achieved: W(+1), L(-1), BE(0) > 0,
		style("💰 Profit Taken","green,green_background,c"),

	Actual RR achieved: W(+1), L(-1), BE(0) < 0 and Max RR reached > 0,
		style("💔 Winning Trade Turned Loser","red,red_background,c"),
	
	Actual RR achieved: W(+1), L(-1), BE(0) < 0,
		style("🔴 Loss, Review Setup","red,red_background,c"),

	Actual RR achieved: W(+1), L(-1), BE(0) == 0 and Max RR reached > 0 and Net PnL < 0,
		style("⚠️ Winner to BE but Fees Lost","orange,orange_background,c"),

	Actual RR achieved: W(+1), L(-1), BE(0) == 0 and Max RR reached > 0 and Net PnL >= 0,
		style("🟡 Winner to Breakeven","yellow,yellow_background,c"),

	Actual RR achieved: W(+1), L(-1), BE(0) == 0 and Max RR reached == 0 and Net PnL < 0,
		style("⚠️ Breakeven but Fees Lost","orange,orange_background,c"),

	style("🔵 Capital Protected","blue,blue_background,c")
)
```

### Trading / Research

#### !p

Status: `SOURCE_VERIFIED_WITH_UNRESOLVED_REFERENCE`. Result type: `{'type': 'number'}`.

```text
ifs([~DIU]=="🔥 High",3,[~DIU]=="⭐ Medium",2,[~DIU]=="🤔 Low",1,0)
```

#### RR (Planned)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
ifs(
    empty(Entry Price (Planned)), "❌ Entry price empty",
    empty(Target / TP (Planned)), "❌ TP price empty",
    empty(Stop-Loss (Planned)), "❌ SL price empty",
    
    Direction == "Buy",
    ifs(
        Entry Price (Planned) <= Stop-Loss (Planned), "❌ Entry must be > SL",
        Target / TP (Planned) <= Entry Price (Planned), "❌ TP must be > Entry",
        style(format(round((Target / TP (Planned) - Entry Price (Planned)) / (Entry Price (Planned) - Stop-Loss (Planned)) * 100) / 100) + " RR", "blue,b")
    ),

    Direction == "Sell",
    ifs(
        Stop-Loss (Planned) <= Entry Price (Planned), "❌ SL must be > Entry",
        Entry Price (Planned) <= Target / TP (Planned), "❌ Entry must be > TP",
        style(format(round((Entry Price (Planned) - Target / TP (Planned)) / (Stop-Loss (Planned) - Entry Price (Planned)) * 100) / 100) + " RR", "blue,b")
    ),
    
    "❌ Set Direction"
)
```

### Trading Order Types

#### Average R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).mean(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Average SL (Pips)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_won, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) > 0
	).map(current.S/L Pips).mean(),
	average_won, average_won.empty() ? 0 : round(average_won),
	
	average_loss, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) < 0
	).map(current.S/L Pips).mean(),
	average_loss, average_loss.empty() ? 0 : round(average_loss),
	
	average_be, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) == 0
	).map(current.S/L Pips).mean(),
	average_be, average_be.empty() ? 0 : round(average_be),
	
	n_won, average_won.format().length(),
	n_loss, average_loss.format().length(),
	n_be, average_be.format().length(),
	
	style(
	style(style(" Win ( " + format(average_won) + " )", "green") + 
	ifs(
		n_won == 0, "       ",
		n_won == 1, "      ",
		n_won == 2, "    ",
		n_won == 3, "   ",
		n_won == 4, "  ",
		""
	) +
	style(" Loss ( " + format(average_loss) + " )", "red") + 
	ifs(
		n_loss == 0, "       ",
		n_loss == 1, "      ",
		n_loss == 2, "    ",
		n_loss == 3, "   ",
		n_loss == 4, "  ",
		""
	) +
	style(" Be ( " + format(average_be) + " )", "grey")) + " "
	,"b")
)
```

#### Average Trade Duration

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(Trades == 0, "", 
  let(
    filtered_trades, Live Trades.filter(
			ifs(not(Model.empty()), current.Model == Model, true) and 
			ifs(not(Symbol.empty()), current.Symbol == Symbol, true) and 
			current.Status != "Open" and 
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		),
    
    win_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0),
    loss_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) < 0),
    be_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) == 0),
    
    avg_win_mins, if(win_t.length() > 0, round(win_t.map(current.#Duration in Minutes).mean()), 0),
    avg_loss_mins, if(loss_t.length() > 0, round(loss_t.map(current.#Duration in Minutes).mean()), 0),
    avg_be_mins, if(be_t.length() > 0, round(be_t.map(current.#Duration in Minutes).mean()), 0),

    win_d, floor(avg_win_mins / 1440),
    win_h, floor((avg_win_mins % 1440) / 60),
    win_m, avg_win_mins % 60,

    loss_d, floor(avg_loss_mins / 1440),
    loss_h, floor((avg_loss_mins % 1440) / 60),
    loss_m, avg_loss_mins % 60,

    be_d, floor(avg_be_mins / 1440),
    be_h, floor((avg_be_mins % 1440) / 60),
    be_m, avg_be_mins % 60,

    win_display, if(avg_win_mins == 0, "0m", join([if(win_d > 0, format(win_d) + "d", ""), if(win_h > 0, format(win_h) + "h", ""), if(win_m > 0, format(win_m) + "m", "")], " ")),
    loss_display, if(avg_loss_mins == 0, "0m", join([if(loss_d > 0, format(loss_d) + "d", ""), if(loss_h > 0, format(loss_h) + "h", ""), if(loss_m > 0, format(loss_m) + "m", "")], " ")),
    be_display, if(avg_be_mins == 0, "0m", join([if(be_d > 0, format(be_d) + "d", ""), if(be_h > 0, format(be_h) + "h", ""), if(be_m > 0, format(be_m) + "m", "")], " ")),

    style(
      style("Win: " + win_display, "green") + "  |  " +
      style("Loss: " + loss_display, "red") + "  |  " +
      style("B/E: " + be_display, "gray"),
    "b")
  )
)
```

#### Captured R/R %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	achieved, filtered_trades.map(current.Actual RR achieved: W(+1), L(-1), BE(0)).sum(),
	reached, filtered_trades.map(current.Max RR reached).sum(),
	round((achieved/reached) *100) /100
)
```

#### Loss

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	loss, filtered_trades.filter(current.Net PnL <0).map(current.Net PnL)
	.sum(),
	loss < 0 ? style(loss.formatNumber("usd") , "red,b") : 
		style(loss.formatNumber("usd") , "green,b")
	
)
```

#### Most R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	most_rr, filtered_trades.map(current.Max RR reached).unique().map(
		lets(
			current_rr, current,
			count_rr, filtered_trades.map(current.Max RR reached).filter(current== current_rr).length(),
			[count_rr, current_rr]
		)
	),
	most_rr, most_rr.sort().last().last(),
	n, most_rr.format().length(),
	style(" " + style(most_rr ? most_rr:0, "b") +
	 ifs(
		n == 0, "   ",
		n == 1, "  ",
		n == 2, " ",
		""
	) + "  " +
	"(%"+format((round((filtered_trades.filter(current.Max RR reached == most_rr).length() / 
	filtered_trades.length())*10)/10)*100)+")", "i") + " "
)
```

#### Net P/L

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	pnl, filtered_trades.map(current.Net PnL).sum(),
	pnl >= 0 ? style(pnl.formatNumber("usd"), "green,b") : 
		style(pnl.formatNumber("usd"), "red,b")
)
```

#### Outcomes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades >0 ? 
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	win, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
	loss, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) <0).length(),
	be, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) ==0).length(),
	style(win, "green_background,green,c") + " " +
	style(loss, "red_background,red,c") + " " +
	style(be, "yellow_background,yellow,c")
) : ""
```

#### Profit

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	profit, filtered_trades.filter(current.Net PnL >0).map(current.Net PnL)
	.sum().formatNumber("usd"),
	
	style(profit , "green,b")
)
```

#### Total R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).sum(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
Live Trades.filter(
	and(
		current.Status != "Open",
		not(Model.empty()) ? current.Model == Model:true,
		not(Symbol.empty()) ? current.Symbol == Symbol:true,
		or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
	)	
).length()
```

#### WR%

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades,
	Live Trades.filter(
		and(
			current.Status != "Open",
			current.Actual RR achieved: W(+1), L(-1), BE(0) != 0,
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)	
	),
	
	won,
	filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) > 0
	),
	
	round( (won.length()/filtered_trades.length()) *1000) / 1000
)
```

#### Win / Loss / BE > Avg Streak

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	outcomes, filtered_trades.map(
		ifs(
			current.Actual RR achieved: W(+1), L(-1), BE(0) < 0, "L",
      current.Actual RR achieved: W(+1), L(-1), BE(0) > 0, "W",
      "B" 
    )
  ),
   
  win_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "L").split("L")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	loss_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	be_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("L", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),
	
	style(ifs(win_s.empty(),0,win_s), "green_background,green,c") + " " +
	style(ifs(loss_s.empty(),0,loss_s), "red_background,red,c") + " " +
	style(ifs(be_s.empty(),0,be_s), "yellow_background,yellow,c")
)
```

### Types of Trades

#### %Win Rate

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			current.Actual RR achieved: W(+1), L(-1), BE(0)!=0,
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	won, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0)>0).length(),
	
	round((won/filtered_trades.length()) * 1000) / 1000
)
```

#### (H) Trades !BE

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
if(
	Model and Symbol,
	Live Trades.map(current).filter(current.Model == Model and current.Symbol == Symbol and current.Status!="Open" and current.Net PnL != 0).length(),
	if(
		Model,
		Live Trades.map(current).filter(current.Model == Model and current.Status!="Open" and current.Net PnL != 0).length(),
		if(
			Symbol,
			Live Trades.map(current).filter(current.Symbol == Symbol and current.Status!="Open" and current.Net PnL != 0).length(),
			Live Trades.map(current).filter(current.Status!="Open" and current.Net PnL != 0).length()
		)
	)
)
```

#### Average R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).mean(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Average SL (Pips)

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_won, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) > 0
	).map(current.S/L Pips).mean(),
	average_won, average_won.empty() ? 0 : round(average_won),
	
	average_loss, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) < 0
	).map(current.S/L Pips).mean(),
	average_loss, average_loss.empty() ? 0 : round(average_loss),
	
	average_be, filtered_trades.filter(
		current.Actual RR achieved: W(+1), L(-1), BE(0) == 0
	).map(current.S/L Pips).mean(),
	average_be, average_be.empty() ? 0 : round(average_be),
	
	n_won, average_won.format().length(),
	n_loss, average_loss.format().length(),
	n_be, average_be.format().length(),
	
	style(
	style(style(" Win ( " + format(average_won) + " )", "green") + 
	ifs(
		n_won == 0, "       ",
		n_won == 1, "      ",
		n_won == 2, "    ",
		n_won == 3, "   ",
		n_won == 4, "  ",
		""
	) +
	style(" Loss ( " + format(average_loss) + " )", "red") + 
	ifs(
		n_loss == 0, "       ",
		n_loss == 1, "      ",
		n_loss == 2, "    ",
		n_loss == 3, "   ",
		n_loss == 4, "  ",
		""
	) +
	style(" Be ( " + format(average_be) + " )", "grey")) + " "
	,"b")
)
```

#### Average Trade Duration

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(Trades == 0, "", 
  let(
    filtered_trades, Live Trades.filter(
			ifs(not(Model.empty()), current.Model == Model, true) and 
			ifs(not(Symbol.empty()), current.Symbol == Symbol, true) and 
			current.Status != "Open" and 
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		),
    
    win_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) > 0),
    loss_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) < 0),
    be_t, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) == 0),
    
    avg_win_mins, if(win_t.length() > 0, round(win_t.map(current.#Duration in Minutes).mean()), 0),
    avg_loss_mins, if(loss_t.length() > 0, round(loss_t.map(current.#Duration in Minutes).mean()), 0),
    avg_be_mins, if(be_t.length() > 0, round(be_t.map(current.#Duration in Minutes).mean()), 0),

    win_d, floor(avg_win_mins / 1440),
    win_h, floor((avg_win_mins % 1440) / 60),
    win_m, avg_win_mins % 60,

    loss_d, floor(avg_loss_mins / 1440),
    loss_h, floor((avg_loss_mins % 1440) / 60),
    loss_m, avg_loss_mins % 60,

    be_d, floor(avg_be_mins / 1440),
    be_h, floor((avg_be_mins % 1440) / 60),
    be_m, avg_be_mins % 60,

    win_display, if(avg_win_mins == 0, "0m", join([if(win_d > 0, format(win_d) + "d", ""), if(win_h > 0, format(win_h) + "h", ""), if(win_m > 0, format(win_m) + "m", "")], " ")),
    loss_display, if(avg_loss_mins == 0, "0m", join([if(loss_d > 0, format(loss_d) + "d", ""), if(loss_h > 0, format(loss_h) + "h", ""), if(loss_m > 0, format(loss_m) + "m", "")], " ")),
    be_display, if(avg_be_mins == 0, "0m", join([if(be_d > 0, format(be_d) + "d", ""), if(be_h > 0, format(be_h) + "h", ""), if(be_m > 0, format(be_m) + "m", "")], " ")),

    style(
      style("Win: " + win_display, "green") + "  |  " +
      style("Loss: " + loss_display, "red") + "  |  " +
      style("B/E: " + be_display, "gray"),
    "b")
  )
)
```

#### Captured R/R %

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	achieved, filtered_trades.map(current.Actual RR achieved: W(+1), L(-1), BE(0)).sum(),
	reached, filtered_trades.map(current.Max RR reached).sum(),
	round((achieved/reached) *100) /100
)
```

#### Loss

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	loss, filtered_trades.filter(current.Net PnL <0).map(current.Net PnL)
	.sum(),
	loss < 0 ? style(loss.formatNumber("usd") , "red,b") : 
		style(loss.formatNumber("usd") , "green,b")
	
)
```

#### Most R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	most_rr, filtered_trades.map(current.Max RR reached).unique().map(
		lets(
			current_rr, current,
			count_rr, filtered_trades.map(current.Max RR reached).filter(current== current_rr).length(),
			[count_rr, current_rr]
		)
	),
	most_rr, most_rr.sort().last().last(),
	n, most_rr.format().length(),
	style(" " + style(most_rr ? most_rr:0, "b") +
	 ifs(
		n == 0, "   ",
		n == 1, "  ",
		n == 2, " ",
		""
	) + "  " +
	"(%"+format((round((filtered_trades.filter(current.Max RR reached == most_rr).length() / 
	filtered_trades.length())*10)/10)*100)+")", "i") + " "
)
```

#### Net P/L

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	pnl, filtered_trades.map(current.Net PnL).sum(),
	pnl >= 0 ? style(pnl.formatNumber("usd"), "green,b") : 
		style(pnl.formatNumber("usd"), "red,b")
)
```

#### Outcomes

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades >0 ? 
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	win, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
	loss, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) <0).length(),
	be, filtered_trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) ==0).length(),
	style(win, "green_background,green,c") + " " +
	style(loss, "red_background,red,c") + " " +
	style(be, "yellow_background,yellow,c")
) : ""
```

#### Profit

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	profit, filtered_trades.filter(current.Net PnL >0).map(current.Net PnL)
	.sum().formatNumber("usd"),
	
	style(profit , "green,b")
)
```

#### Total R/R

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	average_rr, filtered_trades.map(current.Max RR reached).sum(),
	average_rr, average_rr.empty() ? 0 : average_rr,
	
	format(round(average_rr*100)/100)
)
```

#### Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	filtered_trades, Live Trades.map(current).filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	filtered_trades.length()
)
```

#### Win / Loss / BE > Avg Streak

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Trades == 0 ? "" :
lets(
	filtered_trades, Live Trades.filter(
		and(
			current.Status!="Open",
			not(Model.empty()) ? current.Model == Model:true,
			not(Symbol.empty()) ? current.Symbol == Symbol:true,
			or(
			Setting.first().Display Trading Results and not(current.Backtest?),
			Setting.first().Display Backtesting Results and current.Backtest?
			)
		)).flat(),
	
	outcomes, filtered_trades.map(
		ifs(
			current.Actual RR achieved: W(+1), L(-1), BE(0) < 0, "L",
      current.Actual RR achieved: W(+1), L(-1), BE(0) > 0, "W",
      "B" 
    )
  ),
   
  win_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "L").split("L")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	loss_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("B", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),

	be_s, round(if(outcomes.empty(), [],
      outcomes.join("").replaceAll("L", "W").split("W")
      .filter(current.length() > 0)
      .map(current.length())
  ).mean()),
	
	style(ifs(win_s.empty(),0,win_s), "green_background,green,c") + " " +
	style(ifs(loss_s.empty(),0,loss_s), "red_background,red,c") + " " +
	style(ifs(be_s.empty(),0,be_s), "yellow_background,yellow,c")
)
```

### Weekly Report

#### (H)-Account

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
not(Account.empty()) ? style("| ", "b", "red") + Account : ""
```

#### (H)-PnL

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
style("| ", "b", "red") + "PnL: " + PnL
```

#### (H)-Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
style("| ", "b", "red") + "Trades: " + style(format(Live Trades), "b", "blue")
```

#### (H)-WR%

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
style("| ", "b", "red") + "WinRate: " + style("%"+format(round((WR%*100)*100)/100), "b", "blue")
```

#### Live Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
lets(
	trades, Related Weekly_Report_DB.map(
		current.Trades.filter(
			current.Status != "Open" and 
			and(
				current.Entry / Exit Date.year() ==  now().year() and 
				current.Entry / Exit Date.month() == now().month() and 
				current.Entry / Exit Date.week() == now().week()
			) and 
			
			if(
				not(Account.empty()),
				current.Account == Account,
				not(current.Backtest?)
			))).flat(),
	
	
	if(
		Name.contains("all"),
		Trades.filter(
			current.Status != "Open" and 
			and(
				current.Entry / Exit Date.year() == now().year() and 
				current.Entry / Exit Date.month() == now().month() and 
				current.Entry / Exit Date.week() == now().week()
			) and 
			
			if(
				not(Account.empty()),
				current.Account == Account,
				not(current.Backtest?)
			)).length(),
		trades.filter(
			current.#Day == Name
		).length()
	)
)
```

#### PnL

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
	trades, Related Weekly_Report_DB.map(
		current.Trades.filter(
			current.Status != "Open" and 
			and(
				current.Entry / Exit Date.year() ==  now().year() and 
				current.Entry / Exit Date.month() == now().month() and 
				current.Entry / Exit Date.week() == now().week()
			) and 
			
			if(
				not(Account.empty()),
				current.Account == Account,
				not(current.Backtest?)
			))).flat(),
	
	all, if(
		Name.contains("all"),
		Trades.filter(
			current.Status != "Open" and 
			and(
				current.Entry / Exit Date.year() == now().year() and 
				current.Entry / Exit Date.month() == now().month() and 
				current.Entry / Exit Date.week() == now().week()
			) and 
			
			if(
				not(Account.empty()),
				current.Account == Account,
				not(current.Backtest?)
			)).map(current.Net PnL).sum(),
			0
		),
	
	if(
		Name.contains("all"),
		all >= 0 ? style(if(all>0,"+","")+"$" + all, "green"):style("-$" + abs(all), "red"),
		let(
			n, trades.filter(
					current.#Day == Name
				).map(current.Net PnL).sum(),
			n >= 0 ? style(if(n>0,"+","")+"$" + n, "green"):style("-$" + abs(n), "red")
		)
	)
)
```

#### WR%

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
ifs(
	Name == "all",
	lets(
		trades, Trades.filter(
			current.Status != "Open" and 
			current.Actual RR achieved: W(+1), L(-1), BE(0) != 0 and 
			current.Entry / Exit Date.formatDate("YYYY-MM-W") == 
				today().formatDate("YYYY-MM-W") and 
			not(current.Backtest?)
		),
		win, trades.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
		round((win/trades.length()) *100) /100
	),
	lets(
		t, Related Weekly_Report_DB.map(current.Trades.filter(
			current.Status != "Open" and 
			current.Actual RR achieved: W(+1), L(-1), BE(0) !=0 and 
			current.Entry / Exit Date.formatDate("YYYY-MM-W") == 
				today().formatDate("YYYY-MM-W") and 
			not(current.Backtest?) and 
			current.#Day == Name
		).flat()).flat(),
		w, t.filter(current.Actual RR achieved: W(+1), L(-1), BE(0) >0).length(),
		round((w/t.length()) *100) /100
	)
)
```

#### week

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
style("| ", "b", "red") + "Week: " + 

style(format(ceil((date(now()) + (7 - day(dateSubtract(now(), date(now()) - 1, "days")))) / 7)) + "W, " + formatDate(now(), "MMMM"), "blue") + "  " + 

style( Name == now().formatDate("dddd") ? "Today" : "" , "red_background")
```

### Yearly Reports

#### %WR

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'number'}`.

```text
if(
	Account,
	lets(
		trades_filtered, Account.map(current.Live Trades.filter(
			and(
				current.Status != "Open",
				current.Entry / Exit Date.formatDate("YYYY") == Report Year,
				current.Actual RR achieved: W(+1), L(-1), BE(0) != 0
			)
		)).flat(),
		
		won, trades_filtered.filter(
			current.Actual RR achieved: W(+1), L(-1), BE(0) > 0
		).length(),
		
		round( (won/trades_filtered.length()) *100) / 100
	),
	
0
)
```

#### BestMonthYr

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(
	not(Account.empty()),
	lets(
		trades_filtered, Account.map(
			current.Live Trades.filter(
				current.Status != "Open" and 
				current.Entry / Exit Date.formatDate("YYYY") == Report Year
			)).flat(),
			
		worst, trades_filtered.map(current.#Month).unique().map(
			lets(
				current_month, current,
				
				pnl, trades_filtered.filter(
					current.#Month == current_month
				).map(
					current.Net PnL
				).sum(),
				
				format(pnl) + "|" + current
			)
		).sort().last().split("|"),
		
		month, worst.last(), pnl, toNumber(worst.first()).sum(),
		month.empty() ? "":
		style("| ", "b", "red") + month + ": " + if(pnl >= 0, 
			style("(" + if(pnl>0, "+", "") + "$"+format(pnl)+")", "green"),
			style("(-$"+format(abs(pnl))+")", "red"))
	),
	""
)
```

#### BestTradeYr

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(
  Account, 
  lets(
    filtered_trades, 
    Account.map(
        current.Live Trades.filter(
            current.Entry / Exit Date.formatDate("YYYY") == Report Year and 
						current.Status != "Open"
        )
    ).flat(),

    max, filtered_trades.filter(current.Net PnL >0).sort(current.Net PnL).last(),

		ifs(
			max,
			max + "  " + style("+$" + max.Net PnL, "green,c"),
			style(0, "blue,b")
		)
  ),
  "" 
)
```

#### In/Out

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Account.empty() ? "" :
lets(
  transactions, Account.map(current.Transactions.filter(
		formatDate(current.Created time, "YYYY") ==  Report Year
	)).flat(),
  net, transactions.map(current.Amount).sum(),
  withdrawals, transactions.filter(current.Amount < 0).map(current.Amount).sum(),
  deposits, transactions.filter(current.Amount > 0).map(current.Amount).sum(),


	style("| ", "b", "red") + "Net Change: " + (net < 0 ? style("-$" + format(abs(net)), "red") : style("$" + format(abs(net)), "green")) + "\n" +
	
  style("| ", "b", "red") + "Withdrawals: " + style("$" + format(abs(withdrawals)), "blue") + "\n" +

  style("| ", "b", "red") + "Deposits: " + style("$" + format(abs(deposits)), "blue")
)
```

#### Models

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
lets(
  trades, Account.map(
    current.Live Trades.filter(
      current.Entry / Exit Date.formatDate("YYYY") == Report Year and 
			current.Status != "Open"
    )
  ).flat(),
  
  models, trades.map( current.Model ).filter(current).unique(),

  if(
    Account,
    models.map(
      style( (index + 1) + ": ", "blue" ) + 
      models.at(index) +  "  " + 
      if(
        models.at(index).map(
          current.Live Trades.filter(
            current.Entry / Exit Date.formatDate("YYYY") == Report Year and 
            current.Account == Account
          )
        ).flat().map(
          current.Net PnL
        ).sum() > 0,
        style( "(+$" + models.at(index).map(
            current.Live Trades.filter(
              current.Entry / Exit Date.formatDate("YYYY") == Report Year and 
              current.Account == Account
            )
          ).flat().map(
            current.Net PnL
          ).sum() + ")", "green"
        ),
        style( "(-$" + 
          abs(
            models.at(index).map(
              current.Live Trades.filter(
                current.Entry / Exit Date.formatDate("YYYY") == Report Year and 
                current.Account == Account
              )
            ).flat().map(
              current.Net PnL
            ).sum()
          ) + ")", "red"
        )
      ) + 
      if( index != models.length() - 1, "\n", "" )
    ).join(""),
    ""
  )
)
```

#### Report Year

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
formatDate(Report Created Time, "YYYY")
```

#### Total PnL

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
Account.empty() ? "" :
lets(
	filtered_trades, Account.map(
		current.Live Trades.filter(
			current.Entry / Exit Date.formatDate("YYYY") == Report Year and 
			current.Status != "Open"
			)).flat(),
	
	
	total_pnl, filtered_trades.map(current.Net PnL).sum(),
	
	trans, Account.map(
		current.Transactions.filter(
			current.Created time <= Report Created Time.formatDate("YYYY").parseDate()
			.dateAdd(1, "years").dateSubtract(1,"days")
		).map(current.Amount).sum()
	).sum(),
	
	prev_pnl, Account.map(
		current.Live Trades.filter(
			current.Entry / Exit Date <=
				Report Created Time.formatDate("YYYY").parseDate()
			.dateAdd(1, "years").dateSubtract(1,"days") and 
			current.Status != "Open").map(current.Net PnL).sum()).sum(),
	
	gain, round(total_pnl / (prev_pnl+trans)*100) < 1 ? 
		(round(total_pnl / (prev_pnl+trans) *1000)/1000)*100 : 
		round(total_pnl / (prev_pnl+trans)*100),
	
	gross_profit, filtered_trades.filter(current.Net PnL > 0).map(current.Net PnL).sum(),
	gross_loss, filtered_trades.filter(current.Net PnL < 0).map(current.Net PnL).sum(),
	

	net_pnl, Account.map(
		current.Live Trades.filter(
			current.Status != "Open" and 
			current.Entry / Exit Date.formatDate("YYYY") <= Report Created Time.formatDate("YYYY")).map(
				current.Net PnL)).flat().sum(),
	
	transactions, Account.map(
		current.Transactions.filter(
			current.Created time.formatDate("YYYY") <= Report Year
			).map(current.Amount)).flat().sum(),
			
	current_balance, sum(net_pnl, transactions),
	


	style("| ", "b", "red") + "Current Balance: " + style(current_balance > 0 ? "$" + current_balance:"$" + 0, current_balance >= 0 ? "green":"red") + "\n" +
	
	style("| ", "b", "red") + "Net P/L: " + 
	if(
		total_pnl == 0,
		style("$0", "green"),
		total_pnl > 0 ? style("+$" + total_pnl + " (+%" + gain + " )", "green") :
		style("-$" + abs(total_pnl) + " ( -%" + abs(gain) + ")", "red")
	) + "\n" +
	
	style("| ", "b", "red") + "Gross Profit: " + style(gross_profit >= 0 ? "$" + gross_profit:"-$"+abs(gross_profit), gross_profit>=0 ? "green":"red") + "\n" +
	
	style("| ", "b", "red") + "Gross Loss: " + style(gross_loss >= 0 ? "$" + gross_loss:"-$"+abs(gross_loss), gross_loss>=0 ? "green":"red")
)
```

#### Total Trades

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(
	Account,
	lets(
		filtered_trades, Account.map(current.Live Trades.filter(
			current.Entry / Exit Date.formatDate("YYYY") == Report Year and 
			current.Status != "Open")).flat(),
		loss, filtered_trades.filter(current.Net PnL < 0),
		win, filtered_trades.filter(current.Net PnL > 0),
		be, filtered_trades.filter(current.Net PnL == 0),
		
		style("| ", "b", "red") + "Trades: " + style(filtered_trades.length(), "blue") + "\n" +
		style("| ", "b", "red") + "Win: " + style(win.length(), "blue") + "\n" +
		style("| ", "b", "red") + "loss: " + style(loss.length(), "blue") + "\n" +
		style("| ", "b", "red") + "BE: " + style(be.length(), "blue")
	),
	""
)
```

#### WorstMonthYr

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(
	not(Account.empty()),
	lets(
		trades_filtered, Account.map(
			current.Live Trades.filter(
				current.Status != "Open" and 
				current.Entry / Exit Date.formatDate("YYYY") == Report Year
			)).flat(),
			
		worst, trades_filtered.map(current.#Month).unique().map(
			lets(
				current_month, current,
				
				pnl, trades_filtered.filter(
					current.#Month == current_month
				).map(
					current.Net PnL
				).sum(),
				
				format(pnl) + "|" + current
			)
		).sort().first().split("|"),
		
		
		month, worst.last(), pnl, toNumber(worst.first()).sum(),
			check, style("| ", "b", "red") + month + ": " + if(pnl >= 0, 
				
				style("(+$"+format(pnl)+")", "green"),
				style("(-$"+format(abs(pnl))+")", "red")),
			ifs(month.empty() , "",
			check == BestMonthYr , "",check
			)
	),
	""
)
```

#### WorstTradeYr

Status: `SOURCE_VERIFIED`. Result type: `{'type': 'text'}`.

```text
if(
  Account, 
  lets(
    filtered_trades, 
    Account.map(
        current.Live Trades.filter(
            current.Entry / Exit Date.formatDate("YYYY") == Report Year and 
						current.Status != "Open"
        )
    ).flat(),

    max, filtered_trades.filter(current.Net PnL <0).sort(current.Net PnL).first(),

		ifs(
			max,
			max + "  " + style("-$" + abs(max.Net PnL), "red,c"),
			style(0, "blue,b")
		)
  ),
  "" 
)
```
