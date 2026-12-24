# The sign-painter's hand in real-time 3D

The street is a stage set: flat painted pieces cut from one sheet and stood up in the world. Three.js only does the perspective.

**Paint**
1. No lights, no fog, no shadow maps, no transparency, no post-processing. `MeshBasicMaterial`, one texture, vertex colour. Colours reach the screen as mixed (`outputColorSpace = 'srgb-linear'`, texture untagged).
2. Three flat tones by facing, never by angle: tops and left faces lit, faces toward us one step down, right faces in the dark mix. The dark mix leans to umber, not grey (`tone()` in `kit.js`).
3. One painted sheet, 2048 x 1024, painted at start by the round-two brush code (`atlas.js`). 16-bit 5551 with hand-made mip levels: 5.6 MB.
4. **The brush is geometry.** White strokes, lines, drips, scabs and a plaster coat are in the sheet once and tinted per use. Road, sky, stains and damp are hundreds of these laid down in order, so they stay sharp at any distance and cost almost no texture.

**Edges**
5. Every edge a painter would draw gets its own line strip, a little off the edge and overshooting the corner. This is what stops boxes looking computed. Do not use inverted-hull outlines: they are even everywhere.
6. Lines are in the world, so they thin with distance. Paint wobble is fixed in the sheet. Never wobble the screen or redraw it per frame: it swims.

**What is flat and what is solid**
7. **People: flat boards.** They turn 80% of the way to the camera and no further. Walking is a rock and a small hop, ten steps a second. Figures seen from behind and in pairs matter more than faces, since we follow people down a street.
8. **Cars and keke: painted boxes.** Side, front and back are painted square on and wrapped round the outline. A flat car gives itself away as soon as the road turns.
9. **Buildings: solid, with real depth** in balconies, arches, lean-to roofs and slabs. That parallax is the reason to use 3D.
10. Motorcycles with riders, trees, rocks, drums, tables, laundry: boards. Umbrellas: solid.
    **Everyone on a motorbike wears a helmet, rider and passenger, in every scene** (owner's ruling), whatever the reference photo shows. Use `helmet()` in `folk.js`: shell clear of the skull, one band of a second colour, dark visor in front, chin strap. Give the two people on one bike different colours. Never a scarf or cap in its place: at street size it must read as a helmet.
11. Shadow is one hard dark patch on the ground, thrown right.

**Setting it out**
12. Narrow street (5.1 m of tar). On an upright phone, anything set further back is off screen.
13. Signs face the traffic, on posts or across the road. Lettering flat on a shop front cannot be read from a moving vehicle.
14. The last stretch is raised like a stage flat between 105 and 131 m, so nothing pops in.
15. Do not let a painted piece fill more than about 1.5 times its size in the sheet; it goes soft. Give whatever is always near the camera (our keke) the biggest cell.

**Never**
Smooth shading, gradients, rounded bevels, glossy eyes, turned people, even outlines.

`index.html` options: `?still&s=66` (a fixed place), `?people=volume`, `?cars=cut`. `compare.html` shows both kinds side by side. `shot.mjs` and `perf.mjs` take pictures and measure.
