// The film as data: what sounds when, what the board shows and what the caption says, worked out from the lengths of the recordings and the
// measured tunes. One curve per syllable gives both the line on the board and the pitch of the drum, so they cannot disagree.
const HEIGHT = { low: 0, mid: 0.5, high: 1 }, SEMIS = 5; // the drum's three notes lie this many semitones apart
export function write(data, lengths) {
  const { stepS, words } = data, cues = [], strokes = [], shots = []; let t = 0;
  /** How far the voice bends from the syllable's own level, 0 to 1 through it, in semitones: steadied over 60 ms, and held to 1.5 either way. */
  const curves = (w) => w.tune.syl.map(([, tone, a, b, level]) => {
    const start = a + (b - a) * 0.28; // consonants jolt the pitch at a syllable's start: read from where the vowel has settled
    const raw = Array.from({ length: 13 }, (_, i) => { const k = Math.round((start + (b - start) * i / 12) / stepS), v = [-1, 0, 1].map((d) => w.tune.pitch[k + d]).filter((p) => p != null).sort((m, n) => m - n); return v.length ? Math.max(-1.5, Math.min(1.5, (v[v.length >> 1] - level) * 0.6)) : null; });
    let last = raw.find((p) => p !== null) ?? 0; const full = raw.map((p) => (last = p ?? last));
    return (u) => { const x = Math.max(0, Math.min(1, u)) * 12, i = Math.min(11, Math.floor(x)); return (HEIGHT[tone] - 0.5) * 2 * SEMIS + full[i] + (full[i + 1] - full[i]) * (x - i); };
  });
  const W = Object.fromEntries(Object.entries(words).map(([id, w]) => [id, { ...w, id, curves: curves(w), tones: w.tune.syl.map((s) => ({ high: 'high', mid: 'middle', low: 'low' })[s[1]]).join(', ') }]));
  const shot = (name, len, o = {}) => { const s = { name, a: t, b: t + len, still: t + len * 0.8, ...o }; if (o.still != null) s.still = t + o.still; shots.push(s); t += len; return s; };
  /** The recorded word, starting now + d. */
  const voice = (w, d) => { const at = t + d; cues.push({ at, url: w.audio, end: at + lengths[w.audio] }); return { at, times: w.tune.syl.map((s) => at + s[2]), ends: w.tune.syl.map((s) => at + s[3]) }; };
  /** The drum's strokes: the voice's own rhythm, slower, and never so quick that a stroke cannot be seen. Returns their times and the length. */
  const drum = (w, d) => { let at = t + d; const times = [], ends = []; w.tune.syl.forEach(([, , a, b], i) => { const dur = Math.max(0.3, Math.min(0.62, (b - a) * 1.6)), c = w.curves[i], s = { at, dur, semis: (q) => c(q / dur) }; cues.push(s); strokes.push(s); times.push(at); ends.push(at + dur); at += dur; }); return { times, ends, len: at - t }; };
  const free = (d, dur, semis) => { const s = { at: t + d, dur, semis }; cues.push(s); strokes.push(s); };

  // 1. The drum by itself: squeezed the note climbs, let go it falls
  free(1.0, 0.5, () => 0); free(1.55, 0.5, () => 0); free(3.0, 1.1, (q) => -5 + 10 * Math.min(1, q / 0.75)); free(4.7, 1.1, (q) => 5 - 10 * Math.min(1, q / 0.75));
  shot('drummer', 2.6, { cam: 'drum', cap: 'A drum with cords down its sides.', still: 1.6 });
  shot('squeeze', 1.9, { cam: 'drum', cap: 'Squeeze the cords, and the note goes up.', still: 1.3 });
  shot('loosen', 1.7, { cam: 'drum', cap: 'Let go, and it comes down.', still: 1.4 });
  // 2 to 4. A word, then the drum with the same tune, three times
  for (const [n, id] of data.say.entries()) {
    const w = W[id], v = voice(w, n ? 0.7 : 1.1), len = v.at - t + lengths[w.audio];
    shot('say ' + id, len + 0.45, { word: w, voice: v, line: v, cam: 'two', cap: [w, w.gloss] });
    const d = drum(w, 0.55); shot('drum ' + id, d.len + 0.75, { word: w, line: v, drum: d, cam: 'play', cap: [null, 'The drum: ' + w.tones + '.'], still: d.len - 0.05 });
    const again = voice(w, 0.15); shot('both ' + id, 0.15 + lengths[w.audio] + 0.35, { word: w, line: v, voice: again, pop: again.times, cam: 'two', cap: [w, w.tones] });
  }
  // 5. The drum first
  const R = W[data.guess.right], O = W[data.guess.other], q = drum(R, 1.1);
  shot('riddle', q.len + 0.6, { word: R, line: { times: q.times, ends: q.ends }, drum: q, bare: 1, cam: 'play', cap: 'Now the drum goes first. Which word is it?', still: q.len - 0.05 });
  const two = { pair: [O, R], cam: 'two' }; shot('pictures', 1.0, { ...two, cap: `${cap(R.gloss)}, or ${O.gloss}?` });
  const q2 = drum(R, 0.1); shot('riddle again', q2.len + 0.2, { ...two, drum: q2, cap: `${cap(R.gloss)}, or ${O.gloss}?` });
  shot('guess', 3.0, { ...two, wait: 1, cap: 'Say it before the child does.' });
  const v = voice(R, 0.15); shot('answer', 0.15 + lengths[R.audio] + 1.0, { word: R, line: v, voice: v, right: 1, pair: [O, R], cam: 'two', cap: [R, R.tones] });
  const o = voice(O, 0.5); shot('other', 0.5 + lengths[O.audio] + 0.5, { word: O, line: o, voice: o, cam: 'two', cap: [O, O.tones] });
  const od = drum(O, 0.15); shot('drum other', od.len + 0.7, { word: O, line: o, drum: od, cam: 'play', cap: [null, 'The drum: ' + O.tones + '.'], still: od.len - 0.05 });
  // 6. The one line
  shot('close', 4.2, { cam: 'close', close: 1, cap: 'Every word here has a tune, and the drum can play it.' }); { const save = t; t = shots.at(-1).a; drum(R, 0.6); t = save; }
  strokes.sort((a, b) => a.at - b.at); return { cues, strokes, shots, length: t };
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);
