// Copied from story/sound.js.
// The story's own small noises, all synthesised, all through the engine's effects channel, which steps back while somebody speaks. None has a
// pitch a child could take for a word. Nobody has listened to them yet.
import { audio, sfx } from '../engine/engine.js';
const { ctx, bus } = audio;
function noise(dur, vol, { type = 'bandpass', from = 1200, to = from, q = 1, delay = 0 } = {}) {
  const n = Math.max(1, Math.floor(ctx.sampleRate * dur)), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + delay; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.012, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0005, t + dur); s.buffer = b; s.connect(f).connect(g).connect(bus.sfx); s.start(t);
}
export const fx = {
  pop: () => sfx.tap(),
  pat() { noise(0.05, 0.1, { from: 320, q: 2 }); },
  steps(n) { for (let i = 0; i < n; i++) noise(0.035, 0.07, { from: 260 + (i % 2) * 60, q: 1.5, delay: i * 0.09 }); },
  thump() { noise(0.14, 0.2, { type: 'lowpass', from: 260, to: 80 }); noise(0.2, 0.05, { from: 900, to: 400, delay: 0.05 }); },
  soft() { noise(0.1, 0.09, { type: 'lowpass', from: 380, to: 160 }); },
  clean() { noise(0.09, 0.035, { from: 4200, to: 5200, q: 6 }); noise(0.09, 0.03, { from: 5200, to: 6200, q: 6, delay: 0.09 }); },
  flap() { noise(0.09, 0.1, { from: 700, to: 1400, q: 0.8 }); noise(0.06, 0.06, { from: 1200, q: 0.8, delay: 0.1 }); },
  splash() { noise(0.25, 0.09, { from: 1600, to: 500, q: 0.7 }); noise(0.12, 0.05, { from: 2600, to: 1400, delay: 0.08 }); },
  growl() { for (let i = 0; i < 6; i++) noise(0.05, 0.07, { type: 'lowpass', from: 210 - i * 14, delay: i * 0.05 }); }, // an empty stomach: small, and under the voice
  plate() { noise(0.03, 0.07, { from: 1900, q: 5 }); noise(0.05, 0.05, { from: 700, q: 2 }); },
  blow() { noise(0.3, 0.05, { from: 900, to: 1500, q: 0.6, delay: 0.08 }); },
  bark() { for (const d of [0, 0.02]) noise(0.11, 0.22, { from: 820, to: 330, q: 2.2, delay: d }); noise(0.05, 0.07, { from: 1900, to: 900, q: 1, delay: 0 }); },
  knock() { for (const d of [0, 0.17, 0.34]) noise(0.05, 0.14, { from: 420, to: 300, q: 3, delay: d }); },
  creak() { noise(0.22, 0.05, { from: 380, to: 700, q: 7 }); noise(0.1, 0.09, { type: 'lowpass', from: 300, to: 120, delay: 0.2 }); },
  page() { noise(0.12, 0.035, { from: 1500, to: 2600, q: 0.7 }); },
};
