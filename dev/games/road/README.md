# The painted road

The look for games that drive through a Nigerian town, taken from `artlab/r4-roads` (sheet: `okada/sheet.html`). Okada Dash stands on all of it; Okada Race uses only the brush, for what its lorries carry.

| File | Holds |
|---|---|
| `paint/brush.js` … `objects.js` | The brush, the eight tins (`T`), cloth, people, letters, things (`OBJ`) and animals (`ANIMAL`). Classic scripts, loaded in this order: brush cloth heads people letters street folk objects atlas |
| `paint/atlas.js` | `cell(name, w, h, fn)` adds a piece to the sheet; `paintAtlas(list, W, H)` paints a sheet when the page opens. No image files |
| `kit.js` | `Build`, `face`, `box`: stands pieces of a sheet up in the world. No lights, three flat tones |
| `world.js` | Houses as recipes, walls' colours, the rock and the town behind |
| `movers.js` | Taxi and keke |

## A thing that is a word
Paint it once, standing on (0,0), about 170 units tall, with `solid`, `rod`, `line`, `dab`. A game cuts it out, hangs it up, heaps it on a shelf or loads it on a lorry. Okada Dash: `okada/wares.js`, one function a word, and one line in `SHOWN` for how its shop shows it. Okada Race: `race/loads.js`.

**Never mix painted things with picture boards in one round.** The odd one out would give the answer away. A round whose words are not all painted uses boards for every one.

Look at `okada/wares.html` and `race/loads.html` after painting anything.

## Rules
- Everyone on a motorbike wears a helmet. No bared teeth. Places are cared for.
- House fronts are shut, and no wall has a word on it: goods or words in the street would be a false clue.
- The canvas must be opaque (`alpha: false`), or the page shines through the edge of every brush stroke.
