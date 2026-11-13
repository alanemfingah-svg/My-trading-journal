import { useCallback, useEffect, useMemo, useState } from "react";

import { loadFacts } from "../analytics/load-facts";
import { selectPopulation, type Population, type TradeFact } from "../analytics/population";
import { chartFromFacts } from "../analytics/series";
import { SOURCE_CHARTS, type ChartSourceSpec } from "../analytics/source-registry";
import { ChartFigure } from "../charts/ChartFigure";
import { getActiveJournal } from "../database/active-journal";
import { EmptyState, PressableRow, ScreenContainer, ScreenHeader, SearchField, SegmentedSelector } from "../design-system/components";
import { SupportingText } from "../design-system/text";
import { subscribeJournalChanges } from "../domain/analytics-contract";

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
  const charts = useMemo(() => SOURCE_CHARTS.filter((chart) => {
    const haystack = `${chart.name ?? ""} ${chart.database ?? ""} ${chart.status}`.toLowerCase();
    return haystack.includes(query.trim().toLowerCase());
  }), [query]);
  const load = useCallback(async () => {
    const connection = getActiveJournal();
    if (!connection) {
      setFacts([]);
      return;
    }
    setFacts(selectPopulation(await loadFacts(connection), population));
  }, [population]);
  useEffect(() => {
    // The selected chart reads the local database when its population changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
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
      <SupportingText>{`${SOURCE_CHARTS.length} source charts. ${SOURCE_CHARTS.filter((chart) => chart.status === "renderable").length} can be drawn. ${SOURCE_CHARTS.filter((chart) => chart.status === "unavailable").length} stay unavailable with a reason.`}</SupportingText>
      {current ? <SelectedChart chart={current} facts={facts} /> : <EmptyState title="Choose a source chart" message="A chart with an unknown filter or an unverified formula stays listed and is not drawn." />}
      {charts.map((chart) => (
        <PressableRow key={chart.id} label={chart.name || "Untitled chart"} detail={`${chart.database ?? "Unknown database"} · ${chart.sourceType} · ${chart.status}`} onPress={() => setSelected(chart.id)} />
      ))}
    </ScreenContainer>
  );
}

function SelectedChart(props: { chart: ChartSourceSpec; facts: TradeFact[] }) {
  if (props.chart.status !== "renderable") {
    return <SupportingText>{`${props.chart.name ?? "Untitled chart"}: ${props.chart.reason}`}</SupportingText>;
  }
  const data = chartFromFacts(props.facts, props.chart);
  return <ChartFigure title={props.chart.name ?? "Chart"} data={data} kind={props.chart.renderer === "line" ? "line" : props.chart.renderer === "donut" ? "donut" : "bar"} />;
}
