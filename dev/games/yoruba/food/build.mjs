// Takes this page's few forms out of the kit into food.json and into the links of index.html, so the page does not load the kit.
//   node dev/games/yoruba/food/build.mjs            writes both; run it after every kit rebuild
//   node dev/games/yoruba/food/build.mjs --check    changes nothing; fails if either is out of date
// Text and sound are copied exactly as the kit has them; no Yorùbá is typed in this folder.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { choose } from '../../engine/recording.js';
const WORDS = { ounje: 'ounje_food', jeun: 'jeun_eat', rice: 'iresi_rice', iyan: 'iyan_pounded_yam', amala: 'amala_amala', beans: 'ewa_beans', yam: 'isu_yam', plantain: 'ogede_agbagba_plantain' };
const SENTENCES = { hungry: 'b52f48dd', wantEat: '0235b1d2', wantFood: '100dd84d', wantYam: 'b92ba7e7', wantIyan: '6186640a', eaten: '7c099fec', hot: 'a4bcd53e' };
const kit = (f) => JSON.parse(fs.readFileSync(new URL('../../content/' + f, import.meta.url), 'utf8')), words = kit('content.json').words, ex = kit('examples.json').examples, links = kit('sentence-links.json').sentences;
const there = (a) => { assert(fs.existsSync(new URL('../../content/' + a, import.meta.url)), a); return '../../content/' + a; }, out = {};
for (const [k, id] of Object.entries(WORDS)) { const w = words.find((x) => x.id === id); assert(w && choose(id, 'tone', words, null), id + ' has no recording'); out[k] = { text: w.display, url: there(w.audio), dur: w.durationS }; }
for (const [k, id] of Object.entries(SENTENCES)) {
  const e = ex.filter((x) => x.id.startsWith(id)); assert.equal(e.length, 1, id); const s = e[0]; assert(s.releaseOk && s.audio && !s.captureFault && !links[s.id]?.hold, s.display + ' may not be used');
  // which of its words is the food and which is the eating: the noun is the kit's own word, the verb is the kit's verb or the short verb of the "I want to eat yam" sentence
  out[k] = { text: s.display, url: there(s.audio), dur: s.durationS, sentence: true };
}
const bare = (t) => t.normalize('NFC').toLowerCase().replace(/[.,;]/g, ''), je = bare(out.wantYam.text.split(' ')[2]); assert(bare(out.jeun.text).startsWith(je) && bare(out.wantFood.text.split(' ')[2]) === je);
for (const f of Object.values(out)) if (f.sentence) f.marks = f.text.split(' ').map((t) => (bare(t) === bare(out.ounje.text) ? 'ounje' : [je, bare(out.jeun.text)].includes(bare(t)) ? 'jeun' : null));
const page = new URL('index.html', import.meta.url), file = new URL('food.json', import.meta.url), was = fs.readFileSync(page, 'utf8');
const html = was.replace(/<a lang="yo" data-k="(\w+)"[^>]*>[^<]*<\/a>/g, (_, k) => `<a lang="yo" data-k="${k}" href="${out[k].url}">${out[k].text}</a>`).replace(/<span lang="yo" data-je>[^<]*<\/span>/g, `<span lang="yo" data-je>${je}</span>`)
  .replace(/<title>.*<\/title>/, `<title>Food and eat in Yorùbá: ${out.ounje.text}, ${out.jeun.text} (ounje, jeun)</title>`).replace(/(name="description" content=")[^"]*/, `$1Food is ${out.ounje.text}. To eat is ${out.jeun.text}. Touch six dishes on a table and hear their names, and hear how to say I am hungry.`);
const json = JSON.stringify(out, null, 1) + '\n';
if (process.argv.includes('--check')) { assert.equal(was, html, 'index.html is out of date'); assert.equal(fs.readFileSync(file, 'utf8'), json, 'food.json is out of date'); console.log('up to date'); }
else { fs.writeFileSync(page, html); fs.writeFileSync(file, json); for (const f of Object.values(out)) console.log(f.text, f.dur, f.marks ?? ''); }
