import { evaluateCompiled, type CompiledFormula, type FormulaStore, type PropertyInfo } from "../calculations/formula/evaluate";
import { parseFormula } from "../calculations/formula/parse";
import { isError, type FormulaValue } from "../calculations/formula/types";
import { ACCOUNTS_COLLECTION_ID, TRADE_COLLECTION_ID, tradeFields } from "./trade-layout";
import { tradeFormulaSource } from "./trade-formula-source";

export type TradeDateValue = {
  readonly start: string | null;
  readonly end: string | null;
  readonly isDateTime: boolean;
};

export type TradeNumbers = {
  readonly grossPnl: string | null;
  readonly fees: string | null;
  readonly actualRr: string | null;
  readonly maxRr: string | null;
  readonly accountId: string | null;
  readonly accountType: string | null;
  readonly entry: TradeDateValue | null;
};

export type ShownFormula = {
  readonly propertyId: string;
  readonly name: string;
  readonly compatibility: "verified-subtraction" | "verified-branch" | "partial" | "unavailable";
  readonly display: string | null;
  readonly errorCategory: string | null;
};

const PHRASES = [...new Set([...tradeFields.map((field) => field.name), "Type", "Gross PnL", "Fees", "Account", "Entry / Exit Date", "Max RR reached", "Net PnL"])];

const compiled = new Map<string, CompiledFormula>();
for (const formula of tradeFormulaSource) {
  compiled.set(`${TRADE_COLLECTION_ID}\u0000${formula.propertyId}`, {
    collectionId: TRADE_COLLECTION_ID,
    propertyId: formula.propertyId,
    expression: formula.expression,
    ast: parseFormula(formula.expression, PHRASES),
    status: "compiled",
    timeDependent: false,
    functions: [],
  });
}

const properties: PropertyInfo[] = [
  { collectionId: TRADE_COLLECTION_ID, propertyId: "x?vM", name: "Gross PnL", formula: false, relation: false },
  { collectionId: TRADE_COLLECTION_ID, propertyId: "b^>n", name: "Fees", formula: false, relation: false },
  { collectionId: TRADE_COLLECTION_ID, propertyId: "MB>A", name: "Actual RR achieved: W(+1), L(-1), BE(0)", formula: false, relation: false },
  { collectionId: TRADE_COLLECTION_ID, propertyId: "jmBO", name: "Max RR reached", formula: false, relation: false },
  { collectionId: TRADE_COLLECTION_ID, propertyId: "n]~]", name: "Entry / Exit Date", formula: false, relation: false },
  { collectionId: TRADE_COLLECTION_ID, propertyId: "Dj<V", name: "Account", formula: false, relation: true },
  { collectionId: TRADE_COLLECTION_ID, propertyId: "}u<f", name: "Net PnL", formula: true, relation: false },
  { collectionId: ACCOUNTS_COLLECTION_ID, propertyId: "type", name: "Type", formula: false, relation: false },
];

const schema = {
  propertyByName(collectionId: string, name: string) {
    const matches = properties.filter((property) => property.collectionId === collectionId && property.name === name);
    return matches.length === 1 ? matches[0] : undefined;
  },
  relationTarget(collectionId: string, propertyId: string) {
    if (collectionId === TRADE_COLLECTION_ID && propertyId === "Dj<V") return ACCOUNTS_COLLECTION_ID;
    return undefined;
  },
};

function dateValue(entry: TradeDateValue | null, edge: "start" | "end"): FormulaValue {
  if (!entry) return { type: "empty" };
  const text = edge === "start" ? entry.start : entry.end;
  if (!text) return edge === "end" && entry.start ? dateValue(entry, "start") : { type: "empty" };
  if (entry.isDateTime) return { type: "datetime", iso: text, zone: "UTC" };
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(text);
  if (!match) return { type: "empty" };
  return { type: "date", date: { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) } };
}

function entryValue(entry: TradeDateValue | null): FormulaValue {
  if (!entry?.start) return { type: "empty" };
  if (!entry.end) return dateValue(entry, "start");
  return { type: "range", start: dateValue(entry, "start"), end: dateValue(entry, "end") };
}

function displayOf(value: FormulaValue): { display: string | null; errorCategory: string | null } {
  if (isError(value)) return { display: null, errorCategory: value.error.category };
  if (value.type === "styled") return displayOf(value.value);
  if (value.type === "number" || value.type === "text") return { display: value.value, errorCategory: null };
  if (value.type === "boolean") return { display: value.value ? "true" : "false", errorCategory: null };
  if (value.type === "empty") return { display: null, errorCategory: null };
  return { display: null, errorCategory: "unsupported-result" };
}

export function tradeFormulas(input: TradeNumbers, timeZone = "UTC"): ShownFormula[] {
  const page = { collectionId: TRADE_COLLECTION_ID, id: "trade" };
  const account = input.accountId ? { collectionId: ACCOUNTS_COLLECTION_ID, id: input.accountId } : null;
  const store: FormulaStore = {
    read(current, propertyId) {
      if (current.collectionId === ACCOUNTS_COLLECTION_ID && propertyId === "type") {
        return input.accountType ? { type: "text", value: input.accountType } : { type: "empty" };
      }
      if (propertyId === "x?vM") return input.grossPnl ? { type: "number", value: input.grossPnl } : { type: "empty" };
      if (propertyId === "b^>n") return input.fees ? { type: "number", value: input.fees } : { type: "empty" };
      if (propertyId === "MB>A") return input.actualRr ? { type: "number", value: input.actualRr } : { type: "empty" };
      if (propertyId === "jmBO") return input.maxRr ? { type: "number", value: input.maxRr } : { type: "empty" };
      if (propertyId === "n]~]") return entryValue(input.entry);
      return { type: "empty" };
    },
    related(_page, propertyId) {
      return propertyId === "Dj<V" && account ? [account] : [];
    },
  };
  return tradeFormulaSource.map((formula) => {
    const tree = compiled.get(`${TRADE_COLLECTION_ID}\u0000${formula.propertyId}`);
    const value = tree
      ? evaluateCompiled(tree, { schema, store, compiled, clock: new Date("2026-01-15T12:00:00Z"), timeZone, page })
      : { type: "error" as const, error: { category: "missing-formula", message: "The formula is not loaded." } };
    const shown = displayOf(value);
    let compatibility: ShownFormula["compatibility"] = "partial";
    if (formula.propertyId === "}u<f") compatibility = shown.errorCategory ? "unavailable" : "verified-subtraction";
    if (formula.propertyId === "[SUI" && shown.display === "🚀 Maximum Profit!") compatibility = "verified-branch";
    if (shown.errorCategory) compatibility = "unavailable";
    return { propertyId: formula.propertyId, name: formula.property, compatibility, display: shown.display, errorCategory: shown.errorCategory };
  });
}

export function executionClass(actualRr: string | null): "Win" | "Loss" | "Break-even" | "Unclassified" {
  if (actualRr === "1") return "Win";
  if (actualRr === "-1") return "Loss";
  if (actualRr === "0") return "Break-even";
  return "Unclassified";
}
