// The film's sound, without the games' engine: a film has nothing to tap, so it needs only a clock, two channels and whole recordings.
// The audio clock is the film's clock: pausing the context stops voice and picture together, and a slow machine drops frames, not sync.
import { media } from '../../engine/media.js';
const ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }), node = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
const master = node(1, ctx.destination), speech = node(1, master), sfxBus = node(.55, master), CONTENT = new URL('../../content/', import.meta.url).href, kept = new Map();
export const audio = { ctx, bus: { speech, sfx: sfxBus } };
export const sfx = { tap() {} };
/** A whole recording, decoded once. */
export const load = (f) => { if (!kept.has(f)) { const b = fetch(media(CONTENT + f)).then((r) => { if (!r.ok) throw new Error(`${f} ${r.status}`); return r.arrayBuffer(); }).then((x) => ctx.decodeAudioData(x)); b.catch(() => kept.delete(f)); kept.set(f, b); } return kept.get(f); };
let live = [];
export const speak = (buf, when) => { const s = ctx.createBufferSource(); s.buffer = buf; s.connect(speech); s.start(when); sfxBus.gain.setTargetAtTime(.3, when, .05); sfxBus.gain.setTargetAtTime(.55, when + buf.duration, .1); live.push(s); };
export const hush = () => { for (const s of live) { try { s.stop(); } catch {} s.disconnect(); } live = []; sfxBus.gain.cancelScheduledValues(0); sfxBus.gain.value = .55; };
