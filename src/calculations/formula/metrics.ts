export const CONSOLIDATED_WIN_RATE_LABEL = "[OWNER-REQUESTED ANALYTICS EXTENSION]";

export type ExecutionClass = "Win" | "Loss" | "Break-even" | "Unclassified";

export type ClosedTrade = {
  readonly id: string;
  readonly accountId: string;
  readonly accountType: string | null;
  readonly closed: boolean;
  readonly classification: ExecutionClass;
  readonly currency: string | null;
  readonly grossPnl: string | null;
  readonly fees: string | null;
  readonly netPnl: string | null;
};

export type ConsolidatedWinRate = {
  readonly label: typeof CONSOLIDATED_WIN_RATE_LABEL;
  readonly wins: number;
  readonly losses: number;
  readonly breakEven: number;
  readonly denominator: number;
  readonly percent: string | null;
  readonly unavailableReason: string | null;
};

export function consolidatedWinRate(trades: readonly ClosedTrade[], filter?: { accountId?: string; accountType?: string }): ConsolidatedWinRate {
  const selected = trades.filter((trade) => trade.closed && (!filter?.accountId || trade.accountId === filter.accountId) && (!filter?.accountType || trade.accountType === filter.accountType));
  const wins = selected.filter((trade) => trade.classification === "Win").length;
  const losses = selected.filter((trade) => trade.classification === "Loss").length;
  const breakEven = selected.filter((trade) => trade.classification === "Break-even").length;
  const denominator = wins + losses;
  return {
    label: CONSOLIDATED_WIN_RATE_LABEL,
    wins,
    losses,
    breakEven,
    denominator,
    percent: denominator === 0 ? null : (Math.round((wins / denominator) * 10000) / 100).toFixed(2),
    unavailableReason: denominator === 0 ? "The denominator is zero because there is no classified win or loss." : null,
  };
}

export function moneyGroups(trades: readonly ClosedTrade[]): { currency: string | null; net: string[] }[] {
  const groups = new Map<string, string[]>();
  for (const trade of trades) {
    if (!trade.closed || trade.netPnl === null) continue;
    const key = trade.currency ?? "";
    const list = groups.get(key) ?? [];
    list.push(trade.netPnl);
    groups.set(key, list);
  }
  return [...groups.entries()].map(([currency, net]) => ({ currency: currency === "" ? null : currency, net }));
}
