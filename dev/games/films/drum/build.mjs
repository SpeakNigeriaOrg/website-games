// Takes the film's words out of the kit into film.json (spelling, meaning, sound, picture and measured tune), so the page does not load the kit.
//   node dev/games/films/drum/build.mjs            run it after every kit rebuild
//   node dev/games/films/drum/build.mjs --check    changes nothing; fails if film.json is stale or a word may no longer be used
// Nothing Yorùbá is typed here: every form and every tune is copied. A word must pass every check the talking-drum game (gangan/fit.js) makes, the
// kit's own strict tone gate, and have a clear measured tune; that also keeps out the words whose tune plan/spec/phonics-tones-audit.md disputes.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { fit } from '../../gangan/fit.js';
const SAY = ['keke_bicycle', 'jokoo_sit', 'oko_panapana_firetruck'], GUESS = { right: 'keke_bicycle', other: 'fila_hat' };
const read = (f) => JSON.parse(fs.readFileSync(new URL('../../content/' + f, import.meta.url), 'utf8')), kit = read('content.json').words, tunes = read('melodies.json');
const shape = (w) => w.tune.syl.map((s) => s[1]).join(), words = {};
for (const id of new Set([...SAY, GUESS.right, GUESS.other])) {
  const w = kit.find((x) => x.id === id), t = tunes.words[id]; assert(w && t, `${id} is not in the kit, or has no tune`);
  assert(fit.canUse({ ...w, syllables: w.syllables.slice(0, 4) }), `${id} fails the drum game's checks`); // that game stops at four syllables; a film need not
  assert(t.clear && w.gates.toneStrict === 'pass' && w.inclusion.tone === 'included', `${id}: tune not clear`);
  assert.equal(t.syl.map((s) => s[1]).join(), w.tone.perSyllable.map((s) => s.written).join(), `${id}: measured and written tunes differ`);
  assert.equal(t.syl.map((s) => s[0]).join(''), w.display.replace(/\s/g, ''), `${id}: syllables do not spell the word`);
  for (const f of [w.audio, w.image]) assert(fs.existsSync(new URL('../../content/' + f, import.meta.url)), f);
  words[id] = { display: w.display, gloss: w.gloss.split(/[,;(]/)[0].trim().toLowerCase(), audio: w.audio, image: w.image, tune: { syl: t.syl, pitch: t.pitch } };
}
assert.equal(new Set(SAY.map((id) => shape(words[id]))).size, SAY.length, 'the three tunes must differ'); assert.notEqual(shape(words[GUESS.right]), shape(words[GUESS.other]));
const out = JSON.stringify({ note: 'Made by build.mjs from dev/games/content. Do not edit.', stepS: tunes.stepS, say: SAY, guess: GUESS, words }) + '\n', file = new URL('film.json', import.meta.url);
if (process.argv.includes('--check')) { assert.equal(fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '', out, 'film.json is out of date: node dev/games/films/drum/build.mjs'); console.log('film.json is up to date'); }
else { fs.writeFileSync(file, out); for (const [id, w] of Object.entries(words)) console.log(id, w.display, '|', w.gloss, '|', shape(w)); console.log((out.length / 1024).toFixed(1) + ' KB'); }
