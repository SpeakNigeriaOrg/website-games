# Art kit

One library for the house style: people, animals, things and cloth, still or moving. The sheet, `index.html`, shows all of it with the call under each picture.

```js
import { person } from '../artkit/people.js';
import { animal } from '../artkit/animals.js';
import { prop, plate, sign, okada } from '../artkit/props.js';
import { stage, actor, animalActor, thing } from '../artkit/puppet.js';

el.innerHTML = person('beads', { pose: 'wave', face: 'smile', height: 200, title: '…' });   // an <svg> string
person('mother', { skin: 'dark', wear: { print: 'adire' }, facing: 'left', joints: { hr: 10 } });

const s = stage(el, { view: [-200, -480, 400, 500] });       // a moving picture; soles at y 0
const a = s.add(actor('lowcut', { x: 0, s: 1 }));
a.wave().hop(2).face('joy').leanIn(); a.say(1200); a.joints({ hr: 12, lean: -6 }, 200);
s.add(animalActor('goat')).act('joy');
```

| File | Holds |
|---|---|
| `people.js` | `person`, `personFrame`, `cast`; `PEOPLE`, `FACES`, `POSES`, `HAIRS`, `skinOf`, `HELMETS`. Cuts: gown, pinafore, tee (children); wrapper, shirt (adults) |
| `animals.js` | `animal`, `animalFrame`, `actsOf`, `ANIMALS` |
| `props.js` | `prop`, `plate`, `sign`, `okada`; `PROPS`, `FOODS` |
| `patterns.js` | `patternDef(name)` for your `<defs>`, `print(name)` for `wear()`, `swatch`; `PRINTS` |
| `puppet.js` | `stage`, `actor`, `animalActor`, `thing`: joints, face swap, hop, nod, lean in, walk, run, speak, springs |
| `core.js` | The brush, cels, frames, `svg(frame)`, `paintFrame(ctx, frame, k)` for a page that has its own canvas |

**Joints.** Units from the neck: `fx fy` / `nx ny` far and near hand, `lx ly` / `rx ry` ankles, `hF hN` which hand drawing, `lean`, `hr` head, `rot`, `up`. In SVG each part is a `<g data-part="…">`.

**Weight.** The SVG keeps every bristle, so one person is 100 to 140 KB of markup. For anything that moves, or many people at once, use `stage` on its default canvas. Do not inline dozens of SVG people in a page.

**Animals** other than `laneDog` are painted from the sill up: put a window, wall or table in front of their lower edge.

## What it enforces

- **Riders wear helmets.** The `ride` pose draws the helmet itself and no option removes it. `okada()` is the only motorbike; `prop('motorbike')` throws, and so does a child at the handlebars.
- **No bared teeth on a person.** Faces are eight whole mouth drawings, none with teeth. An unknown mouth becomes the calm one.
- **Yorùbá on signs is the dictionary's.** `sign()` takes a word's record from `content/content.json` and throws on typed letters. Load Andika first: `await document.fonts.load('700 46px Andika')`.
- **Faces are swapped, never bent**, and a prop, food, pose or cloth that does not exist throws, listing what does.

## What it cannot enforce

- Light comes from the left: ask for `facing`, never flip a picture in CSS.
- Places are cared for; modern Nigeria. A cloth repeat under 8 px on screen is noise.
- Dark skin never goes on dark green, dark blue or black.

`core.js`, `people.js`, `animals.js`, `props.js` and `patterns.js` were put together from the approved pages; the first lines of each say from where.
Check: `node tools/devcheck/check.mjs artkit tools/devcheck/plays/artkit.js`
