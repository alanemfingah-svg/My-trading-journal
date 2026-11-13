# Theme specification

## Selection

`app.config.ts` sets `userInterfaceStyle` to `automatic`. `ThemeProvider` reads `useColorScheme()`.

- System dark selects the dark tokens.
- System light selects the light tokens.
- A null scheme selects light. That fallback is documented because some web and test hosts do not report a scheme.

No preference is written to `app_settings` or to any new table. Settings explains that appearance follows the device and that a saved choice is not stored in this version.

## Component rule

Screens and components take colors, space, radius, and type from `useTheme()`. A screen file should not introduce a new hex color. The status banner, tab bar, and sheets use the same tokens.

## Status bar

`StatusBar` from `expo-status-bar` is mounted with `style="auto"` inside the theme provider so system icons follow the active scheme.

## Reduced motion

The action sheet uses `animationType="none"`. No screen depends on an animation to be understood.

## Later preference

A future owner setting for light, dark, or system can replace the scheme argument inside `ThemeProvider` without restyling components. That setting is not built here, and it must not add a business table just to store a theme.
