"""If clean-up is not why our sentences score below OpenSLR 86's unheard voices, what is? Needs features/slr.pkl.

The unheard voices read sentences from one shared list, so their sentences and words may have been heard in training from other voices.
Compares, with the open-data models: unheard voices reading a sentence that was in training / one that was not; and, in both sets,
words that were in training with these tones / words that were not. Only OpenSLR's own training half is known here (FLEURS and BibleTTS
features are not kept), so 'not in training' means 'not in the OpenSLR part'. Then both sets by syllables per second."""
import sys, pathlib, pickle, random, re; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from judge import *
torch.set_num_threads(THREADS)
key = lambda t: ' '.join(w.lower() for w, _ in words(t)); pct = lambda v, g: '{:.1%} ({:.1%} to {:.1%})'.format(*interval(v, g)) + f' of {len(v)}'
def rate(mel, n): e = np.log(np.exp(np.asarray(mel, np.float32)).sum(1)); on = np.where(e > e.max() - 6.9)[0]; return n / max(.1, (on[-1] - on[0] + 1) / 100)
nets = load_nets([BASE / 'b1.pt', BASE / 'b2.pt']); held = set(torch.load(BASE / 'b1.pt')['held']); D = pickle.load(open(FEATURES / 'slr.pkl', 'rb'))
seenText = {key(d[2]) for d in D if d[1] not in held}; seenWord = {w for t in seenText for w in t.split()}; T = [d for d in D if d[1] in held]
ref = {v: middle([d[4] for d in T if d[1] == v]) for v in held}; random.Random(1).shuffle(T); own = pickle.load(open(FEATURES / 'e1.pkl', 'rb'))['sentences']; r0 = middle([s['raw'][1] for s in own])
sets = {'unheard open voices': [(d[0], d[2], d[3], d[4], ref[d[1]]) for d in T[:700]], 'our sentences, raw': [(s['id'], s['text'], *s['raw'], r0) for s in own]}
for name, items in sets.items():
    rows = []
    for i, text, mel, f0, r in items:
        W = words(text); lab = [x for _, l in W for x in l]
        if not 1 <= len(lab) <= 24: continue
        lps = logprobs(np.asarray(mel, np.float32), f0, r, nets)
        if fits(lps, len(lab)): rows += [(i, key(text) in seenText, w.lower() in seenWord, len(l), margin(sc, tuple(t for _, t in l)) > 0, rate(mel, len(lab))) for (w, l), sc in zip(W, in_place(lps, W)) if len(l) <= 5]
    def show(what, q): q = list(q); print(f'  {what:52}', pct([x[4] for x in q], [x[0] for x in q])) if len(q) > 20 else print(f'  {what:52} {len(q)} words, too few')
    print('##', name); show('all words', rows)
    for a in (True, False): show(f'sentence {"was" if a else "was not"} in training, other voices', (x for x in rows if x[1] == a))
    for a in (True, False):
        for n in (1, 2, 3): show(f'word {"was" if a else "was not"} in training, {n} syllable{"s" * (n > 1)}', (x for x in rows if x[2] == a and x[3] == n and not x[1]))
    for lo, hi in ((0, 3), (3, 4), (4, 5), (5, 6), (6, 99)): show(f'{lo} to {hi} syllables a second', (x for x in rows if lo <= x[5] < hi))
