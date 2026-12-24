# The sign-painter's hand, moving: additions to round two's rules

The rules in `../t2-signpaint/STYLE.md` still hold. These are the extra ones a moving character needs.

**Paint that stays paint**
1. Every part (skull, jaw, each muzzle, ear, forearm, plaited lock) is painted once to its own small canvas, a cel, and afterwards only moved, turned or scaled. Bristle marks and rough edges belong to the part and travel with it.
2. No boiling line. We built it to compare (`index.html?boil=1`, three repaints cycled at 8 a second). In a held pose it changed 22% of the character's pixels at every drawing, against 5% with single cels, and half the single-cel drawings were identical to the one before. The eye goes to the crawling wall, not the face.
3. A held pose is still. Breathing moves the head and body by whole screen pixels only, so the picture is never resampled. Loose parts swing to a dead stop.
4. Rough edges are baked into each cel, with fine grain only. Broad relief over everything looked like creased paper laid on top, so it was removed.

**Faces are replaced, never bent**
5. Mouths and lids are separate drawings, swapped at the start of a move. The goat has four muzzles, seven lids for each eye and three head views; each child design has eight mouths and six lids. No morphing.
6. The two eyes, brows and ears are set separately. A pose with both sides alike is unfinished.
7. Turning the head swaps the view (left, front, right). The left view is painted separately, because flipping the right one would move the light.
8. The mouth is painted open behind the muzzle, and the jaw uncovers it. A chewing jaw slides sideways; it does not go up and down.
9. **No bared teeth on a person.** White teeth on a dark face at small size slide into racist caricature (first recorded in `../t1-ink/STYLE.md`), and so do big red lips round a dark hole. The child's mouths show no teeth at all, happy or not. Disgust, dismay and embarrassment are a pressed, skewed or pulled-down closed mouth, a puffed cheek or a hand to the mouth, with brows, one eye shut, and shoulders doing the rest. Joy is a wide closed smile with shut happy eyes and a raised fist. The one open mouth (`oh`) stays small, its lips near skin colour. Goats may show theirs. Check every new face at 1x on a 360 x 640 screen.

**Timing**
10. Moves run at the full 60 frames. A held pose is redrawn 12 times a second.
11. Every action has four parts: gather (50 to 150 ms), go (45 to 170 ms), overshoot and settle, then a hold long enough to read (at least 200 ms). The hold before the disgust is the joke.
12. Hinged and hanging things (ears, beard, bell, tail, plaits) lag on springs. That overlap makes cut parts look like one animal.
13. Something changes in the frame drawn by the touch itself: plate, child and goat all start together. A tap during a reaction makes that plate rattle.

**Not giving the answer away**
14. Up to the sniff, right and wrong play exactly the same frames.
15. Idle looks go round every plate in turn. No resting hand points at a plate.

**Reading small**
16. The goat's head is about 40% of the width of an upright phone. Amber iris, bar pupil and black lid read at 360 px without a catchlight.
17. Contrast by place: russet goat on mint, turquoise or hedge green; child on butter, turquoise or cream. The interest goes above the heads and at the edges; behind the faces is one plain painted surface.
18. Interface marks are ink: one uneven line, and flat colour that misses it.

**Places**
19. Homes and shops are painted, swept and looked after (`../BRIEF2.md`). No stains, damp, peeling, cracks, rust drips or chipped enamel. What makes a place real is what is in it.
20. Every place has a near thing, a middle thing and something beyond (through a window, over a wall, inside a hatch), and two or three small things that move: slowly, twelve drawings a second, never near a plate.
21. Yorùbá on a sign is the kit's spelling with every mark. `places.js` turns the kit's word into sign-writer's codes; no sign word is typed any other way.

**Children's faces**
22. Young means: tall round forehead, high clean hairline, features low, no bridge to the nose, full cheeks over a small chin, dark iris nearly filling the eye. Dark planes beside the nose, pale streaks on the cheek and a low hairline made the first design look grown up.
23. Plaited rows are laid on bare scalp, so the partings are the gaps between them.

**Asking**
24. The food is heard, never pictured. A new food is lifted and named once, the first time it ever appears. The speech bubble carries sound marks only.

**Adding a character**
25. Paint about 25 parts, overlap them at the joints with the outline left open there, and list poses in `acts.js`. The rig (`rig.js`) knows nothing about goats.
26. Arms are two rigid bones aimed at a hand position, with up to 45% stretch for a long reach.

## Files
`rig.js` cels, rough edges, tracks, springs · `goat.js`, `child.js` parts and assembly · `food.js` eight foods, three states each · `kids.js` the six child designs · `places.js` the three places (`?bg=1` to `3`), table and what moves · `sound.js` the kit's recordings · `child.html`, `childsheet.js` the choosing sheet · `animals.html`, `animals.js` other animals at the window · `acts.js` every action · `stage.js` one frame · `game.js` the mock · `poses.js` stills · `brush.js`, `kit.js`, `letters.js` from round two · `shot.mjs`, `film.mjs`, `perf.mjs` for screenshots, strips and frame times
