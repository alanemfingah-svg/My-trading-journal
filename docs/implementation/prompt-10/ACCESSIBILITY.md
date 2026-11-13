# Accessibility

Each chart container has an accessibility label built from the title and every point's label and exact value. The SVG is hidden from the accessibility tree so the summary is the alternative.

The tooltip under the chart repeats the selected label, the original decimal string, the unit, and the currency. Touch targets are the drawn shapes plus the text, not a pixel-perfect crosshair.

Labels sit in the summary, so two series are not distinguished by color alone. Theme text, border, and semantic fills follow light and dark tokens.

TalkBack on a phone was not run. Hardware back and rotation were not run. Those checks stay with the device pass.

The journal list and the chart scroll together in the existing screen scroller. The chart does not install a pan gesture.
