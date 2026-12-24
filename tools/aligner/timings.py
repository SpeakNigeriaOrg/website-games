"""Karaoke timings for the sentences two games already play (dev/games/home and dev/games/okada). Reads their mp3 files, writes
nothing into dev/games.
  python timings.py      -> OUT/karaoke/home.json, OUT/karaoke/okada.json (copied to tools/aligner/results/), and tools/aligner/karaoke-data.js for the demo page
Each word: t (as written, with its capital and punctuation), start, end in seconds of the shipped mp3."""
import os, re, json
from lib import *

GAMES = os.path.join(REPO, 'dev', 'games')
CREDIT = 'Sentences from OpenSLR 86 (Google), https://www.openslr.org/86/, CC BY-SA 4.0. Word timings computed with MMS_FA; nobody has checked them by ear.'


def jobs():
    js = open(os.path.join(GAMES, 'home', 'requests.js'), encoding='utf8').read()
    yo = dict(re.findall(r"\{ id: '([^']+)', yo: '([^']+)'", js)); en = dict(re.findall(r"\{ id: '([^']+)', yo: '[^']+', en: (?:'([^']*)'|\"[^\"]*\")", js))
    en2 = dict(re.findall(r"\{ id: '([^']+)', yo: '[^']+', en: \"([^\"]*)\"", js))
    for i, vs in json.load(open(os.path.join(GAMES, 'home', 'audio', 'clips.json')))['clips'].items():
        for v in vs: yield 'home', f'{i}_{v}', yo[i], dict(en=en.get(i) or en2.get(i, ''), voice=v), os.path.join(GAMES, 'home', 'audio', f'{i}_{v}.mp3')
    for s in json.load(open(os.path.join(GAMES, 'okada', 'sentences.json'), encoding='utf8'))['sentences']:
        yield 'okada', s['src'], s['yo'], dict(word=s['word'], voice=s['voice']), os.path.join(GAMES, 'okada', 'audio', s['src'] + '.mp3')


if __name__ == '__main__':
    A = Aligner(3); out = {'home': {}, 'okada': {}}; wav = {}
    p = os.path.join(OUT, 'slr_words.jsonl')
    if os.path.exists(p):
        for l in open(p, encoding='utf8'):
            if l.endswith('\n'): u = json.loads(l); wav[u['id']] = u
    credits = dict(re.findall(r'\| (\S+)\.mp3 \| (\S+)\.wav \|', open(os.path.join(GAMES, 'home', 'audio', 'CREDITS.txt'), encoding='utf8').read()))
    chk = []
    for game, name, text, extra, path in jobs():
        if not os.path.exists(path): print('missing', path); continue
        x = load(path); ws = words(text); al, _ = A.align(x, ws); e = energy_db(x); c = cut_frames(e, al)
        shown = nfc(text).split()
        if len(shown) != len(ws): shown = ws
        W = [dict(t=shown[i], start=round(c[i] * .01 + .0125, 2), end=round(c[i + 1] * .01 + .0125, 2), p=minp(al[i]['lets'])) for i in range(len(ws))]
        out[game][name] = dict(yo=nfc(text), dur=round(len(x) / R, 2), **extra, words=W, lowest_letter_p=min(minp(a['lets']) for a in al))
        src = credits.get(name, name)
        if src in wav and len(wav[src]['words']) == len(al):       # the same reading aligned from the untrimmed wav: do word lengths agree?
            a = [w['start'] for w in wav[src]['words']]; b = [w['start'] for w in al]
            chk += [abs((a[i] - a[0]) - (b[i] - b[0])) for i in range(1, len(a))]
    os.makedirs(os.path.join(OUT, 'karaoke'), exist_ok=True)
    res = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'results'); os.makedirs(res, exist_ok=True)      # the copy kept in the repository
    for g in out:
        for d in (os.path.join(OUT, 'karaoke'), res): json.dump(dict(credit=CREDIT, sentences=out[g]), open(os.path.join(d, g + '.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    kit = {w['id']: w for w in json.load(open(os.path.join(KIT, 'content.json'), encoding='utf8'))['words']}
    byd = {}
    for w in kit.values(): byd.setdefault(nfc(w['display']).lower(), w)
    clean = {d: dict(audio=w['audio'], gloss=w['gloss']) for d, w in byd.items() if any(nfc(s.get('word', '')).lower() == d for s in out['okada'].values())}
    open(os.path.join(os.path.dirname(__file__), 'karaoke-data.js'), 'w', encoding='utf8').write(
        '// Made by timings.py. ' + CREDIT + '\nwindow.KARAOKE = ' + json.dumps(dict(credit=CREDIT, home=out['home'], okada=out['okada'], clean=clean), ensure_ascii=False) + ';\n')
    import numpy as np
    low = [(g, n, s['lowest_letter_p']) for g in out for n, s in out[g].items() if s['lowest_letter_p'] < .5]
    print('home', len(out['home']), 'okada', len(out['okada']), 'words', sum(len(s['words']) for g in out for s in out[g].values()), 'sentences with a letter under 0.5:', len(low), low)
    if chk: print('mp3 against the original wav, word onsets from the first word:', len(chk), 'median ms', round(float(np.median(chk)) * 1000), 'within 40 ms', round(float(np.mean(np.array(chk) <= .04)), 3), 'max ms', round(max(chk) * 1000))
