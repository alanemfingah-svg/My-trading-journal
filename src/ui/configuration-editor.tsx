import { useCallback, useEffect, useState } from "react";
import { TextInput } from "react-native";

import {
  DisabledActionState,
  EmptyState,
  InformationNotice,
  PressableRow,
  ScreenContainer,
  ScreenHeader,
  SearchField,
  SecondaryButton,
  SegmentedSelector,
} from "../design-system/components";
import { useTheme } from "../design-system/theme";
import { BodyText, SupportingText } from "../design-system/text";
import { getActiveJournal } from "../database/active-journal";
import {
  ConfigurationError,
  configurationTable,
  createConfiguration,
  deleteConfiguration,
  listConfiguration,
  readConfiguration,
  updateConfiguration,
  type ConfigurationValues,
} from "../domain/configuration-repository";
import { AnalyticsPanel } from "./analytics-panels";
import { ContextualSourceCharts } from "./source-charts";
import { DatabaseStatusBanner } from "./empty-state";

type Field = NonNullable<ReturnType<typeof configurationTable>>["fields"][number];

export function ConfigurationEditor(props: { table: string }) {
  const spec = configurationTable(props.table);
  const [records, setRecords] = useState<{ id: string; label: string | null; detail: string | null }[]>([]);
  const [targets, setTargets] = useState<Record<string, { id: string; label: string | null }[]>>({});
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [values, setValues] = useState<ConfigurationValues>({});
  const [message, setMessage] = useState<string | null>(null);
  const connection = getActiveJournal();

  const reload = useCallback(async () => {
    const active = getActiveJournal();
    if (!active || !spec) return;
    setRecords(await listConfiguration(active, spec.table));
    const next: Record<string, { id: string; label: string | null }[]> = {};
    for (const field of spec.fields) {
      if (field.kind === "relation" && "targetTable" in field && field.targetTable && configurationTable(field.targetTable)) {
        next[field.targetTable] = await listConfiguration(active, field.targetTable);
      }
    }
    setTargets(next);
  }, [spec]);

  useEffect(() => {
    // Records are loaded from the local database after the screen opens.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);

  if (!spec) {
    return (
      <ScreenContainer edges={["top", "bottom", "left", "right"]}>
        <EmptyState title="Unknown configuration" message="This table is not part of the trading configuration." />
      </ScreenContainer>
    );
  }

  if (!connection) {
    return (
      <ScreenContainer edges={["top", "bottom", "left", "right"]}>
        <ScreenHeader title={spec.sourceName} subtitle="Configuration stays closed until the private database opens." />
        <DatabaseStatusBanner />
        <DisabledActionState label="Save" reason="Nothing was saved. This preview does not bypass secure storage or SQLCipher." />
      </ScreenContainer>
    );
  }

  async function save() {
    const active = getActiveJournal();
    if (!active) return;
    try {
      if (editing) await updateConfiguration(active, spec!.table, editing, values);
      else await createConfiguration(active, spec!.table, values);
      setEditing(null);
      setValues({});
      setMessage(null);
      await reload();
    } catch (error) {
      setMessage(error instanceof ConfigurationError ? error.message : "The record could not be saved.");
    }
  }

  async function remove(id: string) {
    const active = getActiveJournal();
    if (!active) return;
    try {
      await deleteConfiguration(active, spec!.table, id);
      setMessage(null);
      await reload();
    } catch (error) {
      setMessage(error instanceof ConfigurationError ? error.message : "The record could not be deleted.");
    }
  }

  const visible = records.filter((record) => `${record.label ?? ""} ${record.detail ?? ""}`.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      <ScreenHeader title={spec.sourceName} subtitle="Records stay on this device. Calculated fields are not filled in here." />
      {spec.table === "trading_accounts" ? <AnalyticsPanel title={editing ? "Selected account" : "All accounts until one is selected"} accountId={editing ?? undefined} /> : null}
      {spec.table === "trading_accounts" ? <ContextualSourceCharts title="Account source charts" population="live" groups={["account"]} accountId={editing ?? undefined} /> : null}
      {spec.table === "models" ? <AnalyticsPanel title={editing ? "Selected model" : "All models until one is selected"} modelId={editing ?? undefined} /> : null}
      {spec.table === "models" ? <ContextualSourceCharts title="Model source charts" population="live" groups={["model"]} modelId={editing ?? undefined} /> : null}
      {spec.table === "symbols" ? <AnalyticsPanel title={editing ? "Selected symbol" : "All symbols until one is selected"} symbolId={editing ?? undefined} /> : null}
      {spec.table === "symbols" ? <ContextualSourceCharts title="Symbol source charts" population="live" groups={["symbol"]} symbolId={editing ?? undefined} /> : null}
      {spec.table === "market_sessions" ? <AnalyticsPanel title={editing ? "Selected session" : "All sessions until one is selected"} sessionId={editing ?? undefined} /> : null}
      {spec.table === "market_sessions" ? <ContextualSourceCharts title="Session source charts" population="live" groups={["session"]} sessionId={editing ?? undefined} /> : null}
      <SearchField accessibilityLabel={`Search ${spec.sourceName}`} onChangeText={setQuery} placeholder="Search records" value={query} />
      {visible.length === 0 ? <EmptyState title={`No ${spec.sourceName} yet`} message="Create a record when you are ready. Nothing has been seeded." /> : null}
      {visible.map((record) => (
        <PressableRow
          key={record.id}
          label={record.label && record.label.length > 0 ? record.label : "Untitled"}
          detail={record.detail ?? undefined}
          onPress={() => {
            void readConfiguration(connection, spec.table, record.id).then((stored) => {
              setEditing(record.id);
              setValues(stored ?? {});
            });
          }}
        />
      ))}
      {spec.fields.map((field) => (
        <FieldEditor
          key={field.column}
          field={field}
          value={values[field.column] ?? null}
          choices={"targetTable" in field && field.targetTable ? targets[field.targetTable] ?? [] : []}
          onChange={(value) => setValues((current) => ({ ...current, [field.column]: value }))}
        />
      ))}
      {message ? <InformationNotice>{message}</InformationNotice> : null}
      <SecondaryButton label={editing ? "Save changes" : "Create record"} onPress={() => void save()} />
      {editing ? (
        <SecondaryButton
          label="Delete record"
          onPress={() => {
            const id = editing;
            setEditing(null);
            setValues({});
            void remove(id);
          }}
        />
      ) : null}
      {spec.fields.some((field) => field.column === "deposit_amount" || field.column === "withdrawal_amount") ? (
        <SupportingText>Deposit and withdrawal amounts are stored as values only. No transaction is created.</SupportingText>
      ) : null}
    </ScreenContainer>
  );
}

function FieldEditor(props: {
  field: Field;
  value: string | null | readonly string[];
  choices: { id: string; label: string | null }[];
  onChange: (value: string | null | readonly string[]) => void;
}) {
  const theme = useTheme();
  const label = props.field.label;
  if (props.field.kind === "select" || props.field.kind === "status") {
    const options = props.field.options ?? [];
    const current = typeof props.value === "string" ? props.value : "";
    if (options.length > 3) {
      return (
        <>
          <BodyText>{label}</BodyText>
          <PressableRow label={current.length === 0 ? "Selected: unset" : "Clear selection"} onPress={() => props.onChange(null)} />
          {options.map((option) => (
            <PressableRow
              key={option}
              label={`${current === option ? "Selected" : "Choose"}: ${option}`}
              onPress={() => props.onChange(option)}
            />
          ))}
        </>
      );
    }
    return (
      <SegmentedSelector
        accessibilityLabel={label}
        onChange={(value) => props.onChange(value.length === 0 ? null : value)}
        options={[{ id: "", label: "Unset" }, ...options.map((option) => ({ id: option, label: option }))]}
        value={current}
      />
    );
  }
  if (props.field.kind === "checkbox") {
    return (
      <SegmentedSelector
        accessibilityLabel={label}
        onChange={(value) => props.onChange(value.length === 0 ? null : value)}
        options={[
          { id: "", label: "Unset" },
          { id: "0", label: "No" },
          { id: "1", label: "Yes" },
        ]}
        value={typeof props.value === "string" ? props.value : ""}
      />
    );
  }
  if (props.field.kind === "relation" && props.field.cardinality === "0..1") {
    const current = typeof props.value === "string" ? props.value : "";
    return (
      <>
        <BodyText>{label}</BodyText>
        <PressableRow label={current.length === 0 ? "Selected: none" : "Clear selection"} onPress={() => props.onChange(null)} />
        {props.choices.map((choice) => (
          <PressableRow
            key={choice.id}
            label={`${current === choice.id ? "Selected" : "Choose"}: ${choice.label || "Untitled"}`}
            onPress={() => props.onChange(choice.id)}
          />
        ))}
      </>
    );
  }
  if (props.field.kind === "relation" && props.field.cardinality === "0..N") {
    const selected = Array.isArray(props.value) ? props.value : [];
    return (
      <>
        <BodyText>{label}</BodyText>
        {props.choices.length === 0 ? <SupportingText>Create the related records first.</SupportingText> : null}
        {props.choices.map((choice) => {
          const on = selected.includes(choice.id);
          return (
            <PressableRow
              key={choice.id}
              label={`${on ? "Selected" : "Not selected"}: ${choice.label || "Untitled"}`}
              onPress={() =>
                props.onChange(on ? selected.filter((id) => id !== choice.id) : [...selected, choice.id])
              }
            />
          );
        })}
      </>
    );
  }
  return (
    <TextInput
      accessibilityLabel={label}
      onChangeText={(text) => props.onChange(text)}
      placeholder={label}
      placeholderTextColor={theme.color.disabled}
      value={typeof props.value === "string" ? props.value : ""}
      style={{
        backgroundColor: theme.color.surface,
        borderColor: theme.color.border,
        borderRadius: theme.radius.sm,
        borderWidth: 1,
        color: theme.color.text,
        fontSize: theme.type.body.fontSize,
        minHeight: theme.touch,
        paddingHorizontal: theme.space.md,
      }}
    />
  );
}
