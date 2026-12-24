// Everything heard. The voice is the kit's own recordings, untouched. The drum and the band round it are synthesised.
// The drum: a struck skin over a tuned hollow. The stick clicks, the note drops into place in a few hundredths of a second, and rings while the
// cords hold it. What the real drum does between high and low is kept: the second stroke is struck with the cords still as they were, and slides
// to its own height as they give or tighten (Akinbo 2021, The Language of Gángan, section 5: only high-low and low-high slide; steps to and from the
// middle do not). An octave above the speaker's voice, because a phone cannot sound his 130 Hz; the band stays on the middle note, so there is a home to be above or below.
import { audio } from '../engine/engine.js';
import { media } from '../engine/media.js';
export const ctx = audio.ctx, MIDDLE = 262, SEMIS = { low: -5, mid: 0, high: 5 };
export const hz = (semis) => MIDDLE * 2 ** (semis / 12);

/** The drum alone, on any AudioContext (the check script renders it offline and measures it). */
export function drumOn(c, out, semis, { at = c.currentTime, gain = 1, ring = 0.62, from = null, noise }) {
  const g = c.createGain(), f = hz(semis), slide = from !== null && Math.abs(from - semis) > 6; g.connect(out);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.62 * gain, at + 0.003); g.gain.exponentialRampToValueAtTime(0.27 * gain, at + 0.09); g.gain.exponentialRampToValueAtTime(0.11 * gain, at + ring * 0.6); g.gain.exponentialRampToValueAtTime(0.0006, at + ring);
  const parts = [[1, 1, 'sine', ring], [2, 0.42, 'sine', ring * 0.55], [3.01, 0.16, 'sine', 0.16], [1.51, 0.22, 'sine', 0.05]].map(([m, a, type, len]) => {
    const o = c.createOscillator(), v = c.createGain(), f0 = (slide ? hz(from) : f) * m; o.type = type;
    o.frequency.setValueAtTime(f0 * 1.16, at); o.frequency.exponentialRampToValueAtTime(f0, at + 0.03); if (slide) { o.frequency.setValueAtTime(f0, at + 0.035); o.frequency.exponentialRampToValueAtTime(f * m, at + 0.12); }
    v.gain.setValueAtTime(a, at); if (m > 1) v.gain.exponentialRampToValueAtTime(a * 0.03, at + len); o.connect(v).connect(g); o.start(at); o.stop(at + ring + 0.03); return [o, m];
  });
  for (const [freq, q, amp, len] of [[2100, 0.9, 0.5, 0.014], [520, 1.2, 0.55, 0.035]]) { const n = c.createBufferSource(), b = c.createBiquadFilter(), v = c.createGain(); n.buffer = noise; b.type = 'bandpass'; b.frequency.value = freq; b.Q.value = q; v.gain.setValueAtTime(amp * gain, at); v.gain.exponentialRampToValueAtTime(0.001, at + len); n.connect(b).connect(v).connect(out); n.start(at, 0, 0.06); }
  return { bend(s) { for (const [o, m] of parts) { o.frequency.cancelScheduledValues(c.currentTime); o.frequency.setTargetAtTime(hz(s) * m, c.currentTime, 0.022); } } };
}
export function noiseOn(c) { const b = c.createBuffer(1, c.sampleRate * 0.12, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }

const noise = noiseOn(ctx), hand = ctx.createGain(), band = ctx.createGain(), speech = ctx.createGain(); hand.connect(audio.bus.master); speech.gain.value = 1.15; speech.connect(audio.bus.master); band.gain.value = 0.8; band.connect(audio.bus.master);
export const heard = []; // what was spoken and drummed, for whoever plays with the sound off
const note = (what) => { heard.push(what); if (heard.length > 600) heard.shift(); };
/** The player's drum. Straight out: no waiting, nothing between hand and skin. */
export const strike = (tone, from, o = {}) => drumOn(ctx, hand, SEMIS[tone], { noise, from: from ? SEMIS[from] : null, ...o });
/** The other drum, which asks. */
export const call = (tone, from, at, gain = 0.8) => { drumOn(ctx, hand, SEMIS[tone], { noise, at, from: from ? SEMIS[from] : null, gain }); };
export const say = (o) => note(o);

const hit = (at, type, freq, q, gain, len) => { const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(gain, at); g.gain.exponentialRampToValueAtTime(0.0008, at + len); n.connect(f).connect(g).connect(band); n.start(at, Math.random() * 0.03, len + 0.01); };
const tone = (at, f0, f1, gain, len, type = 'sine', drop = 0.05) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + drop); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(gain, at + 0.004); g.gain.exponentialRampToValueAtTime(0.0006, at + len); o.connect(g).connect(band); o.start(at); o.stop(at + len + 0.02); };
/** One sixteenth of the groove. level 0 to 4: the better the drumming, the more of the band is playing. yours: the player's bar, in which the band leaves room. */
export function groove(at, step, level, yours, pickup, waiting) { // waiting: somebody is finding a tune, so only the pulse goes on, softly
  if (waiting) level = Math.min(level, 1) * 0.5;
  hit(at, 'highpass', 6200, 0.7, (step % 4 === 0 ? 0.13 : step % 2 ? 0.035 : 0.075) * (yours ? 0.8 : 1), step % 4 === 2 ? 0.07 : 0.035); // the shaker never stops: it is the pulse
  if (step === 0 || step === 8 || (level >= 2 && (step === 6 || step === 11))) { tone(at, 165, 72, step % 8 ? 0.3 : 0.46, 0.2); hit(at, 'bandpass', 320, 1.5, 0.16, 0.03); }
  if (level >= 1 && (step === 4 || step === 12)) for (const d of [0, 0.011, 0.021]) hit(at + d, 'bandpass', 1500, 1.1, 0.24, d ? 0.09 : 0.02); // hands
  if (level >= 2 && [0, 3, 6, 10, 12].includes(step)) { const f = step === 0 || step === 10 ? 1046 : 784, g = yours ? 0.022 : 0.045; tone(at, f, f, g, 0.16, 'triangle'); tone(at, f * 2.71, f * 2.71, g * 0.4, 0.07); } // a bell
  if (level >= 3 && [0, 3, 8, 11, 14].includes(step)) tone(at, 131, 131, 0.2, 0.24, 'triangle'); // home, an octave down
  if (level >= 4 && !yours && [2, 5, 7, 10, 13, 15].includes(step)) hit(at, 'bandpass', 900 + 260 * (step % 3), 5, 0.42, 0.05);
  if (pickup && step >= 13) { hit(at, 'bandpass', 700 + (step - 13) * 420, 4, 0.75, 0.06); } // three quick taps: here comes your bar
}
/** A stroke right on the beat shakes the little bells on the rim. */
export const jingle = () => { const t = ctx.currentTime; for (const [d, f] of [[0, 4300], [0.03, 5200], [0.055, 4700]]) tone(t + d, f, f, 0.018, 0.12); };
export function cheer(big) { const t = ctx.currentTime; for (let i = 0; i < (big ? 26 : 9); i++) hit(t + Math.random() * (big ? 1 : 0.3), 'bandpass', 1200 + Math.random() * 900, 1.2, 0.1 + Math.random() * 0.1, 0.06); }

const kept = new Map(), KIT = new URL('../content/', import.meta.url).href;
export const fetchVoice = (url) => { const u = media(new URL(url, KIT).href); if (!kept.has(u)) kept.set(u, fetch(u).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).then((b) => { kept.get(u).buffer = b; return b; })); return kept.get(u); };
let voices = [];
/** The recording, so that the voice itself begins at `at`. The band steps back while it speaks. */
export function voice(item, at) {
  const p = fetchVoice(item.audio), go = (b) => { const s = ctx.createBufferSource(), t = Math.max(ctx.currentTime, at), lead = Math.min(0.03, item.from); s.buffer = b; s.connect(speech); s.start(Math.max(ctx.currentTime, t - lead), item.from - lead); band.gain.setTargetAtTime(0.42, t - 0.03, 0.03); band.gain.setTargetAtTime(0.8, t + item.to - item.from, 0.08); voices.push(s); s.onended = () => { voices = voices.filter((v) => v !== s); }; audio.began(); };
  if (p.buffer) go(p.buffer); else p.then(go).catch(() => {});
}
export function hush() { for (const v of voices) try { v.stop(); } catch { /* not begun */ } voices = []; band.gain.cancelScheduledValues(ctx.currentTime); band.gain.setTargetAtTime(0.8, ctx.currentTime, 0.05); }

/** The song's clock is what is coming out of the speaker, not what has been handed to it: a stroke is judged against what the player heard. */
export function outAt(perf) { const s = ctx.getOutputTimestamp?.(); return s?.performanceTime > 0 && s.contextTime > 0 ? s.contextTime + (perf - s.performanceTime) / 1000 : ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0) + (perf - performance.now()) / 1000; }
