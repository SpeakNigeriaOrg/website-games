// The teachers' pages about the 91 classes, made from the class files so that they are never out of date: node tools/slides/teach.mjs [--check]
//   teachers/course/         the year on one page          teachers/course/class/?n=12   a page for each class
//   teachers/course/why/     why the classes come in this order   teachers/course/find/      where each word and each kind of sentence comes back
// What the files cannot say themselves stands in notes.mjs (each class) and why.mjs (the text about the order). --check: says when a page is old, and changes nothing.
import fs from 'node:fs';
import { play, tidy, big } from './play.mjs';
import { classes, read, PATTERNS, holds } from './ledger.mjs';
import { NOTES } from './notes.mjs';
const R = new URL('../../dev/games/', import.meta.url), OUT = new URL('teachers/course/', R), { W } = await import(new URL('slides/words.js', R)), { plain } = await import(new URL('slides/ui.js', R)), { fillIn, enIn } = await import(new URL('slides/kinds/talk.js', R)), { WEEKS, GAMES } = await import(new URL('weekly/weeks.js', R));
const C = await classes(), bad = [], nfc = (t) => t.normalize('NFC'), esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------------------------------------------------------------- what each kind of slide is for: [its name when it has no title of its own, what it is for]
const KIND = {
  hello: ['Hello', 'Welcome each child by name. A quick question brings back the last class.'], bye: ['Goodbye', 'Look at the words of today once more, and say goodbye.'], steps: ['Our class', 'How to behave in class.'], cards: ['New words', 'You say it, they say it after you. Then the word in a sentence.'],
  line: ['Say it about yourself', 'Every child says the sentence with something of their own in it.'], film: ['A short film', 'They see what happens and guess what the people say, before you explain anything.'], simon: ['Do what you hear', 'They listen and move. It shows you who has understood, without anybody having to speak.'],
  change: ['Change the sentence', 'One sentence, and pictures that change one part of it. This is where they find out how the sentence works.'], ask: ['Which one is it?', 'Everybody answers at the same time, so you see who knows the new words.'], friends: ['Two children talk', 'One child asks and another one answers.'],
  parrot: ['Is the parrot right?', 'They compare what they see with what they hear, and say yes or no.'], mime: ['Guess what I am doing', 'One child acts a word, the others say it.'], caller: ['One child is the teacher', 'A child gives the orders, so they have to say them clearly.'], from: ['Where are you from?', 'Every child finds their family’s place on the map.'],
  build: ['A word made of other words', 'They guess what two words they know become when they are joined.'], act: ['Say who does what', 'A child chooses a person and an action, and says the sentence.'], windows: ['In which window?', 'Listening: which of the pictures did you say?'], body: ['Touch and say', 'They touch a place on the picture and name it.'],
  sort: ['Two boxes', 'They have to know what each word means to put it in the right box.'], board: ['Three in a row', 'Many words again, quickly, in a game that somebody wins.'], stage: ['Put it on the stage', 'They hear a sentence and build the scene, so they need every word of it.'], coming: ['What is coming', 'They see in pictures what the next words are about.'],
  ours: ['A sentence of my own', 'Every child makes a true sentence, and the class listens to them one by one.'], bubble: ['What do they say?', 'A small scene, and they choose what a Yorùbá child would say.'], song: ['Song', 'Sing it together. The tune of the song helps them remember the words.'], think: ['Under the cloth', 'They practise what to say when they need time, and when they don’t know.'],
  visit: ['Who comes?', 'Hunger, cold and sleep come to visit. This shows them why the sentence is put this way.'], pairs: ['Pairs', 'Find a picture and its words.'], scene: ['A picture full of things', 'They find the new things in the place where they belong.'], torch: ['With a torch', 'It is dark. They look for the thing that you name.'],
  scrub: ['Rub it clean', 'Everybody rubs at once, and says what they are cleaning.'], put: ['Put it somewhere', 'They move a thing, and hear and say where it is.'], seek: ['Hide and find', 'One child knows where it is. The others have to ask, and to listen.'], river: ['Cross the river', 'They remember a few words in the right order.'],
  shop: ['Shopping', 'They hear a list and put the right things in the basket.'], size: ['Pull it bigger', 'The picture grows and shrinks, and the word changes with it.'], likes: ['Do you like it?', 'Everybody shows what they like. Then they say it.'], heard: ['What did the child say?', 'They listen for the small words that turn yes into no.'],
  spell: ['Put it in order', 'They build a word or a sentence from its pieces.'], sky: ['Move the sun', 'The sun moves, and the greeting changes.'], abc: ['The letters', 'Each letter with a word they know.'], beats: ['Clap the pieces', 'They clap a word and see where it can be cut.'], moving: ['Put in ń', 'With ń the picture moves; without it, it is over.'], moment: ['Now, or over?', 'They hear one small sound and know when it happened.'],
  tree: ['Family tree', 'They see who belongs to whom, and say it.'], missing: ['Who has gone?', 'They look, remember, and say who is missing.'], persons: ['Who is it?', 'The light shows who is meant, and the small word changes.'], meant: ['Whom does she mean?', 'They listen for the small word that says who it is.'], season: ['The seasons', 'What the sky and the ground do at each time of the year.'],
  year: ['The year', 'The twelve months, with the weather and the farm.'], birthday: ['Birthdays', 'Every child puts their name on a month.'], months: ['Which month?', 'They listen and touch the month.'], cowries: ['Shells', 'They count, and see how a number is made.'], lay: ['Lay the shells', 'They hear a number and lay down as many.'], sums: ['How is it made?', 'They count what is missing, and see why the number has its name.'],
  riddle: ['Riddles', 'You call, they answer, and then they guess.'] };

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
  const slides = c.slides.map(({ i, kind, title, s }) => { const [name, why] = KIND[kind] ?? (bad.push(`no text for a slide of the kind ${kind}`), ['', '']); return { i, kind, title: title || (s.lead && kind === 'cards' ? '' : '') || name, why, say: sayings(s) }; });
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
  return { n: c.n, title: c.title, day: c.day, can, stuck, skip: skip.map((k) => parseInt(k)), fresh: c.fresh.map((id) => [W[id].yo, W[id].en]), back: c.words.filter((id) => !c.fresh.includes(id)).map((id) => [W[id].yo, W[id].en]), say: first.map(pair), slides: c.slides.map((s) => { const d = C[c.n - 1].slides[s.i - 1].s, talk = c.slides.find((q) => q.kind === 'friends') === s; return { t: s.title, why: s.why + (talk ? ' Give it the most time.' : ''), ...(d.lead ? { lead: d.lead } : {}), ...(d.tell ? { tell: d.tell } : {}), say: s.say.map(pair) }; }), week, ...(set ? { home: { w, ear: set.ear && GAMES[set.ear.split('&')[0]][0], play: GAMES[set.play.split('&')[0]][0], line: home(set.home) } } : {}) };
});

// ---------------------------------------------------------------- where each word and each kind of sentence comes back
const said = all.map((c) => ({ n: c.n, lines: c.slides.filter((s) => !SONG.has(s.kind)).flatMap((s) => s.say).concat(C[c.n - 1].slides.filter((s) => !SONG.has(s.kind)).flatMap((s) => s.lines.filter((l) => !/\[/.test(l.yo) && l.how !== 'word' && / /.test(l.yo)))) }));
export const patterns = PATTERNS.map((p) => { const hits = said.filter((c) => c.lines.some((l) => holds(p, l.yo))), ex = hits[0]?.lines.filter((l) => holds(p, l.yo) && l.en).sort((a, b) => a.yo.length - b.yo.length)[0]; return { id: p[0], yo: p[1], en: p[2], ex: ex ? [big(tidy(ex.yo)), tidy(ex.en)] : null, at: hits.map((c) => c.n) }; }).filter((p) => p.at.length);
/** a word of two letters may be another word too, so only longer ones are looked for inside sentences */
for (const [id, at] of Object.entries(seen)) { const b = bare(W[id].yo); if (b.trim().length > 3) seen[id] = all.filter((c) => at.includes(c.n) || c.text.some((t) => bare(t).includes(b))).map((c) => c.n); }
const key = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const words = Object.entries(seen).map(([id, at]) => [W[id].yo, W[id].en, at]).filter(([yo, en]) => yo && en).sort((a, b) => key(a[0]).localeCompare(key(b[0])));

// ---------------------------------------------------------------- the pages
const star = (t) => esc(t).replace(/\*([^*]+)\*/g, '<b lang="yo">$1</b>'), first = (id) => patterns.find((p) => p.id === id)?.at[0] ?? (bad.push(`no kind of sentence called ${id}`), 0);
const head = (title, up, css = '../page.css') => `<!doctype html>\n<html lang="en"><head>\n<!-- made by tools/slides/teach.mjs: change the words there, in notes.mjs or in why.mjs -->\n<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><link rel="icon" href="data:,"><link rel="stylesheet" href="${up}../slides/letters.css"><link rel="stylesheet" href="${css}"></head>\n<body>\n`;
const files = {};
files['plan.json'] = JSON.stringify({ classes: pages, patterns, words });
const { MONTHS, WHY } = await import('./why.mjs');
{ const tools = { cls: (n) => `<a href="../class/?n=${n}">class ${n}</a>`, first, patterns, star, all, W, seen, words, joins: C.flatMap((c) => c.slides.filter((s) => s.kind === 'build').flatMap((s) => [s.s, ...(s.s.then ?? [])])).length, count: (k) => C.flatMap((c) => c.slides).filter((s) => s.kind === k).length, checked };
  files['why/index.html'] = head('Why the classes come in this order', '../../') + WHY(tools) + '\n</body></html>\n'; }
const month = (m, i) => { const from = i * 8 + 1, to = Math.min(91, from + 7), [title, yo, en] = m; checked(to, `*${yo}*`, `why.mjs, month ${i + 1}`); return `<section><h2><small>${i < 11 ? 'Month ' + (i + 1) : 'The last classes'}</small> ${esc(title)}</h2><p><b lang="yo">${esc(yo)}</b> ${esc(en)}</p><ol>${all.slice(from - 1, to).map((c) => `<li class="${c.day}"><a href="class/?n=${c.n}"><i>${c.n}</i> ${esc(c.title)}</a></li>`).join('')}</ol></section>`; };
files['index.html'] = head('The year on one page', '../', 'page.css') + `<p class="top"><a href="../">For teachers</a> <a href="../guide/">How to teach a live class</a></p>
<h1>The year on one page</h1>
<p>91 classes of 30 minutes, two a week, for about ten children of eight. Under each month is something the children can say by the end of it. Touch a class to prepare it: that takes about three minutes.</p>
<p class="key"><span class="standard">Teaching day: new words</span> <span class="game">Game day: the same words again</span> <span class="talk">Conversation day: nothing new</span></p>
<p class="ways"><a href="why/">Why the classes come in this order</a> <a href="find/">Find a word or a sentence</a></p>
<main class="year">${MONTHS.map(month).join('')}</main>
</body></html>
`;
files['class/index.html'] = head('Prepare a class', '../../') + `<p class="top"><a href="../">The year on one page</a> <a href="../../guide/">How to teach a live class</a></p>\n<main id="main"></main>\n<script type="module" src="../class.js"></script>\n</body></html>\n`;
files['find/index.html'] = head('Find a word or a sentence', '../../') + `<p class="top"><a href="../">The year on one page</a></p>\n<h1>Where does it come back?</h1>\n<p>Look for a word or a kind of sentence, and see the classes in which the children meet it. You can write without marks, in Yorùbá or in English.</p>\n<input id="q" type="search" placeholder="aja, dog, because …" aria-label="Look for a word or a sentence" autocomplete="off">\n<main id="main"></main>\n<script type="module" src="../find.js"></script>\n</body></html>\n`;
if (bad.length) { console.log(bad.join('\n')); process.exit(1); }
if (process.argv.includes('--check')) { const old = Object.keys(files).filter((f) => !fs.existsSync(new URL(f, OUT)) || fs.readFileSync(new URL(f, OUT), 'utf8') !== files[f]); if (old.length) { console.log('the teachers’ pages are old: run node tools/slides/teach.mjs (' + old.join(', ') + ')'); process.exit(1); } console.log('the teachers’ pages agree with the classes'); }
else { for (const f in files) { fs.mkdirSync(new URL('./', new URL(f, OUT)), { recursive: true }); fs.writeFileSync(new URL(f, OUT), files[f]); } console.log(`91 classes, ${words.length} words, ${patterns.length} kinds of sentence; plan.json ${Math.round(files['plan.json'].length / 1024)} KB`); }
