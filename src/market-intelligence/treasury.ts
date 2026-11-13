export type AuctionRecord = {
  readonly recordDate: string | null;
  readonly auctionDate: string | null;
  readonly issueDate: string | null;
  readonly maturityDate: string | null;
  readonly securityType: string | null;
  readonly securityTerm: string | null;
  readonly cusip: string | null;
};

export type AuctionPage = {
  readonly records: readonly AuctionRecord[];
  readonly page: number | null;
  readonly totalPages: number | null;
};

export type AuctionCache = {
  readonly provider: "us-treasury";
  readonly resource: "auctions_query";
  readonly fetchedAt: string;
  readonly page: AuctionPage;
};

const FIELDS = ["record_date", "auction_date", "issue_date", "maturity_date", "security_type", "security_term", "cusip"] as const;

export function parseAuctionPage(payload: unknown): { ok: true; page: AuctionPage } | { ok: false; message: string } {
  if (!payload || typeof payload !== "object" || !Array.isArray((payload as { data?: unknown }).data)) {
    return { ok: false, message: "The Treasury response does not contain a data array." };
  }
  const body = payload as { data: unknown[]; meta?: { "total-pages"?: unknown; page?: unknown } };
  const records: AuctionRecord[] = [];
  for (const row of body.data) {
    if (!row || typeof row !== "object") {
      return { ok: false, message: "A Treasury row is not an object." };
    }
    const record = row as Record<string, unknown>;
    for (const field of FIELDS) {
      const value = record[field];
      if (value !== null && value !== undefined && typeof value !== "string") {
        return { ok: false, message: `Treasury field ${field} is not text.` };
      }
    }
    records.push({
      recordDate: text(record.record_date),
      auctionDate: text(record.auction_date),
      issueDate: text(record.issue_date),
      maturityDate: text(record.maturity_date),
      securityType: text(record.security_type),
      securityTerm: text(record.security_term),
      cusip: text(record.cusip),
    });
  }
  return {
    ok: true,
    page: {
      records,
      page: numberOrNull(body.meta?.page),
      totalPages: numberOrNull(body.meta?.["total-pages"]),
    },
  };
}

export async function fetchAuctionPage(
  fetcher: (url: string) => Promise<{ ok: boolean; json: () => Promise<unknown> }>,
  pageNumber: number,
): Promise<{ ok: true; page: AuctionPage } | { ok: false; message: string }> {
  const url = new URL("https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v1/accounting/od/auctions_query");
  url.searchParams.set("fields", "record_date,auction_date,issue_date,maturity_date,security_type,security_term,cusip");
  url.searchParams.set("sort", "-auction_date");
  url.searchParams.set("page[size]", "20");
  url.searchParams.set("page[number]", String(pageNumber));
  let response: { ok: boolean; json: () => Promise<unknown> };
  try {
    response = await fetcher(url.toString());
  } catch {
    return { ok: false, message: "The Treasury feed did not respond." };
  }
  if (!response.ok) return { ok: false, message: "The Treasury feed returned an error." };
  return parseAuctionPage(await response.json());
}

export function auctionCacheState(cache: AuctionCache, now: string): "current" | "stale" {
  const fetched = Date.parse(cache.fetchedAt);
  const present = Date.parse(now);
  if (Number.isNaN(fetched) || Number.isNaN(present)) return "stale";
  return present - fetched > 24 * 60 * 60 * 1000 ? "stale" : "current";
}

function text(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function numberOrNull(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}
