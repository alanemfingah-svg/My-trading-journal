import { Decimal } from "decimal.js";

import { canonicalize } from "../calculations/decimal";
import {
  averageSigned,
  classCounts,
  cumulativeNet,
  expectancy,
  extremeTrade,
  monetaryDrawdown,
  netSum,
  profitFactor,
  strictDecimal,
  winRate,
  type BacktestSample,
} from "../domain/backtest-metrics";
import type { ChartSourceSpec, LocalGroup } from "./map-source-chart";
import { calendarBucket, withinPeriod, type TimeGrain } from "./periods";
import type { TradeFact } from "./population";

export type SeriesStatus = "available" | "partial" | "empty" | "unavailable" | "invalid" | "insufficient_data";

export type SeriesPoint = {
  readonly id: string;
  readonly label: string;
  readonly value: string | null;
  readonly currency: string | null;
};

export type DrawnSeries = {
  readonly id: string;
  readonly label: string;
  readonly points: readonly SeriesPoint[];
};

export type ChartData = {
  readonly status: SeriesStatus;
  readonly message: string;
  readonly unit: "count" | "money" | "marker" | "ratio";
  readonly series: readonly DrawnSeries[];
  readonly included: number;
  readonly excluded: number;
};

export type PopulationReport = {
  readonly trades: number;
  readonly open: number;
  readonly closed: number;
  readonly wins: number;
  readonly losses: number;
  readonly breakEven: number;
  readonly unclassified: number;
  readonly absent: number;
  readonly winRate: ReturnType<typeof winRate>;
  readonly net: ReturnType<typeof netSum>;
  readonly profitFactor: ReturnType<typeof profitFactor>;
  readonly expectancy: ReturnType<typeof expectancy>;
  readonly averageGain: ReturnType<typeof averageSigned>;
  readonly averageLoss: ReturnType<typeof averageSigned>;
  readonly averageFees: ReturnType<typeof averageSigned>;
  readonly best: ReturnType<typeof extremeTrade>;
  readonly worst: ReturnType<typeof extremeTrade>;
  readonly drawdown: ReturnType<typeof monetaryDrawdown>;
  readonly currencies: readonly string[];
};

function sampleOf(fact: TradeFact): BacktestSample {
  return {
    id: fact.id,
    closed: fact.status === "Closed",
    actualRr: fact.actualRr,
    grossPnl: fact.grossPnl,
    fees: fact.fees,
    netPnl: fact.netPnl,
    currency: fact.currency,
    exitAt: fact.exitAt,
    symbolId: fact.symbolId,
    timeframeId: fact.timeframeId,
    sessionId: fact.sessionId,
    modelId: fact.modelId,
  };
}

export function populationReport(facts: readonly TradeFact[], capital: string | null = null, capitalCurrency: string | null = null): PopulationReport {
  const samples = facts.map(sampleOf);
  const classes = classCounts(samples);
  const currencies = [...new Set(facts.filter((fact) => fact.currency).map((fact) => fact.currency as string))].sort();
  return {
    trades: facts.length,
    open: classes.open,
    closed: classes.closed,
    wins: classes.wins,
    losses: classes.losses,
    breakEven: classes.breakEven,
    unclassified: classes.unclassified,
    absent: classes.absent,
    winRate: winRate(samples),
    net: netSum(samples),
    profitFactor: profitFactor(samples),
    expectancy: expectancy(samples),
    averageGain: averageSigned(samples, "gain"),
    averageLoss: averageSigned(samples, "loss"),
    averageFees: averageSigned(samples, "fee"),
    best: extremeTrade(samples, "best"),
    worst: extremeTrade(samples, "worst"),
    drawdown: monetaryDrawdown(samples, capital, capitalCurrency),
    currencies,
  };
}

const multiGroups = new Set<LocalGroup>(["confluence", "key-level", "entry-signal", "market-condition", "sl", "tp"]);

export type ChartMembership = { readonly id: string; readonly label: string };
export type ChartMemberships = Partial<Record<LocalGroup, ReadonlyMap<string, readonly ChartMembership[]>>>;

const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function weekdayOf(entry: string | null): { id: string; label: string } | null {
  if (!entry) return null;
  const day = entry.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const date = new Date(`${day}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  return { id: String(date.getUTCDay()), label: weekdays[date.getUTCDay()] ?? day };
}

function hourOf(entry: string | null): { id: string; label: string } | null {
  if (!entry?.includes("T")) return null;
  const hour = entry.slice(11, 13);
  if (!/^\d{2}$/.test(hour)) return null;
  return { id: hour, label: `${hour}:00` };
}

function groupLabel(fact: TradeFact, group: ChartSourceSpec["localGroup"]): { id: string; label: string } | null {
  if (group === "day" || group === "week" || group === "month") {
    const bucket = calendarBucket(fact.entryStart, group);
    return bucket ? { id: bucket, label: bucket } : null;
  }
  if (group === "account") return { id: fact.accountId ?? "unset", label: fact.accountLabel ?? "No account" };
  if (group === "model") return { id: fact.modelId ?? "unset", label: fact.modelLabel ?? "No model" };
  if (group === "symbol") return { id: fact.symbolId ?? "unset", label: fact.symbolLabel ?? "No symbol" };
  if (group === "session") return { id: fact.sessionId ?? "unset", label: fact.sessionLabel ?? "No session" };
  if (group === "timeframe") return { id: fact.timeframeId ?? "unset", label: fact.timeframeLabel ?? "No timeframe" };
  if (group === "position") return { id: fact.position ?? "unset", label: fact.position ?? "No position" };
  if (group === "weekday") return weekdayOf(fact.entryStart);
  if (group === "hour") return hourOf(fact.entryStart);
  if (group === "trade-type") return { id: fact.typeOfTradeId ?? "unset", label: fact.typeOfTradeLabel ?? fact.typeOfTradeId ?? "No type" };
  if (group === "order-type") return { id: fact.orderTypeId ?? "unset", label: fact.orderTypeLabel ?? fact.orderTypeId ?? "No order type" };
  if (group === "title") return { id: fact.id, label: fact.title || "Untitled" };
  if (group === "news") return fact.newsImpactId ? { id: fact.newsImpactId, label: fact.newsLabel ?? fact.newsImpactId } : null;
  return null;
}

function sumDecimal(values: readonly string[]): string {
  return canonicalize(values.reduce((total, value) => total.plus(value), new Decimal(0)));
}

function unitOf(measure: ChartSourceSpec["localMeasure"]): ChartData["unit"] {
  if (measure === "count") return "count";
  if (measure === "net" || measure === "finance-balance") return "money";
  if (measure === "win-rate") return "ratio";
  return "marker";
}

function sourceWinRate(facts: readonly TradeFact[], digits: 2 | 3 | null): string | null {
  const classified = facts.flatMap((fact) => {
    if (fact.status !== "Closed") return [];
    const marker = strictDecimal(fact.actualRr);
    if (marker === null || new Decimal(marker).isZero()) return [];
    return [marker];
  });
  if (classified.length === 0) return null;
  const wins = classified.filter((marker) => new Decimal(marker).greaterThan(0)).length;
  const scale = new Decimal(10).pow(digits ?? 3);
  return canonicalize(new Decimal(wins).dividedBy(classified.length).times(scale).toDecimalPlaces(0, Decimal.ROUND_HALF_UP).dividedBy(scale));
}

export function chartFromFacts(
  facts: readonly TradeFact[],
  spec: Pick<ChartSourceSpec, "id" | "name" | "localGroup" | "localMeasure" | "stackProperty" | "cumulative" | "renderer"> & { readonly roundDigits?: 2 | 3 | null },
  memberships: ChartMemberships = {},
): ChartData {
  if (spec.localMeasure === "finance-balance") {
    return { status: "empty", message: "Finance balances are loaded from Finance Tracker, not from trades.", unit: "money", series: [], included: 0, excluded: 0 };
  }
  if (facts.length === 0) {
    return { status: "empty", message: "No trades match this chart.", unit: unitOf(spec.localMeasure), series: [], included: 0, excluded: 0 };
  }
  const unit = unitOf(spec.localMeasure);
  type Cell = { id: string; label: string; stack: string; stackLabel: string; facts: TradeFact[] };
  const cells = new Map<string, Cell>();
  let excluded = 0;
  for (const fact of facts) {
    const groups = multiGroups.has(spec.localGroup)
      ? (memberships[spec.localGroup]?.get(fact.id) ?? [])
      : [groupLabel(fact, spec.localGroup)].flatMap((group) => group ? [group] : []);
    if (groups.length === 0) {
      excluded += 1;
      continue;
    }
    for (const group of groups) {
      const stack = spec.stackProperty === "Dj<V" ? fact.accountId ?? "unset" : "all";
      const stackLabel = spec.stackProperty === "Dj<V" ? fact.accountLabel ?? "No account" : spec.name ?? "Series";
      const key = `${stack}\u0000${group.id}`;
      const current = cells.get(key) ?? { id: group.id, label: group.label, stack, stackLabel, facts: [] };
      if (!current.facts.some((item) => item.id === fact.id)) current.facts.push(fact);
      cells.set(key, current);
    }
  }
  const seriesMap = new Map<string, { id: string; label: string; points: SeriesPoint[] }>();
  let included = 0;
  for (const cell of cells.values()) {
    let value: string | null = null;
    let currency: string | null = null;
    if (spec.localMeasure === "count") {
      value = String(cell.facts.length);
      included += cell.facts.length;
    } else if (spec.localMeasure === "win-rate") {
      value = sourceWinRate(cell.facts, spec.roundDigits ?? null);
      if (value === null) excluded += cell.facts.length;
      else included += cell.facts.length;
    } else if (spec.localMeasure === "net") {
      const closed = cell.facts.filter((fact) => fact.status === "Closed" && strictDecimal(fact.netPnl) !== null);
      const labeled = [...new Set(closed.flatMap((fact) => fact.currency ? [fact.currency] : []))];
      const unlabeled = closed.some((fact) => !fact.currency);
      if (closed.length === 0 || labeled.length > 1 || (labeled.length === 1 && unlabeled)) {
        value = null;
        excluded += cell.facts.length;
      } else {
        value = sumDecimal(closed.map((fact) => strictDecimal(fact.netPnl) ?? "0"));
        currency = labeled[0] ?? null;
        included += closed.length;
        excluded += cell.facts.length - closed.length;
      }
    } else {
      const field = spec.localMeasure === "marker-sum" ? "actualRr" : "maxRr";
      const present = cell.facts.flatMap((fact) => {
        const parsed = strictDecimal(fact[field]);
        return parsed === null ? [] : [parsed];
      });
      excluded += cell.facts.length - present.length;
      if (present.length === 0) value = null;
      else {
        value = sumDecimal(present);
        included += present.length;
      }
    }
    const series = seriesMap.get(cell.stack) ?? { id: cell.stack, label: cell.stackLabel, points: [] };
    series.points.push({ id: cell.id, label: cell.label, value, currency });
    seriesMap.set(cell.stack, series);
  }
  let series = [...seriesMap.values()].map((item) => ({
    ...item,
    points: item.points.slice().sort((left, right) => left.label.localeCompare(right.label) || left.id.localeCompare(right.id)),
  }));
  if (spec.cumulative && spec.localMeasure === "net" && spec.localGroup === "day") {
    series = series.map((item) => {
      let running = new Decimal(0);
      let seenCurrency: string | null | undefined;
      let blocked = false;
      return {
        ...item,
        points: item.points.map((point) => {
          if (blocked || point.value === null) return blocked && point.value !== null ? { ...point, value: null } : point;
          if (seenCurrency === undefined) seenCurrency = point.currency;
          else if (seenCurrency !== point.currency) {
            blocked = true;
            return { ...point, value: null };
          }
          running = running.plus(point.value);
          return { ...point, value: canonicalize(running) };
        }),
      };
    });
  }
  const anyNull = series.some((item) => item.points.some((point) => point.value === null));
  const status: SeriesStatus = series.every((item) => item.points.every((point) => point.value === null))
    ? "unavailable"
    : excluded > 0 || anyNull
      ? "partial"
      : "available";
  const message = spec.cumulative && spec.localGroup !== "day"
    ? "Cumulative order is not applied because these groups are not dates."
    : spec.localMeasure === "win-rate"
      ? "Source win rate of closed trades whose Actual RR marker is not zero. A marker above zero is a win. Blank is excluded."
      : spec.localMeasure === "marker-sum"
    ? "Sum of the manual Actual RR marker. This is not a win rate and not a calculated R multiple."
    : spec.localMeasure === "max-rr-sum"
      ? "Sum of Max RR reached. It stays separate from the Actual RR classification."
      : spec.cumulative
        ? "Cumulative Net PnL. This is not a capital curve."
        : multiGroups.has(spec.localGroup)
          ? "A trade linked to several values is counted in each value. The groups are not added into one total."
          : excluded > 0
            ? `${excluded} trades are excluded from the drawn values.`
            : "Every selected trade is included.";
  return { status, message, unit, series, included, excluded };
}

export function classificationChart(facts: readonly TradeFact[]): ChartData {
  const counts = classCounts(facts.map(sampleOf));
  return {
    status: facts.length === 0 ? "empty" : "available",
    message: "Closed trades only. An absent Actual RR marker is not a loss.",
    unit: "count",
    included: counts.closed,
    excluded: counts.open,
    series: [{
      id: "class",
      label: "Classification",
      points: [
        { id: "win", label: "Win", value: String(counts.wins), currency: null },
        { id: "loss", label: "Loss", value: String(counts.losses), currency: null },
        { id: "be", label: "Break-even", value: String(counts.breakEven), currency: null },
        { id: "unclassified", label: "Unclassified", value: String(counts.unclassified), currency: null },
        { id: "absent", label: "Absent", value: String(counts.absent), currency: null },
      ],
    }],
  };
}

export function volumeChart(facts: readonly TradeFact[], grain: TimeGrain): ChartData {
  if (facts.length === 0) return { status: "empty", message: "No trades match this population.", unit: "count", series: [], included: 0, excluded: 0 };
  const counts = new Map<string, number>();
  let excluded = 0;
  for (const fact of facts) {
    const bucket = calendarBucket(fact.entryStart, grain);
    if (!bucket) {
      excluded += 1;
      continue;
    }
    counts.set(bucket, (counts.get(bucket) ?? 0) + 1);
  }
  const points = [...counts.entries()]
    .sort((left, right) => left[0].localeCompare(right[0]))
    .map(([label, value]) => ({ id: label, label, value: String(value), currency: null }));
  return {
    status: points.length === 0 ? "unavailable" : excluded > 0 ? "partial" : "available",
    message: `Counts by the recorded calendar ${grain}. A date-only value is not moved into UTC.`,
    unit: "count",
    series: [{ id: grain, label: grain, points }],
    included: facts.length - excluded,
    excluded,
  };
}

export function cumulativeChart(facts: readonly TradeFact[]): ChartData {
  const samples = facts.map(sampleOf);
  const curve = cumulativeNet(samples);
  if (curve.status === "unavailable") {
    return { status: "unavailable", message: curve.reason, unit: "money", series: [], included: 0, excluded: facts.length };
  }
  return {
    status: curve.status,
    message: curve.excluded > 0 ? `Cumulative Net PnL in ${curve.currency}. ${curve.excluded} closed trades are excluded. This is not a capital curve.` : `Cumulative Net PnL in ${curve.currency}. This is not a capital curve.`,
    unit: "money",
    included: curve.included,
    excluded: curve.excluded,
    series: [{
      id: curve.currency,
      label: curve.currency,
      points: curve.points.map((point) => ({ id: point.id, label: point.exitAt, value: point.cumulative, currency: curve.currency })),
    }],
  };
}

export function periodFacts(facts: readonly TradeFact[], start: string | null, end: string | null): { facts: TradeFact[]; excluded: number } {
  const selected = facts.filter((fact) => withinPeriod(fact.entryStart, start, end));
  return { facts: selected, excluded: facts.length - selected.length };
}
