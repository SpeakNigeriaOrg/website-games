// Everything a lesson piece makes heard. A voice is always a recording: a whole one, one syllable of it, or words cut out of a recorded sentence where
// content/timings.json allows it. The drum is a plain pitched note that shows how high a syllable is; it never stands in for a voice. A form with no recording stays silent.
//   say({ audio: 'audio/x.mp3', cut: [from, to] })   a file of the kit that the lesson has already asked usable() about
//   say({ kit: 'o_se_thank_you' })                    a word of the kit by its id: recordingOf() answers, and a recording that is ruled out is not played
import { media } from '../media.js';
import { recordingOf } from '../recording.js';
const KIT = new URL('../../content/', import.meta.url).href;
/** What was asked for, in order: check scripts read it. */ export const said = [];
let ac = null, live = [], turn = 0; const before = [];
const ctx = () => { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume().catch(() => {}); return ac; };
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const bufs = new Map(), load = (url) => { if (!bufs.has(url)) bufs.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => ctx().decodeAudioData(b)).catch((e) => { bufs.delete(url); throw e; })); return bufs.get(url); };
/** f runs whenever something is about to be heard, to silence another player on the page. */ export const onHush = (f) => { before.push(f); };
/** Silence, now. Whatever was waiting to be heard is dropped too. */
export function hush() { turn++; for (const f of before) f(); for (const n of live) try { n.stop(); } catch { /* already over */ } live = []; }
const keep = (n) => { live.push(n); n.onended = () => { live = live.filter((x) => x !== n); }; return n; };
/** Plays a recording. Resolves true if it was heard to the end, false if something else began or there was no sound. began(ms) as it starts, with its length. item: as above, or a file. */
export async function say(item, { cut = item?.cut ?? null, began } = {}) {
  hush(); const mine = turn; let file = typeof item === 'string' ? item : item?.audio, url = file ? media(KIT + file) : null;
  if (!file && item?.kit) { const r = await recordingOf(item.kit, 'hear').catch(() => null); if (mine !== turn) return false; if (r && !r.standIn) { url = r.url; file = 'kit:' + item.kit; } }
  if (!url) return false; said.push(file + (cut ? '#' + cut.join('-') : ''));
  try {
    const buf = await load(url), c = ctx(); if (mine !== turn) return false;
    const n = keep(c.createBufferSource()), v = c.createGain(), a = cut?.[0] ?? 0, d = (cut?.[1] ?? buf.duration) - a, t = c.currentTime + .02; n.buffer = buf; n.connect(v).connect(c.destination);
    v.gain.setValueAtTime(cut ? 0 : 1, t); if (cut) { v.gain.linearRampToValueAtTime(1, t + .015); v.gain.setValueAtTime(1, t + d - .04); v.gain.linearRampToValueAtTime(0, t + d); }
    n.start(t, a, d); began?.(d * 1000); await wait(d * 1000 + 60); return mine === turn;
  } catch { began?.(600); await wait(600); return mine === turn; } // no sound to be had: the page goes on
}
const HZ = { L: 262 * 2 ** (-5 / 12), M: 262, H: 262 * 2 ** (5 / 12) }; // a fourth apart, as on the site's talking drum
export const BEAT = 300;
/** Notes on a drum, one for each height in tones ('MH'). beat(i) as each is struck. Resolves when they have been. */
export async function drum(tones, { beat = BEAT, onBeat } = {}) {
  hush(); const mine = turn; said.push('drum:' + tones); let c; try { c = ctx(); } catch { return false; }
  [...tones].forEach((k, i) => { setTimeout(() => mine === turn && onBeat?.(i), i * beat); const t = c.currentTime + .01 + i * beat / 1000, f = HZ[k]; for (const [m, a, type] of [[1, .34, 'sine'], [2, .11, 'sine'], [3.01, .04, 'triangle']]) { const o = keep(c.createOscillator()), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f * m * 1.12, t); o.frequency.exponentialRampToValueAtTime(f * m, t + .035); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + .36); o.connect(g).connect(c.destination); o.start(t); o.stop(t + .38); } });
  await wait(tones.length * beat + 60); return mine === turn;
}
const blip = (f, len, vol, slide = 1, at = 0, type = 'triangle') => { try { const c = ctx(), t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * slide, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(c.destination); o.start(t); o.stop(t + len + .02); } catch { /* silent */ } };
export const pop = () => blip(320, .1, .12, 1.7), tick = () => blip(900, .03, .05), whoosh = () => blip(180, .5, .05, 5), boing = () => { blip(260, .16, .1, .6); blip(170, .22, .09, 1.5, .12); }, chime = () => [523, 659, 784].forEach((f, i) => blip(f, .3, .07, 1, i * .07));
/** The train's two sounds. */ export const toot = () => { blip(330, .4, .05, .98, 0, 'sawtooth'); blip(415, .4, .05, .98, 0, 'sawtooth'); }, chug = (n = 5) => { for (let i = 0; i < n; i++) blip(i % 2 ? 90 : 120, .09, .12, .5, i * .19, 'square'); };
