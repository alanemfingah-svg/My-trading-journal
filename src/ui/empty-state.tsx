import { createContext, useContext, type ReactNode } from "react";
import { Text, View } from "react-native";

import { LoadingState } from "../design-system/components";
import { useTheme } from "../design-system/theme";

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
  const theme = useTheme();
  if (message.startsWith("Checking whether")) {
    return <LoadingState label={message} />;
  }
  return (
    <View
      style={{
        backgroundColor: theme.color.selection,
        borderRadius: theme.radius.sm,
        padding: theme.space.sm,
      }}
    >
      <Text
        style={{
          color: theme.color.text,
          fontSize: theme.type.supporting.fontSize,
          lineHeight: theme.type.supporting.lineHeight,
        }}
      >
        {message}
      </Text>
    </View>
  );
}
