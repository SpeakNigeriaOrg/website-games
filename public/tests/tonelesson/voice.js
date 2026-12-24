// Plays one word or syllable cut to its speech, at an even loudness, so that neither silence nor volume tells two words apart.
// slow: the same pitch, stretched in time (overlapping slices, each laid where it best matches the last), because changing the speed of a
// recording would change its tune.
import { audio } from '../engine/engine.js';
const { ctx } = audio, raw = new Map(), made = new Map(); export const SLOW = 0.6;
const load = (url) => { if (!raw.has(url)) raw.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(url + ' ' + r.status); return r.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b))); return raw.get(url); };
export function stretch(x, sr, speed) {
  const N = Math.round(sr * 0.04) & ~1, H = N / 2, S = Math.round(sr * 0.012), out = new Float32Array(Math.ceil(x.length / speed) + N), win = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N)); let prev = 0;
  for (let k = 0; k * H + N <= out.length; k++) {
    let at = Math.round(k * H * speed);
    if (k) { let best = -Infinity, to = at; for (let d = -S; d <= S; d += 2) { const a = at + d; if (a < 0 || a + N > x.length) continue; let dot = 0, e = 1e-9; for (let i = 0; i < H; i += 3) { const v = x[a + i]; dot += v * (x[prev + H + i] ?? 0); e += v * v; } dot /= Math.sqrt(e); if (dot > best) { best = dot; to = a; } } at = to; }
    if (at + N > x.length) break; for (let i = 0; i < N; i++) out[k * H + i] += x[at + i] * (k || i > H ? win[i] : 1); prev = at;
  }
  return out;
}
async function cut(it, slow) {
  const key = it.url + (slow ? '~' : ''); if (made.has(key)) return made.get(key);
  const b = await load(it.url), sr = b.sampleRate, [a, z] = it.span ?? [0, b.duration]; let x = b.getChannelData(0).slice(Math.round(a * sr), Math.round(z * sr)); if (slow) x = stretch(x, sr, SLOW);
  let peak = 0; const W = Math.round(sr * 0.05); for (let i = 0; i + W <= x.length; i += W) { let e = 0; for (let j = 0; j < W; j++) e += x[i + j] ** 2; peak = Math.max(peak, Math.sqrt(e / W)); }
  const k = peak ? 0.16 / peak : 1, f = Math.round(sr * 0.012), out = ctx.createBuffer(1, x.length, sr), y = out.getChannelData(0); for (let i = 0; i < x.length; i++) y[i] = Math.max(-1, Math.min(1, x[i] * k * Math.min(1, i / f, (x.length - i) / f)));
  made.set(key, out); return out;
}
let now = 0, src = null;
export const preload = (list) => Promise.all(list.flatMap((it) => [cut(it, false), cut(it, true)]));
export function hush() { now++; try { src?.stop(); } catch {} src = null; }
/** onStart(ms) when it sounds, with its length. Resolves true at the end, false when something else was said instead. */
export async function say(it, { slow = false, onStart } = {}) {
  hush(); const mine = now, b = await cut(it, slow); if (mine !== now) return false;
  const s = (src = ctx.createBufferSource()); s.buffer = b; s.connect(audio.bus.speech); audio.began(); s.start(); onStart?.(b.duration * 1000);
  await new Promise((r) => setTimeout(r, b.duration * 1000)); return mine === now;
}
