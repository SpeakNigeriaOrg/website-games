// Writes words.json and index.html from the kit, so that the page does not load the kit and no Yorùbá is typed by hand.
//   node dev/games/yoruba/body/build.mjs            run it after every kit rebuild
//   node dev/games/yoruba/body/build.mjs --check    changes nothing; fails if either file is out of date
// Every word must have a recording of its own (engine/recording.js): a stand-in stops the build.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { choose } from '../../engine/recording.js';
const WORDS = { // name on this page: [id in the kit, English on this page]
  head: ['ori_head', 'head'], shoulder: ['ejika_shoulder', 'shoulder'], hand: ['owo_hand', 'hand'], belly: ['ikun_stomach', 'belly'], knee: ['orunkun_knee', 'knee'], foot: ['ese_leg', 'foot, leg'],
  hair: ['irun_hair', 'hair'], eye: ['oju_eye', 'eye'], ear: ['eti_ear', 'ear'], nose: ['imu_nose', 'nose'], mouth: ['enu_mouth', 'mouth'], neck: ['orun_neck', 'neck'],
  finger: ['ika_owo_finger', 'finger'], palm: ['atelewo_palm', 'palm'], chest: ['aya_chest', 'chest'], back: ['eyin_back', 'back']
};
const read = f => JSON.parse(fs.readFileSync(new URL('../../content/' + f, import.meta.url), 'utf8')), kit = read('content.json').words, standins = read('standins.json');
const words = {};
for (const [n, [id, en]] of Object.entries(WORDS)) {
  const w = kit.find(x => x.id === id), r = choose(id, 'hear', kit, standins); assert(w && r && !r.standIn, `${id}: no recording of its own`);
  assert(fs.existsSync(new URL('../../content/' + w.audio, import.meta.url)), w.audio); for (const p of en.split(', ')) assert(w.gloss.includes(p), `${id}: the kit says "${w.gloss}", not "${p}"`);
  words[n] = { id, display: w.display, en, audio: '../../content/' + w.audio, seconds: w.durationS };
}
const y = n => `<span lang="yo">${words[n].display}</span>`, a = n => `<a lang="yo" data-k="${n}" href="${words[n].audio}">${words[n].display}</a>`, bare = n => words[n].display.normalize('NFD').replace(/\p{M}/gu, '');
const list = N => N.map(n => `${words[n].en.split(', ')[0]} is ${a(n)}`).join(', ').replace(/, (?=[^,]*$)/, ', and '), cap = s => s[0].toUpperCase() + s.slice(1);
const URL0 = 'https://games.speaknigeria.org/yoruba/', url = URL0 + 'body/', title = 'Body parts in Yorùbá', desc = `Head is ${words.head.display}. Hand is ${words.hand.display}. Touch a part of the boy to hear its name, and he moves it.`;
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: title, url, inLanguage: 'en', teaches: Object.values(words).map(w => w.display), learningResourceType: 'interactive picture', isAccessibleForFree: true,
  hasPart: Object.values(words).map(w => ({ '@type': 'AudioObject', name: w.display, inLanguage: 'yo', encodingFormat: 'audio/mpeg', contentUrl: new URL(w.audio, url).href })) },
{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Yorùbá', item: URL0 }, { '@type': 'ListItem', position: 2, name: 'Body parts', item: url }] }];
const btn = (n, i = 0) => `<button type="button" data-n="${n}${i || ''}" data-w="${n}"${i ? ' tabindex="-1" aria-hidden="true"' : ''} hidden><span>${cap(words[n].en)}</span></button>`;
const html = `<!doctype html>
<!-- Made by build.mjs. Change it there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}: head is ${words.head.display}, hand is ${words.hand.display}</title>
<meta name="description" content="${desc}">
<meta name="robots" content="noindex">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<link rel="icon" href="data:,">
<link rel="preload" href="../../fonts/Andika-Regular-c4d067fb25.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<link rel="stylesheet" href="../brother-sister/page.css">
</head>
<body>
<main>
<h1>${title}</h1>
<section class="answer">
<p>${cap(list(['head', 'hand', 'foot']))}. The word ${y('foot')} is the whole leg as well as the foot.</p>
<p>On the head: ${list(['hair', 'eye', 'ear', 'nose', 'mouth'])}. Under it, ${list(['neck'])}.</p>
<p>Further down: ${list(['shoulder', 'belly', 'knee'])}.</p>
<p>Not marked on the picture: ${list(['finger', 'palm', 'chest', 'back'])}.</p>
<p>People type them without the marks: ${['head', 'hand', 'foot'].map(bare).join(', ')}.</p>
</section>
<div class="wall" role="group" aria-label="A boy standing by a wall. Each part of him says its name.">
<canvas id="c" aria-hidden="true"></canvas>
<p class="live" aria-live="polite"></p>
${['head', 'belly', 'knee', 'foot', 'hand', 'shoulder', 'hair', 'eye', 'ear', 'nose', 'mouth', 'neck'].map(n => btn(n)).join('\n')}
${btn('hand', 2)}
${btn('shoulder', 2)}
</div>
</main>
<footer><a href="../brother-sister/">Brother or sister in Yorùbá</a> <a href="../../">All the games</a></footer>
${['brush', 'hand', 'rig', 'kids', 'child', 'letters', '../brother-sister/first', 'page'].map(f => `<script src="${f}.js" defer></script>`).join('\n')}
</body>
</html>
`;
const files = { 'words.json': JSON.stringify({ note: 'Made by build.mjs from dev/games/content. Do not edit.', words }, null, 1) + '\n', 'index.html': html };
for (const [f, s] of Object.entries(files)) { const u = new URL(f, import.meta.url); if (process.argv.includes('--check')) assert.equal(fs.existsSync(u) ? fs.readFileSync(u, 'utf8') : '', s, `${f} is out of date: node dev/games/yoruba/body/build.mjs`); else fs.writeFileSync(u, s); }
console.log(`${Object.keys(words).length} words, all recorded: ${Object.values(words).map(w => w.display).join(' ')}`);
