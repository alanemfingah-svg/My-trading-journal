import { useMemo, useState } from "react";
import { router } from "expo-router";
import { View } from "react-native";

import { Divider, InformationNotice, MenuSection, NavigationItem, SearchField } from "../design-system/components";
import { destinationsInGroup, filterDestinations, type JournalDestination } from "./destinations";
import { hrefForDestination } from "./href";

function openDestination(destination: JournalDestination) {
  router.navigate(hrefForDestination(destination.id));
}

export function NavigationDirectory() {
  const [query, setQuery] = useState("");
  const groups = useMemo(
    () => [
      { title: "Primary", detail: "The original journal sections.", items: destinationsInGroup("primary") },
      { title: "Secondary", detail: "Practice, reference, and finance.", items: destinationsInGroup("secondary") },
      { title: "Quick actions", detail: "The six actions confirmed on the source dashboard.", items: destinationsInGroup("quick-action") },
      { title: "Utility", detail: "Application pages that were not dashboard buttons.", items: destinationsInGroup("utility") },
    ],
    [],
  );
  const visible = groups
    .map((group) => ({
      ...group,
      items: filterDestinations(query, group.items),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <>
      <SearchField
        accessibilityLabel="Search destinations"
        onChangeText={setQuery}
        placeholder="Search destinations"
        value={query}
      />
      {visible.map((group, index) => (
        <View key={group.title} style={{ gap: 12 }}>
          {index > 0 ? <Divider /> : null}
          <MenuSection title={group.title} detail={group.detail}>
            {group.items.map((item) => (
              <NavigationItem
                key={item.id}
                title={item.title}
                detail={item.sourceLabel === item.title ? item.summary : `Source: ${item.sourceLabel}`}
                onPress={() => openDestination(item)}
              />
            ))}
          </MenuSection>
        </View>
      ))}
      {visible.length === 0 ? <InformationNotice>No destination matches. Search looks through destination names only.</InformationNotice> : null}
    </>
  );
}
