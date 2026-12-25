// The House of Words, worked out from the kit: which rooms there are, what stands in each, and which doors lead where. Writes house.json.
//   node build.mjs            build, and print the size of the graph
//   node build.mjs --rooms    print every room as well
// Everything here is read from dev/games/content/. No make-up, meaning or spelling is typed. The rules:
//   - A split the kit marks "teach" or "mention" is shown. One marked "hold" waits for a speaker (plan/spec/words-and-curriculum.md, 2.5) and is not.
//   - A word belongs to the family of a part when the part is in it at any depth (the fire is in "kitchen" through "cooking").
//   - A part with two or more family words has a room of its own; two parts with exactly the same family share one. A part with a single family word
//     shares a side room, up to three together, with others from the same big room.
//     A lone part that is itself built of three or more has a side room to itself (the television, the radio): it brings many doors.
//   - A door is lettered with a part, and leads to the room where that part stands. A room has doors for the parts, one level down, of its own part and of the words that hold that part
//     directly. A word that holds it deeper down brings no doors: the piece of it that does hold it stands in the room too, and the rest is behind that piece's own doors.
//     A door to such a piece is added only where otherwise a room could not be walked to, or would have no door at all.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { usable } from '../engine/recording.js'; import { CLOTHS, WALLS, dress, judge } from './palette.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), read = (f) => JSON.parse(fs.readFileSync(path.join(HERE, '../content', f), 'utf8'));
const kit = read('content.json').words, parts = read('parts.json'), ex = read('examples.json'), times = read('timings.json'), links = read('sentence-links.json').sentences;
const SHOWN = ['teach', 'mention'];
const W = new Map(kit.map((w) => [w.id, w])), row = new Map([...parts.pieces, ...parts.words].map((w) => [w.id, w])), info = (id) => row.get(id) ?? parts.parts[id], uniq = (a) => [...new Set(a)];

// ---- the graph
const next = (id) => { const w = row.get(id); return w && SHOWN.includes(w.breakdown) ? uniq(w.parts.map((p) => p.id)) : []; };
const under = (id, out = new Set()) => { for (const p of next(id)) if (!out.has(p)) { out.add(p); under(p, out); } return out; };
const family = new Map(); for (const id of row.keys()) for (const p of under(id)) family.set(p, [...(family.get(p) ?? []), id]);
const size = (p) => family.get(p).length, all = [...family.keys()];

// ---- rooms
const rooms = [], home = new Map(), open = (blocks, key) => { const r = { blocks, key }; rooms.push(r); for (const b of blocks) home.set(b, r); return r; };
const same = Map.groupBy(all.filter((p) => size(p) > 1), (p) => [...family.get(p)].sort().join(' ')); for (const blocks of same.values()) open(blocks, null);
const side = new Map(); // big room (or the word itself, when none of its parts has one) -> the lone parts of each word
for (const w of row.keys()) {
  const lone = next(w).filter((p) => size(p) === 1 && !home.has(p)); if (!lone.length) continue;
  const big = [...under(w)].filter((p) => size(p) > 1).sort((a, b) => next(w).includes(b) - next(w).includes(a) || size(b) - size(a))[0], key = big ? home.get(big) : w; side.set(key, [...(side.get(key) ?? []), lone]);
}
for (const [key, groups] of side) { let now = []; for (const p of groups.flat()) if (next(p).length > 2) open([p], key); for (const g of groups.map((l) => l.filter((p) => next(p).length < 3))) { if (now.length + g.length > 3 && now.length) { open(now, key); now = []; } now.push(...g); } if (now.length) open(now, key); }
const lost = all.filter((p) => !home.has(p)); if (lost.length) throw new Error('parts without a room: ' + lost);
for (const r of rooms) {
  r.members = uniq(r.blocks.flatMap((b) => family.get(b))).filter((m) => !r.blocks.includes(m));
  r.doors = uniq([...r.members.filter((m) => next(m).some((p) => r.blocks.includes(p))), ...r.blocks].flatMap((m) => next(m))).filter((p) => !r.blocks.includes(p));
  r.id = r.blocks[0];
}
// Doors added so that nobody is shut in or out: from a room to a piece standing in it that has a room of its own
const front = home.get('ero_machine'), reached = (from) => { const s = new Set(from); for (const r of s) for (const d of r.doors) s.add(home.get(d)); return s; }, added = [];
const spare = (r) => r.members.filter((m) => home.has(m) && !r.doors.includes(m) && r.members.some((w) => next(w).includes(m))), give = (r, p) => { r.doors.push(p); added.push([r, p]); };
for (const r of rooms) if (!r.doors.length && spare(r).length) give(r, spare(r)[0]);
for (const from = [front];;) { const s = reached(from), l = [...s].flatMap((r) => spare(r).filter((p) => !s.has(home.get(p))).map((p) => [r, p])).sort((a, b) => a[0].doors.length - b[0].doors.length); if (!l.length) break; give(...l[0]); }

// ---- the map: wings, which are sets of rooms joined by doors. A wing too big to take in at once is laid out in floors.
const to = (r) => uniq(r.doors.map((d) => home.get(d))), near = new Map(rooms.map((r) => [r, new Set()])); for (const r of rooms) for (const q of to(r)) if (q !== r) { near.get(r).add(q); near.get(q).add(r); }
const FLOOR = 14; // rooms on one floor, at most; two more where a room or two would be left on their own
/** Rooms that share many doors go on one floor. Starts from single rooms, and joins the two groups with the most doors between them for their size, as long as they fit. */
function floorsOf(wing) {
  let groups = wing.map((r) => [r]); const deg = (g) => g.reduce((n, r) => n + near.get(r).size, 0), ways = (g, h) => g.reduce((n, r) => n + h.filter((q) => near.get(r).has(q)).length, 0), all_ = deg(wing);
  for (const least of [0, -1]) for (;;) { // first only what belongs together; then what is left over, rather than a floor of two rooms
    let best = null; for (let a = 0; a < groups.length; a++) for (let b = a + 1; b < groups.length; b++) { const g = groups[a], h = groups[b]; if (g.length + h.length > (least ? FLOOR + 2 : FLOOR) || (least && Math.min(g.length, h.length) > 4)) continue; const w = ways(g, h); if (!w) continue; const gain = w - deg(g) * deg(h) / all_; if ((least || gain > 0) && (!best || gain > best[0] + 1e-9)) best = [gain, a, b]; }
    if (!best) break; const [, a, b] = best; groups[a] = [...groups[a], ...groups[b]]; groups.splice(b, 1);
  }
  return groups;
}
// Order inside a floor: from the room with the biggest family, each room next to one it has a door to. The floor is named after that first room.
const lay = (group) => { const on = new Set(group), seen = new Set(), out = [], go = (r) => { if (seen.has(r)) return; seen.add(r); out.push(r); for (const q of [...near.get(r)].filter((x) => on.has(x)).sort((a, b) => near.get(a).size - near.get(b).size)) go(q); }; go([...group].sort((a, b) => b.members.length - a.members.length || near.get(b).size - near.get(a).size)[0]); return out; };
const joined = [], met = new Set(); for (const s of rooms) { if (met.has(s)) continue; const wing = [s]; met.add(s); for (const r of wing) for (const q of near.get(r)) if (!met.has(q)) { met.add(q); wing.push(q); } joined.push(wing); } joined.sort((a, b) => b.length - a.length);
const start = front, wings = joined.flatMap((wing) => { // the floor with the front door first, then always the one with most doors to those already there
  const left = floorsOf(wing).map(lay).sort((a, b) => b.includes(start) - a.includes(start) || b.length - a.length), out = left.splice(0, 1); while (left.length) { const n = left.map((f) => f.reduce((m, r) => m + [...near.get(r)].filter((q) => out.some((o) => o.includes(q))).length, 0)); out.push(...left.splice(n.indexOf(Math.max(...n)), 1)); } return out; });
const dressed = dress(near); for (const r of rooms) [r.wall, r.cloth] = dressed.get(r);

// ---- words
const nf = (s) => s.normalize('NFC').toLowerCase(), E = new Map(ex.examples.map((e) => [e.id, e]));
const places = (sid, id) => { const l = links[sid], p = l.phrases?.find((x) => x.id === id); return p ? Array.from({ length: p.to - p.from + 1 }, (_, i) => p.from + i) : l.tokens.flatMap((t, i) => (t.id === id ? [i] : [])); };
/** Whole recorded sentences with the word in them (the rule of yoruba/forms/card/build.mjs, and room3d's: no fault in the recording). Shortest first, three at most. */
const sentences = (id) => uniq([...(ex.byWord[id] ?? []), ...ex.examples.filter((e) => e.wordInKit && e.wordId === id).map((e) => e.id)]).map((s) => E.get(s)).filter((e) => e?.audio && e.releaseOk && !e.captureFault && !e.checks?.length && links[e.id] && !links[e.id].hold && places(e.id, id).length)
  .map((e) => { const w = e.display.split(/\s+/), t = times.sentences[e.id]; return { w, g: e.gloss, a: e.audio, ms: Math.round(e.durationS * 1000), at: places(e.id, id), t: t?.length === w.length ? t.map((x) => (x[2] >= times.cutOff ? [x[0], x[1]] : null)) : null }; }).sort((a, b) => a.w.length - b.w.length).slice(0, 3);
const nodes = {}; for (const id of uniq(rooms.flatMap((r) => [...r.blocks, ...r.members, ...r.doors]))) {
  const p = info(id), w = W.get(id), bound = !!(p.notStandalone || p.bound || parts.parts[id]?.bound), s = w ? sentences(id) : [];
  nodes[id] = { d: p.display, g: p.gloss ?? null, ...(p.glossFull && nf(p.glossFull) !== nf(p.gloss ?? '') ? { gf: p.glossFull } : {}), pos: p.pos ?? null, ...(w && usable(w) ? { a: w.audio, ms: Math.round(w.durationS * 1000) } : {}), ...(w?.image ? { img: w.image } : {}), ...(bound ? { bound: 1 } : {}), ...(p.labels?.length ? { labels: p.labels } : {}), ...(p.loan ? { loan: p.loan } : {}), ...(w ? { kit: 1 } : {}),
    ...(next(id).length ? { parts: next(id) } : {}), ...(s.length ? { s } : {}) };
}
const place = (id) => (family.has(id) ? home.get(id) : rooms.filter((r) => r.members.includes(id)).sort((a, b) => next(id).some((p) => b.blocks.includes(p)) - next(id).some((p) => a.blocks.includes(p)) || b.members.length - a.members.length)[0]);
const find = [...kit, ...parts.pieces.filter((p) => family.has(p.id))].map((w) => [w.id, w.display, w.gloss ?? '', place(w.id)?.id ?? null]);
const out = { note: 'Made by space-words/build.mjs from dev/games/content/. Do not edit.', kitBuiltAt: parts.kitBuiltAt, start: start.id, walls: WALLS, cloths: CLOTHS, nodes, home: Object.fromEntries([...home].map(([p, r]) => [p, r.id])), rooms: Object.fromEntries(rooms.map((r) => [r.id, { blocks: r.blocks, members: r.members, doors: r.doors, wall: r.wall, cloth: r.cloth }])), wings: wings.map((w) => w.map((r) => r.id)), find };
fs.writeFileSync(path.join(HERE, 'house.json'), JSON.stringify(out));

const D = (id) => info(id).display, built = [...row.keys()].filter((i) => next(i).length);
console.log(`kit words ${kit.length}; with parts in the kit ${parts.words.filter((w) => w.parts.length).length}; of these shown ${built.length}, on hold ${parts.words.filter((w) => w.parts.length && !SHOWN.includes(w.breakdown)).length}`);
console.log(`parts ${all.length}; with 2+ family words ${all.filter((p) => size(p) > 1).length}; with 3+ ${all.filter((p) => size(p) > 2).length}; direct families only: 2+ ${all.filter((p) => built.filter((w) => next(w).includes(p)).length > 1).length}, 3+ ${all.filter((p) => built.filter((w) => next(w).includes(p)).length > 2).length}`);
console.log(`rooms ${rooms.length}; doors ${rooms.reduce((n, r) => n + r.doors.length, 0)}, most in one room ${Math.max(...rooms.map((r) => r.doors.length))}; rooms without a door ${rooms.filter((r) => !r.doors.length).length}; wings ${joined.length}: ${joined.map((w) => w.length).join(' ')}; on the map as ${wings.length}: ${wings.map((w) => w.length).join(' ')}; walls ${WALLS.length}, cloths ${CLOTHS.length}, ${JSON.stringify(judge(near, dressed))}; rooms with more than 8 doors ${rooms.filter((r) => r.doors.length > 8).length}; doors added to keep the house open ${added.length}; walked to from the front door ${reached([front]).size}; most things ${Math.max(...rooms.map((r) => r.members.length))}`);
console.log('largest: ' + [...all].sort((a, b) => size(b) - size(a)).slice(0, 14).map((p) => `${D(p)} (${size(p)}): ${family.get(p).map(D).join(', ')}`).join('\n         '));
const used_ = Object.values(nodes); console.log(`forms in the house ${used_.length}: heard ${used_.filter((n) => n.a).length}, with a sentence ${used_.filter((n) => n.s).length}, with a picture ${used_.filter((n) => n.img).length}; house.json ${fs.statSync(path.join(HERE, 'house.json')).size} bytes`);
if (process.argv.includes('--rooms')) for (const w of wings) { console.log('--'); for (const r of w) console.log(`[${r.blocks.map(D).join(' | ')}]  things: ${r.members.map(D).join(', ')}  doors: ${r.doors.map(D).join(', ') || 'none'}`); }
