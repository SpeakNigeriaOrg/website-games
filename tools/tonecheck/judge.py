"""Scoring shared by check.py, calibrate.py and the experiments: written tones against every other tone pattern, word by word.

A word inside a sentence is scored in place: its tones are varied, every other word stays as written, and the whole recording is explained
each time. The best path through the model's output says where each syllable falls. No outside aligner is needed."""
import itertools, re, json
import numpy as np
from common import *; from model import *; from paths import *
nfc = lambda s: U.normalize('NFC', s); T3 = 'HML'

def words(text):
    """the written words that carry a vowel or a marked nasal: [(word, labels)]"""
    return [(w, l) for w in re.split(r'[\s,;.!?:"“”()…]+', nfc(re.sub(r'\[[^\]]*\]', ' ', text))) if w for l in [labels(w)] if l]

def load_nets(files):
    out = []
    for f in files: n = Net(); n.load_state_dict(torch.load(f)['sd']); n.eval(); out.append(n)
    return out

def logprobs(mel, f0, ref, nets):
    """one [frames, labels] array per model"""
    torch.backends.mkldnn.enabled = False
    with torch.no_grad(): x = torch.tensor(assemble(np.asarray(mel, np.float32), f0, ref))[None]; return [n(x)[0] for n in nets]

def middle(f0s):
    v = np.concatenate([f[f > 0] for f in f0s]) if len(f0s) else np.zeros(0); return float(np.median(v)) if len(v) else None

def fits(lps, n): return n > 0 and len(lps[0]) > 2 * n

def margin(sc, a):
    """how far pattern a is ahead of the best other pattern (negative: behind)"""
    others = [v for k, v in sc.items() if k != a]; return float(sc[a] - max(others))

def in_place(lps, W):
    """[{tone pattern: log-likelihood}] for each word of W, the others as written"""
    out = []; L = [l for _, l in W]
    for i, l in enumerate(L):
        pre = [x for q in L[:i] for x in q]; post = [x for q in L[i + 1:] for x in q]; A = sorted(alts(l)); tot = 0
        y = torch.tensor([tok(pre + [(v, t) for (v, _), t in zip(l, a)] + post) for a in A])
        for lp in lps: tot = tot - nn.functional.ctc_loss(lp[:, None].expand(-1, len(A), -1), y, torch.full((len(A),), len(lp)), torch.full((len(A),), y.shape[1]), reduction='none')
        out.append(dict(zip(A, (tot / len(lps)).tolist())))
    return out

def place(lps, lab):
    """seconds at which each syllable's vowel peaks, from the best path of the written labels"""
    lp = (sum(lps) / len(lps)).numpy(); y = tok(lab); s = [0] + [a for t in y for a in (t, 0)]; S = len(s); n = len(lp); em = lp[:, s]
    skip = np.array([j > 1 and s[j] != 0 and s[j] != s[j - 2] for j in range(S)]); D = np.full((n, S), -1e9); B = np.zeros((n, S), int); D[0, :2] = em[0, :2]
    for t in range(1, n):
        a = D[t - 1]; st = np.stack([a, np.r_[-1e9, a[:-1]], np.where(skip, np.r_[-1e9, -1e9, a[:-2]], -1e9)]); k = st.argmax(0); D[t] = st[k, np.arange(S)] + em[t]; B[t] = np.arange(S) - k
    j = S - 1 if D[-1, S - 1] >= D[-1, S - 2] else S - 2; path = [j]
    for t in range(n - 1, 0, -1): j = B[t, j]; path.append(j)
    path = np.array(path[::-1]); out = []
    for k in range(len(y)): fr = np.where(path == 2 * k + 1)[0]; out.append(round((int(fr[em[fr, 2 * k + 1].argmax()]) * 2 * HOP + 200) / R, 2))
    return out

def planted(sc, w):
    """margins of every spelling with one tone changed: [(margin, high and low swapped?)]"""
    return [(margin(sc, w[:i] + (t,) + w[i + 1:]), abs(t - w[i]) == 2) for i in range(len(w)) for t in range(3) if t != w[i]]

def interval(values, groups, draws=4000, seed=1):
    """mean and 95% range, resampling whole groups (a sentence's words stand or fall together)"""
    v = np.asarray(values, float); ids, g = np.unique(np.asarray(groups), return_inverse=True); s = np.bincount(g, v); c = np.bincount(g)
    r = np.random.default_rng(seed).integers(0, len(ids), (draws, len(ids))); m = s[r].sum(1) / c[r].sum(1); return float(v.mean()), float(np.quantile(m, .025)), float(np.quantile(m, .975))
