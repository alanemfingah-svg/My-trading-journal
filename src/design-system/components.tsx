import { useEffect, type ReactNode } from "react";
import {
  BackHandler,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  type PressableProps,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets, type Edges } from "react-native-safe-area-context";

import { Monogram } from "./icons";
import { useTheme } from "./theme";
import { BodyText, HeadingText, MetadataText, ScreenSubtitle, ScreenTitle, SupportingText } from "./text";

export function AppRoot(props: { children: ReactNode }) {
  const theme = useTheme();
  return <View style={{ flex: 1, backgroundColor: theme.color.background }}>{props.children}</View>;
}

export function SafeScreen(props: { children: ReactNode; edges?: Edges }) {
  const theme = useTheme();
  return (
    <SafeAreaView
      edges={props.edges ?? ["top", "left", "right"]}
      style={{ flex: 1, backgroundColor: theme.color.background }}
    >
      {props.children}
    </SafeAreaView>
  );
}

export function ScreenContainer(props: { children: ReactNode; edges?: Edges }) {
  const theme = useTheme();
  return (
    <SafeScreen edges={props.edges}>
      <ScrollView
        contentContainerStyle={{
          padding: theme.space.md,
          gap: theme.space.md,
          paddingBottom: theme.space.xxl,
        }}
        keyboardShouldPersistTaps="handled"
      >
        {props.children}
      </ScrollView>
    </SafeScreen>
  );
}

export function ScreenHeader(props: { title: string; subtitle?: string; action?: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={{ gap: theme.space.xs }}>
      <ScreenTitle>{props.title}</ScreenTitle>
      {props.subtitle ? <ScreenSubtitle>{props.subtitle}</ScreenSubtitle> : null}
      {props.action ? <View style={{ alignSelf: "flex-start" }}>{props.action}</View> : null}
    </View>
  );
}

export function Surface(props: { children: ReactNode }) {
  const theme = useTheme();
  return (
    <View
      style={{
        backgroundColor: theme.color.surface,
        borderColor: theme.color.border,
        borderRadius: theme.radius.md,
        borderWidth: 1,
        padding: theme.space.md,
        gap: theme.space.sm,
      }}
    >
      {props.children}
    </View>
  );
}

export function ElevatedCard(props: { children: ReactNode }) {
  const theme = useTheme();
  return (
    <View
      style={{
        backgroundColor: theme.color.elevated,
        borderColor: theme.color.border,
        borderRadius: theme.radius.lg,
        borderWidth: 1,
        padding: theme.space.lg,
        gap: theme.space.sm,
      }}
    >
      {props.children}
    </View>
  );
}

export function SectionCard(props: { title: string; children: ReactNode }) {
  return (
    <Surface>
      <HeadingText>{props.title}</HeadingText>
      {props.children}
    </Surface>
  );
}

export function InteractiveCard(props: { title: string; detail: string; onPress: () => void; accessibilityLabel: string }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel}
      onPress={props.onPress}
      style={({ pressed }) => ({
        backgroundColor: pressed ? theme.color.selection : theme.color.surface,
        borderColor: theme.color.border,
        borderRadius: theme.radius.md,
        borderWidth: 1,
        minHeight: theme.touch,
        padding: theme.space.md,
        gap: theme.space.xxs,
      })}
    >
      <BodyText>{props.title}</BodyText>
      <SupportingText>{props.detail}</SupportingText>
    </Pressable>
  );
}

export function Divider() {
  const theme = useTheme();
  return <View style={{ height: 1, backgroundColor: theme.color.border }} />;
}

export function SectionHeader(props: { title: string; detail?: string }) {
  return (
    <View style={{ gap: 4 }}>
      <HeadingText>{props.title}</HeadingText>
      {props.detail ? <SupportingText>{props.detail}</SupportingText> : null}
    </View>
  );
}

export function ListRow(props: { title: string; detail?: string; onPress?: () => void; accessibilityLabel?: string }) {
  const theme = useTheme();
  const content = (
    <View style={{ flexDirection: "row", alignItems: "center", gap: theme.space.sm, minHeight: theme.touch }}>
      <Monogram letter={props.title} />
      <View style={{ flex: 1, gap: 2 }}>
        <BodyText>{props.title}</BodyText>
        {props.detail ? <SupportingText>{props.detail}</SupportingText> : null}
      </View>
    </View>
  );
  if (!props.onPress) {
    return <View accessibilityRole="text">{content}</View>;
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? props.title}
      onPress={props.onPress}
      style={({ pressed }) => ({ backgroundColor: pressed ? theme.color.selection : "transparent", borderRadius: theme.radius.sm })}
    >
      {content}
    </Pressable>
  );
}

export function EmptyState(props: { title: string; message: string }) {
  return (
    <View style={{ gap: 8 }}>
      <HeadingText>{props.title}</HeadingText>
      <BodyText>{props.message}</BodyText>
    </View>
  );
}

export function PlaceholderPanel(props: { title: string; message: string }) {
  return (
    <Surface>
      <HeadingText>{props.title}</HeadingText>
      <BodyText>{props.message}</BodyText>
    </Surface>
  );
}

export function InformationNotice(props: { children: ReactNode }) {
  const theme = useTheme();
  return (
    <View
      accessibilityRole="text"
      style={{
        backgroundColor: theme.color.selection,
        borderRadius: theme.radius.sm,
        padding: theme.space.sm,
      }}
    >
      <SupportingText>{props.children}</SupportingText>
    </View>
  );
}

export function InlineNotice(props: { children: ReactNode; tone?: "info" | "warning" }) {
  const theme = useTheme();
  const color = props.tone === "warning" ? theme.color.warning : theme.color.info;
  return (
    <View style={{ borderLeftColor: color, borderLeftWidth: 3, paddingLeft: theme.space.sm }}>
      <BodyText>{props.children}</BodyText>
    </View>
  );
}

export function StatusIndicator(props: { label: string; tone?: "neutral" | "positive" | "negative" | "warning" }) {
  const theme = useTheme();
  const color =
    props.tone === "positive"
      ? theme.color.positive
      : props.tone === "negative"
        ? theme.color.negative
        : props.tone === "warning"
          ? theme.color.warning
          : theme.color.neutral;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: theme.space.xs, minHeight: theme.touch }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} accessibilityElementsHidden />
      <BodyText>{props.label}</BodyText>
    </View>
  );
}

export function LoadingState(props: { label: string }) {
  return <InformationNotice>{props.label}</InformationNotice>;
}

export function ErrorState(props: { title: string; message: string }) {
  return (
    <View accessibilityRole="alert" style={{ gap: 8 }}>
      <HeadingText>{props.title}</HeadingText>
      <BodyText tone="negative">{props.message}</BodyText>
    </View>
  );
}

export function DisabledActionState(props: { label: string; reason: string }) {
  return (
    <View accessibilityState={{ disabled: true }} style={{ gap: 4 }}>
      <BodyText tone="muted">{props.label}</BodyText>
      <SupportingText>{props.reason}</SupportingText>
    </View>
  );
}

function buttonStyle(background: string, border: string, minHeight: number) {
  return {
    alignItems: "center" as const,
    backgroundColor: background,
    borderColor: border,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: "center" as const,
    minHeight,
    paddingHorizontal: 16,
  };
}

export function PrimaryButton(props: { label: string; onPress: () => void; accessibilityLabel?: string }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? props.label}
      onPress={props.onPress}
      style={({ pressed }) => buttonStyle(pressed ? theme.color.focus : theme.color.primary, theme.color.primary, theme.touch)}
    >
      <Text style={{ color: theme.color.onPrimary, fontSize: theme.type.body.fontSize, lineHeight: theme.type.body.lineHeight, fontWeight: "600" }}>
        {props.label}
      </Text>
    </Pressable>
  );
}

export function SecondaryButton(props: { label: string; onPress: () => void; accessibilityLabel?: string }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? props.label}
      onPress={props.onPress}
      style={({ pressed }) =>
        buttonStyle(pressed ? theme.color.selection : theme.color.surface, theme.color.border, theme.touch)
      }
    >
      <BodyText>{props.label}</BodyText>
    </Pressable>
  );
}

export function IconButton(props: { label: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.label}
      onPress={props.onPress}
      style={({ pressed }) => ({
        alignItems: "center",
        backgroundColor: pressed ? theme.color.selection : theme.color.surface,
        borderColor: theme.color.border,
        borderRadius: theme.radius.sm,
        borderWidth: 1,
        justifyContent: "center",
        minHeight: theme.touch,
        minWidth: theme.touch,
        paddingHorizontal: theme.space.sm,
      })}
    >
      <MetadataText>{props.label}</MetadataText>
    </Pressable>
  );
}

export function PressableRow(props: PressableProps & { label: string; detail?: string }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? props.label}
      onPress={props.onPress}
      style={({ pressed }) => ({
        backgroundColor: pressed ? theme.color.selection : theme.color.surface,
        borderColor: theme.color.border,
        borderRadius: theme.radius.sm,
        borderWidth: 1,
        minHeight: theme.touch,
        paddingHorizontal: theme.space.md,
        paddingVertical: theme.space.xs,
      })}
    >
      <BodyText>{props.label}</BodyText>
      {props.detail ? <SupportingText>{props.detail}</SupportingText> : null}
    </Pressable>
  );
}

export function SearchField(props: {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  accessibilityLabel: string;
}) {
  const theme = useTheme();
  return (
    <TextInput
      accessibilityLabel={props.accessibilityLabel}
      autoCapitalize="none"
      autoCorrect={false}
      onChangeText={props.onChangeText}
      placeholder={props.placeholder}
      placeholderTextColor={theme.color.disabled}
      value={props.value}
      style={{
        backgroundColor: theme.color.surface,
        borderColor: theme.color.border,
        borderRadius: theme.radius.sm,
        borderWidth: 1,
        color: theme.color.text,
        fontSize: theme.type.body.fontSize,
        minHeight: theme.touch,
        paddingHorizontal: theme.space.md,
      }}
    />
  );
}

export function SegmentedSelector<T extends string>(props: {
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
}) {
  const theme = useTheme();
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={props.accessibilityLabel}
      style={{ flexDirection: "row", gap: theme.space.xs }}
    >
      {props.options.map((option) => {
        const selected = option.id === props.value;
        return (
          <Pressable
            key={option.id}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={option.label}
            onPress={() => props.onChange(option.id)}
            style={{
              alignItems: "center",
              backgroundColor: selected ? theme.color.primary : theme.color.surface,
              borderColor: selected ? theme.color.primary : theme.color.border,
              borderRadius: theme.radius.sm,
              borderWidth: 1,
              flex: 1,
              justifyContent: "center",
              minHeight: theme.touch,
              paddingHorizontal: theme.space.xs,
            }}
          >
            <Text
              style={{
                color: selected ? theme.color.onPrimary : theme.color.text,
                fontSize: theme.type.metadata.fontSize,
                lineHeight: theme.type.metadata.lineHeight,
                fontWeight: theme.type.metadata.fontWeight,
              }}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function MenuSection(props: { title: string; detail?: string; children: ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <SectionHeader title={props.title} detail={props.detail} />
      {props.children}
    </View>
  );
}

export function NavigationItem(props: { title: string; detail?: string; onPress: () => void }) {
  return <ListRow title={props.title} detail={props.detail} onPress={props.onPress} />;
}

export function QuickActionPanel(props: {
  actions: readonly { id: string; label: string; detail: string }[];
  onPress: (id: string) => void;
}) {
  const theme = useTheme();
  return (
    <View style={{ gap: theme.space.xs }}>
      {props.actions.map((action) => (
        <PressableRow key={action.id} label={action.label} detail={action.detail} onPress={() => props.onPress(action.id)} />
      ))}
    </View>
  );
}

export function ActionSheet(props: { visible: boolean; title: string; onDismiss: () => void; children: ReactNode }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const { visible, onDismiss } = props;
  useEffect(() => {
    if (!visible) return undefined;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      onDismiss();
      return true;
    });
    return () => subscription.remove();
  }, [visible, onDismiss]);
  return (
    <Modal animationType="none" onRequestClose={onDismiss} transparent visible={visible}>
      <View style={{ flex: 1, justifyContent: "flex-end" }}>
        <Pressable
          accessibilityLabel="Dismiss actions"
          accessibilityRole="button"
          onPress={onDismiss}
          style={{ backgroundColor: theme.color.scrim, bottom: 0, left: 0, position: "absolute", right: 0, top: 0 }}
        />
        <View
          style={{
            backgroundColor: theme.color.surface,
            borderTopLeftRadius: theme.radius.lg,
            borderTopRightRadius: theme.radius.lg,
            gap: theme.space.sm,
            padding: theme.space.lg,
            paddingBottom: theme.space.lg + insets.bottom,
          }}
        >
          <HeadingText>{props.title}</HeadingText>
          <ScrollView style={{ maxHeight: Math.max(240, window.height * 0.62) }} keyboardShouldPersistTaps="handled">
            {props.children}
          </ScrollView>
          <SecondaryButton label="Close" onPress={onDismiss} />
        </View>
      </View>
    </Modal>
  );
}
