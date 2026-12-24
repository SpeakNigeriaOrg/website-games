# Style: indigo shade, amber light

Every surface is a flat local colour, an indigo shade creeping in from the side away from the sun, and an amber edge on the side facing it. The same two light colours touch everything, which is why a gele, a minibus and a sofa look like one world.

## Palette
| Role | Hex |
|---|---|
| Shade (never black, never grey) | `#2a1650`, distant or on walls `#5b3a7e` |
| Rim light / sun on walls | `#ffd489` / `#ffb861` |
| Haze (all distance fades to this) | `#ffcf9a` |
| Sky, top to horizon | `#5f86b4` `#8fa6c4` `#e3b7ae` `#ffc48a` `#fff0bd` |
| Coral (grandmother, ribbons) | `#e4543f` |
| Adire indigo | `#27407f` with `#e0eaf6` |
| School teal | `#1c8a84` |
| Bus and market yellow | `#f7b21f` `#f4b63c` |
| Sign teal / sign cream | `#1f6d8a` `#fff3d6` |
| Skin bases: father, grandmother, child, trader | `#6a3a28` `#87492d` `#9a5a36` `#b06f42` |

Each skin has nine named tones in `faces.js` (`SKIN`). Skin shade is a deep red-brown, blush sits under the cheeks, palms are lighter. Add a new person by adding a new skin; do not tint an old one.

## Shape and line
- No outlines. Edges come from light against dark. Thin lines are only for things that are thin: wire, railings, folds, lashes.
- Rounded, slightly swollen shapes. Straight edges only on built things.
- Street and room use true one-point perspective in metres (`P3` in `world.js`). Place things by X, Y, Z; never by eye.

## Light
- One low sun, upper left (`LIGHT` in `paint.js`). Shadows fall down and to the right and are indigo.
- `form()` lights one shape; `lit()` lights a whole figure as one solid. Use both on people.
- Everything that stands on something has a small dark contact shadow and a long soft one.
- Distance: mix toward haze with `hz(colour, Z)`. Far things lose contrast before they lose detail.

## Texture
Paper grain over everything at about 0.2. Dry-brush marks on large plain walls. Cloth patterns are real tiles (`TEX`), always with folds drawn on top.

## People
- Child: 3.5 heads tall, eyes just below the middle of the face, big iris, small nose. Adults 5 to 6 heads, smaller eyes.
- Heads are turned with `yaw` and `pitch`, not redrawn. Keep yaw within 0.4 and pitch within 0.2.
- Raise the inner brow for warmth. Low inner brows read as cross.
- Bodies are joints (`sh`, `el`, `wr`, `kn`, `an`). Shift the hips and tilt the head; never stand anyone to attention.
- Hands: `open`, `grip`, `hold`, `relaxed`. A hand should be holding or doing something.
- Hair and headwear are drawn as built: rows start at the hairline and run to where they are gathered; a gele is pleats from a knot.
- Background people use the same heads, smaller (`mini`).

## Motion
CSS transforms and opacity on a few small sheets over one still painting. Slow and slight. Respect reduced motion.

## Never
Black or grey shadow. Outlines. Dot-eyed crowd figures. Bare walls with no stain, dado or shadow. Village or "tribal" props. Real brands. Lettering in a font: use `letter()`. Sign words other than ILÉ, ỌJÀ, AṢỌ, OÚNJẸ, Ẹ KÁÀBỌ̀.
