import { Decimal } from "decimal.js";

import { PRECISION_POLICY_VERSION } from "./types";

export const decimal = Decimal.clone({ precision: 34, rounding: Decimal.ROUND_HALF_EVEN });

export const precisionPolicy = {
  version: PRECISION_POLICY_VERSION,
  library: "decimal.js",
  precision: 34,
  rounding: "half-even",
  roundFunction: "half-up",
  divisionByZero: "structured-error",
  financialScale: "not-forced",
  displayScale: "separate",
} as const;

export function canonicalNumber(value: InstanceType<typeof decimal>): string {
  if (!value.isFinite()) {
    throw new Error("non-finite");
  }
  if (value.isZero()) return "0";
  const fixed = value.toFixed();
  const negative = fixed.startsWith("-");
  const unsigned = negative ? fixed.slice(1) : fixed;
  const [whole, fraction] = unsigned.split(".");
  const trimmed = fraction?.replace(/0+$/, "") ?? "";
  const body = trimmed.length > 0 ? `${whole ?? "0"}.${trimmed}` : (whole ?? "0");
  return negative ? `-${body}` : body;
}

export function numberFrom(text: string): InstanceType<typeof decimal> {
  return new decimal(text);
}
