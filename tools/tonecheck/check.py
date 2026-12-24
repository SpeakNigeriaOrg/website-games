"""Does this recording carry the tones it is written with?

  python check.py word.wav --text "ọ̀pọ̀lọ́" [--slow slow.wav] [--voice main]
  python check.py sentence.webm --text "Ajá ń sùn"
  python check.py folder/                       each recording beside a .txt of the same name, or folder/manifest.json
  python check.py manifest.json                 [{"audio": "a.wav", "text": "...", "voice": "main", "slow": "a-slow.wav"}, ...]
  --json prints the whole result; the same input gives the same bytes. --ref-hz sets the voice's middle pitch by hand.

One written word is judged by the models adapted to single words, by a pair that never heard that word. Two or more words are judged one by one, in
place, by the open-data models. Each word gets a margin: how far the written tones are ahead of the best other tones (negative: behind).
  confirmed / contradicted / undecided   by the frozen thresholds.json. A recording is contradicted if any word is, confirmed if all are.
                                         Most good sentences come out undecided: this is an alarm, not a pass.
  unverified     the voice is not enrolled: the margins are shown, nothing is passed or refused
  not scored     no vowels, digits in the text, recording too short or unreadable
A contradiction says the sound and the spelling differ, not which of them is wrong.
Exit code: 0, 1 if anything is contradicted, 2 if anything could not be scored."""
import argparse, sys
from judge import *
AUDIO = {'.wav', '.mp3', '.m4a', '.webm', '.ogg', '.flac', '.opus', '.aac', '.mp4', '.bin'}

class Checker:
    """thresholds: the frozen file. nets_for(kind, text) -> models; tests pass their own."""
    def __init__(self, thresholds, nets_for=None, profiles=None):
        self.T = thresholds; self.nets_for = nets_for or self.saved; self.cache = {}; f = HOME / 'profiles.json'
        self.profiles = profiles if profiles is not None else json.loads(f.read_text()) if f.exists() else {}
    def net(self, m):
        if m['file'] not in self.cache:
            f = HOME / m['file']
            if not f.exists(): raise SystemExit(f'model missing: {f} (see README, "What is where")')
            if sha(f) != m['sha256']: raise SystemExit(f'{f} is not the model the thresholds were set with')
            self.cache[m['file']] = load_nets([f])[0]
        return self.cache[m['file']]
    def saved(self, kind, text):
        if kind == 'sentence': return [self.net(m) for m in self.T['models']['sentence']], True
        d = ADAPTED / self.T['run']; held = json.loads((d / 'manifest.json').read_text())['heldOutWords']; k = nfc(text).replace(' ', '').lower().strip('.,!?')
        ids = {i for i, s in json.loads((d / 'spellings.json').read_text()).items() if k in s}; clean = [f for f, h in enumerate(held) if ids <= set(h)]; f = (clean or [f for f, h in enumerate(held) if ids & set(h)])[0]
        return [self.net(m) for m in self.T['models']['word'] if m['fold'] == f], bool(clean)
    def verdict(self, m, kind): t = self.T[kind]; return 'confirmed' if m >= t['confirm'] else 'contradicted' if m < t['contradict'] else 'undecided'
    def run(self, items):
        """items: [{'text', 'sound': feats, 'slow': feats or None, 'voice', 'name', 'ref'}]"""
        own = {}
        for it in items:
            if it.get('sound'): own.setdefault((it.get('voice'), len(words(it['text'])) > 1), []).append(it['sound'][1])
        return [self.one(it, own) for it in items]
    def one(self, it, own):
        W = words(it['text']); many = len(W) > 1; lab = [x for _, l in W for x in l]; r = dict(recording=it['name'], text=nfc(it['text']), verdict='not scored'); v = it.get('voice'); kind = 'sentence' if many else 'word'
        if it.get('error'): return r | dict(why=it['error'])
        if not lab: return r | dict(why='no vowels in the text')
        if re.search(r'\d', it['text']): return r | dict(why='digits in the text: write them as words')
        prof = self.profiles.get(v, {}); ref = it.get('ref') or prof.get(kind) or middle(own[v, many])
        if not ref: return r | dict(why='no voice found in the recording')
        nets, unheard = self.nets_for(kind, it['text']); lps = logprobs(*it['sound'], ref, nets)
        if not fits(lps, len(lab)): return r | dict(why='too short for its text')
        S = in_place(lps, W); at = place(lps, lab); enrolled = v in self.T['enrolled']; slow = it.get('slow') if not many else None; k = 0; out = []
        if slow:
            sref = prof.get('slow') or middle([slow[1]]); ls = logprobs(*slow, sref, nets) if sref else None
            if ls and fits(ls, len(lab)): b = in_place(ls, W)[0]; S = [{a: s + b[a] for a, s in S[0].items()}]; kind = 'wordWithSlow'
        for (w, l), sc in zip(W, S):
            a = tuple(t for _, t in l); m = round(margin(sc, a), 2); best = max(sorted(sc), key=sc.get)
            out.append(dict(word=w, written=''.join(T3[t] for t in a), heard=''.join(T3[t] for t in best), margin=m, verdict=self.verdict(m, kind) if enrolled else 'unverified', at=at[k:k + len(l)])); k += len(l)
        vs = {o['verdict'] for o in out}; whole = 'unverified' if not enrolled else 'contradicted' if 'contradicted' in vs else 'confirmed' if vs == {'confirmed'} else 'undecided'
        return r | dict(verdict=whole, judgedAs=kind, referenceHz=round(ref, 1), **({} if unheard else {'heardInTraining': True}), words=out)

def gather(target, text, voice, slow, ref):
    p = pathlib.Path(target); man = p / 'manifest.json' if p.is_dir() else p if p.suffix == '.json' else None
    if man and man.exists(): rows = [dict(x, audio=str(man.parent / x['audio']), slow=str(man.parent / x['slow']) if x.get('slow') else None) for x in json.loads(man.read_text())]
    elif p.is_dir(): rows = [dict(audio=str(f), text=text or (f.with_suffix('.txt').read_text().strip() if f.with_suffix('.txt').exists() else None)) for f in sorted(p.iterdir()) if f.suffix.lower() in AUDIO]
    else: rows = [dict(audio=str(p), text=text, slow=slow)]
    out = []
    for x in rows:
        it = dict(name=pathlib.Path(x['audio']).name, text=x.get('text') or '', voice=x.get('voice') or voice, ref=ref or x.get('refHz'))
        if not x.get('text'): it['error'] = 'no text given'
        else:
            try: it['sound'] = feats(load(x['audio'])); it['slow'] = feats(load(x['slow'])) if x.get('slow') else None
            except Exception: it['error'] = 'the recording cannot be read'
        out.append(it)
    return out

def show(r):
    print(f"{r['verdict'].upper():13} {r['recording']}  {r['text']}" + (f"  ({r['why']})" if 'why' in r else ''))
    for w in r.get('words', []): print(f"   {w['verdict']:13} {w['margin']:+7.2f}  {w['word']:16} written {w['written']:6}" + ('' if w['heard'] == w['written'] else f" heard {w['heard']:6}") + f"  at {', '.join(map(str, w['at']))} s")

def main(argv=None, checker=None):
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument('target'); a.add_argument('--text'); a.add_argument('--slow'); a.add_argument('--voice', default='unknown'); a.add_argument('--ref-hz', type=float)
    a.add_argument('--thresholds', default=str(HERE / 'thresholds.json')); a.add_argument('--json', action='store_true'); a = a.parse_args(argv); torch.set_num_threads(THREADS)
    c = checker or Checker(json.loads(pathlib.Path(a.thresholds).read_text())); R = c.run(gather(a.target, a.text, a.voice, a.slow, a.ref_hz))
    if a.json: print(json.dumps(dict(thresholds=c.T['version'], results=R), ensure_ascii=False, indent=1, sort_keys=True))
    else: [show(r) for r in R]
    if any(r['verdict'] == 'unverified' for r in R): print(f"voice not enrolled: margins only. Enrolled: {', '.join(c.T['enrolled'])} (--voice)", file=sys.stderr)
    return 1 if any(r['verdict'] == 'contradicted' for r in R) else 2 if not R or any(r['verdict'] == 'not scored' for r in R) else 0

if __name__ == '__main__': sys.exit(main())
