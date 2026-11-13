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
import type { ChartSourceSpec } from "./map-source-chart";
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
  readonly unit: "count" | "money" | "marker";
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

function groupLabel(fact: TradeFact, group: ChartSourceSpec["localGroup"]): { id: string; label: string } | null {
  if (group === "day") {
    const day = calendarBucket(fact.entryStart, "day");
    return day ? { id: day, label: day } : null;
  }
  if (group === "account") return { id: fact.accountId ?? "unset", label: fact.accountLabel ?? "No account" };
  if (group === "model") return { id: fact.modelId ?? "unset", label: fact.modelLabel ?? "No model" };
  if (group === "symbol") return { id: fact.symbolId ?? "unset", label: fact.symbolLabel ?? "No symbol" };
  if (group === "session") return { id: fact.sessionId ?? "unset", label: fact.sessionLabel ?? "No session" };
  if (group === "timeframe") return { id: fact.timeframeId ?? "unset", label: fact.timeframeLabel ?? "No timeframe" };
  if (group === "position") return { id: fact.position ?? "unset", label: fact.position ?? "No position" };
  if (group === "trade-type") return { id: fact.typeOfTradeId ?? "unset", label: fact.typeOfTradeId ?? "No type" };
  if (group === "order-type") return { id: fact.orderTypeId ?? "unset", label: fact.orderTypeId ?? "No order type" };
  if (group === "title") return { id: fact.id, label: fact.title || "Untitled" };
  return null;
}

function sumDecimal(values: readonly string[]): string {
  return canonicalize(values.reduce((total, value) => total.plus(value), new Decimal(0)));
}

export function chartFromFacts(facts: readonly TradeFact[], spec: Pick<ChartSourceSpec, "id" | "name" | "localGroup" | "localMeasure" | "stackProperty" | "cumulative" | "renderer">): ChartData {
  if (facts.length === 0) {
    return { status: "empty", message: "No trades match this population.", unit: spec.localMeasure === "count" ? "count" : spec.localMeasure === "net" ? "money" : "marker", series: [], included: 0, excluded: 0 };
  }
  const unit = spec.localMeasure === "count" ? "count" : spec.localMeasure === "net" ? "money" : "marker";
  type Cell = { id: string; label: string; stack: string; stackLabel: string; facts: TradeFact[] };
  const cells = new Map<string, Cell>();
  let excluded = 0;
  for (const fact of facts) {
    const group = groupLabel(fact, spec.localGroup);
    if (!group) {
      excluded += 1;
      continue;
    }
    const stack = spec.stackProperty === "Dj<V" ? fact.accountId ?? "unset" : "all";
    const stackLabel = spec.stackProperty === "Dj<V" ? fact.accountLabel ?? "No account" : spec.name ?? "Series";
    const key = `${stack}\u0000${group.id}`;
    const current = cells.get(key) ?? { id: group.id, label: group.label, stack, stackLabel, facts: [] };
    current.facts.push(fact);
    cells.set(key, current);
  }
  const seriesMap = new Map<string, { id: string; label: string; points: SeriesPoint[] }>();
  let included = 0;
  for (const cell of cells.values()) {
    let value: string | null = null;
    let currency: string | null = null;
    if (spec.localMeasure === "count") {
      value = String(cell.facts.length);
      included += cell.facts.length;
    } else if (spec.localMeasure === "net") {
      const priced = cell.facts.filter((fact) => fact.status === "Closed" && strictDecimal(fact.netPnl) !== null && fact.currency);
      const currencies = new Set(priced.map((fact) => fact.currency));
      if (priced.length === 0 || currencies.size !== 1) {
        value = null;
        excluded += cell.facts.length;
      } else {
        value = sumDecimal(priced.map((fact) => strictDecimal(fact.netPnl) ?? "0"));
        currency = priced[0]?.currency ?? null;
        included += priced.length;
        excluded += cell.facts.length - priced.length;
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
      return {
        ...item,
        points: item.points.map((point) => {
          if (point.value === null) return point;
          running = running.plus(point.value);
          return { ...point, value: canonicalize(running) };
        }),
      };
    });
  }
  const status: SeriesStatus = series.every((item) => item.points.every((point) => point.value === null))
    ? "unavailable"
    : excluded > 0
      ? "partial"
      : "available";
  const message = spec.cumulative && spec.localGroup !== "day"
    ? "Cumulative order is not applied because these groups are not dates."
    : spec.localMeasure === "marker-sum"
    ? "Sum of the manual Actual RR marker. This is not a win rate and not a calculated R multiple."
    : spec.localMeasure === "max-rr-sum"
      ? "Sum of Max RR reached. It stays separate from the Actual RR classification."
      : spec.cumulative
        ? "Cumulative Net PnL. This is not a capital curve."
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
