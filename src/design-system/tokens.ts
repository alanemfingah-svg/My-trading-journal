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
};

export const lightColors: ThemeColors = {
  background: "#F3F6F8",
  surface: "#FFFFFF",
  elevated: "#FFFFFF",
  text: "#142033",
  textMuted: "#3E5168",
  border: "#D5DEE8",
  primary: "#1D4E89",
  onPrimary: "#FFFFFF",
  positive: "#0E6B45",
  negative: "#9C2F2F",
  neutral: "#3E5168",
  warning: "#8A5A00",
  info: "#1D4E89",
  focus: "#1D4E89",
  disabled: "#62707E",
  destructive: "#9C2F2F",
  selection: "#E4EEF8",
  scrim: "rgba(8, 12, 18, 0.45)",
};

export const darkColors: ThemeColors = {
  background: "#0E141B",
  surface: "#171E28",
  elevated: "#1E2733",
  text: "#E7EEF6",
  textMuted: "#B7C5D6",
  border: "#2C3A4C",
  primary: "#9DC0F0",
  onPrimary: "#0E141B",
  positive: "#8FD4B0",
  negative: "#F0B0B0",
  neutral: "#B7C5D6",
  warning: "#E6C07B",
  info: "#9DC0F0",
  focus: "#9DC0F0",
  disabled: "#7E8C9C",
  destructive: "#F0B0B0",
  selection: "#243246",
  scrim: "rgba(8, 12, 18, 0.62)",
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
