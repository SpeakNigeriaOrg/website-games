# b3d style: sunlit clay, late afternoon

Real-time 3D (three.js r188, WebGL). Everything is built in code: geometry, materials, cloth prints,
faces, signs. One light story everywhere: low golden sun, cool violet shade, warm haze.

## Palette (hex)

| Role | Colours |
| --- | --- |
| Sky | top `#6f9fd6`, middle `#f4d2ae`, horizon `#ffbf8a`, haze and fog `#f5c9a2` |
| Light | sun `#ffd6a6`, shade from above `#7f8df2`, bounce from the ground `#d79a72`, rim `#ffcf8f`, ground-contact tint `#7d6fa8` |
| Walls | cream `#f3e3c3`, terracotta `#df8f6a`, mint `#a8cdb6`, dust blue `#a7c2d6`, rose `#e7a9a0`, trim `#fbf3e4` |
| Ground | road `#75697a`, paving `#d2ab8f`, kerb `#f4ecdf` / `#39313f` |
| Accents | bus yellow `#f7b71d`, ink `#2a2230`, teal `#1f8c8a`, indigo `#28357f`, coral `#f0634c`, magenta `#c23a7c`, leaf `#4f9c4c` |
| Skin | child `#a96e48`, grandmother `#94603f`, father `#6e452e`, market woman `#9b603c`; palms 1.28x lighter; blush `rgba(226,74,62,.42)` |
| Hair | `#1d1412` with `#3b271d` lights, grey `#9c9794` |
| Interior | wall `#f4e2c4`, dado `#4e9d96`, sofa `#9a3f52`, curtain `#e9b63c`, rug field `#f6e6c8` |

Rule of thumb: big surfaces are pale and warm, people carry the saturated colour, one cool note
(indigo, teal) against the orange light in every picture. Never put a dark blue surface where the sun
patch must read: orange light on blue goes to mud (the first interior rug taught this).

## Shape language

- Soft, chunky, rounded. Boxes get rounded edges, cloth is a revolved profile with folds that grow
  toward the hem, heads are sculpted spheres (wide cheeks, soft jaw), hair puffs and tree crowns are
  lumpy balls. Nothing sharp except pleats (gele, umbrellas).
- Children about 2.8 heads tall, adults 3.7 to 4.6. Hands are a palm, four fingers and a thumb.
- No outlines anywhere. Edges are found by light: the rim light and the warm terminator do the drawing.

## Light and shadow

- One directional sun with a real shadow map (2048, soft PCF), one hemisphere light for shade, nothing
  else outdoors. Indoors add one small warm point light as floor bounce, no shadow.
- Custom toon ramp in `core.js`: soft terminator where red leads green leads blue, so every shadow edge
  glows warm. Rim light on the sun side, a gentle filmic shoulder, slight contrast and saturation lift,
  all inside the one material shader (no post-processing pass).
- Fake ambient occlusion three ways: soft violet blobs under everything that touches the ground,
  a height-based darkening at the foot of walls, and the shadow map itself.
- Depth by fog toward the haze colour; far buildings are just paler boxes.
- Grade with two CSS layers over the canvas: a warm "screen" leak from the sun side and a cool
  "multiply" vignette. Additive sprites for sun flecks, the window glow and bulbs.

## Texture

Painted on canvases at load: ankara (rosettes, leaves, wax veins), adire (indigo grid of dots,
waves, stars, diamonds), gingham, aso-oke stripes, stained plaster, breeze blocks, louvres, interlock
paving, speckled asphalt, hand-painted signs. Prints are worn as clothes and hung as laundry and
curtains, never used as wallpaper for "African flavour".

## Characters

- Body: tapered capsule limbs on a simple pose rig (`person()` in `people.js`), then baked to a few
  meshes; only the head stays live for blinking and idle movement.
- Face: painted on a decal over the sculpted head: big dark eyes with two highlights, a lash line,
  soft brows, blush, a button nose as geometry. Expressions are parameter sets (`EXPR`).
- Hair: an alpha-edged cap with a drawn hairline and cornrow partings, plus geometry (puffs with
  bobbles, a low fade with a line-up, grey under a gele, a head wrap).
- Clothes people really wear: school gingham with a white collar, iro and buba in adire with a gele and
  ipele, a senator-style kaftan with embroidery, an ankara blouse and wrapper with an apron.
- Signs use only: ILÉ, ỌJÀ, AṢỌ, OÚNJẸ, Ẹ KÁÀBỌ̀, with the marks kept.

## Never

- Flat unlit colour, pure black, pure white, grey shadows.
- Outlines, hard-edged boxes, blocky mannequins, faces without highlights in the eyes.
- Huts, masks, "tribal" borders, real brands or logos.
- A new light direction or sky per screen: the sun is always low and warm, the shade always violet.
- Per-object draw calls for static things: put them in a `Batch` (one mesh per texture).
