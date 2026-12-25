// Checks the curriculum against the kit as it is now (plan/spec/words-and-curriculum.md, sections 3.3, 3.5 and 7).
//   node tools/curriculum/check.mjs          run build.mjs first: this reads what it wrote
// Fails on a broken rule. What is only thin today (packs that run out, words no pack holds) is reported, not failed.
import fs from 'node:fs';
import { may, roleOf } from '../../dev/games/engine/roles.js';
import { loadFits, loadLadders, why, clash } from '../../dev/games/engine/fits.js';
import { plan, after, finish, unmet, isOpen, layOut } from '../../dev/games/engine/learner.js';
import { reach, wordOrder, TOTAL } from './reach.mjs';
import { COMING } from './source.mjs';
import { PACKS, VISITS, FIRST, UNPLACED } from '../../dev/games/curriculum/packs.js';
const ROOT = new URL('../../', import.meta.url), read = (f) => JSON.parse(fs.readFileSync(new URL(f, ROOT), 'utf8'));
const content = read('dev/games/content/content.json'), file = read('dev/games/curriculum/nodes.json'), lines = new Set(read('plan/recording_script.json').lines.map((l) => l.line)), row = Object.fromEntries(read('dev/games/content/parts.json').words.map((w) => [w.id, w]));
const byId = Object.fromEntries(content.words.map((w) => [w.id, w])), nodes = Object.fromEntries(file.nodes.map((n) => [n.id, n])), all_ = await loadFits(byId, { more: true }), fits = all_.filter((f) => !f.later), ladders = await loadLadders(byId), pathWords = read('dev/games/path/path.json').units.flatMap((u) => u.meetings.flatMap((m) => m.newWords));
let passed = 0, failed = 0; const none = (list, text) => { if (list.length) { failed++; console.log(`FAIL ${text}: ${list.slice(0, 12).join('; ')}${list.length > 12 ? ` and ${list.length - 12} more` : ''}`); } else passed++; };
const special = (id) => id.includes(':'), kit = (id) => !special(id) && !lines.has(id), all = file.nodes, wordlike = all.filter((n) => ['word', 'chunk'].includes(n.type) && kit(n.id));

// ---- ids
if (file.kitBuiltAt !== content.builtAt) none([`${file.kitBuiltAt} against ${content.builtAt}`], 'built from another kit: run build.mjs');
const bad = (id) => (special(id) ? !nodes[id] : lines.has(id) ? false : !byId[id]);
none(all.map((n) => n.id).filter((id, i, l) => l.indexOf(id) !== i), 'two nodes with one id');
none(wordlike.map((n) => n.id).filter((id) => !byId[id]), 'a node that is not in the kit');
none(all.flatMap((n) => [...n.built.needs, ...n.apart, ...(n.helps ?? []), ...(n.unpacks ?? []), ...(n.members ?? []), ...(n.words ?? []), ...(n.fixed ?? []), ...(n.built.any ?? []).flatMap((g) => g.of)].filter(bad).map((id) => `${n.id} > ${id}`)), 'a node names something that is nowhere');
none(PACKS.flatMap((p) => [...p.items.filter((id) => bad(id) || !nodes[id]), ...p.opens.flatMap((g) => g.of).filter(bad)].map((id) => `${p.id} > ${id}`)), 'a pack names something that is not a node');
none([...Object.values(VISITS), ...FIRST].filter((id) => !PACKS.some((p) => p.id === id && !['waiting', 'hidden'].includes(p.state))), 'a page or a new child is sent to a pack that cannot open');
none(all.filter((n) => !n.why.length).map((n) => n.id), 'a node nothing speaks for');
none(all.flatMap((n) => Object.keys(n)).filter((k) => ['display', 'gloss'].includes(k)), 'a spelling or a gloss was copied from the kit');

// ---- words waiting to be recorded (source.mjs, COMING): never offered, and never written before their parts
{ const text = Object.fromEntries(read('plan/recording_script.json').lines.map((l) => [l.line, l.text.replace(/\.$/, '')])), course = read('dev/games/path/curriculum.json').flatMap((u) => u.items), at = (f) => course.findIndex(f);
  none(COMING.filter((c) => !lines.has(c.line) || c.packs.some((p) => !PACKS.some((x) => x.id === p))).map((c) => c.line), 'a word to come has no line in the recording script, or no pack');
  none(COMING.filter((c) => PACKS.some((p) => p.items.includes(c.line))).map((c) => c.line), 'a word nobody has recorded is in a pack');
  none(COMING.flatMap((c) => { const here = at((i) => i.yo === text[c.line]); return here < 0 ? [`${c.line} (not in the course)`] : c.made.filter((id) => { const k = at((i) => i.wordIds.includes(id)); return k < 0 || k > here; }).map((id) => `${c.line} > ${id}`); }), 'a word to come is written before one of its parts'); }

// ---- edges (3.3)
const packsOf = (id) => PACKS.filter((p) => p.items.includes(id));
none(all.filter((n) => packsOf(n.id).some((p) => n.built.needs.filter((x) => !p.items.includes(x)).length > 2)).map((n) => n.id), 'a node needs more than two others outside its pack');
none(PACKS.filter((p) => p.pulls.length > 2).map((p) => `${p.id} (${p.pulls.join(', ')})`), 'a pack needs more than two words of other packs');
const depth = (id, trail = []) => (trail.includes(id) ? Infinity : 1 + Math.max(0, ...(nodes[id]?.built.needs ?? []).map((x) => depth(x, [...trail, id])))), chains = Object.fromEntries(all.map((n) => [n.id, depth(n.id)]));
none(all.filter((n) => chains[n.id] === Infinity).map((n) => n.id), 'a loop'); none(all.filter((n) => chains[n.id] > 4 && chains[n.id] < Infinity).map((n) => `${n.id} (${chains[n.id]})`), 'a chain longer than four');
none(all.flatMap((n) => n.built.needs.filter((x) => !fits.some((f) => f.steered !== false && f.turn !== 'shown' && f.usable(byId[x]))).map((x) => `${n.id} > ${x}`)), 'a node waits for a word no game can ever ask for');
none(all.flatMap((n) => n.apart.filter((x) => !nodes[x]?.apart.includes(n.id)).map((x) => `${n.id} | ${x}`)), 'apart one way only');

// ---- packs (3.5)
none(PACKS.filter((p) => p.items.length < 5 || p.items.length > 10).map((p) => `${p.id} (${p.items.length})`), 'a pack without 5 to 10 items');
none(PACKS.flatMap((p) => p.items.filter((id) => nodes[id]?.apart.some((x) => p.items.includes(x))).map((id) => `${p.id}: ${id}`)), 'twins in one pack');
none(PACKS.flatMap((p) => p.live.filter((id) => kit(id) && !may(byId[id], 'newItem').ok).map((id) => `${p.id}: ${id} (${may(byId[id], 'newItem').why})`)), 'a pack offers a word that may never be a new word');
none(wordlike.filter((n) => n.built.ready && !may(byId[n.id], 'newItem').ok).map((n) => n.id), 'a node called ready that may never be a new word');
none(PACKS.flatMap((p) => p.live.filter((id) => !kit(id) ? !nodes[id].built.ready : !fits.some((f) => f.steered !== false && f.usable(byId[id]))).map((id) => `${p.id}: ${id}`)), 'a pack offers what no game can carry');
none(PACKS.filter((p) => p.kind === 'now' && p.live.length < 3).map((p) => p.id), 'a pack for today with fewer than three things to teach');
const firstGames = (p) => [...new Set(fits.filter((f) => ['teach', 'practice'].includes(f.job) && p.live.filter((id) => kit(id) && f.usable(byId[id])).length >= 2).map((f) => f.game))];
none(PACKS.filter((p) => p.kind === 'now' && firstGames(p).length < 2).map((p) => p.id), 'a pack for today with fewer than two first games');
// The limit is there so that Yorùbá does not sound like accented English, so only words from English count.
const loans = PACKS.map((p) => [p.id, p.items.filter((id) => row[id]?.loan?.from === 'en').length]); none(loans.filter(([, n]) => n > 2).map(([id, n]) => `${id} (${n})`), 'more than two English loans in a pack');
if (!Object.values(row).some((w) => w.loan)) console.log('note the export names no loan yet, so the limit of two in a pack is not really tested');

// ---- ladders and why() (4 and 6.4)
none(Object.entries(ladders).flatMap(([g, l]) => l.flatMap((r) => [...r.words.filter((id) => !byId[id] && !r.waits), ...(r.teaches ?? []).filter((id) => !nodes[id]), ...(r.waits?.lines ?? []).filter((x) => !lines.has(x))].map((id) => `${g} ${r.rung}: ${id}`))), 'a ladder names something that is nowhere');
none(Object.entries(ladders).flatMap(([g, l]) => l.filter((r) => !r.waits && r.words.length && !r.usable.length).map((r) => `${g} ${r.rung}`)), 'a rung for today with no word its game can use');
none(fits.flatMap((f) => all.filter((n) => kit(n.id)).filter((n) => why(f.mode ? `${f.game}:${f.mode}` : f.game, n.id, { byId, fits, nodes }).ok !== f.usable(byId[n.id])).map((n) => `${f.game} ${n.id}`)), 'why() and the planner disagree');
for (const [g, l] of Object.entries(ladders)) for (const r of l) { const lost = r.lacks.filter(() => !r.waits); if (lost.length) console.log(`note ${g}, rung ${r.rung}: ${lost.map((x) => `${x.id} (${x.why})`).join('; ')}`); }

{ const plays = new Set(read('dev/games/blocks/blocks.json').words.filter((w) => w.playable).map((w) => w.id)), l = ladders.blocks.flatMap((r) => r.words.filter((id) => !plays.has(id))); if (l.length) console.log(`note on the ladder of Word Bricks and not in the list it plays now: ${l.join(' ')}`); }

// ---- enough to choose from (3.5): 8 open packs, each with 3 or more new things, over 4 strands
const count = (memory) => { const l = PACKS.filter((p) => isOpen(p, memory)), fresh = (p) => p.live.filter((id) => !memory[id]).length, wide = l.filter((p) => fresh(p) >= 3); return { packs: wide.length, strands: new Set(wide.map((p) => p.strand)).size, some: l.filter((p) => fresh(p) > 0).length, list: wide }; };
const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, DAY = 864e5;
/** A child who always answers right and plays the first two doors in turn, until they have met n words. */
function grow(n, seed) { const memory = {}, recent = [], r = rng(seed); let t = 0, idle = 0; const met = () => Object.keys(memory).filter((id) => byId[id]).length;
  for (let k = 0; met() < n && idle < 60; k++, t += k % 5 ? 4 * 6e4 : DAY / 2) { const was = met(), o = plan({ memory, nodes, packs: PACKS, byId, fits: all_, first: FIRST, recent, now: t, clash, rand: r }), s = o[k % 2] ?? o[0]; if (!s) break; recent.push({ ...s, at: t }); for (const id of [...s.focus, ...s.review]) if (!(id in memory) && met() >= n) break; else memory[id] = after(memory[id], all_.find((f) => f.game === s.game && f.mode === s.mode).turn === 'shown' ? { kind: 'shown' } : { kind: 'chosen', choices: 3, right: true, game: s.game }, t, s.job); Object.assign(memory, finish(memory, s, t)); idle = met() > was ? 0 : idle + 1; }
  return { memory, met: met() }; }
const byPath = (n) => Object.fromEntries(pathWords.slice(0, n).map((id) => [id, after(null, true, 0)]));
console.log('\nWords known | by the planner: packs with 3+ new, strands, passes | by the first words of the path: the same | packs with anything new');
const thin = [], verdict = {}; for (const n of [0, 10, 30, 60, 100]) { const l = [1, 2, 3, 4, 5].map((s) => grow(n, s)), a = l.map((x) => count(x.memory)), b = count(byPath(n)), low = (k) => Math.min(...a.map((x) => x[k])), ok = low('packs') >= 8 && low('strands') >= 4, okB = b.packs >= 8 && b.strands >= 4; verdict[n] = okB; if (n >= 30 && !ok) thin.push(n); const got = Math.min(...l.map((x) => x.met));
  console.log(`${String(n).padStart(3)}${got < n ? ` (stopped at ${got}: nothing left to offer)` : ''} | ${low('packs')} packs, ${low('strands')} strands, ${ok ? 'passes' : 'FAILS'} | ${b.packs} packs, ${b.strands} strands, ${okB ? 'passes' : 'FAILS'} | ${low('some')} and ${b.some}`); }
console.log('(the lowest of five children; the specification expects 0 and 10 to fail, and 30, 60 and 100 to pass)');
none([30, 60, 100].filter((n) => !verdict[n]).map((n) => `${n} words`), 'too little to choose from (the specification\'s own test: a child who met the first words of the path)');
if (thin.length) console.log(`RUNS OUT, not counted as a failure: a child who came through the planner itself has too few packs or strands at ${thin.join(', ')} words. The strands other than words hold few packs, and this child has used them.`);

// ---- what the order opens: our own recorded sentences (reach.mjs)
// FLOOR: under this the order has lost what it was arranged for on 23 December 2026. BEFORE is the packs of 22 December, on the same kit.
const FLOOR = { 30: 15, 60: 24, 100: 28 }, BEFORE = { 30: [11, 4], 60: [15, 5], 100: [20, 8] }, words_ = wordOrder(PACKS, FIRST), can = Object.fromEntries([30, 60, 100].map((n) => [n, reach(words_.slice(0, n))]));
console.log(`\nOf ${TOTAL} recorded sentences, followed (with two known words or more; can be asked about; shown on the page today)`);
const cell = (r) => `${r.follow} (${r.firm}; ${r.ask}; ${r.page})`, mean = (l, f) => l.reduce((a, x) => a + f(x), 0) / l.length;
for (const n of [30, 60, 100]) { const l = [1, 2, 3, 4, 5].map((s) => grow(n, s).memory), through = l.map((m) => reach(Object.keys(m).filter((id) => byId[id]))); console.log(`${String(n).padStart(3)} words in the packs' order: ${cell(can[n])}, before ${BEFORE[n][0]} with ${BEFORE[n][1]} to ask | met through the planner, mean of five: ${mean(through, (x) => x.follow).toFixed(1)}, ${mean(through, (x) => x.ask).toFixed(1)} to ask`); }
none([30, 60, 100].filter((n) => can[n].follow < FLOOR[n]).map((n) => `${can[n].follow} at ${n} words, floor ${FLOOR[n]}`), 'the order opens too few of our recorded sentences');
{ const m = words_.slice(0, 60), was = can[60], stuck = all.filter((n) => kit(n.id) && ['word', 'chunk'].includes(n.type) && !words_.includes(n.id)).map((n) => { const x = reach([...m, n.id]); return { id: n.id, lacks: n.built.lacks.filter((y) => ['take', 'game', 'recording'].includes(y)), up: x.follow - was.follow, ask: x.ask - was.ask }; }).filter((x) => x.up + x.ask > 0).sort((a, b) => b.up + b.ask - a.up - a.ask);
  const takes = stuck.filter((x) => x.lacks.includes('take')).map((x) => x.id), more = reach([...m, ...takes]); console.log(`out of reach of every pack, and what each would add at 60 words (followed, to ask): ${stuck.map((x) => `${x.id} +${x.up} +${x.ask} (lacks ${x.lacks[0] ?? 'a pack'})`).join('; ')}`); console.log(`one clean take of each of ${takes.length} words (${takes.join(' ')}) would make it ${more.follow} followed and ${more.ask} to ask`); }

// ---- where it runs out
none(Object.keys(UNPLACED).filter((id) => PACKS.some((p) => p.items.includes(id))), 'a word said to be in no pack is in one');
const today = PACKS.filter((p) => !['waiting', 'hidden'].includes(p.state)), held = new Set(today.flatMap((p) => p.live)), ready = wordlike.filter((n) => n.built.ready), loose = ready.filter((n) => !held.has(n.id) && !UNPLACED[n.id] && !n.why.some((w) => w.startsWith('the ladder'))), by = (f) => all.filter(f).length;
console.log(`\nnodes ${all.length}: ${['word', 'chunk', 'frame', 'sound', 'set', 'text', 'family'].map((t) => `${t} ${by((n) => n.type === t)} (${by((n) => n.type === t && n.built.ready)} ready)`).join(', ')}`);
console.log(`packs: ${PACKS.map((p) => `${p.id} ${p.state === 'waiting' ? 'waits' : `${p.live.length}/${p.items.length}${p.state === 'ready' ? '' : ` ${p.state}`}`}`).join(', ')}`);
console.log(`all packs open today hold ${[...held].filter(kit).length} different words and chunks, and ${[...held].filter(special).length} frames, tunes and families; by strand: ${Object.entries(today.reduce((n, p) => ((n[p.strand] = (n[p.strand] ?? 0) + 1), n), {})).map(([k, v]) => `${k} ${v}`).join(', ')}`);
console.log(`left out of packs that open today: ${today.flatMap((p) => Object.entries(p.left).map(([id, x]) => `${p.id}: ${id} (${x})`)).join('; ')}`);
console.log(`ready, let in by the votes, and in no pack (${loose.length}): ${loose.map((n) => n.id).join(' ')}`);
for (const [id, x] of Object.entries(UNPLACED)) console.log(`in no pack on purpose: ${id}: ${x}`);
const stuck = wordlike.filter((n) => !n.built.ready).reduce((m, n) => { for (const x of n.built.lacks) if (['take', 'game', 'label', 'recording'].includes(x)) (m[x] ??= []).push(n.id); return m; }, {}); for (const [k, l] of Object.entries(stuck)) console.log(`not ready, lacks ${k} (${l.length}): ${l.join(' ')}`);
// Orphans: words of the curriculum that no game can teach today, by what is in the way. `ready` asks for a teach or practice game; a word taught
// only inside a pattern's own pack (an action Word Magic or Sticker Studio acts out) is not an orphan, so it is counted apart.
{ const held_ = new Set(PACKS.filter((p) => p.state !== 'hidden').flatMap((p) => p.live)), lack = wordlike.filter((n) => n.built.lacks.includes('game')), inside = lack.filter((n) => held_.has(n.id)), orphan = lack.filter((n) => !held_.has(n.id)), why_ = (n) => { const w = byId[n.id], b = n.built.lacks; return b.includes('take') ? 'the recording did not pass its checks' : b.includes('label') ? 'dated' : !w.image ? 'no picture, and no game acts it out' : 'its picture does not show it, or it needs a drawn scene'; };
  console.log(`\nno teach or practice game: ${lack.length}, of which ${inside.length} are taught by the game of a pack they are in (${inside.map((n) => n.id).join(' ')})`); const by = {}; for (const n of orphan) (by[why_(n)] ??= []).push(`${n.id}${PACKS.some((p) => p.kind !== 'session1' && p.items.includes(n.id)) ? '*' : ''}`);
  console.log(`orphans (${orphan.length}; * named in a pack):`); for (const [k, l] of Object.entries(by)) console.log(`  ${k} (${l.length}): ${l.join(' ')}`); }
console.log(`\n${passed} checks passed, ${failed} failed`); process.exit(failed ? 1 : 0);
