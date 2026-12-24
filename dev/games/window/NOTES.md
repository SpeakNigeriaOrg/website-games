# At the Window: notes

Built 22 and 23 December 2026 from `artlab/r3-animated`. No child has played it, nobody has listened to it, and nobody fluent has reviewed it.
No Yorùbá was written for it: spoken words are kit recordings, and the one sign is the kit's `ounje_food`.

## Decisions

- **The kit has no recording of "goat"** (line S3-030 of `plan/RECORDING_SCRIPT.md`). With the goat and one other animal, only one name could
  ever be called, and the answer would always be the same. So the hen, the tortoise and the dog were rigged. The goat comes to eat,
  barges in as the surprise and finishes the round. It is never behind a shutter: it would be the one wrong answer that could not say its name.
  When S3-030 is recorded, give `goat` its `id` and a `peek`, `pop` and `duck` in `paint/guests.js`, and add it to `KEYS` in `app.js`.
- **Shutters show parts, not nothing.** Fully closed shutters would test where the child last saw an animal, and a miss would not say which
  failed, the word or the memory. A comb and toes tell everybody who is there; only the word tells who was called.
- **One verb.** Shutters and tin lids are the same act: touch it, it opens, it is named. That replaces the art test's opening, where the child
  waited while foods were introduced.
- **An answer made before the word was heard is not evidence** (350 ms after it starts). It plays out in full, is neither recorded nor credited,
  and the word comes back.
- **A missed word must be right twice, with another word between,** and at a table of three or more. The engine has no such rule yet; this one is
  in `credit()` in `app.js`. A round stops at 13 turns whatever is still owed.
- **Whatever is handed over is named on its way, right or wrong.** It is in plain view in the child's hand, and the word plays while the plate travels
  instead of after it (it used to start at the first bite, or once a wrong plate had been sniffed). This is most of the time saved below.
- **Nothing on the table can be ruled out by eye.** Every plate may be asked for, the last one asked for included, unless its word is still owed; then
  it stays off the table. A missed word comes back by being *there* (on the table, behind a shutter); what is asked is drawn evenly. The price: a
  missed word is asked again less often, and more rounds end with one still owed (drawn faint at the end). A link about an animal still has it called.
- **The curtain is cream, not red,** because the child's face stands in front of it.
- Notes on reference pictures stay in `artlab/r3-animated/REFERENCES.md`; no library id is in this folder.

## What would have to be recorded for rungs 3 and 4

Whole sentences, each said in one breath by one person. English meanings only: the wording is for a speaker to give. They must not be joined from words.
One pattern throughout, so that only the animal and the food change:

| # | Meaning | Kit words in it |
|---|---|---|
| 1 | The hen wants to eat yam | `adiye_chicken`, `fe_want`, `isu_yam` |
| 2 | The hen wants to eat rice | `adiye_chicken`, `fe_want`, `iresi_rice` |
| 3 | The hen wants to eat banana | `adiye_chicken`, `fe_want`, `ogede_banana` |
| 4 | The hen wants to eat bread | `adiye_chicken`, `fe_want`, `buredi_bread` |
| 5 | The tortoise wants to eat yam | `ijapa_tortoise`, `fe_want`, `isu_yam` |
| 6 | The tortoise wants to eat rice | `ijapa_tortoise`, `fe_want`, `iresi_rice` |
| 7 | The tortoise wants to eat banana | `ijapa_tortoise`, `fe_want`, `ogede_banana` |
| 8 | The tortoise wants to eat bread | `ijapa_tortoise`, `fe_want`, `buredi_bread` |

- These eight carry both rungs. Rung 3 (one sentence, open the right window, then hand over the right plate) needs any of them. Rung 4 (two
  windows open, four plates, the sentence decides both) needs every animal with every food, or the animal would give the food away.
- "Eat" on its own is not a kit item (the kit has `jeun_eat`, to eat food), so it has no id above.
- The other four foods add eight more: orange `osan_orange`, papaya `ibepe_papaya`, beans `ewa_beans`, amala `amala_amala`, each with both animals.
- After S3-030, the same foods with the goat.
- **One sentence of this kind is already recorded:** the example "I want to eat yam" (`isu_yam`, 1.2 s, Femi). It is not used, because if only the yam
  were asked for in a sentence, the length alone would give it away. The same frame for the other seven foods ("I want to eat …") would let every guest
  ask in a whole sentence on rung 2, and would teach the pattern. That is seven recordings, and the cheapest step up from single words.

## The dog, and another animal

The dog (`aja_dog`, `paint/dog.js`) was chosen over the cow because its recording passes every gate in `content.json`; the cow's has no tone evidence.
Copied from the still in `artlab/r3-animated/animals.js` and cut into parts; it is seen from the front, so there is no mirrored set. Two of the three
animals are at the windows each time, anybody not met yet first; there is no third window, so a call is still one of two.
Cow next: about 15 parts, as she barely moves. `paint/guests.js` lists every act a guest must have; `app.js` needs one entry in `ORDER`.

Milk (`wara_milk`) and pounded yam (`iyan_pounded_yam`) were painted for this game: both are in open packs and pass every gate. Not painted: water
(the kit's check says the clip may hold the word twice) and pap (too like milk in a picture). Several of the first eight foods do not pass every gate in
`content.json` (rice and bread fail on quality, yam on strict tone); they were there before and were left.

## Measured (23 December, headless Chrome on a laptop)

- Random touch, the standard robot: 0 of 8 three times. That is mostly the "heard" rule at work, since it touches twice a second. With the rule
  off (`?early`): 2, 0, 4, 6, 5 of 8, a median of 50%, which would fail. Robots that wait long enough to hear: one touch a second 2, 4, 1, 1, 0; one in 1.6 s
  5, 1, 1, 1, 4. So **a lucky guesser who listens can still fill half a round**: two windows and two plates are coin tosses. What is
  recorded says so (`choices: 2`). 
- Sound off: argued, not played by a person. The place, the windows and the foods are shuffled, what is called is drawn evenly from what is there, and
  every plate on it may be the one. Measured with `plays/window_muted.js`, a robot that ignores the
  word but uses its eyes and memory (not the last one asked for; first, whatever it was refused over): 27 of 78 first tries right, where luck gives 34.4. While
  a missed word was still asked for two times in three on its return, it got 51 of 104 against 41.7, which is why that is now an even draw. The version
  before was not measured this way. It still fills 1 to 4 places of 8 by luck, since two windows and two plates are coin tosses.
- Found on the way: a touch while an animal was still rising behind its shutter left it stuck part-way down (seen as two tortoise heads on an
  overloaded machine). Its height is now set when the shutter opens; no check covers it.
- `window.js`, `window.js --landscape`, `window_careless.js` (2 of 8 places) and `window_idle.js` pass, unchanged. One muted run lost its browser page on
  an overloaded machine and passed when run again. Random touch (`random_touch.mjs`) was not run again: its figures above are for two animals and eight foods.
- Input is closed (locked, so a touch does nothing) for 46% of a round played by a robot that answers at once (`FEEL=1 check.mjs window plays/window.js`;
  46% portrait, 46% landscape). The same robot on the version before, the same morning: 54% and 55%. Median wait 1.3 s (was 1.5), longest 1.8 s (was 2.1).
  The standard is 25%, so it is still well over: what is left is the plate travelling, the guest eating, the goat barging in and the way between views.
  This is time without the hand, not a share of questions that can be guessed: for that see "Sound off" above.

## Left

- The other two places (`?place=2`, `?place=3`) are painted and can stage the goat only; no round moves there yet.
- The planner does not know this game: `engine/fits.js` lists games by name. `path/build.mjs` reads every folder with a `fit.js`, so the old path would
  pick it up if somebody rebuilt it.
