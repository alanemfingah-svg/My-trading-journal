import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useColorScheme } from "react-native";

import { darkColors, lightColors, radius, space, touchTarget, typeScale, type ThemeColors } from "./tokens";

export type ColorSchemeName = "light" | "dark";

export type Theme = {
  scheme: ColorSchemeName;
  color: ThemeColors;
  space: typeof space;
  radius: typeof radius;
  type: typeof typeScale;
  touch: number;
};

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider(props: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const scheme: ColorSchemeName = systemScheme === "dark" ? "dark" : "light";
  const theme = useMemo<Theme>(
    () => ({
      scheme,
      color: scheme === "dark" ? darkColors : lightColors,
      space,
      radius,
      type: typeScale,
      touch: touchTarget,
    }),
    [scheme],
  );
  return <ThemeContext.Provider value={theme}>{props.children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) {
    throw new Error("ThemeProvider is missing.");
  }
  return theme;
}
