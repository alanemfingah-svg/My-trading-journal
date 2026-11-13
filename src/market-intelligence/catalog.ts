export type IntegrationType = "official_widget" | "official_api" | "external_link";

export type ResourceStatus =
  | "requires_network"
  | "external_only"
  | "requires_license";

export type MarketCategory =
  | "Charts"
  | "Market Overview"
  | "News & Analysis"
  | "Economic Calendar"
  | "Events"
  | "Forex Correlation"
  | "Market Hours"
  | "Heatmaps"
  | "Earnings"
  | "Treasury Auctions"
  | "Tools"
  | "Focus";

export type ProviderId =
  | "tradingview"
  | "dukascopy"
  | "finlogix"
  | "myfxbook"
  | "barchart"
  | "forexfactory"
  | "treasury"
  | "excalidraw"
  | "escape";

export type MarketResource = {
  readonly id: string;
  readonly provider: ProviderId;
  readonly providerName: string;
  readonly name: string;
  readonly category: MarketCategory;
  readonly description: string;
  readonly integration: IntegrationType;
  readonly officialUrl: string;
  readonly status: ResourceStatus;
  readonly documentationUrl: string;
  readonly restrictions: string;
  readonly cache: "none" | "public-structured";
  readonly verifiedOn: "2026-11-13";
};

export const MARKET_RESOURCES: readonly MarketResource[] = [
  {
    id: "tradingview-advanced-chart",
    provider: "tradingview",
    providerName: "TradingView",
    name: "Advanced Chart",
    category: "Charts",
    description: "Official TradingView chart widget. It shows TradingView market data, not journal prices.",
    integration: "official_widget",
    officialUrl: "https://www.tradingview.com/widget-docs/widgets/charts/advanced-chart/",
    status: "requires_network",
    documentationUrl: "https://www.tradingview.com/widget-docs/getting-started/",
    restrictions: "Web embed only. No TradingView account is stored. The widget cannot read the journal.",
    cache: "none",
    verifiedOn: "2026-11-13",
  },
  {
    id: "tradingview-market-overview",
    provider: "tradingview",
    providerName: "TradingView",
    name: "Market Overview",
    category: "Market Overview",
    description: "Official market overview widget. Quotes stay on TradingView.",
    integration: "official_widget",
    officialUrl: "https://www.tradingview.com/widget-docs/widgets/tickers/market-overview/",
    status: "requires_network",
    documentationUrl: "https://www.tradingview.com/widget-docs/widgets/tickers/",
    restrictions: "No local quote list is created from this widget.",
    cache: "none",
    verifiedOn: "2026-11-13",
  },
  {
    id: "tradingview-timeline",
    provider: "tradingview",
    providerName: "TradingView",
    name: "Timeline",
    category: "News & Analysis",
    description: "The older Timeline News name is not a separate documented widget. The current official Timeline widget is the nearest TradingView news surface.",
    integration: "official_widget",
    officialUrl: "https://www.tradingview.com/widget-docs/widgets/news/timeline/",
    status: "requires_network",
    documentationUrl: "https://www.tradingview.com/widget-docs/widgets/news/",
    restrictions: "This is not a copied news archive. If the widget page is unavailable, open TradingView.",
    cache: "none",
    verifiedOn: "2026-11-13",
  },
  {
    id: "tradingview-events",
    provider: "tradingview",
    providerName: "TradingView",
    name: "Economic Calendar",
    category: "Events",
    description: "TradingView economic events. The old source title Trading Economics pointed at this TradingView section, not a separate vendor.",
    integration: "official_widget",
    officialUrl: "https://www.tradingview.com/widget-docs/widgets/news/economic-calendar/",
    status: "requires_network",
    documentationUrl: "https://www.tradingview.com/widget-docs/widgets/news/economic-calendar/",
    restrictions: "Events are not buy or sell signals.",
    cache: "none",
    verifiedOn: "2026-11-13",
  },
  {
    id: "tradingview-forex-heatmap",
    provider: "tradingview",
    providerName: "TradingView",
    name: "Forex Heatmap",
    category: "Heatmaps",
    description: "Official forex cross-rate heatmap. It is not a stock or crypto heatmap and not a journal result map.",
    integration: "official_widget",
    officialUrl: "https://www.tradingview.com/widget-docs/widgets/heatmaps/forex-heatmap/",
    status: "requires_network",
    documentationUrl: "https://www.tradingview.com/widget-docs/widgets/heatmaps/",
    restrictions: "Forex symbols only.",
    cache: "none",
    verifiedOn: "2026-11-13",
  },
  {
    id: "dukascopy-news",
    provider: "dukascopy",
    providerName: "Dukascopy",
    name: "News Feed",
    category: "News & Analysis",
    description: "Official Dukascopy market news widget page.",
    integration: "official_widget",
    officialUrl: "https://www.dukascopy.ch/swiss/english/marketwatch/online-news-widget/",
    status: "requires_network",
    documentationUrl: "https://widgets.dukascopy.com/",
    restrictions: "News stays on Dukascopy. A Dukascopy outage does not block the journal.",
    cache: "none",
    verifiedOn: "2026-11-13",
  },
  {
    id: "dukascopy-rates",
    provider: "dukascopy",
    providerName: "Dukascopy",
    name: "Interest Rate Calendar",
    category: "Economic Calendar",
    description: "Official Dukascopy widget gallery entry for rate and calendar tools. Policy rates are not mixed with Treasury yields.",
    integration: "official_widget",
    officialUrl: "https://widgets.dukascopy.com/",
    status: "requires_network",
    documentationUrl: "https://widgets.dukascopy.com/",
    restrictions: "The calendar is the provider's. This app does not invent announcement dates.",
    cache: "none",
    verifiedOn: "2026-11-13",
  },
  {
    id: "finlogix-earnings",
    provider: "finlogix",
    providerName: "Finlogix",
    name: "Earnings Calendar",
    category: "Earnings",
    description: "Finlogix earnings calendar widget page. Dates are not copied into the journal.",
    integration: "official_widget",
    officialUrl: "https://www.finlogix.com/widgets",
    status: "requires_network",
    documentationUrl: "https://www.finlogix.com/widgets",
    restrictions: "An earnings event is not a trading signal.",
    cache: "none",
    verifiedOn: "2026-11-13",
  },
  {
    id: "myfxbook-correlation",
    provider: "myfxbook",
    providerName: "Myfxbook",
    name: "Forex Correlation",
    category: "Forex Correlation",
    description: "Public Myfxbook correlation widget page. Correlation is not causation.",
    integration: "official_widget",
    officialUrl: "https://www.myfxbook.com/widgets",
    status: "requires_network",
    documentationUrl: "https://www.myfxbook.com/widgets",
    restrictions: "No Myfxbook password, session, or private account endpoint is used.",
    cache: "none",
    verifiedOn: "2026-11-13",
  },
  {
    id: "myfxbook-hours",
    provider: "myfxbook",
    providerName: "Myfxbook",
    name: "Market Hours",
    category: "Market Hours",
    description: "Public Myfxbook market hours. Session hours are not invented by this app.",
    integration: "official_widget",
    officialUrl: "https://www.myfxbook.com/widgets",
    status: "requires_network",
    documentationUrl: "https://www.myfxbook.com/widgets",
    restrictions: "Hours follow the provider, including the seasonal changes they publish.",
    cache: "none",
    verifiedOn: "2026-11-13",
  },
  {
    id: "myfxbook-heatmap",
    provider: "myfxbook",
    providerName: "Myfxbook",
    name: "Forex Heat Map",
    category: "Heatmaps",
    description: "Public Myfxbook forex heat map. It is not the journal performance map.",
    integration: "official_widget",
    officialUrl: "https://www.myfxbook.com/widgets",
    status: "requires_network",
    documentationUrl: "https://www.myfxbook.com/widgets",
    restrictions: "No account API.",
    cache: "none",
    verifiedOn: "2026-11-13",
  },
  {
    id: "barchart",
    provider: "barchart",
    providerName: "Barchart",
    name: "Barchart",
    category: "Tools",
    description: "External link to Barchart. Their terms restrict framing and automated extraction, so this app does not embed the site.",
    integration: "external_link",
    officialUrl: "https://www.barchart.com/",
    status: "external_only",
    documentationUrl: "https://www.barchart.com/terms",
    restrictions: "No scrape, no WebView, no paid API, and no commercial request.",
    cache: "none",
    verifiedOn: "2026-11-13",
  },
  {
    id: "forexfactory-calendar",
    provider: "forexfactory",
    providerName: "ForexFactory",
    name: "Economic Calendar",
    category: "Economic Calendar",
    description: "External link to the ForexFactory calendar. A URL parameter is not treated as an API.",
    integration: "external_link",
    officialUrl: "https://www.forexfactory.com/calendar",
    status: "external_only",
    documentationUrl: "https://www.forexfactory.com/calendar",
    restrictions: "Events are not copied into the local database.",
    cache: "none",
    verifiedOn: "2026-11-13",
  },
  {
    id: "treasury-auctions",
    provider: "treasury",
    providerName: "U.S. Treasury",
    name: "Treasury Auctions",
    category: "Treasury Auctions",
    description: "Official Fiscal Data auctions feed. Announcement, auction, issue, and maturity dates stay separate fields.",
    integration: "official_api",
    officialUrl: "https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v1/accounting/od/auctions_query",
    status: "requires_network",
    documentationUrl: "https://fiscaldata.treasury.gov/datasets/treasury-securities-auctions-data/treasury-securities-auctions-data",
    restrictions: "Public structured data only. No PDF scraping. Cached rows keep the fetch time and are not mixed with trades.",
    cache: "public-structured",
    verifiedOn: "2026-11-13",
  },
  {
    id: "excalidraw",
    provider: "excalidraw",
    providerName: "Excalidraw",
    name: "Excalidraw",
    category: "Tools",
    description: "The source URL was empty. The official editor opens in the browser. This app does not ship a local Excalidraw editor.",
    integration: "external_link",
    officialUrl: "https://excalidraw.com/",
    status: "external_only",
    documentationUrl: "https://github.com/excalidraw/excalidraw",
    restrictions: "The web React package is not imported into React Native.",
    cache: "none",
    verifiedOn: "2026-11-13",
  },
  {
    id: "escape-music",
    provider: "escape",
    providerName: "musicForProgramming",
    name: "Escape",
    category: "Focus",
    description: "External focus page. No tracks are listed, downloaded, or played inside the journal.",
    integration: "external_link",
    officialUrl: "https://musicforprogramming.net/latest/",
    status: "external_only",
    documentationUrl: "https://musicforprogramming.net/latest/",
    restrictions: "No autoplay and no copied audio.",
    cache: "none",
    verifiedOn: "2026-11-13",
  },
];

export function resourceById(id: string): MarketResource | null {
  return MARKET_RESOURCES.find((item) => item.id === id) ?? null;
}

export function searchResources(query: string): readonly MarketResource[] {
  const needle = query.trim().toLowerCase();
  if (needle.length === 0) return MARKET_RESOURCES;
  return MARKET_RESOURCES.filter((item) =>
    [item.name, item.providerName, item.category, item.description].some((value) => value.toLowerCase().includes(needle)),
  );
}
