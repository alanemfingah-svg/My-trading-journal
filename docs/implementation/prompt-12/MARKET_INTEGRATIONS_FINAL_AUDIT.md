# Market integrations

Nine providers remain in `MARKET_RESOURCES`.

TradingView widgets load official embed HTML for Advanced Chart, Market Overview, Timeline, Events, and Forex Heatmap. The sample symbol is the public `FX:EURUSD` widget example, not a journal price. The WebView allowlist rejects other hosts.

Dukascopy, Finlogix, and Myfxbook stay official widgets or official pages according to the existing catalog. No Myfxbook session is used.

Barchart, ForexFactory, Excalidraw, and Escape stay external links. `planResourceRefresh` returns `open-external` and the refresh test asserts the fetcher is not called.

Treasury uses `auctions_query`. Auction date, issue date, record date, and maturity date stay separate. A missing date stays null. Cache older than 24 hours is stale. Offline and error paths are tested.
