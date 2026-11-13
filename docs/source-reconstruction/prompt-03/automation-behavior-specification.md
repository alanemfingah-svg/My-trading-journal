# Automation behavior

16 automations and 24 ordered actions are in `exports/automation-catalog.json`. Evidence is `[AUDIT EXPORT]` from the stored automation records. No button was clicked and no automation was run. `[UNRESOLVED]` remains on the question of what Notion does when a save-report formula returns empty, because that was not observed.

## Rules for every Android service

- Run the source checks before writing.
- Use one database transaction for the whole action list.
- Roll back if any write fails. A withdrawal must not leave a transaction row behind.
- Do not retry a committed create.
- Do not add a behavior that the action list does not contain.
- Page buttons that open Accounts, Models, Daily Reports, Monthly Reports, or Yearly Reports open an existing page. They do not create one.
- New Trade, New Task, New Goal, and New Note create a row and then open it.
- Deposit and Withdrawal ask for confirmation, validate the amount, write a `Transactions / Database` row with `now()`, link the account, and clear the input.
- Withdrawal stores a negative amount. Deposit stores a positive amount. The source formula writes an empty number when the amount is invalid. Android treats that case as a failed validation and inserts nothing. That refusal is a `[TECHNICAL RECOMMENDATION]` aligned with the confirmation text, which tells the user to cancel.
- Save Yearly Report, Save Monthly Report, and Save Today Report create a report only when the account has no report for the current year, month, or day. The date comparison strings are `YYYY`, `YYYY-MM`, and `MMMM D, Y`.
- Habits `Done` creates a `Habits Records` row at `now()` linked to the habit. `!Done` removes the habit from today's record relation. It does not delete the habit.

## Action lists

### Accounts

Automation `be332844-b64c-8299-9a4b-19392f1ad494`. Parent `25432844-b64c-8203-b78d-013357578388`. Status `active`. The button was not executed.

1. `open_page` no target database.

Android: Open the existing target page. Do not create a record. No confirmation dialog is in the action list.
### Models

Automation `91c32844-b64c-8212-b066-998f88bca1c5`. Parent `c8432844-b64c-836c-a2cf-017116440eaa`. Status `active`. The button was not executed.

1. `open_page` no target database.

Android: Open the existing target page. Do not create a record. No confirmation dialog is in the action list.
### New Trade

Automation `64532844-b64c-83b4-9e7d-19b6f2ad74e0`. Parent `10332844-b64c-83e7-b46f-01340bbad5ff`. Status `active`. The button was not executed.

1. `create_page` target `Trades`.
2. `open_page` no target database.

Android: Create one record, then open it. Title default comes from the action, not from a guessed template. No confirmation dialog is in the action list.
### New Task

Automation `59e32844-b64c-82c5-9749-9958e3f85c6a`. Parent `0cc32844-b64c-8386-a6de-819dd358736b`. Status `active`. The button was not executed.

1. `create_page` target `Tasks DataBase`.
2. `open_page` no target database.

Android: Create one record, then open it. Title default comes from the action, not from a guessed template. No confirmation dialog is in the action list.
### New Goal

Automation `7ea32844-b64c-82e8-b4ba-1972fd5246a2`. Parent `69032844-b64c-839a-b3b3-01246cdedbed`. Status `active`. The button was not executed.

1. `create_page` target `Goals Tracker`.
2. `open_page` no target database.

Android: Create one record, then open it. Title default comes from the action, not from a guessed template. No confirmation dialog is in the action list.
### New Note

Automation `acf32844-b64c-83d8-9f13-19ed4bc9c9f5`. Parent `adc32844-b64c-830b-8d29-01fba9914acc`. Status `active`. The button was not executed.

1. `create_page` target `Notes`.
2. `open_page` no target database.

Android: Create one record, then open it. Title default comes from the action, not from a guessed template. No confirmation dialog is in the action list.
### Accounts / Save Yearly Report

Automation `0ed32844-b64c-83f6-b5de-195d474eba3d`. Parent `Accounts`. Status `active`. The button was not executed.

1. `create_page` target `Yearly Reports`. Expression: `ifs(
	button page.Yearly Reports.filter(
	current.Report Created Time.formatDate("YYYY") == 
		today().formatDate("YYYY")).length() == 0, [button page])`

Android: Create the report only when the source period filter finds no existing report for this account. An empty formula result must not insert a blank report. No confirmation dialog is in the action list.
### Accounts / Save Monthly Report

Automation `7e332844-b64c-82f9-bc68-198b8f329a41`. Parent `Accounts`. Status `active`. The button was not executed.

1. `create_page` target `Monthly Reports`. Expression: `ifs(
	button page.Monthly Report.filter(
	current.Report Created Time.formatDate("YYYY-MM") == 
		today().formatDate("YYYY-MM")).length() == 0, [button page])`

Android: Create the report only when the source period filter finds no existing report for this account. An empty formula result must not insert a blank report. No confirmation dialog is in the action list.
### Accounts / Save Today Report

Automation `6bb32844-b64c-8266-a846-99f81f2b55ed`. Parent `Accounts`. Status `active`. The button was not executed.

1. `create_page` target `Daily Reports`. Expression: `ifs(
	button page.Daily Report.filter(
	current.Report Date.formatDate("MMMM D, Y") == 
		today().formatDate("MMMM D, Y")).length() == 0, [button page])`

Android: Create the report only when the source period filter finds no existing report for this account. An empty formula result must not insert a blank report. No confirmation dialog is in the action list.
### Accounts / Withdrawal

Automation `7d132844-b64c-82c4-922e-193c76121789`. Parent `Accounts`. Status `active`. The button was not executed.

1. `modal_confirmation` no target database. Expression: `if(
	button page.Withdrawal Amount > button page.!Current Balance,
	"⚠️ withdrawal Amount " + "< " + button page.Withdrawal Amount.formatNumber("usd") + " >" + " greater than Account Balance \n Click 'Cancel'",
	if(
	button page.Withdrawal Amount.empty() or button page.Withdrawal Amount <= 0,
	"⚠️ Invalid withdrawal amount. Please enter a value greater than $0. \n Click 'Cancel'",
	"Do you want withdraw < " + button page.Withdrawal Amount + " > \n from < " + button page.account + " >"
)
)`
2. `create_page` target `Transactions / Database`. Expression: `if(
	button page.Withdrawal Amount > button page.!Current Balance or 
	button page.Withdrawal Amount <= 0,
	"".toNumber(),
	button page.Withdrawal Amount * -1
)`
3. `update_pages` no target database.

Android: Confirm. Reject an empty, non-positive, or over-balance amount before insert. The source create formula writes the amount as a negative number and uses now(). Then clear the input. Do not leave a withdrawal row if the write fails. The action list starts with a confirmation dialog.
### Accounts / Deposit

Automation `b2732844-b64c-8275-a3e4-99676844461a`. Parent `Accounts`. Status `active`. The button was not executed.

1. `modal_confirmation` no target database. Expression: `if(
	button page.Deposit Amount.empty() or button page.Deposit Amount <= 0,
	"⚠️ Invalid Deposit amount. Please enter a value greater than $0. \n Click 'Cancel'",
	"Do you want Deposit < " + button page.Deposit Amount.formatNumber("usd") + " > \n to < " + button page.account + " >"
)`
2. `create_page` target `Transactions / Database`. Expression: `if(
	button page.Deposit Amount <= 0,
	"".toNumber(),
	button page.Deposit Amount
)`
3. `update_pages` no target database.

Android: Confirm. Reject an empty or non-positive amount before insert. Insert one positive transaction dated now, linked to the account, then clear the amount input. Do not update a balance column independently of the transaction; balance formulas read the transactions. The action list starts with a confirmation dialog.
### Daily Reports / Daily Reports

Automation `b4d32844-b64c-8268-bfb7-19af278a478e`. Parent `Daily Reports`. Status `active`. The button was not executed.

1. `open_page` no target database.

Android: Open the existing target page. Do not create a record. No confirmation dialog is in the action list.
### Monthly Reports / Monthly Reports

Automation `81232844-b64c-83c5-95da-1954b8dfc698`. Parent `Monthly Reports`. Status `active`. The button was not executed.

1. `open_page` no target database.

Android: Open the existing target page. Do not create a record. No confirmation dialog is in the action list.
### Yearly Reports / Yearly Reports

Automation `73932844-b64c-83de-a677-197ff28f2a94`. Parent `Yearly Reports`. Status `active`. The button was not executed.

1. `open_page` no target database.

Android: Open the existing target page. Do not create a record. No confirmation dialog is in the action list.
### Habits / Done

Automation `d5b32844-b64c-82ad-a9a5-998d76477ea8`. Parent `Habits`. Status `active`. The button was not executed.

1. `create_page` target `Habits Records`. Expression: `now()`

Android: Create one Habits Records row with the current time, the habit relation, and the habit name. Do not toggle a boolean on the habit as a substitute. No confirmation dialog is in the action list.
### Habits / !Done

Automation `fe332844-b64c-8392-bf61-994d81e633d2`. Parent `Habits`. Status `active`. The button was not executed.

1. `update_pages` no target database.

Android: Remove this habit from today's habit-record relation. Do not delete the habit definition. No confirmation dialog is in the action list.
