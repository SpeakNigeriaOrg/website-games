// Takes this page's words and sentences out of the kit into home.json and into the links of index.html, so the page does not load the kit.
//   node dev/games/yoruba/home/build.mjs            writes both; run it after every kit rebuild
//   node dev/games/yoruba/home/build.mjs --check    changes nothing; fails if either is out of date
// Text and sound are copied exactly as the kit has them; no Yorùbá is typed in this folder.
// A word whose recording the kit has ruled out (engine/recording.js, usable) is written on the page and never played (mute: true).
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { choose } from '../../engine/recording.js';
const WORDS = { house: 'ile_home', door: 'ilekun_door', window: 'ferese_window', bed: 'ibusun_bed', clothes: 'aso_cloth', television: 'ero_amohunmaworan_television', clock: 'aago_clock', chair: 'aga_chair', table: 'tabili_table', water: 'omi_water' };
const SENTENCES = { house: 'f7b3af1c', door: '560582cc', window: '29a6a649', bed: '95c7c037', clothes: '294fcdac', television: 'bcfe573d', clock: '49e3656e', chair: '7671e05a', table: '8eeb00ae', water: 'fd59f124' };
const kit = (f) => JSON.parse(fs.readFileSync(new URL('../../content/' + f, import.meta.url), 'utf8')), words = kit('content.json').words, ex = kit('examples.json').examples, links = kit('sentence-links.json').sentences;
const there = (a) => { assert(fs.existsSync(new URL('../../content/' + a, import.meta.url)), a); return '../../content/' + a; }, out = {};
for (const [k, id] of Object.entries(WORDS)) {
  const w = words.find((x) => x.id === id); assert(w, id); const r = choose(id, 'tone', words, null);
  const e = ex.filter((x) => x.id.startsWith(SENTENCES[k])); assert.equal(e.length, 1, k); const s = e[0]; assert(s.releaseOk && s.audio && !s.captureFault && !s.checks.length && !links[s.id]?.hold, s.display + ' may not be used');
  assert(links[s.id].tokens.some((t) => t.id === id) || links[s.id].phrases?.some((p) => p.id === id), `${id} is not in: ${s.display}`);
  out[k] = { text: w.display, ...(r ? { url: there(w.audio), dur: w.durationS } : { mute: true }), sentence: { text: s.display, gloss: s.gloss, url: there(s.audio), dur: s.durationS } };
}
const plain = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, ''), page = new URL('index.html', import.meta.url), file = new URL('home.json', import.meta.url), was = fs.readFileSync(page, 'utf8'), D = ['house', 'door', 'water'];
const html = was.replace(/<(a|span) lang="yo" data-k="(\w+)"[^>]*>[^<]*<\/\1>/g, (_, t, k) => out[k].mute ? `<span lang="yo" data-k="${k}">${out[k].text}</span>` : `<a lang="yo" data-k="${k}" href="${out[k].url}">${out[k].text}</a>`)
  .replace(/<a lang="yo" data-s="(\w+)"[^>]*>[^<]*<\/a>/g, (_, k) => `<a lang="yo" data-s="${k}" href="${out[k].sentence.url}">${out[k].sentence.text}</a>`)
  .replace(/<title>.*<\/title>/, `<title>House, door and water in Yorùbá: ${D.map((k) => out[k].text).join(', ')} (${D.map((k) => plain(out[k].text)).join(', ')})</title>`)
  .replace(/(name="description" content=")[^"]*/, `$1House is ${out.house.text}. Door is ${out.door.text}. Water is ${out.water.text}. Touch the things in a painted house and hear their names, then hear each one in a sentence.`)
  .replace(/(<span data-plain>)[^<]*/, `$1${Object.keys(WORDS).filter((k) => k !== 'television').map((k) => plain(out[k].text)).join(', ').replace(/, ([^,]*)$/, ' and $1')}`);
const json = JSON.stringify(out, null, 1) + '\n';
if (process.argv.includes('--check')) { assert.equal(was, html, 'index.html is out of date'); assert.equal(fs.readFileSync(file, 'utf8'), json, 'home.json is out of date'); console.log('up to date'); }
else { fs.writeFileSync(page, html); fs.writeFileSync(file, json); for (const [k, f] of Object.entries(out)) console.log(k, '|', f.text, f.mute ? 'WRITTEN ONLY' : f.dur, '|', f.sentence.text, '|', f.sentence.gloss, f.sentence.dur); }
