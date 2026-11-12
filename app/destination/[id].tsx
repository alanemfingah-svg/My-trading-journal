import { Stack, useLocalSearchParams } from "expo-router";

import { destinationById } from "../../src/navigation/destinations";
import { EmptyState } from "../../src/ui/empty-state";

export default function DestinationScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const destination = id ? destinationById(id) : null;
  if (!destination) {
    return <EmptyState title="Unknown section" message="This destination is not in the journal map." />;
  }
  const spelling = destination.sourceSpelling
    ? `The source spelling is ${destination.sourceSpelling}.`
    : undefined;
  return (
    <>
      <Stack.Screen options={{ title: destination.title }} />
      <EmptyState title={destination.title} message={destination.emptyMessage} detail={spelling} />
    </>
  );
}
