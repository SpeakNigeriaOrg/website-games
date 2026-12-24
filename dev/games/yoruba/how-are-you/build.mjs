// Takes this page's four sentences out of the kit into lines.json, and writes the page's text answer from them, so the page does not load the kit.
//   node dev/games/yoruba/how-are-you/build.mjs            writes both; run it after every kit rebuild
//   node dev/games/yoruba/how-are-you/build.mjs --check    changes nothing; fails if either is out of date
// Every Yorùbá form is copied from the data; none is typed here. On 23 December 2026 the kit has no recording of "how are you?",
// "what is your name?" or "welcome" (script lines S1-032, S1-033, S1-047, S1-018, S1-026). It has "my name is" only with a person's
// name in it (9f8f124b), which sentence-links.json holds back: a held line stops this script.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const WANT = { open: '514156b0', name: 'ed5c97b7', fine: '2f0e13b9', well: 'd2447a76' };
const at = (f) => new URL(f, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(at('../../content/' + f), 'utf8'));
const ex = read('examples.json').examples, L = read('sentence-links.json').sentences, T = read('timings.json').sentences, S = {};
for (const [k, short] of Object.entries(WANT)) {
  const all = ex.filter((e) => e.id.startsWith(short)); assert.equal(all.length, 1, `${short}: ${all.length} sentences`); const e = all[0], t = T[e.id];
  assert(L[e.id] && e.releaseOk && e.audio && !e.captureFault && !L[e.id].hold, `${e.display}: held back or not released`); assert(fs.existsSync(at('../../content/' + e.audio)), e.audio);
  const words = e.display.split(/\s+/); assert.equal(t?.length, words.length, `${e.display}: no timings`);
  S[k] = { id: e.id, words, gloss: e.gloss, audio: e.audio, seconds: e.durationS, times: t };
}
const out = JSON.stringify({ note: 'Made by build.mjs from dev/games/content. Do not edit.', lines: S }, null, 1) + '\n';
const line = (k) => `<p><a lang="yo" data-k="${k}" href="../../content/${S[k].audio}">${S[k].words.join(' ')}</a> ${S[k].gloss}</p>`;
const answer = `<p>We do not have a recording of how are you in Yorùbá yet, so the question is not on this page. The answers are.</p>\n<p>Somebody asks how you are. Two answers:</p>\n${line('fine')}\n${line('well')}\n<p>You want to know who somebody is:</p>\n${line('name')}\n<p>And if you are still outside:</p>\n${line('open')}`;
const page = fs.readFileSync(at('index.html'), 'utf8'), html = page.replace(/(<!-- answer: build.mjs -->\n)[^]*?(<!-- end -->)/, (_, a, b) => a + answer + '\n' + b); assert(html.includes(answer), 'index.html has no place for the answer');
if (process.argv.includes('--check')) { assert.equal(fs.readFileSync(at('lines.json'), 'utf8'), out, 'lines.json is out of date: run build.mjs'); assert.equal(page, html, 'index.html is out of date: run build.mjs'); console.log('up to date'); }
else { fs.writeFileSync(at('lines.json'), out); fs.writeFileSync(at('index.html'), html); for (const s of Object.values(S)) console.log(s.words.join(' '), '|', s.gloss); }
