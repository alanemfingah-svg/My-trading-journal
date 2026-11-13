export const TRADE_COLLECTION_ID = "ae732844-b64c-83ac-bc3d-877f1583856a";

export const tradeFormulaSource = [
  {
    "propertyId": "A:BQ",
    "property": "#Hour",
    "expression": "formatDate(Entry / Exit Date, \"H\")"
  },
  {
    "propertyId": "E=FZ",
    "property": "#Day",
    "expression": "formatDate(Entry / Exit Date, \"dddd\")"
  },
  {
    "propertyId": "[SUI",
    "property": "Outcome",
    "expression": "ifs(\n\tActual RR achieved: W(+1), L(-1), BE(0) > 0 and \n\tActual RR achieved: W(+1), L(-1), BE(0) / Max RR reached >= 0.9, \n\t\tstyle(\"🚀 Maximum Profit!\",\"green,green_background,c\"),\n\t\n\tActual RR achieved: W(+1), L(-1), BE(0) > 0 and \n\tActual RR achieved: W(+1), L(-1), BE(0) / Max RR reached >= 0.6,\n\t\tstyle(\"✅ Great Exit!\",\"green,green_background,c\"),\n\t\n\tActual RR achieved: W(+1), L(-1), BE(0) > 0,\n\t\tstyle(\"💰 Profit Taken\",\"green,green_background,c\"),\n\n\tActual RR achieved: W(+1), L(-1), BE(0) < 0 and Max RR reached > 0,\n\t\tstyle(\"💔 Winning Trade Turned Loser\",\"red,red_background,c\"),\n\t\n\tActual RR achieved: W(+1), L(-1), BE(0) < 0,\n\t\tstyle(\"🔴 Loss, Review Setup\",\"red,red_background,c\"),\n\n\tActual RR achieved: W(+1), L(-1), BE(0) == 0 and Max RR reached > 0 and Net PnL < 0,\n\t\tstyle(\"⚠️ Winner to BE but Fees Lost\",\"orange,orange_background,c\"),\n\n\tActual RR achieved: W(+1), L(-1), BE(0) == 0 and Max RR reached > 0 and Net PnL >= 0,\n\t\tstyle(\"🟡 Winner to Breakeven\",\"yellow,yellow_background,c\"),\n\n\tActual RR achieved: W(+1), L(-1), BE(0) == 0 and Max RR reached == 0 and Net PnL < 0,\n\t\tstyle(\"⚠️ Breakeven but Fees Lost\",\"orange,orange_background,c\"),\n\n\tstyle(\"🔵 Capital Protected\",\"blue,blue_background,c\")\n)"
  },
  {
    "propertyId": "f<cg",
    "property": "#Duration in Minutes",
    "expression": "dateBetween(Entry / Exit Date.dateEnd(), Entry / Exit Date.dateStart(), \"minutes\")"
  },
  {
    "propertyId": "i_~`",
    "property": "#Year",
    "expression": "formatDate(Entry / Exit Date, \"Y\")"
  },
  {
    "propertyId": "vb>f",
    "property": "Backtest?",
    "expression": "Account.map(current.Type).format() == \"Backtest\""
  },
  {
    "propertyId": "wAqT",
    "property": "#Month",
    "expression": "formatDate(Entry / Exit Date, \"MMMM\")"
  },
  {
    "propertyId": "}u<f",
    "property": "Net PnL",
    "expression": "Gross PnL-Fees"
  }
] as const;
