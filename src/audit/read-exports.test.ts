import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import {
  readAutomationCorpus,
  readFormulaCorpus,
  readReferenceCorpus,
  readRelationCorpus,
  readViewCorpus,
} from "./read-exports";

function readExport(name: string): unknown {
  const path = resolve(process.cwd(), "docs/source-audit/exports", name);
  return JSON.parse(readFileSync(path, "utf8"));
}

describe("source export readers", () => {
  it("reports the recovered counts without evaluating formulas", () => {
    const formulas = readFormulaCorpus(readExport("formulas.json") as never);
    expect(formulas.expressionCount).toBe(423);
    expect(formulas.resolvedCount).toBe(422);
    expect(formulas.unresolvedCount).toBe(1);
    expect(formulas.unresolvedReferences[0]?.expression).toContain("[~DIU]");
    expect(formulas.unresolvedReferences[0]?.expression).not.toContain("Direction");

    const automations = readAutomationCorpus(
      readExport("button-automations.json") as never,
    );
    expect(automations.automationCount).toBe(16);
    expect(automations.actionCount).toBe(24);
    expect(automations.sequences.every((sequence) => sequence.actionTypes.length > 0)).toBe(
      true,
    );

    const relations = readRelationCorpus(readExport("relations-rollups.json") as never);
    expect(relations.relationCount).toBe(215);
    expect(relations.rollupCount).toBe(1);
    expect(relations.missingTargetIds).toEqual([
      "2279a196-6e7d-80e1-970c-000b14c0f4cd",
      "3f0a8f99-d332-45d9-981d-403040854a4c",
      "aa6688a3-b329-42db-b550-f02248683b78",
    ]);

    const views = readViewCorpus(readExport("views.json") as never);
    expect(views.capturedCount).toBe(250);
    expect(views.inventoryStatus).toBe("incomplete");

    const reference = readReferenceCorpus(readExport("reference-catalog.json") as never);
    expect(reference.books.map((book) => book.title)).toEqual([
      "The Intelligent Investor",
      "Trade Your Way to Financial Freedom",
      "The Disciplined Trader",
      "Trading In The Zone",
    ]);
    expect(reference.authors).toHaveLength(3);
    expect(reference.bookCategories).toHaveLength(0);
    expect(reference.resources.map((resource) => resource.url)).toEqual([
      "https://www.barchart.com/",
      "Tradingview.com",
      "forexfactory.com",
      "https://treasurydirect.gov/auctions/upcoming/",
      "",
      "https://www.myfxbook.com/",
    ]);
    expect(reference.resourceCategories).toHaveLength(4);
    expect(reference.resourceTypes).toHaveLength(11);
    expect(reference.quote).toBe("The key to successful trading is emotional control.");
  });
});
