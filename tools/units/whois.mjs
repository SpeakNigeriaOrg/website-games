// Checks the cases of Who Goes Where? (dev/games/whois/cases.js). It stops when:
//   a sentence stands in none of plan.json, units/sets.js, content/examples.json and is not marked made; a made line names no class pattern, or has a word no class teaches;
//   a sentence is not NFC or has a word with no English; a clue's meaning does not match its words (SAYS, NAMES);
//   a case has not exactly one solution (also when "behind" is read as "right behind"), or a clue could be left out (the teaching cases excepted).
// Then it plays every case by chance, as somebody would who reads nothing.
// The practice rounds are checked in the same way; a practice may not have nearly the same answer as its case.
//   node tools/units/whois.mjs [--made]
import fs from 'node:fs';
import { CASES as REAL, PRACTICE, GLOSS, SAYS, NAMES } from '../../dev/games/whois/cases.js';
import { solutions, broken, words } from '../../dev/games/whois/solve.js';
import { SETS, WHO, DOES } from '../../dev/games/units/sets.js';
const G = new URL('../../dev/games/', import.meta.url).pathname, read = (f) => JSON.parse(fs.readFileSync(G + f, 'utf8')), plan = read('teachers/course/plan.json'), bad = [], N = (t) => t.normalize('NFC');
const plain = (t) => N(t).toLowerCase().replace(/[^\p{L}\p{M}\s-]/gu, ' ').replace(/\s+/g, ' ').trim(), cap = (t) => t[0].toUpperCase() + t.slice(1);
const from = new Map(), add = (yo, where) => { if (!from.has(N(yo))) from.set(N(yo), where); }, taught = new Set(), patterns = new Set(plan.patterns.map((p) => p.id));
for (const c of plan.classes) { for (const [yo] of c.say) add(yo, `class ${c.n}`); for (const [yo] of [...c.say, ...c.fresh]) for (const t of plain(yo).split(' ')) taught.add(t); }
for (const [id, S] of Object.entries(SETS)) { for (const [yo] of S.lines) add(yo, `set ${id}`); for (const F of S.frames ?? []) for (const w of F.who) for (const d of F.does) add([cap(WHO[w].yo), F.join, Array.isArray(d) ? d[0] : DOES[d].yo].filter(Boolean).join(' ') + '.', `frame in set ${id}`); }
for (const e of read('content/examples.json').examples) add(e.display, 'examples.json');
const CASES = [...REAL, ...PRACTICE.map((c) => ({ ...c, id: c.id + ', practice' }))]; for (const [i, c] of REAL.entries()) if (c.people.filter((p) => c.answer[p] === PRACTICE[i].answer[p]).length > 1) bad.push(`${c.id}: the practice gives the answer away`);
const made = new Map(), has = (yo, part) => ` ${plain(yo)} `.includes(` ${plain(part)} `);
for (const c of CASES) {
  for (const q of c.clues) {
    const say = (m) => bad.push(`${c.id}: “${q.yo}” ${m}`), where = from.get(N(q.yo)); if (q.yo !== N(q.yo)) say('is not NFC'); q.where = where;
    if (q.made) { if (where) say(`is marked made, but stands in ${where}`); if (!patterns.has(q.made)) say(`names no pattern: ${q.made}`); for (const t of plain(q.yo).split(' ')) if (!taught.has(t)) say(`has a word no class teaches: ${t}`); made.set(q.yo, [q.made, q.en]); } else if (!where) say('stands nowhere and is not marked made');
    for (const w of words(q.yo, GLOSS)) if (!w.en) say(`has no English for ${w.text}`);
    const m = q.mean; if (!m) { if (!q.talk) say('has no meaning'); continue; } for (const t of [...(m.any ?? []), ...(m.not ?? [])]) { if (!SAYS[t] || !has(q.yo, SAYS[t])) say(`does not say ${t}`); if (!c.targets.some((x) => x.tags.includes(t))) say(`speaks of ${t}, which is not there`); }
    if (!!m.not !== has(q.yo, 'mi ò')) say('negative in its words or its meaning only'); if (!!m.before !== has(q.yo, 'níwájú') || !!m.after !== has(q.yo, 'lẹ́yìn')) say('in front of / behind do not match'); const o = m.before ?? m.after; if (o && plain(q.yo) !== plain(`${NAMES[m.who]} wà ${m.before ? 'níwájú' : 'lẹ́yìn'} ${NAMES[o]}`)) say('names other people');
    if (c.phone && !has(q.yo, NAMES[m.who])) say('is about somebody else'); if (!c.phone && !o && q.by !== m.who) say('is said by the wrong person'); }
  const all = solutions(c), near = solutions(c, c.clues, true), same = (a) => c.people.every((p) => a[p] === c.answer[p]); if (all.length !== 1) bad.push(`${c.id}: ${all.length} solutions`); else if (!same(all[0])) bad.push(`${c.id}: the answer written down is not the solution`);
  if (near.length !== 1) bad.push(`${c.id}: ${near.length} solutions when behind means right behind`);
  if (!c.teaching) for (const q of c.clues) if (q.mean && solutions(c, c.clues.filter((x) => x !== q)).length < 2) bad.push(`${c.id}: “${q.yo}” could be left out`);
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
const mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, ROUNDS = 200000;
for (const c of CASES) { let hit = 0; for (let k = 0; k < ROUNDS; k++) { const t = mix(c.targets); if (!broken(c, Object.fromEntries(c.people.map((p, i) => [p, t[i].id]))).length) hit++; } const ways = c.people.reduce((n, _, i) => n * (i + 1), 1); console.log(`${c.id}: one solution, ${c.clues.filter((q) => q.mean).length} clues, right by chance ${(hit / ROUNDS * 100).toFixed(2)}% (1 in ${ways})`); }
if (process.argv.includes('--made')) { for (const [yo, [p, en]] of made) console.log(`made\t${p}\t${yo}\t${en}`); for (const c of CASES) for (const q of c.clues) if (!q.made) console.log(`stands\t${q.where}\t${q.yo}`); }
console.log(`cases ${REAL.length}, each with a practice, sentences ${new Set(CASES.flatMap((c) => c.clues.map((q) => q.yo))).size}, ours for a speaker to check ${made.size}`);
