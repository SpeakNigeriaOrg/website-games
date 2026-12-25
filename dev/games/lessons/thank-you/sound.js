// Everything heard. A voice here is always a recording: a whole one, one syllable of it, or words cut out of a recorded sentence where content/timings.json allows it.
// The drum is a plain pitched note that shows how high a syllable is. It never stands in for a voice, and a form with no recording stays silent.
import { media } from '../../engine/media.js';
import { quiet } from '../describing/gloss.js';
const KIT = new URL('../../content/', import.meta.url).href;
/** What was asked for, in order: the check script reads it. */ export const said = [];
let ac = null, live = [];
const ctx = () => { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume().catch(() => {}); return ac; };
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const bufs = new Map(), load = (file) => { if (!bufs.has(file)) bufs.set(file, fetch(media(KIT + file)).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => ctx().decodeAudioData(b)).catch((e) => { bufs.delete(file); throw e; })); return bufs.get(file); };
let turn = 0;
/** Silence, now. Whatever was waiting to be heard is dropped too. */
export function hush() { turn++; quiet(); for (const n of live) try { n.stop(); } catch { /* already over */ } live = []; }
const keep = (n) => { live.push(n); n.onended = () => { live = live.filter((x) => x !== n); }; return n; };
/** Plays a recording and resolves when it is over: true if it was heard to the end, false if something else began or there was no sound. cut: [from, to] in seconds. */
export async function say(file, { cut = null, began } = {}) {
  hush(); const mine = turn; if (!file) return false; said.push(file + (cut ? '#' + cut.join('-') : ''));
  try {
    const buf = await load(file), c = ctx(); if (mine !== turn) return false;
    const n = keep(c.createBufferSource()), v = c.createGain(), a = cut?.[0] ?? 0, d = (cut?.[1] ?? buf.duration) - a, t = c.currentTime + .02; n.buffer = buf; n.connect(v).connect(c.destination);
    v.gain.setValueAtTime(cut ? 0 : 1, t); if (cut) { v.gain.linearRampToValueAtTime(1, t + .015); v.gain.setValueAtTime(1, t + d - .04); v.gain.linearRampToValueAtTime(0, t + d); }
    n.start(t, a, d); began?.(d * 1000); await wait(d * 1000 + 60); return mine === turn;
  } catch { began?.(600); await wait(600); return mine === turn; } // no sound to be had: the page goes on
}
const HZ = { L: 262 * 2 ** (-5 / 12), M: 262, H: 262 * 2 ** (5 / 12) }; // a fourth apart, as on the site's talking drum
/** Notes on a drum, one for each height in tones ('MH'). Resolves when they have been struck. */
export async function drum(tones, beat = 300) {
  hush(); const mine = turn; said.push('drum:' + tones); let c; try { c = ctx(); } catch { return false; }
  [...tones].forEach((k, i) => { const t = c.currentTime + .01 + i * beat / 1000, f = HZ[k]; for (const [m, a, type] of [[1, .34, 'sine'], [2, .11, 'sine'], [3.01, .04, 'triangle']]) { const o = keep(c.createOscillator()), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f * m * 1.12, t); o.frequency.exponentialRampToValueAtTime(f * m, t + .035); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + .36); o.connect(g).connect(c.destination); o.start(t); o.stop(t + .38); } });
  await wait(tones.length * beat + 60); return mine === turn;
}
const blip = (f, len, vol, slide = 1, at = 0) => { try { const c = ctx(), t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * slide, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(c.destination); o.start(t); o.stop(t + len + .02); } catch { /* silent */ } };
export const pop = () => blip(320, .1, .12, 1.7), tick = () => blip(900, .03, .05), chime = () => [523, 659, 784].forEach((f, i) => blip(f, .3, .07, 1, i * .07)), whoosh = () => blip(180, .5, .05, 5);
