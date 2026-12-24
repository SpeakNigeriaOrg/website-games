// The recordings and a few small noises (from story/sound.js), on one clock. The noises have no pitch anyone could take for a word.
import { media } from '../../engine/media.js';
const AC = window.AudioContext || window.webkitAudioContext; export const ctx = new AC(); const fxBus = ctx.createGain(), voice = ctx.createGain(); fxBus.connect(ctx.destination); voice.connect(ctx.destination); fxBus.gain.value = .8;
const KIT = new URL('../../content/', import.meta.url).href, buffers = {}; let live = [];
/** Loads a recording and says how long it is and where the voice begins and ends in it. */
export async function load(id, w) {
  let b = null; try { const r = await fetch(media(KIT + w.audio)); if (!r.ok) throw new Error(`${w.audio} ${r.status}`); b = buffers[id] = await ctx.decodeAudioData(await r.arrayBuffer()); } catch (e) { console.warn('no sound for ' + w.display + ': ' + e.message); }
  const seconds = b?.duration ?? w.seconds; let { from, to } = w, moved = 0;
  if (b && Math.abs(seconds - w.seconds) > .12) { // another recording than film.json was made from: find the voice by ear, so to speak
    const d = b.getChannelData(0), n = Math.round(b.sampleRate * .02), e = []; for (let i = 0; i + n < d.length; i += n) { let s = 0; for (let k = i; k < i + n; k++) s += d[k] * d[k]; e.push(Math.sqrt(s / n)); } const top = Math.max(...e) * .12, a = e.findIndex((x) => x > top), z = e.findLastIndex((x) => x > top); moved = a * .02 - from; from = a * .02; to = (z + 1) * .02;
  }
  return { ...w, seconds, from, to, pitch: w.pitch.map(([t, v]) => [t + moved, v]) };
}
/** Everything that is still to be said from moment T on, set down on the audio clock. */
export function speak(cues, T, at) { hush(); for (const c of cues) { const b = buffers[c.id], left = c.at + c.seconds - T; if (!b || left <= .02) continue; const s = ctx.createBufferSource(), skip = Math.max(0, T - c.at); s.buffer = b; s.connect(voice); s.start(at + Math.max(0, c.at - T), skip); live.push(s); } }
export function hush() { for (const s of live) try { s.stop(); s.disconnect(); } catch {} live = []; }
export const quiet = { on: false };
function noise(dur, vol, { type = 'bandpass', from = 1200, to = from, q = 1, delay = 0 } = {}) {
  if (quiet.on || ctx.state !== 'running') return; const n = Math.max(1, Math.floor(ctx.sampleRate * dur)), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + delay; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.012, dur / 4)); g.gain.exponentialRampToValueAtTime(.0005, t + dur); s.buffer = b; s.connect(f).connect(g).connect(fxBus); s.start(t);
}
export const fx = {
  pat() { noise(.05, .1, { from: 320, q: 2 }); }, steps(n) { for (let i = 0; i < n; i++) noise(.035, .07, { from: 260 + (i % 2) * 60, q: 1.5, delay: i * .1 }); }, thump() { noise(.14, .2, { type: 'lowpass', from: 260, to: 80 }); noise(.1, .05, { from: 900, to: 400 }); },
  soft() { noise(.1, .09, { type: 'lowpass', from: 380, to: 160 }); }, flip() { noise(.09, .07, { from: 700, to: 1400, q: .8 }); }, plate() { noise(.03, .06, { from: 1900, q: 5 }); noise(.05, .05, { from: 700, q: 2 }); }, sip() { noise(.22, .03, { from: 900, to: 1900, q: 1.5 }); },
  motor(s) { for (let t = 0; t < s; t += .085) noise(.07, .07, { type: 'lowpass', from: 190, to: 110, delay: t }); }, brake() { noise(.18, .035, { from: 1500, to: 900, q: 2 }); }, shutter() { noise(.02, .12, { from: 2400, q: 1.5 }); noise(.03, .1, { from: 1500, q: 1.5, delay: .07 }); },
  rush() { noise(.3, .06, { from: 500, to: 1500, q: .9 }); }, rain(s) { for (let t = 0; t < s; t += .25) noise(.42, .022, { type: 'highpass', from: 2600, delay: t }); },
};
