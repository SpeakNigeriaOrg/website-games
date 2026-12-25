// Real recordings only. A form with no take that may be played stays quiet and says so on the page; nothing is ever stitched or synthesized.
import { usable } from '../../engine/recording.js';
import { media } from '../../engine/media.js';
import { L } from './lines.js';

const KIT = '../../content/', get = (f) => fetch(KIT + f).then((r) => { if (!r.ok) throw new Error(`${f} ${r.status}`); return r.json(); }), url = {};
/** Settles when it is known what may be played. */
export const ready = Promise.all([get('content.json'), get('examples.json')]).then(([kit, ex]) => {
  const words = new Map(kit.words.map((w) => [w.id, w])), sents = new Map(ex.examples.map((e) => [e.id, e]));
  for (const [k, l] of Object.entries(L)) {
    if (l.kit) { const w = words.get(l.kit); if (usable(w, 'hear')) url[k] = media(KIT + w.audio); }
    if (l.ex) { const e = sents.get(l.ex); if (e?.audio && e.releaseOk && !e.captureFault) url[k] = media(KIT + e.audio); }
  }
  return true;
}, () => false);
export const recorded = (k) => !!(L[k].ex || L[k].kit), playable = (k) => !!url[k];
export const said = []; // for scripted play-throughs

let one = null, stopOne = null, turn = 0;
export function hush() { turn++; stopOne?.(); }
/** Plays a form; spans: one element for each of its words, lit as they are said. True when it was heard to the end. */
export async function say(k, spans = [], button = null) {
  hush(); const mine = turn; await ready; if (mine !== turn || !url[k]) return false;
  said.push(k); one ??= new Audio(); const a = one, time = L[k].time ?? [];
  return new Promise((done) => {
    let raf = 0, over = false;
    const end = (whole) => { if (over) return; over = true; cancelAnimationFrame(raf); clearTimeout(cap); stopOne = null; a.pause(); a.onended = a.onerror = null; for (const s of spans) s.classList.remove('now'); button?.classList.remove('on'); done(whole); };
    const cap = setTimeout(() => end(false), 12000); stopOne = () => end(false); // never left waiting for a sound that does not come
    const light = () => { const t = a.currentTime; spans.forEach((s, i) => s.classList.toggle('now', !!time[i] && t >= time[i][0] && t < time[i][1])); raf = requestAnimationFrame(light); };
    a.onended = () => end(true); a.onerror = () => end(false);
    a.src = url[k]; button?.classList.add('on'); a.play().then(() => { if (!over && time.length && spans.length === time.length) light(); }, () => end(false));
  });
}

// ---- small noises, made here
let ctx = null;
const on = () => { try { ctx ??= new AudioContext(); if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; } catch { return null; } };
function tone(f, d, type = 'sine', v = .1, slide = 1, at = 0) { const c = on(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * slide, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d); }
export const fx = {
  boing: () => { tone(180, .22, 'triangle', .12, 1.9); tone(330, .16, 'sine', .06, .6, .12); }, gulp: () => { tone(420, .16, 'sine', .14, .4); tone(180, .12, 'sine', .12, 1.7, .15); }, pop: () => tone(420, .13, 'sine', .12, 1.8), soft: () => tone(260, .2, 'sine', .08, .8),
  rub: () => tone(320, .07, 'sine', .03, 1.2), coin: () => { tone(1250, .09, 'square', .025); tone(1680, .16, 'square', .025, 1, .06); }, simmer: (p) => tone(130 + p * 190, .09, 'sine', .04, 1.3), snap: () => { tone(900, .05, 'square', .05); tone(240, .12, 'triangle', .14, .7, .03); }, good: () => [523, 659, 784].forEach((f, i) => tone(f, .2, 'triangle', .08, 1, i * .08)),
};
