import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { destinations } from "../navigation/destinations";

function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, "utf8"));
}

describe("prompt 04 exports", () => {
  it("parses the machine-readable design documents", () => {
    const tokens = readJson("docs/design-system/prompt-04/exports/design-tokens.json") as { light: { text: string }; dark: { text: string } };
    const registry = readJson("docs/design-system/prompt-04/exports/navigation-registry.json") as { destinations: { id: string }[] };
    const screens = readJson("docs/design-system/prompt-04/exports/screen-inventory.json") as { screens: { id: string }[] };
    const components = readJson("docs/design-system/prompt-04/exports/component-inventory.json") as { components: { name: string }[] };
    expect(tokens.light.text).toBeTruthy();
    expect(tokens.dark.text).toBeTruthy();
    expect(registry.destinations.map((item) => item.id)).toEqual(destinations.map((item) => item.id));
    expect(screens.screens.map((item) => item.id)).toEqual([...destinations.map((item) => item.id), "menu"]);
    const names = components.components.map((item) => item.name);
    for (const file of ["src/design-system/components.tsx", "src/design-system/text.tsx", "src/design-system/icons.tsx", "src/design-system/theme.tsx"]) {
      for (const match of readFileSync(file, "utf8").matchAll(/export function (\w+)/g)) {
        expect(names).toContain(match[1]);
      }
    }
  });
});
