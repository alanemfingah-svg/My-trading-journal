import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

const directory = "docs/implementation/prompt-06/exports";

describe("prompt 06 exports", () => {
  it("matches the coverage counts and stays valid JSON", () => {
    const coverage = JSON.parse(readFileSync(`${directory}/formula-coverage.json`, "utf8"));
    const functions = JSON.parse(readFileSync(`${directory}/function-runtime-registry.json`, "utf8"));
    const graph = JSON.parse(readFileSync(`${directory}/dependency-runtime-graph.json`, "utf8"));
    const unresolved = JSON.parse(readFileSync(`${directory}/unresolved-formulas.json`, "utf8"));
    const registry = JSON.parse(readFileSync(`${directory}/formula-runtime-registry.json`, "utf8"));
    expect(coverage.loaded).toBe(423);
    expect(coverage.parsed).toBe(423);
    expect(coverage.executable).toBe(422);
    expect(coverage.blocked).toBe(1);
    expect(coverage.semanticParityVerified).toBe(2);
    expect(functions.count).toBe(60);
    expect(functions.functions).toHaveLength(60);
    expect(graph.edgeCount).toBe(3924);
    expect(graph.cycleCount).toBe(0);
    expect(unresolved.formulas[0].token).toBe("~DIU");
    expect(registry.formulas).toHaveLength(423);
    expect(registry.formulas.filter((formula: { compilationStatus: string }) => formula.compilationStatus === "blocked")).toHaveLength(1);
  });
});
