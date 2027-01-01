// The rules, with no picture and no sound: what is asked, how a stroke is judged, and how fast. Time is in seconds of the song.
//
// Nobody is asked to be fast at something they are still working out. Each word is met in two passes:
//   find it   the word is said (at first the drum plays it too), and then the beat waits. The band goes on quietly for as long as it takes, the voice
//             says the word again now and then, and the tune is found stroke by stroke: a wrong height shows itself and is tried again.
//   in time   once the tune has been played through, it is played again to the pulse. This is where the groove is.
// How far apart the strokes of the second pass are (gap) belongs to the player. It starts slow, comes down only after a pass played cleanly, and goes
// back up after a stumble; so the music is never faster than they have just shown they can play.
//   help   see    the syllables hang at their heights, and the drum plays them first
//          marks  the word is written with its marks, all on one level: the tune has to be read from the marks, or heard
//          ear    nothing is written until it has been found
// A pair is two known words in one breath. `which`: the drum speaks alone and the player says which word that was. `same`: it says a tune that two
// words share, and either is right. `touch`: the very first strokes. `count`: a bar or two of the band, to find the beat in or to be told what comes next.
// `solo`: the drum is the player's. `empty`: the last dancer goes home. `dawn`: the night is danced through.
export const GAP = { first: 0.95, slowest: 1.3, fastest: 0.3 }; // seconds from stroke to stroke
/** How far off the beat is dead on, in time, and still that beat's: wider when the music is slow. */
export const windows = (gap) => ({ spot: Math.min(0.11, Math.max(0.06, 0.03 + 0.1 * gap)), good: Math.min(0.24, Math.max(0.13, 0.06 + 0.22 * gap)), edge: Math.min(0.42, 0.46 * gap) });
/** The band's pulse for a gap: one stroke to a beat when slow, two when quick, so that the pulse itself stays walkable. */
export const pulse = (gap) => (gap >= 0.46 ? { beat: gap, unit: 1 } : { beat: gap * 2, unit: 0.5 });
export const WORTH = { found: 1, spot: 1, good: 0.85, loose: 0.5, fixed: 0, wrong: 0, miss: 0 };
export const BAR = 4, AHEAD = 0.3, FULL = 8; // AHEAD: seconds before its start that a turn is settled; FULL: how many people the yard holds
const shuffled = (a, rnd) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const tune = (w) => w.tones.join(), H = { low: -1, mid: 0, high: 1 };
/** Which way a tune goes at each step: up 1, level 0, down -1. This is what the ear is surest of. */
export const steps = (tones) => tones.slice(1).map((t, i) => Math.sign(H[t] - H[tones[i]]));
const way = (w) => steps(w.tones).join(), right = (s) => WORTH[s.state] > 0;
export const pairOf = (a, b) => ({ id: `${a.id}+${b.id}`, pair: true, parts: [a, b], syl: [...a.syl, ...b.syl], tones: [...a.tones, ...b.tones], display: `${a.display} ${b.display}`, gloss: `${a.gloss}, ${b.gloss}`, image: null });
/** Cards for "which word": the ways they go must differ, not only how far, so that an ear can tell them apart. As many strokes as each other where possible: counting must not give it away. */
const partner = (w, from) => from.some((q) => q !== w && q.tones.length === w.tones.length && way(q) !== way(w) && q.gloss !== w.gloss);
function cards(item, from, rnd) { const out = [item]; for (const w of shuffled(from, rnd).sort((p, q) => (p.tones.length !== item.tones.length) - (q.tones.length !== item.tones.length))) if (out.length < 3 && !out.some((o) => o === w || way(o) === way(w) || o.gloss === w.gloss)) out.push(w); return out.length > 1 ? { kind: 'which', item, options: shuffled(out, rnd) } : null; }

/** What a piece asks, in order. next(last turn) -> { kind, item, help } or null. met: ids known from other pieces. again: it has been played before, so the order changes. */
export function planPiece(piece, { words, lines }, { first = null, met = [], again = false, twins = false, told = new Set(['see', 'marks', 'ear', 'pair']), rnd = Math.random } = {}) {
  const own = piece.words.map((id) => words.get(id)), [a, b, c, d] = again ? shuffled(own, rnd) : own, old = met.map((id) => words.get(id)).filter((w) => w && !own.includes(w)), line = lines[piece.line];
  const see = piece.start === 'see' && !again, S = see ? ['see', 'marks', 'ear'] : ['marks', 'ear', 'ear'], t = (item, n) => ({ kind: 'word', item, help: S[n] }), two = (x, y) => t(pairOf(x, y), 2);
  let asked = null; const ask = (seen) => { const l = shuffled(seen.filter((w) => w !== asked), rnd), item = l.find((w) => partner(w, [...seen, ...old])) ?? l[0]; asked = item; return cards(item, [...seen, ...old], rnd); };
  const twin = () => { const all = [...own, ...old]; for (const x of shuffled(own, rnd)) { const y = all.find((w) => w !== x && tune(w) === tune(x)); if (y) return { kind: 'same', item: x, options: shuffled([x, y], rnd) }; } return null; };
  const q = [...(first ?? []).map((id) => ({ kind: 'touch', item: words.get(id), help: 'see' })), { kind: 'count', topic: told.has('see') || !see ? null : 'see' },
    ...(see ? [t(a, 0), t(b, 0), t(a, 1), t(c, 0), t(b, 1), t(a, 2), ask([a, b, c]), t(d, 0), t(c, 1), t(b, 2), t(d, 1), two(a, c), (twins && twin()) || ask(own), two(b, d)]
      : [t(a, 0), t(b, 0), t(a, 1), t(c, 0), t(b, 1), ask([a, b, c]), t(d, 0), t(c, 1), two(a, b), t(d, 1), (twins && twin()) || ask(own), two(c, d)]),
    { kind: 'word', item: line, help: 'see' }, { kind: 'word', item: line, help: 'marks' }, { kind: 'word', item: line, help: 'ear', last: true }, { kind: 'solo' }].filter(Boolean);
  const met1 = new Set([...told, 'see']); for (let i = 0; i < q.length; i++) { const k = q[i].kind === 'word' && (q[i].item.pair ? 'pair' : q[i].help); if (k && !met1.has(k)) { met1.add(k); q.splice(i++, 0, { kind: 'count', topic: k }); } } // something new is explained over a bar or two of the band, not while the voice is speaking
  let more = 0, done = 0; const total = q.length;
  return { get progress() { return Math.min(1, done / total); }, next(last) {
    if (last?.kind === 'word' && last.help === 'ear' && !last.item.line) for (const w of missed(last)) if (more < 2) { more++; q.splice(Math.max(1, Math.min(3, q.length - 4)), 0, { kind: 'word', item: w, help: 'ear' }); } // a tune that was not known comes round once more
    done++; return q.shift() ?? null; } };
}
/** The words of a turn whose tune was not known. */
export function missed(u) { if (u.ringed) return []; let at = 0; return (u.item.parts ?? [u.item]).filter((w) => { const mine = u.strokes.filter((s) => s.rep === 0 && s.i >= at && s.i < at + w.tones.length); at += w.tones.length; return mine.some((s) => s.state !== 'ahead' && !right(s)); }); }

/** The dance: a night of it. It is lost when everybody has gone home, and won when morning comes. known: ids met in pieces; the rest are read from their marks first. */
export const NIGHT = 36; // turns from dark to daylight
export function planDance(known, more, { words }, { rnd = Math.random } = {}) {
  let n = 0, bag = [], recent = []; const met = new Set(known), all = () => [...met].map((id) => words.get(id)).filter(Boolean), wait = shuffled(more.filter((id) => words.has(id) && !met.has(id)), rnd), back = [];
  const draw = () => { let w; do { if (!bag.length) bag = shuffled(all(), rnd); w = bag.pop(); } while (recent.includes(w) && met.size > 5); recent = [w, ...recent].slice(0, 4); return w; };
  return { next(last) {
    if (last?.kind === 'dawn') return null; if (n > NIGHT) return { kind: 'dawn' }; if (!n++) return { kind: 'count' };
    if (last?.kind === 'word') for (const w of missed(last)) back.push({ item: w, at: n + 2 });
    if (n % 7 === 0) { const w = shuffled(all(), rnd).find((q) => !recent.includes(q) && partner(q, all())), c = w && cards(w, all(), rnd); if (c) return c; }
    if (last?.ringed) for (const w of last.item.parts ?? [last.item]) back.push({ item: w, at: n + 2 }); // it was shown: now it is asked
    const due = back.findIndex((b) => b.at <= n); if (due >= 0) return { kind: 'word', item: back.splice(due, 1)[0].item, help: 'ear' };
    if (n % 5 === 0 && wait.length) { const id = wait.pop(); met.add(id); back.push({ item: words.get(id), at: n + 2 }); return { kind: 'word', item: words.get(id), help: 'marks' }; }
    if (n > 9 && n % 3 === 0) return { kind: 'word', item: pairOf(draw(), draw()), help: 'ear' };
    return { kind: 'word', item: draw(), help: 'ear' };
  } };
}

/** The call: what is said and played before it is the player's turn, in beats from the start. Everything after that waits for the player. */
export function lay(turn, feel, { beat, unit }) {
  const none = { voice: [], drum: [], strokes: [] }, w = turn.item, tones = w?.tones, long = (q) => q.to - q.from, straight = (i) => i * unit;
  if (turn.kind === 'empty' || turn.kind === 'dawn') return { ...none, beats: Math.ceil((turn.kind === 'dawn' ? 6 : 3.6) / beat), from: 0 };
  if (turn.kind === 'count') return { ...none, beats: Math.ceil((turn.topic ? 6 : 2.4) / beat / 2) * 2, from: 0 };
  if (turn.kind === 'solo') return { ...none, beats: Infinity, from: 0 };
  if (turn.kind === 'touch') return { ...none, beats: Infinity, from: 0, voice: [{ at: 0.3 / beat, item: w }], strokes: tones.map((tone, i) => ({ i, rep: 0, tone })) };
  if (turn.kind !== 'word') return { ...none, beats: Infinity, from: 0, bar: straight(tones.length) + 1 > BAR - 1 ? 2 * BAR : BAR, drum: tones.map((tone, i) => ({ i, at: straight(i), tone })) }; // the drum says it once a bar until somebody answers
  const n = w.pair ? w.parts[0].tones.length : 0, at = (i) => (w.line ? straight(i) : w.pair && i >= n ? feel[n - 1] * 2 * unit + 2 * unit + feel[i - n] * 2 * unit : feel[i] * 2 * unit);
  const voice = (w.parts ?? [w]).reduce((l, item) => [...l, { item, at: l.length ? Math.ceil(l.at(-1).at + (long(l.at(-1).item) + 0.15) / beat) : 0 }], []), said = voice.at(-1).at + (long(voice.at(-1).item) + 0.05) / beat;
  const from = Math.ceil(said), drum = turn.help === 'see' ? tones.map((tone, i) => ({ i, tone, at: from + at(i) })) : [];
  return { beats: Infinity, voice, drum, from: drum.length ? drum.at(-1).at + unit : said, at, strokes: tones.map((tone, i) => ({ i, rep: 0, tone })) };
}

/** One performance. `on` is told what happens: ready, turn, reveal, struck, missed, astray, answered, phrase, end, over. Nothing here knows about sound. */
export class Play {
  constructor({ plan, feel, on, dance = false, start = 0, people = 2, gap = GAP.first, locked = false }) { Object.assign(this, { plan, feel, dance, on, people, gap, locked }); this.t = start; this.turns = []; this.streak = 0; this.best = 0; this.level = 0; this.right = 0; this.over = false; this.owed = 0; this.thinks = []; }
  /** Off we go. (Apart from the constructor, so that whoever listens already has hold of this.) */
  begins() { this.next(this.t); }
  /** The next turn, made ready a little before this one ends so that its first sounds can be laid down in time. */
  build(start) {
    const u = this.turn; let spec; if (this.gone) { if (u.kind === 'empty') return null; spec = { kind: 'empty' }; } else spec = this.plan.next(u); if (!spec) return null;
    if (u?.kind === 'word') this.pace(u); const p = pulse(this.gap), l = lay(spec, this.feel, p);
    return { ...spec, ...p, gap: this.gap, layout: l, start, openAt: start + l.from * p.beat, hearAt: l.drum.length && spec.kind === 'word' ? start + l.drum[0].at * p.beat : start + 0.35, end: start + l.beats * p.beat, strokes: l.strokes.map((s) => ({ ...s, at: null, state: 'ahead', tries: 0 })), shown: spec.help !== 'ear' && !/which|same/.test(spec.kind), taps: 0, wrongs: 0, done: false, phrase: [], lastTap: start, saidAgain: 0, times: [] };
  }
  begin(turn) { if (!turn) { this.over = true; this.turn = null; this.on('over'); return; } this.turn = turn; this.ahead = undefined; this.turns.push(turn); this.on('turn', turn); }
  next(start) { const t = this.build(start); if (t) this.on('ready', t); this.begin(t); }
  /** Move the song on to t. */
  to(t) {
    this.t = Math.max(this.t, t); let guard = 0;
    while (!this.over && guard++ < 50) {
      const u = this.turn, edge = windows(u.gap).edge; for (const s of u.strokes) if (s.state === 'ahead' && s.at !== null && this.t > s.at + edge) this.settle(s, 'miss');
      if (u.kind === 'solo' || (/which|same/.test(u.kind) && !u.done)) this.listen(u);
      if (this.finding(u)) this.wait(u);
      if (this.ahead === undefined && this.t >= u.end - AHEAD) { this.ahead = this.build(u.end); if (this.ahead) this.on('ready', this.ahead); }
      if (this.t < u.end) return;
      this.finish(u); this.begin(this.ahead);
    }
  }
  /** Is the player still finding the tune? Then no clock is running on them. */
  finding(u = this.turn) { return u?.kind === 'word' && u.timedAt === undefined; }
  /** The band waits. Now and then the voice says the word again; after a long silence the band rests too, until the drum is struck. In the dance people have only so much patience, but never less than this player usually needs. */
  wait(u) {
    const idle = this.t - Math.max(u.openAt, u.lastTap); if (idle < 0 || u.asleep) return;
    if (idle > 5 * (u.saidAgain + 1) && u.saidAgain < 3 && !(u.taps && u.saidAgain)) { u.saidAgain++; this.on('again', u); }
    if (this.dance && !u.ringed) { const usual = [...this.thinks].sort((a, b) => a - b)[this.thinks.length >> 1] ?? 4, patience = Math.max(5, usual * 2.2, 13 - this.turns.length * 0.25); if (idle > patience * ((u.bored ?? 0) + 1)) { u.bored = (u.bored ?? 0) + 1; this.streak = 0; this.come(-1); if (this.people <= 0) { this.gone = true; u.end = this.t + 0.6; } this.on('bored', u); if (u.bored >= 2 && !this.gone) { u.asleep = true; this.on('asleep', u); } } }
    else if (idle > 21) { u.asleep = true; this.on('asleep', u); }
  }
  /** The tune has been played through. What did they know? And now the same in time: two beats to get ready, then on the pulse. */
  found(u) {
    const f = u.strokes.filter((s) => s.rep === 0), miss = f.filter((s) => s.state !== 'found'); u.known = !miss.length; u.near = u.help === 'ear' && f.length > 1 && miss.length === 1 && miss[0].i === 0; // a recording is sure about its steps and not about where it starts: missing only that is nearly knowing it
    u.shown = true; const k = Math.ceil((this.t - u.start) / u.beat + Math.max(1.6, 0.9 / u.beat)); u.timedAt = u.start + k * u.beat; const w = windows(u.gap);
    u.strokes.push(...f.map((s) => ({ i: s.i, rep: 1, tone: s.tone, at: u.timedAt + u.layout.at(s.i) * u.beat, state: 'ahead', tries: 0 }))); u.end = u.start + Math.ceil((u.strokes.at(-1).at + Math.max(w.edge, 0.7 * u.beat) - u.start) / u.beat) * u.beat;
    if (this.dance && !u.known && !u.near && !u.ringed) this.come(this.turns.length < 8 ? -1 : -Math.max(1, Math.min(miss.length, 1 + Math.floor(this.turns.length / 25)))); if (this.dance && this.people <= 0) this.gone = true;
    this.on('found', u);
  }
  /** How fast next time? Only what they have shown: a little quicker after a pass played cleanly (more if they found the tune at a run), slower after a stumble. */
  pace(u) {
    if (this.locked || u.paced) return; u.paced = true; const l = u.strokes.filter((s) => s.rep === 1 && s.state !== 'ahead'); if (!l.length) return; const bad = l.filter((s) => !right(s)).length / l.length, loose = l.filter((s) => s.state === 'loose').length / l.length;
    if (bad || loose > 0.5) { this.gap = Math.min(GAP.slowest, u.gap * (1.08 + 0.3 * bad)); this.good = 0; return; } if (loose) return; this.good = (this.good ?? 0) + 1;
    const own = u.times.slice(1).map((t, i) => t - u.times[i]), run = own.length && Math.max(...own) < u.gap * 0.85; this.gap = Math.max(GAP.fastest, u.gap * (run ? 0.87 : this.good > 1 ? 0.94 : 0.97));
  }
  /** Free play, and trying a tune while choosing: a run of strokes and then a breath is something said. The breath to wait for is as long as the player's own playing asks for. */
  listen(u) {
    const quiet = this.t - u.lastTap, p = u.phrase, gaps = p.slice(1).map((s, i) => s.t - p[i].t), breath = Math.min(1.25, Math.max(0.65, gaps.length ? Math.max(...gaps) * 1.8 : 1.25));
    if (p.length && quiet > breath) { u.phrase = []; this.on('phrase', p.map((s) => s.tone), gaps); }
    if (u.kind === 'solo' && u.end === Infinity && quiet > 40) this.enough();
  }
  /** The solo is over. */
  enough() { const u = this.turn; if (u?.kind === 'solo' && u.end === Infinity) u.end = this.t + 0.3; }
  come(n) { this.people = Math.max(this.dance ? 0 : 1, Math.min(FULL, this.people + n)); }
  /** Who comes and who goes: one more for a word well played, and nobody leaves except after a mistake. */
  finish(u) { if (u.done) return; u.done = true; if (u.kind !== 'word') return;
    this.pace(u); const l = u.strokes.filter((s) => s.rep === 1), n = l.filter(right).length; u.clean = u.known && n === l.length; if (u.known && !u.ringed) this.right += u.item.parts?.length ?? 1;
    const poor = n * 2 < l.length; this.level = u.clean ? Math.min(4, this.level + 1) : poor ? Math.max(0, this.level - 1) : this.level;
    if (u.clean || (!this.dance && n === l.length)) { this.owed += !this.dance || this.turns.length <= 12 ? 1 : this.turns.length <= 36 ? 0.5 : 0.25; if (this.owed >= 1) { this.owed = 0; this.come(1); } } // a word played well in time brings somebody, however long it took to find
    else if (poor && l.length && !u.ringed) this.come(-1);
    this.on('end', u); if (this.dance && this.people <= 0) this.gone = true; if (this.gone && this.ahead?.kind !== 'empty') this.leave(u.end);
  }
  /** The last one has gone: a moment to see the yard empty, and then it is over. */
  leave(at) { this.gone = true; const e = this.build(at); this.ahead = e; this.on('ready', e); }
  settle(s, state, off = 0, tone = null) { const u = this.turn; s.state = state; s.off = off; s.played = tone; if (right(s)) { if (state !== 'loose') { this.streak++; this.best = Math.max(this.best, this.streak); } } else { this.streak = 0; u.wrongs++; } this.on(state === 'miss' ? 'missed' : 'struck', s); }
  /** The hand strikes `tone` at t. Returns the stroke it was taken for, or null (nothing was asked just then: play as you like). */
  strike(tone, t) {
    const u = this.turn; if (this.over || !u) return null;
    if (u.kind === 'touch') { u.taps++; const s = u.strokes[0]; if (s.state !== 'ahead') return null; if (tone !== s.tone) { this.on('astray', s, tone); return null; } s.state = 'found'; s.off = 0; s.played = tone; this.on('struck', s); u.end = t + 1.5; return s; }
    if (/solo|which|same/.test(u.kind)) { u.taps++; u.lastTap = t; if (!u.phrase.length) this.on('begun', u); u.phrase.push({ tone, t }); return null; }
    if (u.kind !== 'word') { u.taps++; return null; }
    if (this.finding(u)) { // no clock: only the height counts, and a wrong one is tried again
      if (t < (u.taps ? 0 : u.openAt - 0.35 * u.beat)) return null; if (u.asleep) { u.asleep = false; this.on('awake', u); }
      const s = u.strokes.find((q) => q.state === 'ahead'); if (!u.taps) this.thinks.push(Math.max(0, t - u.openAt)); u.taps++; u.lastTap = t; if (tone !== s.tone) { s.tries++; s.played = tone; u.wrongs++; this.streak = 0; this.on('astray', s, tone); return s; }
      u.times.push(t); this.settle(s, s.tries ? 'fixed' : 'found', 0, tone); if (u.strokes.every((q) => q.state !== 'ahead')) this.found(u); return s;
    }
    u.taps++; const { spot, good, edge } = windows(u.gap), open = u.strokes.filter((s) => s.state === 'ahead' && Math.abs(t - s.at) <= edge); if (!open.length) { // too far off to count: remember whose it was, so that nobody who struck is told there was no stroke
      const l = u.strokes.filter((s) => s.rep === 1 && /ahead|miss/.test(s.state) && Math.abs(t - s.at) < 0.9 * u.gap); if (l.length) { const s = l.reduce((a, b) => (Math.abs(t - b.at) < Math.abs(t - a.at) ? b : a)); s.stray = t - s.at; this.on('stray', s); } return null; }
    // Whose stroke is it? The nearest beat's, leaning to the one just gone. But a hand well off the beat that plays the height of the other neighbour meant that one, and was late or early: it is not told that it does not know the tune.
    const far = (s) => (t > s.at ? 0.7 : 1) * Math.abs(t - s.at), least = (l) => l.reduce((a, b) => (far(b) < far(a) ? b : a)), near = least(open), same = open.filter((s) => s.tone === tone);
    const s = near.tone === tone || Math.abs(t - near.at) <= spot || !same.length ? near : least(same), off = t - s.at, d = Math.abs(off);
    for (const q of u.strokes) if (q.state === 'ahead' && q.at < s.at) this.settle(q, 'miss'); // the hand has gone past it
    this.settle(s, tone !== s.tone ? 'wrong' : d <= spot ? 'spot' : d <= good ? 'good' : 'loose', off, tone); return s;
  }
  /** Which word did the drum say? */
  answer(item, t) {
    const u = this.turn; if (!/which|same/.test(u?.kind) || u.done) return null; const ok = u.kind === 'same' || item === u.item; u.taps++;
    if (ok) { u.done = true; u.known = !u.wrongs; if (u.known && u.kind === 'which' && !u.ringed) { this.right++; this.streak++; this.best = Math.max(this.best, this.streak); this.come(1); } u.end = u.start + Math.ceil((t - u.start + (u.kind === 'same' ? 5 : 2)) / u.beat) * u.beat; } else { u.wrongs++; u.out = [...(u.out ?? []), item]; this.streak = 0; if (u.wrongs === 1 && !u.ringed) this.come(-1); }
    this.on('answered', u, item, ok); if (this.dance && this.people <= 0 && !this.gone) { u.done = true; u.end = t + 1.2; this.leave(u.end); } return ok;
  }
  /** Everything asked so far, 0 to 1. The first time through a tune is what was known; the second counts half as much. */
  get score() { let got = 0, of = 0; for (const u of this.turns) { if (u.ringed) continue; if (u.kind === 'word') for (const s of u.strokes) { const w = (s.rep ? 0.5 : 1) * (u.help === 'ear' ? 1.5 : 1); of += w; got += w * (WORTH[s.state] || (u.near && !s.rep ? 0.5 : 0)) || 0; } if (u.kind === 'which') { of += 2; got += u.known ? 2 : 0; } } return of ? got / of : 0; }
}
/** Of everything whose tune was asked for without its heights on show: how many were known the first time. */
export const knownOf = (turns) => { const l = turns.filter((u) => !u.ringed && (u.kind === 'which' || (u.kind === 'word' && u.help !== 'see'))); return [l.filter((u) => u.known).length, l.length]; };
export const STARS = [0.5, 0.72, 0.9];
export const starsFor = (score) => STARS.filter((s) => score >= s).length;
