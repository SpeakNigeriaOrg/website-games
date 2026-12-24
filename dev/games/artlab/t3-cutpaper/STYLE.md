# Cut paper and cloth

Home time in Abeokuta, made from about 1,400 flat pieces (1,800 in the wide layout). Canvas 2D, no images, no fonts.

## Rules
1. **Everything is a piece.** `cut(shape, sheet)` cuts one flat shape from one sheet and pastes it on what is already there. No outlines. A line exists only where a pen would draw one: nostril, eyelid, crease, wire, crack.
2. **Scissors, not curves.** Curves are cut in short straight snips; long edges wander where the scissors are re-set. Tissue (sky, stains, damp) is torn, so rougher.
3. **Eight sheets:** cream, chrome yellow, vermilion, laterite, taxi green, cobalt, stone, black. Darker and lighter cuts of these are allowed (roof rust, shadowed stone, wood). Skin is five separate sheets, each with one darker partner. Keep them hot and unmatched: muted, matched tones look like a design studio.
4. **Cloth is flat.** A print never bends, shades or follows the body. Each garment piece turns its cloth to its own angle, so prints break at seams, as in a wrapper's overlap. Print scale stays nearly constant, so small people wear big prints.
5. **Cloth is designed as cloth** (`cloth.js`): ruled adire squares with a different motif in each, tied rings, fans, wheels, lozenges, feathers, combed scallops, aso oke strips whose blocks do not line up, the school check. Never dots or generic "African pattern". See them all in `cloth.html`.
6. **Edges tell the material.** Cloth sheds threads; paper shows its white core here and there; skin does neither.
7. **Depth** is overlap plus one hard shadow down and to the right. No gradients, blur, glow or highlights.
8. **Faces:** outline, a darker nose piece, two lip pieces, a cream sliver with a flat iris cut by the lid, one thick lid line. No catchlight, no blush. Identity comes from head shape, nose, lid, hair and cloth, so change at least four of these for each new person.
9. **Nobody poses.** People look at what they are doing. Weight on one leg. Tops do not match wrappers. Figures overlap and are cropped by the page.
10. **Everything has been used:** damp to knee height, streaks under sills, one odd shutter, one odd hubcap, patched umbrella, slipped roofing sheet.
11. **Lettering** is drawn shape by shape (`letters.js`), uneven, squeezed at the end. Tone marks and under-dots are part of the letter.

## Animating it as card puppets
- Limbs are separate pieces that overlap at the joints (`limb()`), and the girl's legs already hang from hip and knee origins (`at(x, y, scale, turn, fn)`). Give each `at` an angle that changes and the figure walks.
- Keep pieces rigid. Never bend or stretch one. Move in steps, about 8 to 12 poses a second.
- Swap whole pieces for expression: a second mouth, closed lids, another hand.
- Cloth turns with its piece. Let one wrapper panel swing a few degrees behind the other.
- Speed: do not redraw the street every frame. Draw it once, then draw each moving piece once to its own small canvas and move those. The current code draws still pictures only; the caching is not built.
- Piece edges come from the shape's text and position, so a piece redrawn at a new angle can change its snips slightly. Caching avoids that flicker.

## Files
`paper.js` scissors, sheets, grain · `cloth.js` cloth box · `letters.js` capitals · `people.js` the six · `street.js` buildings, taxi, passers-by · `scene.js` two layouts · `cast.js` cast sheet · `shot.mjs` screenshots at an exact size.
