// Takes each story's lines out of the kit into its own file (story.json, dog.json), so that the page does not load the kit (720 KB) and the sentence files (630 KB).
//   node dev/games/story/build.mjs            writes them all; run it after every kit rebuild
//   node dev/games/story/build.mjs --check    changes nothing; fails if one is out of date or a line may no longer be used
// The order below is the story; a line may come back (the dog's second one does). Text, English, sound, timings and links are copied exactly as the data has them; nothing is typed here.
// shows: the kit word a line is recorded as having shown when it is heard to the end: the word it was recorded for, or, where that word is
// not in it as spelled, the kit word it does contain.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const STORIES = { 'story.json': { turns: { dc7d1ecc: 'aso_cloth', '0bd13b75': 'ebi_hunger' }, lines: [
  ['253c485a-a63e-4a7e-b702-3138c04b4be3', 'omo_child'],
  ['4474a7c2', 'agba_adult'], ['54b5586c', 'ya_ready'], ['b310d1cb', 'subu_to_fall'], ['08a5ef78', 'ma_sunkun_not_cry'], ['01f0c670', 'dide_stand'],
  ['16aa1e2b', 'dimo_hug'], ['dc7d1ecc', 'doti_dirty'], ['3c756096', 'luwe_swim'], ['0bd13b75', 'kun_growl'], ['aacd1edd', 'ebi_n_pa_e_you_hungry'],
  ['a4bcd53e', 'gbona_hot'], ['7c099fec', 'ti_have'], ['beb2832a', 'sun_to_sleep'], ['3ae3aaca', 'aja_dog'],
] }, 'dog.json': { turns: { '514156b0': 'ilekun_door', '95c7c037': 'ibusun_bed' }, lines: [
  ['3db20d05', 'kekere_small'], ['a8d2c7a3', 'gbo_to_bark'], ['72ecaf6c', 'ma_se_bee_stop_that'], ['e5e8300a', 'ile_home'], ['514156b0', 'si_open'],
  ['821658f5', 'bata_shoe'], ['52170e02', 'wa_come'], ['95c7c037', 'ibusun_bed'], ['3ae3aaca', 'aja_dog'], ['58d6752c', 'e_you_underdot_high'],
  ['9b3a6517', 'wo_o_wear_it'], ['beb2832a', 'sun_to_sleep'], ['a8d2c7a3', 'gbo_to_bark'],
] } };
// turns: the word that decides each turn: when it is said, an answer counts
const read = (f) => JSON.parse(fs.readFileSync(new URL('../content/' + f, import.meta.url), 'utf8'));
const ex = read('examples.json').examples, L = read('sentence-links.json').sentences, tm = read('timings.json'), kit = new Map(read('content.json').words.map((w) => [w.id, w]));
for (const [NAME, { turns: TURNS, lines: STORY }] of Object.entries(STORIES)) {
const words = {}, use = (id) => { const w = kit.get(id); if (w) words[id] ??= { display: w.display, gloss: w.gloss, ...(w.image ? { image: w.image } : {}) }; return !!w; };
const lines = STORY.map(([short, shows]) => {
  const all = ex.filter((e) => e.id.startsWith(short)); assert.equal(all.length, 1, `${short}: ${all.length} sentences`); const e = all[0], l = L[e.id], t = tm.sentences[e.id];
  assert(e.releaseOk && e.audio && l && t, `${e.display}: not released, or no sound, links or timings`); assert(!l.hold, `${e.display} is held back: ${JSON.stringify(l.hold)}`);
  assert.equal(e.person, 'Femi', 'one voice tells it'); assert(fs.existsSync(new URL('../content/' + e.audio, import.meta.url)), e.audio);
  const text = e.display.split(/\s+/); assert.equal(text.length, l.tokens.length); assert(use(shows), `${shows} is not in the kit`);
  const inIt = l.tokens.some((k) => k.id === shows) || l.phrases?.some((p) => p.id === shows) || (e.wordId === shows && e.wordInText === 'exact'); assert(inIt, `${shows} is not in: ${e.display}`);
  const turn = TURNS[short], at = turn ? l.tokens.findIndex((k) => k.id === turn) : -1; if (turn) assert(at >= 0 && use(turn), turn);
  return { id: e.id, text, gloss: e.gloss, audio: e.audio, seconds: e.durationS, times: t, links: l.tokens.map((k) => (k.kind === 'content' && k.id && use(k.id) ? k.id : null)), shows, ...(turn ? { turn, turnAt: at } : {}) };
});
const out = JSON.stringify({ note: 'Made by build.mjs from dev/games/content. Do not edit.', cutOff: tm.cutOff, lines, words }, null, 1) + '\n', file = new URL(NAME, import.meta.url);
if (process.argv.includes('--check')) { assert.equal(fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '', out, NAME + ' is out of date: node dev/games/story/build.mjs'); console.log(`${NAME} is up to date: ${lines.length} lines, none held back`); }
else { fs.writeFileSync(file, out); console.log(`${NAME}: ${lines.length} lines, ${lines.reduce((n, l) => n + l.seconds, 0).toFixed(1)} s of speech, ${(out.length / 1024).toFixed(1)} KB`); for (const l of lines) console.log(' ', l.text.join(' '), '|', l.gloss); }
}
