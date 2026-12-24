// The house itself, very quiet: air, a bird or two by day, crickets after dark. All synthesised, on the effects channel, which steps back while a recording plays.
// None of it has the shape of a word. Nobody has listened to it yet.
import { audio } from '../engine/engine.js';
const { ctx, bus } = audio; let on = false, air = null, next = 0;
export function begin() {
  if (on) return; on = true; const n = ctx.sampleRate * 3, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < n; i++) { v = v * .985 + (Math.random() * 2 - 1) * .015; d[i] = v * Math.min(1, i / 9000, (n - i) / 9000); }
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); air = ctx.createGain(); s.buffer = b; s.loop = true; f.type = 'lowpass'; f.frequency.value = 700; air.gain.value = .12; s.connect(f).connect(air).connect(bus.sfx); s.start();
}
const chirp = (f0, f1, dur, vol, at) => { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at; o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * .3); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(bus.sfx); o.start(t); o.stop(t + dur + .02); };
export function hourly(h) { if (!on || ctx.state !== 'running' || document.hidden || ctx.currentTime < next) return; if (h > 18.8) { next = ctx.currentTime + 1.6 + Math.random() * 2; for (let i = 0; i < 4; i++) chirp(4300, 4200, .035, .007, i * .06); } else { next = ctx.currentTime + 4 + Math.random() * 7; const f = 2300 + Math.random() * 900; for (let i = 0; i < 2 + Math.random() * 3; i++) chirp(f, f * (i % 2 ? .82 : 1.22), .08, .011, i * .13); } }
