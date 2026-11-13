import { FormulaParseError, type AstNode } from "./types";

type Token =
  | { kind: "number"; text: string }
  | { kind: "text"; text: string }
  | { kind: "name"; name: string }
  | { kind: "ident"; name: string }
  | { kind: "unresolved"; token: string }
  | { kind: "op"; op: string }
  | { kind: "eof" };

const KEYWORDS = new Set(["if", "ifs", "and", "or", "not", "true", "false", "let", "lets", "current", "index"]);

function isWord(char: string | undefined): boolean {
  return char !== undefined && /[A-Za-z0-9_]/.test(char);
}

export function tokenize(expression: string, phrases: readonly string[]): Token[] {
  const ordered = [...phrases].sort((left, right) => right.length - left.length);
  const tokens: Token[] = [];
  let index = 0;
  while (index < expression.length) {
    const char = expression[index];
    if (char === undefined) break;
    if (char === " " || char === "\n" || char === "\t" || char === "\r") {
      index += 1;
      continue;
    }
    if (char === "/" && expression[index + 1] === "*") {
      const end = expression.indexOf("*/", index + 2);
      if (end < 0) throw new FormulaParseError("A comment was not closed.");
      index = end + 2;
      continue;
    }
    if (expression.startsWith("[~DIU]", index)) {
      tokens.push({ kind: "unresolved", token: "~DIU" });
      index += "[~DIU]".length;
      continue;
    }
    if (char === '"') {
      let text = "";
      index += 1;
      while (index < expression.length) {
        const current = expression[index];
        if (current === "\\") {
          const next = expression[index + 1];
          text += next === "n" ? "\n" : next === "t" ? "\t" : (next ?? "");
          index += 2;
          continue;
        }
        if (current === '"') {
          index += 1;
          break;
        }
        text += current ?? "";
        index += 1;
      }
      tokens.push({ kind: "text", text });
      continue;
    }
    const phrase = ordered.find((name) => {
      if (!expression.startsWith(name, index)) return false;
      const next = expression[index + name.length];
      return !(isWord(name[name.length - 1]) && isWord(next));
    });
    if (phrase) {
      tokens.push({ kind: "name", name: phrase });
      index += phrase.length;
      continue;
    }
    if (/[0-9]/.test(char) || (char === "." && /[0-9]/.test(expression[index + 1] ?? ""))) {
      const match = /^[0-9]+(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/.exec(expression.slice(index));
      if (!match) throw new FormulaParseError("A number could not be read.");
      tokens.push({ kind: "number", text: match[0] });
      index += match[0].length;
      continue;
    }
    if (/[A-Za-z_]/.test(char)) {
      const match = /^[A-Za-z_][A-Za-z0-9_]*/.exec(expression.slice(index));
      const name = match?.[0] ?? char;
      tokens.push(KEYWORDS.has(name) ? { kind: "ident", name } : { kind: "ident", name });
      index += name.length;
      continue;
    }
    const two = expression.slice(index, index + 2);
    if (["==", "!=", ">=", "<=", "&&", "||"].includes(two)) {
      tokens.push({ kind: "op", op: two });
      index += 2;
      continue;
    }
    if ("+-*/%?:().,![]<>^".includes(char)) {
      tokens.push({ kind: "op", op: char });
      index += 1;
      continue;
    }
    throw new FormulaParseError(`Unexpected character at ${index}.`);
  }
  tokens.push({ kind: "eof" });
  return tokens;
}

class Parser {
  private index = 0;
  private readonly tokens: readonly Token[];
  constructor(tokens: readonly Token[]) {
    this.tokens = tokens;
  }

  parse(): AstNode {
    const node = this.parseConditional();
    if (this.peek().kind !== "eof") throw new FormulaParseError("The expression has unused tokens.");
    return node;
  }

  private peek(): Token {
    return this.tokens[this.index] ?? { kind: "eof" };
  }

  private take(): Token {
    const token = this.peek();
    this.index += 1;
    return token;
  }

  private eatOp(op: string): boolean {
    const token = this.peek();
    if (token.kind === "op" && token.op === op) {
      this.index += 1;
      return true;
    }
    return false;
  }

  private parseConditional(): AstNode {
    const condition = this.parseOr();
    if (!this.eatOp("?")) return condition;
    const whenTrue = this.parseConditional();
    if (!this.eatOp(":")) throw new FormulaParseError("A conditional is missing its false branch.");
    return { kind: "conditional", condition, whenTrue, whenFalse: this.parseConditional() };
  }

  private identIs(name: string): boolean {
    const token = this.peek();
    return token.kind === "ident" && token.name === name;
  }

  private followedByCall(): boolean {
    const next = this.tokens[this.index + 1];
    return next?.kind === "op" && next.op === "(";
  }

  private parseOr(): AstNode {
    let left = this.parseAnd();
    while (this.identIs("or") && !this.followedByCall()) {
      this.take();
      left = { kind: "logical", op: "or", left, right: this.parseAnd() };
    }
    return left;
  }

  private parseAnd(): AstNode {
    let left = this.parseNot();
    while (this.identIs("and") && !this.followedByCall()) {
      this.take();
      left = { kind: "logical", op: "and", left, right: this.parseNot() };
    }
    return left;
  }

  private parseNot(): AstNode {
    if ((this.identIs("not") && !this.followedByCall()) || (this.peek().kind === "op" && (this.peek() as { op: string }).op === "!")) {
      this.take();
      return { kind: "not", expr: this.parseNot() };
    }
    return this.parseComparison();
  }

  private parseComparison(): AstNode {
    let left = this.parseAddition();
    const token = this.peek();
    if (token.kind === "op" && ["==", "!=", ">", ">=", "<", "<="].includes(token.op)) {
      this.index += 1;
      left = { kind: "binary", op: token.op, left, right: this.parseAddition() };
    }
    return left;
  }

  private parseAddition(): AstNode {
    let left = this.parseProduct();
    while (this.peek().kind === "op" && ((this.peek() as { op: string }).op === "+" || (this.peek() as { op: string }).op === "-")) {
      const op = (this.take() as { op: string }).op;
      left = { kind: "binary", op, left, right: this.parseProduct() };
    }
    return left;
  }

  private parseProduct(): AstNode {
    let left = this.parsePower();
    while (this.peek().kind === "op" && ["*", "/", "%"].includes((this.peek() as { op: string }).op)) {
      const op = (this.take() as { op: string }).op;
      left = { kind: "binary", op, left, right: this.parsePower() };
    }
    return left;
  }

  private parsePower(): AstNode {
    const left = this.parseUnary();
    if (!this.eatOp("^")) return left;
    return { kind: "binary", op: "^", left, right: this.parsePower() };
  }

  private parseUnary(): AstNode {
    if (this.eatOp("-")) return { kind: "unary", op: "-", expr: this.parseUnary() };
    return this.parsePostfix();
  }

  private parsePostfix(): AstNode {
    let node = this.parsePrimary();
    while (this.eatOp(".")) {
      const token = this.take();
      if (token.kind !== "ident" && token.kind !== "name") throw new FormulaParseError("A property or function was expected after a dot.");
      const name = token.kind === "ident" ? token.name : token.name;
      if (this.eatOp("(")) {
        node = { kind: "method", object: node, name, args: this.parseArguments(), called: true };
      } else {
        node = { kind: "method", object: node, name, args: [], called: false };
      }
    }
    return node;
  }

  private parsePrimary(): AstNode {
    const token = this.peek();
    if (token.kind === "number") {
      this.take();
      return { kind: "number", text: token.text };
    }
    if (token.kind === "text") {
      this.take();
      return { kind: "text", text: token.text };
    }
    if (token.kind === "unresolved") {
      this.take();
      return { kind: "unresolved", token: token.token };
    }
    if (token.kind === "name") {
      this.take();
      return { kind: "name", name: token.name };
    }
    if (token.kind === "ident") {
      this.take();
      if (token.name === "true" || token.name === "false") return { kind: "boolean", value: token.name === "true" };
      if (token.name === "current") return { kind: "current" };
      if (token.name === "index") return { kind: "index" };
      if ((token.name === "let" || token.name === "lets" || token.name === "if" || token.name === "ifs" || token.name === "and" || token.name === "or" || token.name === "not") && this.eatOp("(")) {
        if (token.name === "let" || token.name === "lets") return this.parseLet(token.name);
        return { kind: "call", name: token.name, args: this.parseArguments() };
      }
      if (this.eatOp("(")) return { kind: "call", name: token.name, args: this.parseArguments() };
      return { kind: "local", name: token.name };
    }
    if (token.kind === "op" && token.op === "(") {
      this.take();
      const inner = this.parseConditional();
      if (!this.eatOp(")")) throw new FormulaParseError("A parenthesis was not closed.");
      return inner;
    }
    if (token.kind === "op" && token.op === "[") {
      this.take();
      const items: AstNode[] = [];
      if (!this.eatOp("]")) {
        items.push(this.parseConditional());
        while (this.eatOp(",")) items.push(this.parseConditional());
        if (!this.eatOp("]")) throw new FormulaParseError("A list was not closed.");
      }
      return { kind: "list", items };
    }
    throw new FormulaParseError("An expression was expected.");
  }

  private parseLet(kind: "let" | "lets"): AstNode {
    const bindings: { name: string; value: AstNode }[] = [];
    while (this.peek().kind === "ident") {
      const ahead = this.tokens[this.index + 1];
      if (ahead?.kind !== "op" || ahead.op !== ",") break;
      const name = (this.take() as { name: string }).name;
      this.eatOp(",");
      bindings.push({ name, value: this.parseConditional() });
      if (!this.eatOp(",")) break;
    }
    const body = this.parseConditional();
    if (!this.eatOp(")")) throw new FormulaParseError(`A ${kind} expression was not closed.`);
    if (bindings.length === 0) throw new FormulaParseError("A let expression has no binding.");
    return { kind: "lets", bindings, body };
  }

  private parseArguments(): AstNode[] {
    const args: AstNode[] = [];
    if (this.eatOp(")")) return args;
    args.push(this.parseConditional());
    while (this.eatOp(",")) args.push(this.parseConditional());
    if (!this.eatOp(")")) throw new FormulaParseError("A function call was not closed.");
    return args;
  }
}

export function parseFormula(expression: string, phrases: readonly string[]): AstNode {
  return new Parser(tokenize(expression, phrases)).parse();
}
