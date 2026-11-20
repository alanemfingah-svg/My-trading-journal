import { router } from "expo-router";
import { useCallback, useState } from "react";

import {
  ActionSheet,
  ElevatedCard,
  IconButton,
  InteractiveCard,
  PlaceholderPanel,
  QuickActionPanel,
  ScreenContainer,
  ScreenHeader,
  SectionCard,
} from "../../src/design-system/components";
import { FinancialValueText, HeadingText, SupportingText } from "../../src/design-system/text";
import { quickActions, type DestinationId } from "../../src/navigation/destinations";
import { hrefForDestination } from "../../src/navigation/href";
import { screenBlueprints } from "../../src/navigation/screen-blueprints";
import { AnalyticsPanel } from "../../src/ui/analytics-panels";
import { ContextualSourceCharts } from "../../src/ui/source-charts";
import { DatabaseStatusBanner } from "../../src/ui/empty-state";
import { TradeSummaryCard } from "../../src/ui/trade-journal";

export default function DashboardScreen() {
  const blueprint = screenBlueprints.dashboard;
  const [actionsOpen, setActionsOpen] = useState(false);
  const closeActions = useCallback(() => setActionsOpen(false), []);
  const actions = quickActions().map((action) => ({
    id: action.id,
    label: action.title,
    detail: action.summary,
  }));

  function openAction(id: string) {
    setActionsOpen(false);
    router.push(hrefForDestination(id as DestinationId));
  }

  return (
    <ScreenContainer>
      <DatabaseStatusBanner />
      <ScreenHeader
        title="Dashboard"
        subtitle={blueprint.subtitle}
        action={<IconButton label="Actions" onPress={() => setActionsOpen(true)} />}
      />
      {blueprint.sections.map((section) =>
        section.title === "Trading summary" ? (
          <SectionCard key={section.title} title={section.title}>
            <TradeSummaryCard />
            <FinancialValueText accessibilityLabel="No combined financial result is recorded" tone="unset">
              No combined amount
            </FinancialValueText>
            <SupportingText>{section.message}</SupportingText>
          </SectionCard>
        ) : (
          <PlaceholderPanel key={section.title} title={section.title} message={section.message} />
        ),
      )}
      <AnalyticsPanel title="Live analytics" population="live" locked />
      <ContextualSourceCharts title="Source time charts" population="live" groups={["day", "week", "month"]} />
      <ElevatedCard>
        <HeadingText>Quick actions</HeadingText>
        <QuickActionPanel actions={actions} onPress={openAction} />
      </ElevatedCard>
      <InteractiveCard
        title="Open journal"
        detail="Trade records stay empty until a real trade is entered."
        accessibilityLabel="Open journal"
        onPress={() => router.navigate("/journal")}
      />
      <ActionSheet title="Quick actions" visible={actionsOpen} onDismiss={closeActions}>
        <QuickActionPanel actions={actions} onPress={openAction} />
      </ActionSheet>
    </ScreenContainer>
  );
}
