// The teachers' pages about the 91 classes, made from the class files so that they are never out of date: node tools/slides/teach.mjs [--check]
//   teachers/course/         the twelve units in one table   teachers/course/patterns/  the chart of the sentence patterns   teachers/course/class/?n=12   the lesson plan of a class
//   teachers/course/why/     how the course works   teachers/course/find/      where each word and each kind of sentence comes back
// What the files cannot say themselves stands in notes.mjs (each class) and why.mjs (the text about the order). --check: says when a page is old, and changes nothing.
import fs from 'node:fs';
import { play, tidy, big } from './play.mjs';
import { classes, read } from './ledger.mjs';
import { NOTES } from './notes.mjs';
import { goalOf } from './goals.mjs';
import { patterns as patternsOf, table, chart, stageOf, whoOf, UNITS } from './glance.mjs';
const R = new URL('../../dev/games/', import.meta.url), OUT = new URL('teachers/course/', R), { W } = await import(new URL('slides/words.js', R)), { plain } = await import(new URL('slides/ui.js', R)), { fillIn, enIn } = await import(new URL('slides/kinds/talk.js', R)), { WEEKS, GAMES } = await import(new URL('weekly/weeks.js', R));
const C = await classes(), bad = [], nfc = (t) => t.normalize('NFC'), esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------------------------------------------------------------- the name of a slide that has no title of its own; what it is for is written by goals.mjs
const KIND = {
  hello: 'Hello', bye: 'Goodbye', steps: 'Our class', cards: 'New words',
  line: 'Say it about yourself', film: 'A short film', simon: 'Do what you hear',
  change: 'Change the sentence', ask: 'Which one is it?', friends: 'Two children talk',
  parrot: 'Is the parrot right?', mime: 'Guess what I am doing', caller: 'One child is the teacher', from: 'Where are you from?',
  build: 'A word made of other words', act: 'Say who does what', windows: 'In which window?', body: 'Touch and say',
  sort: 'Two boxes', board: 'Three in a row', stage: 'Put it on the stage', coming: 'What is coming',
  ours: 'A sentence of my own', bubble: 'What do they say?', song: 'Song', think: 'Under the cloth',
  visit: 'Who comes?', pairs: 'Pairs', scene: 'A picture full of things', torch: 'With a torch',
  scrub: 'Rub it clean', put: 'Put it somewhere', seek: 'Hide and find', river: 'Cross the river',
  shop: 'Shopping', size: 'Pull it bigger', likes: 'Do you like it?', heard: 'What did the child say?',
  spell: 'Put it in order', sky: 'Move the sun', abc: 'The letters', beats: 'Clap the pieces', moving: 'Put in ń', moment: 'Now, or over?',
  tree: 'Family tree', missing: 'Who has gone?', persons: 'Who is it?', meant: 'Whom does she mean?', season: 'The seasons',
  year: 'The year', birthday: 'Birthdays', months: 'Which month?', cowries: 'Shells', lay: 'Lay the shells', sums: 'How is it made?',
  riddle: 'Riddles' };

// ---------------------------------------------------------------- the sentences of a slide, whole, as somebody says them
/** 1 what the class is built on, 2 other sentences: the page of a class shows the first ones first */
function sayings(s) {
  const out = [], add = (yo, en, ask, top) => { yo = big(tidy(yo)); if (/ /.test(yo) && !out.some((o) => o.yo === yo)) out.push({ yo, en: big(tidy(en ?? '')), ask: !!ask, top }); }, r = Array.isArray(s.r) ? s.r[0] : undefined;
  if (s.kind === 'friends') { for (const d of s.asks ? s.asks.map((a) => ({ ...s, ...a })) : [s]) { const c = { r: d.r?.[0], p: [d.p?.[0]], name: 'Adé' }; add(plain(fillIn(d.q, c)), enIn(d.qEn, c, d.en), true, 1); if (d.p) { const [l, en] = d.own?.[d.p[0]] ?? [d.line, d.lineEn]; add(plain(fillIn(l, c)), enIn(en, c, d.en), false, 1); } else for (const a of d.answers) add(plain(fillIn(a.yo, c)), enIn(a.en, c, d.en), false, 1); } return out; }
  if (s.kind === 'cards') for (const l of read(s).lines) if (l.how === 's' && l.en) add(l.yo, l.en, false, 1);
  if (s.kind === 'line') for (const l of read(s).lines) if (l.how === 'line') add(l.yo, l.en, false, 1);
  if (s.kind === 'ours') { const c = { p: s.rows.map((l) => l[0]), name: 'Adé' }; if (s.q) add(plain(fillIn(s.q, c)), enIn(s.qEn, c, s.en), true, 1); add(plain(fillIn(s.line, c)), enIn(s.lineEn, c, s.en), false, 1); return out; }
  if (s.kind === 'caller') { const c = { r, p: [r], name: 'Adé' }; add(plain(fillIn(s.line, c)), enIn(s.lineEn, c, s.en), false, 1); return out; }
  for (const { yo, en, ask } of play(s).says) if (!['ask', 'bye', 'riddle', 'song', 'river', 'missing', 'beats', 'abc', 'build', 'sums', 'cowries', 'lay', 'months', 'board', 'hello', 'think'].includes(s.kind) && !/·|\?.*\(/.test(yo)) add(/[.!?…]$/.test(yo) ? yo : / (wà|ń|ni) |^(Mo|Ó|Fi|Ẹ) /iu.test(yo) ? yo + '.' : '', (en ?? '').replace(/ \((not )?true\)$/, ''), ask, ['line', 'change', 'visit', 'put', 'seek', 'cards', 'likes'].includes(s.kind) ? 1 : 2);
  return out;
}
const seen = {}, DAY = { standard: 'Teaching day', game: 'Game day', talk: 'Conversation day' }, SONG = new Set(['song', 'hello']);
const all = C.map((c) => {
  const words = [...new Set(c.slides.flatMap((s) => s.words))].filter((id) => W[id]?.yo), fresh = words.filter((id) => !seen[id]); for (const id of words) (seen[id] ??= []).push(c.n);
  const slides = c.slides.map(({ i, kind, title, s }) => { const say = sayings(s), why = goalOf(s, { W, say, n: c.n, fresh: new Set(fresh) }); if (!KIND[kind] || !why || /undefined|\*\*|\(\)|“”|example[:,] ?\.|[:,] \./.test(why)) bad.push(`goals.mjs: nothing good for ${c.n}/${i} ${kind}: ${why}`); return { i, kind, title: title || KIND[kind], why: why ?? '', say }; });
  return { n: c.n, title: c.title, day: c.day, words, fresh, slides, text: c.slides.flatMap((s) => [...s.lines.map((l) => l.yo), ...play(s.s).says.map((l) => l.yo), ...sayings(s.s).map((l) => l.yo), ...s.words.map((w) => W[w].yo), ...(s.s.words ?? []).map((w) => (typeof w === 'string' ? W[w]?.yo : W[w.w]?.yo) ?? '')]) };
});
/** Yorùbá in the notes is checked against what is really said up to that class */
const bare = (t) => ' ' + nfc(t).toLowerCase().replace(/[^\p{L}\p{M}\- ]/gu, ' ').replace(/ +/g, ' ').trim() + ' ', until = []; { let t = ''; for (const c of all) until[c.n] = t += ' | ' + c.text.map(bare).join('|'); }
const OWN = new Set(['ń', 'mí', 'mi', 'ti', 'ò', 'o', 'ó', 'fóònù', 'ọwọ́', 'ẹ'].map(nfc)), GOOD = /^(imú ni|pupa aṣọ|bàbá ìwé|oní|má|ti|fẹ́|kọ|ẹ|ó lè|kò lè|láti máa|mo máa ń|máa ń|fọ|mi dà|ó|o|yẹn)$/iu;
export const checked = (n, text, where) => { for (const [, y] of text.matchAll(/\*([^*]+)\*/g)) for (const p of nfc(y).split('…')) { const b = bare(p).trim(); if (b && !OWN.has(b) && !GOOD.test(b) && !until[n].includes(' ' + b + ' ') && !until[n].includes(' ' + b.replace(/ (?=ni$)/, ' ') + ' ')) bad.push(`${where}: “${p.trim()}” is not said up to class ${n}`); } return text; };

const weekOf = (n) => n === 91 ? 46 : n % 2 ? null : n / 2, home = (t) => t.replace(/\{(q:)?(\w+)\}/g, (_, q, id) => `*${W[id].yo}${q ? '?' : ''}*`);
const pages = all.map((c) => {
  const [can, stuck, skip = []] = NOTES[c.n] ?? (bad.push(`notes.mjs has nothing about class ${c.n}`), ['', '']); checked(c.n, can + ' ' + stuck, `notes.mjs ${c.n}`);
  for (const k of skip) if (c.slides[parseInt(k) - 1]?.kind !== k.replace(/^\d+/, '')) bad.push(`notes.mjs ${c.n}: slide ${k} is now ${c.slides[parseInt(k) - 1]?.kind}`);
  const old = all[c.n - 3], w = weekOf(c.n), set = w !== null && WEEKS[w], every = c.slides.flatMap((s) => s.say), first = []; for (const top of [1, 2]) for (const s of c.slides) for (const o of s.say.filter((q) => q.top === top).slice(0, { friends: 6, cards: 3, change: 1 }[s.kind] ?? 2)) if (first.length < 10 && !first.some((q) => q.yo === o.yo)) first.push(o); const order = new Map(every.map((o, i) => [o.yo, i])); first.sort((a, b) => order.get(a.yo) - order.get(b.yo));
  const pair = (o) => [o.yo, o.en, ...(o.ask ? [1] : [])];
  let week = null; if (old) { const q = old.slides.flatMap((s) => (s.kind === 'friends' ? [s] : [])).map((s) => ({ s, q: s.say.find((o) => o.ask), a: s.say.find((o) => !o.ask) })).filter((x) => x.q && x.a && !/orúkọ/i.test(x.q.yo)).at(-1), ws = (old.fresh.length >= 3 ? old.fresh : old.words).filter((id) => !/[ …]/.test(W[id].yo) && W[id].en), pick = [0, .5, .99].map((f) => ws[Math.floor(f * ws.length)]).filter((x, i, l) => x && l.indexOf(x) === i); week = { n: old.n, title: old.title, words: pick.map((id) => [W[id].yo, W[id].en]), ...(q ? { q: pair(q.q), a: pair(q.a), i: q.s.i } : {}) }; }
  return { n: c.n, title: c.title, day: c.day, can, stuck, skip: skip.map((k) => parseInt(k)), fresh: c.fresh.map((id) => [W[id].yo, W[id].en]), back: c.words.filter((id) => !c.fresh.includes(id)).map((id) => [W[id].yo, W[id].en]), say: first.map(pair), slides: c.slides.map((s) => { const d = C[c.n - 1].slides[s.i - 1].s, talk = c.slides.find((q) => q.kind === 'friends') === s; return { t: s.title, st: stageOf(s.kind), who: whoOf(s.kind), why: s.why + (talk ? ' Give this slide the most time.' : ''), ...(d.lead ? { lead: d.lead } : {}), ...(d.tell ? { tell: d.tell } : {}), say: s.say.map(pair) }; }), week, ...(set ? { home: { w, ear: set.ear && GAMES[set.ear.split('&')[0]][0], play: GAMES[set.play.split('&')[0]][0], line: home(set.home) } } : {}) };
});

// ---------------------------------------------------------------- where each word and each kind of sentence comes back
const said = all.map((c) => ({ n: c.n, lines: c.slides.filter((s) => !SONG.has(s.kind)).flatMap((s) => s.say).concat(C[c.n - 1].slides.filter((s) => !SONG.has(s.kind)).flatMap((s) => s.lines.filter((l) => !/\[/.test(l.yo) && l.how !== 'word' && / /.test(l.yo)))) }));
/** a word of two letters may be another word too, so only longer ones are looked for inside sentences */
for (const [id, at] of Object.entries(seen)) { const b = bare(W[id].yo); if (b.trim().length > 3) seen[id] = all.filter((c) => at.includes(c.n) || c.text.some((t) => bare(t).includes(b))).map((c) => c.n); }
const P = await patternsOf(C, pages), patterns = P.all.map(({ f, at }) => ({ id: f.id, yo: f.show.replace(/\{[^}]+\}/g, '…').replace(/…\./, '…'), en: f.en, ex: null, at })); for (const c of pages) c.pats = P.inClass(c.n);
const key = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const words = Object.entries(seen).map(([id, at]) => [W[id].yo, W[id].en, at]).filter(([yo, en]) => yo && en).sort((a, b) => key(a[0]).localeCompare(key(b[0])));

// ---------------------------------------------------------------- the pages
const star = (t) => esc(t).replace(/\*([^*]+)\*/g, '<b lang="yo">$1</b>'), first = (id) => patterns.find((p) => p.id === id)?.at[0] ?? (bad.push(`no kind of sentence called ${id}`), 0);
const head = (title, up, css = '../page.css') => `<!doctype html>\n<html lang="en"><head>\n<!-- made by tools/slides/teach.mjs: change the words there, in notes.mjs or in why.mjs -->\n<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><link rel="icon" href="data:,"><link rel="stylesheet" href="${up}../slides/letters.css"><link rel="stylesheet" href="${css}"></head>\n<body>\n`;
const files = {};
files['plan.json'] = JSON.stringify({ units: UNITS.map(([t]) => t), classes: pages, patterns, words });
const { WHY } = await import('./why.mjs');
{ const tools = { cls: (n) => `<a href="../class/?n=${n}">class ${n}</a>`, first, patterns, star, all, W, seen, words, joins: C.flatMap((c) => c.slides.filter((s) => s.kind === 'build').flatMap((s) => [s.s, ...(s.s.then ?? [])])).length, count: (k) => C.flatMap((c) => c.slides).filter((s) => s.kind === k).length, checked };
  files['why/index.html'] = head('How the course works', '../../') + WHY(tools) + '\n</body></html>\n'; }
files['index.html'] = head('The curriculum at a glance', '../', 'page.css') + table({ P, pages, words });
files['patterns/index.html'] = head('The sentence patterns', '../../') + chart({ P, pages });
files['class/index.html'] = head('Prepare a class', '../../') + `<p class="top"><a href="../">The curriculum at a glance</a> <a href="../../guide/">How to teach a live class</a></p>\n<main id="main"></main>\n<script type="module" src="../class.js"></script>\n</body></html>\n`;
files['find/index.html'] = head('Find a word or a sentence', '../../') + `<p class="top"><a href="../">The curriculum at a glance</a></p>\n<h1>Where does it come back?</h1>\n<p>Look for a word or a kind of sentence, and see the classes in which the children meet it. You can write without marks, in Yorùbá or in English.</p>\n<input id="q" type="search" placeholder="aja, dog, because …" aria-label="Look for a word or a sentence" autocomplete="off">\n<main id="main"></main>\n<script type="module" src="../find.js"></script>\n</body></html>\n`;
if (bad.length) { console.log(bad.join('\n')); process.exit(1); }
if (process.argv.includes('--check')) { const old = Object.keys(files).filter((f) => !fs.existsSync(new URL(f, OUT)) || fs.readFileSync(new URL(f, OUT), 'utf8') !== files[f]); if (old.length) { console.log('the teachers’ pages are old: run node tools/slides/teach.mjs (' + old.join(', ') + ')'); process.exit(1); } console.log('the teachers’ pages agree with the classes'); }
else { for (const f in files) { fs.mkdirSync(new URL('./', new URL(f, OUT)), { recursive: true }); fs.writeFileSync(new URL(f, OUT), files[f]); } console.log(`91 classes, ${words.length} words, ${patterns.length} kinds of sentence; plan.json ${Math.round(files['plan.json'].length / 1024)} KB`); }
