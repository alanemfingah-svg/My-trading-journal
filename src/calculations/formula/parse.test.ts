import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { FormulaParseError } from "./types";
import { parseFormula } from "./parse";

const properties = JSON.parse(readFileSync("docs/source-reconstruction/prompt-03/exports/property-register.json", "utf8")).properties as {
  databaseId: string;
  propertyId: string;
  property: string;
}[];
const catalog = JSON.parse(readFileSync("docs/source-reconstruction/prompt-03/exports/formula-catalog.json", "utf8")) as {
  formulas: { expression: string; property: string; propertyId: string; tokenReferences: { collectionId: string; propertyId: string }[] }[];
};
const names = new Map(properties.map((property) => [`${property.databaseId}\u0000${property.propertyId}`, property.property]));

describe("formula parser", () => {
  it("parses every recovered expression", () => {
    const failures: string[] = [];
    for (const formula of catalog.formulas) {
      const phrases = formula.tokenReferences
        .map((token) => names.get(`${token.collectionId}\u0000${token.propertyId}`))
        .filter((name): name is string => Boolean(name));
      try {
        parseFormula(formula.expression, phrases);
      } catch (error) {
        const message = error instanceof FormulaParseError ? error.message : "unknown";
        failures.push(`${formula.propertyId} ${formula.property}: ${message}`);
      }
    }
    expect(failures).toEqual([]);
  });
});
