"""Turn the two policy numbers into thresholds and freeze them in thresholds.json.

  python calibrate.py <adapted run>                        refuses if thresholds.json exists
  python calibrate.py <adapted run> --replace "<why>"      next version, with the reason
  python calibrate.py <adapted run> --dry                  print only

confirm     a word is confirmed at this margin or more: at most 1% of spellings with one tone changed get there
contradict  a word is contradicted below this margin: at most 3% of our main voice's words fall there
Fixed data: the main voice's raw single words, each scored by models that never heard the word, and its raw sentences without a noted fault.
Nobody types a threshold. The rates beside them are for the same data; 'otherHalf' is what thresholds set on a random half of the recordings do on
the other half, averaged over 200 splits, and is the fairer number until a batch recorded after the freeze exists."""
import argparse, pickle, time
from adapt import fused_rows, take
from judge import *
WRONG_ACCEPTED, GOOD_STOPPED = .01, .03; FILE = HERE / 'thresholds.json'

def cut(M, F): return max(0., float(np.quantile(F, 1 - WRONG_ACCEPTED))), min(0., float(np.quantile(M, GOOD_STOPPED)))

def rates(g, M, F, H, c, x):
    return dict(goodConfirmed=np.mean(M >= c), goodContradicted=np.mean(M < x), recordingsContradicted=np.mean([any(M[g == k] < x) for k in np.unique(g)]) if len(g) < 5000 else None,
                wrongConfirmed=np.mean(F >= c), wrongContradicted=np.mean(F < x), highLowSwapContradicted=np.mean(F[H] < x))

def setting(rows):
    """rows: [(recording, written tones, scores)]"""
    ids, g = np.unique([r[0] for r in rows], return_inverse=True); M = np.array([margin(s, w) for _, w, s in rows]); P = [planted(s, w) for _, w, s in rows]
    gf = np.concatenate([[a] * len(p) for a, p in zip(g, P)]).astype(int); F = np.array([m for p in P for m, _ in p]); H = np.array([h for p in P for _, h in p]); c, x = cut(M, F)
    c, x = round(c, 2), round(x, 2); rng = np.random.default_rng(1); half = []
    for _ in range(200):
        a = rng.random(len(ids)) < .5; q, e = cut(M[a[g]], F[a[gf]]); b = ~a; half.append(rates(g[b[g]], M[b[g]], F[b[gf]], H[b[gf]], q, e))
    clean = lambda r: {k: round(float(v), 3) for k, v in r.items()}
    return dict(confirm=c, contradict=x, recordings=len(ids), words=len(rows), plantedErrors=len(F), rates=clean(rates(g, M, F, H, c, x)), otherHalf=clean({k: np.mean([h[k] for h in half]) for k in half[0]}))

def sentence_rows(nets):
    ok = {e['id'] for e in json.loads((KIT / 'examples.json').read_text())['examples'] if not e['checks']}; S = [s for s in take('sentences.pkl') if s[1] == 'main' and s[0] in ok]; ref = middle([s[4] for s in S]); out = []
    for i, _, text, mel, f0 in S:
        W = words(text); lps = logprobs(mel, f0, ref, nets)
        if fits(lps, sum(len(l) for _, l in W)): out += [(i, tuple(t for _, t in l), sc) for (_, l), sc in zip(W, in_place(lps, W)) if len(l) <= 5]
    return out, ref

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('run'); a.add_argument('--replace'); a.add_argument('--dry', action='store_true'); a = a.parse_args(); old = json.loads(FILE.read_text()) if FILE.exists() else None
    if old and not (a.replace or a.dry): raise SystemExit('thresholds.json is frozen. To change it: --replace "<why>", and have the change reviewed.')
    torch.set_num_threads(THREADS); D = ADAPTED / a.run; man = json.loads((D / 'manifest.json').read_text()); P = pickle.load(open(D / 'heldout.pkl', 'rb')); base = [BASE / 'b1.pt', BASE / 'b2.pt']
    sent, ref = sentence_rows(load_nets(base)); main = lambda rows: [(i, tuple(t for _, t in l), sc) for i, (v, l, sc) in rows.items() if v == 'main']
    prof = dict(main=dict(word=round(man['referenceHz']['normal']['main'], 1), slow=round(man['referenceHz']['slow']['main'], 1), sentence=round(ref, 1)))
    T = dict(version=(old['version'] if old else 0) + 1, frozen=time.strftime('%Y-%m-%d'), reason=a.replace or 'first frozen version', policy=dict(wrongAccepted=WRONG_ACCEPTED, goodStopped=GOOD_STOPPED), enrolled=['main'],
             input='recordings as captured; words up to 5 syllables in sentences', word=setting(main(fused_rows(P, False))), wordWithSlow=setting(main(fused_rows(P, True))), sentence=setting(sent),
             run=a.run, data={f: sha(FEATURES / f) for f in ('raw.pkl', 'slow.pkl', 'sentences.pkl')},
             models=dict(sentence=[dict(file=f'base/{f.name}', sha256=sha(f)) for f in base], word=[dict(file=f"adapted/{a.run}/{m['file']}", fold=m['fold'], sha256=m['sha256']) for m in man['models']]))
    for k in ('word', 'wordWithSlow', 'sentence'): print(k, json.dumps(T[k], indent=1))
    if not a.dry:
        (HOME / 'profiles.json').write_text(json.dumps(prof, indent=1)); FILE.write_text(json.dumps(T, indent=1, ensure_ascii=False) + '\n'); print('frozen as version', T['version'])
