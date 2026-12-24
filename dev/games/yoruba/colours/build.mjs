// Takes this page's one recorded sentence out of the kit into words.json, and writes index.html from page.html with the forms put in.
//   node dev/games/yoruba/colours/build.mjs            after every kit rebuild
//   node dev/games/yoruba/colours/build.mjs --check    changes nothing; fails if either file is out of date
// No Yorùbá is typed in this folder: page.html and lines.js write {dark}, {white}, {colour}, {sentence}, {dark_plain}... and get the kit's text.
// When the kit has recordings of the colour words themselves, add them here and to the tins in page.js.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const SENTENCE = '55280e75-09ec-4aea-b979-73e4a166c678', AT = { colour: 3, dark: 4, white: 6 }; // which word of it is which
const here = (f) => new URL(f, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(here('../../content/' + f), 'utf8'));
const e = read('examples.json').examples.find((x) => x.id === SENTENCE), t = read('timings.json'), times = t.sentences[SENTENCE], link = read('sentence-links.json').sentences[SENTENCE];
assert(e?.releaseOk && times && link && !link.hold, 'the sentence is gone, held back or untimed'); assert(fs.existsSync(here('../../content/' + e.audio)), e.audio);
assert.equal(e.gloss, 'A zebra has black and white colours.', 'the English changed: read the page again');
const text = e.display.split(/\s+/); assert.equal(text.length, times.length);
const bare = (s) => s.replace(/[.,?!]+$/, ''), plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''), forms = {};
for (const [k, i] of Object.entries(AT)) { assert(times[i][2] >= t.cutOff, `${text[i]} may not be played alone`); forms[k] = bare(text[i]); }
const json = JSON.stringify({ note: 'Made by build.mjs from dev/games/content. Do not edit.', id: e.id, audio: e.audio, text, gloss: e.gloss, times, at: AT, forms }, null, 1) + '\n';
const fill = { ...forms, sentence: bare(e.display), gloss: e.gloss, audio: '../../content/' + e.audio, dark_plain: plain(forms.dark), white_plain: plain(forms.white) };
const html = fs.readFileSync(here('page.html'), 'utf8').replace(/\{(\w+)\}/g, (_, k) => { assert(fill[k], 'no form called ' + k); return fill[k]; });
for (const [f, s] of [['words.json', json], ['index.html', html]]) {
  if (process.argv.includes('--check')) assert.equal(fs.existsSync(here(f)) ? fs.readFileSync(here(f), 'utf8') : '', s, f + ' is out of date: run build.mjs'); else fs.writeFileSync(here(f), s);
}
console.log('words.json and index.html ' + (process.argv.includes('--check') ? 'are up to date' : 'written') + ': ' + e.display);
