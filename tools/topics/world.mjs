// The large topics that are made of parts (dev/games/topics/<topic>.js, such as food.js): finds every word, sentence, picture and recording they name and writes <topic>.json, which world.js shows.
// It stops when a word or a sentence has no source, a picture or a page is not there, or a game cannot use the words that it is sent.
//   node tools/topics/world.mjs [--check] [--list]
// In the data a word or a sentence is one of
//   'k:<id>'  a recorded word of the kit       'w:<id>'  a word of the classes (slides/words.js)       'x:<first 8 letters of the id>'  a recorded sentence (content/examples.json)
//   [Yorùbá, English, { pic, src, note }]      written out. It has to stand in the classes, the sets or the recordings; if it does not, src says where it comes from
//   any of the first three can also be [that, English, { … }] when the English or the picture should be another one
import fs from 'node:fs';
import { GAMES } from '../../dev/games/topics/games.js';
import { W } from '../../dev/games/slides/words.js';
import { bankOf } from '../bank/lookup.mjs';
const G = new URL('../../dev/games/', import.meta.url).pathname, read = (f) => JSON.parse(fs.readFileSync(G + f, 'utf8')), kit = new Map(read('content/content.json').words.map((w) => [w.id, w])), plan = read('teachers/course/plan.json'), bad = [], there = (f) => fs.existsSync(G + f);
const plain = (t) => t.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\s-]/gu, ' ').replace(/\s+/g, ' ').trim(), short = (t) => t.split(/[,;(]/)[0].replace(/^An? /, '').trim();
const ex = read('content/examples.json').examples.filter((e) => e.releaseOk), fine = (e) => !e.captureFault && !e.checks?.length, heard = new Map(), stands = new Set(); for (const e of ex) { stands.add(plain(e.display)); if (fine(e) && !heard.has(plain(e.display))) heard.set(plain(e.display), e); }
const word = new Map([...kit.values()].filter((w) => w.audio).map((w) => [plain(w.display), w])); for (const c of plan.classes) for (const s of [...c.say, ...c.fresh]) stands.add(plain(s[0])); for (const w of Object.values(W)) stands.add(plain(w.yo)); for (const S of Object.values(read('units/sets.json'))) for (const l of [...S.lines, ...S.frames]) stands.add(plain(l.yo));
const art = (n, why) => { const f = n.includes('/') ? n : `slides/art/${n}.webp`; if (!there(f)) bad.push(`${why}: no picture ${n}`); return f; };
function find(ref, why) {
  let [id, en, o = {}] = Array.isArray(ref) ? ref : [ref], r; const key = id.slice(2);
  if (id.startsWith('k:')) { const w = kit.get(key); if (!w) { bad.push(`${why}: no kit word ${key}`); return null; } r = { yo: w.display, en: short(w.gloss ?? ''), audio: w.audio && 'content/' + w.audio, pic: w.image && 'content/' + w.image }; }
  else if (id.startsWith('w:')) { const w = W[key]; if (!w) { bad.push(`${why}: no class word ${key}`); return null; } const h = word.get(plain(w.yo)); r = { yo: w.yo, en: w.en, pic: w.draw && `slides/art/${w.draw}.webp`, audio: h && 'content/' + h.audio }; }
  else if (id.startsWith('x:')) { const e = ex.find((x) => x.id.startsWith(key)); if (!e) { bad.push(`${why}: no recorded sentence ${key}`); return null; } if (!fine(e)) bad.push(`${why}: the recording of ${key} has a fault`); r = { yo: e.display, en: e.gloss ?? e.en, audio: 'content/' + e.audio }; }
  else { const k = plain(id), h = heard.get(k) ?? word.get(k); if (!stands.has(k) && !h && !o.src) bad.push(`${why}: “${id}” stands nowhere and has no src`); r = { yo: id, en, audio: h && 'content/' + h.audio, src: o.src }; }
  if (!r.audio) r.audio = bankOf(r.yo)?.audio; if (en) r.en = en; if (!r.en) bad.push(`${why}: no English for ${r.yo}`); if (o.pic) r.pic = art(o.pic, why); else if (o.pic === null) delete r.pic; if (r.pic && !there(r.pic)) delete r.pic; if (o.note) r.note = o.note; r.yo = r.yo.normalize('NFC'); return Object.fromEntries(Object.entries(r).filter(([, v]) => v));
}
const check = process.argv.includes('--check');
for (const id of ['food']) {
  const T = (await import(`${G}topics/${id}.js`)).default, all = new Map(), met = new Map(), ids = new Set(T.parts.map((p) => p.id));
  const use = (ref, why, part) => { const r = find(ref, why); if (r) { all.set(r.yo, r); if (part) (met.get(r.yo) ?? met.set(r.yo, []).get(r.yo)).push(part); } return r; };
  const reads = (l, why) => { for (const [h] of l ?? []) { const [p, a] = h.split('#'), f = p.replace(/\?.*/, '') + 'index.html'; if (!there(f)) bad.push(`${why}: no page ${h}`); else if (a && !fs.readFileSync(G + f, 'utf8').includes(`id="${a}"`)) bad.push(`${why}: no place ${h}`); } };
  // a body is a row of texts, { words } as cards, { lines } as rows, and { steps } as a numbered list
  const body = (B, why, part) => B.map((b) => { if (typeof b === 'string' || b.steps) return b; const k = b.words ? 'words' : 'lines'; return { [k]: b[k].map((w) => use(w, why, part)) }; });
  const parts = T.parts.map((p) => { const before = new Set(all.keys()), own = new Set(); for (const [g, , s = {}] of p.play ?? []) { if (!GAMES[g]) bad.push(`${p.id}: nothing written about the game ${g}`); for (const w of s.words ?? []) if (!kit.get(w)?.audio) bad.push(`${p.id}: ${g} gets ${w}, which has no recording`); } reads(p.read, p.id);
    const q = { ...p, pic: p.pic && art(p.pic, p.id), blocks: p.blocks.map((b) => ({ ...b, pic: b.pic && art(b.pic, p.id), body: body(b.body, `${p.id}, ${b.h ?? ''}`, p.id) })) }; for (const b of q.blocks) for (const x of b.body) for (const w of x.words ?? x.lines ?? []) own.add(w.yo); q.count = own.size; q.heard = [...own].filter((yo) => all.get(yo).audio).length; return q; });
  const start = T.start?.map((w) => use(w, 'start')), groups = T.groups.map((g) => { for (const p of g.parts) if (!ids.has(p)) bad.push(`${g.h}: no part ${p}`); return { ...g, teach: g.teach && { ...g.teach, body: body(g.teach.body, g.teach.h) } }; }); for (const p of ids) if (!T.groups.some((g) => g.parts.includes(p))) bad.push(`${p} is in no group`); for (const b of T.end ?? []) reads(b.read, b.h);
  // the list of all the words: what stands in a part is named by its Yorùbá only, and nothing may be missing or stand there twice
  const listed = new Set(), list = T.list.map(([h, l]) => [h, l.map((w) => { const r = typeof w === 'string' && all.get(w.normalize('NFC')) || use(w, `list, ${h}`); if (!r) return null; if (listed.has(r.yo)) bad.push(`${r.yo} is in the list twice`); listed.add(r.yo); return { yo: r.yo, en: r.en, audio: r.audio, pic: r.pic, in: [...new Set(met.get(r.yo) ?? [])] }; })]); for (const yo of met.keys()) if (!listed.has(yo)) bad.push(`${yo} is in ${met.get(yo)[0]} but not in the list`);
  // everything said in [brackets|like this] or *like this* inside the texts has a source too. What has a recording can be heard there
  const said = new Map([...all.values()].map((w) => [plain(w.yo), w])), named = new Set(Object.keys(T.sources ?? {}).map(plain)), say = {}; for (const [, a, b] of JSON.stringify([T.lead, T.groups, T.parts]).matchAll(/\[([^|\]"]+)\|[^\]"]+\]|\*([^*"]+)\*/g)) { const yo = a ?? b, k = plain(yo), s = said.get(k), h = heard.get(k) ?? word.get(k), sound = s?.audio ?? (h && 'content/' + h.audio) ?? bankOf(yo)?.audio; if (sound) say[yo] = sound; else if (!s && !stands.has(k) && !named.has(k)) bad.push(`${id}: “${yo}” in a text stands nowhere. Say where it comes from in sources`); }
  const out = { name: T.name, lead: T.lead, start, groups, end: T.end, parts, list, say, count: listed.size, heard: list.flatMap(([, l]) => l).filter((w) => w?.audio).length };
  if (bad.length) { console.error([...new Set(bad)].join('\n')); process.exit(1); } const text = JSON.stringify(out) + '\n', F = `${G}topics/${id}.json`; if (check) { if (!there(`topics/${id}.json`) || fs.readFileSync(F, 'utf8') !== text) { console.error(`topics/${id}.json is out of date: node tools/topics/world.mjs`); process.exit(1); } } else fs.writeFileSync(F, text);
  if (process.argv.includes('--list')) for (const w of all.values()) if (!w.audio) console.log(`to record\t${w.yo}\t${w.en}\t${w.src ?? ''}`); console.log(`${id}: ${out.parts.length} parts, ${out.count} words and sentences, ${out.heard} of them heard`);
}
