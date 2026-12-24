// The film's sound: recordings and drum strokes laid on one clock, so it can be paused, moved and replayed. The drum is a copy of
// ../../gangan/drum.js (a struck skin whose pitch bends with the cords), with its own output so this page needs no engine.
const AC = window.AudioContext || window.webkitAudioContext; export const ctx = new AC();
const BASE = 262, hz = (semis) => BASE * 2 ** (semis / 12); // an octave above the voice, which a phone's speaker cannot sound
const noise = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; }
const buffers = new Map();
export async function load(url) { const r = await fetch(url); if (!r.ok) throw new Error(`${url} ${r.status}`); const b = await ctx.decodeAudioData(await r.arrayBuffer()); buffers.set(url, b); return b.duration; }
let live = null, from = 0, t0 = 0;
/** cues: { at, url } a recording; { at, dur, semis(seconds since the stroke) } a stroke whose pitch follows that curve. Plays them all from film time t. */
export function play(cues, t) {
  stop(); const out = ctx.createGain(), drums = ctx.createDynamicsCompressor(), body = ctx.createBiquadFilter(); drums.threshold.value = -14; drums.ratio.value = 4; body.type = 'peaking'; body.frequency.value = 420; body.Q.value = 1.1; body.gain.value = 5; body.connect(drums).connect(out); out.connect(ctx.destination);
  from = t; t0 = ctx.currentTime + 0.06; live = out;
  for (const c of cues) {
    const at = t0 + c.at - t;
    if (c.url) { const b = buffers.get(c.url), late = Math.max(0, t - c.at); if (!b || late >= b.duration) continue; const s = ctx.createBufferSource(); s.buffer = b; s.connect(out); s.start(Math.max(at, t0), late); } else if (c.at >= t - 0.01) strike(body, Math.max(at, t0), c);
  }
}
function strike(body, at, { dur, semis, gain = 1 }) {
  const ring = Math.max(0.5, dur + 0.25), g = ctx.createGain(); g.connect(body);
  g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.5 * gain, at + 0.004); g.gain.exponentialRampToValueAtTime(0.16 * gain, at + 0.16); g.gain.exponentialRampToValueAtTime(0.0008, at + ring);
  for (const [m, a, type] of [[1, 1, 'sine'], [2.02, 0.32, 'triangle'], [3.1, 0.12, 'sine']]) { // a skin's own partials are not whole multiples
    const o = ctx.createOscillator(), v = ctx.createGain(), f = (s) => hz(semis(s)) * m; o.type = type; o.frequency.setValueAtTime(f(0) * 1.12, at); o.frequency.exponentialRampToValueAtTime(f(0.035), at + 0.035);
    for (let s = 0.06; s < dur; s += 0.03) o.frequency.linearRampToValueAtTime(f(s), at + s);
    v.gain.setValueAtTime(a, at); if (m > 1) v.gain.exponentialRampToValueAtTime(a * 0.05, at + 0.22); o.connect(v).connect(g); o.start(at); o.stop(at + ring + 0.05);
  }
  const n = ctx.createBufferSource(), ng = ctx.createGain(); n.buffer = noise; ng.gain.value = 0.35 * gain; n.connect(ng).connect(body); n.start(at);
}
export function stop() { if (!live) return; const o = live; live = null; o.gain.setTargetAtTime(0, ctx.currentTime, 0.01); setTimeout(() => o.disconnect(), 80); }
/** Film time as it is being heard. */
export const now = () => Math.max(from, from + ctx.currentTime - t0 - (ctx.outputLatency || ctx.baseLatency || 0));
