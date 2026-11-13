import { Tabs } from "expo-router";
import { PixelRatio } from "react-native";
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
  const tabContent = Math.ceil((40 + theme.type.label.lineHeight + theme.space.sm) * fontScale);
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
        tabBarItemStyle: { minHeight: tabContent },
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
          }}
        />
      ))}
    </Tabs>
  );
}
