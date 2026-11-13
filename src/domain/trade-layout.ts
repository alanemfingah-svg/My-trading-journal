export const TRADE_COLLECTION_ID = "ae732844-b64c-83ac-bc3d-877f1583856a";

export const journalSections = ["context", "execution", "risk", "performance"] as const;
export type JournalSection = (typeof journalSections)[number];

export type TradeFieldKind = "title" | "status" | "select" | "decimal" | "date-range" | "relation" | "formula" | "system" | "file";

export type TradeField = {
  readonly propertyId: string;
  readonly name: string;
  readonly section: JournalSection;
  readonly kind: TradeFieldKind;
  readonly column: string | null;
  readonly editable: boolean;
  readonly options?: readonly string[];
  readonly targetTable?: string;
  readonly labelColumn?: string;
  readonly junction?: {
    readonly table: string;
    readonly tradeSide: "source_id" | "target_id";
  };
};

export const tradeFields: readonly TradeField[] = [
  { propertyId: "lP{z", name: "Bias", section: "context", kind: "relation", column: "bias", editable: true, targetTable: "bias", labelColumn: "name" },
  { propertyId: "tN>j", name: "Session", section: "context", kind: "relation", column: "session", editable: true, targetTable: "market_sessions", labelColumn: "session" },
  { propertyId: "BTWG", name: "News Impact", section: "context", kind: "relation", column: "news_impact", editable: true, targetTable: "news_impact", labelColumn: "level" },
  { propertyId: "`snr", name: "Market Conditions", section: "context", kind: "relation", column: null, editable: true, targetTable: "market_conditions", labelColumn: "condition", junction: { table: "trades__market_conditions", tradeSide: "source_id" } },
  { propertyId: "QzM=", name: "Confluences", section: "context", kind: "relation", column: null, editable: true, targetTable: "confluences", labelColumn: "name", junction: { table: "confluences__live_trades", tradeSide: "target_id" } },
  { propertyId: "PqI~", name: "Key Levels", section: "context", kind: "relation", column: null, editable: true, targetTable: "key_levels", labelColumn: "key_level", junction: { table: "key_levels__live_trades", tradeSide: "target_id" } },
  { propertyId: "@@T~", name: "Psychology Tracker", section: "context", kind: "relation", column: null, editable: true, targetTable: "psychology_tracker", labelColumn: "day", junction: { table: "trades__psychology_tracker", tradeSide: "source_id" } },
  { propertyId: "title", name: "Trade", section: "execution", kind: "title", column: "trade", editable: true },
  { propertyId: "G;>P", name: "Status", section: "execution", kind: "status", column: "status", editable: true, options: ["Open", "Closed"] },
  { propertyId: "Dj<V", name: "Account", section: "execution", kind: "relation", column: "account", editable: true, targetTable: "trading_accounts", labelColumn: "account" },
  { propertyId: "paAz", name: "Symbol", section: "execution", kind: "relation", column: "symbol", editable: true, targetTable: "symbols", labelColumn: "name" },
  { propertyId: "peir", name: "Model", section: "execution", kind: "relation", column: "model", editable: true, targetTable: "models", labelColumn: "model" },
  { propertyId: "Byrj", name: "Position", section: "execution", kind: "select", column: "position", editable: true, options: ["Buy", "Sell"] },
  { propertyId: "n]~]", name: "Entry / Exit Date", section: "execution", kind: "date-range", column: "entry_exit_date", editable: true },
  { propertyId: "Tcs_", name: "Order Type", section: "execution", kind: "relation", column: "order_type", editable: true, targetTable: "trading_order_types", labelColumn: "type" },
  { propertyId: "`}wz", name: "Entry TimeFrame", section: "execution", kind: "relation", column: "entry_timeframe", editable: true, targetTable: "time_frames", labelColumn: "timeframe" },
  { propertyId: "v}La", name: "Entry Signal", section: "execution", kind: "relation", column: null, editable: true, targetTable: "entry_signal", labelColumn: "name", junction: { table: "trades__entry_signal", tradeSide: "source_id" } },
  { propertyId: "UtLc", name: "Entry Performance", section: "execution", kind: "relation", column: "entry_performance", editable: true, targetTable: "entry_performance", labelColumn: "entry" },
  { propertyId: "jGck", name: "Type of Trade", section: "execution", kind: "relation", column: "type_of_trade", editable: true, targetTable: "types_of_trades", labelColumn: "trade_type" },
  { propertyId: "GnHd", name: "Setup Grade", section: "execution", kind: "relation", column: "setup_grade", editable: true, targetTable: "setup_grade", labelColumn: "setup_grade" },
  { propertyId: "TV^>", name: "Created time", section: "execution", kind: "system", column: "created_time", editable: false },
  { propertyId: "\\D[_", name: "ID", section: "execution", kind: "system", column: "id_2", editable: false },
  { propertyId: "ky{}", name: "% Risk", section: "risk", kind: "decimal", column: "risk", editable: true },
  { propertyId: "XsFQ", name: "S/L Pips", section: "risk", kind: "decimal", column: "s_l_pips", editable: true },
  { propertyId: "mufL", name: "SL Management", section: "risk", kind: "relation", column: null, editable: true, targetTable: "sl_management", labelColumn: "sl", junction: { table: "trades__sl_management", tradeSide: "source_id" } },
  { propertyId: "PQkl", name: "TP Management", section: "risk", kind: "relation", column: null, editable: true, targetTable: "tp_management", labelColumn: "tp", junction: { table: "tp_management__live_trades", tradeSide: "target_id" } },
  { propertyId: "jmBO", name: "Max RR reached", section: "risk", kind: "decimal", column: "max_rr_reached", editable: true },
  { propertyId: "x?vM", name: "Gross PnL", section: "performance", kind: "decimal", column: "gross_pnl", editable: true },
  { propertyId: "b^>n", name: "Fees", section: "performance", kind: "decimal", column: "fees", editable: true },
  { propertyId: "}u<f", name: "Net PnL", section: "performance", kind: "formula", column: "net_pnl", editable: false },
  { propertyId: "MB>A", name: "Actual RR achieved: W(+1), L(-1), BE(0)", section: "performance", kind: "decimal", column: "actual_rr_achieved_w_1_l_1_be_0", editable: true },
  { propertyId: "[SUI", name: "Outcome", section: "performance", kind: "formula", column: "outcome", editable: false },
  { propertyId: "f<cg", name: "#Duration in Minutes", section: "performance", kind: "formula", column: "duration_in_minutes", editable: false },
  { propertyId: "E=FZ", name: "#Day", section: "performance", kind: "formula", column: "day", editable: false },
  { propertyId: "wAqT", name: "#Month", section: "performance", kind: "formula", column: "month", editable: false },
  { propertyId: "i_~`", name: "#Year", section: "performance", kind: "formula", column: "year", editable: false },
  { propertyId: "A:BQ", name: "#Hour", section: "performance", kind: "formula", column: "hour", editable: false },
  { propertyId: "vb>f", name: "Backtest?", section: "performance", kind: "formula", column: "backtest", editable: false },
  { propertyId: "^g{[", name: "Mistakes", section: "performance", kind: "relation", column: null, editable: true, targetTable: "trade_mistakes", labelColumn: "mistake", junction: { table: "trade_mistakes__live_trades", tradeSide: "target_id" } },
  { propertyId: "^{DJ", name: "Trade Mistakes STATS", section: "performance", kind: "relation", column: null, editable: true, targetTable: "trade_mistakes", labelColumn: "mistake", junction: { table: "trade_mistakes__trades_stats", tradeSide: "target_id" } },
  { propertyId: "{:~j", name: "Bias Review", section: "performance", kind: "relation", column: null, editable: true, targetTable: "bias_review", labelColumn: "name", junction: { table: "trades__bias_review", tradeSide: "source_id" } },
  { propertyId: "Vv_p", name: "LeaderBoard", section: "performance", kind: "relation", column: null, editable: true, targetTable: "leaderboard", labelColumn: "name", junction: { table: "trades__leaderboard", tradeSide: "source_id" } },
  { propertyId: "Jvg@", name: "Weekly Report", section: "performance", kind: "relation", column: "weekly_report", editable: true, targetTable: "weekly_report", labelColumn: "name" },
  { propertyId: "DUhU", name: "Screenshots", section: "performance", kind: "file", column: null, editable: true },
];

export const ACCOUNTS_COLLECTION_ID = "3f532844-b64c-8360-8457-078c86896fbc";

export const reviewFields = [
  { column: "instrument_thesis", label: "Instrument or fundamental thesis", group: "context" },
  { column: "market_sentiment", label: "Market sentiment as observed", group: "context" },
  { column: "sentiment_alignment", label: "Did sentiment support or contradict the thesis?", group: "context" },
  { column: "bias_alignment", label: "Was the thesis consistent with the bias?", group: "performance" },
  { column: "momentum", label: "Was there momentum at entry?", group: "performance" },
  { column: "entry_quality", label: "Was the entry forced?", group: "performance" },
  { column: "stop_placement", label: "Was the stop consistent with structure and movement?", group: "performance" },
  { column: "market_movement", label: "How did the market develop afterwards?", group: "performance" },
  { column: "plan_compliance", label: "Was the planned risk respected and the trade managed to plan?", group: "performance" },
  { column: "take_profit_logic", label: "How was the target handled?", group: "performance" },
  { column: "emotional_response", label: "Did emotions change the execution?", group: "performance" },
  { column: "process_mistake", label: "What specifically went well or went wrong?", group: "performance" },
  { column: "lesson_learned", label: "What should be repeated, and what should change?", group: "performance" },
  { column: "corrective_action", label: "What corrective action will be taken?", group: "performance" },
  { column: "review_timing", label: "When was this review written?", group: "performance" },
] as const;

export type ReviewColumn = (typeof reviewFields)[number]["column"];
