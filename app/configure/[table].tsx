import { useLocalSearchParams } from "expo-router";

import { ConfigurationEditor } from "../../src/ui/configuration-editor";

export default function ConfigureScreen() {
  const params = useLocalSearchParams<{ table: string }>();
  return <ConfigurationEditor table={params.table ?? ""} />;
}