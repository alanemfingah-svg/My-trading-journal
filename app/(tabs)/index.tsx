import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { destinationsInGroup } from "../../src/navigation/destinations";
import { EmptyState } from "../../src/ui/empty-state";

export default function DashboardScreen() {
  const actions = destinationsInGroup("quick-action");
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <EmptyState
        title="Dashboard"
        message="No accounts, trades, or results have been entered."
        detail="The six source quick actions are Accounts, Models, New Trade, New Task, New Goal, and New Note. Settings and Streaks are separate destinations."
      />
      <View style={styles.actions}>
        {actions.map((action) => (
          <Pressable
            key={action.id}
            onPress={() => router.push(`/destination/${action.id}`)}
            style={styles.action}
          >
            <Text style={styles.actionText}>{action.title}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 24,
  },
  actions: {
    paddingHorizontal: 20,
    gap: 8,
  },
  action: {
    backgroundColor: "#ffffff",
    borderColor: "#d5deea",
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  actionText: {
    color: "#142033",
    fontSize: 16,
  },
});
