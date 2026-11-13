# Interactions and drill-down

Touching a classification bar opens the journal with the same population and the marker class (`win`, `loss`, `break-even`, `unclassified`, or `absent`). Account, model, symbol, session, and run ids on that panel are passed too.

The journal list stays paged at 50. The chart filters are applied in `listTrades` and a notice says the charts do not use the title search.

A locked panel uses the population passed by the screen. The journal's Live, Backtest?, and Run views therefore change the chart with the list. Backtest? is the account type. Run is the link. Live excludes both.

The Chart tab has search, the local population, and the 75 source entries. Choosing an unavailable chart shows its reason. Choosing a renderable chart draws it for that population. Those source charts do not drill down, because their source filters were empty and the local population is already shown on the tab.

Calculated gross is previewed on the backtest form. It is written into Gross PnL only after the explicit toggle. Missing contract inputs stay `incomplete_inputs`.
