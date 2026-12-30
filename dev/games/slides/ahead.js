// Fetches the pictures of a class before they are needed, so that a class on a weak connection runs from what the device has already:
// first those that the next slide opens with, then, two at a time, whatever else it may show, and then the slides after it.
import { W } from './words.js';
import { STRIPS } from './art/meta.js';
import { TILE } from './body-shapes.js';
import { shots } from './kinds/film.js';
import { picOf } from './pieces.js';
import { art, strip, fetchPic } from './people.js';
import { picture } from './ui.js';
const TWO = ['child', 'friend'], PLACES = ['bath', 'farm', 'forest', 'hills', 'kitchen', 'night', 'room', 'school', 'yard'], GESTURES = ['think', 'puzzled', 'shrug'], cross = (who, acts) => who.flatMap((w) => acts.map((a) => [a, w]));
/** what a kind of slide shows of itself: [what somebody does, who] or the name of a drawing */
const OWN = { friends: () => cross(TWO, ['listen', 'talk', 'smile']), think: () => cross(['child'], ['listen', 'think', 'shrug', 'talk', 'glad']), simon: () => cross(TWO, ['listen']), windows: () => ['place-night'], coming: () => ['place-yard'], visit: () => ['place-yard', ['smile', 'child'], ['smile', 'friend']], stage: () => ['place-yard'], parrot: () => ['parrot', 'place-yard'], sky: () => ['place-hills', 'orb-sun', 'orb-moon', 'house'], shop: () => ['basket'], likes: () => ['one-shake-child', 'one-smile-child', 'one-glad-child'], heard: () => ['one-shake-child', 'one-smile-child', 'one-glad-child'], river: (d) => [d.who ?? 'frog'], film: (d) => d.tone ? ['drumstrip', 'place-nightyard', ...cross(['dad', 'mum', 'child', 'friend', 'grandma'], ['dance', 'smile', 'talk'])] : [], song: (d) => [...d.lines.map((l) => l[5]).filter(Boolean), ...cross(d.cast ?? ['child', 'mum', 'friend'], ['smile'])], line: (d) => cross(d.cast ?? (d.pic ? [] : TWO), ['smile', 'wave', 'clap']), season: () => ['place-hills', 'darkcloud', 'sun', 'tree'] };
const CAST = { song: ['child', 'mum', 'friend'], simon: TWO, line: TWO, bubble: TWO };
/** the pictures of a slide: [those it opens with, those that may follow] */
export function needs(d) { const sure = new Set(), later = new Set(), does = (to, act, who) => { if (STRIPS[act === 'come' || act === 'leave' ? 'walk' : act] && !(GESTURES.includes(act) && !TWO.includes(who))) to.add(strip(act, who)); };
  const word = (id) => { const w = W[id]; if (w.part) { const [f] = TILE[w.part] ?? []; if (f) sure.add(art('fig-' + ({ armup: 'child', foot: 'sit' }[f] ?? f))); } else if (d.kind !== 'simon') { const p = picture(id); if (p) sure.add(p); } if (w.act && !w.part) for (const c of CAST[d.kind] ?? w.cast ?? ['child']) does(d.kind === 'cards' ? sure : later, w.act, c); };
  const pair = ([who, act]) => { const w = W[who], a = W[act]?.act; if (w?.cast && a) for (const c of w.cast) does(sure, a, c); };
  for (const o of OWN[d.kind]?.(d) ?? []) if (typeof o === 'string') sure.add(art(o)); else does(sure, ...o);
  if (d.kind === 'build') for (const r of [d, ...(d.then ?? [])]) { for (const [y, en] of r.parts) { const p = picOf(y, en); if (p?.[0] === '=') sure.add(art(p.slice(1))); else if (W[p]) word(p); } if (r.draw) sure.add(art(r.draw)); }
  if (['act', 'change'].includes(d.kind)) { const said = new Set(); (function all(o) { if (typeof o === 'string') said.add(o); else if (o && typeof o === 'object') Object.values(o).forEach(all); })([d.who, d.verbs, d.rails, d.scene]); const w = [...said].filter((s) => Object.hasOwn(W, s)).map((s) => W[s]), cast = new Set([...w.flatMap((v) => (!v.act && v.cast) || []), ...(d.scene?.cast ?? [])]); for (const [a, c] of cross([...cast], w.filter((v) => v.act).map((v) => v.act))) does(later, a, c); }
  (function walk(o, cast, key) { if (typeof o === 'string') {
      if (PLACES.includes(o) && ['bg', 'place', 'in'].includes(key)) sure.add(art('place-' + o)); else if (key === 'clue' || key === 'draw' || key === 'd') sure.add(art(o)); else if (o[0] === '=') sure.add(art(o.slice(1))); else if (['act', 'acts'].includes(key) || (key === 'lines' && STRIPS[o])) for (const c of cast) does(d.kind === 'film' ? sure : later, o, c); else if (Object.hasOwn(W, o)) word(o); return; }
    if (!o || typeof o !== 'object') return; if (Array.isArray(o)) { for (const e of o) walk(e, cast, key); return; }
    const c = typeof o.who === 'string' && !W[o.who] ? [o.who] : Array.isArray(o.cast) ? o.cast : cast; if (Array.isArray(o.cast) && Array.isArray(o.acts)) o.cast.forEach((w, i) => does(sure, o.acts[i], w)); if (o.part && d.kind === 'simon') for (const n of ['on-', 'near-']) sure.add(art(n + o.part)); if (W[o.w]?.part && d.kind === 'simon') for (const n of ['on-', 'near-']) sure.add(art(n + W[o.w].part));
    for (const k in o) if (!['say', 'tell', 'en', 'title', 'yo', 'lead', 'why', 'whole'].includes(k)) walk(o[k], c, k); })(d.kind === 'film' ? shots(d) : d, CAST[d.kind] ?? d.cast ?? TWO, '');
  if (d.kind === 'stage') d.plays.forEach(pair); if (d.kind === 'parrot') for (const c of d.calls) if (Array.isArray(c.see)) pair(c.see);
  for (const s of sure) later.delete(s); return [[...sure], [...later]]; }

const had = new Set(); let line = [], busy = 0, wait = 0;
const next = () => { while (busy < 2 && line.length) { const src = line.shift(); if (had.has(src)) continue; had.add(src); busy++; const on = () => { busy--; next(); }; fetchPic(src, on, on, 'low'); } };
/** the slide on the screen has all its pictures */
const settled = () => { const b = document.getElementById('slide'); return [...b.querySelectorAll('img')].every((i) => i.complete) && [...b.querySelectorAll('.person i:not(.near)')].every((i) => i.style.backgroundImage); };
export function ahead(slides, i, tries = 0) { clearTimeout(wait); line = []; if (!settled() && tries < 40) { wait = setTimeout(() => ahead(slides, i, tries + 1), 150); return; } // what is on the screen comes first
  const rest = slides.slice(i + 1).map(needs); for (const s of rest[0]?.[0] ?? []) if (!had.has(s)) { had.add(s); fetchPic(s); }
  wait = setTimeout(() => { if (navigator.connection?.saveData) return; line = [...(rest[0]?.[1] ?? []), ...rest.slice(1).flatMap((r) => r[0]), ...rest.slice(1).flatMap((r) => r[1])]; next(); }, 1200); }
export const fetched = had;
