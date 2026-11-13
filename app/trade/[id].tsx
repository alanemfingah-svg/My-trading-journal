import { useLocalSearchParams } from "expo-router";

import { TradeScreen } from "../../src/ui/trade-journal";

export default function TradeDetailScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  return <TradeScreen id={id} />;
}
