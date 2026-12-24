"""The tune of the words that dev/games/content/melodies.json does not have yet (recordings that came after it was made), for build.mjs.

  uv run --no-project --python 3.11 --with numpy --with praat-parselmouth python dev/games/films/tones/measure.py

Pitch is measured exactly as in tools/melodies/build.py, in semitones from the same middle of the same voice. Where each syllable and its vowel
begin and end is read by hand from the loudness and the voicing, every 20 ms (SPANS); the kit has no such times for these recordings.
Writes tunes.json. Run it again when one of these recordings changes; build.mjs fails if the recording is another one."""
import json, pathlib, subprocess
import numpy as np, parselmouth
HERE = pathlib.Path(__file__).parent; KIT = HERE / '../../content'; RATE, STEP = 16000, 0.02
# id -> syllables: text, where it starts and ends, where its vowel starts and ends (seconds into the recording)
SPANS = {'wa_drive': [['wà', .16, .54, .26, .42]], 'rin_laugh': [['rín', .13, .68, .32, .62]], 'yara_hurry': [['yá', .04, .48, .22, .46], ['ra', .48, .66, .5, .61]]}
def f0(path):
    b = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(b, np.float32).astype(float); p = parselmouth.Sound(x, RATE).to_pitch_ac(time_step=0.01, pitch_floor=65, pitch_ceiling=450)
    return np.array([p.get_value_at_time(a) for a in np.arange(0, len(x) / RATE, STEP)])
kit = {w['id']: w for w in json.loads((KIT / 'content.json').read_text(encoding='utf8'))['words']}; mid = json.loads((KIT / 'melodies.json').read_text(encoding='utf8'))['middleHz']; out = {}
for i, S in SPANS.items():
    w = kit[i]; assert ''.join(s[0] for s in S) == w['display'], i; st = 12 * np.log2(f0(KIT / w['audio']) / mid[w['person']])
    out[i] = {'audio': w['audio'], 'syl': [{'text': t, 'startS': a, 'endS': b, 'vowelStartS': c, 'vowelEndS': d} for t, a, b, c, d in S], 'pitch': [None if np.isnan(v) or abs(v) > 14 else round(float(v), 1) for v in st]}
(HERE / 'tunes.json').write_text(json.dumps({'note': 'Made by measure.py. Do not edit.', 'stepS': STEP, 'words': out}, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf8')
print({k: [p for p in v['pitch'] if p is not None] for k, v in out.items()})
