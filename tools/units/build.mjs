// Checks the practice sets (dev/games/units/sets.js) and writes dev/games/units/sets.json: every sentence with where it stands, the class by which children know all of it, and its recording.
// It stops when a sentence stands nowhere and is not marked as ours, when a pattern or a lesson does not exist, or when a set promises homework too early.
//   node tools/units/build.mjs [--check] [--list]
import fs from 'node:fs';
import { SETS, WHO, DOES } from '../../dev/games/units/sets.js';
import { W } from '../../dev/games/slides/words.js';
import { bankOf } from '../bank/lookup.mjs';
const G = new URL('../../dev/games/', import.meta.url).pathname, read = (f) => JSON.parse(fs.readFileSync(G + f, 'utf8')), plan = read('teachers/course/plan.json'), kit = new Map(read('content/content.json').words.map((w) => [w.id, w])), bad = [];
const plain = (t) => t.normalize('NFC').toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{M}\s-]/gu, ' ').replace(/\s+/g, ' ').trim(), patterns = new Map(plan.patterns.map((p) => [p.id, p]));
const said = new Map(), token = new Map(), first = (m, k, n) => { if (!m.has(k) || m.get(k) > n) m.set(k, n); };
for (const c of plan.classes) { for (const s of c.say) { first(said, plain(s[0]), c.n); for (const t of plain(s[0]).split(' ')) first(token, t, c.n); } for (const f of c.fresh) { first(said, plain(f[0]), c.n); for (const t of plain(f[0]).split(' ')) first(token, t, c.n); } }
for (const c of plan.classes) for (const l of c.slides ?? []) for (const [yo] of l.say ?? []) if (!said.has(plain(yo))) said.set(plain(yo), c.n); // a sentence of one slide counts too, when it is not one of the main sentences of its class
const heard = new Map(); for (const e of read('content/examples.json').examples) if (e.releaseOk && !e.captureFault && !e.checks?.length && !heard.has(plain(e.display))) heard.set(plain(e.display), e);
/** What it sounds like: our own recording, else one from the bank */
const sound = (h, yo, long) => { const b = h ? { audio: 'content/' + h.audio, s: h.durationS } : bankOf(yo); return b ? { audio: b.audio, ...(long ? { s: b.s } : {}) } : {}; };
const lessons = new Map(), lesson = (p) => { if (!lessons.has(p)) { const f = `${G}yoruba/${p}/index.html`; lessons.set(p, fs.existsSync(f) ? ` ${plain(fs.readFileSync(f, 'utf8'))} ` : null); } return lessons.get(p); };
/** The class by which children have met every word of it and its pattern; null when a word never comes */
const known = (yo, pattern) => { let n = patterns.get(pattern)?.at[0] ?? 1; for (const t of plain(yo).split(' ')) { if (!token.has(t)) return null; n = Math.max(n, token.get(t)); } return n; };
const weekly = new Map(read('weekly/words.json').weeks.flatMap((w) => w.words).filter((w) => w.audio && !w.cut).map((w) => [w.id, w])), art = (n, why) => { if (!fs.existsSync(`${G}slides/art/${n}.webp`)) bad.push(`${why}: no picture ${n}`); return `slides/art/${n}.webp`; };
const cap = (t) => t[0].toUpperCase() + t.slice(1), out = {}, ours = [];
for (const [id, S] of Object.entries(SETS)) {
  const page = S.lesson && lesson(S.lesson[0]); if (S.lesson && !page) bad.push(`${id}: no lesson ${S.lesson[0]}`); for (const p of S.patterns) if (!patterns.has(p)) bad.push(`${id}: no pattern ${p}`); for (const k of S.kit ?? []) if (!kit.get(k)?.audio) bad.push(`${id}: no recording of ${k}`);
  const ids = new Set(S.lines.map((l) => l[2]?.id).filter(Boolean)), lines = S.lines.map(([yo, en, o = {}]) => { const k = plain(yo), h = heard.get(k), n = said.get(k) ?? null, inLesson = !!page?.includes(` ${k} `); if (o.ask && !ids.has(o.ask)) bad.push(`${id}: “${yo}” answers ${o.ask}, which is not there`);
    if (!n && !h && !inLesson && !o.made) bad.push(`${id}: “${yo}” stands nowhere. If it is ours, say which pattern it follows`); if (o.made) { if (!patterns.has(o.made)) bad.push(`${id}: no pattern ${o.made}`); ours.push([yo, en, id]); } if (o.like && !patterns.has(o.like)) bad.push(`${id}: no pattern ${o.like}`);
    return { ...o, ...(o.pic ? { pic: art(o.pic, id) } : {}), yo, en, class: o.like || o.made ? Math.min(n ?? 999, known(yo, o.like ?? o.made) ?? 999) % 999 || null : n, ...(inLesson ? { lesson: true } : {}), ...sound(h, yo, true) }; });
  const frames = (S.frames ?? []).flatMap((F) => { if (!patterns.has(F.pattern)) bad.push(`${id}: no pattern ${F.pattern}`); return F.who.flatMap((w) => F.does.map((d) => { const A = WHO[w], D = Array.isArray(d) ? { yo: d[0], en: d[1] } : DOES[d]; if (!A || !D) { bad.push(`${id}: no ${w} or ${d}`); return null; }
    const yo = [cap(A.yo), F.join, D.yo].filter(Boolean).join(' ') + '.', k = plain(yo), n = said.get(k) ?? null, h = heard.get(k), c = n ?? known(yo, F.pattern); if (c === null) bad.push(`${id}: “${yo}” has a word that no class teaches`); if (!n && !h) ours.push([yo, `${cap(A.en)} is ${D.en}.`, id]); const pic = A.act === 'child' && D.act ? { pic: art(`one-${D.act}-child`, id) } : {}; return { ...pic, yo, en: `${cap(A.en)} is ${D.en}.`, who: w, does: Array.isArray(d) ? d[0] : d, class: c, ...sound(h, yo) }; })); }).filter(Boolean);
  const words = (S.words ?? []).map((w) => { const o = W[w]; if (!o?.draw) { bad.push(`${id}: no word with a picture ${w}`); return null; } const c = plan.classes.find((k) => k.fresh.some((f) => plain(f[0]) === plain(o.yo)))?.n ?? null, h = weekly.get(w); if (!c) bad.push(`${id}: no class teaches ${o.yo}`); return { id: w, yo: o.yo, en: o.en, pic: art(o.draw, id), class: c, ...sound(h, o.yo) }; }).filter(Boolean);
  if (S.words && words.filter((w) => w.class <= S.from).length < 4) bad.push(`${id}: only ${words.filter((w) => w.class <= S.from).length} words are known by class ${S.from}`);
  const ready = [...lines, ...frames].filter((l) => l.class && l.class <= S.from).length; if (S.lines.length && ready < 3) bad.push(`${id}: only ${ready} sentences are known by class ${S.from}`);
  out[id] = { name: S.name, from: S.from, lesson: S.lesson ?? null, patterns: S.patterns, lines, frames, words, kit: S.kit ?? [] };
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
const text = JSON.stringify(out) + '\n', F = G + 'units/sets.json'; if (process.argv.includes('--check')) { if (!fs.existsSync(F) || fs.readFileSync(F, 'utf8') !== text) { console.error('units/sets.json is out of date: node tools/units/build.mjs'); process.exit(1); } } else fs.writeFileSync(F, text);
if (process.argv.includes('--list')) for (const [id, s] of Object.entries(out)) { console.log(`\n${id} (from class ${s.from})`); for (const l of s.lines) console.log(`  ${l.class ?? '–'}\t${l.audio ? 'heard' : 'read '}\t${l.lesson ? 'lesson' : ''}\t${l.yo}`); }
if (process.argv.includes('--ours')) for (const o of ours) console.log(o.join('\t'));
console.log(`sets ${Object.keys(out).length}, sentences ${Object.values(out).reduce((n, s) => n + s.lines.length, 0)}, put together ${Object.values(out).reduce((n, s) => n + s.frames.length, 0)} (${ours.length} for a speaker to check)`);
