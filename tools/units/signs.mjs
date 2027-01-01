// Plays every yard of What the Sign Says: is there a way out, how many pushes does the shortest one take, what does somebody who pushes at random manage, and is every sentence allowed?
//   node tools/units/signs.mjs [yard number]
import { open, step, walkable, near, DIRS } from '../../dev/games/signs/rules.js';
import { YARDS, LINES, MEANS } from '../../dev/games/signs/yards.js';
import fs from 'node:fs';
const sets = JSON.parse(fs.readFileSync(new URL('../../dev/games/units/sets.json', import.meta.url))), ok = new Set(Object.values(sets).flatMap((s) => [...s.lines, ...s.frames]).map((l) => l.yo)), bad = LINES.filter((l) => !ok.has(l.yo)).map((l) => 'not in units/sets.js: ' + l.yo);
for (const y of YARDS) for (const w of Object.values(y.signs)) if (!MEANS[w]) bad.push('no meaning for ' + w);
const key = (S) => [S.signs.map((s) => s.w + s.at).sort().join(), S.animals.map((a) => `${a.at}${a.place ?? ''}${a.dir}`).join(), S.food.join()].join('|');
/** Every place the player can stand without pushing (somebody who is running stands still here: then a way out found is a way out indeed) */
function region(S) { const seen = new Set([S.p]), list = [S.p]; for (let i = 0; i < list.length; i++) for (const v of Object.values(DIRS)) { const n = near(S, list[i], v); if (n === S.gate && n >= 0) return { won: true, list }; if (n < 0 || seen.has(n) || !walkable({ ...S, p: -1 }, n)) continue; seen.add(n); list.push(n); } return { list }; }
/** The steps that change something: into a sign, or into food */
const moves = (S, R) => { const at = new Set([...S.signs.map((s) => s.at), ...S.food]), out = []; for (const p of R.list) for (const d of Object.keys(DIRS)) { if (!at.has(near(S, p, DIRS[d]))) continue; const r = step({ ...S, p }, d, LINES); if (r && !r.no) out.push([r.S, p, d]); } return out; };
export function solve(y, max = 250000) {
  const S0 = open(y, LINES), seen = new Set(); let layer = [[S0, []]], n = 0; for (let depth = 0; layer.length; depth++) { const next = []; for (const [S, path] of layer) { const R = region(S); if (R.won) return { pushes: depth, path, states: n }; const k = key(S) + '|' + Math.min(...R.list); if (seen.has(k)) continue; seen.add(k); if (++n > max) return { states: n, gaveUp: true, depth };
    for (const [T, p, d] of moves(S, R)) { if (T.won) return { pushes: depth + 1, path, states: n }; next.push([T, [...path, `${p % S.W},${Math.floor(p / S.W)} ${d}`]]); } } layer = next; } return { states: n, none: true };
}
/** Does the way written in the yard work? Each pair: where to stand, which way to push */
function follow(y) { let S = open(y, LINES); const w = y.plan.split(' '); for (let i = 0; i < w.length; i += 2) { const [a, b] = w[i].split(',').map(Number), p = b * S.W + a; if (!region(S).list.includes(p)) return { none: `cannot get to ${w[i]}` }; const r = step({ ...S, p }, w[i + 1], LINES); if (!r || r.no) return { none: `nothing moves at ${w[i]}` }; S = r.S; } return region(S).won ? { pushes: w.length / 2, path: ['as written'], states: 0 } : { none: 'not out' }; }
/** Somebody who knows no Yorùbá and pushes any sign they can reach: how often are they out within so many pushes? */
function random(y, pushes, games = 200) { let out = 0; for (let i = 0; i < games; i++) { let S = open(y, LINES); for (let k = 0; k < pushes; k++) { const R = region(S); if (R.won) { out++; break; } const can = moves(S, R).map((m) => m[0]); if (!can.length) break; S = can[Math.floor(Math.random() * can.length)]; } } return Math.round(out / games * 100); }
const only = +process.argv[2] || 0; for (const [i, y] of YARDS.entries()) { if (only && only !== i + 1) continue; const t = Date.now(), r = y.plan ? follow(y) : solve(y); if (!r.pushes) bad.push(`yard ${i + 1}: ${r.gaveUp ? 'too many ways to try' : typeof r.none === 'string' ? r.none : 'no way out'}`); console.log(`${i + 1} ${y.name}: ${r.pushes ?? '?'} pushes (${r.states} places tried, ${Date.now() - t} ms) ${(r.path ?? []).join(' · ')}   at random, in ${3 * (r.pushes || 8)} pushes: ${random(y, 3 * (r.pushes || 8))}%`); }
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
