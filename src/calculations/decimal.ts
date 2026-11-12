import { Decimal } from "decimal.js";

const CANONICAL = /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/;

export class DecimalInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DecimalInputError";
  }
}

export class CurrencyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CurrencyError";
  }
}

export type RoundingMode = "half-even" | "half-up" | "down";

export type MoneyValue = {
  readonly amount: string | null;
  readonly currency: string | null;
};

const ROUNDING: Record<RoundingMode, Decimal.Rounding> = {
  "half-even": Decimal.ROUND_HALF_EVEN,
  "half-up": Decimal.ROUND_HALF_UP,
  down: Decimal.ROUND_DOWN,
};

function finiteDecimal(value: string): Decimal {
  if (!CANONICAL.test(value)) {
    throw new DecimalInputError("The value is not a canonical decimal string.");
  }
  const decimal = new Decimal(value);
  if (!decimal.isFinite()) {
    throw new DecimalInputError("The value is not a finite decimal.");
  }
  return decimal;
}

export function canonicalize(value: Decimal): string {
  if (!value.isFinite()) {
    throw new DecimalInputError("The result is not a finite decimal.");
  }
  if (value.isZero()) {
    return "0";
  }
  const fixed = value.toFixed();
  const negative = fixed.startsWith("-");
  const unsigned = negative ? fixed.slice(1) : fixed;
  const whole = unsigned.split(".")[0] ?? "0";
  const fraction = unsigned.split(".")[1];
  const trimmedFraction = fraction?.replace(/0+$/, "") ?? "";
  const body =
    trimmedFraction.length > 0 ? `${whole}.${trimmedFraction}` : whole;
  return negative ? `-${body}` : body;
}

export function parseDecimal(value: string | null): Decimal | null {
  if (value === null) {
    return null;
  }
  return finiteDecimal(value);
}

export function normalizeDecimal(value: string): string {
  return canonicalize(finiteDecimal(value));
}

function combine(
  left: string | null,
  right: string | null,
  operate: (left: Decimal, right: Decimal) => Decimal,
): string | null {
  if (left === null || right === null) {
    return null;
  }
  return canonicalize(operate(finiteDecimal(left), finiteDecimal(right)));
}

export function addDecimals(left: string | null, right: string | null): string | null {
  return combine(left, right, (a, b) => a.plus(b));
}

export function subtractDecimals(
  left: string | null,
  right: string | null,
): string | null {
  return combine(left, right, (a, b) => a.minus(b));
}

export function multiplyDecimals(
  left: string | null,
  right: string | null,
): string | null {
  return combine(left, right, (a, b) => a.times(b));
}

export function divideDecimals(
  left: string | null,
  right: string | null,
  scale: number,
  rounding: RoundingMode,
): string | null {
  if (left === null || right === null) {
    return null;
  }
  if (!Number.isInteger(scale) || scale < 0) {
    throw new DecimalInputError("Division scale must be a non-negative integer.");
  }
  const divisor = finiteDecimal(right);
  if (divisor.isZero()) {
    throw new DecimalInputError("Division by zero is not allowed.");
  }
  const result = finiteDecimal(left).dividedBy(divisor);
  return canonicalize(result.toDecimalPlaces(scale, ROUNDING[rounding]));
}

export function formatDecimal(
  value: string | null,
  scale: number,
  rounding: RoundingMode,
): string | null {
  if (value === null) {
    return null;
  }
  if (!Number.isInteger(scale) || scale < 0) {
    throw new DecimalInputError("Format scale must be a non-negative integer.");
  }
  return finiteDecimal(value).toFixed(scale, ROUNDING[rounding]);
}

function requireCurrency(left: MoneyValue, right: MoneyValue): string {
  if (left.currency === null || right.currency === null) {
    throw new CurrencyError("A currency is missing, so the amounts were not combined.");
  }
  if (left.currency !== right.currency) {
    throw new CurrencyError("The amounts use different currencies.");
  }
  return left.currency;
}

function money(
  amount: string | null,
  currency: string,
): MoneyValue {
  return { amount, currency };
}

export function addMoney(left: MoneyValue, right: MoneyValue): MoneyValue {
  const currency = requireCurrency(left, right);
  return money(addDecimals(left.amount, right.amount), currency);
}

export function subtractMoney(left: MoneyValue, right: MoneyValue): MoneyValue {
  const currency = requireCurrency(left, right);
  return money(subtractDecimals(left.amount, right.amount), currency);
}
