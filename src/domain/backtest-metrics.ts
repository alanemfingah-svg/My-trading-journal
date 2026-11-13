import { Decimal } from "decimal.js";

import { canonicalize } from "../calculations/decimal";
import { executionClass } from "./trade-calculations";
import type { ExecutionClass } from "../calculations/formula/metrics";

export const BACKTEST_METRICS_LABEL = "[APPLICATION EXTENSION] Backtest descriptive metrics";

export type Availability =
  | { readonly status: "available"; readonly value: string }
  | { readonly status: "unavailable"; readonly reason: string }
  | { readonly status: "partial"; readonly value: string; readonly included: number; readonly excluded: number; readonly reason: string }
  | { readonly status: "no_loss_observations" }
  | { readonly status: "incomplete_inputs"; readonly missing: readonly string[] };

export type BacktestSample = {
  readonly id: string;
  readonly closed: boolean;
  readonly actualRr: string | null;
  readonly grossPnl: string | null;
  readonly fees: string | null;
  readonly netPnl: string | null;
  readonly currency: string | null;
  readonly exitAt: string | null;
  readonly symbolId: string | null;
  readonly timeframeId: string | null;
  readonly sessionId: string | null;
  readonly modelId?: string | null;
};

export type CalculatedPriceInput = {
  readonly entryPrice: string | null;
  readonly exitPrice: string | null;
  readonly quantity: string | null;
  readonly contractMultiplier: string | null;
  readonly resultCurrency: string | null;
};

const DECIMAL = /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/;

export function strictDecimal(value: string | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  const trimmed = value.trim();
  return DECIMAL.test(trimmed) ? trimmed : null;
}

function decimal(value: string): Decimal {
  return new Decimal(value);
}

function ratio(numerator: number, denominator: number): Availability {
  if (denominator === 0) return { status: "unavailable", reason: "The denominator is zero." };
  return { status: "available", value: canonicalize(new Decimal(numerator).div(denominator)) };
}

export function takeRate(taken: number, skipped: number): Availability {
  return ratio(taken, taken + skipped);
}

export function classifyMarker(value: string | null): ExecutionClass | "absent" {
  if (value === null || value.trim() === "") return "absent";
  return executionClass(value);
}

export function winRate(samples: readonly BacktestSample[]): Availability {
  const closed = samples.filter((sample) => sample.closed);
  const wins = closed.filter((sample) => classifyMarker(sample.actualRr) === "Win").length;
  const losses = closed.filter((sample) => classifyMarker(sample.actualRr) === "Loss").length;
  return ratio(wins, wins + losses);
}

export function classCounts(samples: readonly BacktestSample[]) {
  const closed = samples.filter((sample) => sample.closed);
  return {
    open: samples.filter((sample) => !sample.closed).length,
    closed: closed.length,
    wins: closed.filter((sample) => classifyMarker(sample.actualRr) === "Win").length,
    losses: closed.filter((sample) => classifyMarker(sample.actualRr) === "Loss").length,
    breakEven: closed.filter((sample) => classifyMarker(sample.actualRr) === "Break-even").length,
    unclassified: closed.filter((sample) => classifyMarker(sample.actualRr) === "Unclassified").length,
    absent: closed.filter((sample) => classifyMarker(sample.actualRr) === "absent").length,
  };
}

function commonCurrency(values: readonly (string | null)[]): string | null | "mixed" {
  const present = values.filter((value): value is string => value !== null && value !== "");
  if (present.length === 0) return null;
  const first = present[0] ?? "";
  return present.every((value) => value === first) ? first : "mixed";
}

export function netSum(samples: readonly BacktestSample[]): Availability & { readonly currency?: string | null } {
  const closed = samples.filter((sample) => sample.closed);
  const priced = closed.filter((sample) => sample.netPnl !== null && sample.currency);
  const excluded = closed.length - priced.length;
  const currency = commonCurrency(priced.map((sample) => sample.currency));
  if (priced.length === 0) return { status: "unavailable", reason: "No closed trade has a Net PnL in an explicit currency." };
  if (currency === "mixed" || currency === null) {
    return { status: "unavailable", reason: "The amounts do not share one explicit currency." };
  }
  const total = priced.reduce((sum, sample) => sum.plus(sample.netPnl ?? "0"), new Decimal(0));
  const value = canonicalize(total);
  if (excluded > 0) {
    return { status: "partial", value, included: priced.length, excluded, reason: "Some closed trades have no Net PnL or no currency.", currency };
  }
  return { status: "available", value, currency };
}

export function profitFactor(samples: readonly BacktestSample[]): Availability {
  const closed = samples.filter((sample) => sample.closed);
  if (closed.some((sample) => sample.netPnl === null || !sample.currency)) {
    return { status: "unavailable", reason: "Profit factor needs every closed Net PnL in one explicit currency." };
  }
  const money = netSum(samples);
  if (money.status === "unavailable") return money;
  const rows = closed;
  const currency = commonCurrency(rows.map((sample) => sample.currency));
  if (currency === "mixed" || currency === null) return { status: "unavailable", reason: "The amounts do not share one explicit currency." };
  let profits = new Decimal(0);
  let losses = new Decimal(0);
  for (const row of rows) {
    const net = decimal(row.netPnl ?? "0");
    if (net.gt(0)) profits = profits.plus(net);
    if (net.lt(0)) losses = losses.plus(net.abs());
  }
  if (losses.eq(0)) return { status: "no_loss_observations" };
  return { status: "available", value: canonicalize(profits.div(losses)) };
}

export function expectancy(samples: readonly BacktestSample[]): Availability {
  const closed = samples.filter((sample) => sample.closed);
  const priced = closed.filter((sample) => sample.netPnl !== null && sample.currency);
  if (priced.length === 0) return { status: "unavailable", reason: "Expectancy needs a closed Net PnL in an explicit currency." };
  const currency = commonCurrency(priced.map((sample) => sample.currency));
  if (currency === null || currency === "mixed") return { status: "unavailable", reason: "Expectancy is not averaged across currencies." };
  const total = priced.reduce((sum, row) => sum.plus(row.netPnl ?? "0"), new Decimal(0));
  const value = canonicalize(total.div(priced.length));
  const excluded = closed.length - priced.length;
  if (excluded > 0) return { status: "partial", value, included: priced.length, excluded, reason: "Some closed trades have no Net PnL or no currency." };
  return { status: "available", value };
}

export function monetaryDrawdown(samples: readonly BacktestSample[], initialCapital: string | null, capitalCurrency: string | null): {
  readonly money: Availability;
  readonly percent: Availability;
} {
  const closed = samples.filter((sample) => sample.closed);
  if (closed.length === 0 || closed.some((sample) => sample.netPnl === null || !sample.exitAt || !sample.currency)) {
    const reason = { status: "unavailable" as const, reason: "Drawdown needs every closed trade to have a Net PnL, an exit time, and one explicit currency." };
    return { money: reason, percent: reason };
  }
  const rows = closed.slice().sort((left, right) => (left.exitAt ?? "").localeCompare(right.exitAt ?? "") || left.id.localeCompare(right.id));
  const currency = commonCurrency(rows.map((sample) => sample.currency));
  if (currency === null || currency === "mixed") {
    const reason = { status: "unavailable" as const, reason: "Drawdown needs closed Net PnL values in one currency." };
    return { money: reason, percent: reason };
  }
  let equity = new Decimal(0);
  let peak = new Decimal(0);
  let worst = new Decimal(0);
  for (const row of rows) {
    equity = equity.plus(row.netPnl ?? "0");
    if (equity.gt(peak)) peak = equity;
    const drop = peak.minus(equity);
    if (drop.gt(worst)) worst = drop;
  }
  const money = { status: "available" as const, value: canonicalize(worst) };
  if (!initialCapital || !capitalCurrency || capitalCurrency !== currency) {
    return { money, percent: { status: "unavailable", reason: "A positive initial capital in the same currency is required." } };
  }
  let capital: Decimal;
  try {
    capital = decimal(initialCapital);
  } catch {
    return { money, percent: { status: "unavailable", reason: "The initial capital is not a decimal." } };
  }
  if (!capital.gt(0)) return { money, percent: { status: "unavailable", reason: "The initial capital is not positive." } };
  let funded = capital;
  let fundedPeak = capital;
  let worstRatio = new Decimal(0);
  for (const row of rows) {
    funded = funded.plus(row.netPnl ?? "0");
    if (funded.gt(fundedPeak)) fundedPeak = funded;
    if (fundedPeak.gt(0)) {
      const ratioDrop = fundedPeak.minus(funded).div(fundedPeak);
      if (ratioDrop.gt(worstRatio)) worstRatio = ratioDrop;
    }
  }
  return { money, percent: { status: "available", value: canonicalize(worstRatio.times(100)) } };
}

export function calculatedGross(input: CalculatedPriceInput): Availability {
  const fields = [
    ["entry price", strictDecimal(input.entryPrice)],
    ["exit price", strictDecimal(input.exitPrice)],
    ["quantity", strictDecimal(input.quantity)],
    ["contract multiplier", strictDecimal(input.contractMultiplier)],
  ] as const;
  const missing = [
    ...fields.filter((item) => item[1] === null).map((item) => item[0]),
    ...(input.resultCurrency && input.resultCurrency.trim() ? [] : ["result currency"]),
  ];
  if (missing.length > 0) return { status: "incomplete_inputs", missing };
  const exitPrice = fields[1][1] ?? "0";
  const entryPrice = fields[0][1] ?? "0";
  const quantity = fields[2][1] ?? "0";
  const multiplier = fields[3][1] ?? "0";
  let gross: Decimal;
  try {
  gross = decimal(exitPrice).minus(entryPrice).times(quantity).times(multiplier);
  } catch {
    return { status: "incomplete_inputs", missing: ["a finite decimal"] };
  }
  if (!gross.isFinite()) return { status: "incomplete_inputs", missing: ["a finite decimal"] };
  return { status: "available", value: canonicalize(gross) };
}

export function periodsOverlap(leftStart: string | null, leftEnd: string | null, rightStart: string | null, rightEnd: string | null): boolean {
  if (!leftStart || !leftEnd || !rightStart || !rightEnd) return false;
  const day = (value: string) => value.slice(0, 10);
  return day(leftStart) <= day(rightEnd) && day(rightStart) <= day(leftEnd);
}

export function averageSigned(samples: readonly BacktestSample[], sign: "gain" | "loss" | "fee"): Availability {
  const closed = samples.filter((sample) => sample.closed);
  if (closed.length === 0) return { status: "unavailable", reason: "There is no closed trade." };
  const incomplete = closed.some((sample) => (sign === "fee" ? sample.fees === null : sample.netPnl === null) || !sample.currency);
  if (incomplete) return { status: "unavailable", reason: "The average needs every closed value in one explicit currency." };
  const rows = closed.filter((sample) => {
    if (sign === "fee") return true;
    const net = new Decimal(sample.netPnl ?? "0");
    return sign === "gain" ? net.gt(0) : net.lt(0);
  });
  if (rows.length === 0) {
    return { status: "unavailable", reason: sign === "gain" ? "There is no positive Net PnL." : sign === "loss" ? "There is no negative Net PnL." : "There is no fee." };
  }
  const currency = commonCurrency(rows.map((sample) => sample.currency));
  if (currency === null || currency === "mixed") return { status: "unavailable", reason: "The amounts do not share one explicit currency." };
  const total = rows.reduce((sum, sample) => sum.plus(sign === "fee" ? (sample.fees ?? "0") : (sample.netPnl ?? "0")), new Decimal(0));
  return { status: "available", value: canonicalize(total.div(rows.length)) };
}

export type ExtremeTrade =
  | { readonly status: "available" | "partial"; readonly id: string; readonly value: string; readonly currency: string; readonly excluded: number; readonly reason?: string }
  | { readonly status: "unavailable"; readonly reason: string };

export function extremeTrade(samples: readonly BacktestSample[], which: "best" | "worst"): ExtremeTrade {
  const closed = samples.filter((sample) => sample.closed);
  const rows = closed.filter((sample) => sample.netPnl !== null && sample.currency);
  if (rows.length === 0) return { status: "unavailable", reason: "No closed trade has a Net PnL in an explicit currency." };
  const currency = commonCurrency(rows.map((sample) => sample.currency));
  if (currency === null || currency === "mixed") return { status: "unavailable", reason: "The amounts do not share one explicit currency." };
  const sorted = rows.slice().sort((left, right) => new Decimal(left.netPnl ?? "0").comparedTo(right.netPnl ?? "0") || left.id.localeCompare(right.id));
  const chosen = which === "best" ? sorted[sorted.length - 1] : sorted[0];
  if (!chosen?.netPnl) return { status: "unavailable", reason: "No closed Net PnL is available." };
  const excluded = closed.length - rows.length;
  if (excluded > 0) {
    return { status: "partial", id: chosen.id, value: chosen.netPnl, currency, excluded, reason: "Some closed trades have no Net PnL or no currency." };
  }
  return { status: "available", id: chosen.id, value: chosen.netPnl, currency, excluded: 0 };
}

export function cumulativeNet(samples: readonly BacktestSample[]): { readonly status: "available" | "partial"; readonly currency: string; readonly included: number; readonly excluded: number; readonly points: readonly { readonly id: string; readonly exitAt: string; readonly cumulative: string; readonly drawdown: string }[] } | { readonly status: "unavailable"; readonly reason: string } {
  const closed = samples.filter((sample) => sample.closed);
  const rows = closed.filter((sample) => sample.netPnl !== null && sample.exitAt && sample.currency);
  if (rows.length === 0) return { status: "unavailable", reason: "Cumulative Net PnL needs a closed Net PnL, an exit time, and one explicit currency." };
  const currency = commonCurrency(rows.map((sample) => sample.currency));
  if (currency === null || currency === "mixed") return { status: "unavailable", reason: "Cumulative Net PnL is not drawn across currencies." };
  const ordered = rows.slice().sort((left, right) => (left.exitAt ?? "").localeCompare(right.exitAt ?? "") || left.id.localeCompare(right.id));
  let running = new Decimal(0);
  let peak = new Decimal(0);
  const points = ordered.map((row) => {
    running = running.plus(row.netPnl ?? "0");
    if (running.gt(peak)) peak = running;
    return { id: row.id, exitAt: row.exitAt ?? "", cumulative: canonicalize(running), drawdown: canonicalize(peak.minus(running)) };
  });
  const excluded = closed.length - rows.length;
  return { status: excluded > 0 ? "partial" : "available", currency, included: rows.length, excluded, points };
}

export function groupCount(samples: readonly BacktestSample[], key: "symbolId" | "timeframeId" | "sessionId" | "modelId"): Record<string, number> {
  const groups: Record<string, number> = {};
  for (const sample of samples) {
    const name = sample[key] ?? "unspecified";
    groups[name] = (groups[name] ?? 0) + 1;
  }
  return groups;
}
