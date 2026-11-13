# Trading configuration

The configuration center is the System destination. It opens one section per verified lookup:

Symbols, Markets, Market Sessions, Time Frames, Trading Order Types, Types of Trades, Entry Signals, Confluences, Setup Grade, Key Levels, Market Conditions, Entry Performance, SL Management, TP Management, Entry Rules, Exit Rules, and News Impact, together with Accounts and Models.

Each section supports a list, search, create, edit, and a restricted delete. Relations use accessible rows. A many-valued relation replaces its links in the same transaction and rejects duplicate targets. Invalid options and missing foreign keys are rejected with a field message. Raw SQL is not shown.

No owner-specific symbol, model, account, or trade is seeded. Empty states say that the owner creates the records. Entry Performance keeps the source field spelling Bais in metadata. Friendly labels may differ; stored options do not.

Collections that are not in this whitelist remain in the schema for later prompts. They are not all presented as one form.
