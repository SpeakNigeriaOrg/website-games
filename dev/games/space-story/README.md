# The Little Dog, on Stage (`space-story/`)

The story of `story/?s=dog`, the same thirteen recorded lines in the same order, told inside one space that a finger can turn: a compound with its gate, a front door and window, and a
bedroom with its near wall cut away. Then the child tells it back by moving its people. Chosen over the first story because everything in it happens in one home; the first needs a road, a tree,
a bath and a kitchen. **No child has used it, nobody has listened to it, and nobody fluent has read it as a story.**

| Part | What the child does |
|---|---|
| Telling | Hears each line whole while the stage acts it. Next waits for a line not yet heard to its end. Two turns: open the door, and where the shoes are |
| Retelling | The figures wait at the front. A line is said and its words are not written. Touch a figure, then a place (rings show where it may go), or drag it there; or touch the door. Six lines in any order, then all thirteen in order. A wrong move walks back and the line is said again; after two the stage shows it and it comes back later |
| Film | All thirteen straight through, 51 s |

Touching a thing: its name first, then a whole sentence about it. Child, father and door have no usable recording of the bare word, so their names are written with a muted mark.

**What makes each line happen** is `MAKES` in `tale.js`. Where the sentence leaves it open, more than one move counts: the dog may bark at the gate or the door, and sleep on the bed or under it.
"I have a little dog" and "Don't do that" are both the child and the dog together, so the space cannot tell those two apart. "Please, open the door" is a touch on the door, or the child taken to it.
"I bought", "I want" and "bring your shoes" depend on who is speaking: the balloon is on them.

**What is recorded:** a line heard to the end, `shown`; the two turns, `chosen` of 3; in the shuffled part only, the first move for the five lines one word decides (`CREDIT`), `chosen` of 5. Nothing from the part in order (the order gives it away), and nothing about understanding the story.

| File | What |
|---|---|
| `build.mjs` → `tale.json` | Lines, names and extra sentences, copied by id. Run after every kit rebuild, after `story/build.mjs`; `--check` fails if stale |
| `set.js` | The stage, figures, camera, what a touch lands on. Knows no sentence |
| `tale.js` | Where everybody stands and what they do, line by line; the moves of the retelling |
| `app.js` | Telling, retelling, film, what is recorded |
| `paint/` | Copied from `story/paint`; `sheet.js` is this stage's own. `kit.js` from `room3d`; `voice.js` and `sound.js` from `story` |

People are the story's jointed puppets, each redrawn on its own small canvas about 12 times a second while it moves, and stood up as a board.

```
node dev/games/space-story/build.mjs --check
SIZE=390x844 node tools/devcheck/check.mjs space-story tools/devcheck/plays/space_story.js            (--query=retell starts at the retelling)
SIZE=390x844 node tools/devcheck/check.mjs space-story tools/devcheck/plays/space_story_careless.js   (fastest pass, then random moves)
SIZE=390x844 node tools/devcheck/check.mjs space-story tools/devcheck/plays/space_story_nosound.js
```
