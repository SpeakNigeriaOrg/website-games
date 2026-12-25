"""Verdicts for word takes recorded after the models were made: the file tools/kit/build_kit.mjs reads (--verdicts=).

  node tools/tonecheck/export_raw.mjs --out=<raw>
  python new_takes.py <raw> <out.json> [--check N]      out.json is about individual recordings: never in the repository

The same judgement as decide.py, by the same frozen thresholds and models, on takes adapt.py never saw: the whole entry is one melody
(a phrase too), and the slow take of the same word and voice adds its evidence when its syllables match. Only words the kit does not have.
The models are the pair check.py picks: one that never heard the word. --check N first scores N words again whose held-out margin
is saved, and stops if any differs by more than 0.02."""
import argparse, collections, pickle, sys
from adapt import fused_rows, take
from check import Checker
from judge import *
from prepwords import syllable_labels

def fused(parts, lab, nets):
    """parts: [(mel, f0, middle pitch)], the normal take first -> {tone pattern: score}"""
    S = [score([logprobs(m, f, r, [n])[0] for n in nets], lab) for m, f, r in parts]; return {k: sum(s[k] for s in S) for k in S[0]}

def row(word, voice, utt, syl, lab, sc, both, T):
    w = tuple(t for _, t in lab); m = margin(sc, w); t = T['wordWithSlow' if both else 'word']; best = max(sc, key=sc.get); p = np.array(list(sc.values())); p = np.exp(p - p.max()); p /= p.sum()
    return dict(word=word, speaker=voice, utt=utt, syl=syl, written=''.join(T3[x] for x in w), heard=''.join(T3[x] for x in best), margin=round(m, 2), slow=both,
                verdict='unverified' if voice not in T['enrolled'] else 'pass' if m >= t['confirm'] else 'disagrees' if m < t['contradict'] else 'unsure', pWritten=[round(float(sum(q for a, q in zip(sc, p) if a[k] == w[k])), 3) for k in range(len(w))])

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('raw', type=pathlib.Path); a.add_argument('out', type=pathlib.Path); a.add_argument('--check', type=int, default=0); a = a.parse_args(); torch.set_num_threads(THREADS)
    if a.out.resolve() == REPO or REPO in a.out.resolve().parents: raise SystemExit('verdicts never go inside the repository')
    T = json.loads((HERE / 'thresholds.json').read_text()); C = Checker(T); M = json.loads((ADAPTED / T['run'] / 'manifest.json').read_text()); ref = M['referenceHz']; fold = {w: k for k, ws in enumerate(M['heldOutWords']) for w in ws}
    if a.check:
        D = take('raw.pkl'); Q = {(d[0], d[1]): d for d in take('slow.pkl')}; far = 0; F = fused_rows(pickle.load(open(ADAPTED / T['run'] / 'heldout.pkl', 'rb')))
        for i, (voice, lab, sc) in [x for x in F.items() if x[1][0] in T['enrolled']][:a.check]:
            d = D[i]; s = Q.get((d[0], voice)); s = s if s and s[2] == lab else None; nets = [C.net(m) for m in T['models']['word'] if m['fold'] == fold[d[0]]]; w = tuple(t for _, t in lab)
            far += abs(margin(fused([(d[3], d[4], ref['normal'][voice])] + ([(s[3], s[4], ref['slow'][voice])] if s else []), lab, nets), w) - margin(sc, w)) > .02
        print(f'{a.check} saved margins scored again, {far} different'); far and sys.exit('not the judgement decide.py makes')
    X = json.loads((a.raw / 'recordings.json').read_text())['takes']; role = voices(); kit = {w['id'] for w in json.loads((KIT / 'content.json').read_text())['words']}; X = [t for t in X if t['wordId'] not in kit and t['syllables'] and t['file'] and t['wordId'] not in fold]
    slow = {(t['wordId'], t['voice']): t for t in X if t['take'] == 2}; out = []; not_scored = []
    for t in X:
        if t['take'] != 1: continue
        voice = role.get(t['voice'], 'other'); lab, ok = syllable_labels(t['syllables']); s = slow.get((t['wordId'], t['voice'])); s = s if s and syllable_labels(s['syllables'])[0] == lab else None
        if not ok or voice not in ref['normal']: not_scored.append(t['wordId']); continue
        parts = [(*feats(load(a.raw / t['file'])), ref['normal'][voice])] + ([(*feats(load(a.raw / s['file'])), ref['slow'][voice])] if s else [])
        nets, unheard = C.saved('word', ''.join(t['syllables']))
        if not all(fits(logprobs(*p, nets), len(lab)) for p in parts): not_scored.append(t['wordId']); continue
        out.append(row(t['wordId'], voice, t['id'], t['syllables'], lab, fused(parts, lab, nets), bool(s), T) | dict(unheard=unheard))
    a.out.write_text(json.dumps(dict(thresholds=T['version'], rows=out), ensure_ascii=False, indent=0)); print(a.out, dict(collections.Counter((o['speaker'], o['verdict']) for o in out)), 'not scored:', not_scored)
