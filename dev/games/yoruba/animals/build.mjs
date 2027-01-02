// Makes animals.json and index.html from the kit, so that the page loads neither the kit nor the sentence file.
//   node dev/games/yoruba/animals/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/animals/build.mjs --check    writes nothing; fails if either file is out of date
// Every Yorùbá form, sentence and recording below comes from the kit by id. None is typed here.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { choose } from '../../engine/recording.js';
const WALL = [['dog', 'aja_dog', 'dog', '3ae3aaca'], ['hen', 'adiye_chicken', 'chicken'], ['cow', 'maluu_cow', 'cow', '86431366'], ['tortoise', 'ijapa_tortoise', 'tortoise']]; // painted; the last item is its sentence
const MORE = [['elede_pig', 'pig'], ['esin_horse', 'horse'], ['ketekete_donkey', 'donkey'], ['pepeye_duck', 'duck'], ['eye_bird', 'bird'], ['ejo_snake', 'snake'], ['erin_elephant', 'elephant'], ['kiniun_lion', 'lion']];
const read = (f) => JSON.parse(fs.readFileSync(new URL('../../content/' + f, import.meta.url), 'utf8'));
const words = read('content.json').words, ex = read('examples.json').examples, links = read('sentence-links.json').sentences, SITE = 'https://games.speaknigeria.org/';
const file = (a) => { assert(fs.existsSync(new URL('../../content/' + a, import.meta.url)), a); return '../../content/' + a; };
const word = (id) => { const w = words.find((x) => x.id === id), r = choose(id, 'tone', words, null); assert(r && !r.standIn, `${id} has no recording`); assert(w.inclusion.words !== 'excluded', `${id}: the kit's own checks keep its recording out: ${JSON.stringify(w.gates)}`); return { id, text: r.display, url: file(w.audio) }; };
// One mark, one vowel or syllabic nasal, one step on the wall. Uses the kit's syllables where it has them.
const steps = (id, text) => { const k = words.find((w) => w.id === id).syllables.map((s) => s.text), M = '[\\u0300\\u0301\\u0323]*', s = k.length ? k : text.normalize('NFD').match(new RegExp(`(?:gb|[^aeiou\\u0300\\u0301\\u0323])?[aeiou]${M}`, 'gi')).map((x) => x.normalize('NFC')); assert.equal(s.join('').normalize('NFC'), text.normalize('NFC')); return s; };
const sentence = (short) => { const all = ex.filter((e) => e.id.startsWith(short)); assert.equal(all.length, 1); const e = all[0]; assert(e.releaseOk && e.audio && !links[e.id]?.hold, `${e.display} is held back`); return { id: e.id, text: e.display, gloss: e.gloss.replace(/\.?$/, '.'), url: file(e.audio) }; };
const animals = WALL.map(([k, id, en, s]) => { const w = word(id); return { k, en, ...w, syls: steps(id, w.text), ...(s ? { sentence: sentence(s) } : {}) }; }), more = MORE.map(([id, en]) => ({ en, ...word(id) }));

const A = Object.fromEntries(animals.map((a) => [a.k, a])), link = (o, k) => `<a lang="yo"${k ? ` data-k="${k}"` : ''} href="${o.url}">${o.text}</a>`, said = (k) => link(A[k], k), bare = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const list = (a) => a.slice(0, -1).join(', ') + ' and ' + a.at(-1), line = (k) => `${link({ ...A[k].sentence, text: A[k].sentence.text.replace(/\.$/, '') }, k + '-says')}: ${A[k].sentence.gloss[0].toLowerCase() + A[k].sentence.gloss.slice(1)}`;
const url = SITE + 'yoruba/animals/', about = `A dog is ${A.dog.text}, a chicken ${A.hen.text}, a cow ${A.cow.text}, a tortoise ${A.tortoise.text}. Touch each one on the wall to hear its name.`;
const sound = (o) => ({ '@type': 'AudioObject', name: o.text, inLanguage: 'yo', encodingFormat: 'audio/mpeg', contentUrl: SITE + o.url.replace('../../', '') });
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: 'Animals in Yorùbá', url, inLanguage: 'en', teaches: [...animals, ...more].map((a) => a.text), learningResourceType: 'interactive picture', isAccessibleForFree: true, hasPart: [...animals, ...more, ...animals.filter((a) => a.sentence).map((a) => a.sentence)].map(sound) }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Animals in Yorùbá: dog, chicken, cow, tortoise (${animals.map((a) => bare(a.text)).join(', ')})</title>
<meta name="description" content="${about}">
<meta name="robots" content="noindex">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:title" content="Animals in Yorùbá">
<meta property="og:description" content="${about}">
<meta property="og:url" content="${url}">
<link rel="icon" href="data:,">
<link rel="preload" href="../../fonts/Andika-Regular-c4d067fb25.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<link rel="stylesheet" href="../brother-sister/page.css">
<link rel="stylesheet" href="../looks/first-pages-wide.css">
</head>
<body>
<main>
<h1>Animals in Yorùbá</h1>
<section class="answer">
<p>A dog is ${said('dog')}. A chicken is ${said('hen')}, a cow is ${said('cow')} and a tortoise is ${said('tortoise')}.</p>
<p>${line('dog')}</p>
<p>${line('cow')}</p>
<p>More to hear: ${list(more.map((m) => `${link(m)} (${m.en})`))}.</p>
<p>People type the first four ${list(animals.map((a) => bare(a.text)))}.</p>
</section>
<div class="wall" role="group" aria-label="Four animals at a yard wall">
<canvas id="c" aria-hidden="true"></canvas>
<p class="live" aria-live="polite"></p>
${animals.map((a) => `<button type="button" data-n="${a.k}" hidden><span>${a.en[0].toUpperCase() + a.en.slice(1)}</span></button>`).join('\n')}
</div>
</main>
<footer><a href="../../">All the games</a></footer>
${['../brother-sister/brush.js', '../brother-sister/hand.js', '../brother-sister/letters.js', '../brother-sister/first.js', 'animals.js', 'page.js'].map((s) => `<script src="${s}" defer></script>`).join('\n')}
</body>
</html>
`;
const out = { 'animals.json': JSON.stringify({ note: 'Made by build.mjs from dev/games/content. Do not edit.', animals }, null, 1) + '\n', 'index.html': html };
for (const [f, s] of Object.entries(out)) { const u = new URL(f, import.meta.url); if (process.argv.includes('--check')) assert.equal(fs.existsSync(u) ? fs.readFileSync(u, 'utf8') : '', s, `${f} is out of date: node dev/games/yoruba/animals/build.mjs`); else fs.writeFileSync(u, s); }
for (const a of animals) console.log(a.k, a.syls.join('·'), a.sentence ? `| ${a.sentence.text} | ${a.sentence.gloss}` : '| no usable sentence'); console.log(more.map((m) => `${m.text} ${m.en}`).join(', '));
