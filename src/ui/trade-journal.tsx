import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { TextInput } from "react-native";

import { getActiveJournal } from "../database/active-journal";
import {
  DisabledActionState,
  EmptyState,
  InformationNotice,
  InlineNotice,
  PressableRow,
  PrimaryButton,
  ScreenContainer,
  ScreenHeader,
  SearchField,
  SecondaryButton,
  SegmentedSelector,
  StatusIndicator,
  Surface,
} from "../design-system/components";
import { useTheme } from "../design-system/theme";
import { BodyText, HeadingText, MetadataText, SupportingText } from "../design-system/text";
import { subscribeJournalChanges } from "../domain/analytics-contract";
import { DecisionReviewPanel } from "./decision-review";
import { journalSections, reviewFields, tradeFields, type JournalSection } from "../domain/trade-layout";
import {
  TradeError,
  closeTrade,
  createSubmitGate,
  createTrade,
  listRelationChoices,
  listTrades,
  readTrade,
  tradingSummary,
  updateTrade,
  type TradeInput,
  type TradeRecord,
  type TradingSummary,
} from "../domain/trade-repository";
import { AnalyticsPanel } from "./analytics-panels";
import { ContextualSourceCharts } from "./source-charts";
import { DatabaseStatusBanner } from "./empty-state";
import { EvidenceStrip } from "./trade-evidence";

const saveGate = createSubmitGate();
const sectionTitle: Record<JournalSection, string> = {
  context: "1. Context",
  execution: "2. Execution",
  risk: "3. Risk Management",
  performance: "4. Performance Review",
};

const viewChoices = [
  { id: "all", label: "Trades", backtest: false as const },
  { id: "open", label: "Open", backtest: false as const, status: "Open" as const },
  { id: "closed", label: "Closed", backtest: false as const, status: "Closed" as const },
  { id: "backtest", label: "Backtest", backtest: true as const },
  { id: "backtest-open", label: "Backtest Open", backtest: true as const, status: "Open" as const },
  { id: "run", label: "Run", runLinked: true as const },
];

export function TradeSummaryCard() {
  const [summary, setSummary] = useState<TradingSummary | null>(null);
  const load = useCallback(async () => {
    const connection = getActiveJournal();
    if (!connection) {
      setSummary(null);
      return;
    }
    setSummary(await tradingSummary(connection));
  }, []);
  useEffect(() => {
    // The summary is loaded from the local database when the screen opens.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    return subscribeJournalChanges(() => {
      void load();
    });
  }, [load]);
  if (!summary) return <InformationNotice>Trading totals appear after the private database is open. No sample results are shown.</InformationNotice>;
  const rate = summary.consolidatedWinRate;
  return (
    <Surface>
      <HeadingText>Trading summary</HeadingText>
      <SupportingText>{`Open ${summary.open}. Closed ${summary.closed}. Wins ${summary.wins}. Losses ${summary.losses}. Break-even ${summary.breakEven}. Unclassified ${summary.unclassified}. Absent ${summary.absent}.`}</SupportingText>
      <SupportingText>
        {rate.percent === null
          ? "Consolidated Win Rate is unavailable because the denominator is zero. This is an application extension, not a source formula."
          : `Consolidated Win Rate ${rate.percent}% from ${rate.wins} wins and ${rate.denominator} classified results. Break-even excluded: ${rate.breakEven}.`}
      </SupportingText>
      <SupportingText>{summary.monetaryReason}</SupportingText>
    </Surface>
  );
}

export function JournalHome() {
  const params = useLocalSearchParams<{ population?: string; accountId?: string; modelId?: string; symbolId?: string; sessionId?: string; runId?: string; markerClass?: string }>();
  const [query, setQuery] = useState("");
  const [view, setView] = useState<(typeof viewChoices)[number]["id"]>("all");
  const [accountId, setAccountId] = useState("");
  const [modelId, setModelId] = useState("");
  const [symbolId, setSymbolId] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [runId, setRunId] = useState("");
  const [markerClass, setMarkerClass] = useState<"" | "win" | "loss" | "break-even" | "unclassified" | "absent">("");
  const [rows, setRows] = useState<{ id: string; title: string; status: string | null }[]>([]);
  const [page, setPage] = useState(0);
  const selected = viewChoices.find((item) => item.id === view) ?? viewChoices[0];
  useEffect(() => {
    // Route filters from a chart are applied when this screen is already open.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (params.population === "run") setView("run");
    else if (params.population === "source-backtest") setView("backtest");
    else if (params.population === "live") setView("all");
    setAccountId(params.accountId ?? "");
    setModelId(params.modelId ?? "");
    setSymbolId(params.symbolId ?? "");
    setSessionId(params.sessionId ?? "");
    setRunId(params.runId ?? "");
    const marker = params.markerClass;
    setMarkerClass(marker === "win" || marker === "loss" || marker === "break-even" || marker === "unclassified" || marker === "absent" ? marker : "");
  }, [params.accountId, params.markerClass, params.modelId, params.population, params.runId, params.sessionId, params.symbolId]);
  const load = useCallback(async () => {
    const connection = getActiveJournal();
    if (!connection || !selected) return;
    setRows(await listTrades(connection, {
      text: query,
      status: selected.status,
      backtest: "backtest" in selected ? selected.backtest : undefined,
      runLinked: "runLinked" in selected ? selected.runLinked : undefined,
      accountIds: accountId ? [accountId] : undefined,
      modelId: modelId || undefined,
      symbolId: symbolId || undefined,
      sessionId: sessionId || undefined,
      runId: runId || undefined,
      markerClass: markerClass || undefined,
      limit: 50,
      offset: page * 50,
    }));
  }, [accountId, markerClass, modelId, page, query, runId, selected, sessionId, symbolId]);
  useEffect(() => {
    // The list is loaded from the local database when the filter changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    return subscribeJournalChanges(() => {
      void load();
    });
  }, [load]);
  return (
    <ScreenContainer>
      <DatabaseStatusBanner />
      <ScreenHeader title="Journal" subtitle="One trade record, read in four stages: Context, Execution, Risk Management, Performance Review." />
      <SearchField accessibilityLabel="Search trades" onChangeText={(value) => { setPage(0); setQuery(value); }} placeholder="Search title or symbol" value={query} />
      <SegmentedSelector accessibilityLabel="Trade views" onChange={(next) => { setPage(0); setView(next); }} options={viewChoices.map((item) => ({ id: item.id, label: item.label }))} value={view} />
      <TradeSummaryCard />
      <AnalyticsPanel title="Journal analytics" population={view === "run" ? "run" : view.startsWith("backtest") ? "source-backtest" : "live"} locked />
      <ContextualSourceCharts title="Source time charts" population={view === "run" ? "run" : view.startsWith("backtest") ? "source-backtest" : "live"} groups={["day", "week", "month"]} accountId={accountId || undefined} modelId={modelId || undefined} symbolId={symbolId || undefined} sessionId={sessionId || undefined} runId={runId || undefined} />
      {accountId || modelId || symbolId || sessionId || runId || markerClass ? <InformationNotice>This list keeps the chart filters. Change the view to look at another population. The charts above do not use the title search.</InformationNotice> : null}
      {rows.length === 0 ? <EmptyState title="No trades in this view" message="Saved local trades appear here. Nothing is invented." /> : null}
      {rows.map((row) => (
        <PressableRow key={row.id} label={row.title || "Untitled trade"} detail={row.status ?? "No status"} onPress={() => router.push(`/trade/${row.id}`)} />
      ))}
      <SecondaryButton label="Previous page" accessibilityLabel="Previous trade page" onPress={() => setPage((current) => Math.max(0, current - 1))} />
      {rows.length === 50 ? <SecondaryButton label="Next page" accessibilityLabel="Next trade page" onPress={() => setPage((current) => current + 1)} /> : null}
      <StatusIndicator label="The time charts above follow this view. The Chart tab still lists all 75 source charts. This list remains paged by 50." />
      <SecondaryButton label="New Trade" accessibilityLabel="Create a trade" onPress={() => router.push("/trade/new")} />
    </ScreenContainer>
  );
}

type Draft = {
  title: string;
  status: "Open" | "Closed";
  position: "" | "Buy" | "Sell";
  accountId: string;
  symbolId: string;
  modelId: string;
  start: string;
  end: string;
  decimals: Record<string, string>;
  relations: Record<string, string[]>;
  review: Record<string, string>;
  fingerprint: string;
};

const emptyDraft = (): Draft => ({
  title: "Trade",
  status: "Open",
  position: "",
  accountId: "",
  symbolId: "",
  modelId: "",
  start: "",
  end: "",
  decimals: {},
  relations: {},
  review: {},
  fingerprint: "",
});

function draftFrom(trade: TradeRecord): Draft {
  return {
    title: trade.title,
    status: trade.status === "Closed" ? "Closed" : "Open",
    position: trade.position === "Buy" || trade.position === "Sell" ? trade.position : "",
    accountId: trade.accountId ?? "",
    symbolId: trade.symbolId ?? "",
    modelId: trade.modelId ?? "",
    start: trade.entry?.start ?? "",
    end: trade.entry?.end ?? "",
    decimals: Object.fromEntries(Object.entries(trade.decimals).map(([key, value]) => [key, value ?? ""])),
    relations: Object.fromEntries(Object.entries(trade.relations).map(([key, value]) => [key, [...value]])),
    review: Object.fromEntries(Object.entries(trade.review).map(([key, value]) => [key, value ?? ""])),
    fingerprint: trade.fingerprint,
  };
}

export function TradeScreen(props: { id?: string }) {
  const connection = getActiveJournal();
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [choices, setChoices] = useState<Record<string, { id: string; label: string | null }[]>>({});
  const [formulas, setFormulas] = useState<TradeRecord["formulas"]>([]);
  const [classification, setClassification] = useState<string>("Unclassified");
  const [message, setMessage] = useState<string | null>(null);
  const [confirmClose, setConfirmClose] = useState(false);
  const [backtestRun, setBacktestRun] = useState<string | null>(null);

  const load = useCallback(async () => {
    const active = getActiveJournal();
    if (!active) return;
    const next: Record<string, { id: string; label: string | null }[]> = {};
    for (const field of tradeFields.filter((item) => item.kind === "relation")) {
      next[field.propertyId] = await listRelationChoices(active, field.propertyId);
    }
    setChoices(next);
    if (!props.id) return;
    const trade = await readTrade(active, props.id);
    if (!trade) {
      setMessage("This trade is not in the local journal.");
      return;
    }
    setDraft(draftFrom(trade));
    setFormulas(trade.formulas);
    setClassification(trade.classification);
    const link = await active.get<{ run_id: string }>("SELECT run_id FROM backtest_trade_link WHERE trade_id = ?", [props.id]);
    setBacktestRun(link?.run_id ?? null);
  }, [props.id]);

  useEffect(() => {
    // The trade and its relation choices are loaded when the screen opens.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  if (!connection) {
    return (
      <ScreenContainer edges={["top", "bottom", "left", "right"]}>
        <ScreenHeader title="Trade" subtitle="The four stages stay in order when the database is available." />
        <DatabaseStatusBanner />
        <DisabledActionState label="Save" reason="Nothing was saved. This preview does not bypass secure storage or SQLCipher." />
      </ScreenContainer>
    );
  }

  function inputOf(status?: "Open" | "Closed"): TradeInput {
    return {
      title: draft.title,
      status,
      position: draft.position === "" ? null : draft.position,
      accountId: draft.accountId || null,
      symbolId: draft.symbolId || null,
      modelId: draft.modelId || null,
      entry: draft.start || draft.end ? { start: draft.start || null, end: draft.end || null, isDateTime: false } : null,
      decimals: Object.fromEntries(Object.entries(draft.decimals).map(([key, value]) => [key, value.trim() === "" ? null : value])),
      relations: {
        ...draft.relations,
        "Dj<V": draft.accountId || null,
        paAz: draft.symbolId || null,
        peir: draft.modelId || null,
      },
      review: draft.review,
      expectedFingerprint: props.id ? draft.fingerprint : undefined,
    };
  }

  async function save(status?: "Open" | "Closed") {
    const active = getActiveJournal();
    if (!active) return;
    const result = await saveGate(async () => {
      try {
        if (props.id) {
          if (!draft.fingerprint) throw new TradeError("Reload the trade before saving.");
          await updateTrade(active, props.id, inputOf(status));
          return props.id;
        }
        return await createTrade(active, inputOf(status ?? draft.status));
      } catch (error) {
        setMessage(error instanceof TradeError ? error.message : "The trade could not be saved.");
        return null;
      }
    });
    if (!result.accepted) {
      setMessage("A save is already in progress.");
      return;
    }
    if (result.value && result.value !== props.id) router.replace(`/trade/${result.value}`);
    if (result.value && result.value === props.id) await load();
  }

  async function close() {
    const active = getActiveJournal();
    if (!active || !props.id) return;
    try {
      await closeTrade(active, props.id, { ...inputOf("Closed"), confirmed: true });
      setConfirmClose(false);
      await load();
      setMessage("The trade is closed. The review can be completed afterwards.");
    } catch (error) {
      setMessage(error instanceof TradeError ? error.message : "The trade stayed open.");
    }
  }

  function toggle(propertyId: string, id: string, single: boolean) {
    setDraft((current) => {
      const existing = current.relations[propertyId] ?? [];
      const next = single ? (existing[0] === id ? [] : [id]) : existing.includes(id) ? existing.filter((item) => item !== id) : [...existing, id];
      return { ...current, relations: { ...current.relations, [propertyId]: next } };
    });
  }

  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      <ScreenHeader title={props.id ? draft.title || "Trade" : "New trade"} subtitle="Context, then Execution, then Risk Management, then Performance Review." />
      {backtestRun ? <InlineNotice>This trade belongs to backtest run {backtestRun}. A screenshot is optional.</InlineNotice> : null}
      {message ? <InformationNotice>{message}</InformationNotice> : null}
      {journalSections.map((section) => (
        <Surface key={section}>
          <HeadingText>{sectionTitle[section]}</HeadingText>
          {props.id ? <EvidenceStrip tradeId={props.id} stage={section} /> : null}
          {section === "context" ? <SupportingText>Record what was known when the decision was made. Later review text does not replace this.</SupportingText> : null}
          {tradeFields.filter((field) => field.section === section && field.editable && field.kind !== "relation" && field.kind !== "file").map((field) => {
            if (field.kind === "title") {
              return <LabeledInput key={field.propertyId} label={field.name} value={draft.title} onChangeText={(title) => setDraft({ ...draft, title })} />;
            }
            if (field.kind === "status") {
              return props.id ? (
                <SupportingText key={field.propertyId}>{`Status: ${draft.status}. Closing uses the Close Trade action.`}</SupportingText>
              ) : (
                <SegmentedSelector
                  key={field.propertyId}
                  accessibilityLabel="Status"
                  onChange={(status) => setDraft({ ...draft, status })}
                  options={[{ id: "Open" as const, label: "Open" }, { id: "Closed" as const, label: "Closed" }]}
                  value={draft.status}
                />
              );
            }
            if (field.kind === "select") {
              return (
                <SegmentedSelector
                  key={field.propertyId}
                  accessibilityLabel={field.name}
                  onChange={(position) => setDraft({ ...draft, position })}
                  options={[{ id: "" as const, label: "Unset" }, { id: "Buy" as const, label: "Buy" }, { id: "Sell" as const, label: "Sell" }]}
                  value={draft.position}
                />
              );
            }
            if (field.kind === "date-range") {
              return (
                <Surface key={field.propertyId}>
                  <LabeledInput label="Entry date" value={draft.start} onChangeText={(start) => setDraft({ ...draft, start })} />
                  <LabeledInput label="Exit date" value={draft.end} onChangeText={(end) => setDraft({ ...draft, end })} />
                  <SupportingText>Leave the exit empty while the trade is open. Dates stay calendar dates. No entry or exit price exists in the source.</SupportingText>
                </Surface>
              );
            }
            if (field.kind === "decimal" && field.column) {
              const column = field.column;
              return (
                <LabeledInput
                  key={field.propertyId}
                  label={field.name}
                  value={draft.decimals[column] ?? ""}
                  keyboard="decimal-pad"
                  onChangeText={(value) => setDraft({ ...draft, decimals: { ...draft.decimals, [column]: value } })}
                />
              );
            }
            return null;
          })}
          {tradeFields.filter((field) => field.section === section && field.kind === "relation").map((field) => (
            <Surface key={field.propertyId}>
              <BodyText>{field.name}</BodyText>
              {(choices[field.propertyId] ?? []).length === 0 ? <SupportingText>No local records yet.</SupportingText> : null}
              {(choices[field.propertyId] ?? []).map((choice) => {
                const selected = (draft.relations[field.propertyId] ?? []).includes(choice.id) || (field.column === "account" && draft.accountId === choice.id) || (field.column === "symbol" && draft.symbolId === choice.id) || (field.column === "model" && draft.modelId === choice.id);
                return (
                  <PressableRow
                    key={choice.id}
                    label={choice.label || choice.id}
                    detail={selected ? "Selected" : "Not selected"}
                    onPress={() => {
                      if (field.column === "account") setDraft({ ...draft, accountId: draft.accountId === choice.id ? "" : choice.id });
                      else if (field.column === "symbol") setDraft({ ...draft, symbolId: draft.symbolId === choice.id ? "" : choice.id });
                      else if (field.column === "model") setDraft({ ...draft, modelId: draft.modelId === choice.id ? "" : choice.id });
                      else toggle(field.propertyId, choice.id, !field.junction);
                    }}
                  />
                );
              })}
            </Surface>
          ))}
          {section === "performance" ? (
            <Surface>
              <BodyText>Calculated fields</BodyText>
              <SupportingText>{`Classification from the manual marker: ${classification}. It is not taken from Net PnL.`}</SupportingText>
              {formulas.map((formula) => (
                <SupportingText key={formula.propertyId}>{`${formula.name}: ${formula.display ?? "unavailable"} (${formula.compatibility}${formula.errorCategory ? `, ${formula.errorCategory}` : ""})`}</SupportingText>
              ))}
              <SupportingText>Screenshots use stable attachment ids. The gallery and annotation flow remains the next prompt.</SupportingText>
              {props.id ? <DecisionReviewPanel tradeId={props.id} /> : <SupportingText>Save the trade before adding a decision review. An empty review is not created.</SupportingText>}
            </Surface>
          ) : null}
          {reviewFields.filter((field) => (section === "context" ? field.group === "context" : section === "performance" && field.group === "performance")).map((field) => (
            <LabeledInput
              key={field.column}
              label={`${field.label} [extension]`}
              value={draft.review[field.column] ?? ""}
              onChangeText={(value) => setDraft({ ...draft, review: { ...draft.review, [field.column]: value } })}
            />
          ))}
        </Surface>
      ))}
      {props.id ? <EvidenceStrip tradeId={props.id} stage={null} /> : null}
      <PrimaryButton label="Save" onPress={() => void save(props.id ? undefined : draft.status)} />
      {props.id && draft.status === "Open" ? <SecondaryButton label="Close Trade" onPress={() => setConfirmClose(true)} /> : null}
      {confirmClose ? (
        <Surface>
          <BodyText>Close this trade? Entry and risk values stay. A review is not created automatically.</BodyText>
          <PrimaryButton label="Confirm close" onPress={() => void close()} />
          <SecondaryButton label="Cancel" onPress={() => setConfirmClose(false)} />
        </Surface>
      ) : null}
      <SecondaryButton label="Back to journal" onPress={() => router.push("/journal")} />
      <MetadataText>Source collection ae732844-b64c-83ac-bc3d-877f1583856a</MetadataText>
    </ScreenContainer>
  );
}

function LabeledInput(props: { label: string; value: string; onChangeText: (value: string) => void; keyboard?: "decimal-pad" | "default" }) {
  const theme = useTheme();
  return (
    <TextInput
      accessibilityLabel={props.label}
      keyboardType={props.keyboard ?? "default"}
      onChangeText={props.onChangeText}
      placeholder={props.label}
      placeholderTextColor={theme.color.disabled}
      value={props.value}
      style={{
        backgroundColor: theme.color.background,
        borderColor: theme.color.border,
        borderRadius: theme.radius.sm,
        borderWidth: 1,
        color: theme.color.text,
        minHeight: theme.touch,
        paddingHorizontal: theme.space.sm,
      }}
    />
  );
}
