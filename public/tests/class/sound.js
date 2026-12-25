// Recordings: what there is to say, and saying it so that every device in the class starts at the same moment.
import { audio } from '../engine/engine.js';
import { media } from '../engine/media.js';
import { usable } from '../engine/recording.js';
import { SAY } from '../space-play/table.js';
import { ANIMALS, NAMES, TODAY } from './words.js';

const KIT = new URL('../content/', import.meta.url).href, GAP = 480, SILENT = 650, { ctx } = audio;
const json = async (f) => { const r = await fetch(KIT + f); if (!r.ok) throw new Error(`${f} ${r.status}`); return r.json(); }, short = (g) => (g ?? '').split(/[;,(]/)[0].trim();
export const LOG = []; // what was played and when, for the checks
const LINES = {}, WORDS = {};

/** -> { text, en, parts: [{ text, url | null, ms, tokens }], ms } for { line } (a key of The Playroom's table) or { word } (a kit id); null when there is none. */
export const find = (what) => (what?.line ? LINES[what.line] : what?.word ? WORDS[what.word] : null) ?? null;
const whole = (kind, en, parts) => { let ms = 0; parts.forEach((p, i) => { p.at = ms + (i ? GAP : 0); ms = p.at + p.ms; }); return { kind, en, parts, ms }; };

export async function load() {
  const [kit, exs, timings] = await Promise.all([json('content.json'), json('examples.json'), json('timings.json')]), rows = Object.fromEntries(kit.words.map((w) => [w.id, w])), ex = Object.fromEntries(exs.examples.map((e) => [e.id, e]));
  // a word whose recording the kit rules out is written and marked as silent; never a stand-in
  const word = (id) => { const w = rows[id]; if (!w) { console.error('no kit word ' + id); return null; } const on = usable(w); return { text: w.display, en: short(w.gloss), url: on ? media(KIT + w.audio) : null, ms: on ? w.durationS * 1000 : SILENT, picture: w.image ? media(KIT + w.image) : null }; };
  for (const id of new Set([...Object.values(NAMES), ...Object.values(ANIMALS).map((a) => a.word)])) { const p = word(id); if (p) WORDS[id] = Object.assign(whole('word', p.en, [p]), { picture: p.picture }); }
  for (const [key, s] of Object.entries(SAY)) {
    if (s.ex) { // the same test as The Playroom's own (space-play/app.js)
      const e = ex[s.ex]; if (!e?.audio || e.captureFault || e.checks?.length || e.releaseOk === false) { console.error('no usable recording for ' + key); continue; }
      LINES[key] = whole('sentence', e.gloss[0].toUpperCase() + e.gloss.slice(1), [{ text: e.display, url: media(KIT + e.audio), ms: e.durationS * 1000, tokens: e.tokens.map((t, i) => { const a = timings.sentences[s.ex]?.[i]; return { text: t.text, at: a && a[2] >= timings.cutOff ? a : null }; }) }]);
    } else { const p = (s.words ?? [s.name]).map(word); if (p.every(Boolean)) LINES[key] = whole('words', p.map((x) => x.en).join(' + '), p); }
  }
  for (const t of TODAY) if (!LINES[t.line] || !WORDS[NAMES[t.thing]]) console.error('Today has nothing to say for ' + t.thing);
  audio.preload([...Object.values(WORDS), ...Object.values(LINES)].flatMap((l) => l.parts.map((p) => p.url)));
}

let playing = [], turn = 0;
export function hush() { turn++; for (const s of playing) { try { s.stop(); } catch { /* not begun */ } } playing = []; audio.bus.sfx.gain.setTargetAtTime(1, ctx.currentTime, .1); }
export const awake = () => ctx.state === 'running';
export const onAwake = (fn) => ctx.addEventListener('statechange', fn);
export const wake = () => ctx.resume().catch(() => {});

/** Plays a line so that it begins at `at` on the class's clock. A device that is late joins in where the others are. */
export async function play(item, at, now, n) {
  hush(); const mine = turn; if (!item || !awake()) return; const urls = item.parts.map((p) => p.url), bufs = []; for (const u of urls) bufs.push(u ? (await audio.preload([u]))[0] : null); if (mine !== turn) return;
  const lag = ctx.outputLatency || ctx.baseLatency || 0, t0 = ctx.currentTime + (at - now()) / 1000 - lag; // so that it leaves the loudspeaker then
  item.parts.forEach((p, i) => { const buf = bufs[i]; if (!buf) return; const when = t0 + p.at / 1000, late = Math.max(0, ctx.currentTime - when); if (late > buf.duration * .6) return;
    const s = ctx.createBufferSource(); s.buffer = buf; s.connect(audio.bus.speech); s.start(Math.max(when, ctx.currentTime), late); playing.push(s);
    LOG.push({ n, part: i, url: p.url, late, wall: performance.timeOrigin + performance.now() + (when + late - ctx.currentTime + lag) * 1000 }); }); // wall: this device's own clock when the first sound is heard
  if (playing.length) { audio.bus.sfx.gain.setTargetAtTime(.5, ctx.currentTime, .02); audio.bus.sfx.gain.setTargetAtTime(1, t0 + item.ms / 1000, .1); }
}
