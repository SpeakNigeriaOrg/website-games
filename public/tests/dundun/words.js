// What can be drummed, and the tune of each. Pure module: the page, the robots and the check script read it.
// Every Yorùbá form is the kit's (content/*.json); here there are only ids. The words are the ones Run the Tune found can be trusted by ear
// (tonerun/tones.js: the measured pitch steps plainly the way the spelling says); the sentences were measured the same way (see LINES).
import { pool, toneOf } from '../tonerun/tones.js';
import { media } from '../engine/media.js';
export { toneOf };

const seg = new Intl.Segmenter('yo', { granularity: 'grapheme' }), base = (c) => c.normalize('NFD')[0].toLowerCase(), marked = (c) => /[\u0300\u0301\u0304]/.test(c.normalize('NFD'));
const vowel = (c) => !!c && 'aeiou'.includes(base(c)), nasal = (c) => !!c && 'mn'.includes(base(c));
/** A written Yorùbá word, one piece for every tone: (consonants) vowel (n), or an n or m that carries a tone itself. Null if letters are left over. */
export function syllablesOf(token) {
  const c = [...seg.segment(token.normalize('NFC'))].map((s) => s.segment).filter((s) => /\p{L}/u.test(s)), out = []; let cur = '';
  for (let i = 0; i < c.length; i++) {
    cur += c[i];
    if (vowel(c[i])) { if (base(c[i + 1] ?? ' ') === 'n' && !marked(c[i + 1]) && !vowel(c[i + 2])) cur += c[++i]; out.push(cur); cur = ''; } // the n that only makes the vowel nasal
    else if (nasal(c[i]) && cur === c[i] && (marked(c[i]) || !vowel(c[i + 1]))) { out.push(cur); cur = ''; }
  }
  return cur ? null : out;
}
/** The pitch measured on each syllable of those recordings, in semitones from the speaker's middle: what a player without ears is told (window.__game.heard). */
const PITCH = { play: [0.9, 2.2, 0.7, 2.7], water: [-0.3, 0.5, -0.5, -1.1, -1.2], tall: [-0.6, 3.9, -0.5, -2.5], dont: [1.3, -2.6, -0.5, -1.8], shoes: [0.3, -0.3, -2.4, -2.5, -0.6, -0.4], mum: [-1.7, 1.7, -0.4, -2.7, -3.2, 1, -1.4] };
/** Sentences whose recording, measured syllable by syllable (YIN, against the spelling), moves the way it is written at every step, and in which
 * no vowel is swallowed by the next word in a way that would leave a stroke with nothing to sound. The key is the start of the id in examples.json. */
export const LINES = { play: 'f5d36db8', water: 'a2921261', tall: '8efa3cc3', dont: '72ecaf6c', shoes: '821658f5', mum: '2c4d6718' };

/** Six pieces, each a handful of words that meet in the groove and a sentence to end on. The two whose recordings step most plainly come first: they are the ones met alone by ear. feel: where a word's strokes fall, in beats. */
export const PIECES = [
  { line: 'play', words: ['keke_bicycle', 'erin_elephant', 'ile_land', 'sere_play'], feel: [0, 0.5, 1], start: 'see' },
  { line: 'water', words: ['oka_grain', 'mu_omi_drink_water', 'iyan_pounded_yam', 'wara_milk'], feel: [0, 0.5, 1], start: 'see' },
  { line: 'tall', words: ['egbon_older_sibling', 'agba_adult', 'eyin_tooth', 'irun_hair'], feel: [0, 0.75, 1.5], start: 'marks' },
  { line: 'dont', words: ['keru_carry_load', 'soro_talk', 'ekun_leopard', 'jokoo_sit'], feel: [0, 0.5, 1], start: 'marks' },
  { line: 'shoes', words: ['yara_room', 'dana_cook', 'ferese_window', 'aago_clock'], feel: [0, 0.75, 1.5], start: 'marks' },
  { line: 'mum', words: ['aja_dog', 'ijapa_tortoise', 'so_o_nu_throw_away', 'ma_sunkun_not_cry'], feel: [0, 0.5, 1], start: 'marks' },
];
/** The first three strokes a newcomer ever plays: one of each height. */
export const FIRST = ['ra_buy', 'mu_take', 'mu_to_drink'];
/** Words the endless dance adds to those already met. */
export const MORE = ['ebi_hunger', 'peja_to_fish', 'pana_extinguish_fire', 'sunkun_weep', 'gege_pencil', 'ogi_pap_raw', 'luwe_swim', 'o_se_thank_you', 'ooya_comb'];

const WHOLE = new Set(['wara_milk']); // the picture shows its other sense as well: milk, cheese
const short = (g) => { const s = g.split(/[;,(]/)[0].trim(); return s[0].toLowerCase() + s.slice(1); }; // the first sense is plenty beside a picture
/** -> { words: Map id -> item, lines: { key: item } }. item: { id, display, gloss, syl: [text], tones, audio, from, to, image } */
export function load(content, melodies, examples) {
  const words = new Map();
  for (const w of pool(content, melodies)) if (w.steps) words.set(w.id, { id: w.id, display: w.display, gloss: WHOLE.has(w.id) ? w.gloss : short(w.gloss), st: w.syl.map((s) => s.st), syl: w.syl.map((s) => s.text), tones: w.tones, audio: w.audio, from: w.start, to: w.end, when: w.syl.map((s) => s.from - w.start), image: media(`../content/${w.image}`) });
  const lines = {};
  for (const [key, id] of Object.entries(LINES)) {
    const e = examples.find((x) => x.id.startsWith(id)); if (!e || e.captureFault || e.checks.length) continue;
    const parts = e.tokens.map((t) => syllablesOf(t.text)), syl = parts.flat(), tones = syl.map(toneOf); if (parts.includes(null) || tones.includes(null)) continue;
    lines[key] = { id: e.id, st: PITCH[key], line: true, display: e.display, gloss: e.gloss, syl, tones, audio: e.audio, from: 0.03, to: e.durationS, image: null, wordStarts: parts.map((_, i) => parts.slice(0, i).flat().length) };
  }
  return { words, lines };
}
