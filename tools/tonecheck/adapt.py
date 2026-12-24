"""Adapt the open-data models to our single words, keep every model, and score each word with models that never heard it.

  python adapt.py run <name> [--mode words|voice] [--epochs 16]     train, save, score, write manifest.json
  python adapt.py verify <name>                                     load the saved models again and recompute the scores

mode words: five folds by word (no recording of a test word, by anyone, in training). Two members: b1 with seed 0, b2 with seed 1.
mode voice: train on the main voice only, score everybody else; words they share are removed from training.

adapted/<name>/  <member>_fold<k>.pt   {'sd': weights}
                 heldout.pkl           log-probabilities of every held-out recording, per member
                 manifest.json         what went in (sha256), what was held out of each model, versions, scores"""
import sys, argparse, pickle, random, json, time, platform
import torch, numpy as np
from common import *; from model import *; from paths import *
MEMBERS = [('b1', 0), ('b2', 1)]; FOLDS = 5
INPUTS = {'raw.pkl': FEATURES, 'slow.pkl': FEATURES, 'slr.pkl': FEATURES, 'b1.pt': BASE, 'b2.pt': BASE}
take = lambda f: pickle.load(open(FEATURES / f, 'rb'))
med = lambda D: {p: float(np.median(np.concatenate([d[4][d[4] > 0] for d in D if d[1] == p]))) for p in {d[1] for d in D}}

def examples():
    """[(model input, labels, word, voice)]: normal takes, then slow ones; each kind compared with its own voice's middle pitch"""
    D, Q = take('raw.pkl'), take('slow.pkl'); r, rs = med(D), med(Q)
    X = [(assemble(d[3], d[4], r[d[1]]), d[2], d[0], d[1]) for d in D] + [(assemble(d[3], d[4], rs[d[1]]), d[2], d[0], d[1]) for d in Q]
    return X, len(D), dict(normal=r, slow=rs)

def folds(X):
    ws = sorted({x[2] for x in X}); random.Random(3).shuffle(ws); return [sorted(ws[f::FOLDS]) for f in range(FOLDS)]

def fit(tr, C, short, epochs):
    SR = C['ref']; n = Net(); n.load_state_dict(C['sd']); opt = torch.optim.AdamW(n.parameters(), 4e-4, weight_decay=.02); n.train()
    for ep in range(epochs):
        for g in opt.param_groups: g['lr'] = 4e-4 * (1 - ep / epochs) + 2e-5
        ix = list(range(len(tr))); random.shuffle(ix)
        for b in range(0, len(ix), 16):
            z = [(tr[i][0], tr[i][1]) for i in ix[b:b + 16]] + [(assemble(d[3], d[4], SR[d[1]]), labels(d[2])) for d in random.sample(short, 4)]
            z = [a for a in z if a[1]]; L = max(len(a) for a, _ in z); x = np.zeros((len(z), L, 43), np.float32)
            for i, (a, _) in enumerate(z):   # wrong reference pitch, room, noise, a different start
                a = a.copy(); a[:, 40] += 3 * random.gauss(0, .05); a[:, :40] += np.random.randn(1, 40) * .15 + np.random.randn(*a[:, :40].shape) * random.random() * .25
                q = random.randrange(34); a[:, q:q + random.randrange(7)] = 0; x[i, :len(a)] = a
            l = nn.functional.ctc_loss(n(torch.tensor(x)).transpose(0, 1), torch.cat([torch.tensor(tok(l)) for _, l in z]),
                                       torch.tensor([(len(a) + 1) // 2 for a, _ in z]), torch.tensor([len(l) for _, l in z]), zero_infinity=True)
            opt.zero_grad(); l.backward(); nn.utils.clip_grad_norm_(n.parameters(), 2.); opt.step()
    n.eval(); return n

def logp(n, X, ii):
    torch.backends.mkldnn.enabled = False
    with torch.no_grad(): r = {i: n(torch.tensor(X[i][0])[None])[0] for i in ii}
    torch.backends.mkldnn.enabled = True; return r

def fused_rows(P, use_slow=True):
    """{index of normal take: (voice, labels, scores)}; the slow take of the same word and voice adds its evidence when its syllables match"""
    D, Q = take('raw.pkl'), take('slow.pkl'); nD = len(D); sl = {(d[0], d[1]): nD + k for k, d in enumerate(Q)}; out = {}
    for i in sorted(i for i in P[0] if i < nD):
        a = score([p[i] for p in P], D[i][2]); j = sl.get((D[i][0], D[i][1]))
        if use_slow and j in P[0] and Q[j - nD][2] == D[i][2]: b = score([p[j] for p in P], D[i][2]); a = {k: a[k] + b[k] for k in a}
        out[i] = (D[i][1], D[i][2], a)
    return out

def summary(P):
    D = take('raw.pkl'); out = {}
    for kind, slow in (('both takes', True), ('normal take only', False)):
        rows = fused_rows(P, slow); out[kind] = dict(all=evaluate(list(rows.values())), notInSiteKit=evaluate([r for i, r in rows.items() if not D[i][5]]), inSiteKit=evaluate([r for i, r in rows.items() if D[i][5]]))
    return out

def show(s):
    for kind, groups in s.items():
        for g, by in groups.items():
            for v, r in by.items(): print(f"  {kind:17} {g:13} {v:7} {r['words']:4} words  first {r['first']:.1%}  pass@1% {r['pass@1%']:.1%}  pass@2% {r['pass@2%']:.1%}")

def run(name, mode, epochs):
    out = ADAPTED / name
    if (out / 'manifest.json').exists(): raise SystemExit(f'{out} exists; models are never overwritten, pick another name')
    ensure(out); torch.set_num_threads(THREADS); X, nD, refs = examples(); F = folds(X) if mode == 'words' else [None]; models = []; P = []; t0 = time.time()
    slr = take('slr.pkl')
    for base, seed in MEMBERS:
        random.seed(seed); np.random.seed(seed); torch.manual_seed(seed); torch.backends.mkldnn.enabled = True
        C = torch.load(BASE / f'{base}.pt'); short = [d for d in slr if d[1] not in C['held'] and len(d[4]) < 330]; p = {}
        for k, held in enumerate(F):
            if mode == 'words': te = set(held); tr = [x for x in X if x[2] not in te]; ii = [i for i, x in enumerate(X) if x[2] in te]
            else: ii = [i for i, x in enumerate(X) if x[3] != 'main']; tw = {X[i][2] for i in ii}; tr = [x for x in X if x[3] == 'main' and x[2] not in tw]
            n = fit(tr, C, short, epochs); p.update(logp(n, X, ii)); f = f'{base}_fold{k}.pt'; torch.save(dict(sd=n.state_dict()), out / f)
            models.append(dict(file=f, sha256=sha(out / f), base=base, seed=seed, fold=k, trainedOn=len(tr), scored=len(ii))); print(f, round((time.time() - t0) / 60, 1), 'min', flush=True)
        P.append(p)
    pickle.dump(P, open(out / 'heldout.pkl', 'wb')); s = summary(P); spelt = {}
    for d in take('raw.pkl') + take('slow.pkl'):
        if d[7]: spelt.setdefault(d[0], set()).add(U.normalize('NFC', d[7].replace(' ', '').lower()))
    (out / 'spellings.json').write_text(json.dumps({k: sorted(v) for k, v in sorted(spelt.items())}, ensure_ascii=False, indent=0))   # so check.py can pick models that never heard a word
    (out / 'manifest.json').write_text(json.dumps(dict(name=name, mode=mode, epochs=epochs, made=time.strftime('%Y-%m-%d'), minutes=round((time.time() - t0) / 60, 1),
        inputs={f: dict(sha256=sha(d / f)) for f, d in INPUTS.items()}, code={f: sha(HERE / f) for f in ('adapt.py', 'common.py', 'model.py')},
        versions=dict(python=platform.python_version(), torch=torch.__version__, numpy=np.__version__, machine=platform.machine(), threads=THREADS),
        takes=dict(normal=nD, slow=len(X) - nD), referenceHz=refs, heldOutWords=F if mode == 'words' else None, models=models, scores=s), ensure_ascii=False, indent=1)); show(s)

def verify(name):
    out = ADAPTED / name; m = json.loads((out / 'manifest.json').read_text()); torch.set_num_threads(THREADS); X, _, _ = examples(); bad = 0
    for f, v in m['inputs'].items():
        if sha(INPUTS[f] / f) != v['sha256']: bad += 1; print('input changed since training:', f)
    P = {}
    for e in m['models']:
        if sha(out / e['file']) != e['sha256']: bad += 1; print('model file changed:', e['file'])
        n = Net(); n.load_state_dict(torch.load(out / e['file'])['sd']); n.eval(); te = set(m['heldOutWords'][e['fold']]) if m['heldOutWords'] else None
        P.setdefault(e['base'], {}).update(logp(n, X, [i for i, x in enumerate(X) if (x[2] in te if te is not None else x[3] != 'main')]))
    s = summary(list(P.values())); show(s); same = json.loads(json.dumps(s)) == m['scores']
    print('saved models give the scores in the manifest' if same and not bad else 'DIFFERENT from the manifest'); return 0 if same and not bad else 1

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('what', choices=['run', 'verify']); a.add_argument('name'); a.add_argument('--mode', default='words', choices=['words', 'voice']); a.add_argument('--epochs', type=int, default=16); a = a.parse_args()
    sys.exit(verify(a.name) if a.what == 'verify' else run(a.name, a.mode, a.epochs))
