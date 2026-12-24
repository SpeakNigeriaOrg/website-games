# stitchbench: which sentence frames can be built from single-word recordings?

Builds sentences from kit clips exactly as `dev/games/engine/sentence.js` does (aligned spans, 40 ms lead, 80 ms tail, 55 ms gap,
the hand-measured `ń` stretch) and measures them against whole natural recordings of the same words. Findings and limits:
`plan/prototypes/stitch-bench.md`.

    /path/to/venv/bin/python tools/stitchbench/bench.py      # one process, two threads; about 2.5 min of CPU, 3 to 6 min on a busy laptop
    open tools/stitchbench/out/listen.html                   # hear stitched next to natural, frame by frame

Needs: Python with numpy, torch, praat-parselmouth; ffmpeg; the tone models `b1.pt`, `b2.pt` (in `tools/tonecheck`) and, for the
OpenSLR 86 parts, the four held-out-voice models `s0.pt` to `s3.pt` and the feature file `slr.pkl` made by `tools/tonecheck/prep.py`
and `sent.py` (`TONE_DIR`, `SLR_PKL`; they are not in git). `dev/games/content/examples.json` and its `ex-*.mp3` must exist.

| File | What it is |
|---|---|
| `sb.py` | Stitching (a copy of the engine's rules), and one measurement used for every recording: vowel positions from the tone model's best path, pitch per syllable, the join between words, the model's reading of each tone |
| `frames.py` | The ten frames, the kit words for each slot, the "makes sense" rules, and the examples to render |
| `bench.py` | The run: noise floors, joins by kind, low verbs, frames, the cut-opening trial (ten by hand, then every opening the examples allow), and cross-checks that do not lean on the tone model |
| `verdicts.json` | The verdict per frame shown on the listening page (written by hand from the numbers) |
| `listen.py` | Writes `out/listen.html` |
| `out/` | `results.json`, `report.txt`, `listen.html`; `*.wav` are not committed (they include the project's example recordings) |

OpenSLR 86 (Google, CC BY-SA 4.0, https://www.openslr.org/86/) is read for measurement only; no audio from it is written to `out/`.
