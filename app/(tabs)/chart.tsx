import { EmptyState, PlaceholderPanel, ScreenContainer, ScreenHeader } from "../../src/design-system/components";
import { screenBlueprints } from "../../src/navigation/screen-blueprints";

export default function ChartScreen() {
  const blueprint = screenBlueprints.chart;
  return (
    <ScreenContainer>
      <ScreenHeader title="Chart" subtitle={blueprint.subtitle} />
      <EmptyState title={blueprint.emptyTitle} message={blueprint.emptyMessage} />
      {blueprint.sections.map((section) => (
        <PlaceholderPanel key={section.title} title={section.title} message={section.message} />
      ))}
    </ScreenContainer>
  );
}
