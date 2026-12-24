// Puppets: people, animals and motorbikes that move. A pose is a set of numbers that travel and drawings that are swapped; faces are never bent.
// Timing rules: artlab/r3-animated/STYLE.md. Springs, tracks and easings are the ones the window game and the story use.
import { Track, Loose, bounds, celCanvas, markup, on, frame, paintFrame, place } from './core.js';
import { FACES, cast, personFrame, pose } from './people.js';
import { animalAct, animalFrame, beast } from './animals.js';
import { okadaFrame, plateFrame, propFrame } from './props.js';

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const base = (o) => ({ x: o.x ?? 0, y: o.y ?? 0, s: o.s ?? 1, breathes: o.breathes ?? 1, blinkAt: 700 + Math.random() * 2200 });
/** Somebody who can act. o: x, y (their soles), s (scale), pose, face; the rest as cast(). Every joint is a number on .t.p. */
export function actor(who, o = {}) {
  const c = cast(typeof who === 'string' ? { preset: who, ...o } : { ...who, ...o }), plait = new Loose(520, 13, .8), a = { ...base(o), c, t: new Track(pose(c, o.pose || 'stand', o.face ? FACES[o.face] : {})), L: { a: 0, blink: 0, breath: 0, say: '' }, talking: 0,
    /** Joints: turn, bend or move anything. */ joints(to, ms = 200, e = 'back') { a.t.to(ms, to, e); return a; },
    /** Go to a named pose (POSES). */ pose(name, ms = 220, e = 'back') { const { x, y, ph, ...to } = pose(c, name), { mouth, eN, eF, bN, bF, brN, brF, ...body } = to; a.t.to(ms, /sleep|cheer/.test(name) ? to : body, e); return a; },
    /** Swap the face (FACES). */ face(name, ms = 90) { if (!FACES[name]) throw new Error(`artkit: no face "${name}"`); a.t.to(ms, FACES[name], 'out'); return a; },
    hop(n = 1, h = 26, ms = 170) { for (let i = 0; i < n; i++) a.t.to(ms, { up: h }, 'out').to(ms, { up: 0 }, 'in'); return a; },
    nod(n = 2) { const h = a.t.p.hr; for (let i = 0; i < n; i++) a.t.to(110, { hr: h - 7 }, 'io').to(130, { hr: h + 3 }, 'io'); a.t.to(90, { hr: h }, 'io'); return a; },
    shake(n = 2) { const h = a.t.p.hr; for (let i = 0; i < n; i++) a.t.to(90, { hx: -5, hr: h - 4 }, 'io').to(110, { hx: 5, hr: h + 4 }, 'io'); a.t.to(80, { hx: 0, hr: h }, 'io'); return a; },
    /** Towards something, held long enough to read, and back. */ leanIn(by = -12, hold = 420) { const { lean, hr } = a.t.p; a.t.to(70, { lean: lean - by * .25 }, 'out').to(170, { lean: lean + by, hr: hr - by * .3, hx: by * .5 }, 'back').hold(hold).to(220, { lean, hr, hx: 0 }, 'io'); return a; },
    wave(n = 3) { const w = pose(c, 'wave'), s = pose(c, 'stand'), q = { nx: w.nx, ny: w.ny, hN: w.hN, rN: w.rN }; a.t.to(200, q); for (let i = 0; i < n; i++) a.t.to(130, { nx: w.nx + 10, rN: w.rN + 20 }, 'io').to(130, { nx: w.nx - 8, rN: w.rN - 14 }, 'io'); a.t.to(80, { rN: 90 }, 'lin').to(180, { nx: s.nx, ny: s.ny, hN: s.hN }, 'io').to(0, { rN: null }); return a; },
    /** Walk or run by dx units (as shown) in ms. */ go(dx, ms = 1500, how = 'walk') { const p = a.t.p, k = how === 'run' ? 'run' : 'go'; a.t.to(120, { [k]: 1, lean: how === 'run' ? -10 : -2 }, 'io').to(ms, { ph: p.ph + ms / (how === 'run' ? 62 : 105), x: p.x + dx / a.s }, 'lin').to(140, { [k]: 0, lean: 0 }, 'io'); return a; },
    /** The mouth of somebody speaking, for as long as the recording lasts. */ say(ms) { a.talking = ms; return a; },
    step(ms, clock) { a.t.step(ms); const p = a.t.p; plait.step(ms / 1000, p.x * c.flip + p.hr * 1.3 + p.rot * .8 + p.up); a.L.a = plait.a; blink(a, clock); a.L.breath = a.breathes && !calm() ? Math.round(Math.sin(clock / 540 + a.x) * 1.5) : 0; a.talking = Math.max(0, a.talking - ms); a.L.say = a.talking > 0 ? ['oh', 'press', 'oh', 'calm'][Math.floor(clock / 125) % 4] : ''; },
    items: () => personFrame(c, a.t.p, a.L) }; return a;
}
const blink = (a, clock) => { if (clock > a.blinkAt) { a.L.blink = 1; if (clock > a.blinkAt + 110) { a.L.blink = 0; a.blinkAt = clock + 1800 + Math.random() * 2600; } } };
/** An animal that can act: beastActor('goat').act('joy'). */
export function animalActor(name, o = {}) {
  const d = beast(name), F = new Track({ ...d.feet }), L = { blink: 0, ...Object.fromEntries(Object.entries(d.loose).map(([k, q]) => [k, new Loose(...q)])) }, a = { ...base(o), t: new Track({ ...d.pose, ...o.pose }), F, L, flip: o.facing === 'right' ? -1 : 1,
    act(n, ...more) { animalAct(name, n, a.t, F, ...more); return a; }, joints(to, ms = 200, e = 'back') { a.t.to(ms, to, e); return a; }, hop(n = 1, h = 20, ms = 150) { const k = d.whole ? 'up' : 'y'; for (let i = 0; i < n; i++) a.t.to(ms, { [k]: d.whole ? h : -h }, 'out').to(ms, { [k]: 0 }, 'in'); return a; },
    step(ms, clock) { a.t.step(ms); F.step(ms); const q = d.push(a.t.p); for (const k in d.loose) L[k].step(ms / 1000, q[k]); blink(a, clock); }, items: () => animalFrame(name, a.t.p, L, a.F.p, 0, a.flip) }; return a;
}
/** Something that only travels: thing('bowl', { x, y }), thing(plateFrame('iresi_rice')), thing(okadaFrame({ rider: 'father' })). */
export function thing(what, o = {}) { const it = typeof what === 'string' ? propFrame(what) : what, a = { ...base(o), t: new Track({ x: 0, y: 0, r: 0 }), joints(to, ms = 200, e = 'back') { a.t.to(ms, to, e); return a; }, step(ms) { a.t.step(ms); }, items: () => frame(() => on(a.t.p.x, a.t.p.y, a.t.p.r, 1, 1, () => place(it))) }; return a; }

/** A stage in host. view: [x, y, w, h] in units. renderer: 'canvas' (default: quickest, with the rough painted edge) or 'svg' (one <g data-part> to a part).
 * add(actor) draws in the order added. It stops when it is out of sight; stop() ends it. With reduced motion every act arrives at once. */
export function stage(host, { view, renderer = 'canvas', title = '' }) {
  const [vx, vy, vw, vh] = view, cast = [], svgNS = 'http://www.w3.org/2000/svg', el = renderer === 'svg' ? document.createElementNS(svgNS, 'svg') : document.createElement('canvas'); let nodes = [], clock = 0, last = 0, on1 = true, raf = 0;
  if (title) { el.setAttribute('role', 'img'); el.setAttribute('aria-label', title); } else el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'display:block;width:100%'; el.style.aspectRatio = `${vw} / ${vh}`; if (renderer === 'svg') el.setAttribute('viewBox', view.join(' ')); host.append(el);
  const all = () => frame(() => { for (const a of cast) on(a.x, a.y, 0, a.s, a.s, () => place(a.items())); });
  function draw() {
    const items = all();
    if (renderer === 'svg') { const sig = items.map((q) => q.n).join(); if (el.dataset.sig !== sig) { el.dataset.sig = sig; el.innerHTML = markup(items); nodes = [...el.querySelectorAll('[data-part]')]; } items.forEach((q, i) => { const m = `matrix(${q.m.map((v) => v.toFixed(3)).join(' ')})`; if (nodes[i].at !== m) { nodes[i].at = m; nodes[i].setAttribute('transform', m); if (q.clip) nodes[i].parentNode.previousSibling.firstChild.setAttribute('transform', `matrix(${q.clip.m.map((v) => v.toFixed(3)).join(' ')})`); } }); return; }
    const dpr = Math.min(2, devicePixelRatio || 1), w = Math.round((el.clientWidth || vw) * dpr), h = Math.round(w * vh / vw); if (el.width !== w || el.height !== h) { el.width = w; el.height = h; } const x = el.getContext('2d'), z = w / vw; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.setTransform(z, 0, 0, z, -vx * z, -vy * z);
    for (const a of cast) { x.save(); x.translate(a.x, a.y); x.scale(a.s, a.s); paintFrame(x, a.items(), Math.min(3, Math.max(.4, Math.ceil(z * a.s * 5) / 5))); x.restore(); }
  }
  function tick(now) { raf = requestAnimationFrame(tick); if (!on1) { last = now; return; } const d = Math.min(50, now - last || 16); last = now; clock += d; for (const a of cast) a.step(calm() ? 60000 : d, clock); S.onframe?.(clock); draw(); }
  const seen = new IntersectionObserver((e) => { on1 = e.at(-1).isIntersecting; }); seen.observe(el);
  const S = { el, cast, add(a) { cast.push(a); return a; }, remove(a) { cast.splice(cast.indexOf(a), 1); }, draw, onframe: null, stop() { cancelAnimationFrame(raf); seen.disconnect(); }, start() { raf = requestAnimationFrame(tick); return S; } }; return S.start();
}
export { bounds, celCanvas, okadaFrame, paintFrame, plateFrame, pose, FACES };
