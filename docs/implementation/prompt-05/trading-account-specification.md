# Trading accounts

Accounts are edited in the Accounts destination through the configuration repository. The writable source fields are the title, Type, Goal, Deposit Amount, and Withdrawal Amount, plus any verified relation the manifest exposes.

Type options are Live, Evaluation, Backtest, and Challange. The source spelling is kept. No starting balance, archive flag, or currency was added. Goal and the two amount fields are canonical decimals or NULL. An empty amount is NULL, not zero.

Saving a deposit or withdrawal amount stores that value. It does not create a `trading_transactions` row, does not run the source automation, and must not be described as a completed transfer.

Delete uses foreign-key restrict. An account referenced by a trade cannot be deleted. History is not cascaded. The list shows type when present and does not invent a balance or a result.

When the private database is closed, the screen explains that and does not report a successful save.
