# Formula engine specification

The Android formula engine evaluates the 423 recovered Notion expressions. It does not execute them with `eval`, `Function`, or any other dynamic JavaScript evaluator.

Evidence for the expressions: `[AUDIT EXPORT]` from `formula2.code`, except `Trading / Research / !p`, whose missing token was rechecked live on 2026-11-13. `[DIRECTLY VERIFIED IN NOTION UI]`.

## Architecture

`[TECHNICAL RECOMMENDATION]` Use a hybrid engine:

1. Preserve the original expression string on the source-property map.
2. Parse it into a typed abstract syntax tree with an explicit Notion-formula grammar.
3. Interpret that tree in TypeScript.
4. Evaluate money, risk, RR, prices, and PnL with the foundation `Decimal` type and store canonical decimal text.
5. Hand-written TypeScript functions are allowed only as the implementations of named Notion functions (`dateBetween`, `formatDate`, `lets`), not as silent replacements of a source expression.
6. `style(...)` returns a display payload. Analytics read the unstyled number or text underneath.

This is a constrained interpreter plus a small set of native function implementations. It is not a string of generated JavaScript.

## Semantics the interpreter must preserve

- Property tokens resolve by collection id plus property id. An unqualified name is never the identity. Revision 03-R recorded this in `exports/formula-dependencies.json`.
- `empty(0)`, `empty("")`, and `empty([])` are true. A stored zero is empty when a formula calls `empty()`. A blank value does not become zero unless the expression says so. Other functions have no documented null result. `[PARTIALLY KNOWN]`
- `ifs` and `if` keep source branch order.
- Relations use `map`, `filter`, `flat`, and `first` over linked rows. `map` exposes `current` and a zero-based `index`.
- Dates use the source unit strings, including `"minutes"` and `"dddd"`. `week()` is the ISO week. `day()` is Monday=1 through Sunday=7 and is not `#Day`.
- The workspace timezone was not read. Date display stays unresolved until an explicit zone is chosen.
- `style`, `format`, `formatDate`, and `formatNumber` are display text. A styled string is never summed.
- `sqrt`, `mean`, `median`, and division are not exact-decimal money operations. Money stays on the foundation `Decimal` type.

## Critical Trades formulas

These expressions are copied from the catalog. They are the source of truth.

### Net PnL

Property `}u<f`. Result type number.

```
Gross PnL-Fees
```

### Backtest?

Property `vb>f`. Result type checkbox. There is no separate stored backtest flag.

```
Account.map(current.Type).format() == "Backtest"
```

The account type option that satisfies this comparison is the stored value `Backtest`.

### #Day

Property `E=FZ`. Result type text. This is the weekday name, not the day of the month.

```
formatDate(Entry / Exit Date, "dddd")
```

### #Duration in Minutes

Property `f<cg`. Result type number.

```
dateBetween(Entry / Exit Date.dateEnd(), Entry / Exit Date.dateStart(), "minutes")
```

### Outcome

Property `[SUI`. Result type text. Outcome is this formula. It is not the manual property `Actual RR achieved: W(+1), L(-1), BE(0)`.

```
ifs(
	Actual RR achieved: W(+1), L(-1), BE(0) > 0 and 
	Actual RR achieved: W(+1), L(-1), BE(0) / Max RR reached >= 0.9, 
		style("🚀 Maximum Profit!","green,green_background,c"),
	
	Actual RR achieved: W(+1), L(-1), BE(0) > 0 and 
	Actual RR achieved: W(+1), L(-1), BE(0) / Max RR reached >= 0.6,
		style("✅ Great Exit!","green,green_background,c"),
	
	Actual RR achieved: W(+1), L(-1), BE(0) > 0,
		style("💰 Profit Taken","green,green_background,c"),

	Actual RR achieved: W(+1), L(-1), BE(0) < 0 and Max RR reached > 0,
		style("💔 Winning Trade Turned Loser","red,red_background,c"),
	
	Actual RR achieved: W(+1), L(-1), BE(0) < 0,
		style("🔴 Loss, Review Setup","red,red_background,c"),

	Actual RR achieved: W(+1), L(-1), BE(0) == 0 and Max RR reached > 0 and Net PnL < 0,
		style("⚠️ Winner to BE but Fees Lost","orange,orange_background,c"),

	Actual RR achieved: W(+1), L(-1), BE(0) == 0 and Max RR reached > 0 and Net PnL >= 0,
		style("🟡 Winner to Breakeven","yellow,yellow_background,c"),

	Actual RR achieved: W(+1), L(-1), BE(0) == 0 and Max RR reached == 0 and Net PnL < 0,
		style("⚠️ Breakeven but Fees Lost","orange,orange_background,c"),

	style("🔵 Capital Protected","blue,blue_background,c")
)
```

### Actual RR

`Actual RR achieved: W(+1), L(-1), BE(0)` is a manual number property, id `MB>A`. The schema stores no option list and no restriction to -1, 0, and 1. The words in the property name are a label. They are not a check constraint.

## Unresolved expression

`Trading / Research / !p`, property id `Ax[v`:

```
ifs([~DIU]=="🔥 High",3,[~DIU]=="⭐ Medium",2,[~DIU]=="🤔 Low",1,0)
```

`~DIU` is absent from the live schema. Direction (`qkpT`) is Buy or Sell and is not a substitute. Status remains `SOURCE_VERIFIED_WITH_UNRESOLVED_REFERENCE`.

## Drawdown

The Advance Report drawdown expression in the catalog is the source. Do not replace it with a generic trading drawdown formula. The implementation reads that expression from `exports/formula-catalog.json`.

## Functions

`exports/formula-function-inventory.json` lists every function name that remains after property names containing parentheses are removed. `style` is presentation. `sqrt` occurs twice and is arithmetic. Each function needs a compatibility test before the formula that uses it is accepted.
