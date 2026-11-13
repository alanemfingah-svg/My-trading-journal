# Implementation decisions

- The four foundation tabs stay. Menu is the full directory, grouped into Primary, Secondary, Quick actions, and Utility.
- Settings and Streaks moved from the old quick-action list into `utility`. The six Notion buttons remain the only quick actions. The navigation test was updated to match that distinction.
- Route ids stay stable. Friendly labels are display-only. Backtesing and LeaderBoard remain source labels.
- Appearance follows the system. `userInterfaceStyle` changed from `light` to `automatic`. Nothing is written to the database for theme.
- Type uses the system font. No font file was downloaded.
- Icons are drawn views. `@expo/vector-icons` was not added.
- No chart library was added. Chart families are named panels.
- `react-dom`, `react-native-web`, and `@expo/metro-runtime` were installed with `npx expo install` so the same components can be previewed in a browser. Expo SDK 58 documents those packages for web. They are not a visual component library, and the Android UI does not import a web-only widget set. There was no emulator and no `adb`.
- The SQLCipher open path in `src/database/expo-journal.ts` is unchanged. The root layout still calls `openProductionJournal` and passes the resulting message to `DatabaseStatusProvider`.
- Migrations, decimal utilities, attachments, backup encryption, source-audit exports, and Prompt 03 review documents were not edited.
- Bookshelf shows four verified titles as static copy. They are not inserted into the database. Personal reading progress is not shown.
- Escape keeps the previously verified URL and opens it only from a button.
- Journal search and the Open / Closed selector are local component state. They do not query trades.
- An independent review found five material issues: tab bar height versus the system inset, the action sheet grouping and inset, placeholder contrast, a missing status bar, and a duplicate empty-state component. Those were corrected before the visual pass.
