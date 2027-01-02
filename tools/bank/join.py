"""Sentences nobody recorded whole, put together from pieces that one reader did say: the longest pieces there are, each from a place in a sentence like the one it goes to.
  python join.py find     which recordings have the pieces       -> work/pieces.json
  python join.py align    (the same aligner, the same files as bank.py)
  python join.py make [<i> <n>]   chooses and joins (the i-th of n parts, to run side by side; then merge)    -> work/joined/*.wav, work/joined.json
  python join.py check    a recogniser hears every one; what is harder to follow than a real reading is left out
  python join.py again    other pieces for those left out; then check again (only the new ones are heard)     then: bank.py cut
Every join is between two words. A joined sentence is for knowing what it means: it is never graded 'tune', so no tone game gets it, and it carries joined: true. A real recording always comes first."""
import sys, os, json, re, math, collections, hashlib
import numpy as np
import bank; from bank import WORK, CORPORA, plain, tokens, lib, sound, level, RATE
VOICES = dict(bible=['bible'], ours=['Femi'])          # one reader per sentence, and these are the only readers with enough recordings
STOP = re.compile(r'[.!?;:,…–—]+'); MOST = 5
def save(f, x):
    import wave
    with wave.open(f, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
def parts(yo): return [p for p in (plain(x) for x in STOP.split(bank.nfc(re.sub(r'<[^>]+>', '', yo)))) if p]
def todo():
    have = json.load(open(WORK + '/picks.json', encoding='utf8')) if os.path.exists(WORK + '/picks.json') else {}
    return [o for o in bank.needs() if ' ' in o['key'] and o['key'] not in have]
def grams(o):
    for p in parts(o['yo']):
        w = p.split(' ')
        for i in range(len(w)):
            for j in range(i + 1, len(w) + 1): yield tuple(w[i:j]), i == 0, j == len(w)

def find():
    want = collections.defaultdict(set); N = todo()
    for o in N:
        for g, first, last in grams(o): want[g].add((first, last))
    longest = max(map(len, want)); out = {}; H = json.load(open(WORK + '/hits.json', encoding='utf8')); due = {c: {x[0] for h in H.values() for x in h.get(c, {}).get('take', [])} | set(bank.aligned(c)) for c in VOICES}   # aligned anyway: take those first
    for c in VOICES:
        got = collections.defaultdict(lambda: collections.defaultdict(list))
        for uid, sp, text, f in CORPORA[c]():
            if sp not in VOICES[c]: continue
            T = tokens(text); K = [t[0] for t in T]
            for i in range(len(K)):
                for j in range(i + 1, min(len(K), i + longest) + 1):
                    g = tuple(K[i:j])
                    if g not in want: break   # every beginning of a wanted piece is wanted too
                    b, a = i == 0 or T[i - 1][2], j == len(K) or T[j - 1][2]
                    for place in want[g]: got[g][place].append([(b != place[0]) + (a != place[1]), uid not in due[c], len(K), uid, i, j])
        for g, by in got.items():
            keep = {}
            for l in by.values():
                l.sort()
                for x in l[:MOST]: keep[(x[3], x[4])] = x[3:]
            out.setdefault(' '.join(g), {})[c] = list(keep.values())
    # a piece that lies inside no longer one found is needed; the rest are spare. Align only what a best cover could use
    json.dump(out, open(WORK + '/pieces.json', 'w'), ensure_ascii=False); miss = collections.Counter(); whole = 0
    for o in N:
        for c in VOICES:
            m = [t for t in o['key'].split() if c not in out.get(t, {})]
            if not m: whole += 1; break
        else: miss.update(t for t in o['key'].split() if 'bible' not in out.get(t, {}))
    print('sentences', len(N), 'every word said by one reader', whole, 'pieces', len(out), 'recordings', {c: len({x[0] for h in out.values() for x in h.get(c, [])}) for c in VOICES}); print('words in the way', miss.most_common(60))

def align():
    P = json.load(open(WORK + '/pieces.json', encoding='utf8')); bank.align({c: {x[0] for h in P.values() for x in h.get(c, [])} for c in VOICES})

def make():
    P = json.load(open(WORK + '/pieces.json', encoding='utf8')); AL = {c: bank.aligned(c) for c in VOICES}; seen = {}; os.makedirs(WORK + '/joined', exist_ok=True)
    def look(c, uid):
        """one recording: loudness, pitch in semitones from the reader's middle, and where its words can be cut"""
        if uid not in seen:
            u = AL[c][uid]; x = lib.load(u['f']); e = lib.energy_db(x); f0 = pitch(x); seen[uid] = dict(u=u, e=e, f0=f0, cuts=lib.cut_frames(e, u['words']))
            if len(seen) > 4000: seen.pop(next(iter(seen)))
        return seen[uid]
    from common import feats
    mid = {}
    def pitch(x): return feats(x)[1]
    def piece(c, uid, i, j):
        r = look(c, uid); u, e, f0, cuts = r['u'], r['e'], r['f0'], r['cuts']; a, b = cuts[i], cuts[j]; W = u['words'][i:j]
        if b - a < 6: return None
        minp = min(lib.minp(w['lets']) for w in W); loud = np.percentile(e, 95)
        v = lambda s, t: (lambda q: float(np.median(q)) if len(q) else None)([12 * math.log2(z / 110) for z in f0[max(0, s):t] if z > 0])
        def dip(k, l, r_): lo = e[max(0, k - 12):k]; hi = e[k:k + 12]; return float(min(lo.max() if len(lo) else 99, hi.max() if len(hi) else 99) - e[max(0, k - 1):k + 2].min()) if 0 < k < len(e) else 30.
        return dict(c=c, u=uid, i=i, j=j, f=u['f'], a=a * .01, b=b * .01 + .0125, p=minp, dl=dip(a, 1, 0), dr=dip(b, 0, 1), ps=v(a, a + 14), pe=v(b - 14, b), es=float(e[a:a + 10].max() - loud), ee=float(e[b - 10:b].max() - loud), start=i == 0, end=j == len(u['words']), prev=u['K'][i - 1] if i else None, next=u['K'][j] if j < len(u['K']) else None, d=(b - a) * .01, syl=sum(len(re.findall('[aeiouọẹ]', bank.U.normalize('NFD', w['w']).replace('ọ', 'ọ').replace('ẹ', 'ẹ')) ) for w in W) or 1)
    memo = {}
    def cands(g, c):
        k = (g, c)
        if k not in memo: memo[k] = [q for x in P.get(g, {}).get(c, []) if x[0] in AL[c] for q in [piece(c, *x)] if q and q['p'] > .08]
        return memo[k]
    ban = set()
    def own(q, first, last, before, after):
        cost = 1.6 * (1 - min(1, q['p'] / .6)) + (0 if first else .25 * max(0, 8 - q['dl']) / 2) + (0 if last else .25 * max(0, 8 - q['dr']) / 2)
        cost += 1.0 * (q['start'] != first and first) + 1.4 * (q['end'] != last and last) + 1.2 * (q['end'] and not last) + .6 * (q['start'] and not first)
        cost -= .7 * (before is not None and q['prev'] == before) + .7 * (after is not None and q['next'] == after); rate = q['d'] / q['syl']; return cost + 2 * abs(math.log(rate / .19))
    def meet(p, q): return 2.2 + (.22 * max(0, abs(p['pe'] - q['ps']) - 3) if p['pe'] is not None and q['ps'] is not None else .3) + .06 * abs(p['ee'] - q['es'])
    def best(words, c):
        n = len(words); at = [[] for _ in range(n + 1)]; at[0] = [(0., None, None)]
        for j in range(1, n + 1):
            l = []
            for i in range(j):
                if not at[i]: continue
                for q in cands(' '.join(words[i:j]), c):
                    if (' '.join(words[i:j]), q['u']) in ban: continue
                    o = own(q, i == 0, j == n, words[i - 1] if i else None, words[j] if j < n else None); t = min(at[i], key=lambda s: s[0] + (meet(s[1], q) if s[1] else 0)); l.append((t[0] + o + (meet(t[1], q) if t[1] else 0), q, t))
            at[j] = sorted(l, key=lambda s: s[0])[:25]
        if not at[n]: return None
        s = at[n][0]; out = []; cost = s[0]
        while s[1]: out.append(s[1]); s = s[2]
        return cost, out[::-1]
    def render(segs):
        """each piece as loud as the others, a breath of silence at a comma or a full stop, and a short cross-fade where two words meet"""
        full = []; X = int(.012 * RATE)
        for s in segs:
            y = None
            for q in s:
                x = sound(q['f'], q['a'], q['b']); x = x * 10 ** (np.clip(-20 - level(x), -12, 20) / 20)
                if y is None: y = x
                else: t = np.linspace(0, np.pi / 2, X); y = np.concatenate([y[:-X], y[-X:] * np.cos(t) + x[:X] * np.sin(t), x[X:]])
            F = int(.03 * RATE); y = y.copy(); y[:F // 3] *= np.linspace(0, 1, F // 3); y[-F:] *= np.linspace(1, 0, F); full += [y, np.zeros(int(.28 * RATE), np.float32)]
        return np.concatenate(full[:-1]).astype(np.float32)
    again = sys.argv[1] == 'again'; J0 = json.load(open(WORK + '/joined.json', encoding='utf8')) if again else {}; part = [int(a) for a in sys.argv[2:4]]; N = [o for o in todo() if not again or 'no' in J0.get(o['key'], {}) and J0[o['key']]['no'] != 'pieces fit badly']; N = N[part[0]::part[1]] if part else N; res = {}; A = None
    for z, o in enumerate(N):
        opts = []; ban.clear(); ban.update(tuple(x) for x in J0.get(o['key'], {}).get('tried', []) + J0.get(o['key'], {}).get('pieces', []))
        for c in VOICES:
            segs = [best(p.split(' '), c) for p in parts(o['yo'])]
            if segs and all(segs): opts.append((sum(s[0] for s in segs) / len(segs) + (.8 if c == 'ours' else 0), c, [s[1] for s in segs]))
        if not opts: continue
        cost, c, segs = min(opts, key=lambda t: t[0]); x = render(segs); f = f"{WORK}/joined/{hashlib.sha1(o['key'].encode()).hexdigest()[:12]}.wav"
        save(f, x); A = A or bank.Light()
        al, _ = A.align(lib.load(f), [t[1].lower().replace('’', "'") for t in tokens(o['yo'])]); heard = min(lib.minp(w['lets']) for w in al); joins = sum(len(s) - 1 for s in segs)
        res[o['key']] = dict(f=f, c=c, cost=round(cost, 2), joins=joins, n=o['n'], heard=round(heard, 3), s=round(len(x) / RATE, 2), pieces=[[' '.join(AL[c][q['u']]['K'][q['i']:q['j']]), q['u']] for s in segs for q in s])
        if z % 100 == 99: print(z + 1, flush=True)
    if again: res = {**J0, **{k: {**r, 'new': True, 'tried': J0[k].get('tried', []) + J0[k]['pieces']} for k, r in res.items()}}
    json.dump(res, open(WORK + (f'/joined.{part[0]}.json' if part else '/joined.json'), 'w'), ensure_ascii=False, indent=0); q = np.array([[r['joins'], r['heard'], r['cost']] for r in res.values()]) if res else np.zeros((0, 3))
    print('joined', len(res), 'of', len(N)); print('joins', collections.Counter(int(a) for a in q[:, 0])); print('weakest sound <.1:', int((q[:, 1] < .1).sum()), 'cost', np.round(np.percentile(q[:, 2], [10, 50, 90]), 1) if len(q) else '')
def check():
    """The recogniser of bank.py check hears every joined sentence whole. Two questions. Is it as easy to follow as what the same reader really said? What it costs per letter is compared with 100 unbroken stretches
    of two to six words cut from real recordings (short ones always cost more, so length has to match): not harder than nineteen in twenty of those. And is it heard as this sentence rather than as any other the
    games use? The twentieth whose pieces fit worst is left out as well. What is left out gets no: '...', and `bank.py cut` passes over it"""
    import torch, random; A = bank.Light(); J = json.load(open(WORK + '/joined.json', encoding='utf8')); ctc = torch.nn.functional.ctc_loss
    ids = lambda yo: [A.ix.get(r, A.ix['*']) for w in plain(yo).split(' ') for _, r in lib.letters(w)]; hear = lambda x: torch.tensor(A.emit(np.concatenate([np.zeros(3200, np.float32), x, np.zeros(3200, np.float32)])))
    cost = lambda lp, l: ctc(lp[:, None].expand(len(lp), len(l), lp.shape[1]), torch.tensor([t for y in l for t in y]), torch.full((len(l),), len(lp)), torch.tensor([len(y) for y in l]), blank=0, reduction='none').numpy()
    real = {}; R = random.Random(1); allof = {k: ids(k) for k in {o['key'] for o in json.load(open(WORK + '/needs.json', encoding='utf8')) if o['n'] > 1}}; keys = [k for k in allof if allof[k]]
    for c in VOICES:
        l = [u for u in bank.aligned(c).values() if len(u['K']) >= 3 and (c != 'ours' or u['sp'] == 'Femi')]; R.shuffle(l); q = []
        for u in l[:100]:
            x = lib.load(u['f']); cuts = lib.cut_frames(lib.energy_db(x), u['words']); n = R.randint(2, min(6, len(u['K']))); i = R.randint(0, len(u['K']) - n); y = ids(' '.join(u['K'][i:i + n])); q.append(float(cost(hear(x[int(cuts[i] * .01 * lib.R):int(cuts[i + n] * .01 * lib.R)]), [y])[0]) / len(y))
        real[c] = np.percentile(q, [50, 95]); print(c, 'really said', len(q), 'per letter, middle and 95th:', real[c].round(2), flush=True)
    worst = np.percentile([r['cost'] for r in J.values()], 95); n = collections.Counter()
    for k, r in J.items():
        if 'each' in r and not r.pop('new', None): n['as before'] += 1; continue
        lp = hear(lib.load(r['f'])); C = cost(lp, [allof[x] for x in keys]); mine = float(cost(lp, [ids(k)])[0]); r['each'] = round(mine / len(ids(k)), 3); o = min((float(c), x) for c, x in zip(C, keys) if allof[x] != ids(k)); r.pop('no', None)
        why = f'heard as {o[1]}' if o[0] < mine else 'hard to follow' if r['each'] > real[r['c']][1] else 'pieces fit badly' if r['cost'] > worst else ''; n[why.split(' ')[0] or 'good'] += 1
        if why: r['no'] = why
    json.dump(J, open(WORK + '/joined.json', 'w'), ensure_ascii=False, indent=0); print(dict(n), 'joined, middle', round(float(np.median([r['each'] for r in J.values()])), 2)); print('left out:', ' | '.join(f"{k} ({r['each']}, {r['no']})" for k, r in J.items() if r.get('no')))
def merge():
    import glob
    l = [json.load(open(f, encoding='utf8')) for f in sorted(glob.glob(WORK + '/joined.[0-9].json'))]; r = {k: v for d in l for k, v in d.items()}; json.dump(r, open(WORK + '/joined.json', 'w'), ensure_ascii=False, indent=0); [os.unlink(f) for f in glob.glob(WORK + '/joined.[0-9].json')]; print('joined', len(r))
if __name__ == '__main__': sys.path.insert(0, os.path.join(bank.REPO, 'tools', 'tonecheck')); dict(find=find, align=align, make=make, again=make, merge=merge, check=check)[sys.argv[1]]()
