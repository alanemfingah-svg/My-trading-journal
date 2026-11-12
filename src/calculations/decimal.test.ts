import { describe, expect, it } from "vitest";

import {
  addDecimals,
  addMoney,
  CurrencyError,
  DecimalInputError,
  divideDecimals,
  formatDecimal,
  multiplyDecimals,
  normalizeDecimal,
  subtractDecimals,
  subtractMoney,
} from "./decimal";

describe("exact decimals", () => {
  it("keeps a canonical decimal string and rejects JavaScript notation", () => {
    expect(() => normalizeDecimal("01.50")).toThrow(DecimalInputError);
    expect(() => normalizeDecimal("1e2")).toThrow(DecimalInputError);
    expect(normalizeDecimal("1.50")).toBe("1.5");
    expect(normalizeDecimal("-0.00")).toBe("0");
    expect(addDecimals("0.1", "0.2")).toBe("0.3");
    expect(subtractDecimals("10.00", "0.50")).toBe("9.5");
    expect(multiplyDecimals("1.25", "4")).toBe("5");
  });

  it("returns null when an amount is missing and refuses mixed currencies", () => {
    expect(addDecimals("1.00", null)).toBeNull();
    expect(subtractDecimals(null, "1")).toBeNull();
    expect(() =>
      addMoney(
        { amount: "1.00", currency: "USD" },
        { amount: "2.00", currency: "EUR" },
      ),
    ).toThrow(CurrencyError);
    expect(() =>
      subtractMoney(
        { amount: null, currency: null },
        { amount: "1", currency: "USD" },
      ),
    ).toThrow(CurrencyError);
    expect(
      addMoney(
        { amount: null, currency: "USD" },
        { amount: "2", currency: "USD" },
      ),
    ).toEqual({ amount: null, currency: "USD" });
  });

  it("rounds only when the caller names the mode", () => {
    expect(divideDecimals("1", "3", 2, "half-even")).toBe("0.33");
    expect(divideDecimals("1", "8", 2, "half-up")).toBe("0.13");
    expect(formatDecimal("1.005", 2, "half-even")).toBe("1.00");
    expect(formatDecimal(null, 2, "down")).toBeNull();
    expect(() => divideDecimals("1", "0", 2, "down")).toThrow(DecimalInputError);
  });
});
