"""Word timings for the project's own recorded example sentences (dev/games/content/examples.json), the same way timings.py does
it for the open sentences. Reads the mp3 files, writes nothing into dev/games.
  python examples_timings.py      -> OUT/karaoke/examples.json
Each word: t (as written), kitId (from examples.json, exact spelling match to a kit word or null), start, end, p (lowest letter probability)."""
import os, json
import numpy as np
from lib import *

if __name__ == '__main__':
    E = json.load(open(os.path.join(KIT, 'examples.json'), encoding='utf8'))['examples']
    A = Aligner(3); out = {}; skipped = []
    for e in E:
        p = os.path.join(KIT, e['audio'])
        if not os.path.exists(p): skipped.append((e['id'], 'no file')); continue
        ws = words(e['display']); shown = nfc(e['display']).split()
        try:
            x = load(p); al, _ = A.align(x, ws); c = cut_frames(energy_db(x), al)
        except Exception as ex: skipped.append((e['id'], str(ex))); continue
        kid = [t.get('kitId') for t in e.get('tokens', [])]
        if len(shown) != len(ws): shown = ws
        if len(kid) != len(ws): kid = [None] * len(ws)
        out[e['id']] = dict(yo=nfc(e['display']), kind=e['kind'], dur=round(len(x) / R, 2), audio=e['audio'],
                            words=[dict(t=shown[i], kitId=kid[i], start=round(c[i] * .01 + .0125, 2), end=round(c[i + 1] * .01 + .0125, 2), p=minp(al[i]['lets'])) for i in range(len(ws))],
                            lowest_letter_p=min(minp(a['lets']) for a in al))
    os.makedirs(os.path.join(OUT, 'karaoke'), exist_ok=True)
    res = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'results'); os.makedirs(res, exist_ok=True)      # the copy kept in the repository
    for d in (os.path.join(OUT, 'karaoke'), res):
        json.dump(dict(note='Word timings computed with MMS_FA; nobody has checked them by ear.', sentences=out),
                  open(os.path.join(d, 'examples.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    # a small set for the demo page: sentences written for a kit word, that word present as spelled, steadiest alignments first
    kit = {w['id']: w for w in json.load(open(os.path.join(KIT, 'content.json'), encoding='utf8'))['words']}
    pick = {}; clean = {}; seen = set()
    for e in sorted(E, key=lambda e: -out.get(e['id'], {}).get('lowest_letter_p', -1)):
        s = out.get(e['id']); k = kit.get(e.get('wordId'))
        if not s or not k or e['kind'] != 'sentence' or e['wordId'] in seen or not any(w['kitId'] == e['wordId'] for w in s['words']): continue
        seen.add(e['wordId']); d = nfc(k['display'])
        pick[e['id']] = dict(yo=s['yo'], dur=s['dur'], en=e.get('gloss', ''), voice='own', own=k['person'] == e.get('person'), word=d, audio=e['audio'],
                             words=[dict(t=w['t'], start=w['start'], end=w['end'], p=w['p'], target=w['kitId'] == e['wordId']) for w in s['words']])
        clean[d.lower()] = dict(audio=k['audio'], gloss=k['gloss'])
        if len(pick) == 30: break
    open(os.path.join(os.path.dirname(__file__), 'karaoke-examples.js'), 'w', encoding='utf8').write(
        "// Made by examples_timings.py from dev/games/content/examples.json: the project's own recorded sentences. Word timings computed with MMS_FA; nobody has checked them by ear.\nwindow.KARAOKE_EX = "
        + json.dumps(dict(sentences=pick, clean=clean), ensure_ascii=False) + ';\n')
    print('demo set', len(pick), 'all words sure in', sum(all(w['p'] >= .5 for w in s['words']) for s in pick.values()), 'sentence and clean word in the same voice', sum(s['own'] for s in pick.values()))
    lo = [s['lowest_letter_p'] for s in out.values()]; wp = [w['p'] for s in out.values() for w in s['words']]
    print('examples', len(E), 'timed', len(out), 'skipped', len(skipped), skipped[:3], 'audio min', round(sum(s['dur'] for s in out.values()) / 60, 1), 'words', len(wp))
    print('every word sure (lowest letter p >= 0.5):', round(float(np.mean(np.array(lo) >= .5)), 3), 'words with a letter under 0.5:', round(float(np.mean(np.array(wp) < .5)), 3),
          'word tokens with a kit id', sum(1 for s in out.values() for w in s['words'] if w['kitId']), 'of those sure', sum(1 for s in out.values() for w in s['words'] if w['kitId'] and w['p'] >= .5))
