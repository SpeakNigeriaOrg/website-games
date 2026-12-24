// Everything heard. Speech is only ever a whole recording from the kit: a syllable's own clip, or a word's. One voice at a time, and what matters most is said first:
// a word just built, then a word newly wanted, then the piece that is falling. The landing thud is a drum struck low, middle or high, as the piece is.
import { audio, sfx } from '../engine/engine.js';
const ctx = audio.ctx, out = audio.bus.sfx, kept = new Map();
const noise = ctx.createBuffer(1, ctx.sampleRate * 0.06, ctx.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; }
export const load = (url) => { if (!kept.has(url)) kept.set(url, fetch(url).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).catch(() => null)); return kept.get(url); };
const RANK = { piece: 1, order: 2, built: 3, asked: 4 }; let now = null, line = [], waiting = null;
/** kind: 'piece' | 'order' | 'built' | 'asked'. onStart when it begins. A piece's sound gives way to the others and is forgotten if the piece has landed (alive()). */
export function say(url, kind, { start = 0, onStart = () => {}, onEnd = () => {}, alive = () => true } = {}) {
  const it = { url, kind, start, onStart, onEnd, alive }; if (kind === 'piece') { if (now && RANK[now.kind] > 1) { waiting = it; return; } cut(); return begin(it); }
  if (now && RANK[now.kind] >= RANK[kind] && kind !== 'asked') { line.push(it); line.sort((a, b) => RANK[b.kind] - RANK[a.kind]); return; }
  if (kind === 'asked') line = line.filter((q) => { if (q.kind === 'order') return true; q.onEnd(); return false; }); const old = now; cut(); if (old && old.kind === 'order' && kind !== 'asked') line.unshift({ ...old, onStart: () => {} }); begin(it);
}
function cut() { const o = now; now = null; if (o) { try { o.src?.stop(); } catch { /* it had not begun */ } o.onEnd(); } }
async function begin(it) {
  now = it; const buf = it.url && await load(it.url); if (now !== it) return; it.onStart(); if (!buf) return after(it); audio.began(); out.gain.setTargetAtTime(0.55, ctx.currentTime, 0.02);
  const s = (it.src = ctx.createBufferSource()); s.buffer = buf; s.connect(audio.bus.speech); s.onended = () => after(it); s.start(0, Math.max(0, it.start - 0.04)); setTimeout(() => after(it), buf.duration * 1000 + 400);
}
function after(it) { if (now !== it) return; now = null; it.onEnd(); out.gain.setTargetAtTime(1, ctx.currentTime, 0.08); let n; while ((n = line.shift())) { if (n.alive()) return begin(n); n.onEnd(); } const w = waiting; waiting = null; if (w?.alive()) begin(w); }
export function hush() { line = []; waiting = null; cut(); out.gain.setTargetAtTime(1, ctx.currentTime, 0.05); }

const tone = (t) => { const n = t.normalize('NFD'); return n.includes('\u0300') ? 0 : n.includes('\u0301') ? 2 : 1; };
export function thud(text, hard = 1) {
  const at = ctx.currentTime, f = [147, 196, 262][tone(text)], o = ctx.createOscillator(), v = ctx.createGain(), n = ctx.createBufferSource(), q = ctx.createGain(), lp = ctx.createBiquadFilter(), vol = .25 + .3 * hard;
  o.frequency.setValueAtTime(f * 1.7, at); o.frequency.exponentialRampToValueAtTime(f, at + .05); v.gain.setValueAtTime(vol, at); v.gain.exponentialRampToValueAtTime(.001, at + .22); o.connect(v).connect(out); o.start(at); o.stop(at + .24);
  n.buffer = noise; lp.type = 'lowpass'; lp.frequency.value = 1700; q.gain.value = vol * .8; n.connect(lp).connect(q).connect(out); n.start(at);
}
export const slide = () => sfx._tone(520, .03, 'triangle', .035);
export const sew = (n) => sfx.step(n + 2);
export const flourish = (n, big) => { const base = Math.min(5, n); [0, 2, 4, ...(big ? [6, 8, 9] : [])].forEach((s, i) => setTimeout(() => sfx.step(base + s), i * 62)); sfx._noise(.3, .1, 900, 5000); };
export const rise = () => { for (let i = 0; i < 4; i++) setTimeout(() => thud('a', .35 + i * .12), i * 70); };
export const topple = () => { for (let i = 0; i < 7; i++) setTimeout(() => thud('a', .6 - i * .06), i * 85); sfx._tone(300, .7, 'triangle', .1, .35); };
export const later = () => { sfx._tone(392, .5, 'sine', .07); sfx._tone(587, .6, 'sine', .05); };
