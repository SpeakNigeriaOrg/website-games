"""Verdict for every word take from the held-out scores, by the frozen thresholds; the file tools/kit/add_recordings.mjs reads (--verdicts=).

  python decide.py            writes private/verdicts-<run>.json under TONECHECK_HOME: it is about individual recordings, so never in the repository

pass / unsure / disagrees are the old names for confirmed / undecided / contradicted. A voice that is not enrolled is 'unverified'."""
import pickle, collections
from adapt import fused_rows, take
from judge import *
if __name__ == '__main__':
    T = json.loads((HERE / 'thresholds.json').read_text()); run = T['run']; P = pickle.load(open(ADAPTED / run / 'heldout.pkl', 'rb')); D = take('raw.pkl'); slow = {(d[0], d[1]): d[2] for d in take('slow.pkl')}; out = []
    if sha(FEATURES / 'raw.pkl') != T['data']['raw.pkl']: raise SystemExit('features/raw.pkl is not the data the thresholds were set on: adapt and calibrate again')
    for i, (voice, lab, sc) in fused_rows(P).items():
        w = tuple(t for _, t in lab); m = margin(sc, w); both = slow.get((D[i][0], voice)) == lab; t = T['wordWithSlow' if both else 'word']; best = max(sc, key=sc.get); p = np.array(list(sc.values())); p = np.exp(p - p.max()); p /= p.sum()
        out.append(dict(word=D[i][0], speaker=voice, utt=D[i][6], syl=D[i][7].split(' '), written=''.join(T3[t] for t in w), heard=''.join(T3[t] for t in best), margin=round(m, 2), slow=both, inGames=D[i][5],
                        verdict='unverified' if voice not in T['enrolled'] else 'pass' if m >= t['confirm'] else 'disagrees' if m < t['contradict'] else 'unsure', pWritten=[round(float(sum(q for a, q in zip(sc, p) if a[k] == w[k])), 3) for k in range(len(w))]))
    ensure(PRIVATE); f = PRIVATE / f'verdicts-{run}.json'; f.write_text(json.dumps(dict(thresholds=T['version'], rows=out), ensure_ascii=False, indent=0)); print(f, dict(collections.Counter((o['speaker'], o['verdict']) for o in out)))
