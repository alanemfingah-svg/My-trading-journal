import { destinationById } from "../../src/navigation/destinations";
import { EmptyState } from "../../src/ui/empty-state";

export default function JournalScreen() {
  const destination = destinationById("journal");
  return (
    <EmptyState
      title={destination?.title ?? "Journal"}
      message={destination?.emptyMessage ?? "No trades have been entered."}
    />
  );
}
