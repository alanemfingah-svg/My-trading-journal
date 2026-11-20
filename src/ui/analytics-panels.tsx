import { router } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";


import { financeSeries, loadFinanceBalances } from "../analytics/chart-query";
import { ContextualSourceCharts } from "./source-charts";
import { loadFacts } from "../analytics/load-facts";
import { createLoadGate } from "../analytics/load-gate";
import { scopeFacts, selectPopulation, type Population } from "../analytics/population";
import { classificationChart, cumulativeChart, populationReport, volumeChart, type ChartData } from "../analytics/series";
import { getActiveJournal } from "../database/active-journal";
import { EmptyState, PrimaryButton, ScreenContainer, ScreenHeader, SearchField, SectionCard, SegmentedSelector } from "../design-system/components";
import { SupportingText } from "../design-system/text";
import { subscribeJournalChanges } from "../domain/analytics-contract";
import { ChartFigure } from "../charts/ChartFigure";

const populations = [
  { id: "live", label: "Live" },
  { id: "run", label: "Run" },
  { id: "source-backtest", label: "Backtest?" },
] as const;

function describe(value: { status: string; value?: string; reason?: string; currency?: string | null }): string {
  if (value.status === "available" && value.value) return `${value.value}${value.currency ? ` ${value.currency}` : ""}`;
  if (value.status === "partial" && value.value) return `${value.value} partial`;
  if (value.status === "no_loss_observations") return "No loss observations";
  return value.reason ?? "Unavailable";
}

export function AnalyticsPanel(props: {
  title: string;
  population?: Population;
  accountId?: string;
  modelId?: string;
  symbolId?: string;
  sessionId?: string;
  runId?: string;
  phase?: string;
  locked?: boolean;
}) {
  const [choice, setChoice] = useState<Population>(props.population ?? "live");
  const population = props.locked ? (props.population ?? "live") : choice;
  const [classification, setClassification] = useState<ChartData | null>(null);
  const [volume, setVolume] = useState<ChartData | null>(null);
  const [cumulative, setCumulative] = useState<ChartData | null>(null);
  const [lines, setLines] = useState<string[]>([]);
  const gate = useRef(createLoadGate());
  const load = useCallback(async () => {
    const token = gate.current.start();
    const connection = getActiveJournal();
    if (!connection) {
      if (!gate.current.isCurrent(token)) return;
      setLines(["The private database is not open. No sample results are shown."]);
      setClassification(null);
      setVolume(null);
      setCumulative(null);
      return;
    }
    const facts = scopeFacts(selectPopulation(await loadFacts(connection, { population }), population), {
      accountId: props.accountId,
      modelId: props.modelId,
      symbolId: props.symbolId,
      sessionId: props.sessionId,
      runId: props.runId,
      phase: props.phase,
    });
    if (!gate.current.isCurrent(token)) return;
    const report = populationReport(facts);
    setLines([
      `${report.trades} trades. Open ${report.open}. Closed ${report.closed}.`,
      `Wins ${report.wins}. Losses ${report.losses}. Break-even ${report.breakEven}. Unclassified ${report.unclassified}. Absent ${report.absent}.`,
      `Win Rate ${describe(report.winRate)}. Wins divided by wins plus losses. Break-even, open, unclassified, and absent are excluded.`,
      `Net PnL ${describe(report.net)}. Profit factor ${describe(report.profitFactor)}. Expectancy ${describe(report.expectancy)}.`,
      `Best ${describe(report.best)}. Worst ${describe(report.worst)}. Drawdown ${describe(report.drawdown.money)}.`,
      report.currencies.length === 0 ? "No explicit result currency is stored, so money is not added." : `Currencies present: ${report.currencies.join(", ")}. They are not converted.`,
    ]);
    setClassification(classificationChart(facts));
    setVolume(volumeChart(facts, "month"));
    setCumulative(cumulativeChart(facts));
  }, [population, props.accountId, props.modelId, props.phase, props.runId, props.sessionId, props.symbolId]);
  useEffect(() => {
    void load();
    return subscribeJournalChanges(() => {
      void load();
    });
  }, [load]);
  function openClass(id: string) {
    const marker = id === "win" ? "win" : id === "loss" ? "loss" : id === "be" ? "break-even" : id === "unclassified" ? "unclassified" : id === "absent" ? "absent" : "";
    router.push({ pathname: "/journal", params: { population, accountId: props.accountId ?? "", modelId: props.modelId ?? "", symbolId: props.symbolId ?? "", sessionId: props.sessionId ?? "", runId: props.runId ?? "", markerClass: marker } });
  }
  return (
    <SectionCard title={props.title}>
      <SupportingText>{population === "live" ? "Live excludes run trades and accounts of type Backtest." : population === "run" ? "Run uses the local run relation, not the Backtest? formula." : population === "source-backtest" ? "Backtest? is the source account-type formula. It is not rewritten." : "All trades, each once."}</SupportingText>
      {props.locked ? null : <SegmentedSelector accessibilityLabel="Population" options={populations.map((item) => ({ id: item.id, label: item.label }))} value={choice} onChange={(value) => setChoice(value as Population)} />}
      {lines.map((line) => <SupportingText key={line}>{line}</SupportingText>)}
      {classification ? <ChartFigure title="Classification" data={classification} kind="bar" onSelect={openClass} /> : null}
      {volume ? <ChartFigure title="Trades by month" data={volume} kind="bar" /> : null}
      {cumulative ? <ChartFigure title="Cumulative Net PnL" data={cumulative} kind="line" /> : null}
    </SectionCard>
  );
}

export function FinanceTrackerScreen() {
  const [message, setMessage] = useState(() => getActiveJournal() ? "Finance Tracker starts empty." : "The private database is not open. No finance sample is shown.");
  const [chart, setChart] = useState<ChartData | null>(null);
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState("");
  const [opening, setOpening] = useState("");
  const [movementName, setMovementName] = useState("");
  const [movementAmount, setMovementAmount] = useState("");
  const [movementDate, setMovementDate] = useState("");
  const [ledger, setLedger] = useState<string[]>([]);
  async function reload() {
    const connection = getActiveJournal();
    if (!connection) return;
    const balances = await loadFinanceBalances(connection);
    setChart(financeSeries(balances));
    const { listFinanceLedger } = await import("../domain/finance-repository");
    const rows = await listFinanceLedger(connection);
    setLedger(rows.map((row) => `${row.date} ${row.kind} ${row.name} ${row.amount}`));
    const currencies = new Set(balances.map((item) => item.currency).filter((item): item is string => Boolean(item)));
    setMessage(balances.length === 0 ? "No finance account yet. A balance is calculated only after you enter one." : currencies.size > 1 ? "Balances stay in their own currency. They are not added together." : "Balance uses entered operations. Trading Net PnL is not included.");
  }
  useEffect(() => {
    // The finance chart reads SQLite when the screen opens and after a committed change.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
    return subscribeJournalChanges(() => { void reload(); });
  }, []);
  async function create() {
    const connection = getActiveJournal();
    if (!connection) return;
    try {
      const { createFinanceAccount } = await import("../domain/finance-repository");
      await createFinanceAccount(connection, { name, currency, initialAmount: opening });
      setName("");
      setOpening("");
      await reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The finance account was not saved.");
    }
  }
  async function recordExpense() {
    const connection = getActiveJournal();
    if (!connection) return;
    try {
      const { addFinanceMovement } = await import("../domain/finance-repository");
      const balances = await loadFinanceBalances(connection);
      const account = balances.find((item) => item.label === name) ?? balances[0];
      if (!account) {
        setMessage("Create a finance account before recording an operation.");
        return;
      }
      await addFinanceMovement(connection, { kind: "expense", accountId: account.id, amount: movementAmount, name: movementName, date: movementDate });
      setMovementName("");
      setMovementAmount("");
      await reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The operation was not saved.");
    }
  }
  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      <ScreenHeader title="Finance Tracker" subtitle="Personal finance stays separate from trading results." />
      <EmptyState title="Total Balance" message={message} />
      <SearchField accessibilityLabel="Finance account name" onChangeText={setName} placeholder="Account name" value={name} />
      <SearchField accessibilityLabel="Finance currency" onChangeText={setCurrency} placeholder="Currency code" value={currency} />
      <SearchField accessibilityLabel="Opening balance" onChangeText={setOpening} placeholder="Opening balance, optional" value={opening} />
      <PrimaryButton label="Save finance account" onPress={() => { void create(); }} />
      <SearchField accessibilityLabel="Movement description" onChangeText={setMovementName} placeholder="Income, expense, or transfer description" value={movementName} />
      <SearchField accessibilityLabel="Movement amount" onChangeText={setMovementAmount} placeholder="Amount" value={movementAmount} />
      <SearchField accessibilityLabel="Movement date" onChangeText={setMovementDate} placeholder="Date YYYY-MM-DD" value={movementDate} />
      <PrimaryButton label="Save expense" onPress={() => { void recordExpense(); }} />
      {ledger.map((line) => <SupportingText key={line}>{line}</SupportingText>)}
      {chart ? <ChartFigure title="Finance balance" data={chart} kind="bar" /> : null}
      <ContextualSourceCharts title="Source Total Balance" population="live" groups={["finance-account"]} />
    </ScreenContainer>
  );
}

export function BiasReviewScreen() {
  const [data, setData] = useState<ChartData | null>(null);
  const [ready, setReady] = useState(() => getActiveJournal() === null);
  useEffect(() => {
    const connection = getActiveJournal();
    if (!connection) return;
    void (async () => {
      const rows = await connection.all<{ id: string; label: string | null; count: number }>(
        `SELECT bias.id AS id, bias.name AS label, COUNT(trades.id) AS count
         FROM bias LEFT JOIN trades ON trades.bias = bias.id
         GROUP BY bias.id ORDER BY bias.name`,
      );
      setReady(true);
      setData({
        status: rows.length === 0 ? "empty" : "available",
        message: "Counts of the Bias relation. This does not judge decision quality and is not a Net PnL chart.",
        unit: "count",
        included: rows.reduce((sum, row) => sum + Number(row.count), 0),
        excluded: 0,
        series: [{ id: "bias", label: "Bias", points: rows.map((row) => ({ id: row.id, label: row.label || "Untitled", value: String(row.count), currency: null })) }],
      });
    })();
  }, []);
  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      <ScreenHeader title="Bias Review" subtitle="The catalog is a static taxonomy. A trade has a bias only when you mark one. A loss does not assign a bias." />
      {data ? <ChartFigure title="Bias relation" data={data} kind="bar" /> : <EmptyState title={ready ? "No bias rows" : "Reading bias rows"} message="Nothing is inferred from profit or loss." />}
    </ScreenContainer>
  );
}
