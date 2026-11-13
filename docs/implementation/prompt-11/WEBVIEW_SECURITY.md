# WebView security

`react-native-webview` 14.0.1 is the Expo SDK 58 recommended version.

JavaScript is enabled only for the TradingView HTML widgets. File access is off. Shared cookies and third-party cookies are off. `onShouldStartLoadWithRequest` allows `about:blank` for the local HTML and otherwise requires `navigationDecision` to return `webview`.

Allowed TradingView hosts are `www.tradingview.com`, `s.tradingview.com`, and `s3.tradingview.com`. HTTP, `javascript:`, and other hosts are blocked. Barchart, ForexFactory, and Escape never use the WebView.

The widget HTML does not contain a database path, a token, or a trade.
