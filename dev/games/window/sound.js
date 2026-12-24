// The few sounds that are this game's own, all synthesised and all through the engine's effects channel, which steps back while a recording
// plays. Nothing here has a pitch that a child could take for a word: noise, wood, tin, and one bleat, which is only ever heard when nobody
// is speaking. Levels sit at or under the engine's own effects (sfx.pop 0.2, sfx.tap 0.08). Nobody has listened to them yet.
import { audio, sfx } from '../engine/engine.js';
const { ctx, bus } = audio;
function noise(dur, vol, { type = 'bandpass', from = 1200, to = from, q = 1, delay = 0 } = {}) {
  const n = Math.max(1, Math.floor(ctx.sampleRate * dur)), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + delay; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.012, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0005, t + dur); s.buffer = b; s.connect(f).connect(g).connect(bus.sfx); s.start(t);
}
export const fx = {
  touch: () => sfx.tap(),
  /** wood on wood */
  shutter() { noise(0.05, 0.14, { from: 420, q: 2 }); noise(0.16, 0.05, { from: 900, to: 380, q: 3, delay: 0.03 }); },
  shut() { noise(0.045, 0.16, { from: 300, q: 2 }); noise(0.03, 0.08, { from: 500, q: 2, delay: 0.05 }); },
  knock() { noise(0.035, 0.07, { from: 380, q: 3 }); noise(0.035, 0.06, { from: 360, q: 3, delay: 0.13 }); },
  /** a tin lid coming off */
  lid() { noise(0.12, 0.06, { from: 2600, to: 3600, q: 6 }); noise(0.05, 0.05, { from: 1500, q: 4, delay: 0.02 }); },
  plate(i = 0) { noise(0.03, 0.07, { from: 1900, q: 5, delay: i * 0.055 }); noise(0.05, 0.05, { from: 700, q: 2, delay: i * 0.055 }); },
  chew() { noise(0.07, 0.13, { type: 'lowpass', from: 1500, to: 500 }); noise(0.05, 0.07, { from: 2300, q: 1, delay: 0.09 }); },
  peck() { noise(0.025, 0.12, { from: 1100, q: 2 }); },
  sniff() { noise(0.09, 0.05, { from: 3000, to: 4200, q: 1 }); },
  huff() { noise(0.2, 0.06, { type: 'lowpass', from: 700, to: 250 }); },
  thump() { noise(0.12, 0.2, { type: 'lowpass', from: 260, to: 90 }); },
  full() { for (let i = 0; i < 7; i++) noise(0.05, 0.09, { type: 'lowpass', from: 230 - i * 14, delay: i * 0.05 }); }, // a goat that has had enough
  /** A goat's bleat: one shaken, nasal note that falls. Fast shake, no vowel change, nothing like a word. */
  bleat() {
    const t = ctx.currentTime, o = ctx.createOscillator(), v = ctx.createOscillator(), vg = ctx.createGain(), am = ctx.createGain(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(430, t); o.frequency.linearRampToValueAtTime(350, t + 0.5); v.type = 'square'; v.frequency.value = 13; vg.gain.value = 0.42; am.gain.value = 0.55; v.connect(vg).connect(am.gain); f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 1.4;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.03); g.gain.setValueAtTime(0.09, t + 0.33); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.52);
    o.connect(am).connect(f).connect(g).connect(bus.sfx); o.start(t); v.start(t); o.stop(t + 0.55); v.stop(t + 0.55);
  },
};
