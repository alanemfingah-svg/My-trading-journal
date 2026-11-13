import { router, type Href } from "expo-router";

import { InformationNotice, PressableRow, ScreenContainer, ScreenHeader } from "../design-system/components";
import { configurationManifest } from "../database/generated/configuration-manifest";

export function ConfigurationIndex() {
  return (
    <ScreenContainer edges={["top", "bottom", "left", "right"]}>
      <ScreenHeader
        title="System"
        subtitle="Set up accounts, models, and lookups before the first trade. Missing source collections stay omitted."
      />
      <InformationNotice>
        Market Direction, Trading Plan, and the missing psychology collection are unresolved. They are not configuration tables.
      </InformationNotice>
      {configurationManifest.map((item) => (
        <PressableRow
          key={item.table}
          label={item.sourceName}
          detail="Open this configuration"
          onPress={() => router.push(`/configure/${item.table}` as Href)}
        />
      ))}
    </ScreenContainer>
  );
}
