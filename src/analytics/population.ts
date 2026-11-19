export type TradeOrigin = "live" | "run" | "backtest-account";

export type Population = "live" | "run" | "source-backtest" | "all";

export type TradeFact = {
  readonly id: string;
  readonly status: "Open" | "Closed" | null;
  readonly accountId: string | null;
  readonly accountLabel: string | null;
  readonly accountType: string | null;
  readonly symbolId: string | null;
  readonly symbolLabel: string | null;
  readonly modelId: string | null;
  readonly modelLabel: string | null;
  readonly sessionId: string | null;
  readonly sessionLabel: string | null;
  readonly timeframeId: string | null;
  readonly timeframeLabel: string | null;
  readonly position: string | null;
  readonly typeOfTradeId: string | null;
  readonly typeOfTradeLabel?: string | null;
  readonly orderTypeId: string | null;
  readonly orderTypeLabel?: string | null;
  readonly newsImpactId?: string | null;
  readonly newsLabel?: string | null;
  readonly title: string | null;
  readonly grossPnl: string | null;
  readonly fees: string | null;
  readonly netPnl: string | null;
  readonly currency: string | null;
  readonly actualRr: string | null;
  readonly maxRr: string | null;
  readonly entryStart: string | null;
  readonly exitAt: string | null;
  readonly runId: string | null;
  readonly phase: string | null;
  readonly snapshotSha256: string | null;
  readonly sourceBacktest: boolean;
  readonly runMember: boolean;
  readonly origin: TradeOrigin;
};

export function originOf(accountType: string | null, runId: string | null): TradeOrigin {
  if (runId) return "run";
  if (accountType === "Backtest") return "backtest-account";
  return "live";
}

export function selectPopulation(facts: readonly TradeFact[], population: Population): TradeFact[] {
  if (population === "live") return facts.filter((fact) => !fact.runMember && fact.accountType !== "Backtest");
  if (population === "run") return facts.filter((fact) => fact.runMember);
  if (population === "source-backtest") return facts.filter((fact) => fact.sourceBacktest);
  return facts.slice();
}

export function scopeFacts(
  facts: readonly TradeFact[],
  scope: { accountId?: string; modelId?: string; symbolId?: string; sessionId?: string; runId?: string; phase?: string },
): TradeFact[] {
  return facts.filter((fact) => {
    if (scope.accountId && fact.accountId !== scope.accountId) return false;
    if (scope.modelId && fact.modelId !== scope.modelId) return false;
    if (scope.symbolId && fact.symbolId !== scope.symbolId) return false;
    if (scope.sessionId && fact.sessionId !== scope.sessionId) return false;
    if (scope.runId && fact.runId !== scope.runId) return false;
    if (scope.phase && fact.phase !== scope.phase) return false;
    return true;
  });
}
