// The bird's whistle, and the wind that rises with its speed.
import { audio } from '../engine/engine.js';
const ctx = audio.ctx, BASE = 880; export const SEMIS = { low: -5, mid: 0, high: 5 };
const out = ctx.createDynamicsCompressor(); out.threshold.value = -16; out.connect(ctx.destination);
export function whistle(semis, { at = ctx.currentTime, len = 0.3, gain = 1, from = null } = {}) {
  const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain(), vib = ctx.createOscillator(), vg = ctx.createGain(), f = BASE * 2 ** (semis / 12);
  o.type = 'sine'; o2.type = 'triangle'; g2.gain.value = 0.18; for (const [n, m] of [[o, 1], [o2, 2]]) { n.frequency.setValueAtTime(f * m * (from == null ? 0.94 : 2 ** ((from - semis) / 12)), at); n.frequency.exponentialRampToValueAtTime(f * m, at + 0.05); }
  vib.frequency.value = 6; vg.gain.value = f * 0.008; vib.connect(vg); vg.connect(o.frequency);
  g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.2 * gain, at + 0.02); g.gain.setValueAtTime(0.2 * gain, at + len * 0.6); g.gain.exponentialRampToValueAtTime(0.0005, at + len + 0.08);
  o.connect(g); o2.connect(g2).connect(g); g.connect(out); for (const n of [o, o2, vib]) { n.start(at); n.stop(at + len + 0.1); }
}
/** The whole word whistled in the teacher's rhythm; onEach(i) as each syllable starts. Returns its length in seconds. */
export function sing(tune, slow = 1.5, onEach = () => {}) {
  const t0 = tune.syl[0][2], at = ctx.currentTime + 0.03;
  tune.syl.forEach(([, tone, a, b], i) => { whistle(SEMIS[tone], { at: at + (a - t0) * slow, len: Math.max(0.16, (b - a) * slow * 0.8), from: i ? SEMIS[tune.syl[i - 1][1]] : null }); setTimeout(() => onEach(i), 30 + (a - t0) * slow * 1000); });
  return (tune.syl.at(-1)[3] - t0) * slow + 0.15;
}
let wg, wf;
export function wind(v) {
  if (!wg) { const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); let p = 0; for (let i = 0; i < d.length; i++) { p = p * 0.96 + (Math.random() * 2 - 1) * 0.12; d[i] = p; } const n = ctx.createBufferSource(); n.buffer = b; n.loop = true; wf = ctx.createBiquadFilter(); wf.type = 'bandpass'; wf.Q.value = 0.6; wg = ctx.createGain(); wg.gain.value = 0; n.connect(wf).connect(wg).connect(out); n.start(); }
  wf.frequency.setTargetAtTime(260 + v * 22, ctx.currentTime, 0.15); wg.gain.setTargetAtTime(Math.min(0.3, Math.max(0, v - 14) * 0.007), ctx.currentTime, 0.15);
}
