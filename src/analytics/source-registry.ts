import catalog from "../../docs/source-reconstruction/prompt-03/exports/view-catalog.json";

import { mapSourceChart, type ChartSourceSpec, type SourceView } from "./map-source-chart";

const views = (catalog as { views: SourceView[] }).views.filter((view) => view.type === "chart");

export type { ChartSourceSpec };

export const SOURCE_CHARTS: readonly ChartSourceSpec[] = views.map((view) => mapSourceChart(view));
