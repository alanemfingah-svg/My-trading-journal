import type { MarketResource, ProviderId } from "./catalog";

const WIDGET_HOSTS: Partial<Record<ProviderId, readonly string[]>> = {
  tradingview: ["www.tradingview.com", "s.tradingview.com", "s3.tradingview.com"],
  dukascopy: ["widgets.dukascopy.com", "www.dukascopy.com", "www.dukascopy.ch"],
  finlogix: ["www.finlogix.com"],
  myfxbook: ["www.myfxbook.com"],
  treasury: ["api.fiscaldata.treasury.gov", "fiscaldata.treasury.gov", "home.treasury.gov"],
};

export type NavigationDecision = "webview" | "external" | "block";

export function navigationDecision(resource: MarketResource, url: string): NavigationDecision {
  if (resource.integration === "external_link" || resource.provider === "barchart" || resource.provider === "forexfactory" || resource.provider === "escape") {
    return sameOfficialOrigin(resource, url) ? "external" : "block";
  }
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return "block";
  }
  if (parsed.protocol !== "https:") return "block";
  const hosts = WIDGET_HOSTS[resource.provider] ?? [];
  if (!hosts.includes(parsed.hostname)) return "block";
  return resource.integration === "official_api" ? "external" : "webview";
}

function sameOfficialOrigin(resource: MarketResource, url: string): boolean {
  try {
    const official = new URL(resource.officialUrl);
    const target = new URL(url);
    return target.protocol === "https:" && target.hostname === official.hostname;
  } catch {
    return false;
  }
}

export function tradingViewWidgetHtml(widget: "advanced-chart" | "market-overview" | "timeline" | "events" | "forex-heatmap"): string {
  const script = widget === "advanced-chart"
    ? "embed-widget-advanced-chart.js"
    : widget === "market-overview"
      ? "embed-widget-market-overview.js"
      : widget === "timeline"
        ? "embed-widget-timeline.js"
        : widget === "events"
          ? "embed-widget-events.js"
          : "embed-widget-forex-heat-map.js";
  const config = widget === "advanced-chart"
    ? '{"autosize":true,"symbol":"FX:EURUSD","interval":"60","theme":"light","style":"1","hide_top_toolbar":false,"allow_symbol_change":true,"support_host":"https://www.tradingview.com"}'
    : widget === "forex-heatmap"
      ? '{"width":"100%","height":"100%","currencies":["EUR","USD","JPY","GBP","CHF","AUD","CAD","NZD"],"colorTheme":"light"}'
      : '{"colorTheme":"light","isTransparent":false,"width":"100%","height":"100%"}';
  return `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0">
<div class="tradingview-widget-container" style="height:100vh"><div class="tradingview-widget-container__widget" style="height:100%"></div></div>
<script type="text/javascript" src="https://s3.tradingview.com/external-embedding/${script}" async>${config}</script>
</body></html>`;
}
