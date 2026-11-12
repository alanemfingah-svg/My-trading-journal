# Button automation register

Evidence: signed-in `automation` and `automation_action` records. No button was executed. Actions are listed in `action_ids` order.

The six dashboard quick actions visible in the signed-in journal are Accounts, Models, New Trade, New Task, New Goal, and New Note. Settings and Streaks are not buttons on that page. The database buttons Deposit, Withdrawal, Save Today Report, Save Monthly Report, Save Yearly Report, Done, and !Done are separate properties.

## Sequences

### Accounts

Automation name: Accounts. Parent: 25432844-b64c-8203-b78d-013357578388. Trigger: button. Automation id: `be332844-b64c-8299-9a4b-19392f1ad494`.

1. `open_page`

### Models

Automation name: Models. Parent: c8432844-b64c-836c-a2cf-017116440eaa. Trigger: button. Automation id: `91c32844-b64c-8212-b066-998f88bca1c5`.

1. `open_page`

### New Trade

Automation name: New Trade. Parent: 10332844-b64c-83e7-b46f-01340bbad5ff. Trigger: button. Automation id: `64532844-b64c-83b4-9e7d-19b6f2ad74e0`.

1. `create_page` in Trades

2. `open_page`

### New Task

Automation name: New Task. Parent: 0cc32844-b64c-8386-a6de-819dd358736b. Trigger: button. Automation id: `59e32844-b64c-82c5-9749-9958e3f85c6a`.

1. `create_page` in Tasks DataBase

2. `open_page`

### New Goal

Automation name: New Goal. Parent: 69032844-b64c-839a-b3b3-01246cdedbed. Trigger: button. Automation id: `7ea32844-b64c-82e8-b4ba-1972fd5246a2`.

1. `create_page` in Goals Tracker

2. `open_page`

### New Note

Automation name: New Note. Parent: adc32844-b64c-830b-8d29-01fba9914acc. Trigger: button. Automation id: `acf32844-b64c-83d8-9f13-19ed4bc9c9f5`.

1. `create_page` in Notes

2. `open_page`

### Accounts / Save Yearly Report

Automation name: Save Report. Parent: Accounts. Trigger: button. Automation id: `0ed32844-b64c-83f6-b5de-195d474eba3d`.

1. `create_page` in Yearly Reports

```text
ifs(
	button page.Yearly Reports.filter(
	current.Report Created Time.formatDate("YYYY") == 
		today().formatDate("YYYY")).length() == 0, [button page])
```

### Accounts / Save Monthly Report

Automation name: Save Report. Parent: Accounts. Trigger: button. Automation id: `7e332844-b64c-82f9-bc68-198b8f329a41`.

1. `create_page` in Monthly Reports

```text
ifs(
	button page.Monthly Report.filter(
	current.Report Created Time.formatDate("YYYY-MM") == 
		today().formatDate("YYYY-MM")).length() == 0, [button page])
```

### Accounts / Save Today Report

Automation name: Save Report. Parent: Accounts. Trigger: button. Automation id: `6bb32844-b64c-8266-a846-99f81f2b55ed`.

1. `create_page` in Daily Reports

```text
ifs(
	button page.Daily Report.filter(
	current.Report Date.formatDate("MMMM D, Y") == 
		today().formatDate("MMMM D, Y")).length() == 0, [button page])
```

### Accounts / Withdrawal

Automation name: (none stored). Parent: Accounts. Trigger: button. Automation id: `7d132844-b64c-82c4-922e-193c76121789`.

1. `modal_confirmation`

```text
if(
	button page.Withdrawal Amount > button page.!Current Balance,
	"⚠️ withdrawal Amount " + "< " + button page.Withdrawal Amount.formatNumber("usd") + " >" + " greater than Account Balance \n Click 'Cancel'",
	if(
	button page.Withdrawal Amount.empty() or button page.Withdrawal Amount <= 0,
	"⚠️ Invalid withdrawal amount. Please enter a value greater than $0. \n Click 'Cancel'",
	"Do you want withdraw < " + button page.Withdrawal Amount + " > \n from < " + button page.account + " >"
)
)
```

2. `create_page` in Transactions / Database. Stored fields: `Type` is the text `Withdrawal`, `Account` is the page that started the button, `Date` is `now()`, and `Amount` is the formula below.

```text
if(
	button page.Withdrawal Amount > button page.!Current Balance or 
	button page.Withdrawal Amount <= 0,
	"".toNumber(),
	button page.Withdrawal Amount * -1
)
```

```text
now()
```

3. `update_pages` — clears `Withdrawal Amount` on the account page that started the button.

### Accounts / Deposit

Automation name: (none stored). Parent: Accounts. Trigger: button. Automation id: `b2732844-b64c-8275-a3e4-99676844461a`.

1. `modal_confirmation`

```text
if(
	button page.Deposit Amount.empty() or button page.Deposit Amount <= 0,
	"⚠️ Invalid Deposit amount. Please enter a value greater than $0. \n Click 'Cancel'",
	"Do you want Deposit < " + button page.Deposit Amount.formatNumber("usd") + " > \n to < " + button page.account + " >"
)
```

2. `create_page` in Transactions / Database. Stored fields: `Type` is the text `Deposit`, `Account` is the page that started the button, `Date` is `now()`, and `Amount` is the formula below.

```text
if(
	button page.Deposit Amount <= 0,
	"".toNumber(),
	button page.Deposit Amount
)
```

```text
now()
```

3. `update_pages` — clears `Deposit Amount` on the account page that started the button.

### Daily Reports / Daily Reports

Automation name: (none stored). Parent: Daily Reports. Trigger: button. Automation id: `b4d32844-b64c-8268-bfb7-19af278a478e`.

1. `open_page`

### Monthly Reports / Monthly Reports

Automation name: (none stored). Parent: Monthly Reports. Trigger: button. Automation id: `81232844-b64c-83c5-95da-1954b8dfc698`.

1. `open_page`

### Yearly Reports / Yearly Reports

Automation name: (none stored). Parent: Yearly Reports. Trigger: button. Automation id: `73932844-b64c-83de-a677-197ff28f2a94`.

1. `open_page`

### Habits / Done

Automation name: ✅. Parent: Habits. Trigger: button. Automation id: `d5b32844-b64c-82ad-a9a5-998d76477ea8`.

1. `create_page` in Habits Records. Stored values: `Date` is `now()`, `Name` is the habit name, and the `Habits` relation is the page that started the button.

```text
now()
```

```text
button page.Name
```

### Habits / !Done

Automation name: ❌. Parent: Habits. Trigger: button. Automation id: `fe332844-b64c-8392-bf61-994d81e633d2`.

1. `update_pages` — finds Habits Records whose `Date` is the surrounding day and removes the current habit from the `Habits` relation.
