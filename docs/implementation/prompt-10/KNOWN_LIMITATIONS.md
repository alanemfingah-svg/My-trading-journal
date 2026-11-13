# Known limitations

| Item | Disposition |
| --- | --- |
| 73 source charts stay unavailable because their filter target or formula is not verified | Corrected here by listing each reason. Not drawn as if the filter had been applied. |
| `%Win Rate` `=mCk` percent formatting | Not treated as verified. The local win rate is a separate extension. |
| Finance Tracker Current Balance `RJAH` | Assigned to the finance screen as an empty or uncalculated state. Dollar format is not a currency. Final finance work is Prompt 14. |
| No exchange rates | Prompt 10 does not add them. |
| Notion time zone | Still unknown. Date-only values are not assigned one. |
| Many-valued relations | Not used as chart groups, so a trade is not counted once per link. |
| OHLC, candlestick, market charts | Not in the 75 views and not invented. Market integrations are Prompt 11. |
| Psychology beyond the bias-relation count | Prompt 12. |
| Bookshelf, resources, productivity | Prompt 13. |
| File encryption, Android picker, TalkBack, hardware back, SQLCipher on a device, APK | Prompt 15. Private storage is not encryption. |
| Screenshot thumbnails | Still not generated. |
| Device frame time | Not measured. The timings are in-memory SQLite on Node v22.23.4. |
| Weekly report as its own screen | The period buckets use this engine. There is no second formula. The source weekly views stay in the 309 register. |
| `executionClass(null)` | Still returns Unclassified for the trade record type, which has no absent state. Analytics counts use `classifyMarker`, where null is absent. |
