import { Stack } from "expo-router";
import { useEffect, useState } from "react";

import { openProductionJournal } from "../src/database/expo-journal";
import { DatabaseStatusProvider } from "../src/ui/empty-state";

export default function RootLayout() {
  const [message, setMessage] = useState(
    "Checking whether this build includes SQLCipher.",
  );

  useEffect(() => {
    let cancelled = false;
    openProductionJournal()
      .then((result) => {
        if (cancelled) {
          return;
        }
        if (result.ok) {
          setMessage(
            `SQLCipher is present (${result.cipherVersion}). No personal records were added.`,
          );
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
    <DatabaseStatusProvider message={message}>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#f4f7fb" },
          headerTintColor: "#142033",
          contentStyle: { backgroundColor: "#f4f7fb" },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="destination/[id]" options={{ title: "Section" }} />
      </Stack>
    </DatabaseStatusProvider>
  );
}
