import { Text, View } from "react-native";

import { useTheme } from "./theme";

export type GlyphName = "dashboard" | "journal" | "chart" | "menu";

export function Glyph(props: { name: GlyphName; color: string }) {
  const bar = { backgroundColor: props.color, borderRadius: 1 };
  if (props.name === "dashboard") {
    return (
      <View style={{ width: 22, height: 22, flexDirection: "row", flexWrap: "wrap", gap: 2 }}>
        {[0, 1, 2, 3].map((item) => (
          <View key={item} style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: props.color }} />
        ))}
      </View>
    );
  }
  if (props.name === "journal") {
    return (
      <View style={{ width: 22, height: 22, justifyContent: "space-between", paddingVertical: 2 }}>
        {[0, 1, 2].map((item) => (
          <View key={item} style={{ height: 2, ...bar }} />
        ))}
      </View>
    );
  }
  if (props.name === "chart") {
    return (
      <View style={{ width: 22, height: 22, flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" }}>
        <View style={{ width: 4, height: 8, ...bar }} />
        <View style={{ width: 4, height: 14, ...bar }} />
        <View style={{ width: 4, height: 18, ...bar }} />
        <View style={{ width: 4, height: 11, ...bar }} />
      </View>
    );
  }
  return (
    <View style={{ width: 22, height: 22, justifyContent: "space-between", paddingVertical: 4 }}>
      {[0, 1, 2].map((item) => (
        <View key={item} style={{ height: 2, ...bar }} />
      ))}
    </View>
  );
}

export function Monogram(props: { letter: string }) {
  const theme = useTheme();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: 32,
        height: 32,
        borderRadius: theme.radius.sm,
        backgroundColor: theme.color.selection,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text
        style={{
          color: theme.color.primary,
          fontSize: theme.type.label.fontSize,
          lineHeight: theme.type.label.lineHeight,
          fontWeight: theme.type.label.fontWeight,
        }}
      >
        {props.letter.slice(0, 1).toUpperCase()}
      </Text>
    </View>
  );
}
