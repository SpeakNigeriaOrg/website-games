# Same Letters, Another Word: a small series

Four short films, drawn and animated by code in the page, about what tone does: somebody says one word, means another with the same letters, and
gets what they said. No video files: recordings and drawing code. One player plays them all; `?f=` says which.

| Page | Film | Words | Story |
|---|---|---|---|
| `films/tones/` | Same Letters, Another Word | mú / mu, gbá / gbà | An old man wants a drink and is thrown a ball |
| `films/tones/?f=come` | Come Back, Car! | wá / wà | A mother calls a car to her and it drives away, twice |
| `films/tones/?f=smile` | Smile, Please! | rín / rìn | A father is asked to smile for a photo and walks out of it |
| `films/tones/?f=room` | Where Does the Bed Go? | yàrá / yára | A boy is told where to put a mattress and runs in circles with it |

In the three newer films the word that was wrong at first comes back at the end where it is right.

| File | What it is |
|---|---|
| `films.js` | The list of films: title, words, shots, who is in it, which painted things it loads |
| `build.mjs` | Takes each film's words out of the kit into `film*.json`: spelling, English, recording, where the voice is, measured pitch. Run it after every kit rebuild; `--check` fails if one is out of date or a recording's tune is in doubt |
| `measure.py` | Measures the words that `content/melodies.json` does not have yet (wà, rín, yára) the same way, into `tunes.json`. Where their syllables begin and end was read by hand |
| `shots.js`, `shots-*.js` | A film's shots. `plan` sets the times from the lengths of the recordings; `make`, `act`, `draw` are the picture |
| `parts.js`, `pair.js` | What films share: the painted wall with a word and its voice, captions, small gestures; the two boards and the closing sign |
| `film.js` | The player: play, pause, replay, scrub, captions. `?t=12.5` opens at that second |
| `stage.js`, `sound.js`, `paint/` | Copied from `story/` and cut down. A picture is rebuilt and run forward to any moment, so scrubbing always shows the same thing. `paint/car.js`, `photo.js`, `room.js` belong to one film each |

**The voice line** is `content/melodies.json`: the pitch in the vowel, smoothed over three readings, in semitones. The three painted lines are the
middle values of this speaker's high, middle and low syllables across the kit. Between the lines the scale is straight; beyond them it is squeezed so
that the line stays on the board. The red dot waiting on the middle line and moving to the first reading is ours, not a measurement. In a word of two
syllables each vowel is a stroke of its own.

**A new film.** Its words go in `build.mjs`, its line in `films.js`, its shots in `shots-<name>.js`, its painted things in `paint/`.

**Swapping a recording.** Times come from the sound file when the page opens. If its length differs from the film's data, the voice is found by
loudness; run `build.mjs` (and `measure.py`, for the words it measures) for the right pitch line.

**As a video.** `window.__film = { start(), duration, done }` is what `tools/film/export.mjs` asks for:
`node tools/film/export.mjs "http://localhost:8000/films/tones/?f=come" --out /tmp/come.mp4` (`--size 1920x1080` for a wide one).

**Checks.** `tools/devcheck/plays/films_tones*.js`, one for each film: plays it to the end and compares each word heard with the word written.

**Reduced motion.** The same timeline and sound; the picture steps between chosen stills (`stills` in each shot).

**Not known.** Nobody has listened, and no speaker has seen them. The kit marks the sound quality of `gbà` as low and that of `gbá` as not measured;
both pass its tone checks. `sun` / `sùn` was left out because the kit's check hears another tone than the written one in `sun`, and `rà` / `rá`
because `rá` has no tone check and is another voice.
