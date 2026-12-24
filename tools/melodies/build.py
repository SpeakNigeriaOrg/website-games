"""The tune of every word: the teacher's own pitch, measured from the kit's recordings, for games that draw or play it.

  uv run --no-project --python 3.11 --with numpy --with praat-parselmouth python tools/melodies/build.py [kit dir]

Reads <kit>/content.json and its mp3s, writes <kit>/melodies.json:
  { stepS, words: { <id>: { pitch: [semitones from the speaker's middle pitch, or null where unvoiced], syl: [[text, tone, startS, endS, level]] } } }
Needs ffmpeg. A word is left out when its syllable spans are not trusted (alignStatus) or a syllable has no measurable pitch.
`clear` is true when the word's measured tune also agrees with its written tones: every high above every low by 2 semitones
or more, and no mid outside them. It says the tune can be copied by ear, and is not a verdict on the speaker or the spelling.
"""
import json, subprocess, sys, unicodedata, pathlib
import numpy as np, parselmouth
KIT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'dev/games/content'); RATE, STEP = 16000, 0.02

def tone(s):
    d = unicodedata.normalize('NFD', s); return 'high' if '\u0301' in d else 'low' if '\u0300' in d else 'mid'
def f0(path):
    b = subprocess.run(['ffmpeg','-nostdin','-v','error','-i',str(path),'-ac','1','-ar',str(RATE),'-f','f32le','-'], capture_output=True, check=True).stdout
    x = np.frombuffer(b, np.float32).astype(float); p = parselmouth.Sound(x, RATE).to_pitch_ac(time_step=0.01, pitch_floor=65, pitch_ceiling=450)
    t = np.arange(0, len(x)/RATE, STEP); v = np.array([p.get_value_at_time(a) for a in t]); return t, v

words = json.loads((KIT/'content.json').read_text(encoding='utf8'))['words']
tracks = {w['id']: f0(KIT/w['audio']) for w in words}
middle = {}
for p in {w['person'] for w in words}:
    a = np.concatenate([tracks[w['id']][1] for w in words if w['person'] == p]); middle[p] = float(np.nanmedian(a))
out, why = {}, {}
for w in words:
    if w['alignStatus'] != 'ok' or not w['naturalSyllables']: why['no trusted syllable spans'] = why.get('no trusted syllable spans', 0)+1; continue
    t, hz = tracks[w['id']]; st = 12*np.log2(hz/middle[w['person']]); st[np.abs(st) > 14] = np.nan
    syl = []
    for s in w['naturalSyllables']:
        a, b = s['startS'], s['endS']; m = (t >= a) & (t <= b) & ~np.isnan(st)
        if m.sum() < 2: syl = None; break
        # the tone lives late in the syllable: its level is read from the second half of its voiced part
        q = st[m]; syl.append([s['text'], tone(s['text']), round(a, 3), round(b, 3), round(float(np.median(q[len(q)//3:])), 2)])
    if not syl: why['a syllable has no pitch'] = why.get('a syllable has no pitch', 0)+1; continue
    L = lambda k: [s[4] for s in syl if s[1] == k]
    H, M, B = L('high'), L('mid'), L('low')
    clear = (not H or not B or min(H)-max(B) >= 2) and (not H or not M or min(H) > max(M)-.5) and (not M or not B or min(M) > max(B)-.5)
    out[w['id']] = {'clear': bool(clear), 'pitch': [None if np.isnan(v) else round(float(v), 1) for v in st], 'syl': syl}
(KIT/'melodies.json').write_text(json.dumps({'stepS': STEP, 'middleHz': {k: round(v, 1) for k, v in middle.items()}, 'words': out}, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
print(len(out), 'tunes;', sum(o['clear'] for o in out.values()), 'clear; left out:', why)
