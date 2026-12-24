// Plays one word cut to its speech, at an even loudness, so that neither silence nor volume tells two words apart. (After tonelesson/voice.js;
// here the speech is found by its loudness, because the newest recordings have no measured start and end.)
import { audio } from '../engine/engine.js';
const { ctx } = audio, made = new Map(); let now = 0, src = null;
function cut(url) {
  if (!made.has(url)) made.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(url + ' ' + r.status); return r.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b)).then((b) => {
    const sr = b.sampleRate, x = b.getChannelData(0), W = Math.round(sr * 0.01), rms = [];
    for (let i = 0; i + W <= x.length; i += W) { let e = 0; for (let j = 0; j < W; j++) e += x[i + j] ** 2; rms.push(Math.sqrt(e / W)); }
    const top = Math.max(...rms), on = rms.map((v) => v > top * 0.03), a = Math.max(0, on.indexOf(true) - 4) * W, z = Math.min(x.length, (on.lastIndexOf(true) + 7) * W);
    const n = z - a, out = ctx.createBuffer(1, n, sr), y = out.getChannelData(0), k = top ? 0.2 / top : 1, f = Math.round(sr * 0.008); for (let i = 0; i < n; i++) y[i] = Math.max(-1, Math.min(1, x[a + i] * k * Math.min(1, i / f, (n - i) / f)));
    return out;
  }).catch((e) => { made.delete(url); throw e; }));
  return made.get(url);
}
export const preload = (urls) => Promise.all(urls.map(cut));
export function hush() { now++; try { src?.stop(); } catch {} src = null; }
/** onStart() when it sounds. Resolves true at the end, false when something else was said instead. */
export async function say(url, onStart) {
  hush(); const mine = now, b = await cut(url); if (mine !== now) return false;
  const s = (src = ctx.createBufferSource()); s.buffer = b; s.connect(audio.bus.speech); audio.began(); s.start(); onStart?.();
  await new Promise((r) => setTimeout(r, b.duration * 1000)); return mine === now;
}
