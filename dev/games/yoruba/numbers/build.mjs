// Takes this page's few forms out of the kit into numbers.json, so that the page does not load the kit.
//   node dev/games/yoruba/numbers/build.mjs            writes numbers.json; run it after every kit rebuild
//   node dev/games/yoruba/numbers/build.mjs --check    changes nothing; fails if numbers.json is out of date
// Both also fail if a form or a sound in index.html is not the kit's own.
// say: a sentence heard whole. at: which of its words are the thing and its number.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { usable } from '../../engine/recording.js';
const WORD = { one: 'ookan_one' };
const SAY = { turkeys: ['622c9c98', { thing: 2, number: 3 }], eggs: ['58661ebd', { thing: 2, number: 3 }], knows: ['cd450920'] };
const KIT = new URL('../../content/', import.meta.url), read = (f) => JSON.parse(fs.readFileSync(new URL(f, KIT), 'utf8'));
const words = read('content.json').words, ex = read('examples.json').examples, links = read('sentence-links.json').sentences, times = read('timings.json').sentences;
const sound = (a) => { assert(a && fs.existsSync(new URL(a, KIT)), `no recording: ${a}`); return a; };
const out = {};
for (const [k, id] of Object.entries(WORD)) { const w = words.find((x) => x.id === id); assert(usable(w), id + ' has no recording that may be played'); out[k] = { id, text: w.display, gloss: w.gloss, audio: sound(w.audio) }; }
for (const [k, [short, at]] of Object.entries(SAY)) {
  const all = ex.filter((e) => e.id.startsWith(short)); assert.equal(all.length, 1, short); const e = all[0], text = e.display.split(/\s+/), t = times[e.id];
  assert(e.releaseOk && !e.captureFault, `${e.display}: not released`); assert(!links[e.id]?.hold, `${e.display}: held back`); assert.equal(t?.length, text.length, `${e.display}: timings`);
  out[k] = { id: e.id, words: text, gloss: e.gloss, audio: sound(e.audio), seconds: e.durationS, times: t.map((x) => x.slice(0, 2)), ...(at && { at }) };
}
const html = fs.readFileSync(new URL('index.html', import.meta.url), 'utf8');
for (const [k, f] of Object.entries(out)) {
  const a = html.match(new RegExp(`<a lang="yo" data-k="${k}" href="../../content/([^"]+)">([^<]+)</a>`)); assert(a, `index.html has no link for ${k}`);
  assert.equal(a[1], f.audio, `index.html: sound of ${k}`); assert.equal(a[2], (f.text ?? f.words.join(' ')).replace(/\.$/, ''), `index.html: form of ${k}`);
}
const known = new Set([...Object.values(out).flatMap((f) => f.words ?? [f.text]), words.find((w) => w.id === 'ka_read').display].map((w) => w.replace(/[.,]$/, '')));
for (const [, s] of html.matchAll(/<span lang="yo">([^<]+)<\/span>/g)) for (const w of s.split(' ')) assert(known.has(w), `index.html: ${w} is not one of the forms this page takes from the kit`);
const file = new URL('numbers.json', import.meta.url), json = JSON.stringify({ note: 'Made by build.mjs from dev/games/content. Do not edit.', ...out }, null, 1) + '\n';
if (process.argv.includes('--check')) { assert.equal(fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '', json, 'numbers.json is out of date'); console.log('numbers.json and index.html match the kit'); }
else { fs.writeFileSync(file, json); for (const f of Object.values(out)) console.log(f.text ?? f.words.join(' '), '|', f.gloss); }
