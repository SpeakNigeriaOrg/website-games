// Takes this page's three sentences out of the kit into sentences.json, and writes the page's text answer from them, so the page does not load the kit.
//   node dev/games/yoruba/good-morning/build.mjs            writes sentences.json and the answer in index.html; run it after every kit rebuild
//   node dev/games/yoruba/good-morning/build.mjs --check    changes nothing; fails if either is out of date
// Every Yorùbá form is copied from the data; none is typed here. The kit has no recording of "good morning", "good afternoon" or
// "good evening" (23 December 2026), so the page teaches the recorded words for the time of day and says that it does not have the greetings.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const WANT = { boy: ['e7625d0c', 'morning'], dad: ['e5e8300a', 'night'], dog: ['a8d2c7a3', 'night'] };
const at = (f) => new URL(f, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(at('../../content/' + f), 'utf8'));
const ex = read('examples.json').examples, L = read('sentence-links.json').sentences, T = read('timings.json').sentences, S = {};
for (const [k, [short, time]] of Object.entries(WANT)) {
  const all = ex.filter((e) => e.id.startsWith(short)); assert.equal(all.length, 1, `${short}: ${all.length} sentences`); const e = all[0], t = T[e.id];
  assert(e.releaseOk && e.audio && !e.captureFault && !L[e.id]?.hold, `${e.display}: held back or not released`); assert(fs.existsSync(at('../../content/' + e.audio)), e.audio);
  const words = e.display.split(/\s+/); assert.equal(t?.length, words.length, `${e.display}: no timings`);
  assert.equal(L[e.id].tokens.at(-2).id, 'ni_at', `${e.display}: the time is not its last two words`); assert(e.gloss.includes({ morning: 'in the morning', night: 'at night' }[time]), e.gloss);
  S[k] = { id: e.id, time, words, gloss: e.gloss, audio: e.audio, seconds: e.durationS, times: t.map(([a, b]) => [a, b]) };
}
const phrase = (s) => s.words.slice(-2).join(' ').replace(/\.$/, ''); assert.equal(phrase(S.dad), phrase(S.dog), 'both night sentences end alike');
const out = JSON.stringify({ note: 'Made by build.mjs from dev/games/content. Do not edit.', sentences: S }, null, 1) + '\n';
const yo = (t) => `<span lang="yo">${t}</span>`, line = (k) => `<p><a lang="yo" data-k="${k}" href="../../content/${S[k].audio}">${S[k].words.join(' ')}</a> ${S[k].gloss}</p>`;
const answer = `<p>Good morning, good afternoon and good evening have their own words in Yorùbá. We do not have recordings of them yet, so they are not on this page.</p>\n<p>What is here is how to say when something happened. ${yo(phrase(S.boy))} is in the morning. ${yo(phrase(S.dad))} is at night. In these sentences the time comes last.</p>\n${Object.keys(S).map(line).join('\n')}`;
const page = fs.readFileSync(at('index.html'), 'utf8'), html = page.replace(/(<!-- answer: build.mjs -->\n)[^]*?(<!-- end -->)/, (_, a, b) => a + answer + '\n' + b); assert(html.includes(answer), 'index.html has no place for the answer');
if (process.argv.includes('--check')) { assert.equal(fs.readFileSync(at('sentences.json'), 'utf8'), out, 'sentences.json is out of date: run build.mjs'); assert.equal(page, html, 'index.html is out of date: run build.mjs'); console.log('up to date'); }
else { fs.writeFileSync(at('sentences.json'), out); fs.writeFileSync(at('index.html'), html); for (const s of Object.values(S)) console.log(s.words.join(' '), '|', s.gloss); }
