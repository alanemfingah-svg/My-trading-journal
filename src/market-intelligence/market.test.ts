import { describe, expect, it } from "vitest";

import { MARKET_RESOURCES, searchResources } from "./catalog";
import { navigationDecision, tradingViewWidgetHtml } from "./policy";
import { emptyPreferences, rememberOpen, toggleFavorite } from "./preferences";
import { auctionCacheState, fetchAuctionPage, parseAuctionPage } from "./treasury";

describe("market intelligence", () => {
  it("keeps nine providers and does not turn restricted sites into widgets", () => {
    const providers = new Set(MARKET_RESOURCES.map((item) => item.provider));
    expect(providers.size).toBe(9);
    expect(MARKET_RESOURCES.find((item) => item.id === "barchart")?.integration).toBe("external_link");
    expect(MARKET_RESOURCES.find((item) => item.id === "forexfactory-calendar")?.integration).toBe("external_link");
    expect(MARKET_RESOURCES.find((item) => item.id === "escape-music")?.integration).toBe("external_link");
    expect(MARKET_RESOURCES.find((item) => item.id === "excalidraw")?.description).toContain("empty");
    expect(searchResources("heatmap").map((item) => item.id)).toEqual(["tradingview-forex-heatmap", "myfxbook-heatmap"]);
    expect(searchResources("")).toHaveLength(MARKET_RESOURCES.length);
  });

  it("allows only https hosts for a widget and blocks framing of Barchart", () => {
    const chart = MARKET_RESOURCES.find((item) => item.id === "tradingview-advanced-chart");
    const barchart = MARKET_RESOURCES.find((item) => item.id === "barchart");
    if (!chart || !barchart) throw new Error("missing resource");
    expect(navigationDecision(chart, "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js")).toBe("webview");
    expect(navigationDecision(chart, "http://s3.tradingview.com/widget")).toBe("block");
    expect(navigationDecision(chart, "https://evil.example/widget")).toBe("block");
    expect(navigationDecision(chart, "javascript:alert(1)")).toBe("block");
    expect(navigationDecision(barchart, "https://www.barchart.com/")).toBe("external");
    expect(navigationDecision(barchart, "https://www.barchart.com.evil/")).toBe("block");
    expect(tradingViewWidgetHtml("advanced-chart")).toContain("FX:EURUSD");
    expect(tradingViewWidgetHtml("advanced-chart")).not.toContain("sqlite");
  });

  it("parses a Treasury page without inventing dates and marks an old cache stale", async () => {
    const parsed = parseAuctionPage({
      data: [{
        record_date: "2026-11-13",
        auction_date: "2026-11-12",
        issue_date: "2026-11-17",
        maturity_date: "2027-11-15",
        security_type: "Note",
        security_term: "10-Year",
        cusip: "91282C000",
      }],
      meta: { page: 1, "total-pages": 2 },
    });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.page.records[0]?.auctionDate).toBe("2026-11-12");
    expect(parsed.page.records[0]?.issueDate).not.toBe(parsed.page.records[0]?.auctionDate);
    expect(parseAuctionPage({ data: [{ auction_date: 1 }] }).ok).toBe(false);
    expect(parseAuctionPage({}).ok).toBe(false);
    const fetched = await fetchAuctionPage(async () => ({
      ok: true,
      json: async () => ({ data: [], meta: { page: 1, "total-pages": 1 } }),
    }), 1);
    expect(fetched.ok && fetched.page.records).toEqual([]);
    const failed = await fetchAuctionPage(async () => {
      throw new Error("offline");
    }, 1);
    expect(failed.ok).toBe(false);
    expect(auctionCacheState({
      provider: "us-treasury",
      resource: "auctions_query",
      fetchedAt: "2026-11-01T00:00:00.000Z",
      page: parsed.page,
    }, "2026-11-13T00:00:00.000Z")).toBe("stale");
  });

  it("stores favorites and recent ids only after a local action", () => {
    const empty = emptyPreferences();
    expect(empty.favoriteIds).toEqual([]);
    const favorite = toggleFavorite(empty, "treasury-auctions");
    expect(favorite.favoriteIds).toEqual(["treasury-auctions"]);
    expect(toggleFavorite(favorite, "treasury-auctions").favoriteIds).toEqual([]);
    const recent = rememberOpen(rememberOpen(empty, "barchart"), "escape-music");
    expect(recent.recentIds).toEqual(["escape-music", "barchart"]);
  });
});
