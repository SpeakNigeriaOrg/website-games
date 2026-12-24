"""Stitch bench: which sentence frames can be built from single-word recordings?   python bench.py   (one process, two threads: about 1 minute of CPU on an idle laptop with the decode cache warm, 4 to 6 minutes when the machine is busy)
Writes out/results.json, out/report.txt and out/*.wav. Method and limits: plan/prototypes/stitch-bench.md"""
import collections, json, os, pickle, random, re, sys, time
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sb import *
import frames as FR

T0 = time.time(); OUT = os.path.join(HERE, 'out'); os.makedirs(OUT, exist_ok=True)
SLR = os.environ.get('SLR_PKL', '/private/tmp/claude-501/s/727468580250/scratchpad/tone/slr.pkl')
rep = []
def say(*a):
    s = ' '.join(str(x) for x in a); print(s, flush=True); rep.append(s)
med = lambda v: round(float(np.median(v)), 2) if len(v) else None
q = lambda v, p: round(float(np.quantile(v, p)), 2) if len(v) else None
mean = lambda v: round(float(np.mean(v)), 3) if len(v) else None

# ---------------- kit ----------------
W = kit(); BYID = {w['id']: w for w in W}
_pc = [p_ for p_, _ in collections.Counter(w['person'] for w in W).most_common()]
MAIN = _pc[0]                                            # the voice with most of the kit; no names are written to any output
VOICE = {p_: 'main voice' if i == 0 else f'voice {chr(65 + i)}' for i, p_ in enumerate(_pc)}
PREF = {'nù': 'nu_clean', 'sọ': 'so_say', 'ẹkùn': 'ekun_leopard', 'pa': 'pa_kill', 'tó': 'to_enough', 'mọ́': 'mo_against', 'kọ': 'ko_write',
        'a': 'a_we', 'fẹ́': 'fe_want', 'ti': 'ti_have', 'rìn': 'rin_to_walk', 'yà': 'ya_comb'}
BYDISP = collections.defaultdict(list)
for w in W: BYDISP[clean(w['display'])].append(w)
def resolve(name):
    """kit word for 'form' or 'form#id-prefix' ('_' joins a multi-word entry); the main voice first"""
    form, _, hint = name.partition('#'); form = clean(form.replace('_', ' ')); c = BYDISP.get(form, [])
    if hint: c = [w for w in c if w['id'].startswith(hint)]
    elif form in PREF: c = [w for w in c if w['id'].startswith(PREF[form])] or c
    if not c: raise SystemExit(f'not a kit form: {name}')
    return sorted(c, key=lambda w: (w['person'] != MAIN, w.get('alignStatus') != 'ok'))[0]
aligned = lambda w: w.get('alignStatus') == 'ok' or w['audio'].endswith(N_FILE)
NOUN_CAT = {'body', 'object', 'food', 'animal', 'people', 'placeNature', 'abstract', 'time'}
VERB_CAT = {'action', 'transfer', 'mental', 'state'}
XN = set(FR.THINGS + FR.KIN + FR.HUMANS + FR.S('ẹni, orin, ara, ọ̀rọ̀, èsì, ọdún, ìfẹ́, ẹ̀rín, ìran, èyí, ìyẹn'))
XV = set(FR.VERBS) | set(FR.VO_HIGH_MID) | {k.split('#')[0] for k in FR.VO_LOW} | set(FR.S('wà, jẹ́, ràn, hàn, kọ, parí, dìmú, dìmọ́, yá, yí, ná, rántí, padé, rọ̀, mọ́'))
def klass(w):
    d = w['display']
    if d in XV or w.get('category') in VERB_CAT: return 'V'
    if d in XN or w.get('category') in NOUN_CAT: return 'N'
    return 'x'
LOW = {base(k.split('#')[0]): resolve(k) for k in FR.VO_LOW}          # letters -> the kit's low take
SUBJ = {'mo', 'a', 'ó', 'o', 'ẹ'}; MOD = {'kékeré', 'dáadáa', 'yìí', 'yẹn'}
def jtype(l, r, changed=False):
    a, b = l['display'], r['display']; ka, kb = klass(l), klass(r)
    if a == 'ń': return 'ń+V'
    if b == 'ń': return 'S+ń'
    if a == 'ti' and kb == 'V': return 'ti+V'
    if b == 'ti': return 'S+ti'
    if a == 'má': return 'má+V'
    if a == 'kò': return 'kò+V'
    if b == 'kò': return 'S+kò'
    if b == 'mi' and ka == 'N': return 'N+mi'
    if a == 'ní' and kb == 'N': return 'ní+N'
    if b == 'ní' and a == 'wà': return 'wà+ní'
    if b in MOD and ka == 'N': return 'N+modifier'
    if a == 'fẹ́': return 'fẹ́+X'
    if a in SUBJ and kb == 'V': return 'pron+V'
    if ka == 'V' and kb == 'N': return 'V+object(low verb)' if changed or base(a) in LOW and a != base(a) else 'V+object'
    if b == 'wá' and ka == 'N': return 'object+wá'
    if ka == 'N' and kb == 'V': return 'N+V'
    return 'other'
vv = lambda l, r: nfc(U.normalize('NFD', r['display'])[0]) in 'aeiouAEIOUẹọ' or U.normalize('NFD', r['display'].lower())[0] in 'aeiou'

M = nets(['b1.pt', 'b2.pt'])                                           # never heard the kit's voices
EX = json.load(open(os.path.join(KIT, 'examples.json')))['examples']
for x in EX: x['display'] = nfc(x['display']).strip()
FEX = [x for x in EX if x['person'] == MAIN and not x['checks']]     # the kit's main voice; recordings an automatic check flagged are left out

# ---------------- 0. the voice's reference pitch ----------------
ex16 = {x['id']: to16(decode48(os.path.join(KIT, x['audio']))) for x in FEX}
MAINW = [w for w in W if w['person'] == MAIN]
kit16 = {w['id']: to16(decode48(os.path.join(KIT, w['audio']))) for w in MAINW}
ref_sent = med_f0(list(ex16.values())); ref_word = med_f0(list(kit16.values())); REF = ref_sent
say(f'# 0. main voice: median pitch in whole sentences {ref_sent:.1f} Hz, in single-word takes {ref_word:.1f} Hz '
    f'({12*np.log2(ref_word/ref_sent):+.2f} semitones). Everything below is in semitones from the sentence median.')
say(f'   decoded {len(ex16)} sentences and {len(kit16)} word takes in {time.time()-T0:.0f} s')

# ---------------- 1. natural sentences and single words, measured the same way ----------------
NAT = {}
for x in FEX:
    a = analyse(x['display'], M, REF, ex16[x['id']])
    if a: NAT[x['id']] = a
def toneacc(As):
    s = [y for a in As for y in a['syl']]; n = len(s)
    by = {t: [y['win'] == t for y in s if y['tone'] == t] for t in range(3)}
    return dict(syllables=n, writtenWins=mean([y['win'] == y['tone'] for y in s]), high=mean(by[0]), mid=mean(by[1]), low=mean(by[2]),
                oppositeWins=mean([abs(y['win'] - y['tone']) == 2 for y in s]))
KW = {}
for w in MAINW:
    a = analyse(w['display'], M, REF, kit16[w['id']])
    if a: KW[w['id']] = a
RES = dict(ref=dict(sentenceHz=ref_sent, wordHz=ref_word), tone=dict(naturalSentences=toneacc(NAT.values()), singleWords=toneacc(KW.values())))
say('# 1. tone model (b1+b2), share of syllables whose written tone beats the other two')
say('   natural sentences, main voice:', RES['tone']['naturalSentences']); say('   single-word takes, main voice:', RES['tone']['singleWords'])
rates = [a['rate'] for a in NAT.values() if a['rate']]; wr = [a['rate'] for a in KW.values() if a['rate']]
perS = [a['speechS'] / a['n'] for a in NAT.values()]; perW = [a['speechS'] / a['n'] for a in KW.values()]
RES['rate'] = dict(naturalSylPerS=[q(rates, .25), med(rates), q(rates, .75)], singleWordSylPerS=[q(wr, .25), med(wr), q(wr, .75)],
                   naturalSPerSyl=med(perS), singleWordSPerSyl=med(perW))
say('   speaking rate syll/s (quartiles): natural', RES['rate']['naturalSylPerS'], ' single words', RES['rate']['singleWordSylPerS'])

# ---------------- 2. stitched runs against the same words inside a natural sentence ----------------
SAFE_LOW = {'ra', 'gba', 'wo', 'fọ', 'ka', 'fa', 'wọ', 'tẹ', 'nu', 'ya', 'ru'}   # not kan (also 'one'), di (also 'become'), ti (also the perfect marker)
def map_token(t):
    """-> (kit word in the main voice, how) for a written token; how: exact | lowverb | subjlow | None"""
    c = [w for w in BYDISP.get(clean(t), []) if w['person'] == MAIN and ' ' not in w['display']]
    if c:
        if clean(t) in PREF: c = [w for w in c if w['id'].startswith(PREF[clean(t)])] or c
        return sorted(c, key=lambda w: w.get('alignStatus') != 'ok')[0], 'exact'
    if clean(t) == base(t) and base(t) in SAFE_LOW and LOW[base(t)]['person'] == MAIN: return LOW[base(t)], 'lowverb'
    if clean(t) == 'mò': return resolve('mo'), 'subjlow'
    return None, None
def runs(text):
    toks = text.split(); out = []; cur = []
    for i, t in enumerate(toks):
        w, how = map_token(t) if nsyl(t) else (None, None)
        if w and nsyl(w['display']) == nsyl(t): cur.append((i, t, w, how))
        else:
            if len(cur) > 1: out.append(cur)
            cur = []
        if re.search(r'[,;.!?]$', t):
            if len(cur) > 1: out.append(cur)
            cur = []
    if len(cur) > 1: out.append(cur)
    return out
def tokmap(text):
    """token index -> (first syllable, count)"""
    out = {}; k = 0
    for i, t in enumerate(text.split()):
        m = nsyl(t); out[i] = (k, m); k += m
    return out
def compare(aN, text, run, src, mode='engine', keep=None):
    words = [w for _, _, w, _ in run]; x, marks = stitch(words, mode); stext = ' '.join(w['display'] for w in words)
    aS = analyse(stext, M, REF, to16(x))
    if not aS: return None
    tm = tokmap(text); sm = tokmap(stext); J = []; SY = []
    for j, (i, t, w, how) in enumerate(run):
        k0, m = tm[i]; s0, _ = sm[j]
        for d in range(m):
            n_, s_ = aN['syl'][k0 + d], aS['syl'][s0 + d]
            SY.append(dict(tok=t, kit=w['display'], how=how, natSt=n_['st'], stiSt=s_['st'], natTone=n_['tone'], stiTone=s_['tone'],
                           natWin=n_['win'], stiWin=s_['win'], natLp=n_['lp'], stiLp=s_['lp']))
        if j:
            pi, pt, pw, ph = run[j - 1]; pk, pm = tm[pi]; ps, _ = sm[j - 1]
            J.append(dict(type=jtype(pw, w, ph == 'lowverb'), left=pt, right=t, vv=bool(vv(pw, w)), aligned=aligned(pw) and aligned(w), src=src,
                          nat=join(aN, pk + pm - 1, k0), sti=join(aS, ps + pm - 1, s0)))
    a = np.array([[y['natSt'], y['stiSt']] for y in SY if y['natSt'] is not None and y['stiSt'] is not None])
    k0 = tm[run[0][0]][0]; k1 = sum(tm[run[-1][0]]) - 1
    r = dict(src=src, natural=text, stitched=stext, n=len(SY), J=J, SY=SY,
             rmse=round(float(np.sqrt(np.mean((a[:, 0] - a[:, 0].mean() - a[:, 1] + a[:, 1].mean()) ** 2))), 2) if len(a) > 1 else None,
             offset=round(float((a[:, 1] - a[:, 0]).mean()), 2) if len(a) else None,
             spanNat=round(aN['syl'][k1]['t'] - aN['syl'][k0]['t'], 3), spanSti=round(aS['syl'][-1]['t'] - aS['syl'][0]['t'], 3),
             stiRate=aS['rate'], stiS=aS['speechS'], whole=len(run) == sum(1 for t in text.split() if nsyl(t)),
             rangeNat=round(float(np.ptp(a[:, 0])), 2) if len(a) > 2 else None, rangeSti=round(float(np.ptp(a[:, 1])), 2) if len(a) > 2 else None)
    if keep is not None: keep.append((x, r))
    return r
RUNS = []; RUNS_E = []; RUNS_T = []
NATSRC = [(x['id'], x['display'], NAT[x['id']]) for x in FEX if x['id'] in NAT]
for w in MAINW:                      # kit phrases recorded whole are natural references too
    if ' ' in w['display'] and w['id'] in KW and w.get('alignStatus') == 'ok': NATSRC.append(('kit:' + w['id'], w['display'], KW[w['id']]))
for sid, text, a in NATSRC:
    for run in runs(text):
        r = compare(a, text, run, sid)
        if r: RUNS.append(r)
        r = compare(a, text, run, sid, 'energy')
        if r: RUNS_E.append(r)
        r = compare(a, text, run, sid, 'tight')
        if r: RUNS_T.append(r)
say(f'# 2. {len(RUNS)} stretches of 2+ kit words found inside {len({r["src"] for r in RUNS})} natural recordings of the main voice; '
    f'{sum(r["whole"] for r in RUNS)} are whole sentences. {sum(len(r["J"]) for r in RUNS)} joins. ({time.time()-T0:.0f} s)')

# ---------------- 3. noise floors: natural against natural ----------------
def crmse(sa, sb_):
    a = np.array([[x['st'], y['st']] for x, y in zip(sa, sb_) if x['st'] is not None and y['st'] is not None])
    return float(np.sqrt(np.mean((a[:, 0] - a[:, 0].mean() - a[:, 1] + a[:, 1].mean()) ** 2))) if len(a) == len(sa) and len(a) > 1 else None
def windows(aA, aB, store):
    """contour distance over every stretch of L syllables, so short stitched stretches are compared with equally short natural ones"""
    n = min(aA['n'], aB['n'])
    for L in range(2, 9):
        for s0 in range(0, n - L + 1, L):
            r = crmse(aA['syl'][s0:s0 + L], aB['syl'][s0:s0 + L])
            if r is not None: store[L].append(r)
WIN_SELF = collections.defaultdict(list); WIN_SLR = collections.defaultdict(list); WIN_DIFF = collections.defaultdict(list)
def nn_rows(aA, aB, text, src):
    """every join and syllable of one sentence said twice"""
    tm = tokmap(text); toks = [i for i, t in enumerate(text.split()) if tm[i][1]]; J = []
    for p, c in zip(toks, toks[1:]):
        if re.search(r'[,;.!?]$', text.split()[p]): continue
        i, j = sum(tm[p]) - 1, tm[c][0]; J.append(dict(nat=join(aA, i, j), sti=join(aB, i, j), src=src, type='floor'))
    a = np.array([[x['st'], y['st']] for x, y in zip(aA['syl'], aB['syl']) if x['st'] is not None and y['st'] is not None])
    return J, (round(float(np.sqrt(np.mean((a[:, 0] - a[:, 0].mean() - a[:, 1] + a[:, 1].mean()) ** 2))), 2) if len(a) > 1 else None)
# 3a. the main voice saying the same sentence twice
byText = collections.defaultdict(list)
for x in FEX:
    if x['id'] in NAT: byText[clean(re.sub(r'[.,;!?]', '', x['display']))].append(x)
F_SELF = []; F_SELF_R = []
for t, xs in byText.items():
    if len(xs) > 1 and nsyl(t) > 1:
        J, r = nn_rows(NAT[xs[0]['id']], NAT[xs[1]['id']], xs[0]['display'], t); F_SELF += J; F_SELF_R.append(r); windows(NAT[xs[0]['id']], NAT[xs[1]['id']], WIN_SELF)
say(f'# 3a. same voice, same sentence, two recordings: {len(F_SELF_R)} sentences, {len(F_SELF)} joins')
# 3b. the main voice saying the same two words in two different sentences
occ = collections.defaultdict(list)
for sid, text, a in NATSRC:
    toks = text.split(); tm = tokmap(text)
    for i in range(len(toks) - 1):
        if tm[i][1] and tm[i + 1][1] and not re.search(r'[,;.!?]$', toks[i]):
            occ[(clean(toks[i]), clean(toks[i + 1]))].append((sid, join(a, sum(tm[i]) - 1, tm[i + 1][0])))
F_CTX = []
for k, v in occ.items():
    v = v[:4]
    for i in range(len(v)):
        for j in range(i + 1, len(v)):
            if v[i][0] != v[j][0]: F_CTX.append(dict(nat=v[i][1], sti=v[j][1], src=' '.join(k), type='floor'))
say(f'# 3b. same voice, same two words, different sentences: {len(F_CTX)} pairs of joins from {sum(len(v)>1 for v in occ.values())} word pairs')
# 3c. two OpenSLR 86 speakers reading the same sentence, each scored by a model that never heard them
D = pickle.load(open(SLR, 'rb')); sp = sorted({d[1] for d in D}); spk = list(sp); random.Random(3).shuffle(spk)
FOLD = {s: k for k in range(4) for s in spk[k::4]}; byS = collections.defaultdict(list)
for d in D: byS[d[1]].append(d[4][d[4] > 0])
SREF = {s: float(np.median(np.concatenate(v))) for s, v in byS.items()}
stext = lambda t: nfc(re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', ' ', t)).strip())
skey = lambda t: re.sub(r'[\W_]+', ' ', stext(t).lower()).strip()
_sa = {}
def slr_an(d):
    if d[0] not in _sa: _sa[d[0]] = analyse(stext(d[2]), nets([f's{FOLD[d[1]]}.pt']), SREF[d[1]], mel=d[3], f0=d[4])
    return _sa[d[0]]
grp = collections.defaultdict(list)
for d in D: grp[skey(d[2])].append(d)
pairs = []
for k in sorted(grp):
    v = grp[k]; n = nsyl(k)
    if 4 <= n <= 14:
        for i in range(1, len(v)):
            if v[i][1] != v[0][1]: pairs.append((v[0], v[i])); break
random.Random(1).shuffle(pairs); pairs = pairs[:160]; F_SLR = []; F_SLR_R = []; F_DIFF_R = []
for a, b in pairs:
    A, B = slr_an(a), slr_an(b)
    if A and B and A['n'] == B['n']:
        J, r = nn_rows(A, B, stext(a[2]), a[0]); F_SLR += J; F_SLR_R.append(r); windows(A, B, WIN_SLR)
# 3d. a ceiling: two different sentences with the same number of syllables (same pool)
pool = collections.defaultdict(list)
for a, b in pairs:
    if a[0] in _sa and _sa[a[0]]: pool[_sa[a[0]]['n']].append(_sa[a[0]])
for n, v in pool.items():
    for i in range(0, len(v) - 1, 2):
        x = np.array([[p['st'], r_['st']] for p, r_ in zip(v[i]['syl'], v[i + 1]['syl']) if p['st'] is not None and r_['st'] is not None])
        windows(v[i], v[i + 1], WIN_DIFF)
        if len(x) > 1: F_DIFF_R.append(float(np.sqrt(np.mean((x[:, 0] - x[:, 0].mean() - x[:, 1] + x[:, 1].mean()) ** 2))))
RES['tone']['openslrHeldOut'] = toneacc([a for a in _sa.values() if a])
say(f'# 3c. two OpenSLR 86 speakers, same sentence: {len(F_SLR_R)} sentences, {len(F_SLR)} joins ({time.time()-T0:.0f} s)')
say('   tone model on those recordings (fold models, voice held out):', RES['tone']['openslrHeldOut'])

def jsum(rows, name):
    ok = [r for r in rows if r['nat']['step'] is not None and r['sti']['step'] is not None]
    ds = [abs(r['sti']['step'] - r['nat']['step']) for r in ok]
    return dict(set=name, joins=len(rows), stepAbsDiffMedian=med(ds), stepAbsDiffP75=q(ds, .75), stepSignedMean=mean([r['sti']['step'] - r['nat']['step'] for r in ok]),
                gapNat=med([r['nat']['gapS'] for r in rows]), gapOther=med([r['sti']['gapS'] for r in rows]),
                gapRatio=med([r['sti']['gapS'] / max(r['nat']['gapS'], .02) for r in rows]),
                dipNat=med([r['nat']['dipDb'] for r in rows]), dipOther=med([r['sti']['dipDb'] for r in rows]),
                silentNat=med([r['nat']['silentMs'] for r in rows]), silentOther=med([r['sti']['silentMs'] for r in rows]),
                natUnder3dB=mean([r['nat']['dipDb'] < 3 for r in rows]), otherUnder3dB=mean([r['sti']['dipDb'] < 3 for r in rows]))
RES['floors'] = [jsum(F_SELF, 'same voice, same sentence twice'), jsum(F_CTX, 'same voice, same two words, different sentences'),
                 jsum(F_SLR, 'two OpenSLR speakers, same sentence')]
RES['floorContour'] = dict(sameVoiceTwice=[med([r for r in F_SELF_R if r is not None]), len(F_SELF_R)],
                           twoSpeakers=[q([r for r in F_SLR_R if r], .25), med([r for r in F_SLR_R if r]), q([r for r in F_SLR_R if r], .75), len(F_SLR_R)],
                           differentSentences=[q(F_DIFF_R, .25), med(F_DIFF_R), q(F_DIFF_R, .75), len(F_DIFF_R)])
for f in RES['floors']: say('  ', f)
say('   pitch-contour distance, semitones RMS after removing each recording\'s mean:', RES['floorContour'])

# ---------------- 4. stitched against natural, by kind of join ----------------
def by_type(R, tag):
    T = collections.defaultdict(list)
    for r in R:
        for j in r['J']: T[j['type']].append(j)
    out = []
    for t in sorted(T, key=lambda t: -len(T[t])): s = jsum(T[t], t); s['tag'] = tag; s['vowelVowel'] = mean([j['vv'] for j in T[t]]); out.append(s)
    return out
RES['joins'] = by_type(RUNS, 'engine'); RES['joinsEnergyCut'] = by_type(RUNS_E, 'energy cut'); RES['joinsTight'] = by_type(RUNS_T, 'tight')
RES['joinsAllTight'] = jsum([j for r in RUNS_T for j in r['J']], 'all, cut hard and no gap')
RES['tightContour'] = dict(rmse=med([r['rmse'] for r in RUNS_T if r['rmse'] is not None and r['n'] >= 3]), spanRatio=med([r['spanSti'] / max(r['spanNat'], .05) for r in RUNS_T]), rate=med([r['stiRate'] for r in RUNS_T if r['stiRate']]))
alls = [j for r in RUNS for j in r['J']]; RES['joinsAll'] = jsum(alls, 'all stitched joins'); RES['joinsAllEnergy'] = jsum([j for r in RUNS_E for j in r['J']], 'all, energy cut')
RES['joinsAligned'] = jsum([j for j in alls if j['aligned']], 'both words aligned'); RES['joinsUnaligned'] = jsum([j for j in alls if not j['aligned']], 'a word not aligned')
RES['joinsVV'] = jsum([j for j in alls if j['vv']], 'next word starts with a vowel'); RES['joinsCV'] = jsum([j for j in alls if not j['vv']], 'next word starts with a consonant')
say('# 4. stitched (other) against natural (nat), main voice, by kind of join. step = pitch change across the join, semitones')
for k in ('joinsAll', 'joinsAllEnergy', 'joinsAllTight', 'joinsAligned', 'joinsUnaligned', 'joinsVV', 'joinsCV'): say('  ', RES[k])
for s in RES['joins']: say('  ', s)
rm = [r['rmse'] for r in RUNS if r['rmse'] is not None and r['n'] >= 3]; wh = [r for r in RUNS if r['whole']]
RES['runContour'] = dict(runs3plus=len(rm), rmse=[q(rm, .25), med(rm), q(rm, .75)], offset=med([r['offset'] for r in RUNS if r['offset'] is not None]),
                         spanRatio=med([r['spanSti'] / max(r['spanNat'], .05) for r in RUNS]),
                         wholeSentences=len(wh), wholeRmse=med([r['rmse'] for r in wh if r['rmse'] is not None]),
                         wholeSpanRatio=med([r['spanSti'] / max(r['spanNat'], .05) for r in wh]))
say('   contour distance stitched vs natural (same voice):', RES['runContour'])
RES['contourByLength'] = []
for L in range(2, 9):
    st_ = [r['rmse'] for r in RUNS if r['rmse'] is not None and (r['n'] == L or L == 8 and r['n'] >= 8)]
    RES['contourByLength'].append(dict(syllables=L, stitchedVsNatural=[med(st_), len(st_)], sameVoiceTwice=[med(WIN_SELF[L]), len(WIN_SELF[L])],
                                       twoSpeakers=[med(WIN_SLR[L]), len(WIN_SLR[L])], differentSentences=[med(WIN_DIFF[L]), len(WIN_DIFF[L])]))
    say('    ', RES['contourByLength'][-1])
sy = [y for r in RUNS for y in r['SY']]
RES['tone']['stitchedRuns'] = dict(syllables=len(sy), stitchedWrittenWins=mean([y['stiWin'] == y['stiTone'] for y in sy]),
                                   sameSyllablesNaturalWrittenWins=mean([y['natWin'] == y['natTone'] for y in sy]))
say('   tone model on the same syllables: ', RES['tone']['stitchedRuns'])

# the same word inside a natural sentence and as its single take in a stitched one
byw = collections.defaultdict(list)
for r in RUNS:
    for y in r['SY']:
        if y['how'] == 'exact' and nsyl(y['kit']) == 1: byw[y['kit']].append(y)
RES['words'] = []
for k, v in sorted(byw.items(), key=lambda kv: -len(kv[1])):
    if len(v) < 5: continue
    d = [y['stiSt'] - y['natSt'] for y in v if y['stiSt'] is not None and y['natSt'] is not None]
    RES['words'].append(dict(word=k, tone='HML'[v[0]['stiTone']], n=len(v), naturalWrittenWins=mean([y['natWin'] == y['natTone'] for y in v]),
                             stitchedWrittenWins=mean([y['stiWin'] == y['stiTone'] for y in v]), stitchedHeardAs='HML'[collections.Counter(y['stiWin'] for y in v).most_common(1)[0][0]],
                             naturalPitch=med([y['natSt'] for y in v if y['natSt'] is not None]), stitchedPitch=med([y['stiSt'] for y in v if y['stiSt'] is not None]), stitchedMinusNatural=med(d)))
say('   one-syllable words, natural against their single take (pitch in semitones from the sentence median):')
for x in RES['words']: say('    ', json.dumps(x, ensure_ascii=False))

# ---------------- 5. the low verb before its object ----------------
def lowverb_rows(src_iter):
    """for tokens spelled like a kit low verb: pitch step from the syllable before, and the model's mid-against-low preference"""
    rows = []
    for sid, text, a, voice in src_iter:
        toks = text.split(); tm = tokmap(text)
        for i, t in enumerate(toks):
            b = base(t); c = clean(t)
            if b not in LOWSET or nsyl(t) != 1 or not i: continue
            tone = labels(t)[0][1]
            if tone == 0: continue
            k = tm[i][0]; s = a['syl'][k]; p = a['syl'][k - 1]; last = i == len(toks) - 1 or bool(re.search(r'[,;.!?]$', t))
            nxt = None if last else a['syl'][k + 1]
            rows.append(dict(src=sid, voice=voice, tok=c, written='mid' if tone == 1 else 'low', final=last, prevTone=p['tone'],
                             step=None if s['st'] is None or p['st'] is None else round(s['st'] - p['st'], 2),
                             st=s['st'], midMinusLow=round(s['lp'][1] - s['lp'][2], 2), next=clean(toks[i + 1]) if not last else None))
    return rows
LOWSET = {'ra', 'gba', 'wo', 'fọ', 'ka', 'fa', 'wọ', 'tẹ', 'nu'}       # letters shared with few other common words
LV_F = lowverb_rows((sid, text, a, 'main') for sid, text, a in NATSRC)
cand = [d for d in D if any(base(t) in LOWSET and nsyl(t) == 1 and labels(t)[0][1] != 0 for t in stext(d[2]).split()[1:]) and 3 <= nsyl(stext(d[2])) <= 16]
random.Random(2).shuffle(cand); cand = cand[:420]
LV_S = lowverb_rows((d[0], stext(d[2]), slr_an(d), d[1]) for d in cand if slr_an(d))
def lvsum(rows, name):
    out = dict(set=name)
    for wkey in ('mid', 'low'):
        for fin in (False, True):
            r = [x for x in rows if x['written'] == wkey and x['final'] == fin]; st = [x['step'] for x in r if x['step'] is not None and x['prevTone'] == 1]
            out[f'written {wkey}, {"last word" if fin else "before another word"}'] = dict(
                n=len(r), modelPrefersMid=mean([x['midMinusLow'] > 0 for x in r]), stepAfterMidSyllable=[med(st), len(st)], pitch=med([x['st'] for x in r if x['st'] is not None]))
    return out
RES['lowVerb'] = [lvsum(LV_F, 'main voice, natural sentences'), lvsum(LV_S, f'OpenSLR 86, {len({x["voice"] for x in LV_S})} voices')]
# and the stitched side: the kit's low take placed before an object
lv = [(y, r) for r in RUNS for y in r['SY'] if y['how'] == 'lowverb']
RES['lowVerb'].append(dict(set='stitched: the kit low take where the natural sentence has the mid form', n=len(lv),
                           naturalPitch=med([y['natSt'] for y, _ in lv if y['natSt'] is not None]), stitchedPitch=med([y['stiSt'] for y, _ in lv if y['stiSt'] is not None]),
                           naturalModelPrefersMid=mean([y['natLp'][1] > y['natLp'][2] for y, _ in lv]), stitchedModelPrefersMid=mean([y['stiLp'][1] > y['stiLp'][2] for y, _ in lv]),
                           tokens=dict(collections.Counter(y['tok'] for y, _ in lv))))
vsteps = [(j['nat']['step'], j['sti']['step']) for r in RUNS for j in r['J'] if j['type'] == 'V+object(low verb)' and j['nat']['step'] is not None and j['sti']['step'] is not None]
RES['lowVerb'][-1]['stepVerbToObject'] = dict(natural=med([a for a, _ in vsteps]), stitched=med([b for _, b in vsteps]), n=len(vsteps))
# the kit's low verbs alone: does the model hear them as low in the first place?
lk = [KW[w['id']]['syl'][0] for w in LOW.values() if w['id'] in KW]
RES['lowVerb'].append(dict(set='the kit low-verb takes on their own', n=len(lk), modelPrefersLowOverMid=mean([s['lp'][2] > s['lp'][1] for s in lk]), pitch=med([s['st'] for s in lk if s['st'] is not None])))
mk = [KW[w['id']]['syl'][0] for w in MAINW if w['id'] in KW and KW[w['id']]['n'] == 1 and KW[w['id']]['syl'][0]['tone'] == 1]
RES['lowVerb'].append(dict(set='the kit mid one-syllable takes on their own', n=len(mk), modelPrefersMidOverLow=mean([s['lp'][1] > s['lp'][2] for s in mk]), pitch=med([s['st'] for s in mk if s['st'] is not None])))
say('# 5. low verbs'); [say('  ', json.dumps(x, ensure_ascii=False)) for x in RES['lowVerb']]
say(f'   ({time.time()-T0:.0f} s)')

# ---------------- 6. the main-voice kit stitched against OpenSLR sentences (other voices) ----------------
SRUNS = []; cap = collections.Counter(); seen = set(); order = sorted(D, key=lambda d: d[0]); random.Random(4).shuffle(order)
for d in order:
    text = stext(d[2])
    if not 2 <= nsyl(text) <= 16 or (skey(text), d[1][2]) in seen: continue
    rr = [r for r in runs(text) if any(jtype(a[2], b[2], a[3] == 'lowverb') != 'other' for a, b in zip(r, r[1:]))]
    rr = [r for r in rr if any(cap[jtype(a[2], b[2], a[3] == 'lowverb')] < 40 for a, b in zip(r, r[1:]))]
    if not rr: continue
    a = slr_an(d)
    if not a: continue
    seen.add((skey(text), d[1][2]))
    for r in rr:
        c = compare(a, text, r, d[0])
        if c:
            SRUNS.append(c)
            for j in c['J']: cap[j['type']] += 1
    if len(SRUNS) >= 420: break
RES['joinsVsOpenSLR'] = by_type(SRUNS, 'kit voice stitched vs an OpenSLR voice')
say(f'# 6. kit stitched against OpenSLR natural (other voices): {len(SRUNS)} stretches ({time.time()-T0:.0f} s)')
for s in RES['joinsVsOpenSLR']: say('  ', s)

# ---------------- 7. frames: what exists today, three to hear, and the tone model on a sample ----------------
exByText = {x['display']: x for x in EX if x['person'] == MAIN}
RES['frames'] = []
for key, title, pattern, combos in FR.frames():
    ws = [[resolve(n) for n in c] for c in combos]; uniq = {tuple(w['id'] for w in c): c for c in ws}; ws = list(uniq.values())
    same = [c for c in ws if all(w['person'] == MAIN for w in c)]; al = [c for c in same if all(aligned(w) for w in c)]
    samp = list(same); random.Random(7).shuffle(samp); samp = samp[:30]; As = []; sil = []; gaps = []; slot = collections.defaultdict(list)
    def sm_slot(c, j): k = sum(nsyl(w['display']) for w in c[:j]); return k, k + nsyl(c[j]['display'])
    for c in samp:
        x, _ = stitch(c); a = analyse(' '.join(w['display'] for w in c), M, REF, to16(x))
        if not a: continue
        As.append(a); sm = tokmap(a['text'])
        for j, w in enumerate(c):
            for y in a['syl'][sm_slot(c, j)[0]:sm_slot(c, j)[1]]: slot[w['display'] if len(combos) and sum(1 for cc in same if cc[min(j, len(cc) - 1)]['id'] == w['id']) > len(same) / 3 else f'slot {j + 1}'].append(y['win'] == y['tone'])
        for j in range(1, len(c)):
            jn = join(a, sum(sm[j - 1]) - 1, sm[j][0]); sil.append(jn['silentMs']); gaps.append(jn['gapS'])
    f = dict(key=key, frame=title, pattern=pattern, sensible=len(ws), sameVoice=len(same), sameVoiceAligned=len(al),
             unalignedWordsUsed=sorted({w['display'] for c in same for w in c if not aligned(w)})[:40],
             otherVoiceWords=sorted({w['display'] + ' (' + VOICE[w['person']] + ')' for c in ws for w in c if w['person'] != MAIN}),
             toneBySlot={k: [mean(v), len(v)] for k, v in slot.items()}, sample=len(As), toneStitched=toneacc(As) if As else None, rateStitched=med([a['rate'] for a in As]), silentMsAtJoins=med(sil), peakToPeakS=med(gaps), heard=[])
    for n, (s, nat) in enumerate(FR.RENDER[key], 1):
        c = [resolve(t) for t in s.split()]; x, marks = stitch(c); text = ' '.join(w['display'] for w in c); a = analyse(text, M, REF, to16(x))
        name = f'{key}_{n}_stitched.wav'; write_wav(os.path.join(OUT, name), x)
        h = dict(file=name, text=text, voices=sorted({VOICE[w['person']] for w in c}), allAligned=all(aligned(w) for w in c), seconds=round(len(x) / SR, 2),
                 rate=a and a['rate'], tones=a and ''.join('HML'[y['tone']] for y in a['syl']), modelHears=a and ''.join('HML'[y['win']] for y in a['syl']),
                 pitch=a and [y['st'] and round(y['st'], 1) for y in a['syl']])
        if nat:
            if nat.startswith('kit:'): w = resolve(nat[4:].replace(' ', '_')); nx = decode48(os.path.join(KIT, w['audio'])); ntext = w['display']; na = KW.get(w['id'])
            else: e = exByText[nfc(nat)]; nx = decode48(os.path.join(KIT, e['audio'])); ntext = e['display']; na = NAT.get(e['id']) or analyse(ntext, M, REF, to16(nx)); h['naturalChecks'] = e['checks']
            nn_ = f'{key}_{n}_natural.wav'; write_wav(os.path.join(OUT, nn_), nx)
            h.update(naturalFile=nn_, naturalText=ntext, naturalSeconds=round(len(nx) / SR, 2), naturalRate=na and na['rate'],
                     naturalTones=na and ''.join('HML'[y['tone']] for y in na['syl']), naturalModelHears=na and ''.join('HML'[y['win']] for y in na['syl']),
                     naturalPitch=na and [y['st'] and round(y['st'], 1) for y in na['syl']])
        f['heard'].append(h)
    RES['frames'].append(f)
    say(f"# 7. {title}: sensible {len(ws)}, same voice {len(same)}, same voice and aligned {len(al)}; sample {len(As)}: tone {f['toneStitched'] and f['toneStitched']['writtenWins']}, "
        f"by slot {json.dumps(f['toneBySlot'], ensure_ascii=False)}, rate {f['rateStitched']} syll/s, silent at joins {f['silentMsAtJoins']} ms, peak to peak {f['peakToPeakS']} s")
    for h in f['heard']: say('     ', json.dumps(h, ensure_ascii=False))

# ---------------- 9. a fix tried: the frame's opening cut out of one natural sentence, then a single word added ----------------
ALLEX = {x['display']: x for x in EX if x['person'] == MAIN}
def chunk_test(src, k, target, tag, write=True):
    """first k words of `src` (a natural sentence) + the next word of `target` as a kit take, against natural `target`.
    src and target are example display texts or example records."""
    e = src if isinstance(src, dict) else ALLEX[nfc(src)]; x = decode48(os.path.join(KIT, e['audio'])); a = NAT.get(e['id']) or analyse(e['display'], M, REF, to16(x)); tm = tokmap(e['display'])
    fa = int(round(a['syl'][sum(tm[k - 1]) - 1]['t'] * 100)); fb = int(round(a['syl'][tm[k][0]]['t'] * 100)); cut = (fa + int(np.argmin(a['en'][fa:fb + 1]))) / 100 + .0125
    dip = float(min(a['en'][fa], a['en'][fb]) - a['en'][fa:fb + 1].min())
    c = x[int(max(0, speech_bounds(x)[0] - PRE) * SR):int(cut * SR)].copy(); f = int(.015 * SR); c[-f:] *= np.linspace(1, 0, f)
    te = target if isinstance(target, dict) else ALLEX[nfc(target)]; ttoks = te['display'].split(); w, how = map_token(ttoks[k]); assert w and how == 'exact' and [clean(t) for t in ttoks[:k]] == [clean(t) for t in e['display'].split()[:k]], target
    wx = decode48(os.path.join(KIT, w['audio'])); wa, wb = span(w, len(wx) / SR, 'tight', wx); seg = wx[int(wa * SR):int(wb * SR)].copy(); seg[:480] *= np.linspace(0, 1, 480)
    out = np.concatenate([c, np.zeros(int(.02 * SR), np.float32), seg]); text = ' '.join(clean(t) for t in ttoks[:k]) + ' ' + w['display']
    aC = analyse(text, M, REF, to16(out)); aN = NAT.get(te['id']) or analyse(te['display'], M, REF, to16(decode48(os.path.join(KIT, te['audio'])))); tt_ = tokmap(te['display'])
    plain = [map_token(t)[0] for t in ttoks[:k]] + [w]; px, _ = stitch(plain); aP = analyse(' '.join(p_['display'] for p_ in plain), M, REF, to16(px))
    i = sum(tt_[k - 1]) - 1; jn, jc, jp = join(aN, i, i + 1), join(aC, i, i + 1), join(aP, i, i + 1)
    name = f'chunk_{tag}.wav' if write else None
    if write: write_wav(os.path.join(OUT, name), out)
    nw = nsyl(w['display']); wok = lambda A: mean([y['win'] == y['tone'] for y in A['syl'][i + 1:i + 1 + nw]])   # the added word: share of its syllables the model reads as written
    cr = lambda A: crmse(A['syl'][:i + 1 + nsyl(w['display'])], aN['syl'][:i + 1 + nsyl(w['display'])])
    return dict(file=name, chunkFrom=e['display'], cutDipDb=round(dip, 1), says=text, natural=te['display'], naturalStep=jn['step'], chunkStep=jc['step'], kitStep=jp['step'],
                naturalGapS=jn['gapS'], chunkGapS=jc['gapS'], kitGapS=jp['gapS'], chunkContour=cr(aC) and round(cr(aC), 2), kitContour=cr(aP) and round(cr(aP), 2),
                seconds=round(len(out) / SR, 2), kitSeconds=round(len(px) / SR, 2), naturalSpanS=round(aN['syl'][i + nsyl(w['display'])]['t'] - aN['syl'][0]['t'], 2),
                chunkSpanS=round(aC['syl'][-1]['t'] - aC['syl'][0]['t'], 2), kitSpanS=round(aP['syl'][-1]['t'] - aP['syl'][0]['t'], 2),
                chunkTones=''.join('HML'[y['win']] for y in aC['syl']), written=''.join('HML'[y['tone']] for y in aC['syl']),
                kitTones=''.join('HML'[y['win']] for y in aP['syl']), naturalTones=''.join('HML'[y['win']] for y in aN['syl'][:i + 1 + nw]),
                wordReadAsWritten=dict(opening=wok(aC), plain=wok(aP), natural=wok(aN)), opening=' '.join(clean(t) for t in ttoks[:k]), word=w['display'],
                wordStartsWithVowel=U.normalize('NFD', w['display'].lower())[0] in 'aeiou' or nsyl(w['display'][0]) == 1)
CH = [('Mo ra bàtà tuntun.', 2, 'Mo ra bọ́ọ̀lù tuntun.', 'mo_ra_boolu'), ('Mo ra bàtà tuntun.', 2, 'Mo ra ṣòkòtò tuntun.', 'mo_ra_sokoto'),
      ('Mo ra bàtà tuntun.', 2, 'Mo ra fìlà fún bàbá mi.', 'mo_ra_fila'), ('Mo ra bọ́ọ̀lù tuntun.', 2, 'Mo ra bàtà tuntun.', 'mo_ra_bata'),
      ('Mo fẹ́ jẹun.', 2, 'Mo fẹ́ ṣeré.', 'mo_fe_sere'), ('Mo fẹ́ ṣeré.', 2, 'Mo fẹ́ jẹun.', 'mo_fe_jeun'), ('Mo fẹ́ jẹun.', 2, 'Mo fẹ́ mu omi.', 'mo_fe_mu'),
      ('Mo rí kìnìún ní ọgbà ẹranko.', 2, 'Mo rí tòlótòló méjì ní oko.', 'mo_ri_tolotolo'), ('Mo rí kìnìún ní ọgbà ẹranko.', 2, 'Mo rí ehoro kan nínú igbó.', 'mo_ri_ehoro'),
      ('Mo rí tòlótòló méjì ní oko.', 2, 'Mo rí kìnìún ní ọgbà ẹranko.', 'mo_ri_kiniun')]
RES['chunks'] = []
say('# 9. a frame opening cut from a natural sentence + one kit word, against the natural sentence and against the plain kit stitch')
for c in CH:
    try: r = chunk_test(*c); RES['chunks'].append(r); say('  ', json.dumps(r, ensure_ascii=False))
    except Exception as ex: say('   skipped', c[3], repr(ex))
def chunksum(rows):
    ok = [r for r in rows if None not in (r['naturalStep'], r['chunkStep'], r['kitStep'])]
    dC = [abs(r['chunkStep'] - r['naturalStep']) for r in ok]; dK = [abs(r['kitStep'] - r['naturalStep']) for r in ok]
    return dict(n=len(ok), trials=len(rows), chunkStepAbsDiff=med(dC), kitStepAbsDiff=med(dK), openingCloserOnStep=sum(c < k_ for c, k_ in zip(dC, dK)),
                chunkGapRatio=med([r['chunkGapS'] / max(r['naturalGapS'], .02) for r in ok]), kitGapRatio=med([r['kitGapS'] / max(r['naturalGapS'], .02) for r in ok]),
                chunkContour=med([r['chunkContour'] for r in ok if r['chunkContour']]), kitContour=med([r['kitContour'] for r in ok if r['kitContour']]),
                chunkSpanRatio=med([r['chunkSpanS'] / r['naturalSpanS'] for r in ok]), kitSpanRatio=med([r['kitSpanS'] / r['naturalSpanS'] for r in ok]),
                wordReadAsWritten={k_: mean([r['wordReadAsWritten'][k_] for r in rows if r['wordReadAsWritten'][k_] is not None]) for k_ in ('opening', 'plain', 'natural')})
RES['chunkSummary'] = chunksum(RES['chunks'])
say('  ', RES['chunkSummary'])

# 9b. the same trial on every opening the examples allow (added in review: the ten above were chosen by hand).
# Every two-word opening that begins two or more unflagged main-voice sentences with different third words; the third word must be a
# main-voice kit word spelled the same, and both opening words must be kit words so the plain stitch can be made. Up to two sources per target.
def third(x): return clean(x['display'].split()[2])
og = collections.defaultdict(list)
for x in sorted(FEX, key=lambda x: x['id']):
    t = x['display'].split()
    if len(t) >= 3 and x['id'] in NAT and not any(re.search(r'[,;.!?]$', z) for z in t[:2]) and all(nsyl(z) for z in t[:3]): og[tuple(clean(z) for z in t[:2])].append(x)
AUTO = []; seenT = set()
for op, xs in sorted(og.items()):
    if len({third(x) for x in xs}) < 2 or not all(map_token(z)[0] is not None and nsyl(map_token(z)[0]['display']) == nsyl(z) for z in op): continue
    for te in xs:
        if (op, third(te)) in seenT or map_token(te['display'].split()[2])[1] != 'exact': continue
        seenT.add((op, third(te)))
        for e in [x for x in xs if third(x) != third(te)][:2]:
            try: AUTO.append(chunk_test(e, 2, te, None, write=False))
            except Exception as ex: say('   skipped', ' '.join(op), third(te), repr(ex))
RES['chunksAuto'] = AUTO
RES['chunkAutoSummary'] = dict(all=chunksum(AUTO), nextWordStartsWithConsonant=chunksum([r for r in AUTO if not r['wordStartsWithVowel']]),
                               nextWordStartsWithVowel=chunksum([r for r in AUTO if r['wordStartsWithVowel']]),
                               cutDipUnder6dB=chunksum([r for r in AUTO if r['cutDipDb'] < 6]), cutDip6dBOrMore=chunksum([r for r in AUTO if r['cutDipDb'] >= 6]),
                               byOpening={o: chunksum([r for r in AUTO if r['opening'] == o]) for o in sorted({r['opening'] for r in AUTO})})
say(f'# 9b. the same trial on every opening the examples allow: {len(AUTO)} trials, {len({r["opening"] for r in AUTO})} openings ({time.time()-T0:.0f} s)')
for k_ in ('all', 'nextWordStartsWithConsonant', 'nextWordStartsWithVowel', 'cutDipUnder6dB', 'cutDip6dBOrMore'): say('  ', k_, RES['chunkAutoSummary'][k_])
for o, v in RES['chunkAutoSummary']['byOpening'].items(): say('     ', o, json.dumps({k_: v[k_] for k_ in ('n', 'trials', 'chunkStepAbsDiff', 'kitStepAbsDiff', 'openingCloserOnStep', 'chunkGapRatio', 'kitGapRatio')}, ensure_ascii=False))

# ---------------- 10. cross-checks that do not lean on the tone model (added in review) ----------------
X = {}
pool = np.concatenate([a['st'] for a in NAT.values()]); pool = pool[~np.isnan(pool)]
poolW = np.concatenate([a['st'] for a in KW.values()]); poolW = poolW[~np.isnan(poolW)]
X['pitchPercentiles'] = dict(naturalSentences={f'p{int(p_*100)}': q(pool, p_) for p_ in (.05, .1, .5, .9, .95)}, singleTakes={f'p{int(p_*100)}': q(poolW, p_) for p_ in (.05, .1, .5, .9, .95)})
one = collections.defaultdict(list); named = {}
for w in MAINW:
    a = KW.get(w['id'])
    if a and a['n'] == 1 and ' ' not in w['display'] and (~np.isnan(a['st'])).sum() >= 5:
        m_ = float(np.nanmedian(a['st'])); one[a['syl'][0]['tone']].append(m_); named[w['id']] = round(m_, 2)
X['oneSyllableTakesWholeClipMedian'] = {'HML'[t]: dict(n=len(one[t]), median=med(one[t]), quartiles=[q(one[t], .25), q(one[t], .75)]) for t in range(3)}
X['grammarWordTakesWholeClipMedian'] = {BYID[i]['display']: named[i] for i in ('ni_at', 'n_is', 'fe_want', 'ma_not', 'fun_give', 'ti_have', 'mi_my', 'mo_i') if i in named}
# where the model's peak falls in clips whose syllables the kit's aligner has placed
ins = []; insS = []; off = []
for w in MAINW:
    a = KW.get(w['id']); ns = w.get('naturalSyllables')
    if not a or w.get('alignStatus') != 'ok' or not ns or len(ns) != a['n'] or 'vowelStartS' not in ns[0]: continue
    for y, s_ in zip(a['syl'], ns):
        ins.append(s_['vowelStartS'] <= y['t'] <= s_['vowelEndS']); insS.append(s_['startS'] <= y['t'] <= s_['endS']); off.append(y['t'] - (s_['vowelStartS'] + s_['vowelEndS']) / 2)
X['peakAgainstKitAlignment'] = dict(syllables=len(ins), insideVowel=mean(ins), insideSyllable=mean(insS), medianOffsetFromVowelMiddleS=med(off), within100ms=mean([abs(o) <= .1 for o in off]))
# the stitched join timed from the kit's alignment (no model), against the model's timing of the same audio
al2 = [w for w in MAINW if w.get('alignStatus') == 'ok' and w.get('naturalSyllables') and ' ' not in w['display'] and 'vowelStartS' in w['naturalSyllables'][0]
       and w['id'] in KW and len(w['naturalSyllables']) == KW[w['id']]['n'] and not w['audio'].endswith(N_FILE)]
rng = random.Random(5); tg = []; mg = []; ve = []
for _ in range(80):
    wa_, wb_ = rng.sample(al2, 2); x, marks = stitch([wa_, wb_]); sa_ = span(wa_, wa_['durationS']); sb2 = span(wb_, wb_['durationS'])
    la = wa_['naturalSyllables'][-1]; fb_ = wb_['naturalSyllables'][0]
    an = analyse(wa_['display'] + ' ' + wb_['display'], M, REF, to16(x))
    if not an: continue
    tg.append((marks[1][0] + (fb_['vowelStartS'] + fb_['vowelEndS']) / 2 - sb2[0]) - (marks[0][0] + (la['vowelStartS'] + la['vowelEndS']) / 2 - sa_[0]))
    ve.append((marks[1][0] + fb_['vowelStartS'] - sb2[0]) - (marks[0][0] + la['vowelEndS'] - sa_[0])); mg.append(join(an, nsyl(wa_['display']) - 1, nsyl(wa_['display']))['gapS'])
X['stitchedJoinTiming'] = dict(pairs=len(tg), vowelMiddleToVowelMiddleFromAlignmentS=med(tg), sameJoinsByTheModelS=med(mg), medianAbsDifferenceS=med(np.abs(np.array(tg) - np.array(mg))),
                               vowelEndToVowelStartFromAlignmentS=med(ve), naturalSecondsPerSyllableFromRate=round(1 / RES['rate']['naturalSylPerS'][1], 3))
# is a stitched stretch's melody wider? range of per-syllable pitch in each stretch of 3+ syllables, and pitch by written tone
rr = [(r['rangeNat'], r['rangeSti']) for r in RUNS if r.get('rangeNat') is not None]
X['pitchRangePerStretch'] = dict(stretches=len(rr), natural=med([a for a, _ in rr]), stitched=med([b for _, b in rr]), stitchedWider=mean([b > a for a, b in rr]))
X['pitchByWrittenTone'] = {'HML'[t]: dict(natural=med([y['natSt'] for y in sy if y['natTone'] == t and y['natSt'] is not None]), stitched=med([y['stiSt'] for y in sy if y['stiTone'] == t and y['stiSt'] is not None]),
                                         n=sum(1 for y in sy if y['stiTone'] == t)) for t in range(3)}
wh_ = [r for r in RUNS if r['whole']]
X['wholeSentences'] = dict(n=len(wh_), threeWordsOrMore=sum(1 for r in wh_ if len(r['stitched'].split()) >= 3))
RES['crossChecks'] = X
say('# 10. cross-checks'); [say('  ', k_, json.dumps(v, ensure_ascii=False)) for k_, v in X.items()]

# whole sentences: every natural sentence that can be stitched in full
RES['whole'] = [dict(natural=r['natural'], stitched=r['stitched'], rmse=r['rmse'], offset=r['offset'], spanNat=r['spanNat'], spanSti=r['spanSti'],
                     stitchedToneOk=mean([y['stiWin'] == y['stiTone'] for y in r['SY']]), naturalToneOk=mean([y['natWin'] == y['natTone'] for y in r['SY']]),
                     changed=[y['tok'] for y in r['SY'] if y['how'] != 'exact']) for r in RUNS if r['whole']]
say('# 8. whole sentences stitched in full'); [say('  ', json.dumps(x, ensure_ascii=False)) for x in RES['whole']]
strip = lambda r: {k: v for k, v in r.items() if k not in ('SY',)}
RES['runs'] = [strip(r) for r in RUNS]; RES['seconds'] = round(time.time() - T0)
json.dump(RES, open(os.path.join(OUT, 'results.json'), 'w'), ensure_ascii=False, indent=1, default=lambda o: None)
say(f'done in {time.time()-T0:.0f} s'); open(os.path.join(OUT, 'report.txt'), 'w').write('\n'.join(rep) + '\n')

import listen  # noqa: E402,F401  (writes out/listen.html)
