import { router, useLocalSearchParams } from "expo-router";
import { Linking } from "react-native";

import {
  DisabledActionState,
  EmptyState,
  ErrorState,
  InformationNotice,
  InlineNotice,
  PlaceholderPanel,
  ScreenContainer,
  ScreenHeader,
  SecondaryButton,
} from "../../src/design-system/components";
import { BiasReviewScreen, FinanceTrackerScreen } from "../../src/ui/analytics-panels";
import { BackupScreen } from "../../src/ui/backup-screen";
import { LibraryScreen, NotebookScreen } from "../../src/ui/library";
import { BacktestingHome } from "../../src/ui/backtesting";
import { MarketIntelligenceScreen } from "../../src/ui/market-intelligence";
import { ConfigurationEditor } from "../../src/ui/configuration-editor";
import { ConfigurationIndex } from "../../src/ui/configuration-index";
import { destinationById } from "../../src/navigation/destinations";
import { screenBlueprints } from "../../src/navigation/screen-blueprints";

export default function DestinationScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const destination = destinationById(params.id ?? "");
  if (!destination) {
    return (
      <ScreenContainer edges={["top", "bottom", "left", "right"]}>
        <ScreenHeader title="Unknown destination" />
        <ErrorState title="Unknown destination" message="This page is not in the journal. Return to the menu and choose a listed destination." />
        <SecondaryButton label="Back" onPress={() => router.back()} />
      </ScreenContainer>
    );
  }

  if (destination.id === "accounts") return <ConfigurationEditor table="trading_accounts" />;
  if (destination.id === "models") return <ConfigurationEditor table="models" />;
  if (destination.id === "system") return <ConfigurationIndex />;
  if (destination.id === "backtesting") return <BacktestingHome />;
  if (destination.id === "finance-tracker") return <FinanceTrackerScreen />;
  if (destination.id === "bookshelf") return <LibraryScreen />;
  if (destination.id === "notebook") return <NotebookScreen />;
  if (destination.id === "settings") return <BackupScreen />;
  if (destination.id === "resources") return <MarketIntelligenceScreen />;
  if (destination.id === "bias-review") return <BiasReviewScreen />;
  const blueprint = screenBlueprints[destination.id];
  const inactive = destination.id.startsWith("new-");

  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      <ScreenHeader title={destination.title} subtitle={blueprint.subtitle} />
      {destination.sourceLabel !== destination.title ? (
        <InformationNotice>Source label: {destination.sourceLabel}</InformationNotice>
      ) : null}
      <EmptyState title={blueprint.emptyTitle} message={blueprint.emptyMessage} />
      {blueprint.notice ? <InlineNotice tone="warning">{blueprint.notice}</InlineNotice> : null}
      {blueprint.sections.map((section) => (
        <PlaceholderPanel key={section.title} title={section.title} message={section.message} />
      ))}
      {inactive ? <DisabledActionState label="Save" reason="This version does not create a record." /> : null}
      {"externalUrl" in destination ? (
        <SecondaryButton
          label="Open external page"
          accessibilityLabel="Open the external Escape page"
          onPress={() => void Linking.openURL(destination.externalUrl)}
        />
      ) : null}
      <SecondaryButton label="Back" onPress={() => router.back()} />
    </ScreenContainer>
  );
}
