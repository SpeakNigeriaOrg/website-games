# Ink line and flat colour: the rules

**The line**
- Every line is a filled shape made by `pen()`: slow wander plus small tremor, pressure that rises and falls, tapered ends, an occasional dry gap. Never use a canvas or SVG stroke.
- Outlines are broken into strokes at the corners and run slightly past them. The side facing down and right is heavier. About half the edges get a second, thinner pass that misses the first.
- Line weight falls with distance. Small faces (`FACE`, scale under .3) lose their hatching and fine creases, or children look bearded.

**Shade**
- Hatching, drawn mark by mark with `hatch()`: necks, the right side of cloth, under laps and eaves. Cross it once, at a low angle, only where it is darkest.
- Solid black for doorways, hair, the underside of a car, the gutter.
- On the ground, the rust ink scrubbed on in dry streaks. No gradients, no blur, no transparency.

**Colour**
- Six inks (rust, laterite, yellow, green, blue, pink), plus black and paper. Skin is five flat browns, with a darker brown for lips.
- Each ink is a separate plate with its own fixed offset (`REG`), so paper shows on one side of a shape and colour spills on the other. Pinholes are left in every large flat.
- Paper is a colour: white cloth, concrete, sky and rock are unprinted.

**People**
- Draw each person as their own set of shapes. Do not make a new person by recolouring an old one.
- Adults are about seven heads tall, a child of six about five. Eyes are small with a heavy lid and no highlight. Noses are broad with drawn wings. Lips are a darker skin tone, never red.
- Keep open mouths small, with lips drawn. A big black mouth with white teeth turns into caricature at once.
- Nobody stands square. Hands have fingers and are doing something. Top and wrapper do not match.

**Places**
- One eye level per picture; every size comes from it (`gy`, `at`).
- Stains run down from sills and slabs, one roof sheet is newer than the rest, wires cross in front of things.
- Sign letters are brush strokes with a second colour behind, squeezed toward the end of the board, with marks and under-dots kept.
