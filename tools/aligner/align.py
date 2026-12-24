"""Word-level forced alignment of every OpenSLR 86 recording with MMS_FA. One process, three threads.
  python align.py [limit]
Writes OUT/slr_words.jsonl, one line per recording: id, speaker, text, dur, words[{w,start,end,conf,minconf,lets}].
Resumes where it stopped. Read-only on the corpus."""
import sys, os, json, glob, time, random
from lib import *

if __name__ == '__main__':
    lim = int(sys.argv[1]) if len(sys.argv) > 1 else 10 ** 9
    os.makedirs(OUT, exist_ok=True); dst = os.path.join(OUT, 'slr_words.jsonl')
    done = {json.loads(l)['id'] for l in open(dst, encoding='utf8')} if os.path.exists(dst) else set()
    jobs = []
    for s, ix in (('f', 'female'), ('m', 'male')):
        fs = {os.path.basename(p)[:-4]: p for p in glob.glob(f'{SLR}/{s}/**/*.wav', recursive=True)}
        for l in open(f'{SLR}/line_index_{ix}.tsv', encoding='utf8'):
            i, t = l.rstrip('\n').split('\t')[:2]
            if i in fs and i not in done: jobs.append((i, t, fs[i]))
    jobs.sort(); random.Random(86).shuffle(jobs); jobs = jobs[:lim]      # shuffled, so a run cut short is still a random sample
    A = Aligner(3); t0 = time.time(); sec = 0; bad = 0
    with open(dst, 'a', encoding='utf8') as f:
        for n, (i, t, p) in enumerate(jobs):
            try:
                x = load(p); ws = words(t)
                if not ws: continue
                al, _ = A.align(x, ws)
                f.write(json.dumps(dict(id=i, speaker='_'.join(i.split('_')[:2]), text=nfc(t), dur=round(len(x) / R, 3), words=al), ensure_ascii=False) + '\n')
                sec += len(x) / R
            except Exception as e:
                bad += 1; print('failed', i, e, flush=True)
            if n % 100 == 99: f.flush(); print(n + 1, 'of', len(jobs), 'audio min', round(sec / 60, 1), 'wall min', round((time.time() - t0) / 60, 1), flush=True)
    print('done', len(jobs), 'failed', bad, 'audio min', round(sec / 60, 1), 'wall min', round((time.time() - t0) / 60, 1))
