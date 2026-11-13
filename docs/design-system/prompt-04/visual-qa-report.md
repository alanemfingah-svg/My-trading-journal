# Visual QA report

Date: 2026-11-13.

## Method

`adb` is not installed and no Android emulator is available. A production APK was not built. Native Android rendering was not verified.

The screens below are a **web preview**. Expo web served the same React Native components at `http://127.0.0.1:8090` after `react-dom` and `react-native-web` were installed. Chrome, in a separate profile from the Notion session, captured a 390×844 phone viewport at device scale 2. Dark used `prefers-color-scheme: dark`. The small capture used 320×640. The large-text capture applied browser zoom 1.5, which is not Android font scaling.

## Captures

All files are in `screenshots/` and contain no personal trading data.

- `dashboard-light.png` and `dashboard-dark.png`
- `journal-empty.png`
- `chart-empty.png`
- `menu-groups.png`
- `quick-actions.png`
- `system.png`
- `tasks.png`
- `settings.png`
- `dashboard-small.png`
- `dashboard-large-text.png`

## What the preview showed

Light and dark dashboards use the same structure: a status line, the title, an Actions control, summary panels, and the quick-action list. The only figure treatment is the words “No figure”. Chart panels name Cumulative, Daily, Weekly, Monthly, and R/R and do not draw a series. The journal shows search, All / Open / Closed, and an empty explanation. The menu shows grouped destinations, including the source labels Backtesing and LeaderBoard. The sheet lists Accounts, Models, New Trade, New Task, New Goal, New Note, and Close. System states that the three missing collections are omitted. Tasks and Settings are short empty shells with a Back control. At 320px the title and tab labels remain whole.

## Corrections made after looking

The first capture clipped the tab labels. The tab bar is now tall enough for the icon and the label, and it still adds the bottom inset. Section titles inside placeholder panels were smaller than the body; they now use the heading style. The dashboard title and the Actions control no longer share one row, so a larger title is not squeezed into the button. The action sheet scrolls if the actions exceed the screen.

## Web-only limits

The preview banner says the database key could not be stored because `ExpoSecureStore` has no web implementation. That message comes from the existing open path. It is not an Android result, and the open path was not changed to hide it.

At browser zoom 1.5 the Dashboard tab label ellipsizes to “Dashb…”. The other three labels still fit. Android font scaling was not executed on a device. TalkBack was not run.

Browser history was used to return from System to the dashboard. That checks the URL stack in the preview. It is not the Android back gesture. The sheet’s hardware-back handler is covered in code and was not pressed on a phone.
