// What the Sign Says: what a yard is and what a step does to it. No screen here, so Node can play it too (tools/units/signs.mjs).
// Words stand in the yard as wooden signs. Whoever walks into a sign pushes it. Signs side by side, read from left to right, that make a sentence of WORLD come true, for as long as they stand
// like that. Only whole sentences from the list count: nothing is worked out from grammar, so nothing wrong can come true.
//   sùn      the animal lies down and sleeps: step over it       sáré   it runs to and fro, one cell a step, and out of a narrow place
//   jẹun     it goes to the nearest food it can reach and eats it, and stays there
//   wà …     it goes there, and stays when the sign has gone      ebi ń pa mí   you are hungry: food in the way can be eaten
export const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const TREE = 'igi', TABLE = 'tábìlì';
/** Every sentence the yards know. lines: { yo, signs: [...], who, does } */
export function world(lines) { return lines.map((l) => ({ ...l, n: l.signs.length })); }

export function open(yard, lines = []) {
  const W = yard.map[0].length, H = yard.map.length, S = { W, H, wall: new Set(), tree: null, table: null, gate: null, p: null, face: 'up', signs: [], animals: [], food: [], on: [], won: false, steps: 0 };
  yard.map.forEach((row, y) => [...row].forEach((c, x) => { const at = y * W + x; if (c === '#') S.wall.add(at); else if (c === 'T') S.tree = at; else if (c === 'B') S.table = at; else if (c === 'G') S.gate = at; else if (c === 'P') S.p = at; else if (c === 'F') S.food.push(at);
    else if (yard.animals?.[c]) S.animals.push({ id: yard.animals[c], at, place: null, dir: 1 }); else if (yard.signs[c]) S.signs.push({ w: yard.signs[c], at }); else if (c !== '.') throw new Error(`what is ${c}?`); })); S.on = reads(S, lines).map((r) => r.line); return S;
}
export const copy = (S) => ({ ...S, signs: S.signs.map((s) => ({ ...s })), animals: S.animals.map((a) => ({ ...a })), food: [...S.food], on: [...S.on] });
/** The sentences that stand in the yard now */
export function reads(S, lines) {
  const at = new Map(S.signs.map((s) => [s.at, s.w])), out = [];
  for (const s of S.signs) for (const l of lines) { if (l.signs[0] !== s.w || (s.at % S.W) + l.n > S.W) continue; if (l.signs.every((w, i) => at.get(s.at + i) === w)) out.push({ line: l, at: s.at }); } return out;
}
const beside = (S, at, [dx, dy]) => { const x = at % S.W + dx, y = Math.floor(at / S.W) + dy; return x < 0 || y < 0 || x >= S.W || y >= S.H ? -1 : y * S.W + x; };
const solid = (S, c) => c < 0 || S.wall.has(c) || c === S.tree || c === S.table;
const says = (S, who, does) => S.on.some((o) => o.who === who && o.does === does);
export const asleep = (S, a) => says(S, a.id, 'sùn'), hungry = (S) => says(S, 'mí', 'ebi');
const grounded = (S, c) => S.animals.find((a) => !a.place && a.at === c), signAt = (S, c) => S.signs.find((s) => s.at === c);
const free = (S, c) => !solid(S, c) && c !== S.gate && c !== S.p && !grounded(S, c) && !signAt(S, c) && !S.food.includes(c);
/** The way for an animal: cells from where it is to the first one that want() accepts, or null */
function way(S, a, want) {
  const from = new Map([[a.at, null]]), q = [a.at]; while (q.length) { const c = q.shift(); for (const d of Object.values(DIRS)) { const n = beside(S, c, d); if (n < 0 || from.has(n)) continue; if (want(n)) { const path = [n]; for (let k = c; k !== null && k !== a.at; k = from.get(k)) path.unshift(k); return path; } if (!free(S, n)) continue; from.set(n, c); q.push(n); } } return null;
}
/** One step. Returns { S, did } or null when nothing can move. did: what happened, in order, for the eyes: [what, ...] */
export function step(S0, dir, lines) {
  const S = copy(S0), d = DIRS[dir], did = [], to = beside(S, S.p, d); S.face = dir; if (S.won || solid(S, to)) return null; const g = grounded(S, to);
  if (g && !asleep(S, g)) return { S: S0, did: [['bump', g.id, to]], no: true }; if (S.food.includes(to)) { if (!hungry(S)) return { S: S0, did: [['full', to]], no: true }; S.food = S.food.filter((f) => f !== to); did.push(['ate', to]); }
  const row = []; for (let c = to; signAt(S, c); c = beside(S, c, d)) row.push(signAt(S, c)); if (row.length) { const end = beside(S, row.at(-1).at, d); if (!free(S, end)) return { S: S0, did: [['stuck', to]], no: true }; for (const s of row) s.at = beside(S, s.at, d); did.push(['push', row.length]); }
  S.p = to; S.steps++; if (to === S.gate) { S.won = true; did.push(['won']); return { S, did }; }
  const now = reads(S, lines), before = new Set(S0.on.map((o) => o.yo)); S.on = [...new Map(now.map((r) => [r.line.yo, r.line])).values()]; for (const r of now) if (!before.has(r.line.yo)) did.push(['true', r.line, r.at]);
  for (const a of S.animals) {
    if (asleep(S, a)) continue; const mine = S.on.filter((o) => o.who === a.id);
    for (const o of mine) {
      if (o.does === 'jẹun' && S.food.length) { const from = a.place ? { ...a, at: a.at } : a, w = way(S, from, (c) => S.food.includes(c)); if (w) { a.place = null; a.at = w.at(-1); S.food = S.food.filter((f) => f !== a.at); did.push(['eats', a.id, w]); } }
      if (o.does.startsWith('wà')) { const spot = o.does.endsWith(TREE) ? S.tree : S.table, on = o.does.includes('lórí'); if (spot === null) continue; if (on) { if (a.place !== o.does && !S.animals.some((b) => b !== a && b.place === o.does)) { a.place = o.does; a.at = spot; did.push(['goes', a.id, o.does]); } } else { const c = beside(S, spot, DIRS.down); if (a.at !== c && free(S, c)) { a.place = null; a.at = c; did.push(['goes', a.id, o.does]); } } }
      if (o.does === 'sáré') { if (a.place) { const c = Object.values(DIRS).map((v) => beside(S, a.at, v)).find((v) => free(S, v)); if (c === undefined) continue; a.place = null; a.at = c; } else { let n = beside(S, a.at, [a.dir, 0]); if (!free(S, n)) { a.dir = -a.dir; n = beside(S, a.at, [a.dir, 0]); } if (!free(S, n)) n = [DIRS.down, DIRS.up].map((v) => beside(S, a.at, v)).find((v) => free(S, v)) ?? -1; if (n >= 0) a.at = n; } did.push(['runs', a.id]); }
    }
  }
  return { S, did };
}
/** Can the player stand on it without pushing or eating anything? */
export const walkable = (S, c) => free(S, c) || (!solid(S, c) && !signAt(S, c) && !S.food.includes(c) && !!grounded(S, c) && asleep(S, grounded(S, c)));
export const near = beside;
/** The cells you can walk to from here without touching anything: for a finger that points at a place */
export function walk(S, goal) { const from = new Map([[S.p, null]]), q = [S.p], ok = (c) => c === S.gate || walkable(S, c); while (q.length) { const c = q.shift(); if (c === goal) { const p = []; for (let k = c; from.get(k); k = from.get(k).c) p.unshift(from.get(k).d); return p; } for (const [d, v] of Object.entries(DIRS)) { const n = beside(S, c, v); if (n < 0 || from.has(n) || !ok(n)) continue; from.set(n, { c, d }); q.push(n); } } return null; }

// ---- the way out, for the tool that checks the yards and for the guide in the game
export const same = (S) => [S.signs.map((s) => s.w + s.at).sort().join(), S.animals.map((a) => `${a.at}${a.place ?? ''}${a.dir}`).join(), S.food.join()].join('|');
/** Every place the player can stand without pushing (somebody who is running stands still here: then a way out found is a way out indeed) */
export function region(S) { const seen = new Set([S.p]), list = [S.p]; for (let i = 0; i < list.length; i++) for (const v of Object.values(DIRS)) { const n = beside(S, list[i], v); if (n === S.gate && n >= 0) return { won: true, list }; if (n < 0 || seen.has(n) || !walkable({ ...S, p: -1 }, n)) continue; seen.add(n); list.push(n); } return { list }; }
/** The steps that change something: into a sign, or into food */
export const moves = (S, R, lines) => { const at = new Set([...S.signs.map((s) => s.at), ...S.food]), out = []; for (const p of R.list) for (const d of Object.keys(DIRS)) { if (!at.has(beside(S, p, DIRS[d]))) continue; const r = step({ ...S, p }, d, lines); if (r && !r.no) out.push([r.S, p, d]); } return out; };
/** The shortest way out from here, as pushes: { path: [{ p: where to stand, d: which way }] } */
export function solve(S0, lines, max = 250000) {
  const seen = new Set(); let layer = [[S0, []]], n = 0; for (let depth = 0; layer.length; depth++) { const next = []; for (const [S, path] of layer) { const R = region(S); if (R.won) return { pushes: depth, path, states: n }; const k = same(S) + '|' + Math.min(...R.list); if (seen.has(k)) continue; seen.add(k); if (++n > max) return { states: n, gaveUp: true, depth };
    for (const [T, p, d] of moves(S, R, lines)) { if (T.won) return { pushes: depth + 1, path: [...path, { p, d }], states: n }; next.push([T, [...path, { p, d }]]); } } layer = next; } return { states: n, none: true };
}
