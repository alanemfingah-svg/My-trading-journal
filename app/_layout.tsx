import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AppRoot } from "../src/design-system/components";
import { ThemeProvider, useTheme } from "../src/design-system/theme";
import { openProductionJournal } from "../src/database/expo-journal";
import { DatabaseStatusProvider } from "../src/ui/empty-state";

function RootStack() {
  const theme = useTheme();
  return (
    <AppRoot>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.color.background },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="destination/[id]" />
        <Stack.Screen name="configure/[table]" />
        <Stack.Screen name="trade/new" />
        <Stack.Screen name="trade/[id]" />
      </Stack>
    </AppRoot>
  );
}

export default function RootLayout() {
  const [message, setMessage] = useState("Checking whether this build includes SQLCipher.");

  useEffect(() => {
    let cancelled = false;
    openProductionJournal()
      .then((result) => {
        if (cancelled) {
          return;
        }
        if (result.ok) {
          setMessage(`SQLCipher is present (${result.cipherVersion}). No personal records were added.`);
          return;
        }
        setMessage(result.message);
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return;
        }
        const detail = error instanceof Error ? error.message : "unknown error";
        setMessage(`The encrypted database could not be opened. ${detail}`);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <StatusBar style="auto" />
        <DatabaseStatusProvider message={message}>
          <RootStack />
        </DatabaseStatusProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
