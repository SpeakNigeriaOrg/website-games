// Recorded words, whole or as they stand in a recorded sentence ({ audio, from?, to? }, as in weekly/words.json). One voice at a time.
import { audio } from './engine.js';
import { media } from './media.js';
const KIT = new URL('../content/', import.meta.url).href, tapes = new Map(); let now = null;
export const tape = (f) => { if (!tapes.has(f)) tapes.set(f, fetch(media(KIT + f)).then((r) => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.arrayBuffer(); }).then((b) => audio.ctx.decodeAudioData(b))); return tapes.get(f); };
export const hush = () => { if (now) { const n = now; now = null; try { n.src.onended = null; n.src.stop(); } catch { /* it had ended */ } n.done(false); } };
/** How much louder a stretch must be to stand beside the others: words cut from the end of a sentence are often said quietly. Its loudest point comes to .5, and never more than four times as loud */
const lift = (b, from, len) => { const d = b.getChannelData(0), z = b.sampleRate; let top = 0; for (let i = Math.floor(from * z), n = Math.min(d.length, Math.floor((from + len) * z)); i < n; i++) { const v = Math.abs(d[i]); if (v > top) top = v; } return top ? Math.min(4, Math.max(1, .5 / top)) : 1; };
/** Says it; true when it was heard to the end. on(ms): called as the sound begins, with its length. */
export async function say(o, on) {
  hush(); const b = await tape(o.audio).catch(() => null); if (!b) { on?.(500); await new Promise((r) => setTimeout(r, 500)); return true; } hush();
  const from = Math.max(0, (o.from ?? 0) - .03), len = Math.min(b.duration, o.to ? o.to + .05 : b.duration) - from, c = audio.ctx, t = c.currentTime;
  return new Promise((done) => { const src = c.createBufferSource(), g = c.createGain(), v = lift(b, from, len); src.buffer = b; src.connect(g).connect(audio.bus.speech); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .015); g.gain.setValueAtTime(v, t + Math.max(.02, len - .03)); g.gain.linearRampToValueAtTime(0, t + len);
    now = { src, done }; src.onended = () => { if (now?.src === src) now = null; done(true); }; audio.began(); src.start(t, from, len); on?.(len * 1000); });
}
