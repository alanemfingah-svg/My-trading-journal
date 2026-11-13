import { FormulaParseError } from "./types";
import { astUses } from "./evaluate";
import { parseFormula } from "./parse";
import type { CompiledFormula, PropertyInfo } from "./evaluate";

export type SourceProperty = {
  readonly databaseId: string;
  readonly propertyId: string;
  readonly property: string;
  readonly type: string;
};

export type SourceFormula = {
  readonly databaseId: string;
  readonly propertyId: string;
  readonly expression: string;
  readonly tokenReferences: readonly { readonly collectionId: string; readonly propertyId: string }[];
  readonly unresolvedTokens?: readonly string[];
};

export type SourceRelation = {
  readonly sourceCollectionId: string;
  readonly sourcePropertyId: string;
  readonly targetCollectionId: string | null;
  readonly targetResolved: boolean;
};

const SOURCE_FUNCTIONS = [
  "abs", "and", "at", "ceil", "concat", "contains", "date", "dateAdd", "dateBetween", "dateEnd", "dateStart", "dateSubtract", "day", "divide", "empty", "every", "filter", "first", "flat", "floor", "format", "formatDate", "formatNumber", "if", "ifs", "includes", "join", "last", "length", "let", "lets", "map", "max", "mean", "median", "min", "mod", "month", "multiply", "not", "now", "or", "parseDate", "repeat", "replace", "replaceAll", "reverse", "round", "slice", "sort", "split", "sqrt", "style", "substring", "sum", "toNumber", "today", "unique", "week", "year",
] as const;

export function compileCatalog(input: {
  properties: readonly SourceProperty[];
  formulas: readonly SourceFormula[];
  relations: readonly SourceRelation[];
}): { formulas: CompiledFormula[]; properties: Map<string, PropertyInfo[]> } {
  const names = new Map(input.properties.map((property) => [`${property.databaseId}\u0000${property.propertyId}`, property.property]));
  const byCollection = new Map<string, PropertyInfo[]>();
  for (const property of input.properties) {
    const info: PropertyInfo = {
      collectionId: property.databaseId,
      propertyId: property.propertyId,
      name: property.property,
      formula: property.type === "formula",
      relation: property.type === "relation",
    };
    const list = byCollection.get(property.databaseId) ?? [];
    list.push(info);
    byCollection.set(property.databaseId, list);
  }
  const formulas = input.formulas.map((formula) => {
    const phrases = formula.tokenReferences
      .map((token) => names.get(`${token.collectionId}\u0000${token.propertyId}`))
      .filter((name): name is string => Boolean(name));
    const unresolved = (formula.unresolvedTokens ?? []).includes("~DIU") || formula.expression.includes("[~DIU]");
    try {
      const ast = parseFormula(formula.expression, phrases);
      const functions = new Set<string>();
      astUses(ast, functions);
      functions.delete("unresolved");
      const unknown = [...functions].filter((name) => !SOURCE_FUNCTIONS.includes(name as (typeof SOURCE_FUNCTIONS)[number]));
      if (unresolved || functions.has("unresolved") || unknown.length > 0) {
        return {
          collectionId: formula.databaseId,
          propertyId: formula.propertyId,
          expression: formula.expression,
          ast,
          status: "blocked" as const,
          message: unresolved ? "The source token ~DIU is unresolved." : `Unknown function ${unknown.join(", ")}.`,
          timeDependent: functions.has("now") || functions.has("today"),
          functions: [...functions],
        };
      }
      return {
        collectionId: formula.databaseId,
        propertyId: formula.propertyId,
        expression: formula.expression,
        ast,
        status: "compiled" as const,
        timeDependent: functions.has("now") || functions.has("today"),
        functions: [...functions],
      };
    } catch (error) {
      return {
        collectionId: formula.databaseId,
        propertyId: formula.propertyId,
        expression: formula.expression,
        ast: null,
        status: "parse-error" as const,
        message: error instanceof FormulaParseError ? error.message : "The expression could not be parsed.",
        timeDependent: false,
        functions: [],
      };
    }
  });
  return { formulas, properties: byCollection };
}

export function schemaFrom(properties: ReadonlyMap<string, PropertyInfo[]>, relations: readonly SourceRelation[]) {
  const relationTargets = new Map(relations.filter((relation) => relation.targetResolved && relation.targetCollectionId).map((relation) => [`${relation.sourceCollectionId}\u0000${relation.sourcePropertyId}`, relation.targetCollectionId as string]));
  return {
    propertyByName(collectionId: string, name: string): PropertyInfo | undefined {
      const matches = (properties.get(collectionId) ?? []).filter((property) => property.name === name);
      return matches.length === 1 ? matches[0] : undefined;
    },
    relationTarget(collectionId: string, propertyId: string): string | undefined {
      return relationTargets.get(`${collectionId}\u0000${propertyId}`);
    },
  };
}
