import type { MarketResource } from "./catalog";
import { auctionCacheState, fetchAuctionPage, type AuctionCache, type AuctionPage } from "./treasury";

export type RefreshAction = "use-cache" | "refresh" | "stay-offline" | "open-external" | "hold-error";

export function planResourceRefresh(input: {
  readonly resource: Pick<MarketResource, "integration" | "provider">;
  readonly online: boolean;
  readonly fetchedAt: string | null;
  readonly now: string;
  readonly lastError: string | null;
  readonly manual?: boolean;
}): { readonly action: RefreshAction; readonly reason: string } {
  if (input.resource.integration === "external_link" || input.resource.provider === "barchart" || input.resource.provider === "forexfactory" || input.resource.provider === "escape" || input.resource.provider === "excalidraw") {
    return { action: "open-external", reason: "This provider stays an official external page. The app does not fetch or embed it." };
  }
  if (!input.online) {
    return { action: "stay-offline", reason: input.fetchedAt ? "Offline. The last successful response stays visible and is marked stale when its age exceeds 24 hours." : "Offline. No feed is fetched and no value is invented." };
  }
  if (input.manual) {
    return { action: "refresh", reason: "A manual refresh loads the first official page again, including after an error." };
  }
  if (input.lastError) {
    return { action: "hold-error", reason: input.lastError };
  }
  if (input.resource.integration === "official_widget") {
    return { action: input.fetchedAt ? "use-cache" : "refresh", reason: "The official widget is reloaded when the screen returns and no page has been loaded in this visit." };
  }
  if (!input.fetchedAt) return { action: "refresh", reason: "No public response is stored." };
  const state = auctionCacheState({ provider: "us-treasury", resource: "auctions_query", fetchedAt: input.fetchedAt, page: { records: [], page: null, totalPages: null } }, input.now);
  return state === "stale"
    ? { action: "refresh", reason: "The public cache is older than 24 hours." }
    : { action: "use-cache", reason: "The public cache is still inside 24 hours." };
}

export async function refreshTreasury(input: {
  readonly online: boolean;
  readonly cache: AuctionCache | null;
  readonly now: string;
  readonly lastError: string | null;
  readonly force?: boolean;
  readonly fetcher: (url: string) => Promise<{ ok: boolean; json: () => Promise<unknown> }>;
}): Promise<{ readonly cache: AuctionCache | null; readonly action: RefreshAction; readonly message: string; readonly calls: number }> {
  const plan = planResourceRefresh({
    resource: { integration: "official_api", provider: "treasury" },
    online: input.online,
    fetchedAt: input.cache?.fetchedAt ?? null,
    now: input.now,
    lastError: input.force ? null : input.lastError,
    manual: input.force === true,
  });
  if (plan.action !== "refresh") return { cache: input.cache, action: plan.action, message: plan.reason, calls: 0 };
  const result = await fetchAuctionPage(input.fetcher, 1);
  if (!result.ok) {
    return { cache: input.cache, action: "hold-error", message: result.message, calls: 1 };
  }
  return {
    cache: { provider: "us-treasury", resource: "auctions_query", fetchedAt: input.now, page: result.page },
    action: "refresh",
    message: "Treasury rows were replaced from the official feed.",
    calls: 1,
  };
}

export function widgetReloadGeneration(input: { readonly online: boolean; readonly loaded: boolean }): number {
  return input.online && !input.loaded ? 1 : 0;
}

export type { AuctionPage };
