"""Pitch and mel features for every OpenSLR 86 recording, in the format tools/tonecheck/prep.py writes (slr.pkl), so measure.py
can score clipped spans with the tone model. Same exclusions as prep.py (digits, [abrupt], [hesitation]). Three workers.
  python features.py      -> TONE/slr.pkl"""
import sys, os, glob, pickle
from multiprocessing import Pool
from lib import REPO, SLR, TONE
sys.path.insert(0, os.path.join(REPO, 'tools', 'tonecheck'))
from common import feats, load


def one(j):
    try: return (*j[:-1], *feats(load(j[-1])))
    except Exception as e: return (*j[:-1], None, str(e))


if __name__ == '__main__':
    jobs = []
    for s, ix in (('f', 'female'), ('m', 'male')):
        fs = {os.path.basename(p)[:-4]: p for p in glob.glob(f'{SLR}/{s}/**/*.wav', recursive=True)}
        for l in open(f'{SLR}/line_index_{ix}.tsv', encoding='utf8'):
            i, t = l.rstrip('\n').split('\t')[:2]
            if i in fs and not any(ch.isdigit() for ch in t) and '[abrupt]' not in t and '[hesitation]' not in t: jobs.append((i, '_'.join(i.split('_')[:2]), t, fs[i]))
    with Pool(3) as p: r = p.map(one, jobs, chunksize=8)
    bad = [x for x in r if x[3] is None]; r = [x for x in r if x[3] is not None]
    os.makedirs(TONE, exist_ok=True); pickle.dump(r, open(os.path.join(TONE, 'slr.pkl'), 'wb'))
    print(len(r), 'ok', len(bad), 'failed', bad[:2], 'speakers', len({x[1] for x in r}), 'minutes', round(sum(len(x[4]) for x in r) / 6000, 1))
