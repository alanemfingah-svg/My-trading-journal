import { router } from "expo-router";
import { useState } from "react";

import {
  EmptyState,
  ScreenContainer,
  ScreenHeader,
  SearchField,
  SecondaryButton,
  SegmentedSelector,
  StatusIndicator,
} from "../../src/design-system/components";
import { screenBlueprints } from "../../src/navigation/screen-blueprints";

const statuses = [
  { id: "all", label: "All" },
  { id: "open", label: "Open" },
  { id: "closed", label: "Closed" },
] as const;

export default function JournalScreen() {
  const blueprint = screenBlueprints.journal;
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<(typeof statuses)[number]["id"]>("all");
  const statusLabel = statuses.find((item) => item.id === status)?.label ?? "All";

  return (
    <ScreenContainer>
      <ScreenHeader title="Journal" subtitle={blueprint.subtitle} />
      <SearchField
        accessibilityLabel="Search trades"
        onChangeText={setQuery}
        placeholder="Search trades"
        value={query}
      />
      <SegmentedSelector
        accessibilityLabel="Trade status"
        onChange={setStatus}
        options={statuses}
        value={status}
      />
      <EmptyState title={blueprint.emptyTitle} message={blueprint.emptyMessage} />
      <StatusIndicator
        label={
          query.trim().length > 0
            ? `No stored trades match ${query.trim()}.`
            : `${statusLabel} is selected. The journal has no stored trades to filter.`
        }
      />
      <SecondaryButton
        label="New Trade"
        accessibilityLabel="Open inactive new trade screen"
        onPress={() => router.push("/destination/new-trade")}
      />
    </ScreenContainer>
  );
}
