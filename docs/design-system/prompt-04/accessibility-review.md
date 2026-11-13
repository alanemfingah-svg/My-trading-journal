# Accessibility review

Reviewed in code on 2026-11-13. A physical Android device and an emulator were not available, so screen-reader behavior was not run on TalkBack.

## What the interface provides

- Pressable targets use a minimum height of 48. The tab bar height is the bottom inset plus at least 48, and that content height grows with `PixelRatio.getFontScale()`.
- Tabs, buttons, the action sheet scrim, and rows have text labels and button or tab roles. The selected journal segment exposes `accessibilityState.selected`.
- Status is a sentence, not a color alone. The status mark is extra.
- Text uses the default font scaling. Numeric sizes are not locked with `allowFontScaling={false}`.
- Body, muted, button, and placeholder colors meet a 4.5:1 contrast ratio in both themes. The check is `src/navigation/destinations.test.ts`.
- The action sheet closes on hardware back. Its scrim is a separate control from the actions. Sheet padding includes the bottom safe-area inset.
- Tab screens keep the top safe area and leave the bottom inset to the tab bar. Stack screens include the bottom inset.
- The status bar uses `style="auto"`.
- The sheet does not animate. Understanding a screen does not depend on motion.
- Decorative monograms are hidden from assistive technology.

## Limits

TalkBack order, keyboard focus on a physical device, and large-font layout on an Android phone were not executed. The web preview, where captured, is not a TalkBack session. Those checks remain for a device pass.
