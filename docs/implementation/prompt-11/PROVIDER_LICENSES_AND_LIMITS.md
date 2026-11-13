# Provider licenses and limits

Verification date: 2026-11-13.

TradingView widgets are documented web embeds. They are not a React Native API. No account token is stored.

Dukascopy and Finlogix are opened as their official widget pages. Their content is not copied into the journal.

Myfxbook public widget pages are used. The account API, which needs a login session bound to an IP, is not used. No password is requested.

Barchart terms restrict automated extraction and framing. The app opens the official site in the browser and does not load it in a WebView.

ForexFactory is an external calendar link. Events are not stored.

Treasury Fiscal Data `auctions_query` is a public JSON API with no key. Cached rows keep `fetchedAt`. A cache older than 24 hours is labeled stale. Announcement publication (`record_date`), auction, issue, and maturity stay separate fields.

Excalidraw's source URL was empty. The official site is the link. The web package is not installed.

Escape opens `https://musicforprogramming.net/latest/`. No track list and no player were added.

No vendor was contacted. No paid account was created. No API key is in the repository or in CI.
