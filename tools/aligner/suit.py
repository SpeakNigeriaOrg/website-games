"""A blunt child-suitability screen for sentence text: a keyword list, nothing cleverer.
Tier A: words whose plain sense is death, violence, crime, alcohol, sex, witchcraft or insult.
Tier B: short verbs that often, but not always, carry such a sense (pa also means 'put out', 'tell'; kú is also the greeting word).
The glosses are the screen author's and have not been checked by a speaker. A flag is a reason to look, not a verdict."""
import re
from lib import nfc, words, roman, ANNOT

A = {nfc(w): g for w, g in {
    'ikú': 'death', "n'ikú": 'death', 'òkú': 'corpse', 'àbíkú': 'child fated to die', 'pànìyàn': 'kill a person', 'ogun': 'war',
    'jagun': 'wage war', 'ológun': 'soldier', 'ìbọn': 'gun', 'ọfà': 'arrow', 'ẹ̀jẹ̀': 'blood', 'olè': 'thief', 'ẹ̀wọ̀n': 'prison, chain',
    'ọ̀daràn': 'criminal', 'ọtí': 'alcohol', 'ẹmu': 'palm wine', 'mutí': 'drink alcohol', 'ọ̀mùtí': 'drunkard', 'pọtí': 'brew alcohol',
    'àmupara': 'drunkenness', 'àjẹ́': 'witch', 'oṣó': 'wizard', 'èṣù': 'Èṣù / devil', 'ìbálòpọ̀': 'sex', 'oyún': 'pregnancy',
    'lóyún': 'be pregnant', 'ìjà': 'fight', 'ọ̀tá': 'enemy', 'ibojì': 'grave', 'wèrè': 'mad person', 'èébú': 'insult', 'ẹ̀ṣẹ̀': 'sin',
    'ìkà': 'cruelty', 'òmùgọ̀': 'fool', 'ọ̀dẹ̀': 'fool', 'ìṣèkúṣè': 'immoral behaviour', 'ìsọkúsọ': 'bad talk', 'burúkú': 'bad, evil',
    'ìjàm̀bá': 'accident, harm', 'ìyà': 'suffering, punishment',
}.items()}
B = {nfc(w): g for w, g in {'pa': 'kill', 'kú': 'die', 'lù': 'beat', 'nà': 'beat', 'bú': 'insult', 'jà': 'fight'}.items()}


RA = {roman(w): w for w in A}
JOIN = ('l', 'n', 'ol', 'on', 'al', 'el')        # ní + ọtí is written lọ́tí; oní + oyún is olóyún


def loose(w, innocent=()):
    """Tier C, added in review: the tier A word this one may be a variant of, or None. The corpus spells a word several ways
    (ìbálòpò for ìbálòpọ̀, òdaràn for ọ̀daràn), fuses it with what comes before (lọ́tí, olóyún, r'ógun) and drops tone marks, and an
    exact match misses all of those. So: compare letters only, piece by piece around an apostrophe or hyphen, with or without a fused
    l-/n-/ol-/on-/al-/el-. That over-flags on purpose (ìya, ọdẹ); a word spelled exactly as the kit or the curriculum spells an
    innocent word (ìyá, ẹsẹ̀) is let through."""
    if w in A or w in innocent: return None
    for p in re.split(r"['-]", w):
        r = roman(p)
        for a, full in RA.items():
            if r == a or (a[0] in 'aeiou' and any(r == j + a for j in JOIN)): return full
    return None


def screen(text, innocent=()):
    """-> dict(A=[flagged words], B=[...], C=[(word, tier A word it resembles)], names=n capitalised words after the first, annotated=bool)"""
    raw = nfc(ANNOT.sub(' ', text)); ws = words(text)
    a = [w for w in ws if w in A]
    b = [w for i, w in enumerate(ws) if w in B and not (w == nfc('kú') and i and ws[i - 1] in ('ẹ', 'o'))]
    c = [(w, loose(w, innocent)) for w in ws if loose(w, innocent)]
    toks = re.findall(r"[^\W\d_][\w'\u2019\u0300-\u036f-]*", raw)
    names = sum(1 for t in toks[1:] if t[0].isupper())
    return dict(A=a, B=b, C=c, names=names, annotated=bool(ANNOT.search(text)))
