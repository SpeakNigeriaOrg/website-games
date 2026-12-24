// Copied from story/voice.js.
// Plays the story's lines: whole recordings, their words lighting as they are said, and one word's stretch of a line where its timing can be
// trusted. The same rules and fades as engine/sentences.js, which loads every sentence there is and so is not used here.
import { audio } from '../engine/engine.js';
import { media } from '../engine/media.js';
const { ctx, bus } = audio, CONTENT = new URL('../content/', import.meta.url).href, LEAD = 0.03, IN = 0.012, OUT = 0.035;
const buffers = new Map(); let live = null, turn = 0, CUT = 1;
export const setCut = (c) => { CUT = c; };
export const load = (l) => { if (!buffers.has(l.id)) { const b = fetch(media(CONTENT + l.audio)).then((r) => { if (!r.ok) throw new Error(`${l.audio} ${r.status}`); return r.arrayBuffer(); }).then((x) => ctx.decodeAudioData(x)); b.catch(() => buffers.delete(l.id)); buffers.set(l.id, b); } return buffers.get(l.id); };
const duck = (on) => { const t = ctx.currentTime; bus.sfx.gain.setTargetAtTime(on ? 0.6 : 1, t, 0.05); bus.music.gain.setTargetAtTime(on ? 0.35 : 1, t, 0.1); };
export function hush() { turn++; live?.end(false); }
export const speaking = () => !!live;
async function stretch(l, from, to, onTime, onStart) {
  hush(); audio.stop(); const mine = turn, buf = await load(l); if (mine !== turn) return false;
  const a = Math.max(0, from ?? 0), b = Math.min(buf.duration, to ?? buf.duration), src = ctx.createBufferSource(), g = ctx.createGain(), at = ctx.currentTime + 0.01; src.buffer = buf;
  g.gain.setValueAtTime(from === null ? 1 : 0, at); if (from !== null) g.gain.linearRampToValueAtTime(1, at + IN); if (to !== null) { g.gain.setValueAtTime(1, Math.max(at + IN, at + b - a - OUT)); g.gain.linearRampToValueAtTime(0, at + b - a); }
  src.connect(g).connect(bus.speech); duck(true);
  return new Promise((done) => {
    const late = ctx.outputLatency || ctx.baseLatency || 0, timer = onTime && setInterval(() => onTime(a + ctx.currentTime - at - late), 16);
    const end = (ok) => { if (live !== me) return; live = null; clearInterval(timer); src.onended = null; if (!ok) { try { g.gain.setTargetAtTime(0, ctx.currentTime, 0.008); src.stop(ctx.currentTime + 0.05); } catch {} } duck(false); done(ok); };
    const me = (live = { end }); src.onended = () => end(true); src.start(at, a, b - a); onStart?.();
  });
}
/** The whole line. onWord(i) as each word starts, -1 at the end or when it is cut off. Resolves true if it was heard to the end. */
export async function say(l, { onWord, onStart } = {}) { let i = -1; const ok = await stretch(l, null, null, (s) => { let k = i; while (k + 1 < l.times.length && s >= l.times[k + 1][0] - LEAD) k++; if (k !== i) { i = k; onWord?.(k); } }, onStart); onWord?.(-1); return ok; }
export const alone = (l, i) => l.times[i][2] >= CUT;
/** One word as it was said in the line; the whole line where the cut is not to be trusted. */
export async function sayWord(l, i, { onWord } = {}) { if (!alone(l, i)) return say(l, { onWord }); const [a, b] = l.times[i]; onWord?.(i); const ok = await stretch(l, Math.max(0, a - 0.01), b + 0.02); onWord?.(-1); return ok; }
