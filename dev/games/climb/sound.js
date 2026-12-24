// Everything heard. Speech is only ever a whole recording from the kit: a word's own, or a syllable's own clip. One voice at a time.
// A finished word, then the next word, come before the syllable underfoot; a syllable never cuts a word short, it just goes unsaid.
import { audio, sfx } from '../engine/engine.js';
const ctx = audio.ctx, out = audio.bus.sfx, kept = new Map();
const noise = ctx.createBuffer(1, ctx.sampleRate * .06, ctx.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; }
export const load = (url) => { if (url && !kept.has(url)) kept.set(url, fetch(url).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).catch(() => null)); return kept.get(url); };
/** Where the voice begins and ends in a syllable's clip: the silence before it would be time the climber cannot spare. */
const span = (b) => (b.voice ??= (() => { const d = b.getChannelData(0), n = Math.round(b.sampleRate * .01); let top = 0; const e = []; for (let i = 0; i + n <= d.length; i += n) { let a = 0; for (let j = i; j < i + n; j++) a += d[j] * d[j]; e.push(a); top = Math.max(top, a); } const on = e.findIndex((a) => a > top * .004), off = e.findLastIndex((a) => a > top * .002); return [Math.max(0, on * .01 - .04), Math.min(b.duration, off * .01 + .09)]; })());
let now = null, line = [];
export const busy = () => !!now || line.length > 0;
/** kind: 'step' | 'near' (one of two put side by side: both are said, then the word) | 'word' | 'built' | 'asked'. alive(): still worth saying when its turn comes. */
export function say(url, kind, { start = 0, onStart = () => {}, onEnd = () => {}, alive = () => true } = {}) {
  const it = { url, kind, start, onStart, onEnd, alive };
  if (kind === 'step') { if (now && now.kind !== 'step') return; cut(); return begin(it); }
  if (kind === 'near') { if (now?.kind === 'near' || now?.kind === 'built') { line = line.filter((q) => q.kind !== 'word'); line.push(it); return; } line = []; cut(); return begin(it); }
  if (kind === 'word') { if (now) { line = line.filter((q) => q.kind !== 'word'); line.push(it); return; } return begin(it); }
  if (kind === 'built') line = []; else line = line.filter((q) => q.kind === 'built'); cut(); begin(it);
}
function cut() { const o = now; now = null; if (o) { try { if (o.src) { o.vol.gain.setTargetAtTime(0, ctx.currentTime, .008); o.src.stop(ctx.currentTime + .04); } } catch { /* it had not begun */ } o.onEnd(); } }
async function begin(it) {
  now = it; const buf = it.url && await load(it.url); if (now !== it) return; if (!buf || !it.alive()) return after(it); it.onStart(); audio.began(); out.gain.setTargetAtTime(.45, ctx.currentTime, .02);
  const s = (it.src = ctx.createBufferSource()), v = (it.vol = ctx.createGain()), [from, to] = it.kind === 'step' || it.kind === 'near' ? span(buf) : [Math.max(0, it.start - .04), buf.duration]; s.buffer = buf; s.connect(v).connect(audio.bus.speech); s.onended = () => after(it); s.start(0, from, to - from); setTimeout(() => after(it), (to - from) * 1000 + 120);
}
function after(it) { if (now !== it) return; now = null; it.onEnd(); out.gain.setTargetAtTime(1, ctx.currentTime, .08); const n = line.shift(); if (n) { if (n.alive()) begin(n); else { now = n; after(n); } } }
export function hush() { line = []; cut(); out.gain.setTargetAtTime(1, ctx.currentTime, .05); }

const puff = (vol, f = 1700) => { const n = ctx.createBufferSource(), q = ctx.createGain(), lp = ctx.createBiquadFilter(); n.buffer = noise; lp.type = 'lowpass'; lp.frequency.value = f; q.gain.value = vol; n.connect(lp).connect(q).connect(out); n.start(); };
const skin = (f, vol, ring = .2) => { const at = ctx.currentTime, o = ctx.createOscillator(), v = ctx.createGain(); o.frequency.setValueAtTime(f * 1.7, at); o.frequency.exponentialRampToValueAtTime(f, at + .05); v.gain.setValueAtTime(vol, at); v.gain.exponentialRampToValueAtTime(.001, at + ring); o.connect(v).connect(out); o.start(at); o.stop(at + ring + .02); };
export const hoof = (hard) => { puff(.2 + .3 * hard, 2600); skin(170, .1 + .15 * hard, .1); };
export const jump = (n) => { sfx._tone(300 + 26 * n, .14, 'sine', .11, 1.9); };
export const right = (n) => sfx.step(n);
export const crack = () => { for (let i = 0; i < 4; i++) setTimeout(() => puff(.5 - i * .08, 1200 + 500 * (i % 2)), i * 55); sfx._tone(170, .22, 'square', .05, .6); };
export const drum = (rows) => { skin(130, .5, .4); skin(196, .3, .3); setTimeout(() => sfx._tone(260, .5 + rows * .08, 'sine', .12, 2.6), 40); for (let i = 0; i < rows; i++) setTimeout(() => sfx.step(i + 2), 90 + i * 75); };
export const splash = () => { sfx._noise(.5, .28, 2600, 250); sfx._tone(200, .25, 'sine', .1, .5); };
export const bubble = (left) => sfx._tone(280 + left * 90, .12, 'sine', .12, 1.6);
export const under = () => { sfx._noise(1, .2, 1200, 90); for (let i = 0; i < 6; i++) setTimeout(() => sfx._tone(420 - i * 45, .1, 'sine', .09, 1.6), 150 + i * 120); };
export const cloth = () => sfx._noise(.18, .05, 900, 3000);
export const water = () => sfx._noise(1.4, .16, 300, 1300);
