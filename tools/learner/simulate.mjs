// Invented children play 30 days, five activities a day, by the fixed path and by the learner model; a week later, what is left?
//   node tools/learner/simulate.mjs
// Then two children who know nothing: one who is only ever shown words, one who guesses between two pictures. Fails if either
// comes out knowing words (plan/spec/words-and-curriculum.md, section 7, test 6).
// The invented memory is NOT the model's own: its half-lives grow at other rates, vary by child and by word, and some days are
// skipped. It can show that the planner starves nothing, floods nobody and adapts. It cannot show that real children learn more.
import fs from 'node:fs';
import { plan, after, recall, shaky, state, finish, unmet, pinReport } from '../../dev/games/engine/learner.js';
import { loadFits, loadLadders, clash } from '../../dev/games/engine/fits.js';
import { reachOf } from '../curriculum/reach.mjs';
import { knowsPattern } from '../../dev/games/engine/coverage.js';
const read = (f) => JSON.parse(fs.readFileSync(new URL('../../dev/games/' + f, import.meta.url))), content = read('content/content.json'), path = read('path/path.json');
const byId = Object.fromEntries(content.words.map((w) => [w.id, w])), order = path.units.flatMap((u) => u.meetings.flatMap((m) => m.newWords)), stones = path.units.flatMap((u) => u.meetings.flatMap((m) => m.stones)), fits = await loadFits(byId);
const pos = Object.fromEntries(read('content/parts.json').words.map((w) => [w.id, w.pos])); // part of speech
const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const DAY = 864e5, KIDS = { quick: [1.5, 2.3, 0.05], middling: [0.8, 1.75, 0.1], slow: [0.4, 1.45, 0.18] };
function child([first, grow, slip], r) { const m = {}, hard = {}; return {
  p: (id, t) => (m[id] ? 2 ** (-(t - m[id].t) / DAY / m[id].h) : 0),
  play(id, t, teach) { hard[id] ??= 0.6 + 0.9 * r(); const seen = !!m[id], p = this.p(id, t), right = r() < (seen ? Math.max(p, 0.5) : teach ? 0.8 : 0.5) * (1 - slip); const h = seen ? m[id].h * (right ? 1 + (grow - 1) * (0.4 + 0.9 * (1 - p)) * 1.6 : 0.8) : first * hard[id]; m[id] = { h: Math.max(0.05, h), t }; return right; }, met: () => Object.keys(m) }; }
// What a game reports: nothing asked, or a choice of 2, 3 or 4 by level (most games do not report their real count yet).
const shows = new Set(fits.filter((f) => f.turn === 'shown').map((f) => f.game)), turnOf = (s, right) => (shows.has(s.game) ? { kind: 'shown' } : { kind: 'chosen', choices: (s.level ?? 1) + 1, right });
/** Sentences the model says the child can follow on the last day; those they could still follow a week later, going by the invented memory itself. */
const ends = (mem, c, t, end) => { const words = Object.fromEntries(Object.entries(mem).filter(([id]) => byId[id])); return { follow: reachOf(words, t).follow, still: reachOf(Object.fromEntries(Object.entries(words).filter(([id]) => c.p(id, end) >= 0.5)), t).follow }; };
function run(kid, how, seed, days = 30) {
  const r = rng(seed), c = child(KIDS[kid], r), mem = {}, recent = []; let t = 0, k = 0, asks = 0, right = 0, worst = 0; const games = new Set();
  for (let d = 0; d < days; d++) { t = d * DAY; if (r() < 0.25) continue; // some days nobody plays
    for (let a = 0; a < 5; a++, t += 4 * 6e4) {
      let s; if (how === 'path') { s = stones[k++]; if (!s) break; } else { const o = plan({ memory: mem, order, byId, fits, recent, now: t, clash, rand: r }); s = o[r() < 0.7 ? 0 : Math.floor(r() * o.length)]; if (!s) throw new Error('nothing to do'); recent.push(s); }
      games.add(s.game); for (const id of [...s.focus, ...s.review]) { const ok = c.play(id, t, s.job === 'teach' || s.level === 1); asks++; if (ok) right++; mem[id] = after(mem[id], turnOf(s, ok), t, s.job); if (!ok) { const again = c.play(id, t + 3e4, true); mem[id] = after(mem[id], turnOf(s, again), t + 3e4, s.job); } }
      worst = Math.max(worst, Object.keys(mem).filter((id) => shaky(mem[id], t)).length); } }
  const end = (days + 7) * DAY, met = c.met(); return { ...ends(mem, c, t, end), notNouns: met.filter((id) => !['noun', 'name'].includes(pos[id])).length, met: met.length, kept: met.reduce((n, id) => n + c.p(id, end), 0), right: right / asks, worst, known: Object.values(mem).filter((e) => state(e, t) === 'known').length, games: games.size, order: met.every((id) => (byId[id].components ?? []).every((x) => !order.includes(x) || met.includes(x))) };
}
const avg = (l, k) => l.reduce((a, x) => a + x[k], 0) / l.length;
for (const kid of Object.keys(KIDS)) for (const how of ['path', 'learner']) { const l = Array.from({ length: 40 }, (_, i) => run(kid, how, i + 1)); console.log(kid.padEnd(9), how.padEnd(8), 'met', avg(l, 'met').toFixed(0).padStart(4), ' remembered a week later', avg(l, 'kept').toFixed(1).padStart(6), ' share', (avg(l, 'kept') / avg(l, 'met')).toFixed(2), ' right first time', avg(l, 'right').toFixed(2), ' most shaky at once', avg(l, 'worst').toFixed(0), ' called known', avg(l, 'known').toFixed(1), ' games', avg(l, 'games').toFixed(0), ' parts first', l.every((x) => x.order)); }
// ---- children who know nothing
const FORTNIGHT = 14, WORDS = 60, KIDS_N = 200, NOON = 12 * 36e5; let failed = 0;
const say = (ok, text) => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${text}`); };
{ const seen = {}; for (let d = 0; d < FORTNIGHT; d++) for (let i = 0; i < WORDS; i++) for (let k = 0; k < 4; k++) seen[i] = after(seen[i], { kind: 'shown' }, d * DAY + NOON + k * 6e4);
  const known = Object.values(seen).filter((x) => state(x, FORTNIGHT * DAY) !== 'met').length; say(known === 0, `only ever shown, ${FORTNIGHT} days, ${WORDS} words: ${known} past "met"`); }
for (const [name, perDay, gap] of [['once a day', 1, 0], ['3 times a day, minutes apart', 3, 2 * 6e4], ['4 times a day, hours apart', 4, 2 * 36e5]]) {
  const r = rng(11); let known = 0; for (let i = 0; i < WORDS * KIDS_N; i++) { let e = null; for (let d = 0; d < FORTNIGHT; d++) for (let k = 0; k < perDay; k++) e = after(e, { kind: 'chosen', choices: 2, right: r() < 0.5 }, d * DAY + NOON + k * gap); if (state(e, (FORTNIGHT - 1) * DAY + NOON + 5 * 36e5) === 'known') known++; }
  const share = known / WORDS / KIDS_N; say(share < 0.05, `guessing between two pictures, ${name}: ${(100 * share).toFixed(2)}% called known after ${FORTNIGHT} days (limit 5%)`); }

// ---- the planner on packs (dev/games/curriculum, plan/spec/words-and-curriculum.md 3.5 to 3.8 and 6.5), against the planner above
const { PACKS, FIRST, VISITS } = await import('../../dev/games/curriculum/packs.js'), nodes = Object.fromEntries(read('curriculum/nodes.json').nodes.map((n) => [n.id, n]));
const more = await loadFits(byId, { more: true }), ladders = await loadLadders(byId), packOf = Object.fromEntries(PACKS.map((p) => [p.id, p]));
const name = (x) => `${x.game}:${x.mode ?? ''}`, quiet = new Set(more.filter((f) => f.turn === 'shown').map(name)), tells = Object.fromEntries(more.map((f) => [name(f), f.reports ?? []])), faults = {}; // what must never happen, and how often it did
const fault = (what, o) => { (faults[what] ??= []).push(`${o.door} ${o.game} [${o.focus}] ${o.nodes ?? ''}`); };
function inspect(offers, memory, band) {
  if (new Set(offers.map((o) => o.game)).size !== offers.length) fault('two doors to one game', offers[0]);
  for (const o of offers) { if (!o.focus.length) fault('an empty door', o); const now = [...o.focus, ...(o.nodes ?? [])].filter((id) => !memory[id]);
    for (const id of now) { if (!nodes[id]) fault('something new that is not in the curriculum', o); else { if (unmet(nodes[id], memory).length) fault('a node offered before what it needs', o); if (nodes[id].apart.some((x) => now.includes(x))) fault('twins new together', o); } }
    if (o.kind !== 'new' && !(o.nodes ?? []).length && now.length) fault('a new word outside a "new" offer', o); if (band === 'A' && (o.level > 2 || o.fresh?.length > 2)) fault('more than band A allows', o); } }
/** One child on packs. pick(offers, r): which door. opts: only, pinned, visit, band. perDay activities, days days. */
function runPacks(kid, seed, { days = 14, perDay = 5, skip = 0.25, pick = (o, r) => o[r() < 0.7 ? 0 : Math.floor(r() * o.length)], until = Infinity, ...opts } = {}) {
  const r = rng(seed), c = child(KIDS[kid], r), mem = {}, recent = [], log = []; let t = 0, stuck = 0;
  for (let d = 0; d < days; d++) { t = d * DAY; if (d && r() < skip) continue;
    for (let a = 0; a < perDay; a++, t += 4 * 6e4) {
      if (Object.keys(mem).filter((id) => byId[id]).length >= until) break;
      const offers = plan({ memory: mem, nodes, packs: PACKS, first: FIRST, byId, fits: more, recent, now: t, clash, rand: r, ladders, ...opts }); inspect(offers, mem, opts.band); if (!offers.length) { stuck++; continue; }
      const s = pick(offers, r); recent.push({ ...s, at: t }); log.push({ ...s, day: d, offers });
      for (const id of [...s.focus, ...s.review]) { const turn = (ok) => (quiet.has(name(s)) ? { kind: 'shown' } : { kind: 'chosen', choices: s.game === 'sentences' ? 4 : s.level + 1, right: ok, game: s.game }), ok = c.play(id, t, s.job === 'teach' || s.level === 1); mem[id] = after(mem[id], turn(ok), t, s.job); if (!ok) mem[id] = after(mem[id], turn(c.play(id, t + 3e4, true)), t + 3e4, s.job); }
      // a pattern: the games that record how it went give an answer about it, out of two
      for (const id of s.nodes) if (tells[name(s)].includes(id)) mem[id] = after(mem[id], { kind: 'chosen', choices: 2, right: c.play(id, t, s.kind === 'new'), game: s.game }, t, s.job);
      Object.assign(mem, finish(mem, s, t)); } }
  const met = c.met().filter((id) => byId[id]), end = (days + 7) * DAY, frames = Object.keys(mem).filter((id) => id.startsWith('frame:')); return { ...ends(mem, c, t, end), frames: frames.length, firmFrames: frames.filter((id) => knowsPattern(mem, id, t)).length, talked: log.filter((x) => x.game === 'sentences').length, met: met.length, kept: met.reduce((n, id) => n + c.p(id, end), 0), known: met.filter((id) => state(mem[id], t) === 'known').length, notNouns: met.filter((id) => !['noun', 'name'].includes(pos[id])).length, strands: new Set(log.map((x) => x.strand).filter(Boolean)).size, nodes: Object.keys(mem).filter((id) => !byId[id]).length, stuck, log, mem, t };
}
const mean = (l, f) => l.reduce((a, x) => a + f(x), 0) / l.length, forty = (f) => Array.from({ length: 40 }, (_, i) => f(i + 1));
console.log('\n14 days, 40 children each: the planner in use (words) and the new one (packs). Remembered: a week after day 14.');
for (const days of [14, 30]) { if (days === 30) console.log('30 days:'); for (const kid of Object.keys(KIDS)) { const old = forty((i) => run(kid, 'learner', i, days)), neu = forty((i) => runPacks(kid, i, { days }));
  for (const [name, l] of [['words', old], ['packs', neu]]) console.log(kid.padEnd(9), name.padEnd(6), 'met', mean(l, (x) => x.met).toFixed(1).padStart(5), ' remembered', mean(l, (x) => x.kept).toFixed(1).padStart(5), ' share', (mean(l, (x) => x.kept) / mean(l, (x) => x.met)).toFixed(2), ' called known', mean(l, (x) => x.known).toFixed(1).padStart(4), ' not nouns', (100 * mean(l, (x) => x.notNouns) / mean(l, (x) => x.met)).toFixed(0) + '%', ` sentences followed ${mean(l, (x) => x.follow).toFixed(1)}, a week later ${mean(l, (x) => x.still).toFixed(1)}`, name === 'packs' ? ` strands ${mean(l, (x) => x.strands).toFixed(1)}  frames, tunes and families met ${mean(l, (x) => x.nodes).toFixed(1)}, patterns ${mean(l, (x) => x.frames).toFixed(1)} (right on two days ${mean(l, (x) => x.firmFrames).toFixed(1)})  sentence rounds ${mean(l, (x) => x.talked).toFixed(1)}` : ''); } }

console.log('\nOne game only, 14 days (words met; highest rung reached)');
for (const game of ['magic', 'gangan', 'hungry', 'helper', 'family', 'yard', 'fish', 'rally', 'say']) {
  const l = forty((i) => runPacks('middling', i, { only: game })), a = mean(l, (x) => x.met), rung = Math.max(0, ...l.flatMap((x) => x.log.map((y) => y.rung ?? 0))), early = mean(l, (x) => new Set(x.log.filter((y) => y.day < 4).flatMap((y) => y.focus)).size), hold = more.filter((f) => f.game === game), all = new Set(PACKS.filter((p) => p.state !== 'waiting').flatMap((p) => p.live).concat((ladders[game] ?? []).filter((q) => q.ready).flatMap((q) => q.usable)).filter((id) => byId[id] && nodes[id] && hold.some((f) => f.usable(byId[id])))).size;
  say(l.every((x) => !x.stuck && x.log.every((y) => y.game === game)) && (a > early || early >= 0.9 * all), `${game}: ${early.toFixed(1)} words by day 4, ${a.toFixed(1)} by day 14 of ${all} it can teach${rung ? `, rung ${rung} of ${ladders[game].filter((q) => q.ready).length} that can be played today` : ''}`); }

console.log('\nNo history at all');
for (const p of PACKS) { const rep = pinReport(p, nodes, {}); if (['waiting', 'hidden'].includes(p.state)) { if (rep.ok) say(false, `${p.id} is ${p.state} and still says it can start`); continue; }
  const l = Array.from({ length: 10 }, (_, i) => runPacks('middling', i + 1, { days: 1, perDay: 4, pinned: p.id, pick: (o) => o.find((x) => x.pack === p.id) ?? o[0] })), wanted = new Set([...p.live, ...rep.pulls]), own = mean(l, (x) => new Set(x.log.flatMap((y) => [...y.focus, ...y.nodes])).size);
  say(l.every((x) => x.stuck === 0 && x.log.length === 4 && x.log[0].pack === p.id && x.log[0].focus.every((id) => wanted.has(id))), `pinned ${p.id}: 4 activities, ${own.toFixed(1)} things met${rep.pulls.length ? `; pulls in ${rep.pulls.join(', ')}` : ''}`); }
for (const [page, id] of Object.entries(VISITS)) { const p = packOf[id], word = p.live.find((x) => more.some((f) => f.turn !== 'shown' && f.usable(byId[x]))), l = Array.from({ length: 10 }, (_, i) => runPacks('middling', i + 1, { days: 1, perDay: 2, visit: { pack: id, word } }));
  say(l.every((x) => { const [a, b] = x.log; return a.focus[0] === word && a.level === 1 && !quiet.has(name(a)) && a.offers.length === 1 && b.offers.length === 3; }), `from the ${page} page: ${word} first, asked with two choices, then three doors (${id})`); }

console.log('\nNever all nouns');
{ const shut = forty((i) => runPacks('middling', i, { pick: (o) => o[0] })), other = forty((i) => runPacks('middling', i, { pick: (o) => o.find((x) => x.door === 'other') ?? o[0] })), doors = [...shut, ...other].flatMap((x) => x.log).filter((x) => x.offers.length > 1);
  const same = doors.filter((x) => { const k = x.offers.find((o) => o.door === 'keep'), q = x.offers.find((o) => o.door === 'other'); return k && q && k.strand === q.strand; }).length; say(same / doors.length < 0.05, `"something else" is of another strand than "keep going" ${(100 - 100 * same / doors.length).toFixed(1)}% of the time (otherwise no other strand had anything to do)`);
  const runs = other.map((x) => { const s = x.log.filter((y) => y.door === 'other').map((y) => y.strand); let few = 9; for (let i = 5; i + 6 <= s.length; i++) few = Math.min(few, new Set(s.slice(i, i + 6)).size); return few; }); say(runs.every((n) => n >= 3), `any six "something else" in a row, once begun: at least ${Math.min(...runs)} strands`);
  say(shut.every((x) => x.notNouns / x.met > 0.2), `a child who only ever presses "keep going": ${(100 * mean(shut, (x) => x.notNouns / x.met)).toFixed(0)}% of words met are not nouns (lowest ${(100 * Math.min(...shut.map((x) => x.notNouns / x.met))).toFixed(0)}%)`); }
for (const band of ['A', 'B', 'C', 'D']) { const l = forty((i) => runPacks('middling', i, { band })); console.log(`band ${band} (only when a parent chooses it): met ${mean(l, (x) => x.met).toFixed(1)}, remembered ${mean(l, (x) => x.kept).toFixed(1)}`); }
console.log('');
for (const what of ['a node offered before what it needs', 'twins new together', 'two doors to one game', 'an empty door', 'something new that is not in the curriculum', 'a new word outside a "new" offer', 'more than band A allows']) say(!faults[what], `never: ${what}${faults[what] ? ` (${faults[what].length} times, for example ${faults[what][0]})` : ''}`);
process.exit(failed ? 1 : 0);
