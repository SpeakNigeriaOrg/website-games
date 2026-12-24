// Builds the curriculum: dev/games/curriculum/nodes.json and packs.js (plan/spec/words-and-curriculum.md, section 3).
//   node tools/curriculum/build.mjs            after any change to the kit, a game's fit.js, source.mjs or evidence.json
// What people write is in source.mjs; the votes of the two curricula outside this repository are in evidence.json; everything
// else is worked out here from the kit, its parts, the breakdown verdicts, the games' own rules and the recording script.
// The output refers to kit items by id only, and has no date of its own: the same inputs give the same files.
import fs from 'node:fs';
import { may, roleOf, labelsOf } from '../../dev/games/engine/roles.js';
import { loadFits, loadLadders, SAME_MEANING, SAME } from '../../dev/games/engine/fits.js';
import { ALIKE_WHO } from '../../dev/games/studio/fit.js';
import * as src from './source.mjs';
const ROOT = new URL('../../', import.meta.url), read = (f) => JSON.parse(fs.readFileSync(new URL(f, ROOT), 'utf8'));
const content = read('dev/games/content/content.json'), parts = read('dev/games/content/parts.json'), examples = read('dev/games/content/examples.json').examples, melodies = read('dev/games/content/melodies.json').words;
const evidence = read('tools/curriculum/evidence.json'), verdicts = read('tools/kit/breakdowns.json'), pathWords = read('dev/games/path/path.json').units.flatMap((u) => u.meetings.flatMap((m) => m.newWords)), script = read('plan/recording_script.json').lines;
const byId = Object.fromEntries(content.words.map((w) => [w.id, w])), row = Object.fromEntries(parts.words.map((w) => [w.id, w])), line = Object.fromEntries(script.map((l) => [l.line, l]));
// Our recorded sentences, as short as the planner needs them (sentences/fit.js reads this, so it is written before the games are asked).
// The same ones the page uses (engine/sentences.js): released, no open question. ask: the listening turn may use it (sentences/round.js).
const linked = read('dev/games/content/sentence-links.json').sentences, timed = read('dev/games/content/timings.json').sentences;
const heardIn = examples.filter((e) => e.audio && e.releaseOk && linked[e.id] && !linked[e.id].hold).map((e) => ({ links: { tokens: linked[e.id].tokens.map(({ kind, id }) => ({ kind, ...(id && kind === 'content' ? { id } : {}) })), ...(linked[e.id].phrases?.length ? { phrases: linked[e.id].phrases.map(({ id, from, to }) => ({ id, from, to })) } : {}) }, ask: e.kind === 'sentence' && !e.checks.length && !!timed[e.id]?.[0] }));
fs.mkdirSync(new URL('dev/games/curriculum/', ROOT), { recursive: true });
fs.writeFileSync(new URL('dev/games/curriculum/heard.js', ROOT), `// Built by tools/curriculum/build.mjs from content/sentence-links.json: do not edit. The recorded sentences the page may use, as links only
// (engine/coverage.js), with no spelling. Each line: its words (. a small grammar word, - a name, ? a word nobody has linked); phrases as id:from-to; ! may be asked about.
const LINES = [\n${heardIn.map(({ links: l, ask }) => `  ${JSON.stringify([l.tokens.map((t) => t.id ?? { small: '.', name: '-' }[t.kind] ?? '?').join(' '), (l.phrases ?? []).map((p) => `${p.id}:${p.from}-${p.to}`).join(' '), ask ? '!' : ''].join('|'))}`).join(',\n')},\n];
const KIND = { '.': 'small', '-': 'name', '?': 'content' };
export const HEARD = LINES.map((line) => { const [words, phrases, ask] = line.split('|'); return { ask: ask === '!', links: { tokens: words.split(' ').map((x) => (KIND[x] ? { kind: KIND[x] } : { kind: 'content', id: x })), phrases: phrases ? phrases.split(' ').map((p) => { const [, id, from, to] = p.match(/^(.+):(\\d+)-(\\d+)$/); return { id, from: +from, to: +to }; }) : [] } }; });
`);
// f.later: a game for words already known (What People Say). It can teach nothing, so nothing here may count on it.
const fits = (await loadFits(byId, { more: true })).filter((f) => f.steered !== false && !f.later), first = fits.filter((f) => ['teach', 'practice'].includes(f.job)), asking = fits.filter((f) => f.turn !== 'shown'), notes = [];
const isLine = (id) => /^S\d+-\d+$/.test(id), sorted = (s) => [...s].sort();

// ---- the votes (3.4)
const V = new Set(read('dev/games/path/curriculum.json').flatMap((u) => u.items.flatMap((i) => i.wordIds))), P = new Set(pathWords), O = new Set(evidence.O), D = new Set(evidence.D), said = {};
for (const e of examples) if (e.kind === 'sentence') for (const id of new Set(e.wordIds)) said[id] = (said[id] ?? 0) + 1;
const votes = (id) => [O.has(id) && 'O', V.has(id) && 'V', P.has(id) && 'P', D.has(id) && 'D', said[id] >= 3 && 'S'].filter(Boolean);
const inPack = new Set(src.PACKS.flatMap((p) => p.items).filter((id) => byId[id])), admitted = new Map(), heard = {};
for (const w of content.words) {
  const v = votes(w.id), why = v.length >= 2 ? v : src.COMPLETERS.includes(w.id) ? [...v, 'finishes a pack'] : inPack.has(w.id) ? [...v, 'named in a pack'] : null; if (!why) continue;
  if (['word', 'chunk'].includes(roleOf(w))) admitted.set(w.id, why); else heard[w.id] = roleOf(w); // the frame is the new item, never the grammar word
}

// A game's own ladder may teach a word the vote did not let in. It is a node, so its parts are checked, but no pack offers it.
const ladders = await loadLadders(byId); for (const [g, l] of Object.entries(ladders)) for (const r of l) if (r.ready) for (const id of r.usable) if (!admitted.has(id) && ['word', 'chunk'].includes(roleOf(byId[id])) && may(byId[id], 'newItem').ok) admitted.set(id, [...votes(id), `the ladder of ${g}`]);

// ---- words and chunks
// can a child ever meet it? some game must show or ask its meaning, and some game must ask for it
const meetable = (id) => !!byId[id] && asking.some((f) => f.usable(byId[id])) && fits.some((f) => f.job !== 'sound' && f.usable(byId[id])), nodes = {};
function kitNode(id, why) {
  if (nodes[id]) return; const w = byId[id], r = row[id], role = roleOf(w), verdict = r?.breakdown ?? (r?.parts?.length ? 'hold' : 'none'), needs = [], waived = [], later = [];
  for (const p of r?.parts ?? []) {
    if (p.id === id) continue;
    if (!p.counts) waived.push([p.id, p.role !== 'word' ? p.role : verdict !== 'teach' ? verdict : byId[p.id] ? 'no usable recording, or waived by a person' : 'not in the kit']);
    else if (role === 'chunk') later.push(p.id); // a chunk is taught whole, first (2.1); its parts are for the pull-apart turn
    else if (!meetable(p.id)) waived.push([p.id, 'no game shows its meaning and asks for it, so it could never be met']);
    else needs.push(p.id);
  }
  const lacks = []; if (!w.audio) lacks.push('recording'); if (w.inclusion && w.inclusion.path !== 'included') lacks.push('take'); if (labelsOf(w).length) lacks.push('label');
  if (!w.image || w.imageCheck) lacks.push('picture'); if (w.inclusion && w.inclusion.pathTone !== 'included') lacks.push('tone'); if (!first.some((f) => f.usable(w))) lacks.push('game'); if (verdict === 'hold') lacks.push('ruling');
  nodes[id] = { id, type: role, strand: role === 'chunk' ? 'talk' : 'words', bands: 'ABCD', why, unpack: verdict, ...(role === 'chunk' ? src.CHUNKS[id] ?? {} : {}), apart: [], built: { needs, waived, ...(later.length ? { unpackAfter: later } : {}), ready: ready(lacks), lacks } };
  if (role === 'chunk' && !src.CHUNKS[id]) notes.push(`${id}: a chunk with no moment written in source.mjs`);
}
const STOPS = ['recording', 'take', 'label', 'game']; // a missing picture or a doubtful tune is recorded, but another kind of game may still teach the word
function ready(lacks) { return !lacks.some((x) => STOPS.includes(x)); }
for (const [id, why] of admitted) kitNode(id, why);
for (let more = true; more;) { more = false; for (const n of Object.values(nodes)) for (const id of n.built.needs ?? []) if (!nodes[id]) { kitNode(id, [...votes(id), `a part of ${n.id}`]); more = true; } }

// ---- never new together: the same spelling, the same letters in another tune, the same meaning
const twins = (id) => [...(row[id]?.homographs ?? []), ...(row[id]?.toneTwins ?? []), ...SAME_MEANING.filter((g) => g.includes(id)).flat()].filter((x) => x !== id);
for (const n of Object.values(nodes)) n.apart = sorted(new Set(twins(n.id).filter((x) => nodes[x])));
// pictures that look alike: never in one round (the games' own lists). Not an edge of the graph: two such words may share a pack.
const alike = [...SAME.filter((p) => !SAME_MEANING.includes(p)), ...ALIKE_WHO, ...fits.flatMap((f) => f.apart)].flatMap((g) => g.flatMap((a, i) => g.slice(i + 1).map((b) => sorted([a, b]).join('|'))));
const lookAlike = sorted(new Set(alike)).map((x) => x.split('|')).filter(([a, b]) => nodes[a] && nodes[b] && !nodes[a].apart.includes(b));

// ---- session 1: not recorded yet. Named by the script's line and its English meaning
const pendingWhy = Object.fromEntries(Object.entries(evidence.session1).filter(([l, v]) => v.length >= 2 || src.SESSION1_COMPLETERS.includes(l)).map(([l, v]) => [l, src.SESSION1_COMPLETERS.includes(l) ? [...v, 'finishes a pack'] : [...v]]));
const num = (l) => Number(l.slice(3)), waitingGrammar = [];
for (const [l, why] of Object.entries(pendingWhy)) {
  if (src.SESSION1_KIND.grammar.includes(num(l))) { waitingGrammar.push(l); continue; }
  const type = src.SESSION1_KIND.chunk.includes(num(l)) ? 'chunk' : 'word', n = num(l), number = n >= 53 && n <= 78, e = line[l].entryId;
  nodes[l] = { id: l, type, strand: type === 'chunk' ? 'talk' : number ? 'numbers' : 'words', bands: 'ABCD', why, en: line[l].meaning, unpack: 'none', apart: [], ...(src.RESPELLING[l] ? { sameAs: src.RESPELLING[l] } : {}), built: { needs: [], waived: [], ready: false, lacks: ['recording'] } };
  if (e && byId[e]) notes.push(`${l} is in the kit now as ${e}: use the kit id in source.mjs`);
}

// ---- frames, tunes, sets, texts, families
const canTeach = (id) => fits.filter((f) => f.teaches.includes(id)), enough = (f, any, id) => any.every((g) => g.of.filter((x) => f.usable(byId[x]) && (!f.uses?.[id] || f.uses[id].includes(x))).length >= g.min);
const special = (n, any, lacks, extra = {}) => { const games = canTeach(n.id); if (!games.length) lacks.push('game'); else if (!games.some((f) => enough(f, any, n.id))) lacks.push('fillers');
  nodes[n.id] = { ...n, why: ['spec 3.2'], apart: [], built: { needs: [], waived: [], any, ready: !lacks.length, lacks, games: [...new Set(games.map((f) => f.game))], ...extra } }; };
for (const f of src.FRAMES) {
  const { fixed, lines = [], slots, ruling, ...n } = f, any = slots.map((s) => ({ min: s.min, of: s.of.filter((id) => byId[id]) })), lacks = [];
  if (lines.length) lacks.push('recording'); if (ruling) lacks.push('ruling');
  // our own sentences that hold every fixed word and raised no doubt: a text match, so close, not exact
  const held = fixed.length ? examples.filter((e) => e.kind === 'sentence' && !e.checks.length && !e.captureFault && fixed.every((id) => e.tokens.some((t) => t.kitId === id))) : [];
  special({ ...n, type: 'frame', strand: 'sentences', bands: 'ABCD', fixed: [...fixed, ...lines], slots, minFillers: Object.fromEntries(slots.map((s) => [s.name, s.min])), models: held.slice(0, 4).map((e) => e.id), ...(ruling ? { ruling } : {}) }, any, lacks, { held: held.length });
}
const drum = fits.find((f) => f.game === 'gangan'), tuneOf = (w) => w.tone.perSyllable.map((s) => s.written[0].toUpperCase()).join(''), tuneful = content.words.filter((w) => drum.usable(w) && melodies[w.id]?.clear), byTune = (t) => tuneful.filter((w) => t.includes(tuneOf(w))).map((w) => w.id);
for (const s of src.SOUNDS) {
  const words = s.pair ?? byTune(s.tunes), any = s.pair ? [] : s.min ? Object.entries(s.min).map(([t, min]) => ({ min, of: byTune([t]) })) : [{ min: s.any, of: words }], lacks = [];
  if (s.pair?.some((id) => !tuneful.includes(byId[id]))) lacks.push('tone');
  special({ id: s.id, en: s.en, type: 'sound', strand: 'sound', bands: s.pair ? 'BCD' : 'ABCD', tunes: s.tunes ?? s.pair.map((id) => (byId[id]?.tone ? tuneOf(byId[id]) : '?')), words }, any, lacks); if (s.pair) nodes[s.id].built.needs = [...s.pair];
}
for (const s of src.SETS) { const missing = s.members.filter((m) => (isLine(m) ? true : !byId[m]?.audio)), lacks = []; if (missing.length || !s.members.length) lacks.push('recording'); special({ id: s.id, en: s.en, type: 'set', strand: s.id.match(/one-to|six-to|counting/) ? 'numbers' : s.id === 'set:aunts-and-uncles' ? 'building' : 'words', bands: s.bands ?? 'ABCD', ordered: s.ordered, members: s.members, ...(s.waits ? { waits: s.waits } : {}) }, [], lacks); }
for (const t of src.TEXTS) special({ id: t.id, en: t.en, type: 'text', strand: 'talk', bands: 'ABCD', lines: [], usesNodes: [], waits: t.waits }, [], ['recording', 'ruling']);
const inside = (piece) => parts.words.filter((w) => w.parts.some((p) => p.id === piece) && verdicts[w.id]?.verdict === 'teach').map((w) => w.id);
for (const f of src.FAMILIES) {
  const { derive, ...n } = f, members = (derive ? inside(f.piece) : f.members).filter((id) => byId[id]), piece = f.piece && row[f.piece]?.role === 'word' && meetable(f.piece) && nodes[f.piece] ? [f.piece] : [];
  special({ ...n, type: 'family', strand: 'building', bands: 'BCD', members, reachable: members.length >= 4 }, [], []); nodes[f.id].built.needs = piece;
}
// helps: they are said together in our own sentences. unpacks: the family a chunk opens.
const together = {}; for (const e of examples) if (e.kind === 'sentence') { const l = [...new Set(e.wordIds)].filter((id) => nodes[id]); for (const a of l) for (const b of l) if (a !== b) (together[a] ??= new Set()).add(b); }
for (const [a, l] of Object.entries(together)) nodes[a].helps = sorted(l);
for (const n of Object.values(nodes)) if (n.type === 'chunk') { const l = Object.values(nodes).filter((f) => f.type === 'family' && f.members.includes(n.id)).map((f) => f.id); if (l.length) n.unpacks = l; }

// ---- packs
// words of a pack come first where a frame or tune says "any of these", so what is pulled in is what a child will meet anyway
const known = new Set(src.PACKS.flatMap((p) => p.items)); for (const x of Object.values(nodes)) for (const g of x.built.any ?? []) g.of.sort((a, b) => known.has(b) - known.has(a));
const packs = src.PACKS.map((p) => {
  const kind = p.kind ?? 'now', opens = (p.opens ?? []).map((g) => ({ min: g.min, of: g.of === 'tunes:2' ? tuneful.filter((w) => w.syllables.length === 2).map((w) => w.id) : g.of }));
  const own = fits.filter((f) => p.items.some((id) => nodes[id]?.built.ready && !['word', 'chunk'].includes(nodes[id].type) && f.teaches.includes(id)));
  const why = (id) => { const n = nodes[id]; if (!n) return 'not a node'; if (n.built.ready) return null; const stop = n.built.lacks.filter((x) => STOPS.includes(x) || !['word', 'chunk'].includes(n.type)); return stop.length === 1 && stop[0] === 'game' && byId[id] && own.some((f) => f.usable(byId[id])) ? null : stop.join(', '); };
  const live = p.items.filter((id) => !why(id)), left = Object.fromEntries(p.items.filter((id) => why(id)).map((id) => [id, why(id)])), pulls = sorted(new Set(p.items.flatMap((id) => nodes[id]?.built.needs ?? []).filter((id) => !p.items.includes(id))));
  const state = kind === 'session1' ? 'waiting' : live.length >= 5 ? 'ready' : live.length >= 3 ? 'short' : 'hidden';
  return { id: p.id, kind, state, strand: p.strand, en: p.en, canDo: p.canDo, items: p.items, live, left, opens, pulls };
});
const each = (l) => l.map((x) => `  ${JSON.stringify(x)}`).join(',\n');
fs.mkdirSync(new URL('dev/games/curriculum/', ROOT), { recursive: true });
const about = 'Built by tools/curriculum/build.mjs: do not edit (people write tools/curriculum/source.mjs). Kit items are ids; S1-… is a line of plan/recording_script.json. why: the votes that let an item in (O outline, V v4, P path, D child-development batch, S our sentences; for unrecorded lines also A a common search, C completes a compound).';
fs.writeFileSync(new URL('dev/games/curriculum/nodes.json', ROOT), `{\n "about": ${JSON.stringify(about)},\n "kitBuiltAt": ${JSON.stringify(content.builtAt)},\n "heardInFrames": ${JSON.stringify({ ...heard, ...Object.fromEntries(waitingGrammar.map((l) => [l, 'grammar'])) })},\n "lookAlike": ${JSON.stringify(lookAlike)},\n "nodes": [\n${each(Object.values(nodes))}\n ]\n}\n`);
fs.writeFileSync(new URL('dev/games/curriculum/packs.js', ROOT), `// Built by tools/curriculum/build.mjs: do not edit. People write tools/curriculum/source.mjs.
// kind: 'now' works on today's kit; 'opens' does too, once the child knows what \`opens\` asks for ([{ min, of }]); 'session1' waits for the
// first recording session. state: ready (5 or more items can be taught now), short (3 or 4), hidden (fewer), waiting (not recorded).
// live: the items a child can be offered now. left: the others, and why. pulls: words of other packs that must come first.
export const PACKS = [\n${each(packs)},\n];
/** Which pack each answer page opens, by the page's slug. */
export const VISITS = ${JSON.stringify(src.VISITS)};
/** What a child with no history is offered. */
export const FIRST = ${JSON.stringify(src.FIRST)};
/** Ready, and in no pack on purpose: why. */
export const UNPLACED = ${JSON.stringify(src.UNPLACED)};
`);
const n = (f) => Object.values(nodes).filter(f).length, type = (t) => n((x) => x.type === t);
console.log(`nodes: ${Object.keys(nodes).length} (${['word', 'chunk', 'frame', 'sound', 'set', 'text', 'family'].map((t) => `${t} ${type(t)}`).join(', ')}); ready now ${n((x) => x.built.ready)}; ${admitted.size} kit words and chunks (${[...admitted.values()].filter((w) => !w.at(-1).startsWith('the ladder')).length} by votes and packs, the rest on one game's ladder only), ${Object.keys(heard).length} grammar words, echoes and halves heard only in frames; ${n((x) => isLine(x.id))} waiting for session 1, and ${waitingGrammar.length} grammar words of it`);
console.log(`packs: ${['ready', 'short', 'hidden', 'waiting'].map((s) => `${s} ${packs.filter((p) => p.state === s).length}`).join(', ')}`);
for (const x of notes) console.log(`note ${x}`);
