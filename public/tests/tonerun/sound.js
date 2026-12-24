// Everything heard. The word is the kit's own recording, untouched. The drum is synthesised: a struck skin at three heights, an octave above the
// speaker's voice (a phone cannot sound 130 Hz), with the quiet beat under the run kept at his middle, so high and low have something to be high and low against.
import { audio, sfx } from '../engine/engine.js';
const ctx = audio.ctx, out = audio.bus.sfx, MIDDLE = 262, SEMIS = { low: -5, mid: 0, high: 5 };
const noise = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; }
export function drum(tone, gain = 1, ring = 0.55) {
  const at = ctx.currentTime, f = MIDDLE * 2 ** (SEMIS[tone] / 12), g = ctx.createGain(); g.connect(out);
  g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.42 * gain, at + 0.004); g.gain.exponentialRampToValueAtTime(0.13 * gain, at + 0.15); g.gain.exponentialRampToValueAtTime(0.0008, at + ring);
  for (const [m, a, type] of [[1, 1, 'sine'], [2.02, 0.3, 'triangle'], [3.1, 0.1, 'sine']]) {
    const o = ctx.createOscillator(), v = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f * m * 1.12, at); o.frequency.exponentialRampToValueAtTime(f * m, at + 0.035);
    v.gain.setValueAtTime(a, at); if (m > 1) v.gain.exponentialRampToValueAtTime(a * 0.05, at + 0.2); o.connect(v).connect(g); o.start(at); o.stop(at + ring + 0.05);
  }
  hiss(0.3 * gain, 0);
}
function hiss(gain, high = 5200) { const n = ctx.createBufferSource(), g = ctx.createGain(); n.buffer = noise; g.gain.value = gain; if (high) { const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = high; n.connect(f).connect(g); } else n.connect(g); g.connect(out); n.start(); }
/** Half a beat of the walking rhythm: a shaker, and on the beat a soft stroke at the middle height. */
export function pulse(half, lift, before = false) { // before: the stroke just ahead of a word is louder, so its middle is fresh in the ear
  hiss(half % 2 ? 0.07 : 0.15); if (half % 2 === 0) drum('mid', before ? 0.42 : 0.13 + 0.07 * lift, before ? 0.4 : 0.22); if (half % 8 === 6 && lift > 0.5) hiss(0.2); }
export const whoosh = () => sfx._noise(0.12, 0.05, 700, 2600);
export const thud = () => { sfx._tone(95, 0.16, 'square', 0.07, 0.6); sfx._noise(0.12, 0.12, 900, 200); };
export const chime = (n) => sfx.step(n);
let now = null;
/** The recording, from just before the voice begins (its silence is not played). Resolves when it ends. */
export async function voice(url, from = 0, gain = 1) {
  hush(); const mine = (now = {}), buf = await load(url); if (now !== mine) return;
  audio.began(); audio.bus.sfx.gain.setTargetAtTime(0.5, ctx.currentTime, 0.02);
  const s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = gain; s.buffer = buf; s.connect(g).connect(audio.bus.speech); mine.s = s; s.start(0, Math.max(0, from - 0.03));
  await new Promise((r) => { s.onended = r; }); if (now === mine) { now = null; audio.bus.sfx.gain.setTargetAtTime(1, ctx.currentTime, 0.1); }
}
export function hush() { try { now?.s?.stop(); } catch { /* it had not begun */ } now = null; audio.bus.sfx.gain.setTargetAtTime(1, ctx.currentTime, 0.1); }
const kept = new Map();
export const load = (url) => { if (!kept.has(url)) kept.set(url, fetch(url).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b))); return kept.get(url); };
