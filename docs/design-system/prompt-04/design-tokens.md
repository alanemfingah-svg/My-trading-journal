# Design tokens

Source of truth: `src/design-system/tokens.ts`. The JSON copy is `exports/design-tokens.json`.

## Spacing

| Token | Value |
| --- | --- |
| xxs | 4 |
| xs | 8 |
| sm | 12 |
| md | 16 |
| lg | 20 |
| xl | 24 |
| xxl | 32 |

Screen padding is `md` (16). Card padding is `md` on a surface and `lg` on an elevated card. Vertical gaps inside a screen are `md`.

## Radius

Small 8, medium 12, large 16. Buttons and inputs use the medium radius. Elevated cards use the large radius.

## Touch and type

The minimum pressable height is 48. Tab content height is at least 48 and grows with the Android font scale.

Type uses the platform font. Sizes are display 32, title 28, section 18, body 16, supporting 14, metadata 13, financial 22, and label 12. Financial text is larger than body text so a future figure stays readable. Metadata is not used for a result.

## Color roles

Each theme defines background, surface, elevated, text, muted text, border, primary, on-primary, positive, negative, neutral, warning, info, focus, disabled, destructive, selection, and scrim.

Prompt 05 shifted the palette toward warm ivory, sand, muted blue, and a warm dark surface. Light text `#2A241C` on `#F7F1E8` measures about 13.7:1. Muted text `#5E5346` on the same background measures about 6.7:1. Primary button `#FFFBF6` on `#2F4F73` measures about 8.2:1. The light disabled color `#5C5148` is above 4.5:1 on the cream surface. Dark pairs are higher. Accent `#7A4636` on the light background measures about 6.8:1. The unit test locks body, muted, button, and placeholder contrast at 4.5:1 or more.

Positive `#0E6B45` and negative `#9C2F2F` are for a future result only. A decision-quality label must not use them.
