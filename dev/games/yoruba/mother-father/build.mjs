// Takes this page's words and sentences out of the kit and writes words.json and index.html, so that the page does not load the kit.
//   node dev/games/yoruba/mother-father/build.mjs            writes both; run it after every kit rebuild
//   node dev/games/yoruba/mother-father/build.mjs --check    changes nothing; fails if either is out of date
// No Yorùbá is typed here: a form is asked for by its kit id, as {name}, and copied exactly.
// A word whose recording the kit has excluded is written on the page without a sound. When it is recorded again, run this and it speaks.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { choose } from '../../engine/recording.js';
const WORDS = { iya: 'iya_mother', mama: 'mama_mother', baba: 'baba_father' };
const LINES = { // name: [start of the sentence's id, the word on the wall while it is said]
  smile: ['a5172df1', 'iya'], phone: ['cc0a18a6', 'baba'], home: ['c23b8dfb', 'baba'], cap: ['69695a0a', 'baba'],
};
const at = (f) => new URL(f, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(at('../../content/' + f), 'utf8'));
const kit = read('content.json').words, ex = read('examples.json').examples, links = read('sentence-links.json').sentences, tm = read('timings.json');
const words = {}, lines = {}, silent = [];
for (const [k, id] of Object.entries(WORDS)) {
  const w = kit.find((x) => x.id === id), r = choose(id, 'tone', kit, null); assert(w, id + ' is not in the kit');
  const ok = r && !r.standIn && w.inclusion?.words !== 'excluded' && fs.existsSync(at('../../content/' + w.audio)); if (!ok) silent.push(k);
  words[k] = { id, text: w.display, syls: w.syllables.map((s) => s.text), ...(ok ? { audio: w.audio, seconds: w.durationS, times: w.naturalSyllables?.map((s) => [s.startS, s.endS]) ?? null } : {}) };
  assert.equal(words[k].syls.join(''), w.display);
}
for (const [k, [short, word]] of Object.entries(LINES)) {
  const all = ex.filter((e) => e.id.startsWith(short)); assert.equal(all.length, 1, short); const e = all[0], t = tm.sentences[e.id], i = e.tokens.findIndex((x) => x.kitId === WORDS[word]);
  assert(e.releaseOk && !e.captureFault && !links[e.id]?.hold && t && i >= 0 && fs.existsSync(at('../../content/' + e.audio)), 'may not be used: ' + e.display);
  lines[k] = { text: e.display, gloss: e.gloss, audio: e.audio, seconds: e.durationS, word, at: i, times: t.map(([a, b]) => [a, b]) };
}
const url = 'https://games.speaknigeria.org/yoruba/mother-father/', esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const plain = (s) => s.replace(/\{(\w+)\}/g, (_, k) => (words[k] ?? lines[k]).text);
const rich = (s) => s.replace(/\{(\w+)\}/g, (_, k) => { const x = words[k] ?? lines[k]; return x.audio ? `<a lang="yo" data-k="${k}" href="../../content/${x.audio}">${esc(x.text)}</a>` : `<span lang="yo">${esc(x.text)}</span>`; });
const about = plain('Mother is {iya} or {mama}. Father is {baba}. All three start low and end high.');
const heard = Object.values({ ...words, ...lines }).filter((x) => x.audio);
const ld = [{ '@context': 'https://schema.org', '@type': 'LearningResource', name: 'Mother and father in Yorùbá', url, inLanguage: 'en', teaches: Object.values(words).map((w) => w.text), learningResourceType: 'interactive picture', isAccessibleForFree: true, hasPart: heard.map((x) => ({ '@type': 'AudioObject', name: x.text, inLanguage: 'yo', encodingFormat: 'audio/mpeg', contentUrl: 'https://games.speaknigeria.org/content/' + x.audio })) }];
const html = `<!doctype html>
<!-- Made by build.mjs. Do not edit. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${plain('Mother and father in Yorùbá: {iya}, {mama}, {baba} (iya, mama, baba)')}</title>
<meta name="description" content="${about}">
<meta name="robots" content="noindex">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:title" content="How do you say mother or father in Yorùbá?">
<meta property="og:description" content="${about}">
<meta property="og:url" content="${url}">
<link rel="icon" href="data:,">
<link rel="preload" href="../../fonts/Andika-Regular-c4d067fb25.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<link rel="stylesheet" href="../brother-sister/page.css">
<style>.answer a[data-k=phone], .answer a[data-k=home], .answer a[data-k=cap], .answer a[data-k=baba] { color: #1f4f86; }</style>
<link rel="stylesheet" href="../looks/first-pages-wide.css">
</head>
<body>
<main>
<h1>How do you say mother or father in Yorùbá?</h1>
<section class="answer">
<p>Mother is ${rich('{iya}')}, or ${rich('{mama}')}. Father is ${rich('{baba}')}. All three start low and end high.</p>${words.baba.audio ? '' : `\n<p>${rich('{baba}')} has no recording by itself yet. Hear it in the sentences about Father.</p>`}
<p>${rich('{smile}')} ${esc(lines.smile.gloss)}</p>
<p>${rich('{phone}')} ${esc(lines.phone.gloss)}</p>
<p>${rich('{home}')} ${esc(lines.home.gloss)}</p>
<p>${rich('{cap}')} ${esc(lines.cap.gloss)}</p>
<p>People type them iya, mama and baba.</p>
</section>
<div class="wall" role="group" aria-label="A family at home: your mother on a chair, you, your father, and Grandma at the door.">
<canvas id="c" aria-hidden="true"></canvas>
<p class="live" aria-live="polite"></p>
<button type="button" data-n="mum"><span>Your mother, bag on her knee</span></button>
<button type="button" data-n="you"><span>You, in yellow</span></button>
<button type="button" data-n="dad"><span>Your father</span></button>
<button type="button" data-n="gran"><span>Grandma, at the door</span></button>
<button type="button" data-n="cap"><span>A new cap on a hook. Give it to your father</span></button>
<button type="button" data-n="word" hidden><span lang="yo"></span></button>
</div>
</main>
<footer><a href="../family-words/">Family in Yorùbá</a> <a href="../brother-sister/">Brother or sister in Yorùbá</a> <a href="../../family/">Family Photo</a> <a href="../../">All the games</a></footer>
${['brush', 'hand', 'rig', 'kids', 'people', 'scene', 'letters', 'first'].map((f) => `<script src="../brother-sister/${f}.js" defer></script>`).join('\n')}
<script src="home.js" defer></script>
<script src="page.js" defer></script>
</body>
</html>
`;
const out = { 'words.json': JSON.stringify({ note: 'Made by build.mjs from dev/games/content. Do not edit.', words, lines }, null, 1) + '\n', 'index.html': html };
for (const [f, s] of Object.entries(out)) {
  if (process.argv.includes('--check')) assert(fs.existsSync(at(f)) && fs.readFileSync(at(f), 'utf8') === s, f + ' is out of date: node dev/games/yoruba/mother-father/build.mjs'); else fs.writeFileSync(at(f), s);
}
console.log(`${Object.keys(words).length} words, ${Object.keys(lines).length} sentences. Written without a sound: ${silent.map((k) => words[k].text).join(', ') || 'none'}`);
