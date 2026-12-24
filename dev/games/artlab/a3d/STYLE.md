# Style: evening clay

Real-time 3D, everything sculpted and painted in code. Rounded clay forms, real cloth prints, low golden sun.
Files: `kit.js` (light, sculpting, building), `people.js` (bodies, clothes, hair), `roles.js` (who is who, poses),
`cloth.js` (faces, prints, sign letters), `street.js` (props), `set.js` (street), `room.js` (interior).

## Palette
- Walls: cream `#f1dfc0`, ochre `#e3a955`, terracotta `#c76a48`, rose `#e0957f`, evening blue `#8fb6cc`, mint `#93c3ae`
- Accents: teal `#2f8a86` (shops, sofa, stall), bus yellow `#f3b01f`, umbrella red `#d8493a`, bougainvillea `#b02f6e` to `#f58bb0`
- Darks: aubergine `#3a2b33`, indigo `#36426e`. Never pure black or grey.
- The child is always coral red `#d2453a`, the grandmother always indigo `#22336b` with plum and gold `#a92c57` / `#f0b63c`. Keep both colours scarce around them.
- Skin, four base tones: `#a5673f`, `#8f5330`, `#6d4029`, `#583221`. Palms and nails are lighter; cheeks, nose and ears warmer.

## Shape
- No outlines. Edges are read by light, so every hard edge is bevelled and catches a highlight.
- Bodies are blended volumes, never joined capsules. Sculpt each pose; do not bend a mesh.
- Child about 3 heads tall, adults 4.5 to 5. Big heads, small feet, soft hands with five real fingers.
- Things are chunky and slightly plump; thin things (wires, bars, spokes) stay thin for contrast.

## Light
- One low sun, behind and to one side of the figures. It gives the rim on hair and shoulders and long shadows towards us.
- A soft warm fill from the camera side so faces are never lost. Faces get nearly twice the fill of anything else.
- Shadows are cool violet, occlusion is warm brown. Sun `(3.5, 2.15, 1.12)`, sky `(.44, .47, .70)`, bounce `(.50, .30, .20)`.
- Distance goes to warm haze. One or two small lamps (shop, kitchen) say evening.
- Skin has a soft wide highlight and a red edge where light turns to shadow.

## Surface
- Faces are painted on the head: eyes with lid shadow, brown iris, two catchlights; brows and mouth carry the feeling.
- Prints (adire, ankara, aso-oke stripe, gingham) are painted tiles laid over the form. One print per person, plus one contrast cloth.
- Hair is modelled: cornrows as plaited strands with a visible parting, puffs, shaped fade, wrapped and pleated gele.
- Walls get faint mottling, streaks under ledges and red dust near the ground. Lived-in, never derelict.
- Signs use the brush letters in `cloth.js`. Allowed words: ILÉ, ỌJÀ, AṢỌ, OÚNJẸ, Ẹ KÁÀBỌ̀. Marks and dots are part of the letter.

## Composition
- Compose portrait and landscape separately (`compose()` in each set). Figures in the lower middle, something near, something far.
- Behind a face: a plain or hazy area of a different hue. Check it at phone size.
- Each picture has one feeling between people, and two or three small finds (lizard, chalk game, birds, lace).

## Never
- Flat unlit colour, grey shadows, untextured boxes, blank walls near the camera.
- Villages, huts, "tribal" decoration, brands, litter as a joke, poverty as scenery.
- A figure standing with straight arms and no thought in its face.
- More than one saturated accent competing with the child.
