import { describe, expect, it } from "vitest";

import { contrastRatio, darkColors, lightColors } from "../design-system/tokens";
import { destinationById, destinations, destinationsInGroup, filterDestinations, pathForDestination, quickActions, tabDestinationIds } from "./destinations";
import { screenBlueprints } from "./screen-blueprints";

describe("journal navigation", () => {
  it("preserves every original primary and secondary destination", () => {
    expect(destinationsInGroup("primary").map((item) => item.id)).toEqual([
      "dashboard",
      "journal",
      "system",
      "backtesting",
      "bias-review",
      "chart",
      "news",
      "research",
      "leaderboard",
    ]);
    expect(destinationsInGroup("secondary").map((item) => item.id)).toEqual([
      "tasks",
      "goals",
      "habits",
      "notebook",
      "bookshelf",
      "resources",
      "finance-tracker",
      "escape",
      "system-database",
    ]);
  });

  it("keeps the six verified quick actions separate from Settings and Streaks", () => {
    expect(quickActions().map((item) => item.sourceLabel)).toEqual([
      "Accounts",
      "Models",
      "New Trade",
      "New Task",
      "New Goal",
      "New Note",
    ]);
    expect(destinationById("settings")?.group).toBe("utility");
    expect(destinationById("settings")?.verifiedInNotion).toBe(false);
    expect(destinationById("streaks")?.group).toBe("utility");
    expect(destinationById("streaks")?.evidence).toBe("user-requirement");
  });

  it("uses stable ids and preserves source spellings", () => {
    const ids = destinations.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    const backtesting = destinationById("backtesting");
    expect(backtesting && "sourceSpelling" in backtesting ? backtesting.sourceSpelling : undefined).toBe("Backtesing");
    expect(destinationById("leaderboard")?.sourceLabel).toBe("LeaderBoard");
    expect(tabDestinationIds).toEqual(["dashboard", "journal", "chart", "menu"]);
    expect(pathForDestination("dashboard")).toBe("/");
    expect(pathForDestination("journal")).toBe("/journal");
    expect(pathForDestination("system")).toBe("/destination/system");
  });

  it("filters destination names and leaves private records out of search", () => {
    expect(filterDestinations("backtesing").map((item) => item.id)).toEqual(["backtesting"]);
    expect(filterDestinations("settings").map((item) => item.id)).toEqual(["settings"]);
    expect(filterDestinations("").length).toBe(destinations.length);
    expect(filterDestinations("secret balance 1234")).toEqual([]);
  });

  it("gives every destination a screen blueprint without fake figures", () => {
    for (const destination of destinations) {
      const blueprint = screenBlueprints[destination.id];
      expect(blueprint.emptyMessage.length).toBeGreaterThan(20);
      expect(blueprint.emptyMessage.toLowerCase()).not.toContain("coming soon");
      expect(JSON.stringify(blueprint)).not.toMatch(/\$\d|win rate|0%/i);
    }
  });
});

describe("theme contrast", () => {
  it("keeps body text and primary button text at AA contrast in both themes", () => {
    for (const color of [lightColors, darkColors]) {
      expect(contrastRatio(color.text, color.background)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(color.text, color.surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(color.onPrimary, color.primary)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(color.textMuted, color.background)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(color.disabled, color.surface)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
