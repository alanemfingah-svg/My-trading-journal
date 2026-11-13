# Notion inspection

On 2026-11-13 the Trades data source was fetched read-only at `collection://ae732844-b64c-83ac-bc3d-877f1583856a`. The live schema has the same 44 properties as the register. Position is Buy or Sell. Status is Open or Closed. Entry / Exit Date has a start, an optional end, and an is_datetime flag. Its display format is YYYY/MM/DD and H:mm. Gross PnL and Fees use a dollar number format, which is display formatting, not a stored currency code.

No Entry Price or Exit Price property exists. No row was queried. No property was edited.

The page layout in Notion groups properties in one panel. The application does not copy that panel order. It uses the required four stages.
