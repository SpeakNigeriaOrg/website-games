# Style rules: "late light on our street"

One picture language for the whole app. Everything is drawn in code on Canvas 2D (`core.js` is the kit,
`cast.js` the people, `world.js` the street parts). No image files, no web fonts.

## The one idea

Every solid thing is a **form**: a flat or gently graded fill, then a soft violet core shadow on the side
away from the light (multiply), then a thin warm rim on the side facing it (screen). `form(g, path, fill)`
does all three. Light direction is global (`Lgt`): upper left, slightly in front. If a shape is not a form,
it is a detail sitting inside one.

## Palette

| Role | Hex |
| --- | --- |
| Shade (multiply, never grey or black) | `#7667b0`, deep contact shade `#3a2f63` |
| Sun rim and glow (screen) | `#ffbf78`, hot `#ffe0a0` |
| Sky, top to horizon | `#2f66a3` → `#6fa3c4` → `#f6c9a0` → `#ffd9a0` |
| Walls | cream `#f7dfae`/`#e9c088`, salmon `#f2b08c`/`#dd8d72`, mint `#b5d6c4`/`#8fbcae`, trim `#fff0cf` |
| Ground | pavement `#e9c8a4`/`#d0a78c`, road `#a59098`/`#8e7c8e`, kerb `#f3e8d2` and `#514a68` |
| Accents (use two or three per picture) | bus yellow `#f6b21c`, gold `#f6c14b`, teal `#1e6f8f`/`#3f8f8c`, magenta `#c2305a`, orange `#f0902c`, leaf `#3f7a48`/`#8dbb52` |
| Skin (light side → base) | child `#bb7d4f`→`#96603c`, grandmother `#b37642`→`#8a5634`, father `#855433`→`#633b24`, market woman `#d08f56`→`#ad6d3e` |
| Hair | `#261a19`, highlight `#5a4038` |
| Cloth | adire `#5a78d0`/`#2a3378`, gele gold `#d9871f`/`#f6c14b`, gingham `#168086` on `#e9f4f1`, kaftan `#efe2c8` with `#b5532f` trim |

Darks are violet or wine, never pure black (`#2d2a36` is the darkest). Whites are cream (`#fff6dc`).

## Shape language

- Soft and slightly fat: rounded corners, tapered "rubber" limbs (`tube()`), no straight ruler edges on
  living things. Buildings are rectangles, but softened by stains, sills, awnings and plants.
- No outlines. Edges come from value and colour change; the only lines are thin details (lashes, brows,
  window bars, wires, fold creases) and they are dark violet or dark skin tone, not black.
- Big simple masses first, then one layer of small story detail (bolts of cloth, bottles, pegs on a line).

## Light and shadow

1. Pick the time of day and say where the sun is. Here: low sun behind the viewer's left shoulder.
2. Local shading: `form()` on every object. Bigger objects get bigger, softer shade (`sd`, `sb`).
3. One large shadow shape for the scene (the street is in building shade, with one shaft of sun where the
   figures stand; indoors, the room is in shade with the window's shape thrown across sofa and floor).
   Multiply `#6457b5` at about 0.6, edge blurred a few pixels.
4. Lit planes get a warm overlay (`#ffa53c` overlay 0.2 to 0.45). Lamps and shop interiors glow back through
   the shade with a screen radial.
5. Cast shadows: sheared silhouette for the hero figures, soft ellipses for everything else, always with a
   darker contact shadow right under the feet or wheels.
6. Hero figures are painted as sprites and then keyed: cool multiply on the far side, and a rim made from
   the silhouette minus itself nudged away from the sun.
7. Finish: warm-to-violet soft-light grade corner to corner, a low sun bloom, vignette, then mottling and a
   whisper of grain (`finish()`); keep grain at 0.1 or it looks dirty.

## Texture

- Walls: vertical rain streaks, a few soft plaster patches, red-earth splash at the base (`stains()`).
- Cloth: patterns are procedural tiles (`adire()`, `ankara()`, `gingham()`), always tone-on-tone with one
  accent, always under fold shading so the form wins over the pattern.
- Hair: dark mass, then small lighter arcs for curl, dashed highlight lines along cornrows and braids.

## Character construction

- Heights: child about 2.9 heads (195 units), adults about 4.3 heads (290 to 340). Heads are nearly the same
  size across the cast; that is the style.
- Head: one rounded shape, wider at the cheeks (`HEAD`). Ears at eye level.
- Face: eyes are tall ovals set wide, warm white, big brown iris with a lighter lower crescent, two
  highlights (big one toward the light). Upper lid is a dark curved stroke; expressions come from lid
  height, lower-lid squint, brow height and tilt, and one of six mouth shapes (`EX`). Blush on both cheeks.
  Nose is a soft highlight, an under-shadow and two nostril dots, never a line.
- Hands: palm plus a fused finger block with three division lines and a separate thumb when relaxed;
  four separate tapered fingers when open or waving. Always shaded as one form.
- Hair and headwear are designed, not generic: cornrows into two puffs with bobbles, low cut with a sharp
  line and beard, braids with beads under an ankara head tie, a pleated gold gele.
- Clothes are what people wear now: school gingham, adire iro and buba, a cream kaftan, ankara blouse and
  wrapper. Folds radiate from where cloth is held (waistband, shoulder, knot).
- Pose with a tilt: heads lean toward whoever they care about; eyes look at someone.

## Lettering

Sign words only (ILÉ, ỌJÀ, AṢỌ, OÚNJẸ, Ẹ KÁÀBỌ̀), set in the system sans (`SIGN_FONT`), bold, with a flat
offset second colour like sign-writer's paint, on a painted board with a thin contrasting border. Check the
dot-below and tone marks render on the target phone before shipping a new sign.

## Never

- No black outlines, no grey shadows, no pure white, no pure black.
- No flat unshaded shape larger than a coin. No pattern without fold shading over it.
- No huts, masks or "tribal" borders; no brands or logos; no text other than the five sign words.
- No symmetrical, straight-on, arms-down pose in a finished scene (the cast sheet front view is the only one).
- No `shadowBlur` behind an axis-aligned rectangle-in-rectangle path (Skia takes a path 1000x slower; see
  the note in `inv()`), and no per-frame canvas redraw: paint once, animate small sprites with CSS.
