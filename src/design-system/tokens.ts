export const space = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
} as const;

export const touchTarget = 48;

export const typeScale = {
  display: { fontSize: 32, lineHeight: 38, fontWeight: "600" as const },
  title: { fontSize: 28, lineHeight: 34, fontWeight: "600" as const },
  section: { fontSize: 18, lineHeight: 24, fontWeight: "600" as const },
  body: { fontSize: 16, lineHeight: 24, fontWeight: "400" as const },
  supporting: { fontSize: 14, lineHeight: 20, fontWeight: "400" as const },
  metadata: { fontSize: 13, lineHeight: 18, fontWeight: "500" as const },
  financial: { fontSize: 22, lineHeight: 28, fontWeight: "600" as const },
  label: { fontSize: 12, lineHeight: 16, fontWeight: "600" as const },
} as const;

export type ThemeColors = {
  background: string;
  surface: string;
  elevated: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  onPrimary: string;
  positive: string;
  negative: string;
  neutral: string;
  warning: string;
  info: string;
  focus: string;
  disabled: string;
  destructive: string;
  selection: string;
  scrim: string;
  accent: string;
};

export const lightColors: ThemeColors = {
  background: "#F7F1E8",
  surface: "#FFFBF6",
  elevated: "#FFF8F1",
  text: "#2A241C",
  textMuted: "#5E5346",
  border: "#E6D9C8",
  primary: "#2F4F73",
  onPrimary: "#FFFBF6",
  positive: "#1F6B45",
  negative: "#8E3434",
  neutral: "#5E5346",
  warning: "#8A5A12",
  info: "#2F4F73",
  focus: "#2F4F73",
  disabled: "#5C5148",
  destructive: "#8E3434",
  selection: "#F3E4D2",
  scrim: "rgba(28, 22, 16, 0.45)",
  accent: "#7A4636",
};

export const darkColors: ThemeColors = {
  background: "#1A1612",
  surface: "#262019",
  elevated: "#312920",
  text: "#F7F1E8",
  textMuted: "#D9CBB8",
  border: "#4A3F34",
  primary: "#C5D7EA",
  onPrimary: "#1A1612",
  positive: "#8FBF9F",
  negative: "#E7B1B1",
  neutral: "#D9CBB8",
  warning: "#E6C48A",
  info: "#C5D7EA",
  focus: "#C5D7EA",
  disabled: "#C7B8A6",
  destructive: "#E7B1B1",
  selection: "#3A3128",
  scrim: "rgba(12, 9, 7, 0.62)",
  accent: "#E0B09A",
};

export function relativeLuminance(hex: string): number {
  const value = hex.replace("#", "");
  const channels = [0, 2, 4].map((index) => {
    const channel = Number.parseInt(value.slice(index, index + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

export function contrastRatio(foreground: string, background: string): number {
  const lighter = Math.max(relativeLuminance(foreground), relativeLuminance(background));
  const darker = Math.min(relativeLuminance(foreground), relativeLuminance(background));
  return (lighter + 0.05) / (darker + 0.05);
}
