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

export type LocalGroup = "day" | "account" | "model" | "symbol" | "session" | "timeframe" | "position" | "trade-type" | "order-type" | "title" | "none";
export type LocalMeasure = "count" | "net" | "marker-sum" | "max-rr-sum" | "none";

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
  readonly status: "renderable" | "unavailable";
  readonly reason: string;
};

const groups: Record<string, LocalGroup> = {
  "n]~]": "day",
  "Dj<V": "account",
  peir: "model",
  paAz: "symbol",
  "tN>j": "session",
  "`}wz": "timeframe",
  Byrj: "position",
  jGck: "trade-type",
  "Tcs_": "order-type",
  title: "title",
};

const singleColumns = new Set(["Dj<V", "peir", "paAz", "tN>j", "`}wz", "Byrj", "jGck", "Tcs_", "title", "n]~]"]);

export function mapSourceChart(view: SourceView): ChartSourceSpec {
  const chart = view.chart ?? null;
  const aggregation = chart?.dataConfig?.aggregationConfig?.aggregation;
  const groupProperty = chart?.dataConfig?.groupBy?.property ?? null;
  const measureProperty = aggregation?.property ?? chart?.dataConfig?.valueProperty ?? null;
  const aggregator = aggregation?.aggregator ?? null;
  const stackProperty = chart?.dataConfig?.aggregationConfig?.stackOptions?.groupBy?.property ?? null;
  const sourceType = chart?.type ?? "unknown";
  const filters = view.filters ?? [];
  const base = {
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
    localGroup: groups[groupProperty ?? ""] ?? "none",
    localMeasure: "none" as LocalMeasure,
    renderer: "none" as ChartSourceSpec["renderer"],
    status: "unavailable" as const,
    reason: "",
  };

  if (view.database === "FinanceTracker / Accounts" || measureProperty === "RJAH") {
    return { ...base, reason: "Current Balance (RJAH) belongs to Finance Tracker. The dollar format is display only, and no currency is stored, so the sum is not drawn." };
  }
  if (measureProperty === "=mCk" || chart?.dataConfig?.type === "results_reducer") {
    return { ...base, reason: "The source value is the %Win Rate formula =mCk. Its Notion percent formatting is not verified, so this chart is not drawn from that formula." };
  }
  if (filters.length > 0) {
    const detail = filters.map((entry) => {
      const filter = entry as { filter?: { filter?: { operator?: string; value?: { type?: string } }; property?: string } };
      const operator = filter.filter?.filter?.operator ?? "unknown-operator";
      const property = filter.filter?.property ?? "unknown-property";
      const valueType = filter.filter?.filter?.value?.type ?? "no-value";
      return `${property} ${operator} (${valueType})`;
    }).join("; ");
    return { ...base, reason: `${view.name ?? view.id} keeps its source filters and does not apply them. No verified target page id is present: ${detail}.` };
  }
  if (view.database !== "Trades") {
    return { ...base, reason: "This chart is not on the Trades collection. No rows were invented for its database." };
  }
  if (stackProperty && stackProperty !== "Dj<V") {
    return { ...base, reason: `The stack property ${stackProperty} is preserved and is not a verified single-value column.` };
  }
  if (groupProperty && !singleColumns.has(groupProperty)) {
    return { ...base, reason: `The group property ${groupProperty} is preserved. A many-valued relation would count one trade more than once, so the chart is not drawn.` };
  }
  let localMeasure: LocalMeasure = "none";
  if (aggregator === "count") localMeasure = "count";
  else if (aggregator === "sum" && measureProperty === "}u<f") localMeasure = "net";
  else if (aggregator === "sum" && measureProperty === "MB>A") localMeasure = "marker-sum";
  else if (aggregator === "sum" && measureProperty === "jmBO") localMeasure = "max-rr-sum";
  if (localMeasure === "none" || base.localGroup === "none") {
    return { ...base, localMeasure, reason: "The source aggregation or group is missing from the export, so no series is invented." };
  }
  const renderer = sourceType === "line" ? "line" : localMeasure === "count" && sourceType === "donut" ? "donut" : "bar";
  const signed = localMeasure !== "count" && sourceType === "donut" ? " Source type is donut. Signed values are drawn as bars so a loss stays visible." : "";
  return {
    ...base,
    localMeasure,
    renderer,
    status: "renderable",
    reason: `Local ${localMeasure} by ${base.localGroup}. Net PnL is Gross PnL minus Fees when both operands exist.${signed}`,
  };
}
