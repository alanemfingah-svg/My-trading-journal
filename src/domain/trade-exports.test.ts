import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

describe("prompt 07 exports", () => {
  it("counts the inspected trades schema", () => {
    const directory = "docs/implementation/prompt-07/exports";
    const properties = JSON.parse(readFileSync(`${directory}/trade-source-property-registry.json`, "utf8"));
    const views = JSON.parse(readFileSync(`${directory}/trade-view-registry.json`, "utf8"));
    const relations = JSON.parse(readFileSync(`${directory}/trade-relation-registry.json`, "utf8"));
    const layout = JSON.parse(readFileSync(`${directory}/four-stage-field-layout.json`, "utf8"));
    expect(properties.count).toBe(44);
    expect(properties.properties).toHaveLength(44);
    expect(views.count).toBe(68);
    expect(views.chartCount).toBe(61);
    expect(relations.count).toBe(23);
    expect(layout.order).toEqual(["context", "execution", "risk", "performance"]);
    expect(layout.fields).toHaveLength(44);
  });
});
