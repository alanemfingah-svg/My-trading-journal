import { createContext, useContext, type ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

const DatabaseStatusContext = createContext(
  "The encrypted database has not been checked yet.",
);

export function DatabaseStatusProvider(props: {
  message: string;
  children: ReactNode;
}) {
  return (
    <DatabaseStatusContext.Provider value={props.message}>
      {props.children}
    </DatabaseStatusContext.Provider>
  );
}

export function DatabaseStatusBanner() {
  const message = useContext(DatabaseStatusContext);
  return (
    <View style={styles.banner}>
      <Text style={styles.bannerText}>{message}</Text>
    </View>
  );
}

export function EmptyState(props: { title: string; message: string; detail?: string }) {
  return (
    <View style={styles.screen}>
      <DatabaseStatusBanner />
      <Text style={styles.title}>{props.title}</Text>
      <Text style={styles.message}>{props.message}</Text>
      {props.detail ? <Text style={styles.detail}>{props.detail}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f4f7fb",
    padding: 20,
    gap: 12,
  },
  banner: {
    backgroundColor: "#e7eef8",
    borderRadius: 8,
    padding: 12,
  },
  bannerText: {
    color: "#142033",
    fontSize: 14,
    lineHeight: 20,
  },
  title: {
    color: "#142033",
    fontSize: 28,
    fontWeight: "600",
  },
  message: {
    color: "#243044",
    fontSize: 16,
    lineHeight: 24,
  },
  detail: {
    color: "#4b5b73",
    fontSize: 14,
    lineHeight: 20,
  },
});
