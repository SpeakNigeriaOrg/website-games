# The Small Word (`patterns/`)

A grammar lesson by contrast. One child, one table; one small word changes, and the picture changes with it. Prototype, 23 December 2026. No fluent speaker has
read its explanations. Which contrasts were chosen and why: `plan/patterns-inventory.md`.

| Address | Lesson | Reports to |
|---|---|---|
| `patterns/` | `fẹ́` / `ti`: want to, or have done | `frame:mo_fe`, `frame:mo_ti` |
| `patterns/?lesson=dont` | nothing / `má`: do it, or don't | `frame:ma_verb`, only when `má` was said |
| `patterns/?lesson=me-you` | `mí` / `ẹ́`: I am hungry, or you are | nothing yet: the curriculum has no node for it |
| `patterns/?lesson=who-told` | nothing / `ẹ`: telling one child, or an older person or several people | nothing yet: no node |

`?open=1` opens the lesson's sentence word by word, with a picture for each, before the lesson begins. `?watch=plate` plays a short story instead (`STORIES` in `lessons.js`): one child, three whole recordings, nothing asked; `&bare=1` holds the English back until it is wanted. `?stop=make` ends a lesson that has
`given` once enough right ones are in, without the photographs. The word trail (`bundle/`) uses all three.

Three stages, in this order, and back again: **swap** (explore) → **make** (build; the `?` explains, and opens a note for a parent) → **which** (practise). `?at=make` or `?at=which` starts there.

| File | What |
|---|---|
| `lessons.js` | the lessons as data: small words, recordings, actions, every line of English |
| `scene.js` | the pictures: each action before, during, after, or held back. `sheet.html` shows them all |
| `app.js` | the three stages, what is said and what counts |
| `paint/` | the painted child, food and rig, copied from `window/paint/`. `rig.js` can hold several children at once |

**Lessons that ask** (`given` in `lessons.js`; `me-you` and `who-told`). In **make** a picture and a line of English are given and the sentence has a hole: the learner puts
the small word in, and a wrong one shows what it would have said and asks again. `me-you` is whole recordings only. `who-told` joins the kit's `ẹ` to an action, as `dont` does with
`má`, and every joined sentence in **make** is followed by a whole one. As there, `ẹ` makes the sentence longer, so its practice is weaker evidence than the first lesson's.
`scene` stages several people (`SCENES` in `scene.js`). Checks: `plays/patterns_given.js`, `plays/patterns_given_careless.js`, and `plays/patterns_careless.js` with `at=which`.

**A new contrast** is an entry in `lessons.js`. It needs one action with a whole recording on both sides, for `toy`. A new action also needs its poses in `scene.js`.
Then `node tools/patterns/inventory.mjs --check`, which fails if a form or a recording is not in the data.

**What counts.** Swapping is `shown`. Making is `made` with one possible outcome, since every sentence made is a good one: the pattern is met, no more. A photograph is `chosen`
out of two, even with three on the wall, because the third is never the answer. A touch before the small word has been heard is not an answer. After two misses in a row the
small words are shown on the photographs, and that turn is not counted. The last sixty answers are kept in `yo-patterns-v1` with whether the sentence had been heard before.

**The practice.** Four right in a row (a miss takes one plate off, or two in a lesson that never shows a third photograph, where a guess is right half the time) make a pile; six piles, or 45 questions, end the round.

Tests: `plays/patterns.js` (both lessons, `--landscape`, `SIZE=360x640`, `--query=think=900` for a person's pace), `plays/patterns_careless.js` with `--query=at=which`,
`node tools/devcheck/patterns_touch.mjs`.
