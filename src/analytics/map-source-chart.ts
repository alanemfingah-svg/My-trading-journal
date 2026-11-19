export type SourceView = {
  readonly id: string;
  readonly name: string | null;
  readonly type: string;
  readonly collectionId?: string | null;
  readonly database?: string | null;
  readonly filters?: readonly unknown[];
  readonly chart?: {
    readonly type?: string;
    readonly dataConfig?: {
      readonly type?: string;
      readonly groupBy?: { readonly type?: string; readonly property?: string; readonly groupBy?: string };
      readonly aggregationConfig?: {
        readonly aggregation?: { readonly property?: string; readonly aggregator?: string };
        readonly stackOptions?: { readonly groupBy?: { readonly property?: string } };
      };
      readonly valueProperty?: string;
    };
    readonly chartFormat?: { readonly axisCumulative?: boolean };
  } | null;
};

export type LocalGroup =
  | "day" | "week" | "month" | "weekday" | "hour" | "account" | "model" | "symbol" | "session" | "timeframe"
  | "position" | "trade-type" | "order-type" | "title" | "news" | "confluence" | "key-level"
  | "entry-signal" | "market-condition" | "sl" | "tp" | "finance-account" | "none";

export type LocalMeasure = "count" | "net" | "marker-sum" | "max-rr-sum" | "win-rate" | "finance-balance" | "none";

export type ChartSourceSpec = {
  readonly id: string;
  readonly name: string | null;
  readonly database: string | null;
  readonly collectionId: string | null;
  readonly sourceType: string;
  readonly filters: readonly unknown[];
  readonly groupProperty: string | null;
  readonly measureProperty: string | null;
  readonly aggregator: string | null;
  readonly stackProperty: string | null;
  readonly cumulative: boolean;
  readonly renderer: "bar" | "line" | "donut" | "none";
  readonly localGroup: LocalGroup;
  readonly localMeasure: LocalMeasure;
  readonly localFilter: "none" | "exclude-open";
  readonly relationScope: "none" | "require-account-and-model";
  readonly roundDigits: 2 | 3 | null;
  readonly adaptation: string;
  readonly dependsOn: readonly string[];
  readonly status: "renderable" | "unavailable";
  readonly reason: string;
};

const groups: Record<string, LocalGroup> = {
  "n]~]": "day",
  "E=FZ": "weekday",
  "A:BQ": "hour",
  "Dj<V": "account",
  peir: "model",
  paAz: "symbol",
  "tN>j": "session",
  "`}wz": "timeframe",
  Byrj: "position",
  jGck: "trade-type",
  "Tcs_": "order-type",
  title: "title",
  BTWG: "news",
  "QzM=": "confluence",
  "PqI~": "key-level",
  "v}La": "entry-signal",
  "`snr": "market-condition",
  mufL: "sl",
  PQkl: "tp",
};

const lookupGroups: Record<string, LocalGroup> = {
  Accounts: "account",
  Models: "model",
  Symbols: "symbol",
  "Types of Trades": "trade-type",
  "Market Sessions": "session",
  "Time Frames": "timeframe",
  Confluences: "confluence",
  "Key Levels": "key-level",
  "Entry Signal": "entry-signal",
  "Trading Order Types": "order-type",
  "SL Management": "sl",
  "TP Management": "tp",
  "Market Conditions": "market-condition",
};

function pageIdPresent(value: unknown): boolean {
  return /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(JSON.stringify(value ?? null));
}

function filterParts(filters: readonly unknown[]) {
  return filters.map((entry) => {
    const filter = entry as { filter?: { filter?: { operator?: string; value?: unknown }; property?: string } };
    return {
      property: filter.filter?.property ?? "unknown-property",
      operator: filter.filter?.filter?.operator ?? "unknown-operator",
      value: filter.filter?.filter?.value,
    };
  });
}

function chooseRenderer(sourceType: string, measure: LocalMeasure): ChartSourceSpec["renderer"] {
  if (sourceType === "line") return "line";
  if (sourceType === "donut" && measure === "count") return "donut";
  return "bar";
}

function dependencies(group: LocalGroup, measure: LocalMeasure): readonly string[] {
  const entities = new Set<string>(["trades"]);
  if (measure === "finance-balance") return ["finance_accounts", "finance_incomes", "finance_expenses", "finance_transfers"];
  if (measure === "net" || measure === "win-rate" || measure === "marker-sum" || measure === "max-rr-sum") entities.add("trades");
  if (group === "account" || measure === "win-rate") entities.add("trading_accounts");
  if (group === "model") entities.add("models");
  if (group === "symbol") entities.add("symbols");
  if (group === "session") entities.add("market_sessions");
  if (group === "timeframe") entities.add("time_frames");
  if (group === "confluence") entities.add("confluences");
  if (group === "key-level") entities.add("key_levels");
  if (group === "entry-signal") entities.add("entry_signal");
  if (group === "market-condition") entities.add("market_conditions");
  if (group === "sl") entities.add("sl_management");
  if (group === "tp") entities.add("tp_management");
  if (group === "news") entities.add("news_impact");
  entities.add("backtest_trade_link");
  return [...entities];
}

export function mapSourceChart(view: SourceView): ChartSourceSpec {
  const chart = view.chart ?? null;
  const aggregation = chart?.dataConfig?.aggregationConfig?.aggregation;
  const groupProperty = chart?.dataConfig?.groupBy?.property ?? null;
  const measureProperty = aggregation?.property ?? chart?.dataConfig?.valueProperty ?? null;
  const aggregator = aggregation?.aggregator ?? null;
  const stackProperty = chart?.dataConfig?.aggregationConfig?.stackOptions?.groupBy?.property ?? null;
  const sourceType = chart?.type ?? "unknown";
  const filters = view.filters ?? [];
  const parts = filterParts(filters);
  const localFilter = parts.some((part) => part.property === "G;>P" && part.operator === "status_is_not") ? "exclude-open" : "none";
  const relationScope = parts.some((part) => (part.property === "Dj<V" || part.property === "peir") && part.operator === "relation_contains" && !pageIdPresent(part.value))
    ? "require-account-and-model"
    : "none";
  const lookup = lookupGroups[view.database ?? ""] ?? null;
  const finance = view.database === "FinanceTracker / Accounts" || measureProperty === "RJAH";
  const winRate = !finance && (measureProperty === "=mCk" || chart?.dataConfig?.type === "results_reducer" || (lookup !== null && view.database !== "Trades"));
  const dateGrain = chart?.dataConfig?.groupBy?.groupBy;
  let localGroup = groups[groupProperty ?? ""] ?? "none";
  if (localGroup === "day" && dateGrain === "week") localGroup = "week";
  if (localGroup === "day" && dateGrain === "month") localGroup = "month";
  let localMeasure: LocalMeasure = "none";
  let roundDigits: 2 | 3 | null = null;
  const adaptations: string[] = [];

  if (finance) {
    localGroup = "finance-account";
    localMeasure = "finance-balance";
    adaptations.push("RJAH is initial amount plus incomes minus expenses plus transfers in minus transfers out. The dollar format is display only. The current_balance cache is not read. An empty account stays empty. This is not trading Net PnL.");
  } else if (winRate) {
    localGroup = lookup ?? (localGroup === "none" ? "account" : localGroup);
    localMeasure = "win-rate";
    roundDigits = measureProperty === "=mCk" || view.database === "Accounts" ? 2 : 3;
    adaptations.push("Source win rate: closed trades whose Actual RR marker is not zero; a marker above zero is a win. =mCk rounds to two decimals of the ratio; lookup charts round to three. The Setting display toggle is the Live, Run, or Backtest? population. This is not the exact-marker-1 win rate and not exact Notion parity.");
  } else if (aggregator === "count") localMeasure = "count";
  else if (aggregator === "sum" && measureProperty === "}u<f") localMeasure = "net";
  else if (aggregator === "sum" && measureProperty === "MB>A") localMeasure = "marker-sum";
  else if (aggregator === "sum" && measureProperty === "jmBO") localMeasure = "max-rr-sum";

  if (localFilter === "exclude-open") adaptations.push("Status Open is excluded. The source In progress group is adapted to the stored Open status.");
  if (relationScope === "require-account-and-model") adaptations.push("The exported relation_contains filter has no page id. The chart requires an account and a model. A selected account or model on the screen is the current-page target. The filter is not dropped.");
  if (localGroup === "hour") adaptations.push("Hour is computed only when the entry date contains a time. A date-only trade is excluded rather than placed at hour 0.");
  if (localGroup === "week") adaptations.push("Week buckets use the ISO week of the stored civil date. The Notion timezone is unknown, so this is not exact Notion week parity.");
  if (localGroup === "month") adaptations.push("Month buckets use the civil year and month of the stored date.");
  if (localGroup === "weekday") adaptations.push("Weekday uses the stored civil date. The Notion timezone remains unknown.");
  if (["confluence", "key-level", "entry-signal", "market-condition", "sl", "tp"].includes(localGroup)) {
    adaptations.push("A trade linked to several values contributes its measure to each value. Those groups are not added into one total.");
  }
  if (stackProperty && stackProperty !== "Dj<V") adaptations.push(`Stack property ${stackProperty} stays in the spec and is not split.`);
  if (localMeasure === "net") adaptations.push("Net PnL is Gross PnL minus Fees when both operands exist. Amounts with no stored currency are summed and are not given an invented code. Two explicit currencies are not summed, and an unlabeled amount is not added to an explicit currency. The formula cache is not read.");
  if (localMeasure !== "count" && sourceType === "donut") adaptations.push("The source type remains donut. Signed values are drawn as bars so a negative value stays visible.");
  if (localMeasure === "none" || localGroup === "none") adaptations.push("The source group or measure could not be mapped. The chart draws an explicit empty state and does not invent a series.");

  const adaptation = adaptations.join(" ");
  return {
    id: view.id,
    name: view.name,
    database: view.database ?? null,
    collectionId: view.collectionId ?? null,
    sourceType,
    filters,
    groupProperty,
    measureProperty,
    aggregator,
    stackProperty,
    cumulative: chart?.chartFormat?.axisCumulative === true,
    localGroup,
    localMeasure,
    localFilter,
    relationScope,
    roundDigits,
    adaptation,
    dependsOn: dependencies(localGroup, localMeasure),
    renderer: chooseRenderer(sourceType, localMeasure),
    status: "renderable",
    reason: adaptation || `Local ${localMeasure} by ${localGroup}.`,
  };
}

export function chartsAffectedBy(charts: readonly ChartSourceSpec[], table: string): ChartSourceSpec[] {
  return charts.filter((chart) => chart.dependsOn.includes(table) || (table === "trades" && chart.localMeasure !== "finance-balance"));
}
