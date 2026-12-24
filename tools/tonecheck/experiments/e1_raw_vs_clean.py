"""E1 of plan/spec/sentences-and-recordings.md 8.6: does our sound clean-up make tones harder to read?

  python experiments/e1_raw_vs_clean.py [--adapted <run>]

The same sentences, the same models, three versions of the sound:
  cleaned   the file the games play (de-reverberation and noise removal on most, trimmed, levelled, mp3)
  raw       the recording as captured
  cut       the raw recording cut to the same stretch as the cleaned one, so that only the clean-up differs
and the same comparison for single words. Differences are paired; the ranges resample whole sentences.
Writes runs/e1.json (ids and numbers: stays outside git). Prints totals only."""
import sys, pathlib, argparse, collections, pickle; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from judge import *
torch.set_num_threads(THREADS)

def same_stretch(raw, clean):
    """the part of raw that clean was made from, found by cross-correlation; and how well they match there"""
    n = 1 << int(np.ceil(np.log2(len(raw) + len(clean)))); c = np.fft.irfft(np.fft.rfft(raw, n) * np.conj(np.fft.rfft(clean, n)), n)
    lag = int(np.argmax(np.abs(c))); lag = lag - n if lag > n // 2 else lag; a, b = max(0, lag), min(len(raw), lag + len(clean)); y = clean[a - lag:b - lag]
    return raw[a:b], float(abs(np.dot(raw[a:b], y)) / (np.linalg.norm(raw[a:b]) * np.linalg.norm(y) + 1e-9))

def versions(raw, clean): cut, r = same_stretch(raw, clean); return dict(cleaned=feats(clean), raw=feats(raw), cut=feats(cut)), r

def prepare():
    f = FEATURES / 'e1.pkl'; key = (sha(RAW / 'recordings.json'), sha(KIT / 'examples.json'))
    if f.exists():
        got = pickle.load(open(f, 'rb'))
        if got['key'] == key: return got
    X = json.loads((RAW / 'recordings.json').read_text()); role = voices(); ex = {e['id']: e for e in json.loads((KIT / 'examples.json').read_text())['examples']}; S = []; W = []
    for s in X['sentences']:
        e = ex[s['id']]
        if role.get(s['voice']) != 'main' or e['checks'] or not e['audio']: continue
        v, r = versions(load(RAW / s['file']), load(KIT / e['audio'])); S.append(dict(id=s['id'], text=e['display'], repair=e['repair'], at=s['at'], match=r, **v))
    takes = {t['id']: t for t in X['takes'] if t['take'] == 1 and t['file']}
    for w in json.loads((KIT / 'content.json').read_text())['words']:
        t = takes.get(pathlib.Path(w['audio'] or '').stem)
        if not t or role.get(t['voice']) != 'main' or w['display'].endswith('-'): continue
        v, r = versions(load(RAW / t['file']), load(KIT / w['audio'])); W.append(dict(id=t['id'], text=w['display'], repair=w['repair'], at=t['at'], match=r, **v))
    got = dict(key=key, sentences=S, words=W); pickle.dump(got, open(f, 'wb')); return got

def run(items, nets):
    """per version: {(item, word number): (written, margin, scores)}; only words every version could score"""
    out = {}
    for ver in ('cleaned', 'raw', 'cut'):
        ref = middle([s[ver][1] for s in items]); out[ver] = {}
        for s in items:
            W = words(s['text']); lab = [x for _, l in W for x in l]; lps = logprobs(*s[ver], ref, nets)
            if not fits(lps, len(lab)): continue
            for k, ((w, l), sc) in enumerate(zip(W, in_place(lps, W))):
                if len(l) <= 5: a = tuple(t for _, t in l); out[ver][s['id'], k] = (a, margin(sc, a), sc)
    both = set.intersection(*(set(v) for v in out.values())); return {v: {k: out[v][k] for k in sorted(both)} for v in out}

def report(name, items, nets, log):
    R = run(items, nets); keys = list(R['raw']); g = [k[0] for k in keys]; first = {v: np.array([R[v][k][1] > 0 for k in keys], float) for v in R}; info = {s['id']: s for s in items}
    r = dict(items=len(set(g)), words=len(keys), first={v: interval(first[v], g) for v in R}, meanMargin={v: float(np.mean([R[v][k][1] for k in keys])) for v in R}, gain={}, changed={}, byRepair={}, bySession={})
    pct = lambda t: f'{t[0]:.1%} ({t[1]:.1%} to {t[2]:.1%})'; pts = lambda t: f'{100 * t[0]:+.1f} points ({100 * t[1]:+.1f} to {100 * t[2]:+.1f})'
    print(f"\n## {name}: {r['items']} recordings, {r['words']} words"); [print(f'  written tones first, {v:8}', pct(r['first'][v]), ' mean margin', round(r['meanMargin'][v], 2)) for v in R]
    for v in ('raw', 'cut'):
        d = first[v] - first['cleaned']; r['gain'][v] = interval(d, g); r['changed'][v] = [int((d > 0).sum()), int((d < 0).sum())]
        m = np.array([R[v][k][1] - R['cleaned'][k][1] for k in keys]); r['gain'][v + ' margin'] = interval(m, g)
        print(f'  {v} against cleaned', pts(r['gain'][v]), f"; {r['changed'][v][0]} words gained, {r['changed'][v][1]} lost; margin {m.mean():+.2f}")
        for field, key in (('byRepair', lambda s: str(s['repair'])), ('bySession', lambda s: 'browser processing off' if s['at'] >= '2026-11-13' else 'browser processing on')):
            for part in sorted({key(s) for s in items}):
                q = np.array([key(info[x]) == part for x in g])
                if q.sum() >= 40: r[field][f'{part} / {v}'] = [int(q.sum()), float(first['cleaned'][q].mean()), *interval(d[q], np.array(g)[q])]; print(f'     {part:24} {int(q.sum()):5} words, cleaned {first["cleaned"][q].mean():.1%}, {v}', pts(r[field][f'{part} / {v}'][2:]))
    log[name] = r; return R

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('--adapted'); a = a.parse_args(); D = prepare(); log = {}; ensure(RUNS)
    for k in ('sentences', 'words'): m = np.array([s['match'] for s in D[k]]); print(k, len(D[k]), 'raw and cleaned found to be the same recording: median correlation', round(float(np.median(m)), 2), ', lowest', round(float(m.min()), 2))
    base = [BASE / 'b1.pt', BASE / 'b2.pt']; nets = load_nets(base); report('sentences, open-data models', D['sentences'], nets, log); report('single words, open-data models', D['words'], nets, log); files = list(base)
    if a.adapted: ad = sorted((ADAPTED / a.adapted).glob('*_fold*.pt')); files += ad; report('sentences, models adapted to our raw single words', D['sentences'], load_nets(ad), log)
    (RUNS / 'e1.json').write_text(json.dumps(dict(models={f.name: sha(f) for f in files}, results=log), indent=1))
