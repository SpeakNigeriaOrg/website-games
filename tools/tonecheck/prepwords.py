"""Our own recordings, as captured, to features. Reads audio/raw/recordings.json (export_raw.mjs), writes features/:
  raw.pkl        normal takes  (word, voice role, labels, mel, f0, in the games?, take id, syllables)
  slow.pkl       slow takes, the same shape; a take kept only as clips is joined with 150 ms of silence between them
  sentences.pkl  sentences     (id, voice role, text, mel, f0)"""
import json, pickle, collections
import numpy as np
from common import *; from paths import *

def syllable_labels(syllables):
    """each written syllable should carry one tone; a bare n/m syllable is a mid syllabic nasal"""
    out = []; ok = True
    for s in syllables:
        a = labels(s) or ([(7, 1)] if s.strip().lower() in ('n', 'm') else [])
        ok &= len(a) == 1; out += a
    return out, ok

if __name__ == '__main__':
    ensure(FEATURES); X = json.loads((RAW / 'recordings.json').read_text()); role = voices(); who = lambda v: role.get(v, 'other')
    kit = {w['id'] for w in json.loads((REPO / 'public/content/content.json').read_text())['words']}
    normal, slow, odd = [], [], []
    for t in X['takes']:
        if not t['syllables']: continue
        lab, ok = syllable_labels(t['syllables'])
        if t['file']: a = load(RAW / t['file'])
        elif t['take'] == 2 and t.get('clips') and len(t['clips']) == len(t['syllables']) and all(t['clips']):
            a = np.concatenate([np.concatenate([load(RAW / c), np.zeros(2400, np.float32)]) for c in t['clips']])
        else: continue
        if t['take'] == 1 and not ok: odd.append(' '.join(t['syllables']))
        (normal if t['take'] == 1 else slow).append((t['wordId'], who(t['voice']), lab, *feats(a), t['wordId'] in kit, t['id'], ' '.join(t['syllables'])))
    sent = [(s['id'], who(s['voice']), s['text'], *feats(load(RAW / s['file']))) for s in X['sentences']]
    for name, rows in (('raw', normal), ('slow', slow), ('sentences', sent)):
        with open(FEATURES / f'{name}.pkl', 'wb') as f: pickle.dump(rows, f)
        print(name, len(rows), dict(collections.Counter(r[1] for r in rows)))
    print('syllables without exactly one vowel:', len(odd), odd[:12])
