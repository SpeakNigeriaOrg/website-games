// The drum's voice: a struck skin whose pitch bends with the cords, as a gángan's does when the arm squeezes it.
// Tuned an octave above the teacher's voice: a phone's speaker cannot sound the 130 Hz the voice itself sits at.
import { audio } from '../engine/engine.js';
const ctx = audio.ctx;
export const BASE = 262, SEMIS = { low: -5, mid: 0, high: 5 };
export const hz = (semis) => BASE * 2 ** (semis / 12);

const out = ctx.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 4;
const body = ctx.createBiquadFilter(); body.type = 'peaking'; body.frequency.value = 420; body.Q.value = 1.1; body.gain.value = 5;
body.connect(out); out.connect(ctx.destination);
const noise = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; }

/** Strikes the drum at `semis`; returns { bend(semis), damp() } for as long as it rings. */
export function strike(semis, { at = ctx.currentTime, gain = 1, ring = 0.75 } = {}) {
  const g = ctx.createGain(); g.connect(body);
  g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.5 * gain, at + 0.004); g.gain.exponentialRampToValueAtTime(0.16 * gain, at + 0.16); g.gain.exponentialRampToValueAtTime(0.0008, at + ring);
  // a skin's own partials are not whole multiples; the second and third fade first
  const parts = [[1, 1, 'sine'], [2.02, 0.32, 'triangle'], [3.1, 0.12, 'sine']].map(([m, a, type]) => {
    const o = ctx.createOscillator(), v = ctx.createGain(); o.type = type;
    o.frequency.setValueAtTime(hz(semis) * m * 1.12, at); o.frequency.exponentialRampToValueAtTime(hz(semis) * m, at + 0.035);
    v.gain.setValueAtTime(a, at); if (m > 1) v.gain.exponentialRampToValueAtTime(a * 0.05, at + 0.22);
    o.connect(v).connect(g); o.start(at); o.stop(at + ring + 0.05); return [o, m];
  });
  const n = ctx.createBufferSource(), ng = ctx.createGain(); n.buffer = noise; ng.gain.value = 0.35 * gain; n.connect(ng).connect(body); n.start(at);
  return {
    bend(s, t = ctx.currentTime, glide = 0.03) { for (const [o, m] of parts) o.frequency.setTargetAtTime(hz(s) * m, t, glide); },
    damp() { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04); },
  };
}

/** The drum says a word: one stroke a syllable, in the teacher's own rhythm, each bent along the pitch they really used
 * (squeezed towards the drum's three tones, so it still matches what the child plays). Returns its length in seconds. */
export function speak(tune, stepS, { slow = 1.35, at = ctx.currentTime + 0.03, gain = 1 } = {}) {
  const t0 = tune.syl[0][2];
  for (const [, tone, a, b, level] of tune.syl) {
    const start = at + (a - t0) * slow, s = strike(SEMIS[tone], { at: start, gain, ring: Math.max(0.5, (b - a) * slow + 0.25) });
    for (let t = a + 0.06; t < b; t += 0.04) {
      const p = tune.pitch[Math.round(t / stepS)];
      if (p != null) s.bend(SEMIS[tone] + Math.max(-1.5, Math.min(1.5, (p - level) * 0.6)), start + (t - a) * slow, 0.02);
    }
  }
  return (tune.syl.at(-1)[3] - t0) * slow + 0.15;
}
/** The dance's beat: a low thump and a shaker. */
export function beat(at, k) {
  if (k % 4 === 0 || k % 4 === 2.5) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(150, at); o.frequency.exponentialRampToValueAtTime(62, at + 0.12); g.gain.setValueAtTime(0.4, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.25); o.connect(g).connect(out); o.start(at); o.stop(at + 0.3); }
  const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noise; f.type = 'highpass'; f.frequency.value = 5000; g.gain.value = k % 1 ? 0.12 : 0.22; n.connect(f).connect(g).connect(out); n.start(at);
}
