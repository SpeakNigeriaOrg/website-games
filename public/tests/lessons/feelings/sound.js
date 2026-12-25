// Real recordings only. A form with no take that may be played stays quiet and says so on the page; nothing is ever stitched or synthesized.
import { usable } from '../../engine/recording.js';
import { media } from '../../engine/media.js';
import { L } from './lines.js';

const KIT = '../../content/', get = (f) => fetch(KIT + f).then((r) => { if (!r.ok) throw new Error(`${f} ${r.status}`); return r.json(); });
const url = {}, NEEDS = (l) => l.ex || l.kit;
/** Settles when it is known what may be played. */
export const ready = Promise.all([get('content.json'), get('examples.json')]).then(([kit, ex]) => {
  const words = new Map(kit.words.map((w) => [w.id, w])), sents = new Map(ex.examples.map((e) => [e.id, e]));
  for (const [k, l] of Object.entries(L)) {
    if (l.kit) { const w = words.get(l.kit); if (usable(w, 'hear')) url[k] = media(KIT + w.audio); }
    if (l.ex) { const e = sents.get(l.ex); if (e?.audio && e.releaseOk && !e.captureFault) url[k] = media(KIT + e.audio); }
  }
  return true;
}, () => false);
/** What the page should say of a form before the kit has been read: whether a recording is meant to exist. */
export const recorded = (k) => !!NEEDS(L[k]);
export const playable = (k) => !!url[k];
export const said = []; // for scripted play-throughs

let one = null, stopOne = null, turn = 0;
export function hush() { turn++; stopOne?.(); }
/** Plays a form; spans: one element for each of its words, lit as they are said. Resolves true when it was heard to the end,
 * false when something else took over or there is nothing to play. */
export async function say(k, spans = [], button = null) {
  hush(); const mine = turn; await ready; if (mine !== turn) return false;
  said.push(k); if (!url[k]) return false; if (L[k].from) return end(k, spans, button, mine);
  one ??= new Audio(); const a = one, time = L[k].time ?? [];
  return new Promise((done) => {
    let raf = 0, over = false;
    const end = (whole) => { if (over) return; over = true; cancelAnimationFrame(raf); clearTimeout(cap); stopOne = null; a.pause(); a.onended = a.onerror = null; for (const s of spans) s.classList.remove('now'); button?.classList.remove('on'); done(whole); };
    const cap = setTimeout(() => end(false), 12000); // never left waiting for a sound that does not come
    stopOne = () => end(false);
    const light = () => { const t = a.currentTime; spans.forEach((s, i) => s.classList.toggle('now', !!time[i] && t >= time[i][0] && t < time[i][1])); raf = requestAnimationFrame(light); };
    a.onended = () => end(true); a.onerror = () => end(false);
    a.src = url[k]; button?.classList.add('on'); a.play().then(() => { if (!over && time.length && spans.length === time.length) light(); }, () => end(false));
  });
}

/** The end of a recorded sentence, from a silence before a word to its last sound: nothing is joined to it. */
const cuts = {};
async function end(k, spans, button, mine) {
  const c = on(), { from, time } = L[k]; if (!c) return false; button?.classList.add('on'); const off = () => { button?.classList.remove('on'); for (const s of spans) s.classList.remove('now'); };
  let buf; try { buf = await (cuts[k] ??= fetch(url[k]).then((r) => r.arrayBuffer()).then((b) => c.decodeAudioData(b))); } catch { delete cuts[k]; off(); return false; }
  if (mine !== turn) { off(); return false; }
  return new Promise((done) => {
    const s = c.createBufferSource(), g = c.createGain(), t0 = c.currentTime; let raf = 0, over = false;
    const stop = (whole) => { if (over) return; over = true; stopOne = null; cancelAnimationFrame(raf); clearTimeout(cap); off(); done(whole); }, cap = setTimeout(() => stop(false), 8000), light = () => { const t = c.currentTime - t0 + from; spans.forEach((x, i) => x.classList.toggle('now', !!time[i] && t >= time[i][0] && t < time[i][1])); raf = requestAnimationFrame(light); };
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(1, t0 + .02); s.buffer = buf; s.connect(g).connect(c.destination); s.onended = () => stop(true); stopOne = () => { try { s.stop(); } catch { /* not begun */ } stop(false); }; s.start(0, from); if (spans.length === time.length) light();
  });
}

// ---- small noises, made here
let ctx = null;
const on = () => { try { ctx ??= new AudioContext(); if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; } catch { return null; } };
function tone(f, d, type = 'sine', v = .1, slide = 1, at = 0) { const c = on(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * slide, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d); }
export const fx = {
  tap: () => tone(700, .06, 'triangle', .07), pop: () => tone(420, .13, 'sine', .12, 1.8), soft: () => tone(260, .2, 'sine', .08, .8),
  rumble: () => { tone(72, .5, 'sine', .22, .7); tone(95, .3, 'triangle', .1, .6, .22); }, creak: () => tone(170, .28, 'triangle', .06, 1.5),
  rub: () => tone(320, .07, 'sine', .03, 1.2), good: () => [523, 659, 784].forEach((f, i) => tone(f, .2, 'triangle', .08, 1, i * .08)),
};
