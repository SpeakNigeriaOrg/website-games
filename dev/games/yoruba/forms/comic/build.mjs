// Takes the six balloons' recordings out of the kit into comic.json, and checks that every Yorùbá form in index.html is the kit's own.
//   node dev/games/yoruba/forms/comic/build.mjs            writes comic.json
//   node dev/games/yoruba/forms/comic/build.mjs --check    changes nothing; fails if anything is out of date
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { choose } from '../../../engine/recording.js';
const LINES = { // name on the page: kit word, or the start of a sentence's id
  come: { ex: 'dba39001' }, aburo: { id: 'aburo_younger_sibling' }, egbon: { id: 'egbon_older_sibling' },
  bro: { id: 'aburo_lokunrin_younger_brother' }, tall: { ex: '8efa3cc3' }, love: { ex: '51c1fa00' }
};
const at = (f) => new URL(f, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(at('../../../content/' + f), 'utf8'));
const kit = read('content.json').words, ex = read('examples.json').examples, links = read('sentence-links.json').sentences, times = read('timings.json').sentences, out = {};
for (const [k, { id, ex: short }] of Object.entries(LINES)) {
  let r;
  if (id) { const c = choose(id, 'hear', kit, null), w = kit.find((x) => x.id === id); assert(c && !c.standIn, `${id}: no real recording`); r = { text: w.display, gloss: w.gloss, file: w.audio, seconds: w.durationS, times: (w.naturalSyllables || []).map((s) => [s.startS, s.endS]) }; }
  else { const m = ex.filter((e) => e.id.startsWith(short)); assert.equal(m.length, 1, short); const e = m[0]; assert(e.releaseOk && e.audio && !e.captureFault && !links[e.id]?.hold, `${e.display}: not released, or held back`); r = { text: e.display, gloss: e.gloss, file: e.audio, seconds: e.durationS, times: (times[e.id] || []).map((t) => t.slice(0, 2)) }; }
  assert(fs.existsSync(at('../../../content/' + r.file)), r.file); out[k] = r;
}
const html = fs.readFileSync(at('index.html'), 'utf8'), forms = new Set([...Object.values(out).map((r) => r.text.replace(/\.$/, '')), kit.find((w) => w.id === LINES.bro.id).display.split(' ')[1]]);
for (const [, t] of html.matchAll(/lang="yo"[^>]*>([^<]+)</g)) assert(forms.has(t.replace(/\.$/, '')), `not the kit's spelling: ${t}`);
for (const [, k, f] of html.matchAll(/data-k="(\w+)"[^>]*data-src="([^"]+)"/g)) assert.equal(f, '../../../content/' + out[k].file, k);
for (const [, k, f] of html.matchAll(/data-k="(\w+)"[^>]*href="([^"]+)"/g)) assert.equal(f, '../../../content/' + out[k].file, k);
const text = JSON.stringify({ note: 'Made by build.mjs from dev/games/content. Do not edit.', lines: out }, null, 1) + '\n';
if (process.argv.includes('--check')) { assert.equal(fs.readFileSync(at('comic.json'), 'utf8'), text, 'comic.json is out of date'); console.log('up to date'); }
else { fs.writeFileSync(at('comic.json'), text); for (const [k, r] of Object.entries(out)) console.log(k, '|', r.text, '|', r.gloss, '|', r.file, r.seconds); }
