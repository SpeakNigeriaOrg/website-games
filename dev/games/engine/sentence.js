// Says a sentence made of single recordings, "ajá" + "ń" + "sùn", in one breath. Any subject with any action, so a child can
// make and hear sentences nobody recorded whole. Pieces are cut to the speech inside them (the kit's aligned spans) and
// joined on the audio clock, the way tools/artgen/stitch_combo.mjs joins them (the owner chose this version by ear, 2026-11-21).
import { audio } from './engine.js';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); // real time: it waits for recordings
const { ctx } = audio, cache = new Map(), PRE = 0.04, POST = 0.08, GAP = 0.055;
// ń: the measured sound inside this one recording; a new recording falls back to its aligned span
const N_FILE = 'e0713444-9285-436f-ac0d-fcbbe581be02.mp3', N_SPAN = [0.5, 0.84];
const load = (url) => { if (!cache.has(url)) cache.set(url, fetch(url).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b))); return cache.get(url); };
export const preload = (words) => Promise.all(words.map((w) => load(w.audio).catch(() => null)));
function span(w, buf) {
  if (w.audio.endsWith(N_FILE)) return N_SPAN;
  if (w.play) return w.play; // a game's own choice of the good stretch
  const s = w.naturalSyllables; return s?.length && w.alignStatus === 'ok' ? [Math.max(0, s[0].startS - PRE), Math.min(buf.duration, s.at(-1).endS + POST)] : [0, buf.duration];
}
let live = [];
/** Plays the words as one phrase; onPart(i) as each begins. Resolves true at the end, false if another phrase cut it off. */
export async function phrase(words, { onPart, gain = 1 } = {}) {
  hush(); const mine = live, bufs = await Promise.all(words.map((w) => load(w.audio))); if (mine !== live) return false;
  let at = ctx.currentTime + 0.03; audio.began();
  for (const [i, w] of words.entries()) {
    const [a, b] = span(w, bufs[i]), s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = bufs[i];
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + 0.01); g.gain.setValueAtTime(gain, at + b - a - 0.02); g.gain.linearRampToValueAtTime(0, at + b - a);
    s.connect(g).connect(ctx.destination); s.start(at, a, b - a); mine.push(s);
    const wait = (at - ctx.currentTime) * 1000; setTimeout(() => { if (mine === live) onPart?.(i); }, wait); at += b - a + GAP;
  }
  await sleep((at - ctx.currentTime) * 1000); return mine === live;
}
export function hush() { for (const s of live) try { s.stop(); } catch {} live = []; }
