# Performance

The existing SQLite benchmark was run again:

- 100 trades: 4 ms
- 1,000 trades: 16 ms
- 10,000 trades: 129 ms
- 50,000 trades: 421 ms

The catalog search is local array filtering. WebView load time depends on the provider and was not measured on a device.
