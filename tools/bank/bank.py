"""The recordings bank: finds the words and sentences that games need in every collection of spoken Yorùbá we may use, and cuts them out.
  python bank.py find     which recordings say them                       -> work/hits.json
  python bank.py align    where each word falls in those recordings       -> work/align/<corpus>.jsonl (goes on where it stopped)
  python bank.py pick     measures every cut and chooses                   -> work/picks.json
  python bank.py measure <i> <n>    the i-th of n parts of that measuring, to run side by side first; then pick
  python bank.py cut      writes the clips and dev/games/content/bank.json
Needs the venv and the collections in ~/Dev/tonecheck-models (README.md). Two standards, not one: 'tune' is a clip whose tones the tone model is sure of, and only that may be used where the tune is the lesson;
'word' is good enough to know the word by. A clip that clearly has other tones than the spelling is used nowhere."""
import sys, os, json, re, glob, math, subprocess, collections, hashlib, unicodedata as U
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..')); HOME = os.path.expanduser('~/Dev/tonecheck-models'); WORK = HOME + '/work'
os.environ.setdefault('ALIGNER_SCRATCH', WORK); sys.path.insert(0, os.path.join(REPO, 'tools', 'aligner'))
import lib
G = os.path.join(REPO, 'dev', 'games'); nfc = lambda s: U.normalize('NFC', s)
def plain(t):  # the same rule as plain.mjs
    t = re.sub(r"[’‘'ʼ]", '', re.sub(r'<[^>]+>', '', nfc(t).lower())); t = ''.join(c if c.isalpha() or U.category(c)[0] == 'M' or c in ' -' else ' ' for c in t); return re.sub(r'\s+', ' ', t).strip()
MARK = re.compile(r'\[[^\]]*\]'); BADMARK = re.compile(r'\[(snap|abrupt|external|hesitation)\]')
def tokens(text):
    """[(plain word, written word, pause after it?)]: a comma or a full stop is where a reader stops, and a word between two stops comes out clean"""
    out = []
    for m in re.finditer(r"([^\s,.;:!?“”\"()–—]+)([,.;:!?“”\"()–—]*)", nfc(MARK.sub(' ', text))):
        p = plain(m.group(1)); 
        if p: out.append((p, m.group(1), bool(re.search(r'[,.;:!?–—]', m.group(2)))))
    return out

# ---- the collections: id -> (speaker, text, file)
def slr86():
    fs = {os.path.basename(p)[:-4]: p for p in glob.glob(WORK + '/slr86/?/**/*.wav', recursive=True)}
    for ix in ('female', 'male'):
        for l in open(f'{HOME}/features/line_index_{ix}.tsv', encoding='utf8'):
            p = [x for x in l.rstrip('\n').split('\t') if x.strip()]
            if len(p) > 1 and p[0] in fs: yield p[0], '_'.join(p[0].split('_')[:2]), p[-1], fs[p[0]]
def bible():
    for p in glob.glob(HOME + '/bibletts/yoruba/**/*.txt', recursive=True): yield os.path.basename(p)[:-4], 'bible', open(p, encoding='utf8').read().strip(), p[:-4] + '.flac'
def fleurs():
    for s in ('train', 'dev', 'test'):
        for l in open(f'{HOME}/fleurs/{s}.tsv', encoding='utf8'):
            p = l.rstrip('\n').split('\t'); f = f'{HOME}/fleurs/{s}/{p[1]}'
            if os.path.exists(f): yield 'fl' + p[1][:-4], 'fleurs-' + p[-1].lower(), p[2], f
def ours():
    for e in json.load(open(G + '/content/examples.json', encoding='utf8'))['examples']:
        f = G + '/content/' + e['audio']
        if e.get('releaseOk') and not e.get('captureFault') and os.path.exists(f): yield e['id'], e['person'], e['display'], f
CORPORA = dict(ours=ours, bible=bible, slr86=slr86, fleurs=fleurs)
CREDIT = dict(ours='our own recordings', bible='BibleTTS (Open.Bible, Biblica), CC BY-SA 4.0, https://www.openslr.org/129/', slr86='OpenSLR 86 (Google), CC BY-SA 4.0, https://www.openslr.org/86/', fleurs='FLEURS (Google), CC BY 4.0, https://huggingface.co/datasets/google/fleurs')
needs = lambda: [o for o in json.load(open(WORK + '/needs.json', encoding='utf8')) if not o.get('own')]
ALSO = {'mọ́in-mọ́in': 'mọ́ínmọ́ín'}  # written otherwise in a collection, the same word said
MOST = dict(ours=8, bible=14, slr86=10, fleurs=6)

def find():
    want = {tuple(o['key'].split(' ')): o['key'] for o in needs()}
    for k, v in list(want.items()): want.setdefault(tuple(v.replace('-', ' ').split(' ')), v)  # with and without a hyphen it is the same word
    want.update({tuple(a.split(' ')): k for a, k in ALSO.items() if any(k == v for v in want.values())}); longest = max(map(len, want)); hits = {}; n = collections.Counter()
    for c, read in CORPORA.items():
        got = collections.defaultdict(list)
        for uid, sp, text, f in read():
            if BADMARK.search(text) and c == 'slr86': continue
            T = tokens(text); K = [t[0] for t in T]; n[c] += 1
            for i in range(len(K)):
                for j in range(i + 1, min(len(K), i + longest) + 1):
                    k = want.get(tuple(K[i:j]))
                    if k: # first the ones between two stops, then one stop, then short recordings
                        before, after = i == 0 or T[i - 1][2], j == len(K) or T[j - 1][2]; got[k].append([-(before + after), len(K), uid, i, j])
        for k, l in got.items():
            l.sort(); hits.setdefault(k, {})[c] = dict(all=len(l), take=[x[2:] + [-x[0]] for x in l[:MOST[c]]])
    json.dump(hits, open(WORK + '/hits.json', 'w'), ensure_ascii=False); N = needs()
    for name, l in (('words', [o for o in N if ' ' not in o['key']]), ('two or more', [o for o in N if ' ' in o['key']])):
        print(name, 'needed', len(l), 'found', sum(o['key'] in hits for o in l), {c: sum(c in hits.get(o['key'], {}) for o in l) for c in CORPORA})
    print('recordings read', dict(n), 'to align', len({(c, x[0]) for h in hits.values() for c, v in h.items() for x in v['take']}))

class Light(lib.Aligner):
    """the same aligner at half precision: half the memory, which a laptop with 8 GB needs"""
    def __init__(self, threads=2): super().__init__(threads); self.model = self.model.half() if self.dev != 'cpu' else self.model; self.torch.mps.empty_cache() if self.dev == 'mps' else None
    def emit(self, x):
        t = self.torch; v = t.tensor(x)[None].to(self.dev)
        with t.inference_mode(): em, _ = self.model(v.half() if self.dev != 'cpu' else v)
        r = em[0].float().cpu().numpy(); self.k = getattr(self, 'k', 0) + 1
        if self.k % 20 == 0 and self.dev == 'mps': t.mps.empty_cache()
        return r
def aligned(c):
    f = f'{WORK}/align/{c}.jsonl'; return {(d := json.loads(l))['id']: d for l in open(f, encoding='utf8') if l.endswith('\n')} if os.path.exists(f) else {}
def align(only=None):
    import time
    os.makedirs(WORK + '/align', exist_ok=True); hits = json.load(open(WORK + '/hits.json', encoding='utf8')); A = None; t0 = time.time(); n = 0
    for c, read in CORPORA.items():
        want = only.get(c, set()) if only is not None else {x[0] for h in hits.values() if c in h for x in h[c]['take']}; done = aligned(c)
        with open(f'{WORK}/align/{c}.jsonl', 'a', encoding='utf8') as out:
            for uid, sp, text, f in read():
                if uid not in want or uid in done: continue
                A = A or Light()
                try:
                    x = lib.load(f); T = tokens(text); al, _ = A.align(x, [t[1].lower().replace('’', "'") for t in T])
                    out.write(json.dumps(dict(id=uid, sp=sp, text=text, f=f, dur=round(len(x) / lib.R, 3), K=[t[0] for t in T], words=al), ensure_ascii=False) + '\n'); n += 1
                except Exception as e: print('failed', c, uid, str(e)[:80], flush=True)
                if n % 50 == 0: out.flush(); print(c, n, 'aligned', round((time.time() - t0) / 60, 1), 'min', flush=True)
    print('done', n)

def pick():
    sys.path.insert(0, os.path.join(REPO, 'tools', 'tonecheck')); import torch
    from common import labels, assemble, feats; from model import Net, score
    torch.set_num_threads(1 if sys.argv[1] == 'measure' else 2); nets = []
    for b in ('b1.pt', 'b2.pt'): m = Net(); m.load_state_dict(torch.load(f'{HOME}/base/{b}')['sd']); m.eval(); nets.append(m)
    TH = json.load(open(os.path.join(REPO, 'tools', 'tonecheck', 'verdicts.json')))['threshold']; hits = json.load(open(WORK + '/hits.json', encoding='utf8')); yo = {o['key']: o['yo'] for o in needs()}
    cache = {}; refs = collections.defaultdict(list); rows = collections.defaultdict(list); AL = {c: aligned(c) for c in CORPORA}
    byutt = collections.defaultdict(list)
    for k, h in hits.items():
        for c, v in h.items():
            for uid, i, j, stops in v['take']:
                if uid in AL[c]: byutt[(c, uid)].append((k, i, j, stops))
    old = {}   # measured.json, and the parts that `measure <i> <n>` writes, so that several can run at once
    for m in glob.glob(WORK + '/measured*.json'): old.update(json.load(open(m)))
    part = [int(a) for a in sys.argv[2:4]] if sys.argv[1] == 'measure' else None; save = lambda: json.dump(old, open(WORK + (f'/measured.{part[0]}.json' if part else '/measured.json'), 'w'), ensure_ascii=False)
    def one(c, uid, L):
        u = AL[c][uid]; x = lib.load(u['f']); mel, f0 = feats(x); ref = float(np.median(f0[f0 > 0])) if (f0 > 0).sum() > 10 else 150.
        e = lib.energy_db(x); W = u['words']; cuts = lib.cut_frames(e, W); n = len(e); loud = np.percentile(e, 95); quiet = loud - 28; out = []
        for k, i, j, stops in L:
            a, b = cuts[i], cuts[j]; minp = min(lib.minp(w['lets']) for w in W[i:j]); syl = sum(len(labels(w['w'])) for w in W[i:j]) or 1
            def pause(c0, step):
                q = 0; p = c0
                while 0 <= p < n and e[p] < quiet and q < 40: q += 1; p += step
                return q * 10 if 0 <= p < n else 400
            def dip(c0, left, right):
                lo = e[max(0, c0 - 15):c0].max() if left and c0 > 0 else 99; hi = e[c0:c0 + 15].max() if right and c0 < n else 99
                return float(min(lo, hi) - e[max(0, c0 - 1):c0 + 2].min()) if min(lo, hi) < 99 else 40.
            pl, pr = max(pause(a - 1, -1), pause(a, -1)), max(pause(b, 1), pause(b + 1, 1)); dl = 40. if pl >= 50 else dip(a, i > 0, True); dr = 40. if pr >= 50 else dip(b, True, j < len(W)); d = (b - a) * .01
            r = dict(c=c, u=uid, i=i, j=j, a=round(a * .01, 3), b=round(b * .01 + .0125, 3), d=round(d, 3), p=round(minp, 3), dl=round(dl, 1), dr=round(dr, 1), pl=pl, pr=pr, syl=syl, sp=u['sp'], f=u['f'], f0=round(ref), snr=round(float(loud - np.percentile(e, 5)), 1))
            lab = labels(yo.get(k, k)); aa, bb = max(0, a - 3), min(len(mel), b + 4)
            if 0 < len(lab) <= 7 and (f0[aa:bb] > 0).sum() >= 3:
                X = torch.tensor(assemble(mel[aa:bb], f0[aa:bb], ref))[None]
                with torch.no_grad(): lps = [m(X)[0] for m in nets]
                if len(lps[0]) >= 2 * len(lab):
                    sc = score(lps, lab); w = tuple(t for _, t in lab); best = sorted(sc.values(), reverse=True); top = max(sc, key=sc.get); r['m'] = round(sc[w] - (best[1] if sc[w] == best[0] else best[0]), 2); r['swap'] = any(abs(p - q) == 2 for p, q in zip(w, top))
            out.append([k, r])
        return out
    todo = [q for q in byutt if f'{q[0]}|{q[1]}|{len(byutt[q])}' not in old]; todo = todo[part[0]::part[1]] if part else todo; print('to measure', len(todo), flush=True)
    for z, q in enumerate(todo):
        try: old[f'{q[0]}|{q[1]}|{len(byutt[q])}'] = one(*q, byutt[q])
        except Exception as ex: print('failed', q, str(ex)[:90])
        if z % 300 == 299: save(); print(z + 1, flush=True)
    save()
    if part: return
    for m in glob.glob(WORK + '/measured.*.json'): os.remove(m)   # they are all in measured.json now
    for q in byutt:
        for k, r in old.get(f'{q[0]}|{q[1]}|{len(byutt[q])}', []): rows[k].append(r)
    choose(rows, TH)

PREFER = dict(ours=1.2, bible=.6, slr86=0, fleurs=-1.2)
def choose(rows, TH):
    """Every cut gets a mark. Refused: a letter the aligner could not find, a word with no edge on one side, one that is too short to hear, and one whose tones are clearly others."""
    picks = {}; why = collections.Counter()
    refused = {tuple(x) for x in json.load(open(WORK + '/refused.json', encoding='utf8'))} if os.path.exists(WORK + '/refused.json') else set()   # the recogniser heard something else (check)
    for k, l in rows.items():
        good = []; n = len(k.split(' '))
        for r in l:
            if (k, r['c'], r['u'], r['a']) in refused: why['heard as another word'] += 1; continue
            least = max(.16, .085 * r['syl']); edge = min(r['dl'], r['dr'])
            if r['p'] < (.3 if n == 1 else .12): why['a sound is missing'] += 1; continue
            if r['d'] < least: why['too short'] += 1; continue
            if edge < 2.5: why['no edge'] += 1; continue
            m = r.get('m'); sure = m is not None and m > TH
            if m is not None and (m < -TH * 1.5 or m < 0 and r.get('swap')): why['other tones'] += 1; continue
            clean = (r['pl'] >= 50) + (r['pr'] >= 50); mark = PREFER[r['c']] + 1.1 * clean + min(edge, 15) / 10 + r['p'] + min(1.2, r['d'] / r['syl'] / .17) + (0 if m is None else max(-1.5, min(m, 4)) / 2.5)
            good.append(dict(r, mark=round(mark, 2), grade='tune' if sure and edge >= 6 and r['p'] >= .5 and r['d'] >= max(.25, .12 * r['syl']) else 'word'))
        good.sort(key=lambda r: -r['mark'])
        if good: picks[k] = good[:4]
    json.dump(picks, open(WORK + '/picks.json', 'w'), ensure_ascii=False, indent=0); N = needs()
    for name, l in (('words', [o for o in N if ' ' not in o['key']]), ('two or more', [o for o in N if ' ' in o['key']])):
        p = [picks[o['key']][0] for o in l if o['key'] in picks]; print(name, 'needed', len(l), 'found', len(p), collections.Counter(x['c'] for x in p), collections.Counter(x['grade'] for x in p), 'between two stops', sum(x['pl'] >= 50 and x['pr'] >= 50 for x in p))
    print('refused cuts', dict(why))

RATE = 44100
def sound(f, a=None, b=None):
    cut = ([] if a is None else ['-ss', f'{max(0, a):.3f}', '-t', f'{b - max(0, a):.3f}']); r = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', f, *cut, '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; return np.frombuffer(r, np.float32).copy()
def level(x):
    """how loud the speaking parts are, in dB: the frames within 15 dB of the loudest"""
    w = RATE // 50; n = max(1, len(x) // w); e = 10 * np.log10((x[:n * w].reshape(n, -1).astype(np.float64) ** 2).mean(1) + 1e-10) if len(x) >= w else np.array([-60.]); return float(np.mean(e[e > e.max() - 15]))
TARGET = -19.5   # the kit's own words measure this (median of 60)
def polish(x, pl, pr, syl):
    """edges that do not click, and as loud as the kit. A word that went by very fast is said a little slower, at the same pitch"""
    i, o = (int(.012 * RATE), int(.05 * RATE)) if pl >= 50 else (int(.006 * RATE), int(.03 * RATE)) if pr >= 50 else (int(.006 * RATE), int(.022 * RATE)); i, o = min(i, len(x) // 4), min(o, len(x) // 3)
    x = x.copy(); x[:i] *= np.sin(np.linspace(0, np.pi / 2, i)) ** 2; x[-o:] *= np.cos(np.linspace(0, np.pi / 2, o)) ** 2; x *= 10 ** ((TARGET - level(x)) / 20); top = np.abs(x).max(); x = np.tanh(x / .95) * .95 if top > .95 else x
    return np.concatenate([np.zeros(int(.03 * RATE), np.float32), x.astype(np.float32), np.zeros(int(.06 * RATE), np.float32)])
def write(x, f, slow=1.):
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', *(['-af', f'atempo={slow}'] if slow < 1 else []), '-b:a', '80k', f], input=x.astype(np.float32).tobytes(), check=True)

def cut():
    picks = json.load(open(WORK + '/picks.json', encoding='utf8')); N = {o['key']: o for o in needs()}; D = G + '/content/bank'; os.makedirs(D, exist_ok=True); items = {}; kept = set(); from concurrent.futures import ThreadPoolExecutor; pool = ThreadPoolExecutor(3); jobs = []   # ffmpeg does the work: three at a time
    for k, l in sorted(picks.items()):
        if k not in N: continue
        r = l[0]; a, b = max(0, r['a'] - (.03 if r['pl'] >= 50 else .004)), r['b'] + (.06 if r['pr'] >= 50 else .006); pace = r['d'] / r['syl']; slow = 1. if pace >= .17 or ' ' in k else round(max(.84, pace / .17), 2)
        name = hashlib.sha1(f"{k}|{r['c']}|{r['u']}|{r['a']}|{r['b']}|{slow}|3".encode()).hexdigest()[:12]; f = f'{D}/{name}.mp3'; kept.add(name + '.mp3')
        if not os.path.exists(f): jobs.append(pool.submit(lambda r=r, a=a, b=b, f=f, slow=slow: write(polish(sound(r['f'], a, b), r['pl'], r['pr'], r['syl']), f, slow)))
        items[k] = dict(yo=N[k]['yo'], audio=f'content/bank/{name}.mp3', s=round((b - a) / slow + .09, 2), grade=r['grade'], src=r['c'], rec=r['u'], voice='high' if r['f0'] > 165 else 'low')
    J = json.load(open(WORK + '/joined.json', encoding='utf8')) if os.path.exists(WORK + '/joined.json') else {}
    for k, r in sorted(J.items()):
        if k in items or k not in N or r.get('no'): continue
        name = 'j' + hashlib.sha1((k + json.dumps(r['pieces'])).encode()).hexdigest()[:12]; f = f'{D}/{name}.mp3'; kept.add(name + '.mp3')
        if not os.path.exists(f): jobs.append(pool.submit(lambda r=r, f=f: write(polish(sound(r['f']), 400, 400, 1), f)))
        items[k] = dict(yo=N[k]['yo'], audio=f'content/bank/{name}.mp3', s=round(r['s'] + .09, 2), grade='word', src=r['c'], joined=True, voice='low')
    for q in jobs: q.result()
    for f in os.listdir(D):
        if f.endswith('.mp3') and f not in kept: os.remove(f'{D}/{f}')
    old = json.load(open(G + '/content/bank.json', encoding='utf8')) if os.path.exists(G + '/content/bank.json') else {}
    json.dump(dict(note='Made by tools/bank/bank.py cut. Words and sentences cut out of longer recordings. grade tune: the tones are clear enough to teach the tune by; word: good for knowing the word, never for a tone game.', credit=CREDIT, items=items), open(G + '/content/bank.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
    print('clips', len(items), collections.Counter(i['src'] for i in items.values()), collections.Counter(i['grade'] for i in items.values()))

def check():
    """An opinion that owes nothing to the cutting: a recogniser hears every clip alone, and the word it is meant to be has to fit better than every other word the games use (tone marks aside: it cannot hear those).
    What loses by more than a little is taken out of picks.json (kept in refused.json, so the next choice skips it); `cut` again afterwards."""
    import torch; A = Light(); items = json.load(open(G + '/content/bank.json', encoding='utf8'))['items']; bare = lambda k: [r for w in k.split(' ') for _, r in lib.letters(w)]
    names = sorted({o['key'] for o in json.load(open(WORK + '/needs.json', encoding='utf8')) if o['n'] == 1} | {k for k in items if ' ' not in k}); ids = {k: [A.ix.get(r, A.ix['*']) for r in bare(k)] for k in {*names, *items}}; keys = [k for k in names if ids[k]]
    Y = torch.tensor([t for k in keys for t in ids[k]]); YL = torch.tensor([len(ids[k]) for k in keys]); bad = {}; near = []
    def rate(k, f):
        x = lib.load(f); lp = torch.tensor(A.emit(np.concatenate([np.zeros(3200, np.float32), x, np.zeros(3200, np.float32)]))); T = len(lp); loss = lambda y, yl: torch.nn.functional.ctc_loss(lp[:, None].expand(T, len(yl), lp.shape[1]), y, torch.full((len(yl),), T), yl, blank=0, reduction='none', zero_infinity=False); me = [A.ix.get(r, A.ix['*']) for r in bare(k)]
        mine = float(loss(torch.tensor(me), torch.tensor([len(me)]))[0]); L = loss(Y, YL).numpy(); best = next(((keys[i], float(L[i])) for i in np.argsort(L) if ids[keys[i]] != me), ('', 99.)) if ' ' not in k else ('', 1e9); return best, mine / len(me), mine - best[1]
    # how our own words, said alone and heard in many games, fare: that is the measure
    import random; own = [w for w in json.load(open(G + '/content/content.json', encoding='utf8'))['words'] if w.get('audio') and (w.get('inclusion') or {}).get('path') == 'included' and plain(w['display']) in ids]; random.Random(1).shuffle(own); own = [rate(plain(w['display']), G + '/content/' + w['audio']) for w in own[:130]]
    most, far = [float(np.percentile([o[i] for o in own], 92)) for i in (1, 2)]; print('our own words', len(own), 'heard as another word', sum(o[2] > 0 for o in own), 'limits: per letter', round(most, 2), 'behind another word by', round(far, 2), flush=True)
    for k, it in items.items():
        if it.get('joined'): continue
        best, short, d = rate(k, G + '/' + it['audio'])
        if d > max(0, far) or short > most: bad[k] = dict(heard=best[0], by=round(d, 1), each=round(short, 2), audio=it['audio'])
        elif d > 0: near.append((k, best[0], round(d, 1)))
    json.dump(bad, open(WORK + '/check.json', 'w'), ensure_ascii=False, indent=0); print('heard', sum(not i.get('joined') for i in items.values()), 'doubtful', len(bad), 'close', near)
    for k, b in bad.items(): print(' ', k, b)
    R = json.load(open(WORK + '/refused.json', encoding='utf8')) if os.path.exists(WORK + '/refused.json') else []; picks = json.load(open(WORK + '/picks.json', encoding='utf8'))
    for k in bad:
        r = picks[k][0]; R.append([k, r['c'], r['u'], r['a']]); picks[k] = picks[k][1:]
        if not picks[k]: del picks[k]
    json.dump(R, open(WORK + '/refused.json', 'w'), ensure_ascii=False); json.dump(picks, open(WORK + '/picks.json', 'w'), ensure_ascii=False, indent=0)

if __name__ == '__main__': dict(find=find, align=align, pick=pick, measure=pick, cut=cut, check=check)[sys.argv[1]]()
