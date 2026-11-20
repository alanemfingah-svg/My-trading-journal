import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { TextInput } from "react-native";

import { getActiveJournal } from "../database/active-journal";
import {
  DisabledActionState,
  EmptyState,
  InlineNotice,
  PressableRow,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
  SectionCard,
  SegmentedSelector,
} from "../design-system/components";
import { useTheme } from "../design-system/theme";
import { BodyText, MetadataText } from "../design-system/text";
import {
  archiveStudy,
  comparisonDifferences,
  completeRun,
  createStudy,
  listObservations,
  listRuns,
  listStudies,
  pauseRun,
  readRun,
  readStudy,
  recordObservation,
  resumeRun,
  runReport,
  startRun,
  phases,
  type BacktestPhase,
  type RunRecord,
  type StudyRecord,
} from "../domain/backtest-repository";
import { calculatedGross } from "../domain/backtest-metrics";
import { createSubmitGate } from "../domain/trade-repository";
import { AnalyticsPanel } from "./analytics-panels";
import { ContextualSourceCharts } from "./source-charts";

type View =
  | { name: "list" }
  | { name: "study"; id: string }
  | { name: "run"; id: string }
  | { name: "compare"; left: string; right: string };

function availability(value: { status: string; value?: string; reason?: string; missing?: readonly string[] }): string {
  if (value.status === "available" && value.value) return value.value;
  if (value.status === "partial" && value.value) return `${value.value} (partial)`;
  if (value.status === "no_loss_observations") return "No loss observations";
  if (value.status === "incomplete_inputs") return `Incomplete: ${(value.missing ?? []).join(", ")}`;
  return value.reason ?? "Unavailable";
}

export function BacktestingHome() {
  const theme = useTheme();
  const connection = getActiveJournal();
  const [view, setView] = useState<View>({ name: "list" });
  const [studies, setStudies] = useState<StudyRecord[]>([]);
  const [study, setStudy] = useState<StudyRecord | null>(null);
  const [run, setRun] = useState<RunRecord | null>(null);
  const [report, setReport] = useState<Awaited<ReturnType<typeof runReport>> | null>(null);
  const [observations, setObservations] = useState<{ id: string; observedAt: string; decision: string; tradeId: string | null }[]>([]);
  const [page, setPage] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [objective, setObjective] = useState("");
  const [hypothesis, setHypothesis] = useState("");
  const [zone, setZone] = useState("UTC");
  const [phase, setPhase] = useState<BacktestPhase>("exploratory");
  const [rules, setRules] = useState("");
  const [currency, setCurrency] = useState("");
  const [capital, setCapital] = useState("");
  const [observedAt, setObservedAt] = useState("");
  const [decision, setDecision] = useState<"taken" | "skipped">("taken");
  const [reason, setReason] = useState("");
  const [compareRight, setCompareRight] = useState("");
  const [runs, setRuns] = useState<RunRecord[]>([]);
  const [accounts, setAccounts] = useState<{ id: string; label: string | null }[]>([]);
  const [accountId, setAccountId] = useState("");
  const [entryPrice, setEntryPrice] = useState("");
  const [exitPrice, setExitPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [multiplier, setMultiplier] = useState("");
  const [priceCurrency, setPriceCurrency] = useState("");
  const [writeGross, setWriteGross] = useState(false);
  const gate = useRef(createSubmitGate()).current;

  const refresh = useCallback(async () => {
    const active = getActiveJournal();
    if (!active) return;
    setStudies(await listStudies(active, false));
    setAccounts(await active.all("SELECT id, account AS label FROM trading_accounts WHERE type = 'Backtest' ORDER BY account"));
    if (view.name === "study") {
      setStudy(await readStudy(active, view.id));
      setRuns(await listRuns(active, view.id));
    }
    if (view.name === "run" || view.name === "compare") {
      const id = view.name === "run" ? view.id : view.left;
      setRun(await readRun(active, id));
      setReport(await runReport(active, id));
      setObservations(await listObservations(active, id, page * 50, 50));
    }
  }, [page, view]);

  useFocusEffect(useCallback(() => {
    void refresh();
  }, [refresh]));

  if (!connection) {
    return (
      <ScreenContainer edges={["top", "bottom", "left", "right"]}>
        <ScreenHeader title="Backtesting" subtitle="The menu spelling is Backtesing. No market prices are downloaded." />
        <DisabledActionState label="Create a study" reason="The secure local database is not open in this preview." />
      </ScreenContainer>
    );
  }

  async function saveStudy() {
    const result = await gate(async () => {
    try {
      const id = await createStudy(connection!, {
        title,
        objective,
        hypothesis,
        rulesText: rules,
        timeZone: zone,
        phase,
        reportingCurrency: currency || null,
        initialCapital: capital || null,
      });
      setTitle("");
      setView({ name: "study", id });
      setMessage(null);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The study was not saved.");
      return null;
    }
    });
    if (!result.accepted) setMessage("A save is already in progress.");
  }

  async function begin() {
    if (!study) return;
    try {
      const id = await startRun(connection!, study.id);
      setView({ name: "run", id });
      setMessage(null);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The run was not started.");
    }
  }

  async function saveObservation() {
    if (!run) return;
    const result = await gate(async () => {
    try {
      const saved = await recordObservation(connection!, run.id, {
        observedAt,
        timeZone: run.timeZone,
        decision,
        skipReason: decision === "skipped" ? reason : null,
        trade: decision === "taken" ? { title: study?.title ?? "Backtest trade", status: "Open", accountId: accountId || null } : undefined,
        prices: decision === "taken" && (entryPrice || exitPrice || quantity || multiplier || priceCurrency) ? {
          mode: writeGross ? "calculated" : "manual",
          applyCalculatedGross: writeGross,
          entryPrice: entryPrice || null,
          exitPrice: exitPrice || null,
          quantity: quantity || null,
          contractMultiplier: multiplier || null,
          resultCurrency: priceCurrency || null,
        } : undefined,
      });
      setObservedAt("");
      setReason("");
      await refresh();
      return saved.tradeId;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The observation was not saved.");
      return null;
    }
    });
    if (!result.accepted) setMessage("A save is already in progress.");
    if (result.accepted && result.value) router.push(`/trade/${result.value}`);
  }

  const field = (label: string, value: string, onChange: (value: string) => void) => (
    <>
      <MetadataText>{label}</MetadataText>
      <TextInput accessibilityLabel={label} value={value} onChangeText={onChange} style={{ color: theme.color.text, minHeight: 44, borderBottomWidth: 1, borderColor: theme.color.border }} />
    </>
  );

  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      <ScreenHeader title="Backtesting" subtitle="The menu spelling is Backtesing. The source page is a filtered Trades view and asks for an account of type Backtest. Studies and runs are an application extension. No prices are downloaded." />
      {message ? <InlineNotice tone="warning">{message}</InlineNotice> : null}
      {view.name === "list" ? (
        <>
          <SectionCard title="New study">
            {field("Name", title, setTitle)}
            {field("Objective", objective, setObjective)}
            {field("Hypothesis", hypothesis, setHypothesis)}
            {field("IANA time zone", zone, setZone)}
            {field("Rules", rules, setRules)}
            {field("Reporting currency, if known", currency, setCurrency)}
            {field("Initial capital, if known", capital, setCapital)}
            <SegmentedSelector options={phases.map((item) => ({ id: item, label: item }))} value={phase} onChange={setPhase} accessibilityLabel="Test phase" />
            <PrimaryButton label="Create study" onPress={() => void saveStudy()} />
          </SectionCard>
          {studies.length === 0 ? <EmptyState title="No studies" message="Create a protocol before recording a simulated trade." /> : null}
          {studies.map((item) => (
            <PressableRow key={item.id} label={item.title} detail={`${item.phase} · ${item.runCount} runs`} onPress={() => setView({ name: "study", id: item.id })} />
          ))}
        </>
      ) : null}
      {view.name === "study" && study ? (
        <SectionCard title={study.title}>
          <BodyText>{study.objective || "No objective yet."}</BodyText>
          <MetadataText>{study.hypothesis || "No hypothesis yet."}</MetadataText>
          <MetadataText>{study.timeZone} · {study.phase} · {study.periodStart ?? "open start"} to {study.periodEnd ?? "open end"}</MetadataText>
          <MetadataText>Currency {study.reportingCurrency ?? "unknown"} · capital {study.initialCapital ?? "unknown"}</MetadataText>
          <PrimaryButton label="Start a run" onPress={() => void begin()} />
          <SecondaryButton label="Archive" onPress={() => void archiveStudy(connection, study.id, study.fingerprint).then(() => setView({ name: "list" })).catch((error: unknown) => setMessage(error instanceof Error ? error.message : "The study stayed active."))} />
          <SecondaryButton label="Back to studies" onPress={() => setView({ name: "list" })} />
          {runs.map((item) => (
            <PressableRow key={item.id} label={`${item.status} · ${item.phase}`} detail={item.id} onPress={() => setView({ name: "run", id: item.id })} />
          ))}
        </SectionCard>
      ) : null}
      {view.name === "run" && run && report ? (
        <>
          <AnalyticsPanel title="Run analytics" population="run" runId={run.id} phase={run.phase} locked />
          <ContextualSourceCharts title="Run source charts" population="run" groups={["day", "week", "month"]} runId={run.id} />
          <SectionCard title={run.status}>
            <MetadataText>Snapshot {run.snapshotSha256.slice(0, 12)} · {run.phase}</MetadataText>
            <MetadataText>Open trades: {report.openTrades}. Taken {report.taken}. Skipped {report.skipped}.</MetadataText>
            <MetadataText>Take rate {availability(report.takeRate)}. Win rate {availability(report.winRate)}.</MetadataText>
            <MetadataText>Extension metrics. Net {availability(report.net)}. Profit factor {availability(report.profitFactor)}.</MetadataText>
            <MetadataText>Expectancy {availability(report.expectancy)}. Drawdown {availability(report.drawdown.money)}.</MetadataText>
            <MetadataText>Average gain {availability(report.averageGain)}. Average loss {availability(report.averageLoss)}. Average fees {availability(report.averageFees)}.</MetadataText>
            <MetadataText>Best {availability(report.bestTrade)}. Worst {availability(report.worstTrade)}. These are Net PnL extremes, not best decisions.</MetadataText>
            <MetadataText>These numbers use the run relation. The source Backtest? formula is not rewritten.</MetadataText>
            {run.status === "Running" ? <SecondaryButton label="Pause" onPress={() => void pauseRun(connection, run.id).then(refresh).catch((error: unknown) => setMessage(error instanceof Error ? error.message : "The run stayed running."))} /> : null}
            {run.status === "Paused" ? <SecondaryButton label="Resume" onPress={() => void resumeRun(connection, run.id).then(refresh).catch((error: unknown) => setMessage(error instanceof Error ? error.message : "The run stayed paused."))} /> : null}
            {run.status === "Running" || run.status === "Paused" ? <SecondaryButton label="Finish run" onPress={() => void completeRun(connection, run.id).then(refresh).catch((error: unknown) => setMessage(error instanceof Error ? error.message : "The run stayed open."))} /> : null}
          </SectionCard>
          {run.status === "Running" || run.status === "Paused" ? (
            <SectionCard title="Opportunity">
              {field("Seen at, YYYY-MM-DD or YYYY-MM-DDTHH:mm", observedAt, setObservedAt)}
              <SegmentedSelector options={[{ id: "taken", label: "Taken" }, { id: "skipped", label: "Skipped" }]} value={decision} onChange={setDecision} accessibilityLabel="Decision" />
              {decision === "taken" ? (
                <>
                  <MetadataText>Account of type Backtest, optional. The source formula stays unchecked until one is selected. None is created for you.</MetadataText>
                  {accounts.map((item) => (
                    <PressableRow key={item.id} label={item.label ?? "Backtest account"} detail={accountId === item.id ? "Selected" : "Use this account"} onPress={() => setAccountId(item.id)} />
                  ))}
                  {field("Entry price, only if you know it", entryPrice, setEntryPrice)}
                  {field("Exit price, only if you know it", exitPrice, setExitPrice)}
                  {field("Signed quantity", quantity, setQuantity)}
                  {field("Contract multiplier, only if the contract states it", multiplier, setMultiplier)}
                  {field("Result currency", priceCurrency, setPriceCurrency)}
                  <MetadataText>{`Calculated gross: ${availability(calculatedGross({ entryPrice, exitPrice, quantity, contractMultiplier: multiplier, resultCurrency: priceCurrency }))}. An unknown multiplier stays incomplete.`}</MetadataText>
                  <SecondaryButton label={writeGross ? "Gross PnL will be written" : "Do not write Gross PnL"} onPress={() => setWriteGross((value) => !value)} />
                </>
              ) : null}
              {decision === "skipped" ? field("Reason, optional", reason, setReason) : null}
              <PrimaryButton label={decision === "taken" ? "Save and open the trade" : "Save skipped opportunity"} onPress={() => void saveObservation()} />
            </SectionCard>
          ) : null}
          {observations.map((item) => (
            <PressableRow key={item.id} label={`${item.decision} · ${item.observedAt}`} detail={item.tradeId ?? "No trade"} onPress={() => item.tradeId && router.push(`/trade/${item.tradeId}`)} />
          ))}
          {observations.length === 50 ? <SecondaryButton label="Next observations" onPress={() => setPage((value) => value + 1)} /> : null}
          {page > 0 ? <SecondaryButton label="Previous observations" onPress={() => setPage((value) => value - 1)} /> : null}
          {field("Other run id, copied from the study", compareRight, setCompareRight)}
          <SecondaryButton label="Compare" onPress={() => setView({ name: "compare", left: run.id, right: compareRight })} />
          <SecondaryButton label="Back" onPress={() => setView({ name: "study", id: run.studyId })} />
        </>
      ) : null}
      {view.name === "compare" ? <CompareRuns left={view.left} right={view.right} onBack={() => setView({ name: "run", id: view.left })} /> : null}
    </ScreenContainer>
  );
}

function CompareRuns(props: { left: string; right: string; onBack: () => void }) {
  const connection = getActiveJournal();
  const [text, setText] = useState("Loading the two runs.");
  useEffect(() => {
    if (!connection) return;
    void (async () => {
      const left = await readRun(connection, props.left);
      const right = await readRun(connection, props.right);
      if (!left || !right) {
        setText("One of the runs was not found.");
        return;
      }
      const differences = comparisonDifferences(left, right);
      const leftReport = await runReport(connection, left.id);
      const rightReport = await runReport(connection, right.id);
      setText(`${differences.length === 0 ? "The snapshots and periods match." : `Different: ${differences.join(", ")}.`} Taken ${leftReport.taken} and ${rightReport.taken}.`);
    })();
  }, [connection, props.left, props.right]);
  return (
    <SectionCard title="Run comparison">
      <BodyText>{text}</BodyText>
      <SecondaryButton label="Back to the run" onPress={props.onBack} />
    </SectionCard>
  );
}
