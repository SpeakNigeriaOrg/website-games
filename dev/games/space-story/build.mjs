// Takes the story's lines and the few names it needs out of the kit into tale.json, so that the page loads neither the kit nor every sentence.
//   node dev/games/space-story/build.mjs            writes it; run after every kit rebuild, and after story/build.mjs
//   node dev/games/space-story/build.mjs --check    changes nothing; fails if it is out of date or a line may no longer be used
// The story is story/dog.json: the same thirteen lines, in its order, never typed here. The names and the extra sentences are looked up by id.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { usable } from '../engine/recording.js';
const at = (f) => new URL(f, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const dog = read('../story/dog.json'), ex = read('../content/examples.json').examples, L = read('../content/sentence-links.json').sentences, tm = read('../content/timings.json'), kit = new Map(read('../content/content.json').words.map((w) => [w.id, w]));
/** What can be touched: its kit word, and the whole sentences said about it at a second touch. */
const THINGS = {
  kid: ['omo_child', ['253c485a']], dad: ['baba_father', ['e5e8300a']], dog: ['aja_dog', ['a8d2c7a3', '3ae3aaca']], door: ['ilekun_door', ['514156b0']], window: ['ferese_window', ['29a6a649']],
  bed: ['ibusun_bed', ['95c7c037']], old: ['bata_shoe', ['95c7c037', '52170e02']], neu: ['bata_shoe', ['821658f5']], table: ['tabili_table', ['8eeb00ae']],
};
function line(short) {
  const all = ex.filter((e) => e.id.startsWith(short)); assert.equal(all.length, 1, `${short}: ${all.length} sentences`); const e = all[0], l = L[e.id], t = tm.sentences[e.id], text = e.display.split(/\s+/);
  assert(e.releaseOk && e.audio && l && t, `${e.display}: not released, or no sound, links or timings`); assert(!l.hold, `${e.display} is held back`); assert.equal(e.person, 'Femi', 'one voice tells it'); assert.equal(text.length, t.length); assert(fs.existsSync(at('../content/' + e.audio)), e.audio);
  return { id: e.id, text, gloss: e.gloss, audio: e.audio, seconds: e.durationS, times: t };
}
const lines = dog.lines.map((d) => { const l = line(d.id.slice(0, 8)); for (const k of ['text', 'gloss', 'audio', 'seconds']) assert.deepEqual(l[k], d[k], `story/dog.json is older than the kit: ${k} of ${d.id}`); return { ...l, shows: d.shows, ...(d.turn ? { turn: d.turn, turnAt: d.turnAt } : {}) }; });
const things = Object.fromEntries(Object.entries(THINGS).map(([k, [id, says]]) => { const w = kit.get(id); assert(w, id); return [k, { id, display: w.display, gloss: w.gloss, ...(usable(w) ? { audio: w.audio, seconds: w.durationS } : {}), says: says.map(line) }]; }));
const out = JSON.stringify({ note: 'Made by build.mjs from dev/games/story/dog.json and dev/games/content. Do not edit.', cutOff: tm.cutOff, lines, things }, null, 1) + '\n', file = at('tale.json');
if (process.argv.includes('--check')) { assert.equal(fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '', out, 'tale.json is out of date: node dev/games/space-story/build.mjs'); console.log(`tale.json is up to date: ${lines.length} lines, none held back`); }
else { fs.writeFileSync(file, out); console.log(`tale.json: ${lines.length} lines, ${lines.reduce((n, l) => n + l.seconds, 0).toFixed(1)} s of speech, ${(out.length / 1024).toFixed(1)} KB`); for (const [k, t] of Object.entries(things)) console.log(' ', k, t.display, t.audio ? t.seconds + ' s' : 'NO USABLE RECORDING', '|', t.says.map((s) => s.text.join(' ')).join(' | ')); }
