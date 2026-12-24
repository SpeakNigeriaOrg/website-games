// Takes each film's words out of the kit into film*.json, so that the page does not load the kit (720 KB).
//   node dev/games/films/tones/build.mjs            writes them; run it after every kit rebuild
//   node dev/games/films/tones/build.mjs --check    changes nothing; fails if one is out of date or a word may no longer be used
// Spellings, English and pitch are copied from the data; the ids and the one English word shown on each card are chosen here, and checked.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const FILMS = {
  'film.json': [[['mu_take', 'catch'], ['mu_to_drink', 'drink']], [['gba_sweep', 'kick'], ['gba_to_take', 'accept']]],
  'film-come.json': [[['wa_come', 'come'], ['wa_drive', 'drive']]],
  'film-smile.json': [[['rin_to_walk', 'walk'], ['rin_laugh', 'smile']]],
  'film-room.json': [[['yara_room', 'room'], ['yara_hurry', 'hurry']]],
};
const read = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8')), KIT = '../../content/';
const kit = read(KIT + 'content.json').words, mel = read(KIT + 'melodies.json'), ours = read('tunes.json'), step = mel.stepS; assert.equal(ours.stepS, step);
const bare = (s) => s.normalize('NFD').replace(/[\u0300\u0301\u0304]/g, '').normalize('NFC'), round = (x) => Math.round(x * 1000) / 1000;
const toneOf = (s) => ({ '\u0301': 'high', '\u0300': 'low' })[s.normalize('NFD').match(/[\u0300\u0301]/)?.[0]] ?? 'mid';
/** Where the syllables are and the measured pitch: from the kit, or, for a recording newer than melodies.json, from measure.py. */
function tuneOf(w) {
  if (mel.words[w.id]) { const m = mel.words[w.id]; assert(m.clear && w.gates.toneStrict === 'pass' && w.gates.capture === 'pass' && w.gates.content === 'pass', w.id + ': the recording or its tune is in doubt'); return { syl: w.naturalSyllables, pitch: m.pitch }; }
  const t = ours.words[w.id]; assert(t && t.audio === w.audio, w.id + ': run measure.py'); assert(w.tone.checker.margin >= 3, w.id + ': its tune is in doubt'); return t;
}
function wordsOf(SETS) {
  const words = {};
  for (const set of SETS) {
    const rows = set.map(([id]) => kit.find((w) => w.id === id)); assert.equal(new Set(rows.map((w) => bare(w.display))).size, 1, 'not the same letters'); assert.equal(new Set(rows.map((w) => w.display)).size, set.length);
    rows.forEach((w, i) => {
      // tone is never shown with a stand-in, nor with a recording whose tune is in doubt
      const english = set[i][1]; assert(w.audio && w.inclusion.path !== 'excluded' && w.inclusion.pathTone === 'included' && w.tone.learner.matchesWritten, w.id + ': the recording or its tune is in doubt'); const { syl, pitch } = tuneOf(w);
      assert(fs.existsSync(new URL(KIT + w.audio, import.meta.url)), w.audio); assert.equal(w.person, 'Femi', 'one voice'); assert(new RegExp(`\\b${english}\\b`).test(w.gloss), english); assert.equal(syl.map((s) => s.text).join(''), w.display);
      // the measured pitch in each vowel: its longest unbroken stretch, in semitones from the middle of this speaker's voice
      const strokes = syl.map((s) => {
        const runs = [[]]; for (let k = Math.ceil(s.vowelStartS / step); k <= s.vowelEndS / step; k++) { const v = pitch[k]; if (v === null || v === undefined) runs.push([]); else runs.at(-1).push([round(k * step), v]); }
        const run = runs.sort((a, b) => b.length - a.length)[0]; assert(run.length >= 6, w.id + ': too little pitch'); return run.map(([t], k) => { const a = run.slice(Math.max(0, k - 1), k + 2); return [t, round(a.reduce((x, y) => x + y[1], 0) / a.length)]; });
      });
      const tones = syl.map((s) => toneOf(s.text)), many = syl.length > 1 ? { parts: strokes.map((q) => q.length), marked: tones.map((t) => t !== 'mid') } : {}; // parts: how many readings belong to each syllable
      words[w.id] = { display: w.display, bare: bare(w.display), gloss: w.gloss, english, audio: w.audio, seconds: w.durationS, from: syl[0].startS, to: syl.at(-1).endS, tone: tones.join(' '), ...many, pitch: strokes.flat() };
    });
  }
  return words;
}
// the three painted lines: the middle value of this speaker's high, middle and low syllables, over every clear word of the kit
const by = { high: [], mid: [], low: [] }; for (const w of kit) if (w.person === 'Femi') for (const s of mel.words[w.id]?.clear ? mel.words[w.id].syl : []) by[s[1]]?.push(s[4]);
const lines = Object.fromEntries(Object.entries(by).map(([k, a]) => [k, round(a.sort((x, y) => x - y)[a.length >> 1])])); assert(lines.high > lines.mid + 1 && lines.mid > lines.low + 1);
for (const [name, sets] of Object.entries(FILMS)) {
  const words = wordsOf(sets), out = JSON.stringify({ note: 'Made by build.mjs from dev/games/content. Do not edit.', lines, words }, null, 1) + '\n', file = new URL(name, import.meta.url);
  if (process.argv.includes('--check')) { assert.equal(fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '', out, name + ' is out of date: node dev/games/films/tones/build.mjs'); console.log(name + ' is up to date'); }
  else { fs.writeFileSync(file, out); console.log(name, lines); for (const w of Object.values(words)) console.log(' ', w.display, w.tone, w.seconds, w.from, w.to, w.pitch.map((p) => p[1]).join(' ')); }
}
