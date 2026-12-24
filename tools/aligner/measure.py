"""Everything measured from the word alignment, automatically. Nobody listens; no clip is written to disk.
  python measure.py            -> OUT/report.json, OUT/tokens.jsonl, OUT/wild.json, and tables on stdout
Needs OUT/slr_words.jsonl (align.py), the tonecheck working folder (slr.pkl features, b1.pt, b2.pt; sbase.pt and s0-3.pt if they exist)."""
import sys, os, json, pickle, random, collections, itertools
import numpy as np
from lib import *
from suit import screen
sys.path.insert(0, os.path.join(REPO, 'tools', 'tonecheck'))
import torch
from common import labels, tok, assemble
from model import Net, score
torch.set_num_threads(2)
C = collections
rnd = random.Random(12)
med = lambda a: round(float(np.median(a)), 3) if len(a) else None
pct = lambda a: round(float(np.mean(a)), 3) if len(a) else None

# ---------- thresholds (every gate is stated here and repeated in the write-up) ----------
MIN_LETTER_P = 0.5      # aligner: lowest letter probability in the word
EDGE_DB = 6.0           # energy valley at each cut, dB below the lower of the two neighbouring peaks (or silence at an utterance edge)
MIN_S, MIN_S_PER_SYL = 0.25, 0.12
VOWEL_MS = 0.06         # a word-initial vowel after another word "has its own beat" if the aligner gives it at least this long
TONE_TH = json.load(open(os.path.join(REPO, 'tools', 'tonecheck', 'verdicts.json')))['threshold']   # 1.99, as decide.py set it
CAP = 40                # tone-scored clips per word type (random, seeded) to keep the run short

# ---------- data ----------
U_ = [json.loads(l) for l in open(os.path.join(OUT, 'slr_words.jsonl'), encoding='utf8') if l.endswith('\n')]
for u in U_:
    for w in u['words']: w['minconf_raw'] = w['minconf']; w['minconf'] = minp(w['lets'])      # see lib.minp: doubled letters
feat = {d[0]: d for d in pickle.load(open(os.path.join(TONE, 'slr.pkl'), 'rb'))}
by = C.defaultdict(list)
for d in feat.values(): by[d[1]].append(d[4][d[4] > 0])
ref = {s: float(np.median(np.concatenate(v))) for s, v in by.items()}
kit = json.load(open(os.path.join(KIT, 'content.json'), encoding='utf8'))['words']
kitw = {}
for w in kit:
    d = nfc(w['display']).lower()
    if d.endswith('-') or w.get('category') == 'prefix': continue
    kitw.setdefault(tuple(words(d)), w)
kit1 = {k[0]: w for k, w in kitw.items() if len(k) == 1}
cur = json.load(open(os.path.join(REPO, 'dev', 'games', 'path', 'curriculum.json'), encoding='utf8'))
curnew = {}
for u in cur:
    for it in u['items']:
        k = tuple(words(it['yo']))
        if len(k) == 1 and k not in kitw: curnew.setdefault(k[0], it['en'])

def nets(names):
    out = []
    for f in names:
        n = Net(); n.load_state_dict(torch.load(os.path.join(TONE, f))['sd']); n.eval(); out.append(n)
    return out
WORDNETS = nets(['b1.pt', 'b2.pt'])
have = lambda f: os.path.exists(os.path.join(TONE, f))
# sbase.pt (trained on FLEURS + BibleTTS only) and the four fold models are optional: they need two more corpora to rebuild.
# Without sbase the syllable-nucleus cross-check uses b1, which did hear 30 of these 36 voices in pre-training; the report says which.
BASE = nets(['sbase.pt'])[0] if have('sbase.pt') else WORDNETS[0]; NUC_MODEL = 'sbase.pt' if have('sbase.pt') else 'b1.pt'
FOLD = nets([f's{k}.pt' for k in range(4)]) if all(have(f's{k}.pt') for k in range(4)) else None
HELD_B = set(torch.load(os.path.join(TONE, 'b1.pt'))['held']) & set(torch.load(os.path.join(TONE, 'b2.pt'))['held'])
sp = sorted({d[1] for d in feat.values()}); random.Random(3).shuffle(sp); foldof = {s: k for k in range(4) for s in sp[k::4]}   # as sent.py

INNOCENT = set(kit1) | {w for u in cur for it in u['items'] for w in words(it['yo'])}      # spellings the kit or the curriculum vouches for: the loose screen lets these through
RESULTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'results')

fr = lambda t, n: int(np.clip(round((t - 0.0125) / 0.01), 0, n - 1))
tm = lambda f: round(f * 0.01 + 0.0125, 3)

# ---------- pass 1: cuts, edges, nuclei ----------
toks = []; utt = {}; ctrl_flux = []; nuc_stats = C.Counter(); nuc_naive = C.Counter(); nuc_shift = C.Counter()
for u in U_:
    d = feat.get(u['id']); W = u['words']; scr = screen(u['text'], INNOCENT)
    u['key'] = key(u['text']); u['scr'] = scr; u['ok_src'] = d is not None and '[external]' not in u['text']
    if d is None: continue
    mel, f0 = np.asarray(d[3], np.float32), np.asarray(d[4]); n = len(mel)
    e = 10 * np.log10(np.exp(mel).sum(1) + 1e-9); e = np.convolve(np.pad(e, 1, mode='edge'), np.ones(3) / 3, 'valid')
    v = f0 > 0; octv = np.where(v, np.log2(np.maximum(f0, 1) / ref[d[1]]), np.nan)
    cuts = cut_frames(e, W)

    def dip(c, left=True, right=True):
        L = e[max(0, c - 15):c].max() if left and c > 0 else np.inf; Rr = e[c:c + 15].max() if right else np.inf
        return float(min(L, Rr) - e[max(0, c - 1):c + 2].min())
    def flux(c): return float(np.linalg.norm(mel[max(0, c - 3):c].mean(0) - mel[c:c + 3].mean(0))) if 3 <= c < n - 3 else None
    def pjump(c):
        L = octv[max(0, c - 4):c]; Rr = octv[c:c + 4]
        return float(abs(np.nanmedian(L) - np.nanmedian(Rr))) if np.isfinite(L).any() and np.isfinite(Rr).any() else None
    dips = [dip(cuts[0], left=False)] + [dip(c) for c in cuts[1:-1]] + [dip(cuts[-1], right=False)]
    inner = set(cuts)
    for _ in range(3):
        c = rnd.randrange(cuts[0] + 5, max(cuts[0] + 6, cuts[-1] - 5))
        if min(abs(c - x) for x in inner) >= 5 and flux(c) is not None: ctrl_flux.append((flux(c), dip(c), pjump(c), bool((~v[max(0, c - 2):c + 3]).any())))
    # nuclei from the tone model that never heard this corpus
    nuc = None
    try:
        lab = []; own = []
        for i, w in enumerate(W):
            l = labels(w['w']); lab += l; own += [i] * len(l)
        with torch.no_grad(): lp = BASE(torch.tensor(assemble(mel, f0, ref[d[1]]))[None])[0].numpy()
        if lab and len(lp) > 2 * len(lab):
            y = tok(lab); spn = viterbi(lp, y); nuc = C.defaultdict(list)
            for k, (s0, s1) in enumerate(spn): nuc[own[k]].append(tm(2 * (s0 + int(np.argmax(lp[s0:s1 + 1, y[k]]))) + 1))
    except Exception: nuc = None
    utt[u['id']] = dict(cuts=cuts, n=n)
    # Controls for the syllable cross-check (added in review). How often would the same test pass if the words were placed with no
    # aligner at all, by sharing the speech out by letter count? And if each word were given its neighbour's span?
    Lc = np.array([0] + [max(1, len(letters(w['w']))) for w in W], float).cumsum(); ncut = cuts[0] + (cuts[-1] - cuts[0]) * Lc / Lc[-1]
    if nuc is not None:
        for i, w in enumerate(W):
            if not labels(w['w']): continue
            nuc_naive[all(tm(ncut[i]) - .03 <= t <= tm(ncut[i + 1]) + .03 for t in nuc[i])] += 1
            if i + 1 < len(W): nuc_shift[all(tm(cuts[i + 1]) - .03 <= t <= tm(cuts[i + 2]) + .03 for t in nuc[i])] += 1
    for i, w in enumerate(W):
        cs, ce = cuts[i], cuts[i + 1]; nxt = W[i + 1]['w'] if i + 1 < len(W) else None; prv = W[i - 1]['w'] if i else None
        L = w['lets']; vinit = first_is_vowel(w['w'])
        seg1 = (L[1][1] - L[0][1]) if len(L) > 1 else (tm(ce) - L[0][1])
        f1a, f1b = fr(L[0][1], n), fr(L[0][1] + max(seg1, .04), n) + 1
        p1 = float(np.nanmedian(octv[f1a:f1b])) if np.isfinite(octv[f1a:f1b]).any() else None
        lab = labels(w['w']); agreed = None
        pl = W[i - 1]['lets'][-1] if i else None      # span of the vowel(s) at the join: previous word's last vowel onset to this word's next letter (or, for a consonant-initial word, to its first letter)
        jspan = None
        if pl and bare(pl[0]) in VOWELS: jspan = round(((L[1][1] if len(L) > 1 else tm(ce)) if vinit else L[0][1]) - pl[1], 3)
        if nuc is not None and lab: agreed = all(tm(cs) - .03 <= t <= tm(ce) + .03 for t in nuc[i]); nuc_stats[agreed] += 1
        toks.append(dict(u=u['id'], sp=d[1], i=i, n=len(W), w=w['w'], pos='only' if len(W) == 1 else 'initial' if i == 0 else 'final' if i == len(W) - 1 else 'medial',
                         cs=cs, ce=ce, dur=round((ce - cs) * .01, 3), conf=w['conf'], minconf=w['minconf'], dipL=round(dips[i], 1), dipR=round(dips[i + 1], 1),
                         fluxL=flux(cs), pjL=pjump(cs), uvL=bool((~v[max(0, cs - 2):cs + 3]).any()),
                         vinit=vinit, prevV=bool(prv and last_is_vowel(prv)), nextV=bool(nxt and first_is_vowel(nxt)), prev=prv, next=nxt,
                         sameV=bool(prv and vinit and bare(prv)[-1:] == bare(w['w'])[:1]), v1seg=round(seg1, 3), v1p=L[0][2], v1pitch=p1,
                         tone1=lab[0][1] if lab else None, jspan=jspan, nsyl=len(lab), agreed=agreed, src=u['ok_src'], apos="'" in w['w']))
T = toks; print('recordings aligned', len(U_), 'with features', len(utt), 'word tokens', len(T), flush=True)
R = dict(recordings=len(U_), with_features=len(utt), tokens=len(T), speakers=len({t['sp'] for t in T}), hours=round(sum(u['dur'] for u in U_) / 3600, 2))

# ---------- A. boundary plausibility ----------
def jtype(t):
    if t['i'] == 0: return 'utterance start'
    return 'vowel after vowel' if t['vinit'] and t['prevV'] else 'consonant-initial word'
J = C.defaultdict(list)
for t in T: J[jtype(t)].append(t)
cf = np.array([c[0] for c in ctrl_flux]); A = {}
for k, v_ in J.items():
    fl = np.array([t['fluxL'] for t in v_ if t['fluxL'] is not None]); pj = [t['pjL'] for t in v_ if t['pjL'] is not None]
    A[k] = dict(n=len(v_), dip_median=med([t['dipL'] for t in v_]), dip_lt3=pct([t['dipL'] < 3 for t in v_]), dip_lt1=pct([t['dipL'] < 1 for t in v_]), dip_ge6=pct([t['dipL'] >= 6 for t in v_]),
                flux_median=med(fl), flux_beats_control=round(float((fl[:, None] > rnd.sample(list(cf), 400)).mean()), 3) if len(fl) else None,
                pitch_jump_median_oct=med(pj), unvoiced_at_cut=pct([t['uvL'] for t in v_]), letter_p_median=med([t['v1p'] for t in v_]), letter_p_lt_half=pct([t['v1p'] < .5 for t in v_]))
A['control: random point inside a word'] = dict(n=len(ctrl_flux), dip_median=med([c[1] for c in ctrl_flux]), dip_lt3=pct([c[1] < 3 for c in ctrl_flux]), dip_ge6=pct([c[1] >= 6 for c in ctrl_flux]),
                                               flux_median=med(cf), pitch_jump_median_oct=med([c[2] for c in ctrl_flux if c[2] is not None]), unvoiced_at_cut=pct([c[3] for c in ctrl_flux]))
R['boundaries'] = A
R['nuclei_agreement'] = dict(model=NUC_MODEL, words_checked=sum(nuc_stats.values()), agreed=round(nuc_stats[True] / max(1, sum(nuc_stats.values())), 3),
                             control_spans_by_letter_count_agreed=round(nuc_naive[True] / max(1, sum(nuc_naive.values())), 3),
                             control_next_words_span_agreed=round(nuc_shift[True] / max(1, sum(nuc_shift.values())), 3),
                             agreed_voices_that_model_never_trained_on=pct([t['agreed'] for t in T if t['agreed'] is not None and t['sp'] in HELD_B]),
                             agreed_when_aligner_sure=pct([t['agreed'] for t in T if t['agreed'] is not None and t['minconf'] >= MIN_LETTER_P]),
                             agreed_when_aligner_unsure=pct([t['agreed'] for t in T if t['agreed'] is not None and t['minconf'] < MIN_LETTER_P]))
R['unsure_words'] = {k: dict(n=len(ts), dip_median=med([t['dipL'] for t in ts]), dip_ge6=pct([t['dipL'] >= 6 for t in ts]))
                     for k, ts in (('consonant-initial inside, aligner sure', [t for t in T if t['i'] and not t['vinit'] and t['minconf'] >= MIN_LETTER_P]),
                                   ('consonant-initial inside, aligner unsure', [t for t in T if t['i'] and not t['vinit'] and t['minconf'] < MIN_LETTER_P]))}
R['aligner_confidence'] = dict(word_conf_median=med([t['conf'] for t in T]), min_letter_lt_half=pct([t['minconf'] < MIN_LETTER_P for t in T]),
                               raw_min_letter_lt_half_counting_doubled_letters=pct([w['minconf_raw'] < MIN_LETTER_P for u in U_ for w in u['words']]))

# two readings of the same sentence by different speakers: do the words fall at the same relative places?
bykey = C.defaultdict(list)
for u in U_:
    if u['id'] in utt and not u['scr']['annotated']: bykey[u['key']].append(u)
def rel(u):
    c = np.array(utt[u['id']]['cuts'], float); return (c - c[0]) / (c[-1] - c[0]), (c[-1] - c[0]) * .01
def naive(u):
    L = np.array([0] + [max(1, len(letters(w['w']))) for w in u['words']], float).cumsum(); return L / L[-1]
dd = []; dn = []; dns = []; rr = []; pairs = 0; within = []; res = []
for k, us in bykey.items():
    spk = {}
    for u in us: spk.setdefault(u['speaker'], u)
    us = list(spk.values())
    if len(us) < 2 or len(us[0]['words']) < 3: continue
    for a, b in itertools.combinations(us, 2):
        ra, ta = rel(a); rb, tb = rel(b); Tm = (ta + tb) / 2; pairs += 1
        dd += list(np.abs(ra - rb)[1:-1] * Tm); dn += list(np.abs(ra - naive(a))[1:-1] * ta)
        res += list(zip((np.diff(ra) - np.diff(naive(a))) * ta, (np.diff(rb) - np.diff(naive(a))) * tb))
        rr.append(float(np.corrcoef(np.diff(ra), np.diff(rb))[0, 1])); dns.append(float(np.corrcoef(np.diff(ra), np.diff(naive(a)))[0, 1]))
dd = np.array(dd); dn = np.array(dn)
R['two_readings'] = dict(sentences=sum(1 for k, us in bykey.items() if len({u['speaker'] for u in us}) > 1 and len(us[0]['words']) >= 3), pairs=pairs, inner_boundaries=len(dd),
                         median_ms=med(dd * 1000), within_50ms=pct(dd < .05), within_100ms=pct(dd < .1), over_200ms=pct(dd > .2),
                         word_share_correlation_median=med(rr),
                         baseline_letter_count_median_ms=med(dn * 1000), baseline_within_50ms=pct(dn < .05), baseline_word_share_correlation_median=med(dns),
                         # what letter counting cannot explain: does a word that runs long or short for its letters in one voice do so in the other?
                         residual_correlation=round(float(np.corrcoef(np.array(res).T)[0, 1]), 3), residual_words=len(res))

# ---------- B. tone scoring of a clipped token, the way verdict_export.py reports a kit word ----------
def tone(t, lab, nets_=WORDNETS):
    d = feat[t['u']]; a = max(0, t['cs'] - 3); b = min(len(d[3]), t['ce'] + 4); f0 = np.asarray(d[4][a:b])
    if (f0 > 0).sum() < 3: return None
    x = torch.tensor(assemble(np.asarray(d[3][a:b], np.float32), f0, ref[t['sp']]))[None]
    with torch.no_grad(): lps = [n(x)[0] for n in nets_]
    if len(lps[0]) < 2 * len(lab): return None
    sc = score(lps, lab); w = tuple(q for _, q in lab); best = sorted(sc.values(), reverse=True)
    mg = lambda z: sc[z] - (best[1] if sc[z] == best[0] else best[0])
    ks = list(sc); p = np.array([sc[k] for k in ks]); p = np.exp(p - p.max()); p /= p.sum()
    pw = [round(float(sum(q for k, q in zip(ks, p) if k[i] == w[i])), 3) for i in range(len(w))]
    wrong = [mg(w[:i] + (q,) + w[i + 1:]) > TONE_TH for i in range(len(w)) for q in range(3) if q != w[i]]
    top = max(sc, key=sc.get)
    return dict(margin=round(mg(w), 2), pW=pw, verdict='pass' if mg(w) > TONE_TH else 'unsure' if mg(w) > -TONE_TH else 'disagrees',
                wrong_pass=sum(wrong), wrong_n=len(wrong), opposite=any(abs(x - y) == 2 for x, y in zip(w, top)))

LOOSE_S = 0.15         # the looser duration floor, reported beside the strict one
def gates(t, MIN_S=MIN_S):
    """Everything except tone. Returns the name of the first gate failed, or None."""
    if not t['src'] or t['apos']: return 'source'
    if t['minconf'] < MIN_LETTER_P: return 'aligner unsure'
    if t['agreed'] is False: return 'syllables outside span'
    if t['dur'] < max(MIN_S, MIN_S_PER_SYL * max(1, t['nsyl'])): return 'too short'
    if t['dipL'] < EDGE_DB or t['dipR'] < EDGE_DB: return 'no edge'
    return None

byw = C.defaultdict(list)
for t in T: byw[t['w']].append(t)
for t in T: t['gate'] = gates(t); t['gate2'] = gates(t, LOOSE_S)

def study(word, lab, cap=CAP, only_clean=False):
    ts = [t for t in byw[word] if t['src']]
    if only_clean: ts = [t for t in ts if t['gate2'] is None]
    ts = rnd.sample(ts, cap) if len(ts) > cap else ts
    for t in ts:
        if 'tone' not in t:
            t['tone'] = tone(t, lab)
            t['toneF'] = tone(t, lab, [FOLD[foldof[t['sp']]]]) if t['tone'] and FOLD else None
    return ts

kitdur = {}
for k, w in kit1.items():
    try:
        e = energy_db(load(os.path.join(KIT, w['audio']))); on = np.nonzero(e > np.percentile(e, 95) - 30)[0]; kitdur[k] = round((on[-1] - on[0] + 1) * .01, 3)
    except Exception: pass
kv = {r['word']: r for r in json.load(open(os.path.join(REPO, 'tools', 'tonecheck', 'verdicts.json')))['rows']}

K = {}; scored = []
for k, w in kit1.items():
    ts_all = byw.get(k, [])
    if not ts_all: continue
    lab = labels(k); ts = study(k, lab) if lab else []
    sc = [t for t in ts if t.get('tone')]; scored += sc          # the random sample: used for every rate below
    more = [t for t in (study(k, lab, cap=24, only_clean=True) if lab else []) if t.get('tone')]   # plus more gate-clean clips, so a frequent word's few clean clips are not missed
    pool = list({id(t): t for t in sc + more}.values())
    clean = [t for t in pool if t['gate'] is None]
    okp = [t for t in clean if t['tone']['verdict'] == 'pass']; okv = [t for t in clean if t['tone']['verdict'] != 'disagrees' and not t['tone']['opposite']]
    K[k] = dict(id=w['id'], gloss=w['gloss'], person=w['person'], tokens=len(ts_all), speakers=len({t['sp'] for t in ts_all}), positions=dict(C.Counter(t['pos'] for t in ts_all)),
                vinit=first_is_vowel(k), nsyl=len(lab), kit_s=kitdur.get(k), clip_s_median=med([t['dur'] for t in ts_all]), clip_s_medial=med([t['dur'] for t in ts_all if t['pos'] == 'medial']),
                clip_s_final=med([t['dur'] for t in ts_all if t['pos'] == 'final']),
                scored=len(sc), tone_pass=sum(t['tone']['verdict'] == 'pass' for t in sc), tone_disagrees=sum(t['tone']['verdict'] == 'disagrees' for t in sc),
                gate_fail=dict(C.Counter(t['gate'] or 'clean' for t in ts if t.get('tone'))), clean=len(clean), clean_pass=len(okp), clean_pass_speakers=len({t['sp'] for t in okp}),
                clean_veto=len(okv), clean_veto_speakers=len({t['sp'] for t in okv}),
                loose_pass=sum(t['gate2'] is None and t['tone']['verdict'] == 'pass' for t in pool), loose_pass_speakers=len({t['sp'] for t in pool if t['gate2'] is None and t['tone']['verdict'] == 'pass'}), kit_verdict=(kv.get(w['id']) or {}).get('verdict'))
R['kit'] = dict(single_word_displays=len(kit1), found=len(K), tokens=sum(k['tokens'] for k in K.values()), found_3plus=sum(k['tokens'] >= 3 for k in K.values()),
                multiword_found=sum(1 for k in kitw if len(k) > 1 and any(tuple(w['w'] for w in u['words'][i:i + len(k)]) == k for u in U_ for i in range(len(u['words']) - len(k) + 1))),
                multiword_displays=sum(1 for k in kitw if len(k) > 1),
                positions=dict(C.Counter(t['pos'] for k in K for t in byw[k])))
# duration against the citation take, same speech-extent rule for both
ratio = C.defaultdict(list)
for k, v_ in K.items():
    if v_['kit_s']:
        for t in byw[k]: ratio[(min(v_['nsyl'], 4), t['pos'])].append(t['dur'] / v_['kit_s'])
R['duration'] = {f'{n} syll, {p}': dict(n=len(a), clip_over_kit_median=med(a)) for (n, p), a in sorted(ratio.items())}
R['duration']['kit speech extent median s by syllables'] = {n: med([kitdur[k] for k in K if K[k]['nsyl'] == n and k in kitdur]) for n in (1, 2, 3, 4)}
R['duration']['clip median s by syllables (medial)'] = {n: med([t['dur'] for k in K for t in byw[k] if K[k]['nsyl'] == n and t['pos'] == 'medial']) for n in (1, 2, 3, 4)}

def rate(ts, f=lambda t: t['tone']['verdict'] == 'pass'): return dict(n=len(ts), rate=pct([f(t) for t in ts]))
def ctx(t): return 'utterance-initial' if t['i'] == 0 else 'vowel after vowel' if t['vinit'] and t['prevV'] else 'consonant-initial, inside' 
tn = {}
for name, key_ in (('all scored clips', lambda t: True), ('speakers the word models never heard in pre-training', lambda t: t['sp'] in HELD_B), ('gate-clean clips', lambda t: t['gate'] is None)):
    ts = [t for t in scored if key_(t)]
    tn[name] = dict(n=len(ts), written_first=pct([t['tone']['margin'] > 0 for t in ts]), passes=pct([t['tone']['verdict'] == 'pass' for t in ts]), disagrees=pct([t['tone']['verdict'] == 'disagrees' for t in ts]),
                    opposite_preferred=pct([t['tone']['opposite'] for t in ts]),
                    one_tone_wrong_spelling_passes=round(sum(t['tone']['wrong_pass'] for t in ts) / max(1, sum(t['tone']['wrong_n'] for t in ts)), 4),
                    fold_model_written_first=pct([t['toneF']['margin'] > 0 for t in ts if t['toneF']]), fold_model_passes=pct([t['toneF']['verdict'] == 'pass' for t in ts if t['toneF']]),
                    syllable_p_written_median=med([p for t in ts for p in t['tone']['pW']]))
tn['by context'] = {c: dict(n=len(ts), written_first=pct([t['tone']['margin'] > 0 for t in ts]), passes=pct([t['tone']['verdict'] == 'pass' for t in ts]), first_syllable_p_written=med([t['tone']['pW'][0] for t in ts]),
                            fold_written_first=pct([t['toneF']['margin'] > 0 for t in ts if t['toneF']]))
                    for c in ('utterance-initial', 'vowel after vowel', 'consonant-initial, inside') for ts in [[t for t in scored if ctx(t) == c]]}
tn['by position'] = {p: dict(n=len(ts), written_first=pct([t['tone']['margin'] > 0 for t in ts]), passes=pct([t['tone']['verdict'] == 'pass' for t in ts])) for p in ('initial', 'medial', 'final') for ts in [[t for t in scored if t['pos'] == p]]}
tn['by syllables'] = {n: dict(n=len(ts), written_first=pct([t['tone']['margin'] > 0 for t in ts]), passes=pct([t['tone']['verdict'] == 'pass' for t in ts]), chance_first=round(3.0 ** -n, 3)) for n in (1, 2, 3, 4) for ts in [[t for t in scored if t['nsyl'] == n]]}
kvs = [r for r in kv.values() if r['word'] in {w['id'] for w in kit1.values()}]
tn['kit citation takes, same model and threshold'] = dict(n=len(kvs), passes=pct([r['verdict'] == 'pass' for r in kvs]), disagrees=pct([r['verdict'] == 'disagrees' for r in kvs]))
R['tone'] = tn

# ---------- C. does the first vowel survive after a preceding vowel? ----------
fv = [t for k in K for t in byw[k] if K[k]['vinit'] and t['src']]
grp = dict(after=[t for t in fv if t['i'] > 0 and t['prevV']], initial=[t for t in fv if t['i'] == 0])
def own_beat(t): return t['v1seg'] >= VOWEL_MS and t['v1p'] >= .5
V = {}
for g, ts in grp.items():
    V[g] = dict(n=len(ts), first_vowel_ms_median=round(1000 * float(np.median([t['v1seg'] for t in ts]))) if ts else None, under_60ms=pct([t['v1seg'] < VOWEL_MS for t in ts]),
                letter_p_lt_half=pct([t['v1p'] < .5 for t in ts]), own_beat=pct([own_beat(t) for t in ts]), dip_lt3=pct([t['dipL'] < 3 for t in ts]), dip_ge6=pct([t['dipL'] >= 6 for t in ts]),
                own_beat_and_edge=pct([own_beat(t) and t['dipL'] >= EDGE_DB for t in ts]), same_vowel_as_previous=pct([t['sameV'] for t in ts]),
                first_syllable_p_written_median=med([t['tone']['pW'][0] for t in ts if t.get('tone')]),
                first_syllable_tone_kept=pct([t['tone']['pW'][0] > .5 for t in ts if t.get('tone')]))
    for nm, q in (('low', 2), ('mid', 1)):
        V[g][f'pitch_{nm}_oct'] = med([t['v1pitch'] for t in ts if t['tone1'] == q and t['v1pitch'] is not None]); V[g][f'n_{nm}'] = sum(1 for t in ts if t['tone1'] == q and t['v1pitch'] is not None)
V['after']['same vowel: own beat'] = pct([own_beat(t) for t in grp['after'] if t['sameV']]); V['after']['different vowel: own beat'] = pct([own_beat(t) for t in grp['after'] if not t['sameV']])
allv = [t for t in T if t['vinit'] and t['i'] > 0 and t['prevV'] and t['src']]
V['every vowel-initial word after a vowel, kit or not'] = dict(n=len(allv), own_beat=pct([own_beat(t) for t in allv]), dip_lt3=pct([t['dipL'] < 3 for t in allv]), dip_lt1=pct([t['dipL'] < 1 for t in allv]), dip_ge6=pct([t['dipL'] >= 6 for t in allv]),
                                                              pitch_low=med([t['v1pitch'] for t in allv if t['tone1'] == 2 and t['v1pitch'] is not None]), pitch_mid=med([t['v1pitch'] for t in allv if t['tone1'] == 1 and t['v1pitch'] is not None]))
cin = [t for t in T if not t['vinit'] and t['i'] > 0 and t['src']]
one = [t['jspan'] for t in cin if t['jspan'] is not None]; two = [t['jspan'] for t in allv if t['jspan'] is not None]; two_same = [t['jspan'] for t in allv if t['jspan'] is not None and t['sameV']]; m1 = float(np.median(one))
V['length of the vowels at the join'] = dict(one_vowel_before_a_consonant_ms=round(m1 * 1000), n_one=len(one), two_vowels_ms=round(float(np.median(two)) * 1000), n_two=len(two),
                                             two_vowels_no_longer_than_1_3x_one=pct([x < 1.3 * m1 for x in two]), two_vowels_no_longer_than_one=pct([x <= m1 for x in two]),
                                             same_vowel_twice_ms=round(float(np.median(two_same)) * 1000), same_vowel_no_longer_than_1_3x_one=pct([x < 1.3 * m1 for x in two_same]))
V['consonant-initial word inside, first syllable pitch'] = {nm: med([t['v1pitch'] for t in cin if t['tone1'] == q and t['v1pitch'] is not None]) for nm, q in (('high', 0), ('mid', 1), ('low', 2))}
R['first_vowel'] = V

# ---------- D. yield ----------
def tally(D_):
    f = lambda key_, n, s: sum(1 for v in D_.values() if v[key_] >= n and v[key_ + '_speakers'] >= s)
    return dict(words=len(D_), any_clean_clip_before_tone=sum(v['clean'] > 0 for v in D_.values()),
                strict_pass_1=f('clean_pass', 1, 1), strict_pass_2_speakers=f('clean_pass', 2, 2), strict_pass_3_speakers=f('clean_pass', 3, 3),
                veto_only_1=f('clean_veto', 1, 1), veto_only_2_speakers=f('clean_veto', 2, 2), loose_floor_pass_1=f('loose_pass', 1, 1), loose_floor_pass_2_speakers=f('loose_pass', 2, 2))
Y = dict(kit=tally(K), kit_vowel_initial=tally({k: v for k, v in K.items() if v['vinit']}), kit_consonant_initial=tally({k: v for k, v in K.items() if not v['vinit']}))
Y['kit_gate_failures_of_scored_clips'] = dict(C.Counter(t['gate'] or 'clean' for t in scored))
Y['kit_gate_failures_all_tokens'] = dict(C.Counter(t['gate'] or 'clean' for k in K for t in byw[k]))
kt_ = [t for k in K for t in byw[k]]      # each gate on its own, whatever the others say (the table above counts only the first gate failed)
Y['kit_tokens_failing_each_gate_alone'] = dict(n=len(kt_), too_short=pct([t['dur'] < max(MIN_S, MIN_S_PER_SYL * max(1, t['nsyl'])) for t in kt_]), no_edge=pct([t['dipL'] < EDGE_DB or t['dipR'] < EDGE_DB for t in kt_]),
                                               aligner_unsure=pct([t['minconf'] < MIN_LETTER_P for t in kt_]), syllables_outside_span=pct([t['agreed'] is False for t in kt_]))
Y['kit_gate_clean_clips_never_tone_scored'] = dict(clips=sum(1 for t in kt_ if t['gate'] is None and 'tone' not in t),
                                                   words_that_might_gain=sorted(k for k, v in K.items() if not (v['clean_pass'] >= 2 and v['clean_pass_speakers'] >= 2) and any(t['gate'] is None and 'tone' not in t for t in byw[k])))
Y['kit_words_strict_2_speakers'] = sorted(k for k, v in K.items() if v['clean_pass'] >= 2 and v['clean_pass_speakers'] >= 2)
Y['kit_words_strict_1'] = sorted(k for k, v in K.items() if v['clean_pass'] >= 1)
def newstudy(cands):
    Nw = {}
    for w in cands:
        lab = labels(w)
        if not lab or not byw.get(w): continue
        ts2 = [t for t in study(w, lab, cap=16, only_clean=True) if t.get('tone')]; ts = [t for t in ts2 if t['gate'] is None]; lp_ = [t for t in ts2 if t['tone']['verdict'] == 'pass']
        okp = [t for t in ts if t['tone']['verdict'] == 'pass']; okv = [t for t in ts if t['tone']['verdict'] != 'disagrees' and not t['tone']['opposite']]
        Nw[w] = dict(loose_pass=len(lp_), loose_pass_speakers=len({t['sp'] for t in lp_}), tokens=len(byw[w]), vinit=first_is_vowel(w), clean=sum(t['gate'] is None for t in byw[w]), clean_pass=len(okp), clean_pass_speakers=len({t['sp'] for t in okp}), clean_veto=len(okv), clean_veto_speakers=len({t['sp'] for t in okv}))
    return Nw
NC = newstudy(curnew); Y['curriculum_new'] = dict(candidates=len(curnew), found=len(NC), **tally(NC))
Y['curriculum_new_words_strict_2_speakers'] = sorted((w, curnew[w]) for w, v in NC.items() if v['clean_pass'] >= 2 and v['clean_pass_speakers'] >= 2)
Y['curriculum_new_words_strict_1'] = sorted((w, curnew[w]) for w, v in NC.items() if v['clean_pass'] >= 1)
other = [w for w in byw if w not in kit1 and w not in curnew and len(byw[w]) >= 2]
NO = newstudy(other); Y['any_other_word_2plus_tokens'] = dict(candidates=len(other), **tally(NO))
R['yield'] = Y; R['thresholds'] = dict(min_letter_p=MIN_LETTER_P, edge_db=EDGE_DB, min_s=MIN_S, min_s_per_syllable=MIN_S_PER_SYL, tone_margin=round(TONE_TH, 2), cap_per_word=CAP, vowel_ms=VOWEL_MS, loose_min_s=LOOSE_S)

# ---------- E. sentences: suitability screen, and "hear it in the wild" ----------
sent = {}
for u in U_: sent.setdefault(u['key'], []).append(u)
def short(k): return 2 <= len(k.split()) <= 6
S = dict(distinct=len(sent), short_2_to_6_words=sum(short(k) for k in sent), up_to_8_words=sum(2 <= len(k.split()) <= 8 for k in sent),
         up_to_8_words_pass_screen_no_names=sum(2 <= len(k.split()) <= 8 and not us[0]['scr']['A'] and not us[0]['scr']['B'] and not us[0]['scr']['names'] for k, us in sent.items()))
keep = {}
for k, us in sent.items():
    if not short(k): continue
    s = us[0]['scr']; clean = [u for u in us if u['ok_src'] and not u['scr']['annotated']]
    keep[k] = dict(A=bool(s['A']), B=bool(s['B']), Cc=bool(s['C']), names=s['names'] > 0, clean=clean)
S['short_flagged_tier_A'] = sum(v['A'] for v in keep.values()); S['short_flagged_tier_B_only'] = sum(v['B'] and not v['A'] for v in keep.values())
S['short_pass_A'] = sum(not v['A'] for v in keep.values()); S['short_pass_A_and_B'] = sum(not v['A'] and not v['B'] for v in keep.values())
S['short_pass_and_no_names'] = sum(not v['A'] and not v['B'] and not v['names'] for v in keep.values())
S['short_pass_A_B_flagged_by_loose_tier_C'] = sum(v['Cc'] and not v['A'] and not v['B'] for v in keep.values())
S['short_pass_A_B_C'] = sum(not v['A'] and not v['B'] and not v['Cc'] for v in keep.values())
S['short_pass_A_B_C_and_no_names'] = sum(not v['A'] and not v['B'] and not v['Cc'] and not v['names'] for v in keep.values())
S['loose_tier_C_flag_counts'] = dict(C.Counter(f'{w} ~ {a}' for k in keep if not keep[k]['A'] and not keep[k]['B'] for w, a in sent[k][0]['scr']['C']).most_common(40))
good = {k: v for k, v in keep.items() if not v['A'] and not v['B'] and not v['Cc'] and not v['names'] and v['clean']}
S['short_pass_no_names_with_a_clean_recording'] = len(good); S['...of those read by two or more speakers'] = sum(len({u['speaker'] for u in v['clean']}) > 1 for v in good.values())
S['...of those with a kit word in them'] = sum(any(w in kit1 for w in k.split()) for k in good)
S['flag_counts'] = dict(C.Counter(w for k in keep for w in sent[k][0]['scr']['A'] + sent[k][0]['scr']['B']).most_common(20))
allsure = lambda u: min(w['minconf'] for w in u['words']) >= MIN_LETTER_P
S['recordings_where_every_word_is_sure'] = dict(all=pct([allsure(u) for u in U_]), short_suitable=pct([allsure(u) for v in good.values() for u in v['clean']]), short_suitable_n=sum(allsure(u) for v in good.values() for u in v['clean']),
                                                short_suitable_sentences=sum(any(allsure(u) for u in v['clean']) for v in good.values()))
R['sentences'] = S
wild = {}
for k, v in good.items():
    for u in v['clean']:
        c = utt[u['id']]['cuts']
        for i, w in enumerate(u['words']):
            if w['w'] in kit1 and w['minconf'] >= MIN_LETTER_P:
                wild.setdefault(kit1[w['w']]['id'], []).append(dict(src=u['id'], voice=u['id'][2], speaker=u['speaker'], text=u['text'], word=i,
                                                                  words=[dict(w=x['w'], start=tm(c[j]), end=tm(c[j + 1])) for j, x in enumerate(u['words'])]))
R['wild'] = dict(kit_words_with_a_sentence=len(wild), with_2plus_speakers=sum(len({x['speaker'] for x in v}) > 1 for v in wild.values()),
                 with_both_a_woman_and_a_man=sum(len({x['voice'] for x in v}) > 1 for v in wild.values()),
                 word_and_recording_pairs=sum(len(v) for v in wild.values()), distinct_recordings=len({x['src'] for v in wild.values() for x in v}),
                 distinct_sentences=len({key(x['text']) for v in wild.values() for x in v}))
json.dump(dict(credit='Sentences and timings from OpenSLR 86 (Google), https://www.openslr.org/86/, CC BY-SA 4.0. Word timings made here with MMS_FA; nobody has listened.', words=wild),
          open(os.path.join(OUT, 'wild.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
json.dump(R, open(os.path.join(OUT, 'report.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
json.dump(dict(kit=K, curriculum_new=NC), open(os.path.join(OUT, 'words.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
with open(os.path.join(OUT, 'tokens.jsonl'), 'w', encoding='utf8') as f:
    for t in T: f.write(json.dumps(t, ensure_ascii=False, default=lambda o: o.item() if hasattr(o, 'item') else str(o)) + '\n')
# The small files kept in the repository (tools/aligner/results/). No audio, and no column that ties a result to a named person.
os.makedirs(RESULTS, exist_ok=True)
json.dump(R, open(os.path.join(RESULTS, 'report.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
strip = lambda v: {a: b for a, b in v.items() if a not in ('person', 'kit_verdict')}
json.dump(dict(kit={k: strip(v) for k, v in K.items()}, curriculum_new=NC), open(os.path.join(RESULTS, 'words.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
json.dump(dict(credit='Sentences and timings from OpenSLR 86 (Google), https://www.openslr.org/86/, CC BY-SA 4.0. Word timings made here with MMS_FA; nobody has listened.',
               note='"Hear it in the wild": for each kit word id, [recording id, index of the word] in short OpenSLR 86 sentences that pass the keyword screen (tiers A, B and the loose tier C), carry no names, and where the aligner was sure of that word. sentences[recording id].words = [word, start s, end s] in the original wav. Nobody has listened, and nobody has read the sentences.',
               index={k: [[x['src'], x['word']] for x in v] for k, v in wild.items()},
               sentences={x['src']: dict(text=x['text'], voice=x['voice'], words=[[w['w'], w['start'], w['end']] for w in x['words']]) for v in wild.values() for x in v}),
          open(os.path.join(RESULTS, 'wild.json'), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(json.dumps({k: v for k, v in R.items()}, ensure_ascii=False, indent=1))
