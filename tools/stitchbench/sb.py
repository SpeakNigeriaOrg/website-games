"""Stitch bench library: build a sentence from kit clips the way dev/games/engine/sentence.js does, and measure any
recording (stitched or natural) the same way: where each written syllable falls, its pitch, the join between words,
and what the tone model (tools/tonecheck) thinks of each written tone.

Nothing here judges how a sentence sounds. See plan/prototypes/stitch-bench.md for what the numbers can and cannot show."""
import json, os, re, subprocess, sys, unicodedata as U, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
KIT = os.path.join(REPO, 'dev/games/content')
sys.path.insert(0, os.path.join(REPO, 'tools/tonecheck'))
from common import labels, tok, feats, assemble, load as load16, R  # noqa: E402
from model import Net  # noqa: E402
import torch, torch.nn as nn  # noqa: E402

torch.set_num_threads(2)
SR = 48000
PRE, POST, GAP = 0.04, 0.08, 0.055          # engine/sentence.js
N_FILE, N_SPAN = 'e0713444-9285-436f-ac0d-fcbbe581be02.mp3', (0.5, 0.84)
CACHE = os.environ.get('STITCH_CACHE', '/private/tmp/claude-501/s/727468580250/scratchpad/stitchbench_cache')
os.makedirs(CACHE, exist_ok=True)

nfc = lambda s: U.normalize('NFC', s)
def base(s):
    """letters without tone marks (underdots kept), lower case, no punctuation"""
    d = U.normalize('NFD', s.lower())
    return nfc(''.join(c for c in d if c not in '\u0300\u0301\u0304')).strip(" .,;:!?\"'()")
clean = lambda s: nfc(s.lower()).strip(" .,;:!?\"'()")
nsyl = lambda s: len(labels(s))


# ---------- audio ----------
def decode48(path):
    key = os.path.join(CACHE, re.sub(r'[^\w.-]', '_', os.path.relpath(path, REPO)) + '.npy')
    if os.path.exists(key): return np.load(key)
    b = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                       capture_output=True, check=True).stdout
    x = np.frombuffer(b, np.float32).copy(); np.save(key, x); return x

def to16(x48):
    """48 kHz -> 16 kHz (3:1) with a windowed-sinc low-pass; enough for pitch and mel features"""
    n = 97; t = np.arange(n) - n // 2; h = np.sinc(t / 3) / 3 * np.hamming(n)
    return np.convolve(x48, h / h.sum(), 'same')[::3].astype(np.float32)

def write_wav(path, x, sr=SR):
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())

def speech_bounds(x, sr=SR, drop=30):
    """first and last moment within `drop` dB of the clip's loudest 25 ms"""
    hop = sr // 100; n = len(x) // hop
    e = 10 * np.log10(np.array([np.mean(x[i * hop:i * hop + hop * 2 + hop // 2] ** 2) for i in range(n)]) + 1e-10)
    on = np.where(e > e.max() - drop)[0]
    return (on[0] * hop / sr, min(len(x) / sr, (on[-1] + 2.5) * hop / sr)) if len(on) else (0, len(x) / sr)

def span(w, dur, mode='engine', x=None):
    """the stretch of a kit clip sentence.js plays"""
    if w['audio'].endswith(N_FILE): return N_SPAN
    if mode == 'tight':  # not what the engine does: every clip cut hard to its speech (within 25 dB of its peak) and joined with no gap
        a, b = speech_bounds(x, drop=25); return (max(0, a - .01), min(dur, b + .01))
    s = w.get('naturalSyllables')
    if s and w.get('alignStatus') == 'ok': return (max(0, s[0]['startS'] - PRE), min(dur, s[-1]['endS'] + POST))
    if mode == 'energy':                    # not what the engine does: cut an unaligned clip to its speech
        a, b = speech_bounds(x); return (max(0, a - PRE), min(dur, b + POST))
    return (0, dur)

def stitch(words, mode='engine', gap=None):
    gap = (0 if mode == 'tight' else GAP) if gap is None else gap
    """-> (48 kHz samples, [(start, end)] of each word's stretch in the output). Gains as in sentence.js."""
    parts = []; at = 0.0; marks = []
    for w in words:
        x = decode48(os.path.join(KIT, w['audio'])); a, b = span(w, len(x) / SR, mode, x)
        seg = x[int(a * SR):int(b * SR)].copy(); n = len(seg)
        g = np.ones(n, np.float32); r = int(.01 * SR); f = int(.02 * SR)
        g[:min(r, n)] = np.linspace(0, 1, min(r, n)); g[max(0, n - f):] = np.linspace(1, 0, min(f, n))
        parts.append((int(at * SR), seg * g)); marks.append((at, at + n / SR)); at += n / SR + gap
    out = np.zeros(max(p + len(s) for p, s in parts), np.float32)
    for p, s in parts: out[p:p + len(s)] += s
    return out, marks


# ---------- tone model ----------
_nets = {}
def nets(names, folder=os.environ.get('TONE_DIR', '/private/tmp/claude-501/s/727468580250/scratchpad/tone')):
    out = []
    for n in names:
        if n not in _nets:
            p = os.path.join(folder, n)
            if not os.path.exists(p): p = os.path.join(REPO, 'tools/tonecheck', n)
            m = Net(); m.load_state_dict(torch.load(p)['sd']); m.eval(); _nets[n] = m
        out.append(_nets[n])
    return out

def logprobs(mel, f0, ref, models):
    torch.backends.mkldnn.enabled = False
    with torch.no_grad():
        x = torch.tensor(assemble(np.asarray(mel, np.float32), f0, ref))[None]
        return sum(m(x)[0] for m in models) / len(models)

def viterbi(lp, y):
    """best path of the label sequence y through CTC log-probs lp [T,K] -> frame index of each label's peak"""
    lp = lp.numpy(); s = [0] + [a for t in y for a in (t, 0)]; S = len(s); T = len(lp)
    sk = np.array([j > 1 and s[j] != 0 and s[j] != s[j - 2] for j in range(S)])
    D = np.full((T, S), -1e9); B = np.zeros((T, S), int); D[0, 0] = lp[0, 0]; D[0, 1] = lp[0, s[1]]; em = lp[:, s]
    for t in range(1, T):
        a = D[t - 1]; b = np.concatenate([[-1e9], a[:-1]]); c = np.where(sk, np.concatenate([[-1e9, -1e9], a[:-2]]), -1e9)
        st = np.stack([a, b, c]); k = st.argmax(0); D[t] = st[k, np.arange(S)] + em[t]; B[t] = np.arange(S) - k
    j = S - 1 if D[-1, S - 1] >= D[-1, S - 2] else S - 2; path = [j]
    for t in range(T - 1, 0, -1): j = B[t, j]; path.append(j)
    path = np.array(path[::-1]); peaks = []
    for k in range(len(y)):
        fr = np.where(path == 2 * k + 1)[0]
        peaks.append(int(fr[np.argmax(em[fr, 2 * k + 1])]) if len(fr) else -1)
    return peaks

def tone3(lp, lab):
    """[n,3] log-likelihood of high / mid / low at each syllable, the others as written"""
    n = len(lab); seqs = []
    for k in range(n):
        for t in range(3): z = list(lab); z[k] = (lab[k][0], t); seqs.append(tok(z))
    y = torch.tensor(seqs)
    l = -nn.functional.ctc_loss(lp[:, None].expand(-1, len(seqs), -1), y, torch.full((len(seqs),), len(lp)),
                                torch.full((len(seqs),), n), reduction='none')
    return l.reshape(n, 3).numpy()


# ---------- one measurement for any recording ----------
def analyse(text, models, ref, x16=None, mel=None, f0=None):
    """text: the words as written (space separated). Returns per-syllable and per-join measurements.
    Syllable position = the tone model's best-path peak for that vowel (a vowel nucleus estimate, not an edge)."""
    if mel is None: mel, f0 = feats(x16)
    mel = np.asarray(mel, np.float32); lab = labels(text); n = len(lab)
    if n < 1 or len(f0) // 2 <= 2 * n: return None
    lp = logprobs(mel, f0, ref, models); pk = viterbi(lp, tok(lab)); t3 = tone3(lp, lab)
    en = 10 * np.log10(np.exp(mel).sum(1)); en = en - en.max()                      # dB below the loudest frame
    v = f0 > 0; st = np.where(v, 12 * np.log2(np.where(v, f0, 1) / ref), np.nan)     # semitones from the voice's median
    tt = lambda j: (2 * j * 160 + 200) / R                                          # model frame -> seconds
    syl = []
    for k, (vow, tone) in enumerate(lab):
        c = int(round(tt(pk[k]) * 100)); nx = int(round(tt(pk[k + 1]) * 100)) - 2 if k + 1 < n else 10 ** 9
        a = max(0, c); b = min(len(st), max(a + 5, min(c + 20, nx)))        # from the vowel's peak to just before the next, 200 ms at most
        seg = st[a:b]; seg = seg[~np.isnan(seg)]
        syl.append(dict(t=round(tt(pk[k]), 3), tone=tone, st=float(np.median(seg)) if len(seg) >= 3 else None,
                        en=float(en[a:b].max()) if b > a else None, lp=[round(float(q), 3) for q in t3[k]],
                        win=int(np.argmax(t3[k])), margin=round(float(t3[k][tone] - np.max(np.delete(t3[k], tone))), 3)))
    on = np.where(en > -30)[0]; dur = (on[-1] - on[0] + 1) / 100 if len(on) else 0
    return dict(text=text, n=n, syl=syl, speechS=round(float(dur), 3), rate=round(n / dur, 2) if dur else None,
                en=en, st=st, voiced=float(v[on[0]:on[-1] + 1].mean()) if len(on) else 0.)

def tokens_syl(text):
    """[(token, first syllable index, syllable count)] for the tokens that carry a vowel"""
    out = []; k = 0
    for t in text.split():
        m = nsyl(t)
        if m: out.append((t, k, m)); k += m
    return out

def join(a, i, j):
    """measurements between syllable i (end of one word) and j = i + 1 (start of the next) in analysis a"""
    s, e = a['syl'][i], a['syl'][j]; fa, fb = int(round(s['t'] * 100)), int(round(e['t'] * 100))
    if fb <= fa: return dict(gapS=round(e['t'] - s['t'], 3), dipDb=0., silentMs=0, step=None, unvoicedMs=0)
    seg = a['en'][fa:fb + 1]; vs = a['st'][fa:fb + 1]
    return dict(gapS=round(e['t'] - s['t'], 3),                                  # vowel peak to vowel peak
                dipDb=round(float(min(seg[0], seg[-1]) - seg.min()), 1),         # how far the level falls between them
                silentMs=int((seg < -30).sum() * 10), unvoicedMs=int(np.isnan(vs).sum() * 10),
                step=round(e['st'] - s['st'], 2) if s['st'] is not None and e['st'] is not None else None)


# ---------- kit ----------
def kit():
    W = json.load(open(os.path.join(KIT, 'content.json')))['words']
    for w in W: w['display'] = nfc(w['display'])
    return W

def med_f0(xs):
    f = np.concatenate([feats(x)[1] for x in xs]); f = f[f > 0]; return float(np.median(f))
