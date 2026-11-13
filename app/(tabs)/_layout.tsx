import { Tabs } from "expo-router";
import { useEffect, useState } from "react";
import { Dimensions, PixelRatio, Platform, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Glyph, type GlyphName } from "../../src/design-system/icons";
import { useTheme } from "../../src/design-system/theme";

const tabs: readonly { name: string; title: string; glyph: GlyphName }[] = [
  { name: "index", title: "Dashboard", glyph: "dashboard" },
  { name: "journal", title: "Journal", glyph: "journal" },
  { name: "chart", title: "Chart", glyph: "chart" },
  { name: "menu", title: "Menu", glyph: "menu" },
];

export default function TabLayout() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const fontScale = Math.max(1, PixelRatio.getFontScale());
  const [viewport, setViewport] = useState(() =>
    Platform.OS === "web" && typeof window !== "undefined" ? window.innerWidth : Dimensions.get("window").width,
  );
  useEffect(() => {
    const update = () =>
      setViewport(Platform.OS === "web" && typeof window !== "undefined" ? window.innerWidth : Dimensions.get("window").width);
    if (Platform.OS === "web" && typeof window !== "undefined") window.addEventListener("resize", update);
    const subscription = Dimensions.addEventListener("change", update);
    return () => {
      if (Platform.OS === "web" && typeof window !== "undefined") window.removeEventListener("resize", update);
      subscription.remove();
    };
  }, []);
  const column = viewport / tabs.length;
  const labelSize = Math.max(8, Math.min(theme.type.label.fontSize, Math.floor(column / (8.5 * fontScale))));
  const tabContent = Math.ceil((36 + theme.type.label.lineHeight) * fontScale);
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: theme.color.primary,
        tabBarInactiveTintColor: theme.color.textMuted,
        tabBarStyle: {
          backgroundColor: theme.color.surface,
          borderTopColor: theme.color.border,
          height: tabContent + insets.bottom,
          paddingBottom: insets.bottom,
        },
        tabBarLabelStyle: {
          fontSize: theme.type.label.fontSize,
          fontWeight: theme.type.label.fontWeight,
        },
        tabBarItemStyle: { minHeight: tabContent, paddingHorizontal: 0 },
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarAccessibilityLabel: tab.title,
            tabBarIcon: ({ color }) => <Glyph name={tab.glyph} color={String(color)} />,
            tabBarLabel: ({ color }) => (
              <Text
                accessibilityLabel={tab.title}
                ellipsizeMode="clip"
                numberOfLines={1}
                style={{
                  color,
                  fontSize: labelSize,
                  fontWeight: theme.type.label.fontWeight,
                  lineHeight: Math.ceil(labelSize * 1.2),
                  textAlign: "center",
                  width: "100%",
                }}
              >
                {tab.title}
              </Text>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
