import { describe, expect, it } from "vitest";

import { destinations, destinationsInGroup, tabDestinationIds } from "./destinations";

describe("navigation registry", () => {
  it("keeps every original module and the eight quick actions", () => {
    expect(destinationsInGroup("primary")).toHaveLength(9);
    expect(destinationsInGroup("secondary")).toHaveLength(9);
    expect(destinationsInGroup("quick-action")).toHaveLength(8);
    expect(destinations.map((destination) => destination.id)).toContain("escape");
    expect(destinations.map((destination) => destination.id)).toContain("system-database");
    expect(tabDestinationIds).toEqual(["dashboard", "journal", "chart", "menu"]);
    const backtesting = destinations.find((destination) => destination.id === "backtesting");
    expect(backtesting?.sourceSpelling).toBe("Backtesing");
    const settings = destinations.find((destination) => destination.id === "settings");
    expect(settings?.evidence).toBe("user-requirement");
  });
});
