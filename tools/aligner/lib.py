"""Shared pieces for the aligner pilot: paths, text handling, the MMS forced aligner, energy.
Nothing here writes into dev/games. Outputs go to OUT (a scratch folder)."""
import os, re, subprocess, unicodedata as U
import numpy as np

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SCRATCH = os.environ.get('ALIGNER_SCRATCH', '/private/tmp/claude-501/s/727468580250/scratchpad')
OUT = os.path.join(SCRATCH, 'aligner')
MODELS = os.path.join(OUT, 'models')
SLR = os.path.join(SCRATCH, 'slr86')          # OpenSLR 86, CC BY-SA 4.0, https://www.openslr.org/86/
TONE = os.path.join(SCRATCH, 'tone')          # tonecheck working folder (slr.pkl, b1.pt, b2.pt, sbase.pt)
KIT = os.path.join(REPO, 'dev', 'games', 'content')
R = 16000
FRAME = 0.02                                  # MMS_FA emits one frame per 20 ms

nfc = lambda s: U.normalize('NFC', s)
ANNOT = re.compile(r'\[[^\]]*\]')
WORD = re.compile(r"(?:[^\W\d_][\u0300-\u036f]*)+(?:[-'](?:[^\W\d_][\u0300-\u036f]*)+)*")
VOWELS = 'aeiouẹọ'


def words(text):
    """Written words, NFC, lower case, tone marks kept; bracketed annotations dropped; curly apostrophes straightened."""
    t = nfc(ANNOT.sub(' ', text)).lower().replace('\u2019', "'").replace('\u2018', "'")
    return WORD.findall(t)


def key(text):
    """One string per sentence, for finding the same sentence read by two people."""
    return ' '.join(words(text))


def bare(w):
    """Letters with tone marks removed and underdots kept: ẹ̀ -> ẹ."""
    return nfc(''.join(c for c in U.normalize('NFD', w) if c not in '\u0300\u0301\u0304'))


def roman(w):
    """What the aligner reads: a-z and apostrophe only. For Yorùbá that is the spelling without tone marks or underdots."""
    d = ''.join(c for c in U.normalize('NFD', w.lower()) if not U.combining(c))
    return re.sub(r"[^a-z']", '', d)


def letters(w):
    """[(letter with its marks, romanised letter)] for each letter the aligner will see, so a time can be tied to a written letter."""
    out = []; d = U.normalize('NFD', w.lower()); i = 0
    while i < len(d):
        j = i + 1
        while j < len(d) and U.combining(d[j]): j += 1
        r = re.sub(r"[^a-z']", '', d[i])
        if r: out.append((nfc(d[i:j]), r))
        i = j
    return out


def minp(lets):
    """Lowest letter probability in a word, skipping the second of a doubled letter (náà, bẹ́ẹ̀). The aligner's method needs a gap
    between two identical letters, a long vowel has none, so the second one scores near zero however clearly the word is said:
    in OpenSLR 86, 63% of words with a doubled letter fall under 0.5 on the raw figure against 11% of the rest."""
    ps = [p for k, (l, _, p) in enumerate(lets) if not (k and roman(l) == roman(lets[k - 1][0]))]
    return round(float(min(ps)), 3)


def first_is_vowel(w): return bare(w)[:1] in VOWELS
def last_is_vowel(w): return bare(w)[-1:] in VOWELS + 'n'      # a final n is a nasal vowel or a syllabic nasal


def load(path):
    b = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'],
                       capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).copy()


def energy_db(x, hop=160, win=400):
    """RMS level in dB every 10 ms (frame k is centred at k*10 ms + 12.5 ms), lightly smoothed."""
    n = 1 + max(0, len(x) - win) // hop
    fr = np.lib.stride_tricks.sliding_window_view(np.pad(x, (0, max(0, win - len(x)))), win)[::hop][:n]
    e = 10 * np.log10((fr.astype(np.float64) ** 2).mean(1) + 1e-10)
    return np.convolve(np.pad(e, 1, mode='edge'), np.ones(3) / 3, 'valid')


class Aligner:
    """torchaudio's MMS_FA bundle (wav2vec2, 300 M parameters; weights CC BY-NC 4.0, Meta MMS). Internal measurement only."""

    def __init__(self, threads=3):
        import torch, torchaudio
        torch.set_num_threads(threads)
        self.torch = torch
        b = torchaudio.pipelines.MMS_FA
        self.dev = os.environ.get('ALIGNER_DEVICE') or ('mps' if torch.backends.mps.is_available() else 'cpu')   # the laptop's GPU is about ten times faster and gives the same answer
        self.model = b.get_model(with_star=True, dl_kwargs=dict(model_dir=MODELS)).eval().to(self.dev)
        self.labels = b.get_labels(star='*')
        self.ix = {c: i for i, c in enumerate(self.labels)}

    def emit(self, x):
        t = self.torch
        with t.inference_mode():
            em, _ = self.model(t.tensor(x)[None].to(self.dev))
        return em[0].cpu().numpy()          # [frames, labels], already log-probabilities; the star column is 0

    def align(self, x, ws):
        """ws: written words. Returns one dict per word:
        start, end (s; first letter's first frame to last letter's last frame), conf (mean letter probability),
        minconf, and lets = [(written letter, onset s, probability)]."""
        lp = self.emit(x)
        toks, owner = [], []
        for i, w in enumerate(ws):
            L = letters(w) or [('*', '*')]
            for k, (_, r) in enumerate(L):
                toks.append(self.ix.get(r, self.ix['*'])); owner.append((i, k))
        spans = viterbi(lp, toks)
        out = []
        for i, w in enumerate(ws):
            L = letters(w) or [('*', '*')]
            sp = [spans[j] for j, (wi, _) in enumerate(owner) if wi == i]
            pr = [float(np.exp(lp[a:b + 1, toks[j]]).mean()) for j, (wi, _) in enumerate(owner) if wi == i for a, b in [spans[j]]]
            out.append(dict(w=w, start=round(sp[0][0] * FRAME, 3), end=round((sp[-1][1] + 1) * FRAME, 3),
                            conf=round(float(np.mean(pr)), 3), minconf=round(float(np.min(pr)), 3),
                            lets=[(L[k][0], round(sp[k][0] * FRAME, 3), round(pr[k], 3)) for k in range(len(L))]))
        return out, len(lp)


def viterbi(lp, y):
    """Best CTC path of labels y through log-probs lp [T, C] (blank = 0). Returns (first frame, last frame) per label."""
    T = len(lp); s = [0] + [a for t in y for a in (t, 0)]; n = len(s); s = np.array(s)
    if T < len(y): raise ValueError('audio shorter than text')
    skip = np.zeros(n, bool); skip[2:] = (s[2:] != 0) & (s[2:] != s[:-2])
    D = np.full(n, -1e18); D[0] = lp[0, 0]; D[1] = lp[0, s[1]]; B = np.zeros((T, n), np.int8)
    for t in range(1, T):
        a = D; b = np.concatenate(([-1e18], D[:-1])); c = np.where(skip, np.concatenate(([-1e18, -1e18], D[:-2])), -1e18)
        st = np.stack([a, b, c]); k = st.argmax(0); D = st[k, np.arange(n)] + lp[t, s]; B[t] = k
    j = n - 1 if D[n - 1] >= D[n - 2] else n - 2; path = np.zeros(T, int)
    for t in range(T - 1, -1, -1):
        path[t] = j; j -= int(B[t, j])
    out = []
    for k in range(len(y)):
        fr = np.nonzero(path == 2 * k + 1)[0]; out.append((int(fr[0]), int(fr[-1])))
    return out


def cut_frames(e, W):
    """Where one word ends and the next begins, in 10 ms frames of the energy track e.
    The aligner gives each letter an onset; between the last letter of one word and the first of the next, the cut goes to the
    quietest frame. The first cut walks back from the first letter to the start of speech (30 dB under the loud parts), the last
    walks forward to its end. Returns len(W)+1 frames."""
    n = len(e); f = lambda t: int(np.clip(round((t - 0.0125) / 0.01), 0, n - 1)); sil = np.percentile(e, 95) - 30
    a = f(W[0]['start']); lim = max(0, a - 30)
    while a > lim and e[a - 1] > sil: a -= 1
    b = f(W[-1]['lets'][-1][1]); lim = min(n - 1, b + 60)
    while b < lim and e[b + 1] > sil: b += 1
    cuts = [a]
    for i in range(1, len(W)):
        lo = f(W[i - 1]['end']) - 1; hi = f(W[i]['start']) + 1
        cuts.append(lo + int(np.argmin(e[lo:hi + 1])) if hi > lo else f(W[i]['start']))
    cuts.append(b); cuts = [max(c, cuts[0]) for c in cuts]
    for i in range(1, len(cuts)): cuts[i] = max(cuts[i], cuts[i - 1] + 1)
    return [min(c, n - 1) for c in cuts]
