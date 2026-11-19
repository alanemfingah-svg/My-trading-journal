import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { factsForChart, financeSeries, loadChartMemberships, loadFinanceBalances, type FinanceBalance } from "../analytics/chart-query";
import { loadFacts } from "../analytics/load-facts";
import { createLoadGate } from "../analytics/load-gate";
import type { LocalGroup } from "../analytics/map-source-chart";
import { selectPopulation, type Population, type TradeFact } from "../analytics/population";
import { chartFromFacts, type ChartData, type ChartMemberships } from "../analytics/series";
import { SOURCE_CHARTS, type ChartSourceSpec } from "../analytics/source-registry";
import { ChartFigure } from "../charts/ChartFigure";
import { getActiveJournal } from "../database/active-journal";
import { SectionCard } from "../design-system/components";
import { SupportingText } from "../design-system/text";
import { subscribeJournalChanges } from "../domain/analytics-contract";

export function ContextualSourceCharts(props: {
  title: string;
  population: Population;
  groups: readonly LocalGroup[];
  accountId?: string;
  modelId?: string;
  symbolId?: string;
  sessionId?: string;
  runId?: string;
}) {
  const groupKey = props.groups.join("|");
  const charts = useMemo(
    () => SOURCE_CHARTS.filter((chart) => groupKey.split("|").includes(chart.localGroup)),
    [groupKey],
  );
  const [facts, setFacts] = useState<TradeFact[]>([]);
  const [memberships, setMemberships] = useState<ChartMemberships>({});
  const [finance, setFinance] = useState<FinanceBalance[]>([]);
  const gate = useRef(createLoadGate());
  const load = useCallback(async () => {
    const token = gate.current.start();
    const connection = getActiveJournal();
    if (!connection) {
      if (gate.current.isCurrent(token)) setFacts([]);
      return;
    }
    const loaded = await loadFacts(connection, { population: props.population, runId: props.runId });
    const nextMemberships = await loadChartMemberships(connection);
    const nextFinance = groupKey.split("|").includes("finance-account") ? await loadFinanceBalances(connection) : [];
    if (!gate.current.isCurrent(token)) return;
    setFacts(selectPopulation(loaded, props.population));
    setMemberships(nextMemberships);
    setFinance(nextFinance);
  }, [groupKey, props.population, props.runId]);
  useEffect(() => {
    void load();
    return subscribeJournalChanges(() => {
      void load();
    });
  }, [load]);
  if (charts.length === 0) return null;
  return (
    <SectionCard title={props.title}>
      <SupportingText>{`${charts.length} source charts for this screen. A saved change reloads them from the database.`}</SupportingText>
      {charts.map((chart) => (
        <SourceChart key={chart.id} chart={chart} facts={facts} memberships={memberships} finance={finance} accountId={props.accountId} modelId={props.modelId} symbolId={props.symbolId} sessionId={props.sessionId} runId={props.runId} />
      ))}
    </SectionCard>
  );
}

function SourceChart(props: {
  chart: ChartSourceSpec;
  facts: TradeFact[];
  memberships: ChartMemberships;
  finance: FinanceBalance[];
  accountId?: string;
  modelId?: string;
  symbolId?: string;
  sessionId?: string;
  runId?: string;
}) {
  const data: ChartData = props.chart.localMeasure === "finance-balance"
    ? financeSeries(props.finance)
    : chartFromFacts(factsForChart(props.facts, props.chart, {
      accountId: props.accountId,
      modelId: props.modelId,
      symbolId: props.symbolId,
      sessionId: props.sessionId,
      runId: props.runId,
    }), props.chart, props.memberships);
  return (
    <ChartFigure
      title={props.chart.name ?? "Chart"}
      data={data}
      kind={props.chart.renderer === "line" ? "line" : props.chart.renderer === "donut" ? "donut" : "bar"}
    />
  );
}
