"""A second opinion on the word timings of the project's own sentences, from a different method: the tone model
(tools/tonecheck, our own, trained on open recordings) finds the vowel of every syllable by itself, and each word is asked
whether all of its own vowels fall inside the stretch the word aligner gave it. Nobody listens to anything.
  python examples_check.py      after examples_timings.py; about a minute, no word aligner needed
Reads results/examples.json, dev/games/content/examples.json and the mp3 files. Writes results/example-checks.json, per sentence:
  sha     the mp3's hash, so tools/kit/timings.mjs can tell when a recording changed after it was timed
  words   per word: inside (true, false, or null when the word has no vowel to look for), alone (no other word's vowel falls in
          the stretch), edge (how many dB the sound drops
          at the word's start and at its end; 99 at the ends of the sentence)
Needs b1.pt and b2.pt: $TONECHECK_MODELS/base (default ~/Dev/tonecheck-models/base)."""
import sys, os, json, hashlib, collections as C
from pathlib import Path
import numpy as np, torch
from lib import *
sys.path.insert(0, os.path.join(REPO, 'tools', 'tonecheck'))
from common import feats, assemble, labels, tok
from model import Net

HERE = os.path.dirname(os.path.abspath(__file__)); BASE = Path(os.environ.get('TONECHECK_MODELS', Path.home() / 'Dev/tonecheck-models')) / 'base'
SLACK = .03
tm = lambda f: f * .01 + .0125
fr = lambda t, n: int(np.clip(round((t - .0125) / .01), 0, n - 1))

if __name__ == '__main__':
    torch.set_num_threads(3); nets = []
    for f in ('b1.pt', 'b2.pt'): m = Net(); m.load_state_dict(torch.load(BASE / f)['sd']); m.eval(); nets.append(m)
    timed = json.load(open(os.path.join(HERE, 'results/examples.json'), encoding='utf8'))['sentences']
    who = {e['id']: e['person'] for e in json.load(open(os.path.join(KIT, 'examples.json'), encoding='utf8'))['examples']}
    F = {}
    for i, s in timed.items():
        p = os.path.join(KIT, s['audio']); x = load(p); F[i] = (hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16], energy_db(x), *feats(x))
    pitch = C.defaultdict(list)
    for i, (_, _, _, f0) in F.items(): pitch[who.get(i)].append(f0[f0 > 0])
    ref = {w: float(np.median(np.concatenate(v))) for w, v in pitch.items()}
    out = {}; tally = C.defaultdict(C.Counter); ctrl = C.Counter()
    for i, s in timed.items():
        sha, e, mel, f0 = F[i]; W = s['words']; n = len(e); lab, own = [], []
        for k, w in enumerate(W): l = labels(w['t']); lab += l; own += [k] * len(l)
        with torch.no_grad(): lp = sum(m(torch.tensor(assemble(mel, f0, ref[who.get(i)]))[None])[0] for m in nets).numpy() / len(nets)
        at = C.defaultdict(list)
        if lab and len(lp) > 2 * len(lab):
            y = tok(lab)
            for k, (a, b) in enumerate(viterbi(lp, y)): at[own[k]].append(tm(2 * (a + int(np.argmax(lp[a:b + 1, y[k]]))) + 1))
        def edge(t):
            c = fr(t, n); return round(float(min(e[max(0, c - 15):c].max(initial=-99), e[c:c + 15].max(initial=-99)) - e[max(0, c - 1):c + 2].min()), 1)
        L = np.array([0] + [max(1, len(letters(w['t']))) for w in W], float).cumsum(); L = W[0]['start'] + (W[-1]['end'] - W[0]['start']) * L / L[-1]
        rows = []
        for k, w in enumerate(W):
            inside = all(w['start'] - SLACK <= t <= w['end'] + SLACK for t in at[k]) if at[k] else None
            alone = not any(w['start'] + SLACK < t < w['end'] - SLACK for j in at if j != k for t in at[j])
            rows.append(dict(inside=inside, alone=alone, edge=[99 if k == 0 else edge(w['start']), 99 if k == len(W) - 1 else edge(w['end'])]))
            if inside is not None:
                tally[min(9, int(w['p'] * 10))][inside] += 1; ctrl[all(L[k] - SLACK <= t <= L[k + 1] + SLACK for t in at[k])] += 1
        out[i] = dict(sha=sha, words=rows)
    json.dump(dict(note='Made by examples_check.py. inside: the word\'s own vowels, found by the tone model, fall inside its stretch.', sentences=out), open(os.path.join(HERE, 'results/example-checks.json'), 'w'), indent=0)
    pc = lambda c: f"{c[True]}/{sum(c.values())} = {c[True] / max(1, sum(c.values())):.1%}"
    add = lambda ks: sum((tally[k] for k in ks), C.Counter())
    print('all words', pc(add(range(10))), '| lowest letter p >= 0.5:', pc(add(range(5, 10))), '| under 0.5:', pc(add(range(5))), '| no aligner, time shared out by letters:', pc(ctrl))
    for k in range(10): print(f'  p {k / 10:.1f}-{(k + 1) / 10:.1f}', pc(tally[k]))
