import { destinationById } from "../../src/navigation/destinations";
import { EmptyState } from "../../src/ui/empty-state";

export default function ChartScreen() {
  const destination = destinationById("chart");
  return (
    <EmptyState
      title={destination?.title ?? "Chart"}
      message={destination?.emptyMessage ?? "No trades have been entered."}
    />
  );
}
