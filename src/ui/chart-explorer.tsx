import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { chartCacheKey, factsForChart, financeSeries, loadChartMemberships, loadFinanceBalances, type FinanceBalance } from "../analytics/chart-query";
import { loadFacts } from "../analytics/load-facts";
import { selectPopulation, type Population, type TradeFact } from "../analytics/population";
import { chartFromFacts, type ChartMemberships } from "../analytics/series";
import { SOURCE_CHARTS, type ChartSourceSpec } from "../analytics/source-registry";
import { ChartFigure } from "../charts/ChartFigure";
import { getActiveJournal } from "../database/active-journal";
import { EmptyState, PressableRow, ScreenContainer, ScreenHeader, SearchField, SegmentedSelector } from "../design-system/components";
import { SupportingText } from "../design-system/text";
import { dataRevision, subscribeJournalChanges } from "../domain/analytics-contract";

const populations = [
  { id: "live", label: "Live" },
  { id: "run", label: "Run" },
  { id: "source-backtest", label: "Backtest?" },
  { id: "all", label: "All" },
] as const;

export function ChartExplorer() {
  const [query, setQuery] = useState("");
  const [population, setPopulation] = useState<Population>("live");
  const [selected, setSelected] = useState<string | null>(null);
  const [facts, setFacts] = useState<TradeFact[]>([]);
  const [memberships, setMemberships] = useState<ChartMemberships>({});
  const [finance, setFinance] = useState<FinanceBalance[]>([]);
  const [revision, setRevision] = useState(0);
  const [accountId, setAccountId] = useState("");
  const [modelId, setModelId] = useState("");
  const request = useRef(0);
  const charts = useMemo(() => SOURCE_CHARTS.filter((chart) => {
    const haystack = `${chart.name ?? ""} ${chart.database ?? ""} ${chart.status}`.toLowerCase();
    return haystack.includes(query.trim().toLowerCase());
  }), [query]);
  const load = useCallback(async () => {
    const token = ++request.current;
    const connection = getActiveJournal();
    if (!connection) {
      if (token === request.current) setFacts([]);
      return;
    }
    const loaded = await loadFacts(connection);
    const nextMemberships = await loadChartMemberships(connection);
    const nextFinance = await loadFinanceBalances(connection);
    if (token !== request.current) return;
    setFacts(selectPopulation(loaded, population));
    setMemberships(nextMemberships);
    setFinance(nextFinance);
    setRevision(dataRevision());
  }, [population]);
  useEffect(() => {
    void load();
    return subscribeJournalChanges(() => {
      void load();
    });
  }, [load]);
  const current = SOURCE_CHARTS.find((chart) => chart.id === selected) ?? null;
  return (
    <ScreenContainer>
      <ScreenHeader title="Chart" subtitle="The 75 source charts stay addressable here. Contextual charts also appear on the dashboard, journal, accounts, models, symbols, sessions, and backtesting." />
      <SearchField accessibilityLabel="Search charts" onChangeText={setQuery} placeholder="Search by name or database" value={query} />
      <SegmentedSelector accessibilityLabel="Chart population" options={populations.map((item) => ({ id: item.id, label: item.label }))} value={population} onChange={(value) => setPopulation(value as Population)} />
      <SearchField accessibilityLabel="Chart account id" onChangeText={setAccountId} placeholder="Account id for the current page" value={accountId} />
      <SearchField accessibilityLabel="Chart model id" onChangeText={setModelId} placeholder="Model id for the current page" value={modelId} />
      <SupportingText>{`${SOURCE_CHARTS.length} source charts. ${SOURCE_CHARTS.filter((chart) => chart.status === "renderable").length} can be drawn. Revision ${revision}.`}</SupportingText>
      {current ? <SelectedChart chart={current} facts={facts} memberships={memberships} finance={finance} revision={revision} population={population} accountId={accountId.trim()} modelId={modelId.trim()} /> : <EmptyState title="Choose a source chart" message="Every source chart can be drawn. An empty journal shows the empty state for that chart." />}
      {charts.map((chart) => (
        <PressableRow key={chart.id} label={chart.name || "Untitled chart"} detail={`${chart.database ?? "Unknown database"} · ${chart.sourceType} · ${chart.status}`} onPress={() => setSelected(chart.id)} />
      ))}
    </ScreenContainer>
  );
}

function SelectedChart(props: { chart: ChartSourceSpec; facts: TradeFact[]; memberships: ChartMemberships; finance: FinanceBalance[]; revision: number; population: Population; accountId: string; modelId: string }) {
  const [drill, setDrill] = useState<string | null>(null);
  const key = chartCacheKey({ viewId: props.chart.id, population: props.population, period: "all", accountId: props.accountId, modelId: props.modelId, currency: "", revision: props.revision });
  const data = props.chart.localMeasure === "finance-balance"
    ? financeSeries(props.finance)
    : chartFromFacts(factsForChart(props.facts, props.chart, { accountId: props.accountId || undefined, modelId: props.modelId || undefined }), props.chart, props.memberships);
  return (
    <>
      <SupportingText>{`Cache ${key}. ${props.chart.adaptation}`}</SupportingText>
      <ChartFigure title={props.chart.name ?? "Chart"} data={data} kind={props.chart.renderer === "line" ? "line" : props.chart.renderer === "donut" ? "donut" : "bar"} onSelect={setDrill} />
      {drill ? <SupportingText>{`Drill-down ${drill}. The underlying rows stay in the journal.`}</SupportingText> : null}
    </>
  );
}
