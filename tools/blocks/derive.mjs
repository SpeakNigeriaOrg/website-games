// Which letters, and which stretch of the recording, belong to each building block of a word.
//
//   node tools/blocks/derive.mjs            writes dev/games/blocks/blocks.json and tools/blocks/derive_report.json
//   node tools/blocks/derive.mjs --no-audio skips the energy pass (words without an alignment then get evenly divided spans)
//
// Input: dev/games/content/content.json (the kit), dev/games/content/parts.json when present (the database's present
// decompositions; without it the kit's own `components`), dev/games/family/fit.js (five kin terms timed by hand).
// Nothing here listens: letters are lined up by rule, spans come from the kit's syllable alignment. Every result says how
// sure it is, and a word whose letters cannot be explained is marked, never guessed.
//
// Letters (`confidence`):
//   exact      the parts written one after another are the word
//   tone       the same letters; a tone differs from the part said alone (ṣe in o ṣé)
//   fused      a vowel was dropped or became its neighbour where two parts meet, or n became l (pa + iná -> paná)
//   uncertain  something else: a letter nobody accounts for, a consonant gone, a vowel changed away from a join
// Sound (`spanSource`):
//   aligned    the kit's naturalSyllables (alignStatus ok): each part runs from its first syllable to its last
//   hand       timed by hand for Family Photo
//   estimated  no alignment: syllables are spread evenly over the speech found by loudness, and a boundary between parts
//              is moved to the quietest moment near it. Measured against the aligned words below (see the report).
//   A syllable that two parts share (the pẹ of pẹja holds the p of pa and the ẹ of ẹja) is in both parts' stretches.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { letters, syllabify, align, nfc } from './lib.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const KIT = path.join(ROOT, 'dev/games/content');
const NO_AUDIO = process.argv.includes('--no-audio');
const kit = JSON.parse(fs.readFileSync(path.join(KIT, 'content.json'), 'utf8'));
const byId = Object.fromEntries(kit.words.map((w) => [w.id, w]));
const partsFile = fs.existsSync(path.join(KIT, 'parts.json')) ? JSON.parse(fs.readFileSync(path.join(KIT, 'parts.json'), 'utf8')) : null;
const { KIN, PARENTS } = await import(path.join(ROOT, 'dev/games/family/fit.js'));
const HAND = Object.fromEntries(KIN.filter((k) => k.at).map((k) => [k.id, k.at]));

// The same rule as Put It Together for a take that cannot be played as it is...
const BAD = /clip|no_speech|more_than_one|repair_rejected|unexpectedly_long/;
// ...except that a take holding more than the word is fine when the word's own stretch is known.
const RESCUABLE = /more_than_one|unexpectedly_long/;
// Words kept out of a child's round whatever the data says. The first two are the owner's decisions for Put It Together
// (together/fit.js); the third has the same doubt as the first and waits for a speaker.
const HELD = {
  pana_extinguish_fire: 'held back (owner, Put It Together): the pa of paná is not the kit\'s pa "to kill", whose picture is a swatted fly',
  dide_nle_get_up: 'held back (owner, Put It Together): the pictures do not show how the parts make the whole',
  pari_finish: 'held back for a speaker: is the pa of parí the kit\'s pa "to kill"?',
  // review: the database links this jẹ́ to jẹ́ "to be", which the game draws as an equals sign, so a child would be shown
  // "sit" + "is" for "sit still". Nothing on disk supports that reading of this phrase; it waits for a speaker.
  jokoo_je_sit_still: 'held back for a speaker: is the jẹ́ of jókòó jẹ́ the kit\'s jẹ́ "to be"? The pieces would read "sit" + "is"',
};
// A stretch a child is asked to hear as a piece must hold something to hear. Checked by loudness, never by ear: a stretch
// under MIN_STRETCH seconds, or with under MIN_SOUND seconds louder than a tenth of the recording's peak, is not believable
// whatever its source (the kit alignment puts the fún of fún mi in the 80 ms before anyone speaks).
const MIN_STRETCH = 0.1, MIN_SOUND = 0.05;
const PRE = 0.04, POST = 0.08, DIP = +(process.env.DIP ?? 0.5);

/** The stretch of a word's own recording that is the word: [from, to] in seconds, or null for the whole file. */
function ownStretch(w) {
  if (w.id === PARENTS.baba.id && PARENTS.baba.play) return PARENTS.baba.play;
  const s = w.naturalSyllables;
  return s?.length && w.alignStatus === 'ok' ? [+Math.max(0, s[0].startS - PRE).toFixed(3), +Math.min(w.durationS, s.at(-1).endS + POST).toFixed(3)] : null;
}
/** Why a take cannot be played, or null. */
function takeFault(w) {
  if (!w?.audio) return 'no recording';
  const bad = (w.flags ?? []).filter((f) => BAD.test(f));
  if (!bad.length) return null;
  if (bad.every((f) => RESCUABLE.test(f)) && ownStretch(w)) return null;
  return 'take flagged: ' + bad.join(', ');
}

// ---------------------------------------------------------------- loudness, for words with no alignment
const envCache = new Map();
function envelope(file) {
  if (envCache.has(file)) return envCache.get(file);
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', path.join(KIT, file), '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], { maxBuffer: 1 << 28 });
  if (r.status !== 0) { envCache.set(file, null); return null; }
  const pcm = new Int16Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.byteLength >> 1), hop = 160, n = Math.floor(pcm.length / hop), raw = new Float64Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < hop; j++) { const v = pcm[i * hop + j] / 32768; s += v * v; } raw[i] = Math.sqrt(s / hop); }
  const env = raw.map((_, i) => { let s = 0, c = 0; for (let k = -2; k <= 2; k++) if (raw[i + k] !== undefined) { s += raw[i + k]; c++; } return s / c; }); // 50 ms smoothing
  // loud enough to be speech: against the 95th percentile (one click must not set the scale); the longest run wins, gaps under 150 ms bridged
  const peak = [...env].sort((x, y) => x - y)[Math.floor(env.length * 0.95)] || 1e-9, on = Array.from(env, (v) => v > peak * 0.12); let a = 0, b = 0;
  for (let i = 0, start = -1, lastOn = -99; i <= on.length; i++) { if (on[i]) { if (start < 0 || i - lastOn > 15) { start = i; } lastOn = i; if (lastOn - start > b - a) { a = start; b = lastOn; } } }
  const out = { env, raw, top: Math.max(...raw), dt: hop / 16000, from: Math.max(0, a) * 0.01, to: (b + 1) * 0.01, dur: pcm.length / 16000 };
  envCache.set(file, out); return out;
}
/** Seconds of a stretch that are louder than a tenth of the recording's peak; null when the audio cannot be read. */
function soundIn(file, span) {
  const e = NO_AUDIO || !file ? null : envelope(file); if (!e) return null;
  let n = 0; for (let i = Math.max(0, Math.round(span[0] / e.dt)); i < Math.min(e.raw.length, Math.round(span[1] / e.dt)); i++) if (e.raw[i] > e.top * 0.1) n++;
  return +(n * e.dt).toFixed(3);
}
/** Syllable edges guessed without an alignment: evenly over the speech; `snapAt` (edges between parts) move to the quietest moment within 90 ms. */
function estimate(file, nSyl, snapAt, dur) {
  const e = NO_AUDIO ? null : envelope(file), from = e ? e.from : 0.03, to = e ? e.to : dur - 0.03, edges = Array.from({ length: nSyl + 1 }, (_, i) => from + ((to - from) * i) / nSyl);
  if (e) for (const i of snapAt) {
    if (i <= 0 || i >= nSyl) continue;
    const c = Math.round(edges[i] / e.dt), lo = Math.max(1, c - 9), hi = Math.min(e.env.length - 2, c + 9); let best = c, bv = Infinity;
    let top = 0; for (let k = lo; k <= hi; k++) { top = Math.max(top, e.env[k]); const v = e.env[k] * (1 + Math.abs(k - c) / 30); if (v < bv) { bv = v; best = k; } }
    if (e.env[best] < top * DIP) edges[i] = best * e.dt; // only a real dip moves the edge
  }
  for (let i = 1; i <= nSyl; i++) edges[i] = Math.max(edges[i], edges[i - 1] + 0.02);
  return edges.map((x) => +x.toFixed(3));
}

// ---------------------------------------------------------------- one word
const source = (w) => {
  const fromDb = partsFile?.words.find((x) => x.id === w.id);
  if (fromDb) return { comps: fromDb.components.map((c) => ({ ...c })), origin: fromDb.source };
  const bound = new Map((w.boundParts ?? []).map((b) => [b.id, b]));
  return { comps: (w.components ?? []).map((id) => (bound.has(id) ? { ...bound.get(id), bound: true } : { id, display: byId[id]?.display ?? id, gloss: byId[id]?.gloss ?? '', bound: false })), origin: 'kit' };
};

function derive(w) {
  const { comps, origin } = source(w); if (!comps.length) return null;
  const W = letters(w.display), nSyl = syllabify(W);
  const P = []; comps.forEach((c, k) => { for (const g of letters(c.display)) P.push({ ...g, part: k }); });
  const first = comps.map((_, k) => P.findIndex((g) => g.part === k)), last = comps.map((_, k) => P.findLastIndex((g) => g.part === k));
  const { steps, cost } = align(P, W);
  const stepOfP = new Map(steps.filter((s) => s.p !== null).map((s) => [s.p, s]));
  const wl = W.map((g) => ({ t: g.t, syl: g.syl, word: g.word, gap: g.gap, parts: [], how: 'added' }));
  for (const s of steps) if (s.w !== null && s.p !== null) { wl[s.w].parts = [P[s.p].part]; wl[s.w].how = s.how; wl[s.w].from = P[s.p].t; }
  // a vowel dropped where two parts meet leaves its mark on the vowel that stayed, unless that one is unchanged
  const doubts = []; const fusedAt = new Set();
  const survivor = (k, side) => { // the letter of the whole that is part k's nearest surviving letter at that side
    const idx = P.map((g, i) => i).filter((i) => P[i].part === k && stepOfP.get(i)?.w != null); if (!idx.length) return null;
    return stepOfP.get(side === 'first' ? idx[0] : idx.at(-1));
  };
  for (const s of steps) {
    if (s.how !== 'dropped') continue; const g = P[s.p], k = g.part;
    const tail = P.slice(s.p + 1, last[k] + 1).every((x, i) => stepOfP.get(s.p + 1 + i)?.how === 'dropped' || x.nasal), head = P.slice(first[k], s.p).every((x, i) => stepOfP.get(first[k] + i)?.how === 'dropped');
    if (!g.v) { if (!(g.nasal && tail)) doubts.push(`the ${g.t} of ${comps[k].display} is gone`); continue; }
    const other = tail && k < comps.length - 1 ? survivor(k + 1, 'first') : head && k > 0 ? survivor(k - 1, 'last') : null;
    if ((tail && k < comps.length - 1) || (head && k > 0)) { fusedAt.add(tail && k < comps.length - 1 ? k : k - 1); if (other && other.how !== 'same' && W[other.w].v && !wl[other.w].parts.includes(k)) wl[other.w].parts.push(k); }
    else if (comps.length > 1 || true) doubts.push(`the ${g.t} of ${comps[k].display} is gone away from a join`);
  }
  for (const s of steps) {
    if (s.how === 'added') doubts.push(`nothing accounts for the ${W[s.w].t}`);
    if (s.how === 'other') doubts.push(`${P[s.p].t} of ${comps[P[s.p].part].display} became ${W[s.w].t}`);
    if (s.how === 'vowel') {
      const k = P[s.p].part, atTail = s.p === last[k] && k < comps.length - 1, atHead = s.p === first[k] && k > 0;
      const near = atTail ? survivor(k + 1, 'first') : atHead ? survivor(k - 1, 'last') : null;
      const neighbourDropped = atTail ? stepOfP.get(first[k + 1])?.how === 'dropped' : atHead ? stepOfP.get(last[k - 1])?.how === 'dropped' : false;
      const harmony = /^on[ií]-/.test(nfc(comps[k].display)); // oní- takes the vowel of the word it joins: ẹlẹ́-, alá-, ọlọ́-, oló-
      if (harmony) { if (k < comps.length - 1) fusedAt.add(k); } else if ((atTail || atHead) && (neighbourDropped || (near && W[near.w].base === W[s.w].base))) fusedAt.add(atTail ? k : k - 1);
      else doubts.push(`${P[s.p].t} of ${comps[k].display} is written ${W[s.w].t}`);
    }
    if (s.how === 'n>l') { const k = P[s.p].part; if (k < comps.length - 1) fusedAt.add(k); }
  }
  // unexplained letters are drawn with the part before them (or after, at the very start), and stay marked
  for (const [i, l] of wl.entries()) if (!l.parts.length) { const near = wl.slice(0, i).findLast((x) => x.parts.length) ?? wl.slice(i).find((x) => x.parts.length); l.parts = near ? [near.parts.at(-1)] : [0]; l.added = true; }
  const hows = new Set(steps.map((s) => s.how));
  const confidence = doubts.length ? 'uncertain' : hows.has('dropped') || hows.has('vowel') || hows.has('n>l') ? 'fused' : hows.has('tone') ? 'tone' : 'exact';

  // sound
  const nat = w.alignStatus === 'ok' && w.naturalSyllables?.length === nSyl ? w.naturalSyllables : null;
  // a part's syllables: those holding a letter of its own; a part that only left its tone on a neighbour's vowel has that syllable
  const sylOf = comps.map((_, k) => { const own = wl.filter((l) => l.parts[0] === k), any = own.length ? own : wl.filter((l) => l.parts.includes(k)); return [...new Set(any.map((l) => l.syl))].sort((a, b) => a - b); });
  const bounds = comps.map((_, k) => (sylOf[k].length ? sylOf[k][0] : null)).filter((x) => x !== null);
  let spanSource = null, edges = null, sylConf = null;
  if (nat) { spanSource = 'aligned'; edges = [...nat.map((s) => s.startS), nat.at(-1).endS]; sylConf = nat.map((s) => s.confidence); }
  else if (HAND[w.id] && HAND[w.id].length === comps.length) spanSource = 'hand';
  else if (w.audio) { spanSource = 'estimated'; edges = estimate(w.audio, nSyl, bounds, w.durationS); }
  const parts = comps.map((c, k) => {
    const kw = byId[c.id], own = letters(c.display), base = first[k];
    let span = null;
    if (spanSource === 'hand') span = [HAND[w.id][k], k + 1 < comps.length ? HAND[w.id][k + 1] : +(w.durationS - 0.02).toFixed(3)];
    else if (edges && sylOf[k].length) span = [edges[sylOf[k][0]], edges[sylOf[k].at(-1) + 1]];
    const fault = c.bound ? null : takeFault(kw);
    return {
      id: c.id, display: nfc(c.display), gloss: c.gloss ?? kw?.gloss ?? '', bound: !!c.bound, category: kw?.category ?? null,
      audio: kw?.audio ?? null, play: kw ? ownStretch(kw) : null, image: kw?.image ?? null, fault, hasParts: !!(partsFile?.parts[c.id]?.hasParts ?? byId[c.id]?.components?.length),
      letters: own.map((g, i) => { const s = stepOfP.get(base + i); return { t: g.t, ...(s?.how === 'dropped' ? { dropped: true } : s && s.how !== 'same' ? { as: W[s.w].t, how: s.how } : {}) }; }),
      syllables: sylOf[k], span: span && span.map((x) => +x.toFixed(3)),
      shared: sylOf[k].some((s) => sylOf.some((o, j) => j !== k && o.includes(s))),
      minConfidence: sylConf && sylOf[k].length ? +Math.min(...sylOf[k].map((s) => sylConf[s])).toFixed(2) : null,
    };
  });
  for (const p of parts) if (p.span) { p.sound = soundIn(w.audio, p.span); const len = +(p.span[1] - p.span[0]).toFixed(3); if (len < MIN_STRETCH || (p.sound !== null && p.sound < MIN_SOUND)) p.spanDoubt = `${Math.round(len * 1000)} ms long${p.sound === null ? '' : `, ${Math.round(p.sound * 1000)} ms of it sound`}`; }
  const joins = comps.slice(0, -1).map((_, k) => {
    const a = parts[k].letters, b = parts[k + 1].letters, dropped = [...a.filter((l) => l.dropped).map((l) => l.t), ...b.filter((l) => l.dropped).map((l) => l.t)];
    const space = wl.find((l) => l.parts[0] === k + 1 && l.parts.length === 1)?.gap ?? wl.find((l) => l.parts.includes(k + 1))?.gap ?? false;
    const type = !fusedAt.has(k) ? (space ? 'phrase' : 'joined') : /^on[ií]-/.test(parts[k].display) ? 'harmony' : a.some((l) => l.how === 'n>l') ? 'contraction' : a.at(-1)?.how === 'vowel' || b[0]?.how === 'vowel' ? 'assimilation' : 'elision';
    return { type, space };
  });

  // can the game play it, and if not, exactly why
  const why = [];
  const wf = takeFault(w); if (wf) why.push('whole: ' + wf);
  if (HELD[w.id]) why.push(HELD[w.id]);
  if (comps.length < 2) why.push('one source only (a derivation, not parts joined)');
  for (const p of parts) if (!p.bound && p.fault) why.push(`${p.display}: ${p.fault}`);
  if (confidence === 'uncertain') why.push('letters not explained: ' + [...new Set(doubts)].join('; '));
  for (const p of parts) if (p.spanDoubt) why.push(`stretch not believable: the ${p.display} of this recording would be ${p.spanDoubt}`);
  if (parts.some((p) => !p.span)) why.push('a part has no stretch in the recording');
  else if (comps.length > 1 && parts.every((p) => p.span[0] === parts[0].span[0] && p.span[1] === parts[0].span[1])) why.push('the parts fill the same syllable: nothing to pull apart by ear');
  return {
    id: w.id, display: nfc(w.display), gloss: w.gloss, category: w.category ?? null, audio: w.audio, durationS: w.durationS, play: ownStretch(w), image: w.image ?? null,
    origin, confidence, doubts: [...new Set(doubts)], spanSource, alignStatus: w.alignStatus ?? null,
    letters: wl.map((l) => ({ t: l.t, p: l.parts, ...(l.gap ? { gap: true } : {}), ...(l.how !== 'same' && l.how !== 'added' ? { how: l.how } : {}), ...(l.added ? { added: true } : {}) })),
    syllables: nSyl, parts, joins, playable: !why.length, why,
    missingRecordings: parts.filter((p) => !p.bound && p.fault === 'no recording').map((p) => p.id),
    retakes: parts.filter((p) => !p.bound && p.fault && p.fault !== 'no recording').map((p) => p.id),
  };
}

const words = kit.words.map(derive).filter(Boolean);
const wById = Object.fromEntries(words.map((w) => [w.id, w]));

// ---------------------------------------------------------------- how good is "estimated"? measured on the aligned words
const errs = { even: [], snapped: [] };
if (!NO_AUDIO) for (const w of words) {
  if (w.spanSource !== 'aligned' || w.parts.length < 2) continue; const k = byId[w.id], nat = k.naturalSyllables;
  const bounds = w.parts.map((p) => p.syllables[0]).filter((x) => x > 0), ev = estimate(k.audio, nat.length, [], k.durationS), sn = estimate(k.audio, nat.length, bounds, k.durationS);
  for (const b of new Set(bounds)) { errs.even.push(Math.abs(ev[b] - nat[b].startS)); errs.snapped.push(Math.abs(sn[b] - nat[b].startS)); }
}
const hand = []; // the five hand-timed kin terms against the same estimate
if (!NO_AUDIO) for (const [id, at] of Object.entries(HAND)) { const w = wById[id], k = byId[id]; if (!w) continue; const b = w.parts.map((p) => p.syllables[0]), e = estimate(k.audio, w.syllables, b, k.durationS); at.forEach((t, i) => { if (i) hand.push(Math.abs(e[b[i]] - t)); }); }
const med = (a) => (a.length ? +[...a].sort((x, y) => x - y)[Math.floor(a.length / 2)].toFixed(3) : null), p90 = (a) => (a.length ? +[...a].sort((x, y) => x - y)[Math.floor(a.length * 0.9)].toFixed(3) : null);

// ---------------------------------------------------------------- pieces and their families
const pieces = {};
for (const w of words) for (const p of w.parts) {
  const e = (pieces[p.id] ??= { id: p.id, display: p.display, gloss: p.gloss, bound: p.bound, category: p.category, audio: p.audio, play: p.play, image: p.image, fault: p.fault, hasParts: p.hasParts, words: [], inside: [] });
  if (!e.words.includes(w.id)) e.words.push(w.id);
}
// words that hold a piece through another word (iná is in ilé ìdáná by way of ìdáná and dáná)
for (const e of Object.values(pieces)) {
  const seen = new Set(e.words), queue = [...e.words];
  while (queue.length) { const id = queue.shift(); for (const up of pieces[id]?.words ?? []) if (!seen.has(up)) { seen.add(up); e.inside.push(up); queue.push(up); } }
}
// kit words that are a whole and not a part still need their entry, to be shown in a family
for (const w of words) pieces[w.id] ??= { id: w.id, display: w.display, gloss: w.gloss, bound: false, category: w.category, audio: w.audio, play: w.play, image: w.image, fault: null, hasParts: true, words: [], inside: [] };
// foils for the decode turn: clear pictured words from the kit that are not compounds
const FOIL_KINDS = new Set(['animal', 'food', 'object', 'body', 'people', 'placeNature']);
const foils = kit.words.filter((w) => w.image && !w.imageCheck && w.standalone !== false && FOIL_KINDS.has(w.category) && !wById[w.id] && !takeFault(w)).map((w) => ({ id: w.id, display: nfc(w.display), gloss: w.gloss, image: w.image, audio: w.audio, play: ownStretch(w), category: w.category }));

// ---------------------------------------------------------------- counts
const two = words.filter((w) => w.parts.length >= 2), playable = words.filter((w) => w.playable);
const count = (list, f) => list.reduce((m, x) => { const k = f(x); m[k] = (m[k] ?? 0) + 1; return m; }, {});
const firstWhy = (w) => (w.playable ? 'playable' : w.why[0].replace(/^[^:]+: (no recording|take flagged).*/, 'a part: $1').replace(/^whole: take flagged.*/, 'whole: take flagged').replace(/^letters not explained.*/, 'letters not explained').replace(/^held back.*/, 'held back').replace(/^stretch not believable.*/, 'stretch not believable'));
// what each missing recording would add, alone and in the best order
const blockedOnlyByRecording = words.filter((w) => !w.playable && w.why.every((y) => /: no recording$/.test(y)));
const alone = {}; for (const w of blockedOnlyByRecording) if (w.missingRecordings.length === 1) (alone[w.missingRecordings[0]] ??= []).push(w.id);
const order = []; { const have = new Set(), left = new Set(blockedOnlyByRecording.map((w) => w.id)); let total = playable.length;
  while (left.size) {
    const need = {}; for (const id of left) { const miss = [...new Set(wById[id].missingRecordings)].filter((m) => !have.has(m)); if (miss.length === 1) (need[miss[0]] ??= []).push(id); }
    let best = Object.entries(need).sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))[0];
    if (!best) { // every word left needs two or more: take the commonest missing part
      const c = {}; for (const id of left) for (const m of new Set(wById[id].missingRecordings)) if (!have.has(m)) c[m] = (c[m] ?? 0) + 1; const m = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; if (!m) break; best = [m[0], []];
    }
    have.add(best[0]); for (const id of best[1]) left.delete(id); total += best[1].length;
    order.push({ record: best[0], display: pieces[best[0]]?.display, gloss: pieces[best[0]]?.gloss, completes: best[1].map((id) => wById[id].display), playableAfter: total });
  }
}
const retake = {}; for (const w of words) if (!w.playable && w.why.every((y) => /take flagged/.test(y))) for (const y of w.why) (retake[y.split(':')[0]] ??= []).push(w.display);
const report = {
  builtAt: new Date().toISOString(), kitBuiltAt: kit.builtAt, decompositionsFrom: partsFile ? 'content/parts.json (database, ' + partsFile.builtAt + ')' : 'content.json components',
  kitWords: kit.words.length, decomposed: words.length, withTwoOrMoreParts: two.length,
  letters: count(words, (w) => w.confidence), lettersTwoOrMore: count(two, (w) => w.confidence),
  spanSource: count(two, (w) => w.spanSource), joins: count(two.flatMap((w) => w.joins), (j) => j.type),
  playable: playable.length, playableWithPicture: playable.filter((w) => w.image).length,
  playableBySpan: count(playable, (w) => w.spanSource), playableByLetters: count(playable, (w) => w.confidence),
  playableWithAPicturelessPart: playable.filter((w) => w.parts.some((p) => !p.image)).length,
  firstReason: count(words, firstWhy),
  everyReason: { 'whole: take flagged': words.filter((w) => w.why.some((y) => /^whole: take/.test(y))).length, 'a part has no recording': words.filter((w) => w.missingRecordings.length).length, 'a part\'s take is flagged': words.filter((w) => w.retakes.length).length, 'letters not explained': words.filter((w) => w.confidence === 'uncertain').length, 'one source only': words.filter((w) => w.parts.length < 2).length, 'held back': words.filter((w) => HELD[w.id]).length, 'stretch not believable': words.filter((w) => w.parts.some((p) => p.spanDoubt)).length },
  stretchNotBelievable: words.filter((w) => w.parts.some((p) => p.spanDoubt)).map((w) => `${w.display} (${w.spanSource}): ` + w.parts.filter((p) => p.spanDoubt).map((p) => `${p.display} ${p.spanDoubt}`).join('; ')),
  blockedOnlyByMissingRecordings: blockedOnlyByRecording.length,
  recordingsThatCompleteAWordAlone: Object.fromEntries(Object.entries(alone).sort((a, b) => b[1].length - a[1].length).map(([id, l]) => [pieces[id].display + ' (' + pieces[id].gloss.slice(0, 40) + ')', l.map((x) => wById[x].display)])),
  recordInThisOrder: order,
  blockedOnlyByFlaggedTakes: retake,
  estimateCheck: NO_AUDIO ? null : { note: 'distance in seconds between a guessed part boundary and the kit alignment, on aligned compounds; the alignment is itself approximate', boundaries: errs.even.length, evenMedian: med(errs.even), evenP90: p90(errs.even), snappedMedian: med(errs.snapped), snappedP90: p90(errs.snapped), within80ms: +(errs.snapped.filter((x) => x <= 0.08).length / Math.max(1, errs.snapped.length)).toFixed(2), handTimed: { boundaries: hand.length, median: med(hand), worst: hand.length ? +Math.max(...hand).toFixed(3) : null } },
  lowestAlignedPartConfidence: words.filter((w) => w.spanSource === 'aligned').flatMap((w) => w.parts.filter((p) => p.minConfidence !== null && p.minConfidence < 0.3).map((p) => `${p.display} in ${w.display}: ${p.minConfidence}`)),
  notPlayable: words.filter((w) => !w.playable).map((w) => ({ word: w.display, parts: w.parts.map((p) => p.display).join(' + '), why: w.why })),
  toneDiffersFromThePart: words.flatMap((w) => w.parts.filter((p) => p.letters.some((l) => l.how === 'tone')).map((p) => `${p.display} in ${w.display}`)),
};
const out = { builtAt: report.builtAt, kitBuiltAt: kit.builtAt, decompositionsFrom: report.decompositionsFrom, counts: { decomposed: words.length, playable: playable.length, playableWithPicture: report.playableWithPicture }, words, pieces, foils };
fs.mkdirSync(path.join(ROOT, 'dev/games/blocks'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'dev/games/blocks/blocks.json'), JSON.stringify(out));
fs.writeFileSync(path.join(ROOT, 'tools/blocks/derive_report.json'), JSON.stringify(report, null, 1));
const { notPlayable, ...brief } = report; console.log(JSON.stringify(brief, null, 1));
for (const w of words) console.log(`${w.playable ? 'PLAY' : '    '} ${w.confidence.padEnd(9)} ${String(w.spanSource).padEnd(9)} ${w.display}  =  ${w.parts.map((p) => p.letters.map((l) => (l.dropped ? `(${l.t})` : l.as ? `${l.t}>${l.as}` : l.t)).join('') + (p.span ? `[${p.span.join('-')}]` : '[no span]')).join('  +  ')}  ${w.joins.map((j) => j.type).join(',')}${w.why.length ? '   :: ' + w.why.join(' | ') : ''}`);
