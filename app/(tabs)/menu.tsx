import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import {
  destinationsInGroup,
  type DestinationGroup,
} from "../../src/navigation/destinations";
import { DatabaseStatusBanner } from "../../src/ui/empty-state";

const groups: { group: DestinationGroup; title: string }[] = [
  { group: "primary", title: "Primary" },
  { group: "secondary", title: "Secondary" },
  { group: "quick-action", title: "Quick actions" },
];

export default function MenuScreen() {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <DatabaseStatusBanner />
      <Text style={styles.intro}>
        Menu holds every original section. The bottom bar keeps Dashboard, Journal, and Chart within reach.
      </Text>
      {groups.map((section) => (
        <View key={section.group} style={styles.group}>
          <Text style={styles.groupTitle}>{section.title}</Text>
          {destinationsInGroup(section.group).map((destination) => (
            <Pressable
              key={destination.id}
              onPress={() => router.push(`/destination/${destination.id}`)}
              style={styles.link}
            >
              <Text style={styles.linkText}>{destination.title}</Text>
            </Pressable>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    backgroundColor: "#f4f7fb",
    padding: 20,
    gap: 16,
  },
  intro: {
    color: "#243044",
    fontSize: 16,
    lineHeight: 24,
  },
  group: {
    gap: 4,
  },
  groupTitle: {
    color: "#142033",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 4,
  },
  link: {
    paddingVertical: 8,
  },
  linkText: {
    color: "#1d4e89",
    fontSize: 16,
  },
});
