# tonecheck: does a recording carry the tones it is written with?

A small network reads a recording's pitch and sound and scores the written tones against every other tone pattern the same syllables
could have. The result is a margin per word: how far the written tones are ahead of the best others, or behind them.

```
PY=~/Dev/tonecheck-models/.venv/bin/python
$PY tools/tonecheck/check.py word.wav --text "ọ̀pọ̀lọ́" --slow slow.wav --voice main
$PY tools/tonecheck/check.py sentence.webm --text "Ajá ń sùn" --voice main
$PY tools/tonecheck/check.py folder/ --voice main --json        # a .txt beside each recording, or folder/manifest.json
$PY tools/tonecheck/tests/test_check.py                         # seconds; no models or recordings needed
```

| Verdict | Meaning |
|---|---|
| confirmed | the written tones win clearly |
| contradicted | other tones win clearly. The sound and the spelling differ; the checker can't say which is wrong |
| undecided | neither. Most good sentences end up here: for sentences this is an alarm, not a pass |
| unverified | the voice isn't enrolled. Margins are shown, nothing is passed or refused. Only the main voice is enrolled |
| not scored | no vowels, digits, too short, unreadable |

A single word is judged by a pair of models that never heard it. In a sentence each word is judged in place: its tones are varied while the
rest stays as written. The model's own best path gives the time of each syllable, so no outside aligner is needed.
It does not check that the right words were said; it assumes the text and looks only at tone.

## What is where

Models, recordings and prepared data live outside git in `TONECHECK_HOME` (default `~/Dev/tonecheck-models`); `paths.py` is the only file that
knows the layout. `TONECHECK_THREADS` (default 3) limits the processor use.

| In `TONECHECK_HOME` | What | If it is lost |
|---|---|---|
| `base/b1.pt`, `b2.pt` | trained on open recordings only; judge sentences | hours of downloads and training; the result will differ slightly |
| `adapted/<run>/` | ten models adapted to our single words, with `manifest.json`: inputs and models by sha256, seeds, words held out of each, versions, scores | `adapt.py run` |
| `features/` | `slr.pkl` (OpenSLR 86), `raw.pkl`, `slow.pkl`, `sentences.pkl` (ours), `e1.pkl` | `prep.py`, `prepwords.py`, the experiment |
| `audio/raw/` | our recordings as captured | `export_raw.mjs` |
| `voices.json` | which voice label is "main", "second" | by hand; without it every voice is "other" |
| `profiles.json` | the main voice's middle pitch for words, slow takes and sentences | `calibrate.py` |
| `runs/`, `private/` | experiment results, verdicts on individual recordings | |

There is one copy, on one machine. A second is still to be made.
Not kept: the prepared FLEURS and BibleTTS features (`more.pkl`). They are needed only to train `base/` again.

## Thresholds

`thresholds.json` is frozen. `calibrate.py` writes it from two policy numbers (1% of wrong tones may be confirmed, 3% of good words may be
contradicted) and refuses to overwrite it without a reason. It names the models by hash, and `check.py` refuses any others.

Version 1 (2026-12-22), on the main voice's raw recordings:

| | Confirmed from | Contradicted below | Good words confirmed | Good words contradicted | One tone wrong: confirmed | One tone wrong: contradicted | High and low swapped: contradicted |
|---|---:|---:|---:|---:|---:|---:|---:|
| Single word, normal take (363) | +1.22 | −3.84 | 53% | 3.0% | 1.0% | 55% | 76% |
| Single word with its slow take (363) | +1.93 | −4.77 | 67% | 3.0% | 1.0% | 79% | 93% |
| Words in 292 sentences (1,651) | +1.40 | −2.83 | 46% | 3.0% | 1.0% | 50% | 64% |

These are the rates on the data the thresholds were set on. Setting them on half the recordings and testing on the other half gives nearly the
same (3.5% instead of 3.0% of good single words contradicted; no change for sentences). 3% of words means 15% of good sentences, about one in seven, contain a
contradicted word. The real test is a batch recorded after the freeze.

## Results

Run `words-2026-12-22`. Every word is scored by models that never heard any recording of that word. "First" = the written tones beat every
alternative. "Before" is the earlier run, whose models were thrown away.

| | Words | Before, both takes | Now, both takes (95% range) | Now, normal take only |
|---|---:|---:|---:|---:|
| Main voice, the words the November model could score | 198 | 87% | 84% (79 to 89) | 70% |
| Main voice, newer words | 109 | 92% | 91% (85 to 95) | 75% |
| Main voice, all from the earlier run | 356 | 87% | 84% (81 to 88) | 71% |
| Second voice | 48 | 48% | 48% (33 to 63) | 46% |

The same within chance: the seeds of the lost run weren't recorded, and margins of the two runs correlate at 0.96. The new figures are the ones to quote.
`adapt.py verify words-2026-12-22` reloads the ten files and gets the manifest's scores exactly.

The slow take is worth about 14 points, and sentences have none. The models still prefer other tones on about one good word in six.

## Does our sound clean-up hurt? (`experiments/e1_raw_vs_clean.py`)

Hardly. The same 292 sentences (1,651 words) and the same open-data models, as captured and as cleaned (de-reverberation, noise removal, levelling, mp3):

| Written tones first | Cleaned | As captured | Difference (95% range) |
|---|---:|---:|---:|
| Sentences | 70.6% | 72.8% | +2.2 points (+0.5 to +4.0) |
| Sentences, raw cut to the same stretch as the cleaned file | 70.6% | 71.5% | +0.9 (−0.7 to +2.6) |
| Single words, normal take (307 recordings) | 65.7% | 60.8% | −5.0 (−8.3 to −1.6) |

The specification asked for 5 points before changing anything, so the repair chain stays. The checker reads recordings as captured anyway: that's what
the adapted models learned from, and with those models raw sentences do 5.3 points better than cleaned ones (72.4% against 67.1%). Part of that is simply
because they were trained on raw sound, so it doesn't count as evidence against the clean-up.

So most of the gap to unheard open voices has another cause. `experiments/e1_other_suspects.py`, on 700 of their recordings:

- 81.4% of their words, and 80.6% when the sentence itself wasn't in the OpenSLR training part. Having heard the sentence from others explains about a point.
- The gap is there at every length and widest at three syllables: about 65% for them, 42% for our raw sentences.
- Speaking rate doesn't explain it: ours are slower, and score below theirs at 4 to 6 syllables a second.

Left to test: a gap in this voice or its microphone, and spellings that differ from what was said (the open recordings were read from a fixed script).

## Whole sentences on open recordings (`sent.py`, `sentreport.py`, December 2026, not run again)

OpenSLR 86 sentences, each scored by a model trained without that speaker and without that sentence (4 folds, 36 voices, 2,560 recordings):
the written tone beats the other two on 80% of syllables, and beats its opposite (high against low) on 91%. A whole sentence of 6-8
syllables is ranked first only 27% of the time.

## What these numbers do not say

- They compare the sound with the spelling. A word the speaker always says differently from the dictionary looks like the model's error.
- A planted error is a changed spelling, not a wrong recording.
- The second voice's score is too low to use, and 48 words are too few to learn from. Don't pass or reject its takes by this.

## Data and credit

- `base/`, 261,000 labelled syllables: [OpenSLR 86](https://www.openslr.org/86/) (CC BY-SA 4.0; 36 speakers),
  [FLEURS](https://huggingface.co/datasets/google/fleurs) yo_ng (CC BY 4.0), and part of [BibleTTS](https://www.openslr.org/129/) Yoruba (CC BY-SA 4.0).
  Sentences with too few tone marks, foreign words or digits are left out (`prep2.py`). Credit all three, and take advice before publishing models trained on them.
- Not used: ÌròyìnSpeech. Its licence is disputed (first CC BY, later described as non-commercial).
- Adaptation: our own single words, normal and slow takes, as captured.

## Order

Setup: `uv venv ~/Dev/tonecheck-models/.venv --python 3.14`, then `uv pip install --python ~/Dev/tonecheck-models/.venv/bin/python -r tools/tonecheck/requirements.txt`. ffmpeg must be installed.

1. New recordings: `node export_raw.mjs` (reads the dictionary database, read-only), `prepwords.py`.
2. New models: `adapt.py run <name>`, `adapt.py verify <name>`, `calibrate.py <name> --replace "<why>"`, `decide.py` for the file `tools/kit/add_recordings.mjs` reads.
3. The open-data models, rarely: corpora under `corpora/`, `prep.py`, `prep2.py`, `train_big.py 1 <epochs> <threads>`, again with 2. They land in `retrained/`, never over `base/`.
