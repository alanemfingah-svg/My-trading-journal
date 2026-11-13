export const AST_VERSION = "prompt-06-ast-1";
export const PRECISION_POLICY_VERSION = "prompt-06-decimal-1";

export type PageRef = {
  readonly collectionId: string;
  readonly id: string;
};

export type DateParts = {
  readonly year: number;
  readonly month: number;
  readonly day: number;
};

export type FormulaValue =
  | { readonly type: "empty" }
  | { readonly type: "boolean"; readonly value: boolean }
  | { readonly type: "number"; readonly value: string }
  | { readonly type: "text"; readonly value: string }
  | { readonly type: "date"; readonly date: DateParts }
  | { readonly type: "datetime"; readonly iso: string; readonly zone: string }
  | { readonly type: "range"; readonly start: FormulaValue; readonly end: FormulaValue }
  | { readonly type: "list"; readonly items: readonly FormulaValue[] }
  | { readonly type: "page"; readonly page: PageRef }
  | { readonly type: "styled"; readonly value: FormulaValue; readonly style: readonly string[] }
  | { readonly type: "error"; readonly error: FormulaFailure };

export type FormulaFailure = {
  readonly category: string;
  readonly message: string;
  readonly collectionId?: string;
  readonly propertyId?: string;
};

export type AstNode =
  | { readonly kind: "number"; readonly text: string }
  | { readonly kind: "text"; readonly text: string }
  | { readonly kind: "boolean"; readonly value: boolean }
  | { readonly kind: "unresolved"; readonly token: string }
  | { readonly kind: "name"; readonly name: string }
  | { readonly kind: "current" }
  | { readonly kind: "index" }
  | { readonly kind: "local"; readonly name: string }
  | { readonly kind: "unary"; readonly op: "-"; readonly expr: AstNode }
  | { readonly kind: "not"; readonly expr: AstNode }
  | { readonly kind: "binary"; readonly op: string; readonly left: AstNode; readonly right: AstNode }
  | { readonly kind: "logical"; readonly op: "and" | "or"; readonly left: AstNode; readonly right: AstNode }
  | { readonly kind: "conditional"; readonly condition: AstNode; readonly whenTrue: AstNode; readonly whenFalse: AstNode }
  | { readonly kind: "list"; readonly items: readonly AstNode[] }
  | { readonly kind: "call"; readonly name: string; readonly args: readonly AstNode[] }
  | { readonly kind: "method"; readonly object: AstNode; readonly name: string; readonly args: readonly AstNode[]; readonly called: boolean }
  | { readonly kind: "lets"; readonly bindings: readonly { readonly name: string; readonly value: AstNode }[]; readonly body: AstNode };

export class FormulaParseError extends Error {
  readonly category = "parse";
  constructor(message: string) {
    super(message);
    this.name = "FormulaParseError";
  }
}

export function failure(category: string, message: string, collectionId?: string, propertyId?: string): FormulaValue {
  return { type: "error", error: { category, message, collectionId, propertyId } };
}

export function isError(value: FormulaValue): value is { type: "error"; error: FormulaFailure } {
  return value.type === "error";
}
