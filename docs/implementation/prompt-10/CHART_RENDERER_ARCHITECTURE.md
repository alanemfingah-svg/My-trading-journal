# Renderer architecture

`react-native-svg` 15.16.0 is the Expo SDK 58 recommended version. It was installed with `npx expo install react-native-svg`. The package license is MIT. Victory Native and TanStack Charts were not added.

`layout.ts` computes bar boxes, line points, donut arcs, tooltip text, and the screen-reader summary. Tests cover those functions without a device.

`ChartFigure` draws bars, a line, or a donut. More than 16 points stay in the text summary; the graphic shows 16. Empty, unavailable, and invalid states draw no series. A null or zero bar is not given a sliver. Fills use the theme's positive, negative, info, warning, accent, and neutral colors, so light and dark both come from the design tokens. The summary text repeats every label, so color is not the only distinction.

There is no animation. A touch is an `onPress` on the shape, which does not take over the screen scroll.

The two source donuts that sum a signed net are rendered as bars. The source type is kept on the spec.
