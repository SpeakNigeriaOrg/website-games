// Writes actions.json and index.html from the kit, so that the page does not load the kit and no Yorùbá is typed by hand.
//   node dev/games/yoruba/actions/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/actions/build.mjs --check    changes nothing; fails if either file is out of date
// Every word must have a recording of its own (engine/recording.js); every sentence must be released, not held, and contain the word as spelled.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { choose } from '../../engine/recording.js';
const WORDS = { // name on this page: [id in the kit, English on this page, the start of a sentence's id in examples.json]
  come: ['wa_come', 'come', '1f46203b'], go: ['lo_go', 'go', '463df2e7'], sit: ['jokoo_sit', 'sit down', '0199dff5'], stand: ['dide_stand', 'stand up', '9860504c'],
  eat: ['jeun_eat', 'eat', '7c099fec'], sleep: ['sun_to_sleep', 'sleep', 'beb2832a'], run: ['sare_run', 'run', null], dance: ['jo_dance', 'dance', '6fda7bb4']
};
const EXTRA = { sitE: 'd19650a3' }; // a sentence in the text below the picture only
const read = f => JSON.parse(fs.readFileSync(new URL('../../content/' + f, import.meta.url), 'utf8')), kit = read('content.json').words, standins = read('standins.json'), ex = read('examples.json').examples, links = read('sentence-links.json').sentences;
const cap = s => s[0].toUpperCase() + s.slice(1);
const file = a => { assert(fs.existsSync(new URL('../../content/' + a, import.meta.url)), a); return '../../content/' + a; };
function sentence(short, id) {
  const all = ex.filter(e => e.id.startsWith(short)); assert.equal(all.length, 1, `${short}: ${all.length} sentences`); const e = all[0], l = links[e.id];
  assert(e.releaseOk && e.audio && l && !l.hold && !e.captureFault, `${e.display}: not to be used`); assert(l.tokens.some(t => t.id === id), `${id} is not in: ${e.display}`);
  return { id: e.id, display: e.display, en: cap(e.gloss).replace(/\.?$/, '.'), audio: file(e.audio), seconds: e.durationS };
}
const words = {};
for (const [n, [id, en, s]] of Object.entries(WORDS)) {
  const w = kit.find(x => x.id === id), r = choose(id, 'hear', kit, standins); assert(w && r && !r.standIn, `${id}: no recording of its own`); assert(w.gloss.includes(en.split(' ')[0]), `${id}: the kit says "${w.gloss}"`);
  words[n] = { id, display: w.display, en, audio: file(w.audio), seconds: w.durationS, ...(s ? { sentence: sentence(s, id) } : {}) };
}
const extra = Object.fromEntries(Object.entries(EXTRA).map(([n, s]) => [n, sentence(s, 'jokoo_sit')]));
const a = n => `<a lang="yo" data-k="${n}" href="${words[n].audio}">${words[n].display}</a>`, line = (k, s) => `<a lang="yo" data-k="${k}" href="${s.audio}">${s.display}</a> ${s.en}`, bare = n => words[n].display.normalize('NFD').replace(/\p{M}/gu, '');
const list = N => N.map(n => `${words[n].en} is ${a(n)}`).join(', ').replace(/, (?=[^,]*$)/, ', and ');
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'actions/', h1 = 'Come, go, sit and eat in Yorùbá', title = `Come in Yorùbá is ${words.come.display}, go is ${words.go.display}, sit down is ${words.sit.display}`;
const desc = `Come: ${words.come.display}. Go: ${words.go.display}. Sit down: ${words.sit.display}. Eat: ${words.eat.display}. Sleep: ${words.sleep.display}. Run: ${words.run.display}. Touch a word to hear it, and the boy does it.`;
const heard = [...Object.values(words), ...Object.values(words).map(w => w.sentence).filter(Boolean), ...Object.values(extra)];
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: h1, url, inLanguage: 'en', teaches: Object.values(words).map(w => w.display), learningResourceType: 'interactive picture', isAccessibleForFree: true,
  hasPart: heard.map(w => ({ '@type': 'AudioObject', name: w.display, inLanguage: 'yo', encodingFormat: 'audio/mpeg', contentUrl: new URL(w.audio, url).href })) },
{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Come, go, sit and eat', item: url }] }];
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="robots" content="noindex">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:title" content="${h1}">
<meta property="og:description" content="${desc}">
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
<h1>${h1}</h1>
<section class="answer">
<p>${cap(list(['come', 'go', 'sit', 'stand']))}.</p>
<p>${cap(list(['eat', 'sleep', 'run', 'dance']))}.</p>
<p>${line('come+', words.come.sentence)}<br>${line('sleep+', words.sleep.sentence)}<br>${line('eat+', words.eat.sentence)}<br>${line('sitE+', extra.sitE)}</p>
<p>People type them without the marks: ${['come', 'go', 'sit', 'eat', 'sleep'].map(bare).join(', ')}.</p>
</section>
<div class="wall" role="group" aria-label="A boy in a sitting room. Touch a word and he does it.">
<canvas id="c" aria-hidden="true"></canvas>
<p class="live" aria-live="polite"></p>
${Object.entries(words).map(([n, w]) => `<button type="button" data-n="${n}"><span><span lang="yo">${w.display}</span>, ${w.en}</span></button>`).join('\n')}
</div>
</main>
<footer><a href="../doing/">Bring, take and give in Yorùbá</a> <a href="../body/">Body parts in Yorùbá</a> <a href="../brother-sister/">Brother or sister in Yorùbá</a> <a href="../../">All the games</a></footer>
${['../brother-sister/brush', '../brother-sister/hand', '../brother-sister/rig', '../brother-sister/kids', 'child', 'room', '../brother-sister/letters', 'page'].map(f => `<script src="${f}.js" defer></script>`).join('\n')}
</body>
</html>
`;
const files = { 'actions.json': JSON.stringify({ note: 'Made by build.mjs from dev/games/content. Do not edit.', words, extra }, null, 1) + '\n', 'index.html': html };
for (const [f, s] of Object.entries(files)) { const u = new URL(f, import.meta.url); if (process.argv.includes('--check')) assert.equal(fs.existsSync(u) ? fs.readFileSync(u, 'utf8') : '', s, `${f} is out of date: node dev/games/yoruba/actions/build.mjs`); else fs.writeFileSync(u, s); }
for (const w of Object.values(words)) console.log(w.display, '|', w.en, '|', w.sentence ? `${w.sentence.display} ${w.sentence.en}` : 'no sentence');
