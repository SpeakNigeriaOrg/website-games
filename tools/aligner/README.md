# aligner: where each written word falls in a recorded sentence

A pilot, not a pipeline. It runs a forced aligner over open Yorùbá sentence recordings and measures, with no listening,
what the word timings are good for: clipping single words out (mostly not), lighting words as a sentence plays (yes),
and "hear it in the wild" (yes). The write-up with the numbers is `plan/prototypes/aligner-pilot.md`.

Nothing here writes into `dev/games`, and no audio is cut or shipped. Outputs go to a scratch folder (`OUT` in `lib.py`,
or set `ALIGNER_SCRATCH`).

| File | What it does |
|---|---|
| `lib.py` | Text handling (NFC, tone marks kept for matching, stripped only for the aligner), the MMS_FA aligner with a small CTC best-path search, energy track, cut points between words |
| `align.py` | Aligns every OpenSLR 86 recording at word and letter level -> `slr_words.jsonl`. One process; resumable; shuffled so a run cut short is a random sample |
| `features.py` | Pitch and mel features for every recording, in the format `tools/tonecheck/prep.py` writes -> `tone/slr.pkl` in the scratch folder |
| `measure.py` | Boundary checks, two-readings agreement, kit-word tokens, tone scoring of each clipped span with `tools/tonecheck`, first-vowel survival, yield under stated gates, sentence screen, "in the wild" index -> `report.json`, `words.json`, `tokens.jsonl`, `wild.json` |
| `suit.py` | The child-suitability keyword list: exact tiers A and B, and a loose tier C that catches other spellings and fused forms |
| `timings.py` | Word timings for the sentences `dev/games/home` and `dev/games/okada` already play -> `karaoke/home.json`, `karaoke/okada.json`, and `karaoke-data.js` here |
| `examples_timings.py` | The same for the project's own 320 example sentences (`dev/games/content/examples.json`) -> `karaoke/examples.json`, and thirty of them in `karaoke-examples.js` here |
| `examples_check.py` | A second opinion on `examples.json` from our own tone model (are each word's vowels inside its stretch?), the depth of the cuts, and each file's hash -> `results/example-checks.json`. Then `node tools/kit/timings.mjs` makes `dev/games/content/timings.json`, which the games read |
| `karaoke.html` | Open it in a browser (double-click). Tap a sentence to follow the words; tap one word to hear only its span; "Clean, then wild" plays the kit's single word, then the sentence |
| `selftest.mjs` | Headless Chrome check of `karaoke.html` at phone size: words light in order, a single word stops at its end, rapid presses, a second press stops, keyboard, missing sound files, reduced motion. Exits 1 on a failure |

## Results kept here

`results/` holds the small outputs of the run of 22 December 2026, written there by `measure.py`, `timings.py` and
`examples_timings.py` themselves (the big token table stays in the scratch folder) so they outlive it:
`report.json` (every number in the write-up), `words.json` (per kit word and per curriculum word: tokens, positions, durations,
gate failures, clips passing), `home.json` and `okada.json` (word timings for the sentences those two games play),
`examples.json` (word timings for the project's own 320 example sentences) and `wild.json` (for 144 kit words, the short
suitable open sentences that contain them, with word timings in the original wav). No audio.

## Run

```
V=<venv with torch, torchaudio, numpy, parselmouth>/bin/python
$V tools/aligner/align.py              # 21 minutes for 4 hours of audio on an Apple GPU (ALIGNER_DEVICE=cpu is about ten times slower)
$V tools/aligner/features.py           # 3 minutes, three workers
$V tools/aligner/measure.py            # 1.5 minutes
$V tools/aligner/timings.py            # 20 seconds
$V tools/aligner/examples_timings.py   # 40 seconds
$V tools/aligner/examples_check.py     # a minute; needs only ~/Dev/tonecheck-models/base, not the word aligner
node tools/kit/timings.mjs             # dev/games/content/timings.json; build_kit.mjs runs this one by itself
node tools/kit/link_sentences.mjs      # lets new sentences into play: until they are measured they are held (tools/kit/opening.mjs)
node tools/aligner/selftest.mjs [width height]   # two separate numbers; SHOTS=<folder> keeps the screenshots
```

`measure.py` needs `slr.pkl` (from `features.py`) and `b1.pt`, `b2.pt` (copy them from `tools/tonecheck/`) in `<scratch>/tone/`.
If `sbase.pt` and `s0.pt` to `s3.pt` are there too (see `tools/tonecheck/README.md`; they need FLEURS and BibleTTS to rebuild), it
also reports a second tone score from models that never heard the speaker, and uses `sbase.pt` for the syllable cross-check.

**The scratch folder does not survive a restart.** It was emptied once during this pilot. To rebuild from nothing: make a venv
(`torch torchaudio numpy praat-parselmouth`), fetch `line_index_female.tsv`, `line_index_male.tsv`, `yo_ng_female.zip` and
`yo_ng_male.zip` from https://www.openslr.org/resources/86/ into `<scratch>/slr86/` (unzip into `f/` and `m/`; 0.9 GB), and let
`align.py` fetch the model (1.26 GB) into `<scratch>/aligner/models/`. About 45 minutes in all. The run is deterministic:
the rebuilt `karaoke-data.js` was byte-identical to the first one.

## Licences and credit

- **Sentences and their text:** OpenSLR 86, "Crowdsourced high-quality Yoruba speech data set" (Google), https://www.openslr.org/86/,
  CC BY-SA 4.0. Timings derived from them are published here under the same licence. `karaoke-data.js` quotes sentence text
  from that corpus and carries the credit.
- **Aligner:** torchaudio's `MMS_FA` bundle, weights from Meta's Massively Multilingual Speech project, **CC BY-NC 4.0**.
  The 1.26 GB file is downloaded to the scratch folder, not kept in the repository. It is used to measure and to produce
  timings; it is not shipped. If timings are ever produced for a commercial product, take advice on whether a
  non-commercial model may be used for that, or train a small aligner on the open corpora instead.
- **Tone model:** `tools/tonecheck` (see its README for the corpora it learned from).
