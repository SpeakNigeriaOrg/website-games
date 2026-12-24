"""The tune of each verb in the lesson dev/games/verbtone/: said alone, and as said inside a recorded sentence.

  uv run --no-project --python 3.11 --with numpy --with praat-parselmouth python tools/melodies/verb_tunes.py [kit dir] [out file]

Pitch is measured as in build.py (same settings, a value every 20 ms). Heights are semitones from this voice's own middle: for words the
kit's middleHz, for sentences the middle of all its sentences, because running speech lies a little lower than single words.
Only the loud, voiced part of the verb is kept. Which verbs and sentences: WORDS and SENTENCES below, chosen by hand (lesson.js uses them).
Run it again when one of these recordings changes; lesson.js draws no tune for a recording this file did not measure."""
import json, pathlib, re, subprocess, sys
import numpy as np, parselmouth
KIT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'dev/games/content'); OUT = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else 'dev/games/verbtone/tunes.json'); RATE, STEP = 16000, 0.02
WORDS = ['ra_buy', 'fo_wash', 'wo_to_look', 'gba_to_take', 'ya_comb', 'nu_clean', 'mo_know']
# sentence id -> which token is the verb; from: where its vowel begins, when an n before it would be drawn too
SENTENCES = {'821658f5-0313-4811-b2c7-20dd5dae2fcb': (1, None), '3f396f3c-b5c2-4c69-9191-871487e7ed2c': (1, None), 'b30695a5-53c2-4933-8895-98d6ffc2deec': (4, None),
  '5b168451-5d40-4ca8-a682-5df659209ca0': (2, None), 'e0f62829-2044-4085-8500-46203ff8cfb3': (2, None), '2ad44fca-5551-4304-9046-93aea9033937': (2, None),
  '86384fcb-60e3-4fb6-8ec4-142fd7a3829c': (1, None), '9e5a34da-b113-49c9-9b38-af1a3e52f348': (3, None), 'cdf4ca65-b0cf-4cd5-aa44-559dd99702b2': (2, None),
  'd708b80d-63c8-475a-ac23-a266232caebf': (1, None), 'fb4d0ffa-f22d-4111-aaa4-0cbed31a201b': (1, 0.45)}
read = lambda f: json.loads((KIT / f).read_text(encoding='utf8'))
def f0(path):
    b = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(b, np.float32).astype(float); p = parselmouth.Sound(x, RATE).to_pitch_ac(time_step=0.01, pitch_floor=65, pitch_ceiling=450)
    t = np.arange(0, len(x) / RATE, STEP); w = int(RATE * STEP)
    return np.array([p.get_value_at_time(a) for a in t]), np.array([np.sqrt(np.mean(x[max(0, int(a * RATE) - w // 2):int(a * RATE) + w // 2] ** 2)) for a in t])
def tune(hz, loud, middle, a, b):
    """The longest voiced stretch between a and b seconds that is at least a fifth as loud as its loudest moment, without octave slips."""
    i, j = int(np.ceil(a / STEP)), min(len(hz), int(b / STEP) + 1); st = 12 * np.log2(hz[i:j] / middle); l = loud[i:j]; ok = ~np.isnan(st) & (l >= 0.2 * l.max()); m = np.median(st[ok]); ok &= np.abs(st - m) < 5
    best, start = (0, 0), None
    for k, v in enumerate([*ok, False]):
        if v and start is None: start = k
        if not v and start is not None:
            if k - start > best[1] - best[0]: best = (start, k)
            start = None
    k, z = best
    while z - k > 5 and abs(st[k] - st[k + 1]) > 2.5: k += 1  # a slip where the voice starts or stops
    while z - k > 5 and abs(st[z - 1] - st[z - 2]) > 2.5: z -= 1
    best = (k, z); return {'from': round((i + best[0]) * STEP, 2), 'pitch': [round(float(v), 1) for v in st[best[0]:best[1]]]}
words = {w['id']: w for w in read('content.json')['words']}; ex = {e['id']: e for e in read('examples.json')['examples']}; times = read('timings.json')['sentences']; mid = read('melodies.json')['middleHz']
people = {ex[i]['person'] for i in SENTENCES}
said = {p: float(np.nanmedian(np.concatenate([f0(KIT / e['audio'])[0] for e in ex.values() if e['person'] == p and e['releaseOk'] and not e['captureFault'] and e.get('audio')]))) for p in people}
out = {'note': 'Made by tools/melodies/verb_tunes.py. pitch: every stepS seconds, in semitones from the middle of this voice. from: seconds into the recording. speech: where the sound of a single word begins and ends.', 'stepS': STEP, 'sentenceMiddleHz': {p: round(v, 1) for p, v in said.items()}, 'words': {}, 'sentences': {}}
for i in WORDS:
    w = words[i]; hz, l = f0(KIT / w['audio']); on = np.flatnonzero(l > 0.1 * l.max()); a, b = on[0] * STEP, on[-1] * STEP
    out['words'][i] = {'audio': w['audio'], 'speech': [round(max(0, a - 0.05), 2), round(b + 0.07, 2)], **tune(hz, l, mid[w['person']], a, b)}
for i, (k, start) in SENTENCES.items():
    hz, l = f0(KIT / ex[i]['audio']); a, b, _ = times[i][k]; out['sentences'][i] = {'audio': ex[i]['audio'], 'verb': k, **tune(hz, l, said[ex[i]['person']], start or a, b)}
OUT.parent.mkdir(exist_ok=True); OUT.write_text(re.sub(r'\n {3,}|\n  (?=\})', ' ', json.dumps(out, ensure_ascii=False, indent=1)) + '\n', encoding='utf8')
