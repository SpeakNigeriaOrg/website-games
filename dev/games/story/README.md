# Get Up, the Ground Is Dirty (`story/`)

The first story here: a child falls in the road and goes home. Fifteen recorded sentences, each played whole, in one voice. Nothing was recorded
for it, no sentence is joined from pieces, and the text and the English are the data's own. How the sentences were chosen, where the
joins are weak and what a fluent reader should check: `plan/story-candidates.md`. **No child has used it, nobody has listened to it, and
nobody fluent has read it as a story.**

| Where | Mode | What the child does |
|---|---|---|
| Every picture | Be shown | Hears the line while the picture acts it. Touch the picture or the loudspeaker: again. Touch a word: that word as it was said (the whole line where `timings.json` is under its cut-off). The arrow turns the page at any moment |
| Line 8, the cloth is dirty | Practise | Three things on the plank, all looking clean. The line names one. The right one is shaken out and there is the mud; a wrong one turns round and is clean |
| Line 10, grumbling because of hunger | Practise | A bowl, a cup and a pillow. The picture shows only that she is cross; the line says why. A wrong one is tried and handed back |
| Line 12, the food is hot | Toy | Touch the bowl and she blows on it. Nothing to get right. Left alone, she does it herself |
| The end | Be shown | The film: all fifteen lines straight through in 52 s, the pictures doing the turns by themselves |

While a turn is open the page says so in plain English under the line ("Your turn: touch it in the picture."): without it a newcomer pressed the arrow past all four turns without knowing they were there.

**English** turns on the English of each line, for a grown-up. Words the learner model says are known carry their kit picture, except while a turn is open.

## What is recorded, and what it proves

- A line heard to the end: `shown`, once a visit, for the word it was recorded for (or, for lines 6 and 12, a kit word that is in it).
- The first touch of each turn, once the deciding word has been said for 0.3 s: `chosen` out of 3, for `aso_cloth` and `ebi_hunger`. An earlier touch only rattles the thing.
- **`aso_cloth` proves** one word heard in a sentence. **`ebi_hunger` proves less:** "food" is also the likeliest guess for a cross child, and `kùn` could
  have led there. One in three is luck in both. No pattern, no other word and no "understood the story" is recorded.
- The film records nothing. There is no score, stopwatch or streak. The page you were on is kept (`yo-story-v1`).

## Files

| File | What |
|---|---|
| `build.mjs` → `story.json` | The order of the lines, and their text, English, sound, timings and links copied from `../content`. **Run it after every kit rebuild**; `--check` fails if it is stale or a line has since been held back |
| `scenes.js` | The fifteen pictures: who, what they do, on which word |
| `stage.js` | The camera, layout, clock and painting ahead. `voice.js`: plays lines (the rules of `engine/sentences.js`, which would load every sentence). `sound.js`: small noises |
| `app.js` | Pages, turns, film, what is recorded |
| `paint/` | Plain scripts, copied from `window/paint` and `yoruba/brother-sister` and changed: `people.js` (child, mother, old man), `dog.js`, `things.js`, `places.js` (six places) |
| `fit.js`, `design.json` | Words, and the design card. `engine/fits.js` does not list the story yet |

## What it loads

Not the kit (720 KB) and not the sentence files (630 KB): `story.json` is 13 KB. By the last page, before compression: about 410 KB of sound (two lines at the start, then
two ahead), 270 KB of fonts, 290 KB of scripts and styles. No picture files, except the kit pictures of known words.

## Measured (23 December, headless Chrome on a laptop)

- First picture 0.4 s after opening; 1.0 s with the processor slowed six times. Then a page turns in up to 0.15 s, and frames are 17 ms (median) and at most 34 ms.
- A miss costs 1.3 s. Choices are 114 x 108 px at 360x640 and 108 x 102 at 640x360. Input is never locked.
- In the film, 0.6 to 1.7 s from the end of one line to the start of the next.
- A robot touching anything at all for two minutes went through the story ten times and was credited with nothing, because it never waited for the word.
- The harness's "nothing to do" (73%) counts only answers and does not see words, the picture or the arrow.

```
node dev/games/story/build.mjs --check
SIZE=360x640 FEEL=1 TARGETS=1 node tools/devcheck/check.mjs story tools/devcheck/plays/story.js        (and 430x932, --landscape; --query=short leaves out the film)
SIZE=360x640 node tools/devcheck/check.mjs story tools/devcheck/plays/story_idle.js --query=line=8
SIZE=360x640 node tools/devcheck/check.mjs story tools/devcheck/plays/story_careless.js
```

## For whoever goes on

- The English of line 7 says "he"; the child drawn is a girl. The page says under it that the Yorùbá does not say.
- The mother gives the bowl with her right hand. The old man, sitting on the left, touches the child's head and points with his left: ask the reader.
- The two grown-ups are drawn facing left and flipped, with their shade painted for it. The house style wants a second view painted.
- The kit pictures over known words are the old ones and do not match. They will change with the kit.

## The second story: The Little Dog (`story/?s=dog`)

Thirteen recorded sentences, twelve different: she has a little dog; it always barks at night; "don't do that", and it lies down; Father comes home at
night and nothing barks; he asks for the door; he has bought shoes; "bring your shoes"; they are under the bed; the dog is asleep on them; the old
shoe no longer fits; she wants to wear the new pair; "sleep well"; and the second line again, because now the dog barks.
**No child has used it, nobody has listened to it, and nobody fluent has read it as a story.**

| Turn | What the child does | What it proves |
|---|---|---|
| Line 5, open the door | Door, window and cupboard, dealt in a new order. Father stands at the window, so going by the picture is wrong | `ilekun_door`, chosen out of 3. "Open" and common sense could still lead to the door |
| Line 8, under the bed | On the bed, under the bed, under the table. Nobody looks or points | `ibusun_bed`, chosen out of 3. Knowing only "bed" or only "under" leaves two. The places do not move, so a second visit can be remembered |

A story is an entry in `stories.js`, a list of lines in `build.mjs` and a file of scenes (`scenes_dog.js`); new people and places go in `paint/`
(`dad.js`, `dogplaces.js`). `acting.js` holds what all scenes share. Checks: `story_dog.js` and `story_dog_careless.js`, with `--query=s=dog`.

In the first story the stomach rumble at line 10 is now heard only once the answer is given: before, the sound gave it away.
