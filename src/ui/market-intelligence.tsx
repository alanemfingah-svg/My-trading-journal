import { Directory, File, Paths } from "expo-file-system";
import { useEffect, useState } from "react";
import { Linking, Pressable, TextInput, View } from "react-native";
import { WebView } from "react-native-webview";

import { EmptyState, PrimaryButton, ScreenContainer, ScreenHeader, SecondaryButton, SectionCard } from "../design-system/components";
import { useTheme } from "../design-system/theme";
import { BodyText, SupportingText } from "../design-system/text";
import { MARKET_RESOURCES, searchResources, type MarketResource } from "../market-intelligence/catalog";
import { navigationDecision, tradingViewWidgetHtml } from "../market-intelligence/policy";
import { emptyPreferences, rememberOpen, toggleFavorite, type MarketPreferences } from "../market-intelligence/preferences";
import { planResourceRefresh, refreshTreasury, widgetReloadGeneration } from "../market-intelligence/refresh";
import { auctionCacheState, type AuctionCache } from "../market-intelligence/treasury";

function preferenceFile(): File {
  const directory = new Directory(Paths.document, "market");
  if (!directory.exists) directory.create();
  return new File(directory, "preferences.json");
}

async function readPreferences(): Promise<MarketPreferences> {
  try {
    const file = preferenceFile();
    if (!file.exists) return emptyPreferences();
    const parsed = JSON.parse(await file.text()) as MarketPreferences;
    return {
      favoriteIds: Array.isArray(parsed.favoriteIds) ? parsed.favoriteIds.filter((item) => typeof item === "string") : [],
      recentIds: Array.isArray(parsed.recentIds) ? parsed.recentIds.filter((item) => typeof item === "string") : [],
    };
  } catch {
    return emptyPreferences();
  }
}

async function writePreferences(preferences: MarketPreferences): Promise<void> {
  const file = preferenceFile();
  if (!file.exists) file.create();
  await file.write(JSON.stringify(preferences));
}

export function MarketIntelligenceScreen() {
  const theme = useTheme();
  const [query, setQuery] = useState("");
  const [preferences, setPreferences] = useState<MarketPreferences>(emptyPreferences());
  const [selected, setSelected] = useState<MarketResource | null>(null);
  const [auctions, setAuctions] = useState<AuctionCache | null>(null);
  const [online, setOnline] = useState(true);
  const [treasuryError, setTreasuryError] = useState<string | null>(null);
  const [message, setMessage] = useState("Market pages need a connection. The journal stays available.");

  useEffect(() => {
    void readPreferences().then(setPreferences);
  }, []);

  function save(next: MarketPreferences) {
    setPreferences(next);
    void writePreferences(next);
  }

  function open(resource: MarketResource) {
    save(rememberOpen(preferences, resource.id));
    setSelected(resource);
    setMessage(`${resource.providerName} · ${resource.integration} · ${resource.status}`);
  }

  async function loadAuctions(force = false) {
    const result = await refreshTreasury({
      online,
      cache: force ? null : auctions,
      now: new Date().toISOString(),
      lastError: force ? null : treasuryError,
      fetcher: async (url) => {
        try {
          const response = await fetch(url);
          return { ok: response.ok, json: () => response.json() };
        } catch {
          setOnline(false);
          return { ok: false, json: async () => null };
        }
      },
    });
    setAuctions(result.cache);
    if (result.action === "hold-error") setTreasuryError(result.message);
    else setTreasuryError(null);
    setMessage(result.message);
  }

  const widgetGeneration = widgetReloadGeneration({ online, loaded: selected?.integration !== "official_widget" });

  useEffect(() => {
    if (!selected || selected.provider !== "treasury") return;
    // loadAuctions closes over the latest cache. Including it would refetch on every render.
    const plan = planResourceRefresh({
      resource: selected,
      online,
      fetchedAt: auctions?.fetchedAt ?? null,
      now: new Date().toISOString(),
      lastError: treasuryError,
    });
    if (plan.action !== "refresh") return;
    // A stale official feed is fetched after the screen selects it. The planner is covered by tests.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadAuctions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, online, auctions?.fetchedAt, treasuryError]);

  const results = searchResources(query);
  const widget = selected && navigationDecision(selected, selected.officialUrl) === "webview" ? selected : null;
  const widgetKind = widget?.id === "tradingview-advanced-chart"
    ? "advanced-chart"
    : widget?.id === "tradingview-market-overview"
      ? "market-overview"
      : widget?.id === "tradingview-timeline"
        ? "timeline"
        : widget?.id === "tradingview-events"
          ? "events"
          : widget?.id === "tradingview-forex-heatmap"
            ? "forex-heatmap"
            : null;

  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      <ScreenHeader title="Market Intelligence" subtitle="Official widgets, official public data, and external links stay separate." />
      <SupportingText>{message}</SupportingText>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search name, provider, or category"
        placeholderTextColor={theme.color.textMuted}
        accessibilityLabel="Search market resources"
        style={{
          borderWidth: 1,
          borderColor: theme.color.border,
          borderRadius: theme.radius.md,
          color: theme.color.text,
          padding: theme.space.sm,
        }}
      />
      {preferences.favoriteIds.length > 0 ? (
        <SectionCard title="Favorites">
          {preferences.favoriteIds.map((id) => (
            <SupportingText key={id}>{MARKET_RESOURCES.find((item) => item.id === id)?.name ?? id}</SupportingText>
          ))}
        </SectionCard>
      ) : null}
      {results.length === 0 ? <EmptyState title="No matching resource" message="The catalog is local. Try a provider name such as Treasury or TradingView." /> : null}
      {results.map((resource) => (
        <SectionCard key={resource.id} title={resource.name}>
          <BodyText>{resource.description}</BodyText>
          <SupportingText>{resource.providerName} · {resource.category} · {resource.status}</SupportingText>
          <View style={{ flexDirection: "row", gap: theme.space.sm, flexWrap: "wrap" }}>
            <PrimaryButton label="Open" onPress={() => open(resource)} accessibilityLabel={`Open ${resource.name}`} />
            <SecondaryButton
              label={preferences.favoriteIds.includes(resource.id) ? "Unfavorite" : "Favorite"}
              onPress={() => save(toggleFavorite(preferences, resource.id))}
            />
          </View>
        </SectionCard>
      ))}
      {selected ? (
        <SectionCard title={selected.name}>
          <SupportingText>{selected.restrictions}</SupportingText>
          <SupportingText>Source: {selected.officialUrl}</SupportingText>
          {widgetKind ? (
            <View style={{ height: 420 }}>
              <WebView
                key={`widget-${widgetKind}-${widgetGeneration}`}
                source={{ html: tradingViewWidgetHtml(widgetKind) }}
                originWhitelist={["https://*", "about:blank"]}
                javaScriptEnabled
                sharedCookiesEnabled={false}
                thirdPartyCookiesEnabled={false}
                allowFileAccess={false}
                allowingReadAccessToURL={undefined}
                setSupportMultipleWindows={false}
                onShouldStartLoadWithRequest={(request) => {
                  if (request.url === "about:blank") return true;
                  return navigationDecision(selected, request.url) === "webview";
                }}
              />
            </View>
          ) : null}
          {selected.id === "treasury-auctions" ? (
            <View style={{ gap: theme.space.sm }}>
              <PrimaryButton label="Refresh official auctions" onPress={() => { void loadAuctions(true); }} />
              {auctions ? (
                <SupportingText>
                  {auctionCacheState(auctions, new Date().toISOString()) === "stale" ? "Stale cache" : "Fetched"} {auctions.fetchedAt}. {auctions.page.records.length} rows.
                </SupportingText>
              ) : <SupportingText>No auction rows are stored until a refresh succeeds.</SupportingText>}
              {auctions?.page.records.slice(0, 8).map((row) => (
                <Pressable key={`${row.cusip ?? "none"}-${row.auctionDate ?? "none"}`} accessibilityRole="text">
                  <SupportingText>
                    {row.securityTerm ?? "Term unavailable"} · auction {row.auctionDate ?? "unavailable"} · issue {row.issueDate ?? "unavailable"} · maturity {row.maturityDate ?? "unavailable"}
                  </SupportingText>
                </Pressable>
              ))}
            </View>
          ) : null}
          <SecondaryButton
            label="Open official page"
            onPress={() => {
              if (navigationDecision(selected, selected.officialUrl) === "block") {
                setMessage("This address is not on the provider allowlist.");
                return;
              }
              void Linking.openURL(selected.officialUrl);
            }}
          />
        </SectionCard>
      ) : null}
    </ScreenContainer>
  );
}
