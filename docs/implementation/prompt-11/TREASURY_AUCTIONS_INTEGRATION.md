# Treasury auctions

The client calls `https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v1/accounting/od/auctions_query` with explicit fields and page size 20. Tests use a fake response. Empty data stays empty. A non-text field is rejected. The screen shows the fetch time.
