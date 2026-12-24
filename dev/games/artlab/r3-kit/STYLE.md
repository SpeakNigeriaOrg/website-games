# The kit: rulebook

Controls, word pictures and a home street in the working language: the sign-painter's hand, cloth as flat print, an ink contour on small things. Canvas 2D, no image files, no fonts.

## Files
| File | Holds |
|---|---|
| `brush.js` | Eight tins (`T`), `paint` `line` `stroke` `dab` `solid`, wear (`drips` `scab` `mould`), `render(w, h, units, fn)`, the wall pass (`surface`) |
| `lettering.js` | Sign capitals with tone marks and under-dots: `word('ILE/', {face, shade})`. Letters so far: A B E I J K L N O S U |
| `cloth.js` | Sixteen printed and woven cloths: `lay(path, name, scale, turn)` |
| `people.js` | Heads, hair, headgear; `limb`, `mitt`; `POSE` (200 x 200 pictures); `FOLK` (street people, origin at the feet) |
| `objects.js` | `OBJ`, `ANIMAL`, `pointer`, `arrow`, `tick`, `taxi`. Origin at the foot, about 170 units tall |
| `controls.js` | `button` `strip` `rightMark` `wrongMark` `finale` `padlock` `board` `hand` |
| `pictures.js` | `WORDS`; `card(name, px)` gives a canvas, `url(name, px)` an image source |
| `home.js` | The street: `layout`, `paintStreet`, `PLACE` |

## Small sizes
1. **One drawing, any size.** `line` asks how many screen pixels it will get: never under 1.25 px, and a mark under about 0.4 px is not made. Bristles stop when a patch is smaller than the brush. Do not draw a second small version.
2. Contour is 5 to 6 units in a 200-unit picture, always tin black. Skin gets it too: a brown outline disappears at 48 px.
3. One thing per picture, filling 85 to 95 % of the box.
4. A cloth repeat under 8 px is noise. Scale the print up for small people.

## The word card
5. Ground is a schoolroom alphabet card: white left bare in the middle, colour scribbled in from the edges, a black ruled box. Pale things get the full colour and no white.
6. The ground is never the thing's own colour. **Dark skin never goes on dark green, dark blue or black.**
7. Grammar for hard words, the same everywhere: pointing hand = this one; chalk outline = not this; white strokes below = count me; blue arrow = where.

## Controls
8. **Known by outline first:** start is the only big roundel with a kerb rim, hear-again is a square, home is a house, back and next are fingerposts cut to a point, again is a plain disc.
9. Rest: plate stands on a hard black block down and to the right. Pressed: plate drops on to that block, one tone darker. Not available: paint faded towards cement, no block, rust runs.
10. Touch area at least 106 px for a child. `button(name, {size: 106, art: 70})` keeps the area and shrinks the paint. The padlock is 52 px and must be held 1.5 s: it is for adults.
11. Right: a red tick in three strokes, then a small tick in the corner. Wrong: three strokes of whitewash and a shake. No cross, no red for wrong.
12. Progress is kerb stones, bare cement until won, then red and white. A taxi waits at the next one. The same kerb runs in front of each door on the home street.
13. The pointing hand: index along the edge of the hand, thumb folded over the other fingers, never upright (use -70 degrees). Two earlier versions read as a rude gesture.

## Paint
14. Eight tins and their mixes. No gradient, blur, glow or shine. Printed cloth is darkened by one flat multiply.
15. Light from the left; one hard dark side.
16. Wear goes where water and hands go: under eaves, sills, plate corners. Never scattered.
17. Movement is stepped (2 to 5 poses), never eased. Reduced motion turns it off.

## People
18. Young faces: `young: 1` lightens the eye sockets and drops the cheek fold. Without it children look sixty.
19. Everyone is doing something. New person: change build, head, headgear, garment and pose, not only colour.
