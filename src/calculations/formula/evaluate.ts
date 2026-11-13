import { addDate, between, datePartsOf, formatDate, isoWeek, weekdayIndex, zonedParts } from "./dates";
import { canonicalNumber, numberFrom } from "./precision";
import { failure, isError, type AstNode, type FormulaValue, type PageRef } from "./types";

export type PropertyInfo = {
  readonly collectionId: string;
  readonly propertyId: string;
  readonly name: string;
  readonly formula: boolean;
  readonly relation: boolean;
};

export type FormulaSchema = {
  readonly propertyByName: (collectionId: string, name: string) => PropertyInfo | undefined;
  readonly relationTarget: (collectionId: string, propertyId: string) => string | undefined;
};

export type FormulaStore = {
  readonly read: (page: PageRef, propertyId: string) => FormulaValue;
  readonly related: (page: PageRef, propertyId: string) => readonly PageRef[];
};

export type CompiledFormula = {
  readonly collectionId: string;
  readonly propertyId: string;
  readonly expression: string;
  readonly ast: AstNode | null;
  readonly status: "compiled" | "blocked" | "parse-error";
  readonly message?: string;
  readonly timeDependent: boolean;
  readonly functions: readonly string[];
};

type Env = {
  readonly schema: FormulaSchema;
  readonly store: FormulaStore;
  readonly compiled: ReadonlyMap<string, CompiledFormula>;
  readonly clock: Date;
  readonly timeZone: string;
  readonly page: PageRef;
  readonly locals: ReadonlyMap<string, FormulaValue>;
  readonly current: FormulaValue | null;
  readonly index: number | null;
  readonly visiting: Set<string>;
};

const CALLBACKS = new Set(["map", "filter", "some", "every", "sort"]);

export function evaluateCompiled(
  formula: CompiledFormula,
  env: Omit<Env, "visiting" | "locals" | "current" | "index"> & { readonly visiting?: Set<string> },
): FormulaValue {
  if (formula.status !== "compiled" || formula.ast === null) {
    return failure(formula.status, formula.message ?? "The formula is not executable.", formula.collectionId, formula.propertyId);
  }
  return evaluate(formula.ast, { ...env, locals: new Map(), current: null, index: null, visiting: env.visiting ?? new Set() });
}

function evaluate(node: AstNode, env: Env): FormulaValue {
  switch (node.kind) {
    case "number":
      return { type: "number", value: canonicalNumber(numberFrom(node.text)) };
    case "text":
      return { type: "text", value: node.text };
    case "boolean":
      return { type: "boolean", value: node.value };
    case "unresolved":
      return failure("unresolved-property", `The source token ${node.token} has no property.`, env.page.collectionId);
    case "current":
      return env.current ?? failure("missing-current", "current is not available outside a list expression.");
    case "index":
      return env.index === null ? failure("missing-index", "index is not available outside a list expression.") : { type: "number", value: String(env.index) };
    case "local":
      return env.locals.get(node.name) ?? failure("unknown-variable", "A local variable is not defined.");
    case "name":
      return readNamed(env.page, node.name, env);
    case "unary": {
      const value = decimalOf(evaluate(node.expr, env));
      if (typeof value !== "string") return value;
      return { type: "number", value: canonicalNumber(numberFrom(value).neg()) };
    }
    case "not": {
      const value = evaluate(node.expr, env);
      if (isError(value)) return value;
      const flag = asBoolean(value);
      return typeof flag === "boolean" ? { type: "boolean", value: !flag } : flag;
    }
    case "logical":
      return logic(node.op, node.left, node.right, env);
    case "conditional":
      return branch(evaluate(node.condition, env), node.whenTrue, node.whenFalse, env);
    case "binary":
      return binary(node.op, evaluate(node.left, env), evaluate(node.right, env));
    case "list":
      return listOf(node.items.map((item) => evaluate(item, env)));
    case "lets": {
      const locals = new Map(env.locals);
      for (const binding of node.bindings) {
        const value = evaluate(binding.value, { ...env, locals });
        if (isError(value)) return value;
        locals.set(binding.name, value);
      }
      return evaluate(node.body, { ...env, locals });
    }
    case "call":
      return call(node.name, node.args, null, env);
    case "method":
      if (!node.called) return readMember(evaluate(node.object, env), node.name, env);
      return call(node.name, node.args, evaluate(node.object, env), env);
    default:
      return failure("unsupported", "The expression node is not supported.");
  }
}

function readNamed(page: PageRef, name: string, env: Env): FormulaValue {
  const property = env.schema.propertyByName(page.collectionId, name);
  if (!property) return failure("unresolved-property", "No property with this name exists in the current collection.", page.collectionId);
  return readProperty(page, property, env);
}

function readProperty(page: PageRef, property: PropertyInfo, env: Env): FormulaValue {
  if (property.formula) {
    const key = `${property.collectionId}\u0000${property.propertyId}`;
    if (env.visiting.has(`${key}\u0000${page.id}`)) return failure("circular-dependency", "A formula depends on itself.", property.collectionId, property.propertyId);
    const compiled = env.compiled.get(key);
    if (!compiled) return failure("missing-formula", "The formula is not in the registry.", property.collectionId, property.propertyId);
    const visiting = new Set(env.visiting);
    visiting.add(`${key}\u0000${page.id}`);
    return evaluateCompiled(compiled, { ...env, page, visiting });
  }
  if (property.relation) {
    return { type: "list", items: env.store.related(page, property.propertyId).map((item) => ({ type: "page", page: item })) };
  }
  return env.store.read(page, property.propertyId);
}

function readMember(value: FormulaValue, name: string, env: Env): FormulaValue {
  if (isError(value)) return value;
  const raw = unwrap(value);
  if (raw.type === "page") return readNamed(raw.page, name, env);
  if (raw.type === "list") {
    return {
      type: "list",
      items: raw.items.map((item) => readMember(item, name, env)),
    };
  }
  return failure("invalid-member", "The value has no property of that name.");
}

function call(name: string, args: readonly AstNode[], receiver: FormulaValue | null, env: Env): FormulaValue {
  if (receiver && isError(receiver)) return receiver;
  if (CALLBACKS.has(name)) return callback(name, receiver, args, env);
  if (name === "if") return ifCall(args, env);
  if (name === "ifs") return ifsCall(args, env);
  if (name === "and" || name === "or") return logicCall(name, args, env);
  const values = receiver === null ? args.map((arg) => evaluate(arg, env)) : [receiver, ...args.map((arg) => evaluate(arg, env))];
  if (values.some(isError)) return values.find(isError) ?? failure("evaluation", "A function argument failed.");
  return apply(name, values, env);
}

function callback(name: string, receiver: FormulaValue | null, args: readonly AstNode[], env: Env): FormulaValue {
  const listNode = receiver === null ? args[0] : null;
  const callbackNode = receiver === null ? args[1] : args[0];
  if (!callbackNode && name !== "sort") return failure("invalid-argument-count", `${name} is missing its list expression.`);
  const source = receiver ?? (listNode ? evaluate(listNode, env) : failure("invalid-argument", `${name} needs a list.`));
  if (isError(source)) return source;
  const items = source.type === "list" ? source.items : [source];
  if (name === "sort" && !callbackNode) return sortValues(items);
  if (!callbackNode) return failure("invalid-argument-count", `${name} is missing its expression.`);
  const mapped = items.map((item, index) => evaluate(callbackNode, { ...env, current: item, index }));
  if (mapped.some(isError)) return mapped.find(isError) ?? failure("evaluation", "A list expression failed.");
  if (name === "map") return { type: "list", items: mapped };
  const flags = mapped.map((item) => asBoolean(item));
  const failed = flags.find((flag) => typeof flag !== "boolean");
  if (failed) return failed;
  const accepted = flags.filter((flag): flag is boolean => typeof flag === "boolean");
  if (name === "filter") return { type: "list", items: items.filter((_, index) => accepted[index] === true) };
  if (name === "some") return { type: "boolean", value: accepted.some(Boolean) };
  if (name === "every") return { type: "boolean", value: accepted.every(Boolean) };
  const pairs = items.map((item, index) => ({ item, key: mapped[index] ?? { type: "empty" as const } }));
  pairs.sort((left, right) => compare(left.key, right.key));
  return { type: "list", items: pairs.map((pair) => pair.item) };
}

function ifCall(args: readonly AstNode[], env: Env): FormulaValue {
  if (args.length !== 3) return failure("invalid-argument-count", "if requires a condition, a true result, and a false result.");
  const condition = args[0];
  const whenTrue = args[1];
  const whenFalse = args[2];
  if (!condition || !whenTrue || !whenFalse) return failure("invalid-argument-count", "if requires three arguments.");
  return branch(evaluate(condition, env), whenTrue, whenFalse, env);
}

function branch(condition: FormulaValue, whenTrue: AstNode, whenFalse: AstNode, env: Env): FormulaValue {
  if (isError(condition)) return condition;
  const flag = asBoolean(condition);
  if (typeof flag !== "boolean") return flag;
  return evaluate(flag ? whenTrue : whenFalse, env);
}

function ifsCall(args: readonly AstNode[], env: Env): FormulaValue {
  for (let index = 0; index + 1 < args.length; index += 2) {
    const conditionNode = args[index];
    const resultNode = args[index + 1];
    if (!conditionNode || !resultNode) return failure("invalid-argument-count", "ifs conditions must come in pairs.");
    const condition = evaluate(conditionNode, env);
    if (isError(condition)) return condition;
    const flag = asBoolean(condition);
    if (typeof flag !== "boolean") return flag;
    if (flag) return evaluate(resultNode, env);
  }
  const fallback = args.length % 2 === 1 ? args[args.length - 1] : undefined;
  return fallback ? evaluate(fallback, env) : { type: "empty" };
}

function logic(op: "and" | "or", left: AstNode, right: AstNode, env: Env): FormulaValue {
  const first = evaluate(left, env);
  if (isError(first)) return first;
  const flag = asBoolean(first);
  if (typeof flag !== "boolean") return flag;
  if (op === "and" && !flag) return { type: "boolean", value: false };
  if (op === "or" && flag) return { type: "boolean", value: true };
  const second = evaluate(right, env);
  if (isError(second)) return second;
  const next = asBoolean(second);
  return typeof next === "boolean" ? { type: "boolean", value: next } : next;
}

function logicCall(name: "and" | "or", args: readonly AstNode[], env: Env): FormulaValue {
  let current: FormulaValue = { type: "boolean", value: name === "and" };
  for (const arg of args) {
    current = logic(name, { kind: "boolean", value: current.type === "boolean" ? current.value : false }, arg, env);
    if (isError(current)) return current;
    if (name === "and" && current.type === "boolean" && !current.value) return current;
    if (name === "or" && current.type === "boolean" && current.value) return current;
  }
  return current;
}

function apply(name: string, values: readonly FormulaValue[], env: Env): FormulaValue {
  if (name === "not") {
    const flag = values[0] ? asBoolean(values[0]) : failure("invalid-argument-count", "not requires one value.");
    return typeof flag === "boolean" ? { type: "boolean", value: !flag } : flag;
  }
  if (name === "empty") return values[0] ? { type: "boolean", value: isEmpty(values[0]) } : failure("invalid-argument-count", "empty requires one value.");
  if (name === "now") return now(env);
  if (name === "today") {
    const parts = zonedParts(env.clock, env.timeZone);
    return { type: "date", date: { year: parts.year, month: parts.month, day: parts.day } };
  }
  if (name === "format") return { type: "text", value: values.map(display).join(",") };
  if (name === "style") return style(values);
  if (name === "formatDate") return formatDateCall(values);
  if (name === "formatNumber") return formatNumberCall(values);
  if (name === "parseDate") return parseDate(values[0]);
  if (name === "dateAdd" || name === "dateSubtract") return shiftDate(name, values);
  if (name === "dateBetween") return dateBetween(values);
  if (name === "dateStart" || name === "dateEnd") return dateEdge(name, values[0]);
  if (name === "year" || name === "month" || name === "date" || name === "day" || name === "week") return datePart(name, values[0]);
  if (name === "length") return lengthOf(values[0]);
  if (name === "substring") return substring(values);
  if (name === "contains") return contains(values);
  if (name === "replace" || name === "replaceAll") return replace(name, values);
  if (name === "repeat") return repeat(values);
  if (name === "split") return split(values);
  if (name === "join") return join(values);
  if (name === "slice") return slice(values);
  if (name === "at" || name === "first" || name === "last") return pick(name, values);
  if (name === "flat") return flat(values[0]);
  if (name === "unique") return unique(values[0]);
  if (name === "reverse") return reverse(values[0]);
  if (name === "concat") return concat(values);
  if (name === "includes") return includes(values);
  if (name === "sum" || name === "min" || name === "max" || name === "mean" || name === "median") return aggregate(name, values);
  if (name === "abs" || name === "ceil" || name === "floor" || name === "sqrt" || name === "round") return mathOne(name, values);
  if (name === "add" || name === "subtract" || name === "multiply" || name === "divide" || name === "mod") return mathTwo(name, values);
  if (name === "toNumber") return toNumber(values[0]);
  return failure("unknown-function", `The function ${name} is not in the source inventory.`);
}

function binary(op: string, left: FormulaValue, right: FormulaValue): FormulaValue {
  if (isError(left)) return left;
  if (isError(right)) return right;
  if (op === "+") return plus(left, right);
  if (["-", "*", "/", "%", "^"].includes(op)) {
    const a = decimalOf(left);
    const b = decimalOf(right);
    if (typeof a !== "string") return a;
    if (typeof b !== "string") return b;
    if ((op === "/" || op === "%") && numberFrom(b).isZero()) return failure("division-by-zero", "Division by zero has no source-defined result.");
    const result = op === "-" ? numberFrom(a).minus(b) : op === "*" ? numberFrom(a).times(b) : op === "/" ? numberFrom(a).dividedBy(b) : op === "%" ? numberFrom(a).mod(b) : numberFrom(a).pow(b);
    return { type: "number", value: canonicalNumber(result) };
  }
  const leftRaw = unwrap(left);
  const rightRaw = unwrap(right);
  if (leftRaw.type === "empty" || rightRaw.type === "empty") {
    const bothEmpty = leftRaw.type === "empty" && rightRaw.type === "empty";
    if (op === "==") return { type: "boolean", value: bothEmpty };
    if (op === "!=") return { type: "boolean", value: !bothEmpty };
    if (op === ">" || op === ">=" || op === "<" || op === "<=") return { type: "boolean", value: false };
  }
  const compared = compare(left, right);
  if (op === "==") return { type: "boolean", value: compared === 0 };
  if (op === "!=") return { type: "boolean", value: compared !== 0 };
  if (op === ">") return { type: "boolean", value: compared > 0 };
  if (op === ">=") return { type: "boolean", value: compared >= 0 };
  if (op === "<") return { type: "boolean", value: compared < 0 };
  if (op === "<=") return { type: "boolean", value: compared <= 0 };
  return failure("unsupported", "The operator is not used by the recovered formulas.");
}

function plus(left: FormulaValue, right: FormulaValue): FormulaValue {
  const a = unwrap(left);
  const b = unwrap(right);
  if (a.type === "text" || b.type === "text" || left.type === "styled" || right.type === "styled") {
    const text = display(left) + display(right);
    const style = [...stylesOf(left), ...stylesOf(right)];
    return style.length > 0 ? { type: "styled", value: { type: "text", value: text }, style } : { type: "text", value: text };
  }
  const leftNumber = decimalOf(left);
  const rightNumber = decimalOf(right);
  if (typeof leftNumber !== "string" || typeof rightNumber !== "string") return failure("type-mismatch", "Addition needs two numbers or text.");
  return { type: "number", value: canonicalNumber(numberFrom(leftNumber).plus(rightNumber)) };
}

function listOf(items: readonly FormulaValue[]): FormulaValue {
  const error = items.find(isError);
  return error ?? { type: "list", items };
}

function unwrap(value: FormulaValue): FormulaValue {
  return value.type === "styled" ? unwrap(value.value) : value;
}

function stylesOf(value: FormulaValue): readonly string[] {
  return value.type === "styled" ? value.style : [];
}

function isEmpty(value: FormulaValue): boolean {
  const raw = unwrap(value);
  if (raw.type === "empty" || (raw.type === "number" && raw.value === "0") || (raw.type === "text" && raw.value === "") || (raw.type === "list" && raw.items.length === 0)) return true;
  return false;
}

function asBoolean(value: FormulaValue): boolean | FormulaValue {
  const raw = unwrap(value);
  if (raw.type === "boolean") return raw.value;
  if (raw.type === "empty") return false;
  return failure("unsupported-truthiness", "A non-boolean condition has no verified Notion result.");
}

function decimalOf(value: FormulaValue): string | FormulaValue {
  const raw = unwrap(value);
  if (raw.type === "number") return raw.value;
  if (raw.type === "empty") return failure("missing-number", "A blank number was not coerced to zero.");
  return failure("type-mismatch", "A number was required.");
}

function display(value: FormulaValue): string {
  const raw = unwrap(value);
  if (raw.type === "text") return raw.value;
  if (raw.type === "number" || raw.type === "boolean") return String(raw.type === "number" ? raw.value : raw.value);
  if (raw.type === "date") return formatDate(raw.date, "YYYY-MM-DD");
  if (raw.type === "list") return raw.items.map(display).join(",");
  if (raw.type === "empty") return "";
  if (raw.type === "page") return "";
  return "";
}

function style(values: readonly FormulaValue[]): FormulaValue {
  const [first, ...rest] = values;
  if (!first) return failure("invalid-argument-count", "style requires a value.");
  const instructions = rest.flatMap((item) => (unwrap(item).type === "text" ? unwrap(item).type === "text" ? (unwrap(item) as { value: string }).value.split(",") : [] : []));
  return { type: "styled", value: unwrap(first), style: instructions.map((item) => item.trim()).filter((item) => item.length > 0) };
}

function now(env: Env): FormulaValue {
  const parts = zonedParts(env.clock, env.timeZone);
  return { type: "datetime", iso: `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}T${String(parts.hour).padStart(2, "0")}:${String(parts.minute).padStart(2, "0")}:${String(parts.second).padStart(2, "0")}`, zone: env.timeZone };
}

function formatDateCall(values: readonly FormulaValue[]): FormulaValue {
  const value = values[0];
  const pattern = values[1];
  if (!value || !pattern || unwrap(pattern).type !== "text") return failure("invalid-argument", "formatDate requires a date and a pattern.");
  const raw = unwrap(value);
  const date = datePartsOf(raw);
  if (!date) return failure("invalid-date", "formatDate did not receive a date.");
  const hour = raw.type === "datetime" ? Number(/^(\d{4})-(\d{2})-(\d{2})T(\d{2})/.exec(raw.iso)?.[4] ?? "0") : 0;
  return { type: "text", value: formatDate(date, (unwrap(pattern) as { value: string }).value, hour) };
}

function formatNumberCall(values: readonly FormulaValue[]): FormulaValue {
  const value = decimalOf(values[0] ?? { type: "empty" });
  if (typeof value !== "string") return value;
  const digits = values[2] ? decimalOf(values[2]) : "0";
  if (typeof digits !== "string") return digits;
  return { type: "text", value: numberFrom(value).toFixed(Number(digits)) };
}

function parseDate(value: FormulaValue | undefined): FormulaValue {
  if (!value || unwrap(value).type !== "text") return failure("invalid-date", "parseDate requires text.");
  const text = (unwrap(value) as { value: string }).value;
  const date = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (date) return { type: "date", date: { year: Number(date[1]), month: Number(date[2]), day: Number(date[3]) } };
  const instant = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?)(Z|[+-]\d{2}:\d{2})?$/.exec(text);
  if (!instant) return failure("invalid-date", "The text is not an ISO date.");
  return { type: "datetime", iso: text, zone: "UTC" };
}

function shiftDate(name: "dateAdd" | "dateSubtract", values: readonly FormulaValue[]): FormulaValue {
  const date = values[0] ? datePartsOf(unwrap(values[0])) : null;
  const amount = values[1] ? decimalOf(values[1]) : failure("invalid-argument", "dateAdd requires an amount.");
  const unit = values[2] && unwrap(values[2]).type === "text" ? (unwrap(values[2]) as { value: string }).value : "";
  if (!date || typeof amount !== "string") return failure("invalid-date", "The date shift is incomplete.");
  const signed = name === "dateSubtract" ? -Number(amount) : Number(amount);
  const next = addDate(date, signed, unit);
  return next ? { type: "date", date: next } : failure("invalid-date", "The date unit is not supported.");
}

function dateBetween(values: readonly FormulaValue[]): FormulaValue {
  const left = values[0] ? datePartsOf(unwrap(values[0])) : null;
  const right = values[1] ? datePartsOf(unwrap(values[1])) : null;
  const unit = values[2] && unwrap(values[2]).type === "text" ? (unwrap(values[2]) as { value: string }).value : "";
  if (!left || !right) return failure("invalid-date", "dateBetween requires two dates.");
  const result = between(left, right, unit);
  return result === null ? failure("invalid-date", "The date unit is not supported.") : { type: "number", value: String(result) };
}

function dateEdge(name: "dateStart" | "dateEnd", value: FormulaValue | undefined): FormulaValue {
  if (!value) return failure("invalid-date", "A date is required.");
  const raw = unwrap(value);
  if (raw.type === "range") return name === "dateStart" ? raw.start : raw.end;
  if (raw.type === "date" || raw.type === "datetime") return raw;
  return failure("invalid-date", "dateStart and dateEnd require a date.");
}

function datePart(name: string, value: FormulaValue | undefined): FormulaValue {
  if (!value) return failure("invalid-date", "A date is required.");
  const date = datePartsOf(unwrap(value));
  if (!date) return failure("invalid-date", "The value is not a date.");
  const result = name === "year" ? date.year : name === "month" ? date.month : name === "date" ? date.day : name === "day" ? weekdayIndex(date) : isoWeek(date);
  return { type: "number", value: String(result) };
}

function lengthOf(value: FormulaValue | undefined): FormulaValue {
  if (!value) return failure("invalid-argument-count", "length requires a value.");
  const raw = unwrap(value);
  if (raw.type === "text") return { type: "number", value: String([...raw.value].length) };
  if (raw.type === "list") return { type: "number", value: String(raw.items.length) };
  return failure("type-mismatch", "length applies to text or a list.");
}

function textAt(value: FormulaValue | undefined): string | FormulaValue {
  if (!value) return failure("invalid-argument", "Text was required.");
  const raw = unwrap(value);
  return raw.type === "text" ? raw.value : failure("type-mismatch", "Text was required.");
}

function substring(values: readonly FormulaValue[]): FormulaValue {
  const text = textAt(values[0]);
  const start = values[1] ? decimalOf(values[1]) : "0";
  const end = values[2] ? decimalOf(values[2]) : null;
  if (typeof text !== "string" || typeof start !== "string") return typeof text === "string" ? (start as FormulaValue) : text;
  const chars = [...text];
  const slice = chars.slice(Number(start), end === null ? undefined : Number(end)).join("");
  return { type: "text", value: slice };
}

function contains(values: readonly FormulaValue[]): FormulaValue {
  const text = textAt(values[0]);
  const needle = textAt(values[1]);
  if (typeof text !== "string" || typeof needle !== "string") return failure("type-mismatch", "contains requires two text values.");
  return { type: "boolean", value: text.includes(needle) };
}

function replace(name: "replace" | "replaceAll", values: readonly FormulaValue[]): FormulaValue {
  const text = textAt(values[0]);
  const pattern = textAt(values[1]);
  const replacement = textAt(values[2]);
  if (typeof text !== "string" || typeof pattern !== "string" || typeof replacement !== "string") return failure("type-mismatch", "replace requires text.");
  try {
    const expression = new RegExp(pattern, name === "replaceAll" ? "g" : "");
    return { type: "text", value: text.replace(expression, replacement) };
  } catch {
    return failure("invalid-argument", "The regular expression is invalid.");
  }
}

function repeat(values: readonly FormulaValue[]): FormulaValue {
  const text = textAt(values[0]);
  const count = values[1] ? decimalOf(values[1]) : failure("invalid-argument", "repeat requires a count.");
  if (typeof text !== "string" || typeof count !== "string") return typeof text === "string" ? (count as FormulaValue) : text;
  return { type: "text", value: text.repeat(Math.max(0, Number(count))) };
}

function split(values: readonly FormulaValue[]): FormulaValue {
  const text = textAt(values[0]);
  const separator = textAt(values[1]);
  if (typeof text !== "string" || typeof separator !== "string") return failure("type-mismatch", "split requires text.");
  return { type: "list", items: text.split(separator).map((item) => ({ type: "text", value: item })) };
}

function join(values: readonly FormulaValue[]): FormulaValue {
  const list = values[0] && unwrap(values[0]).type === "list" ? (unwrap(values[0]) as { items: readonly FormulaValue[] }).items : null;
  const separator = values[1] ? textAt(values[1]) : ",";
  if (!list || typeof separator !== "string") return failure("type-mismatch", "join requires a list.");
  return { type: "text", value: list.map(display).join(separator) };
}

function slice(values: readonly FormulaValue[]): FormulaValue {
  const raw = values[0] ? unwrap(values[0]) : { type: "empty" as const };
  const start = values[1] ? decimalOf(values[1]) : "0";
  const end = values[2] ? decimalOf(values[2]) : null;
  if (raw.type !== "list" || typeof start !== "string") return failure("type-mismatch", "slice requires a list.");
  return { type: "list", items: raw.items.slice(Number(start), end === null ? undefined : Number(end)) };
}

function pick(name: string, values: readonly FormulaValue[]): FormulaValue {
  const raw = values[0] ? unwrap(values[0]) : { type: "empty" as const };
  if (raw.type !== "list") return failure("type-mismatch", `${name} requires a list.`);
  if (name === "first") return raw.items[0] ?? { type: "empty" };
  if (name === "last") return raw.items[raw.items.length - 1] ?? { type: "empty" };
  const index = values[1] ? decimalOf(values[1]) : failure("invalid-argument", "at requires an index.");
  if (typeof index !== "string") return index;
  return raw.items[Number(index)] ?? { type: "empty" };
}

function flat(value: FormulaValue | undefined): FormulaValue {
  if (!value || unwrap(value).type !== "list") return failure("type-mismatch", "flat requires a list.");
  const items = (unwrap(value) as { items: readonly FormulaValue[] }).items.flatMap((item) => (unwrap(item).type === "list" ? (unwrap(item) as { items: readonly FormulaValue[] }).items : [item]));
  return { type: "list", items };
}

function unique(value: FormulaValue | undefined): FormulaValue {
  if (!value || unwrap(value).type !== "list") return failure("type-mismatch", "unique requires a list.");
  const seen = new Set<string>();
  const items = (unwrap(value) as { items: readonly FormulaValue[] }).items.filter((item) => {
    const key = JSON.stringify(unwrap(item));
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return { type: "list", items };
}

function reverse(value: FormulaValue | undefined): FormulaValue {
  if (!value || unwrap(value).type !== "list") return failure("type-mismatch", "reverse requires a list.");
  return { type: "list", items: [...(unwrap(value) as { items: readonly FormulaValue[] }).items].reverse() };
}

function concat(values: readonly FormulaValue[]): FormulaValue {
  const items = values.flatMap((value) => (unwrap(value).type === "list" ? (unwrap(value) as { items: readonly FormulaValue[] }).items : [value]));
  return { type: "list", items };
}

function includes(values: readonly FormulaValue[]): FormulaValue {
  const raw = values[0] ? unwrap(values[0]) : { type: "empty" as const };
  if (raw.type !== "list" || !values[1]) return failure("type-mismatch", "includes requires a list and a value.");
  return { type: "boolean", value: raw.items.some((item) => compare(item, values[1] as FormulaValue) === 0) };
}

function numbersOf(values: readonly FormulaValue[]): string[] | FormulaValue {
  const numbers: string[] = [];
  for (const value of values) {
    const raw = unwrap(value);
    const source = raw.type === "list" ? raw.items : [value];
    for (const item of source) {
      const number = decimalOf(item);
      if (typeof number !== "string") return number;
      numbers.push(number);
    }
  }
  return numbers;
}

function aggregate(name: string, values: readonly FormulaValue[]): FormulaValue {
  const numbers = numbersOf(values);
  if (!Array.isArray(numbers)) return numbers;
  if (numbers.length === 0) return { type: "empty" };
  if (name === "sum") return { type: "number", value: canonicalNumber(numbers.reduce((total, item) => total.plus(item), numberFrom("0"))) };
  if (name === "min") return { type: "number", value: numbers.reduce((best, item) => (numberFrom(item).lessThan(best) ? item : best)) };
  if (name === "max") return { type: "number", value: numbers.reduce((best, item) => (numberFrom(item).greaterThan(best) ? item : best)) };
  if (name === "mean") return { type: "number", value: canonicalNumber(numbers.reduce((total, item) => total.plus(item), numberFrom("0")).dividedBy(numbers.length)) };
  const ordered = [...numbers].sort((left, right) => compare({ type: "number", value: left }, { type: "number", value: right }));
  const middle = Math.floor(ordered.length / 2);
  const median = ordered.length % 2 === 1 ? ordered[middle] ?? "0" : canonicalNumber(numberFrom(ordered[middle - 1] ?? "0").plus(ordered[middle] ?? "0").dividedBy(2));
  return { type: "number", value: median };
}

function mathOne(name: string, values: readonly FormulaValue[]): FormulaValue {
  const value = values[0] ? decimalOf(values[0]) : failure("invalid-argument-count", `${name} requires a number.`);
  if (typeof value !== "string") return value;
  const decimal = numberFrom(value);
  if (name === "abs") return { type: "number", value: canonicalNumber(decimal.abs()) };
  if (name === "ceil") return { type: "number", value: canonicalNumber(decimal.ceil()) };
  if (name === "floor") return { type: "number", value: canonicalNumber(decimal.floor()) };
  if (name === "sqrt") {
    if (decimal.isNegative()) return failure("invalid-argument", "A negative square root has no source-defined result.");
    return { type: "number", value: canonicalNumber(decimal.sqrt()) };
  }
  const places = values[1] ? decimalOf(values[1]) : "0";
  if (typeof places !== "string") return places;
  const scale = Number(places);
  if (scale >= 0) return { type: "number", value: canonicalNumber(decimal.toDecimalPlaces(scale, 4)) };
  const factor = numberFrom("10").pow(-scale);
  return { type: "number", value: canonicalNumber(decimal.dividedBy(factor).toDecimalPlaces(0, 4).times(factor)) };
}

function mathTwo(name: string, values: readonly FormulaValue[]): FormulaValue {
  const left = values[0] ? decimalOf(values[0]) : failure("invalid-argument", "Two numbers are required.");
  const right = values[1] ? decimalOf(values[1]) : failure("invalid-argument", "Two numbers are required.");
  if (typeof left !== "string") return left;
  if (typeof right !== "string") return right;
  const op = name === "add" ? "+" : name === "subtract" ? "-" : name === "multiply" ? "*" : name === "divide" ? "/" : "%";
  return binary(op, { type: "number", value: left }, { type: "number", value: right });
}

function toNumber(value: FormulaValue | undefined): FormulaValue {
  if (!value) return failure("invalid-argument", "toNumber requires a value.");
  const raw = unwrap(value);
  if (raw.type === "number") return raw;
  if (raw.type === "boolean") return { type: "number", value: raw.value ? "1" : "0" };
  if (raw.type === "text") {
    try {
      return { type: "number", value: canonicalNumber(numberFrom(raw.value)) };
    } catch {
      return failure("invalid-argument", "The text is not a number.");
    }
  }
  return failure("unsupported-semantic-behavior", "toNumber for this type is not verified.");
}

function sortValues(items: readonly FormulaValue[]): FormulaValue {
  return { type: "list", items: [...items].sort(compare) };
}

function compare(left: FormulaValue, right: FormulaValue): number {
  const a = unwrap(left);
  const b = unwrap(right);
  if (a.type === "number" && b.type === "number") return numberFrom(a.value).comparedTo(b.value);
  if (a.type === "text" && b.type === "text") return a.value < b.value ? -1 : a.value > b.value ? 1 : 0;
  if (a.type === "boolean" && b.type === "boolean") return Number(a.value) - Number(b.value);
  if (a.type === "date" && b.type === "date") return Date.UTC(a.date.year, a.date.month - 1, a.date.day) - Date.UTC(b.date.year, b.date.month - 1, b.date.day);
  if (a.type === "page" && b.type === "page") return a.page.collectionId === b.page.collectionId && a.page.id === b.page.id ? 0 : 1;
  if (a.type === "list" && b.type === "page" && a.items.length === 1) return compare(a.items[0] ?? { type: "empty" }, b);
  if (a.type === "page" && b.type === "list" && b.items.length === 1) return compare(a, b.items[0] ?? { type: "empty" });
  if (a.type === "list" && b.type === "list" && a.items.length === b.items.length) {
    for (let index = 0; index < a.items.length; index += 1) {
      const result = compare(a.items[index] ?? { type: "empty" }, b.items[index] ?? { type: "empty" });
      if (result !== 0) return result;
    }
    return 0;
  }
  if (a.type === "empty" && b.type === "empty") return 0;
  return display(a) < display(b) ? -1 : display(a) > display(b) ? 1 : 0;
}

export function astUses(node: AstNode, names: Set<string>): boolean {
  if (node.kind === "call" || (node.kind === "method" && node.called)) names.add(node.kind === "call" ? node.name : node.name);
  if (node.kind === "unresolved") names.add("unresolved");
  if (node.kind === "unary" || node.kind === "not") return astUses(node.expr, names);
  if (node.kind === "binary" || node.kind === "logical") return astUses(node.left, names) || astUses(node.right, names);
  if (node.kind === "conditional") return astUses(node.condition, names) || astUses(node.whenTrue, names) || astUses(node.whenFalse, names);
  if (node.kind === "list") return node.items.some((item) => astUses(item, names));
  if (node.kind === "call" || node.kind === "method") return node.args.some((item) => astUses(item, names)) || (node.kind === "method" && astUses(node.object, names));
  if (node.kind === "lets") return node.bindings.some((binding) => astUses(binding.value, names)) || astUses(node.body, names);
  return false;
}
