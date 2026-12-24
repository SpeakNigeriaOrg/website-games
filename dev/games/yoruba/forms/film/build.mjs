// Takes this page's words out of the kit and writes words.json and index.html, so that the page does not load the kit.
//   node dev/games/yoruba/forms/film/build.mjs            writes both; run it after every kit rebuild
//   node dev/games/yoruba/forms/film/build.mjs --check    changes nothing; fails if either is out of date
// No Yorùbá is typed here: a form is asked for by its kit id, as {name}, and copied exactly.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const WORDS = { egbon: 'egbon_older_sibling', aburo: 'aburo_younger_sibling', bro: 'aburo_lokunrin_younger_brother' };
const LINES = { tall: '8efa3cc3-b4b9-458c-8ca2-1195b5048613', love: '51c1fa00-39f6-4c06-9096-026ad90f1a3b' };
const at = (f) => new URL(f, import.meta.url), C = '../../../content/', read = (f) => JSON.parse(fs.readFileSync(at(C + f), 'utf8'));
const kit = read('content.json').words, ex = read('examples.json').examples, links = read('sentence-links.json').sentences, X = {};
for (const [k, id] of Object.entries(WORDS)) {
  const w = kit.find((x) => x.id === id); assert(w?.audio && w.inclusion?.words !== 'excluded' && fs.existsSync(at(C + w.audio)), id);
  X[k] = { text: w.display, syls: w.syllables.map((s) => s.text), audio: w.audio, seconds: w.durationS, times: w.naturalSyllables?.map((s) => [s.startS, s.endS]) ?? null }; if (k !== 'bro') assert.equal(X[k].syls.join(''), w.display);
}
for (const [k, id] of Object.entries(LINES)) { const e = ex.find((x) => x.id === id); assert(e?.releaseOk && !links[id]?.hold && fs.existsSync(at(C + e.audio)), id); X[k] = { text: e.display, audio: e.audio, seconds: e.durationS }; }
const a = (k) => `<a lang="yo" data-k="${k}" href="${C}${X[k].audio}">${X[k].text}</a>`, url = 'https://games.speaknigeria.org/yoruba/forms/film/';
const about = `Anybody born before you is your ${X.egbon.text}. Anybody born after you is your ${X.aburo.text}. The same for a brother or a sister.`;
const ld = { '@context': 'https://schema.org', '@type': 'LearningResource', name: 'Brother or sister in Yorùbá', url, inLanguage: 'en', teaches: [X.egbon.text, X.aburo.text, X.bro.text], learningResourceType: 'animated film', isAccessibleForFree: true };
const html = `<!doctype html>
<!-- Made by build.mjs. Do not edit. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Brother or sister in Yorùbá: ${X.egbon.text}, ${X.aburo.text} (egbon, aburo)</title>
<meta name="description" content="${about}">
<meta name="robots" content="noindex">
<link rel="icon" href="data:,">
<link rel="preload" href="../../../fonts/Andika-Regular-c4d067fb25.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<link rel="stylesheet" href="film.css">
</head>
<body>
<main>
<h1>How do you say brother or sister in Yorùbá?</h1>
<section class="film" aria-label="A short film with sound">
<div class="screen">
<canvas id="film" role="img" aria-label="Two children look at a baby in a yellow cloth: you. The girl and the boy were born before you, and each is your ẸGBON. Later you stand by your mother and look at a new baby, born after you: your ABURO. Now he is taller than everybody, and he is still your ABURO."></canvas>
</div>
<div class="bar"><button type="button" id="pp" aria-label="Play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d=""/></svg></button><input type="range" id="seek" min="0" max="1" step="0.05" value="0" aria-label="Place in the film"><button type="button" id="big" disabled><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 6 L58 32 L14 58 Z"/></svg><span>Play with sound</span></button></div>
</section>
<section class="answer">
<p>Born before you, brother or sister: ${a('egbon')}</p>
<p>Born after you, brother or sister: ${a('aburo')}</p>
</section>
<section class="four" aria-label="The same four, in the order they were born. Touch one to hear the word.">
<canvas id="four" aria-hidden="true"></canvas>
<button type="button" data-n="a"><span>A short girl with her arms folded, born first. Your <span lang="yo">${X.egbon.text}</span></span></button>
<button type="button" data-n="b"><span>A boy with a hand on his hip, born second. Your <span lang="yo">${X.egbon.text}</span></span></button>
<button type="button" data-n="d"><span>A tall boy in a school blazer, born last. Your <span lang="yo">${X.aburo.text}</span></span></button>
</section>
<section class="more">
<p>To say that he is a boy: ${a('bro')}, younger brother.</p>
<p>${a('love')} I love my younger brothers and sisters very much.</p>
<p>People type them egbon and aburo.</p>
</section>
</main>
<footer><a href="../../../family/?pack=aunts-and-uncles&amp;from=answer">Family Photo: your aunts and uncles</a> <a href="../../../">All the games</a></footer>
${['brush', 'hand', 'rig', 'kids', 'people', 'family', 'letters', 'film'].map((f) => `<script src="${f}.js" defer></script>`).join('\n')}
</body>
</html>
`.replace('ẸGBON', X.egbon.text).replaceAll('ABURO', X.aburo.text);
const out = { 'words.json': JSON.stringify({ note: 'Made by build.mjs from dev/games/content. Do not edit.', words: X }, null, 1) + '\n', 'index.html': html };
for (const [f, s] of Object.entries(out)) if (process.argv.includes('--check')) assert(fs.existsSync(at(f)) && fs.readFileSync(at(f), 'utf8') === s, f + ' is out of date: node dev/games/yoruba/forms/film/build.mjs'); else fs.writeFileSync(at(f), s);
console.log(Object.values(X).map((x) => `${x.text} ${x.seconds}s`).join(' | '));
