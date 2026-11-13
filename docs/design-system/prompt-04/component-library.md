# Component library

Components live in `src/design-system/`. The machine-readable list is `exports/component-inventory.json`. Every exported component is named there.

## Contract

Each component takes typed props, reads theme tokens, and supports light and dark. Pressable components use a button or tab role, a text label, and a minimum height of 48. Disabled creation is a `DisabledActionState` with a reason. It does not pretend that a record was saved.

Loading is text, used while the foundation reports that SQLCipher is still being checked. Errors use `ErrorState` with an alert role. Empty screens use `EmptyState` plus a screen-specific explanation.

## Shell

`AppRoot`, `SafeScreen`, and `ScreenContainer` form the page. `ScreenHeader` carries the title. The bottom navigation bar is the Expo tab navigator in `app/(tabs)/_layout.tsx`, with `Glyph` icons. It is not a second custom bar.

`MenuSection`, `NavigationItem`, and `SearchField` build the directory. `QuickActionPanel` lists the six verified actions. `ActionSheet` repeats that list and closes on the scrim, the Close button, or the Android back key. The scrim and the sheet are siblings so the actions are not collapsed into one assistive control. The sheet padding includes the bottom inset.

## Surfaces and text

`Surface`, `ElevatedCard`, `SectionCard`, `InteractiveCard`, `Divider`, `ListRow`, `PlaceholderPanel`, `InformationNotice`, and `InlineNotice` are the content blocks.

`DisplayText`, `HeadingText`, `BodyText`, `SupportingText`, `MetadataText`, `FinancialValueText`, `ScreenTitle`, and `ScreenSubtitle` are the type styles. `FinancialValueText` is used on the dashboard only for the words “No figure”.

## Actions

`PrimaryButton`, `SecondaryButton`, `IconButton`, `PressableRow`, and `SegmentedSelector` cover actions. The journal status control is a segmented selector with All, Open, and Closed. Open and Closed match the source trade status. All is the native way to show both, and it does not query a database.

## Icons

No icon package was added. The four tabs use small geometric `Glyph` marks. Rows use a `Monogram` initial that is hidden from assistive technology because the row already has a name.

## Usage restriction

These components must not be given fabricated balances, rankings, headlines, or chart series. A placeholder explains the future content in words.
