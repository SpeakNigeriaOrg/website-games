# dev/games: the new experimental games (local only, never deployed)

Each game is a folder (`river/`, `rally/`, ...) with `index.html`, `app.js`, `style.css`, built on the shared
engine in `engine/`. Plain HTML/CSS/ES modules, no build step. Content (Femi's recordings, pictures) is a
generated kit in `content/`; game art is in `art/`.

## Run

```sh
node tools/devcheck/serve.mjs dev/games 8000            # from the repo root (no Python needed)
# open http://localhost:8000/ (landing page) or http://localhost:8000/river/
```

ES modules and `fetch` need the server; opening the files directly won't work.

## Test

```sh
node tools/devcheck/check.mjs river                     # load, tap start, screenshots, fail on console errors
node tools/devcheck/check.mjs river path/to/play.js     # plus a scripted play-through evaluated in the page
```

```sh
node tools/devcheck/random_touch.mjs say train          # can a robot that knows nothing fill the strip? Under 40% in 100 s passes
node tools/devcheck/round_measures.mjs say train        # sizes in millimetres, time with nothing to do, real decisions a minute
```

The second is exact for games that call `shell.decision()`, and an estimate for the others.

Every game has a play script in `tools/devcheck/plays/<game>.js` (extra scenarios as `<game>_<name>.js`).

```sh
SPEED=25 node tools/devcheck/check.mjs river tools/devcheck/plays/river.js   # fast mode: the page's clock runs up to 25 times real time
node tools/devcheck/run_all.mjs                         # every script, several at once; results in tools/devcheck/out/run-all.txt and .json, exit 1 if any fails
node tools/devcheck/run_all.mjs space_ story            # only these; --failed: only last time's failures; --rest: finish a run that was stopped
sh tools/devcheck/all.sh                                # all of them upright, then all of them wide
```

In fast mode every timer, frame, animation and recording still comes in order and at its page time, so waits and limits in a script mean what they
always did (`tools/devcheck/fast.js`). It says nothing about speed, smoothness or loudness: a script that measures those carries a line `// @realtime`,
and scripts named `*_feel`, `*_flip` and `*_idle`, those using a microphone, and `FEEL=1`, `PROBE=1` and `SLOW=` runs are always in real time.
A script for a page that does not have its name, or that should be run in several ways, has a line `// @run <page> [--query=...] [SIZE=360x640]` for each.
Pages are drawn by the graphics card when Chrome can use it (`SOFTWARE=1`: never); each run prints which.

Screenshots land in `tools/devcheck/out/`. Look at them: a game that throws no errors can still be laid out badly.
A play script runs in the page after the start tap; it can call `window.__shot('name')` and should return a short
summary string. Games expose `window.__game` (state the script can read) where useful. A script that needs the page opened
in one particular way says so in a line `// @query mode=ask&as=100` (and `// @chrome <switches>`), which `check.mjs` obeys when no `--query=` is given.

## Where recordings and pictures live (`engine/media.js`)

They are files here, and they may be served from a bucket on another address (`plan/media-bucket.md`; `media.config.json` is the switch). So:

- **In JavaScript, wrap every path to a recording, picture or film: `media('../art/goat.png')`.** `loadContent()`, `recordingOf()` and `loadSentences()` already have. With the switch off
  it returns what it was given. A page that forgets works here and shows a blank on the site: that is the one thing to check in a new page. A plain (non-module) script asks for it with `await import('../engine/media.js')`.
- **In HTML and CSS, write the plain path.** The assemble step rewrites it.
- **A picture that is drawn on a canvas or used as a texture needs `crossOrigin = 'anonymous'`, set before `src`** (in HTML, the attribute `crossorigin="anonymous"`).
- Fonts, svg, JSON and code stay with the pages.

Try it without a bucket: make a published copy, serve it on another port (another origin, as the real one will be), and run anything against it.

```sh
node tools/kit/publish.mjs --to /tmp/bucket && node tools/kit/media_server.mjs /tmp/bucket 8001
#   http://localhost:8000/river/?media=http://localhost:8001/suite        remembered in the tab; ?media=off ends it
node tools/devcheck/run_all.mjs --media=http://localhost:8001/suite --name=bucket
# the whole thing as it would be deployed, media left out (a page that forgot media() fails here):
node tools/assemble_site.mjs --tests --out /tmp/site --map /tmp/bucket/suite/maps/latest.json --address http://localhost:8001/suite
node tools/devcheck/serve.mjs /tmp/site/tests 8010      # then BASE=http://localhost:8010 node tools/devcheck/run_all.mjs --name=site
```

## Lesson pages in the published copy

`assemble_site.mjs --tests` also runs `tools/pages/pack.mjs`: in `public/tests/` each lesson page under `yoruba/` loads its styles and scripts as a few files in `b/`, and every picture has its
space before it is painted. Nothing changes in `dev/games`. After adding pictures to a lesson page, or changing how high they are, run `node tools/pages/heights.mjs <page>` and commit `tools/pages/heights.json`.

## Content kit (`content/content.json`)

Rebuild it with one command, `node tools/kit/build_kit.mjs` (the dictionary is only read). It takes spelling, meaning, parts, role,
labels and sentences from the dictionary as it is now, and keeps every id, recording, tone verdict and picture. What changed, and what
waits for a decision, is written to `plan/kit-rebuild-<date>.md`; `node tools/kit/check_kit.mjs` checks the result without the database.
The platform's `scripts/buildDevGameKit.mjs`, which made the first kit, is superseded: do not run it against this kit. One voice
(the speaker with the most recordings), with two others where that voice has no usable take.

```js
{ voice, processor, builtAt, words: [{
  id, display, gloss, glossFull,       // gloss: the student definition, the one to show; glossFull: the dictionary wording, only where it differs
  role, labels,                        // engine/roles.js: may(word, use)
  examples: [exampleId, ...],          // up to three recorded sentences (examples.json), best first; [] when there is none
  category,                            // category: body animal food object placeNature action transfer mental state
                                       //   command social people time number spatial pronoun particle manner prefix abstract
  audio, durationS, flags, repair,     // natural take (mp3); flags from capture checks and repair
  syllables: [{ text, audio, durationS, flags }],   // clips cut from the slow take, in order
  naturalSyllables, alignStatus, tone, // where each syllable is in the natural take; see below (null when not annotated)
  image, imageSource, imageCheck,      // webp or null; 'approved' or 'judge-pick' (provisional); judge's doubts
  components: [wordId, ...],
  boundParts: [{ id, display }],       // the bound pieces among the components (the ì- of ìgbálẹ̀), which are never in
                                       //   the kit; Put It Together shows them as written bubbles (absent when none)
  standalone, notStandalone,           // older flags, kept for one release. loadContent() no longer reads them: a word's role is
                                       //   in content/roles.js (generated; tools/kit/export_unused.mjs) and engine/roles.js asks it
  person, voice, gates, inclusion }] }
```

`loadContent()` resolves every path to a URL and adds `content.byId`.
Prefer words with empty or harmless `flags`; avoid `imageCheck` pictures where a clear one matters.

### Syllables inside the natural take, and tone probabilities

From tone_lab's `annotate` (`yoruba_student_dict_platform/analysis`). Present only for words with both a natural
take and a slow syllable take by the same speaker (Femi's account; his legacy `speaker3` words have none: all three
fields are `null`).

```js
naturalSyllables: [{ text, startS, endS, confidence }]   // in order; seconds in the word's own mp3 (the delivered,
                                                        //   trimmed clip: 0 = start of the file). Contiguous.
alignStatus: 'ok' | 'low_confidence' | 'possible_repeat' | 'failed' | 'trim_mismatch' | null
tone: { pSequence,                                      // P(the whole written tone sequence is right)
        perSyllable: [{ text, written, pWritten }],     // written: 'high' | 'mid' | 'low'
        alternative: { sequence: ['high', ...], p } }   // the most probable other sequence
```

- **Spans.** Found by sliding Femi's slow syllables along the natural take (subsequence DTW over XLS-R speech
  features). The word's first start and last end are the energy trim's speech edges when the two agree. A
  monosyllable's span is the whole detected speech. Boundaries between syllables are approximate (see the
  validation figures in the platform's `analysis/README.md`, "annotate"): fine for highlighting a syllable while
  the word plays, not for cutting syllables out of the word.
- **`confidence`** is the mean cosine similarity between the slow syllable and the stretch it matched: a match
  score, not a probability. Correct matches typically score 0.3 to 0.6.
- **`alignStatus`**: `possible_repeat` means a second, nearly as good match exists (the word may be said twice in
  the take; the spans point at the better one, but the mp3 contains both). `low_confidence`: a poor match.
  `trim_mismatch`: the annotation's trim did not match this mp3 to the sample, so no spans are given.
  Use spans only when `ok`.
- **`tone`** probabilities are the speaker tone model's outputs, scored with the word left out of the fit.
  They are **not calibrated** against listeners, and pitch alone rarely confirms a tone: most syllables sit near the
  prior that the written tone is right. A low `pSequence` is a reason to have someone listen, never a reason
  to drop a word automatically, and never a statement that the spelling is wrong.

## Syllable inventory (`content/syllables.json`)

One canonical clip per toned syllable (`bá`, `ba`, `bà` are separate) for the kit's voice, for Phonics-style games.

```js
{ builtAt, dataThrough, selection, caveats, syllables: [{
  voice, syllable, base, tone,             // base: tone marks stripped, underdots kept (ṣẹ́ -> ṣẹ)
  recordings, words, baseWords,            // clips of this toned syllable; words containing it; words with its base
  siblingEvidence,                         // false: the base occurs in no other word, nothing to compare against
  notes,                                   // e.g. 'single recording of this toned syllable: no same-tone alternative'
  canonical: { observationId, audio, wordId, position, durationS, toneSupport, toneClear, siblingOutlier, notes },
  alternatives: [ ...same shape, best first ] }] }
```

Choice: not far from its siblings, measurable pitch, pitch clearly in the written tone (model), then the most
typical clip (closest to the same syllable in Femi's other words), then preferring clips without cut-quality
export flags. The matcher cannot hear tone, so tone is judged by pitch only; a syllable also sounds different by
position in the word, so the "most typical" clip is evidence, not a rule. `toneClear: false` or `null` on a
canonical clip means no clip of that syllable has clear pitch support. `loadContent()` does not read this file:
fetch `content/syllables.json` yourself; audio paths are relative to `content/` (the mp3s are in the same `audio/`).


`tone.learner` is the learner's question, from the audio alone (held-out, no spelling prior): `matchesWritten` (the audio's most probable tone equals the written one on every syllable), `pWrittenSequence`, `heard` (the most probable sequence), `disagreements` (severity `high-low` for a swap, `mid` for confusions with mid), `highLowSwaps`. Prefer `matchesWritten` words for tone games. `tone.pSequence` is the older plausibility score (spelling as a strong prior): it only says the audio doesn't clearly contradict the spelling.


`gates` and `inclusion` come from the inclusion gates (yoruba_student_dict_platform `scripts/computeGates.mjs`, rules in `shared/src/inclusionGates.ts`): `gates.<entry|capture|content|tone|quality|processing|toneStrict>` is `"pass"` or `{outcome, reasons}`; `inclusion.<profile>` is `included | excluded | pending`. Add `?gates` (or `?gates=<profile>`) to a game's URL to play only included recordings. Off by default while thresholds are calibrated.

## Stand-ins (`content/standins.json`)

A stand-in is a phrase nobody has recorded yet, stitched from the kit's own clips so that a page can say it whole. It is temporary, and
judged by measurement only unless its entry says a person has heard it.

- **Ask for it by id, never by file name:** `recordingOf(id, 'hear')` in `engine/recording.js` gives `{ url, standIn, ... }`: the real
  recording when the kit has one, else the stand-in, else null. `standIn: true` is for the learner model: lesser evidence.
  `'tone'` never gives a stand-in: in a tone game the tune is the lesson.
  A recording the kit has ruled out (`inclusion.path: 'excluded'`) counts as none. `usable(word)`, in the same file, asks just that; never test
  `word.audio` alone. Tested by `node tools/kit/recording.test.mjs`.
- **Make one:** write an entry under `active` (id, script line, model, reason, candidate clips and spans), then
  `node tools/kit/standins.mjs make <id>`. It keeps the candidate closest to the model, writes the measurements into the entry and a note
  on that line of the recording script. Clips and form come from the kit and the script, never from memory.
- **How it retires:** it keeps playing until the kit itself carries the real recording. While the dictionary has one that the kit cannot
  take yet (no passing tone verdict, release not agreed, another spelling), every `build_kit.mjs` says so and why, in a block of
  exclamation marks at the start and the end. The build that takes the recording retires the stand-in in the same run: the entry moves to
  `retired`, the audio is deleted and the note comes off the script, so a page is never left with nothing to play.
- **`check_kit.mjs` fails** when a page names a retired file or asks `recordingOf` for a phrase with neither a recording nor a stand-in, a
  source clip has changed, a stand-in has a real recording beside it in the kit, or the script's note is missing or left over.
- **Rehearse it:** `node tools/kit/standins.test.mjs` (no database), or a build of a copy of `dev/games` with `--kit=<copy>/content` and
  `--pretend-waiting=<id>` or `--pretend-recorded=<id>`.

## Engine (`engine/engine.js`)

- `loadContent()`, `shuffle(a)`, `pick(a)`, `sleep(ms)`, `el(tag, cls, html)`, `centre(node)`.
- `audio.play(url, {rate, gain})` (resolves when it ends), `audio.sequence(urls, gapMs, onEach)`, `audio.preload(urls)`, `audio.stop()`, `audio.ctx`.
- `sfx.pop() tap() splash() boing() bump() whoosh() drum(pitch) cheer() win() soft()`: synthesised, no files.
- `createShell({ onStart, replay, onIdle, onPause })`: start overlay (first tap unlocks audio), replay button
  bottom-left, pulsing ear while locked, idle replay after 6 s, twice at most until the next touch or question. `shell.prompt(asyncFn)` runs a prompt with
  input locked; `shell.lock()/unlock()`; `shell.locked`; `shell.armIdle(ms)`.
- `onTap(node, handler)`: tap that ignores drags.
- `new Queue(items, { cleanToWin, key })`: `next()`, `miss()` (re-queues two items later, once per turn), `lucky()` (right, but given before the word was
  heard: it fills a place, and the word memory is told nothing), `shown()` (the word was only met, or the hand showed the answer: it comes back to be asked, and fills
  no place), `done()` (true if the item now **counts**: then fill the strip), `remember(id)` (tells the word memory how the first answer went, whatever `done()`
  said), `finished`. **Every right first answer fills a place. A missed word comes back and fills its place the next time it is right.** `key` says what makes two
  items the same word (default: `id`). A game that keeps its own turns uses `Owed`. Tested by `plays/river_rules.js`. Until 24 December 2026 a missed word had to be
  right twice more before it counted, and three people took games for broken because right answers changed nothing. That rule now lives only in the word memory
  (`learner.js`, `owes`): after a miss, right twice with another word in between, before a word counts as known again.
- `shell.heard(n)`: has the nth recording since the question began sounded for 350 ms? An answer before that is a guess: play it out and
  call `queue.lucky()`. A game that asks without `shell.prompt()` calls `shell.question()` when a new question begins.
- `shell.decision({ options, by, targets })`: call when the child can first answer; call what it returns with whether the answer was right.
  `shell.hand(busy)` is for steering games. Only the checks read them (see "Test"); the comment in `engine.js` says what to pass.
- `loadContent({ props: [ids] })`: things a game draws and never asks for, in `content.props`. The word filters and the one-of-each-pair
  rule cannot take them away. Never look up a prop in `content.byId`.
- `memory.seen(id, right, { kind, choices })`, `memory.order(words)` (due words first): per-player spacing in localStorage.
  `kind` is what the child did: `'shown'` (nothing was asked, so nothing is proved), `'chosen'` (picked out of `choices`;
  a right answer counts for `1 - 1/choices`) or `'made'` (built, drummed, driven: counts in full). Left out, it is read as
  a choice of two. `engine/learner.js` `state(entry, now)` gives `new`, `met`, `recognised`, `known` or `slipping`.
- `may(word, use)` in `engine/roles.js`: whether a word may be a `prompt`, `foil`, `newItem`, `frame` or `brick`. Never test
  `standalone` in a game. `loadContent({ allow: ['grammar'] })` is for a game made for such words.
- `progressStrip(shell, total, icon)`: `.add(html)` fills the next slot.
- `animate(node, keyframes, options)`, `confetti(x, y)`, `ghost.hoverEach(nodes)`, `ghost.tap(node)`, `finale(html, onAgain)`.
- `engine.css`: `.stage`, `.playfield` (dimmed while locked), `.card-pic`, `.wobble`, `.glow`, start/replay/ear/progress styles.

## Conventions (every game)

From the games plan's interaction ground rules:
1. One start tap. 2. Replay button bottom-left replays the current prompt. 3. Input locked while the prompt
plays. 4. Choices are taps; sound choices speak in turn. 5. Simplicity weighed for pre-readers.
6. Idle: replay after 6 s, twice at most, then wait quietly; ghost hand only in teaching rounds or after two misses. 7. Misses are short and
gentle, successes big. 8. Only clean (first-try) turns count for progress; a miss re-queues the item two
later, and counts the next time it is right; the word memory is stricter. 9. The listening test: nothing on screen may give the answer away; guessing can't fill progress.
10. First play taught by doing (ghost hand), no text, no English.

No text during play (pre-readers). `?read` in the URL may switch on written Yorùbá where a game supports it.

## Art

- `art/` holds chosen game art (backgrounds, sprites). Candidates: `art_candidates/<name>/v*.png`.
- New art: add entries to a spec JSON and run
  `uv run --project C:/Dev/yoruba_student_dict_platform/imagegen python tools/artgen/artgen.py SPEC.json dev/games/art_candidates`
  (local Z-Image-Turbo; sprites are cut out of a white background). It takes the GPU lock
  (`tools/artgen/gpulock.py`); any other GPU job must take it too.
- Word pictures come from the content kit, not from here.

## Game feel: what we measure

Run any play script with `FEEL=1` and `check.mjs` reports how responsive the game was: the share of time input was locked and,
after each touch, how long until the next one could count.

```sh
FEEL=1 node tools/devcheck/check.mjs parrot tools/devcheck/plays/parrot.js
```

In December 2026 the older games made a child wait a median of 4 to 9 seconds after each touch. Rules that came out of fixing it:

- **Answers are taken while the prompt plays.** `shell.prompt(fn, { answerable: true })`: the game's answer starts with
  `shell.lock()`, which cuts the prompt off. `fn` is given `live()`, false once that has happened; check it between recordings.
  Keep a prompt closed only when the answer depends on hearing all of it.
- **Pauses are paced centrally.** `sleep(ms)` and `animate()` spend only part of the time written (`setPace` in engine.js). Use
  `realTime(ms)` to wait out a sound. Recordings are never sped up. A game timed by hand calls `setPace(1)`.
- **React on touch-down,** not on release, and overlap the reward with the next question.
- **Never tie the speed of the world to the length of a recording** (Gate Rally did, and crawled).
- **Show the choices large from the first moment.** A picture first seen in the distance is not a choice yet.

## The learner model and My Village (`village/`)

`engine/learner.js` keeps, for each word, how long this child is likely to remember it, and `plan()` picks up to three things to
do now: new words, words about to slip, or known words met more deeply (their tune, or in sentences). `village/` shows them as doors under
a sky with a lantern for every word. New words slow down while older ones are shaky, and a compound waits for its parts.

`node tools/learner/simulate.mjs` plays invented children through the model and the fixed path. It checks the planner's
behaviour (nobody flooded, nothing starved, parts first). It is not evidence about real children, and the constants in
`learner.js` are starting guesses to be fitted to real play. The fixed path (`path/`) still works and is unchanged.

`?seed=<n>` on localhost shows the village as a child with n words sees it.

## Gángan (`gangan/`), Word Magic (`magic/`)

- **Gángan** uses `content/melodies.json`, each word's measured pitch: rebuild it with `tools/melodies/build.py` when a kit
  rebuild changed a recording or added syllable timings (respellings are carried over by the kit build). The microphone turn (`engine/voice.js`) is off until the microphone is tapped, has no right or wrong, and neither
  records nor sends sound. Test it with `CHROME_ARGS="--use-fake-ui-for-media-stream|--use-fake-device-for-media-stream|--no-sandbox|--use-file-for-fake-audio-capture=<wav>"` and `--query=mic`.
- **Word Magic** joins recordings into sentences as it plays (`engine/sentence.js`), so a new verb needs one recording and, in
  `magic/yard.js`, a way to move. An action with no picture sets `act`: a small goat performs it in the bubble.

## The 3D games (`flyer/`, `home/`, `okada/`, `cook/`, `baby/`)

Built with `engine/vendor/three.js` (a trimmed three.js; the list of parts is in `flyer/README.md`). `engine/lowpoly.js` makes models
from coloured parts, one draw each. All five lower their own sharpness when frames come late. Frame rates in headless Chrome are
software-rendered and say nothing about a phone: measure on one.

A room that turns must never make a learner think a thing is not there. `engine/turncue.js` adds two turn buttons, and the one that
leads to something out of sight is lit. `engine/roomfit.js` keeps the room clear of the words round it: above and below it on an upright
screen, in a column on the right on a wide one. Anything a turn can ask for shows in the opening view, if only its edge, or is
pointed to by a lit button.

- **Help at Home**: whole requests acted out. Add one in `home/requests.js` (what makes it true) with a recording in `home/audio/`.
  `?ask=cover,bed` on localhost picks the requests. Each is shown once, then asked again in the other voice.
- **Okada Dash**: `okada/sentences.json` holds sentences with one known word in each; `?fares=3` shortens a round.
  The game is about catching one known word in running speech: the passenger always says the word, and what grows is the variety of sentences round it. `node tools/okada_lines.mjs` finds them in OpenSLR 86 and our own recordings.
  It is built on the painted road kit, `road/` (read `road/README.md`), like every new game that drives through a town. What a shop
  sells is painted in `okada/wares.js`: one drawing makes the sign on the roof and the goods on display. The low-poly street and its
  picture boards are retired (1 January 2027): do not bring them back or copy them from the history.
- **Okada Race** (`race/`, flat, not 3D) uses the same brushes. `race/loads.js` paints what each lorry carries. A round whose words
  are not all painted there puts picture boards on every lorry, because one board among loads would give the answer away.
  Coming up behind a lorry is the answer: never ask for a tap as well. Each lorry has its own place and pace (`road()` in `race/app.js`).
  There are no recordings of left, right, stop or straight on: with them the passenger could give directions.
- **Syllable Kitchen**: `cook/tray.js` only offers mixes that are recorded in `content/syllables.json`. `?stage=0|1|2`.
- **Teach the Baby**: what the chick was taught decides what it does; nothing says right or wrong until Grandma asks.

The sentences in Help at Home and Okada Dash come from OpenSLR 86, not our own speakers: see `home/audio/CREDITS.txt`.

## Rules for building here

- Yorùbá audio only from the content kit (our database), or openly licensed recordings with their credits beside them (`home/audio/CREDITS.txt`). Other sounds: the engine's synthesised effects, or
  free CC0 sounds from the web (note the source in the game's folder).
- No placeholders: generate art you need; no "TODO" boxes in a game.
- Never write to the remote database. No commits unless the project owner asks.

## Learning path (`path/`)

The games strung into a scaffolded course: `path/index.html` (open http://localhost:8000/path/).

- **Build:** `node dev/games/path/build.mjs` after the kit is rebuilt. Inputs: `content/content.json`, `path/scenes.json`
  (our own scenes from a child's day, in order, each with its words, everyday first; the idea of scenes comes from the
  curriculum draft, which suggests words for some scenes via `suggestedBy`), `path/curriculum.json` (the draft's items
  matched to our dictionary by sense) and every game's `fit.js`. Output: `path/path.json`, including a `report`
  (words, how many get a meaning stone, verb share as a direction, review counts, words no game can show yet).
- **Order:** units are our scenes; a scene with fewer than three playable words opens the next unit.
  Up to four new words per sitting; a compound comes after its parts (Put It Together), parts pulled forward when needed.
- **A sitting:** warm-up (earlier words due on a 1/3/7/15-sitting schedule, in a game that can show them), teach
  (level 1), practice (new words with known words as fillers), then a syllable game for words whose meaning was
  shown; tone stones (Silly Parrot, the silly word is the tone partner) when both words of a same-speaker tone pair
  are known; a true-or-silly check ends each unit.
- **Games on the path** read `?path=&focus=&review=&level=` (and `pairs=` for tone stones); see `path/SPEC.md`.
  Opened from the path, the engine applies the lenient `path`/`pathTone` gate profiles and drops pronouns, particles
  and prefixes; single-voice games play Femi only.
- **Tests:** `node tools/devcheck/path_sweep.mjs` plays every game on real stones; `plays/path_page.js` and
  `plays/path_scroll.js` check the page. `tools/devcheck/all.sh` skips path-mode scripts.
- **What to record next:** `path/RECORD_NEXT.md`, ranked by what a recording unlocks (tone pairs, a compound's last part,
  everyday verbs, the day's words, re-records). `path/COVERAGE.md` is a reference map of the curriculum draft's items to
  our recordings, not a target.

## Recordings beyond the kit

Before calling a word silent, look for it in every collection we may use (our own sentences, OpenSLR 86, BibleTTS, FLEURS; kept in `~/Dev/tonecheck-models`). Visitors find the credits on `voices/`.

- `tools/lines/` chooses whole sentences → `content/lines.json`. Any game opened with `?say=sentences` can ask with them (`engine/lines.js`).
- `tools/bank/bank.py` (`find`, `align`, `pick`, `cut`, `check`) cuts words and sentences out of longer recordings → `content/bank.json`. Repeat `cut` and `check` until nothing is doubtful. Grade `tune` may be used in tone games, `word` only where the meaning is asked.
- `tools/bank/join.py` (`find`, `align`, `make`, `check`, `again`) puts together sentences nobody read whole (`joined: true`). For games only, never for a lesson page.
- Then run, in this order: `tools/bank/rows.mjs`, `tools/units/build.mjs`, `tools/topics/world.mjs`, `tools/topics/build.mjs`, `tools/lines/breeze.mjs`, `tools/weekly/build.mjs`.
- `breeze/?week=12` plays the sentences of that week's two classes.
