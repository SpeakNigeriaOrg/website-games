# The sign-painter's hand: rules

Everything is drawn in Canvas 2D by a small brush kit (`brush.js`), once, and then stands still.

**Paint**
1. Eight tins: white, yellow, red, earth, green, blue, grey, black (`T` in `brush.js`). Any other tone is a tin cut with one or two others. Skin has its own four-tone sets (`SK` in `heads.js`): light side, dark side, line, highlight.
2. No gradients, blur, glow or transparency. A change of tone is a hard edge between two mixes. The one exception in code: the dark side of printed cloth is a flat multiply, so the print carries on in a darker mix.
3. A filled shape gets one coat plus the bristle tracks of that coat (`paint`). A loaded stroke breaks into hairs where it runs dry (`stroke`).
4. Light comes from the left everywhere. Highlights are one dry stroke laid on top, never a white dot.

**Line**
5. A second, pointed brush does the contour (`line`). Pressure swells and lifts, and the line sits a unit or so off the paint edge. Black for the two main figures; a dark cut of the thing's own colour for clothes further back.

**Faces**
6. Block the lit face, lay one dark shape over the shaded side, then nose base, lips, lids and brows in line. Eyes are small with a real lid. No catchlight, no blush.
7. Three views only, as painters use: profile, three-quarter, straight on. A person is changed by jaw, cheek, nose, lid, brow, hair and headgear, not by a new costume on the same head.
8. Children keep adult construction, with the features set lower and a larger cranium (`KID`).

**Dress**
9. Clothes do not match unless somebody had them sewn to match. Plain cloth is as common as print. Headties are low and tight; no two caps lean the same way.

**Lettering**
10. Slab capitals drawn as shapes (`letters.js`), marks and under-dots always present and as heavy as the letter. Ruled guide lines still show. Shade is a solid block thrown down and to the right in one flat colour. Spacing is by eye.
11. A board is a thing: metal sheet, nails, frame, rust from the top edge, sometimes a small picture beside the word.

**The wall**
12. The last pass treats the picture as paint on render: edges wander where the surface is rough, trowel marks show in patches, and flakes are placed by hand at corners and joints. Never scatter flakes evenly; that reads as a filter.

**Wear**
13. Mildew under eaves and slabs, bare plaster, roof sheets of different ages, a taxi door of another colour, a cracked slab.
