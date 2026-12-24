// The House of Words, worked out from the kit: which rooms there are, what stands in each, and which doors lead where. Writes house.json.
//   node build.mjs            build, and print the size of the graph
//   node build.mjs --rooms    print every room as well
// Everything here is read from dev/games/content/. No make-up, meaning or spelling is typed. The rules:
//   - A split the kit marks "teach" or "mention" is shown. One marked "hold" waits for a speaker (plan/spec/words-and-curriculum.md, 2.5) and is not.
//     One exception, the same one as space-class/families.js: the owner asked for "picture" inside the television's name. That part alone is let through.
//   - A word belongs to the family of a part when the part is in it at any depth (the fire is in "kitchen" through "cooking").
//   - A part with two or more family words has a room of its own; two parts with exactly the same family share one. A part with a single family word
//     shares a side room, up to three together, with others from the same big room.
//   - A door is lettered with a part, and leads to the room where that part stands.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { usable } from '../engine/recording.js';
const HERE = path.dirname(fileURLToPath(import.meta.url)), read = (f) => JSON.parse(fs.readFileSync(path.join(HERE, '../content', f), 'utf8'));
const kit = read('content.json').words, parts = read('parts.json'), ex = read('examples.json'), times = read('timings.json'), links = read('sentence-links.json').sentences;
const SHOWN = ['teach', 'mention'], LET = { amohunmaworan_television: ['aworan_picture'] };
const W = new Map(kit.map((w) => [w.id, w])), row = new Map([...parts.pieces, ...parts.words].map((w) => [w.id, w])), info = (id) => row.get(id) ?? parts.parts[id], uniq = (a) => [...new Set(a)];

// ---- the graph
const split = (id) => { const w = row.get(id); return w && SHOWN.includes(w.breakdown) ? uniq(w.parts.map((p) => p.id)) : []; };
const next = (id) => (LET[id] ? LET[id].filter((p) => row.get(id).parts.some((q) => q.id === p)) : split(id));
const under = (id, out = new Set()) => { for (const p of next(id)) if (!out.has(p)) { out.add(p); under(p, out); } return out; };
const family = new Map(); for (const id of row.keys()) if (!LET[id]) for (const p of under(id)) family.set(p, [...(family.get(p) ?? []), id]);
const size = (p) => family.get(p).length, all = [...family.keys()];

// ---- rooms
const rooms = [], home = new Map(), open = (blocks, key) => { const r = { blocks, key }; rooms.push(r); for (const b of blocks) home.set(b, r); return r; };
const same = Map.groupBy(all.filter((p) => size(p) > 1), (p) => [...family.get(p)].sort().join(' ')); for (const blocks of same.values()) open(blocks, null);
for (const p of Object.values(LET).flat()) if (family.has(p) && !home.has(p)) open([p], null);
const side = new Map(); // big room (or the word itself, when none of its parts has one) -> the lone parts of each word
for (const w of row.keys()) {
  const lone = split(w).filter((p) => size(p) === 1 && !home.has(p)); if (!lone.length) continue;
  const big = [...under(w)].filter((p) => size(p) > 1).sort((a, b) => split(w).includes(b) - split(w).includes(a) || size(b) - size(a))[0], key = big ? home.get(big) : w; side.set(key, [...(side.get(key) ?? []), lone]);
}
for (const [key, groups] of side) { let now = []; for (const g of groups) { if (now.length + g.length > 3 && now.length) { open(now, key); now = []; } now.push(...g); } if (now.length) open(now, key); }
const lost = all.filter((p) => !home.has(p)); if (lost.length) throw new Error('parts without a room: ' + lost);
for (const r of rooms) {
  r.members = uniq(r.blocks.flatMap((b) => family.get(b))).filter((m) => !r.blocks.includes(m));
  r.doors = uniq([...r.members, ...r.blocks].flatMap((m) => next(m).flatMap((p) => [p, ...(LET[p] ?? [])]))).filter((p) => !r.blocks.includes(p));
  r.id = r.blocks[0];
}
// Walking order for the map: wings (rooms joined by doors), biggest first; inside a wing, each room next to one it has a door to.
const to = (r) => uniq(r.doors.map((d) => home.get(d))), near = new Map(rooms.map((r) => [r, new Set()])); for (const r of rooms) for (const q of to(r)) if (q !== r) { near.get(r).add(q); near.get(q).add(r); }
const wings = [], seen = new Set(); for (const s of [...rooms].sort((a, b) => b.members.length - a.members.length)) { if (seen.has(s)) continue; const wing = [], go = (r) => { if (seen.has(r)) return; seen.add(r); wing.push(r); for (const q of [...near.get(r)].sort((a, b) => near.get(a).size - near.get(b).size)) go(q); }; go(s); wings.push(wing); }
wings.sort((a, b) => b.length - a.length);
// A wall colour and a cloth for each room, all pairs different, and never the wall colour of a room behind one of its doors
const WALLS = 10, CLOTHS = 14, used = new Set(); let turn = 0; for (const r of wings.flat()) { const next_ = new Set([...near.get(r)].map((q) => q.wall)); let best = null; for (let i = 0; i < WALLS * CLOTHS && best === null; i++) { const w = (turn + i) % WALLS, c = (turn * 5 + i * 3 + (i / WALLS | 0)) % CLOTHS; if (!used.has(w * 100 + c) && !next_.has(w)) best = [w, c]; } [r.wall, r.cloth] = best; used.add(best[0] * 100 + best[1]); turn += 3; }

// ---- words
const nf = (s) => s.normalize('NFC').toLowerCase(), E = new Map(ex.examples.map((e) => [e.id, e]));
const places = (sid, id) => { const l = links[sid], p = l.phrases?.find((x) => x.id === id); return p ? Array.from({ length: p.to - p.from + 1 }, (_, i) => p.from + i) : l.tokens.flatMap((t, i) => (t.id === id ? [i] : [])); };
/** Whole recorded sentences with the word in them (the rule of yoruba/forms/card/build.mjs, and room3d's: no fault in the recording). Shortest first, three at most. */
const sentences = (id) => uniq([...(ex.byWord[id] ?? []), ...ex.examples.filter((e) => e.wordInKit && e.wordId === id).map((e) => e.id)]).map((s) => E.get(s)).filter((e) => e?.audio && e.releaseOk && !e.captureFault && !e.checks?.length && links[e.id] && !links[e.id].hold && places(e.id, id).length)
  .map((e) => { const w = e.display.split(/\s+/), t = times.sentences[e.id]; return { w, g: e.gloss, a: e.audio, ms: Math.round(e.durationS * 1000), at: places(e.id, id), t: t?.length === w.length ? t.map((x) => (x[2] >= times.cutOff ? [x[0], x[1]] : null)) : null }; }).sort((a, b) => a.w.length - b.w.length).slice(0, 3);
const nodes = {}; for (const id of uniq(rooms.flatMap((r) => [...r.blocks, ...r.members, ...r.doors]))) {
  const p = info(id), w = W.get(id), bound = !!(p.notStandalone || p.bound || parts.parts[id]?.bound), s = w ? sentences(id) : [];
  nodes[id] = { d: p.display, g: p.gloss ?? null, ...(p.glossFull && nf(p.glossFull) !== nf(p.gloss ?? '') ? { gf: p.glossFull } : {}), pos: p.pos ?? null, ...(w && usable(w) ? { a: w.audio, ms: Math.round(w.durationS * 1000) } : {}), ...(w?.image ? { img: w.image } : {}), ...(bound ? { bound: 1 } : {}), ...(p.labels?.length ? { labels: p.labels } : {}), ...(p.loan ? { loan: p.loan } : {}), ...(w ? { kit: 1 } : {}),
    ...(split(id).length ? { parts: split(id) } : LET[id] ? { has: LET[id] } : {}), ...(s.length ? { s } : {}) };
}
const place = (id) => (family.has(id) ? home.get(id) : rooms.filter((r) => r.members.includes(id)).sort((a, b) => next(id).some((p) => b.blocks.includes(p)) - next(id).some((p) => a.blocks.includes(p)) || b.members.length - a.members.length)[0]);
const find = [...kit, ...parts.pieces.filter((p) => family.has(p.id))].map((w) => [w.id, w.display, w.gloss ?? '', place(w.id)?.id ?? null]);
const index = new Map(rooms.map((r, i) => [r, i])); void index;
const out = { note: 'Made by space-words/build.mjs from dev/games/content/. Do not edit.', kitBuiltAt: parts.kitBuiltAt, start: home.get('ero_machine').id, nodes, home: Object.fromEntries([...home].map(([p, r]) => [p, r.id])), rooms: Object.fromEntries(rooms.map((r) => [r.id, { blocks: r.blocks, members: r.members, doors: r.doors, wall: r.wall, cloth: r.cloth }])), wings: wings.map((w) => w.map((r) => r.id)), find };
fs.writeFileSync(path.join(HERE, 'house.json'), JSON.stringify(out));

const D = (id) => info(id).display, built = [...row.keys()].filter((i) => next(i).length && !LET[i]);
console.log(`kit words ${kit.length}; with parts in the kit ${parts.words.filter((w) => w.parts.length).length}; of these shown ${built.length}, on hold ${parts.words.filter((w) => w.parts.length && !SHOWN.includes(w.breakdown)).length}`);
console.log(`parts ${all.length}; with 2+ family words ${all.filter((p) => size(p) > 1).length}; with 3+ ${all.filter((p) => size(p) > 2).length}; direct families only: 2+ ${all.filter((p) => built.filter((w) => next(w).includes(p)).length > 1).length}, 3+ ${all.filter((p) => built.filter((w) => next(w).includes(p)).length > 2).length}`);
console.log(`rooms ${rooms.length}; doors ${rooms.reduce((n, r) => n + r.doors.length, 0)}, most in one room ${Math.max(...rooms.map((r) => r.doors.length))}; rooms without a door ${rooms.filter((r) => !r.doors.length).length}; wings ${wings.length}: ${wings.map((w) => w.length).join(' ')}; most things ${Math.max(...rooms.map((r) => r.members.length))}`);
console.log('largest: ' + [...all].sort((a, b) => size(b) - size(a)).slice(0, 14).map((p) => `${D(p)} (${size(p)}): ${family.get(p).map(D).join(', ')}`).join('\n         '));
const used_ = Object.values(nodes); console.log(`forms in the house ${used_.length}: heard ${used_.filter((n) => n.a).length}, with a sentence ${used_.filter((n) => n.s).length}, with a picture ${used_.filter((n) => n.img).length}; house.json ${fs.statSync(path.join(HERE, 'house.json')).size} bytes`);
if (process.argv.includes('--rooms')) for (const w of wings) { console.log('--'); for (const r of w) console.log(`[${r.blocks.map(D).join(' | ')}]  things: ${r.members.map(D).join(', ')}  doors: ${r.doors.map(D).join(', ') || 'none'}`); }
