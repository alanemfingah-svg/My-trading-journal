import { Text, type TextProps } from "react-native";

import { useTheme } from "./theme";
import { typeScale } from "./tokens";

type Tone = "default" | "muted" | "positive" | "negative" | "warning" | "unset";

function toneColor(tone: Tone, theme: ReturnType<typeof useTheme>): string {
  if (tone === "muted") return theme.color.textMuted;
  if (tone === "positive") return theme.color.positive;
  if (tone === "negative") return theme.color.negative;
  if (tone === "warning") return theme.color.warning;
  if (tone === "unset") return theme.color.textMuted;
  return theme.color.text;
}

function ScaledText(props: {
  scale: keyof typeof typeScale;
  children: TextProps["children"];
  tone?: Tone;
  accessibilityRole?: TextProps["accessibilityRole"];
  accessibilityLabel?: string;
}) {
  const theme = useTheme();
  const scale = theme.type[props.scale];
  return (
    <Text
      accessibilityRole={props.accessibilityRole}
      accessibilityLabel={props.accessibilityLabel}
      style={{
        color: toneColor(props.tone ?? "default", theme),
        fontSize: scale.fontSize,
        lineHeight: scale.lineHeight,
        fontWeight: scale.fontWeight,
      }}
    >
      {props.children}
    </Text>
  );
}

export function DisplayText(props: { children: TextProps["children"] }) {
  return <ScaledText scale="display" accessibilityRole="header" {...props} />;
}

export function HeadingText(props: { children: TextProps["children"] }) {
  return <ScaledText scale="section" accessibilityRole="header" {...props} />;
}

export function BodyText(props: { children: TextProps["children"]; tone?: Tone }) {
  return (
    <ScaledText scale="body" tone={props.tone}>
      {props.children}
    </ScaledText>
  );
}

export function SupportingText(props: { children: TextProps["children"] }) {
  return <ScaledText scale="supporting" tone="muted" {...props} />;
}

export function MetadataText(props: { children: TextProps["children"] }) {
  return <ScaledText scale="metadata" tone="muted" {...props} />;
}

export function FinancialValueText(props: {
  children: TextProps["children"];
  tone?: "positive" | "negative" | "neutral" | "unset";
  accessibilityLabel: string;
}) {
  const tone = props.tone === "neutral" ? "default" : props.tone ?? "unset";
  return (
    <ScaledText scale="financial" tone={tone} accessibilityLabel={props.accessibilityLabel}>
      {props.children}
    </ScaledText>
  );
}

export function ScreenTitle(props: { children: TextProps["children"] }) {
  return <ScaledText scale="title" accessibilityRole="header" {...props} />;
}

export function ScreenSubtitle(props: { children: TextProps["children"] }) {
  return <SupportingText {...props} />;
}
