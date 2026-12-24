// One picture and everything that moves in it. The game (app.js) says who is where and what happens; nothing here knows any rules.
// Three views, one drawing routine: 'who' (two windows, shutters), 'both' (the same wall, table up, plates on it) and 'close' (one window,
// the art test's staging). A view is a list of slots { frame, guest, shut }, a frame for the child and the height of the table's edge.
// The painted parts are the plain scripts in paint/, copied from artlab/r3-animated; their names (put, on, Track, GUESTS, …) are globals.
const $ = (id) => document.getElementById(id);
const cv = $('a'), wall = $('w'), tab = $('t'), near = $('b'), Q = new URLSearchParams(location.search);
export const S = { W: 0, H: 0, wide: false, mode: 'who', slots: [], plates: [], held: null, crumbs: [], clock: 0, size: 120, place: +(Q.get('place') || 1), talkUntil: 0, ready: false };
export const bubble = new Track({ s: 0, r: 0 });
export const table = new Track({ e: 0 }); // the table edge on the two-window wall, px
const Z = new Track({ k: 0 }); let zoomSlot = 0;
export const C = new Track({ ...CHILD0, sx: 0, sy: 0 }); // the child; sx, sy: carried off the view, px
const CL = { plait: new Loose(520, 13, .8), cblink: 0 }; let cblinkAt = 2600;
const calm = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches; // less motion: cuts in place of the zoom, no breathing
let DPR = 1, G0 = null, F2 = [], CF = null, geo = {}, dirty = true;
if (!PLACES[S.place]) S.place = 1;

// ---- people
export function guest(key) {
  const d = GUESTS[key]; return { key, d, id: d.id, t: new Track({ ...d.pose }), F: new Track({ ...d.feet }), L: { blink: 0, ...Object.fromEntries(Object.entries(d.loose).map(([k, a]) => [k, new Loose(...a)])) }, blinkAt: 900 + Math.random() * 2000 };
}
const loose = (q) => Object.keys(q.d.loose).map((k) => q.L[k]);

// ---- where things go
export function layout() {
  const W = S.W = innerWidth, H = S.H = innerHeight, wide = S.wide = W > H, old = CELPX; DPR = Math.min(2, devicePixelRatio || 1);
  // close view: the art test's own arithmetic
  const room = wide ? H * .345 : Math.max(276, Math.min(H * .44, W * .98)), s = Math.min(W / 360, (H - room) / (wide ? 318 : 368));
  G0 = { s, x: wide ? W * .5 - 215 * s : (W - 360 * s) / 2, y: H - room - 372 * s };
  // the wall with two windows
  const e = H - room, cs = wide ? s * .82 : s * .74, k = Math.min(wide ? W * .27 / 262 : (W - 8) / 2 / 263, (e - (wide ? 4 : 0)) / (wide ? 345 : 372)), hw = 338 * k, top = wide ? Math.max(4, (e - hw) / 2) : Math.max(4, Math.min(58, (e - hw - 120 * cs) * .8)), dx = wide ? 131 * k + 84 * cs : W / 4;
  F2 = [-1, 1].map((q) => ({ s: k, x: W / 2 + q * dx - 116 * k, y: top - 11 * k }));
  geo = { room, e, low: Math.min(H - 80, e + (H - e) * (wide ? .42 : .46)), cs, sill: top + hw };
  if (!table.busy) table.p.e = S.mode === 'both' ? e : geo.low;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  const px = s * DPR; if (Math.abs(px - old) > .01) { CELPX = PX = px; CELS.clear(); WAITING.clear(); childCels(); bitCels(); for (const q of Object.values(GUESTS)) q.cels(); foodCels(Math.max(1.4, plateSize(3).d / 100 * DPR)); }
  SIGNX = (60 - G0.x) / s; paintWall(wall, W, H, F2, geo.low - 104 * geo.cs, DPR); paintTable(tab, W, H - e + 4, s, DPR); S.nearPainted = false; tab.style.height = (H - e + 14) + 'px'; setView(S.mode); placePlates(); dirty = true;
}
/** The close view's still picture, painted when there is time (or when it is first needed). */
export function paintNear() { if (S.nearPainted) return; S.nearPainted = true; const g0 = G0; paintPlace(near, S.place, S.W, S.H, S.H - geo.room, g0.s, g0.x, DPR); }
export function setView(mode) {
  S.mode = mode; const close = mode === 'close'; if (close) paintNear(); near.style.opacity = close ? 1 : 0; wall.style.visibility = tab.style.visibility = close ? 'hidden' : 'visible';
  S.slots.forEach((q, i) => { q.frame = close ? G0 : F2[i]; }); const cs = mode === 'both' && !S.wide ? Math.min(geo.cs, Math.max(.5, (geo.e - geo.sill + 26) / 250)) : geo.cs; CF = close ? G0 : { s: cs, x: S.W / 2 - 292 * cs, y: 0 }; // small enough to stay under the sills if (!table.busy && !close) table.p.e = mode === 'both' ? geo.e : geo.low;
  Object.assign(C.p, { sx: 0, sy: 0 }); dirty = true;
}
export const edge = () => (S.mode === 'close' ? G0.y + 372 * G0.s : table.p.e);
export const tableTo = (up, ms = 300) => table.cut().to(ms, { e: up ? geo.e : geo.low }, 'io');
function plateSize(n) { const { W, wide } = S, room = geo.room - (wide ? 0 : 26); return wide ? { d: Math.min(150, room * .92, (W - 40) / n * .9) } : n <= 2 ? { d: Math.min(W * .46, room * .72, 200) } : { d: Math.min(W * .43, (room - 8) / 1.86, 176) }; }
function spots(n) {
  const { W, H, wide } = S, top = geo.e, room = H - top - (wide ? 0 : 26), { d } = plateSize(n);
  if (wide) { const gap = Math.min(d * 1.24, (W - 20 - d) / Math.max(1, n - 1)); return { d, at: Array.from({ length: n }, (_, i) => [W / 2 + (i - (n - 1) / 2) * gap, top + room * .53 + (i % 2 ? 4 : -4)]) }; }
  if (n <= 2) return { d, at: [[W * .265, top + room * .46], [W * .735, top + room * .55]] };
  const y0 = top + d * .47, y1 = top + room - d * .47; return n === 3 ? { d, at: [[W * .24, y0 + 6], [W * .765, y0], [W * .5, y1]] } : { d, at: [[W * .25, y0], [W * .74, y0 + 3], [W * .27, y1 - 2], [W * .755, y1]] };
}
export function placePlates() { if (!S.count) return; const q = spots(S.count); S.size = q.d; S.plates.forEach((p) => { if (p.leaving) return; p.home = q.at[p.i]; p.d = q.d; if (p !== S.held) { p.t = null; Object.assign(p, { x: p.home[0], y: p.home[1], s: 1, r: 0, k: 1 }); } }); } // a turned phone: a plate on its way is simply there
/** Where the finger may land: a plate (its disc, squared, kept off the bottom 40 px where wrists rest) and a window with its frame. */
export function plateBox(p) { const d = Math.max(108, S.size), [x, y] = p.home, h = Math.max(54, d * .42), b = Math.min(y + h, Math.max(y + 54, S.H - (S.wide ? 6 : 34))), w = Math.max(108, d - 14); return [x - w / 2, y - h, w, b - y + h]; }
export function windowBox(i) { const f = F2[i], half = S.W / 2; let x0 = f.x + (WIN.x0 - 18) * f.s, x1 = f.x + (WIN.x1 + 18) * f.s; if (!S.wide) { x0 = Math.max(i ? half + 6 : 2, x0); x1 = Math.min(i ? S.W - 2 : half - 6, x1); } return [x0, f.y + (WIN.y0 - 12) * f.s, x1 - x0, (WIN.y1 + 26 - WIN.y0) * f.s]; }
const toPx = (f, x, y) => [f.x + x * f.s, f.y + y * f.s];
/** Where the speech bubble is, px: { x, y, flip, up, s }. by: the slot of whoever speaks (null: the child wonders who is there). */
export function bubbleAt() {
  const s = Math.max(.8, G0.s * .92), { W, wide } = S; if (S.mode === 'close') { const [x, y] = wide ? toPx(G0, -34, 150) : toPx(G0, 268, 48); return { x, y: Math.max(y, 50 * s), flip: wide ? -1 : 1, up: 1, s }; }
  if (S.mode === 'both' && S.speaker != null) { const i = S.speaker; return wide ? { x: F2[i].x + (i ? 292 : -60) * F2[i].s, y: geo.sill * .5, flip: i ? 1 : -1, up: 1, s } : { x: i ? W - 46 * s - 6 : 46 * s + 6, y: Math.min(geo.e - 50 * s, geo.sill + 46 * s), flip: i ? -1 : 1, up: -1, s: s * .9 }; }
  const y = geo.low - 205 * geo.cs; return wide ? { x: F2[1].x + 292 * F2[1].s, y: geo.sill * .5, flip: 1, up: 1, s } : { x: Math.min(W - 52 * s, W / 2 + 112 * geo.cs + 20 * s), y: Math.max(geo.sill + 48 * s, y), flip: 1, up: 1, s };
}
const mouthOf = (i) => { const q = S.slots[i]; return toPx(q.frame, ...(S.mode === 'close' ? q.guest.d.at : [146, 326])); }; // on the wall the plate stands on the sill, clear of the child
export const headOf = (i) => { const q = S.slots[i], p = q.guest.t.p, h = q.guest.d.head(p); return toPx(q.frame, h[0] + p.slide, h[1] + p.drop); };
export function gaze(i, x, y) { const h = headOf(i), a = x - h[0], b = y - h[1], d = Math.max(130 * S.slots[i].frame.s, Math.hypot(a, b)); return [a / d, b / d]; }

// ---- plates
export function setPlates(foods, covered = []) {
  const q = spots(foods.length); S.size = q.d; S.count = foods.length; S.plates = S.plates.filter((p) => p.leaving && !p.gone).concat(foods.map((food, i) => ({ food, i, d: q.d, n: 2, x: 0, y: 0, s: 0, r: 0, k: 1, home: [0, 0], lid: covered.includes(food) ? new Track({ y: 0, r: 0, s: 1, x: 0 }) : null, shut: covered.includes(food) }))); S.held = null;
  S.plates.filter((p) => !p.leaving).forEach((p, i) => { p.home = q.at[i]; p.x = p.home[0]; p.t = new Track({ s: 0, r: i % 2 ? 24 : -20, x: p.home[0], y: p.home[1] - 26, k: 1 }); p.t.hold(i * 55).to(110, { s: 1.08, r: 0, y: p.home[1] + 3 }, 'out').to(110, { s: 1, y: p.home[1] }); });
}
export const lift = (p) => { p.shut = false; p.lid.cut().to(60, { y: 3, s: .97 }, 'out').to(240, { y: -S.size * .75, x: S.size * (p.x > S.W / 2 ? -.12 : .12), r: p.x > S.W / 2 ? -46 : 46, s: .9 }, 'out').to(140, { s: 0, y: -S.size * .9 }, 'in').do(() => { p.lid = null; }); p.t = new Track({ x: p.x, y: p.y, s: 1, r: 0, k: 1 }).to(140, { y: p.home[1] - 14, s: 1.12, r: -4 }, 'whip').hold(260).to(140, { y: p.home[1], s: 1, r: 0 }); };
export const rattle = (p) => { if (!p.t?.busy) p.t = new Track({ r: 0 }).to(50, { r: 5 }, 'out').to(60, { r: -4 }, 'io').to(110, { r: 0 }); };
export const rattleLid = (p) => { if (p.lid && !p.lid.busy) p.lid.to(60, { r: 7, y: -4 }, 'out').to(60, { r: -5 }, 'io').to(60, { r: 4, y: -3 }, 'io').to(90, { r: 0, y: 0 }); };
/** The plate goes to whoever is in slot i: under way on this very frame. Resolves when it is there. */
export function carry(p, i) {
  S.held = p; S.plates = S.plates.filter((q) => q !== p).concat(p); const [x, y] = mouthOf(i), f = S.slots[i].frame, close = S.mode === 'close', k = (close ? 124 : 128) * f.s / p.d, hx = p.x > S.W * .6 ? 5 : -6;
  p.s = .9; p.at = [x, y]; p.grab = close ? S.clock + 150 : 1e12; p.big = k;
  return new Promise((r) => { p.t = new Track({ x: p.x, y: p.y + 3, s: .9, r: 0, k: 1 }).to(50, { s: .94, y: p.y - 4 }, 'out').to(140, { x: x + 48 * f.s, y: y + 16 * f.s, s: (1 + k) / 2, r: hx, k: .8 }, 'out').to(130, { x, y, s: k, r: -7, k: .56 }, 'back').do(r); });
}
export const nudge = (p) => p.t.cut().to(40, { y: p.y + 9 * G0.s, r: 5 }, 'lin').to(130, { y: p.at[1], r: -7 });
export function putBack(p, ms = 150) { p.grab = 1e12; S.held = null; p.t.cut().to(90, { x: p.x + 26, y: p.y + 6, r: 12, k: .7 }, 'out').to(ms + 60, { x: p.home[0], y: p.home[1] - 6, s: 1.04, r: -4, k: 1 }, 'io').to(100, { y: p.home[1], s: 1, r: 0 }); }
export function takeAway(p, to) { p.grab = 1e12; p.leaving = true; const [x, y] = to; return new Promise((r) => { p.t.cut().to(80, { x: p.x + 8, y: p.y + 8, r: 10 }, 'out').to(230, { x, y, s: 26 / p.d, r: 50, k: .9 }, 'in').do(() => { p.gone = true; if (S.held === p) S.held = null; r(); }); }); }
export function clearTable() { S.plates.forEach((p, i) => { if (!p.gone && !p.leaving && p !== S.held && (p.leaving = true)) p.t = new Track({ x: p.x, y: p.y, s: p.s, r: 0, k: 1 }).hold(i * 30).to(60, { y: p.y - 6 }, 'out').to(130, { s: 0, y: p.y + 20, r: 20 }, 'in').do(() => { p.gone = true; }); }); }
export function crumble(p, n = 14) { const cols = CRUMB[p.food], u = G0.s; for (let i = 0; i < n; i++) S.crumbs.push({ x: p.x + (Math.random() - .5) * 34 * u, y: p.y - 6 + (Math.random() - .5) * 10, vx: (Math.random() - .5) * 300 * u, vy: (-90 - Math.random() * 190) * u, r: Math.random() * 360, vr: (Math.random() - .5) * 700, s: (2 + Math.random() * 3.4) * u, c: cols[i % cols.length], t: .5 + Math.random() * .3 }); }
const CRUMB = { wara_milk: [lt(T.white, .4), T.white], iyan_pounded_yam: [mix(lt(T.white, .3), T.yellow, .16), T.green], ogede_banana: [lt(T.yellow, .5), T.yellow], osan_orange: [mix(T.yellow, T.red, .3), T.white], amala_amala: [mix(T.earth, T.grey, .5), T.green], iresi_rice: [lt(T.white, .3), T.white], buredi_bread: [lt(T.white, .2), mix(T.earth, T.yellow, .42)], isu_yam: [lt(T.white, .3), mix(T.earth, T.black, .3)], ibepe_papaya: [mix(T.yellow, T.red, .42), T.black], ewa_beans: [mix(T.white, T.earth, .3), dk(T.earth, .3)] };

// ---- shutters and the way in
export const shutter = (o = 0) => new Track({ o, j: 0 });
export const knock = (i) => { const q = S.slots[i]; if (!q.shut.busy) q.shut.to(50, { j: 5 }, 'out').to(60, { j: -4 }, 'io').to(90, { j: 0 }); };
/** From the wall to one of its windows: that window grows until it is the close view's. */
export function zoomIn(i, ms = calm ? 1 : 330) {
  paintNear(); zoomSlot = i; const q = S.slots[i]; C.p.sy = 0; C.to(ms * .7, { sy: S.H * .4 }, 'in');
  return new Promise((r) => Z.cut().to(ms, { k: 1 }, 'io').do(() => { Z.p.k = 0; q.shut = shutter(1); S.slots = [q]; setView('close'); C.p.sx = S.W * .4; C.cut().to(230, { ...CHILD0, hr: 5, mouth: 'smile', gx: -.7, gy: 0, sx: 0 }, 'back'); r(); }));
}
/** And back out, to the wall. slots: who is in the two windows now (the one just fed is in `from`). */
export function zoomOut(slots, from, mode = 'who', ms = calm ? 1 : 300) { S.plates = S.plates.filter((p) => !p.gone); S.slots = slots; zoomSlot = from; table.p.e = mode === 'both' ? geo.e : geo.low; setView(mode); C.cut(); Object.assign(C.p, CHILD0); Z.p.k = 1; return new Promise((r) => Z.cut().to(ms, { k: 0 }, 'io').do(r)); }

// ---- time
const waits = []; export const wait = (ms) => new Promise((r) => waits.push([S.clock + ms, r]));
export const hurry = () => { for (const w of waits) w[0] = 0; };
function advance(ms) {
  let left = ms; while (left > 0) {
    const d = Math.min(left, 8), dt = d / 1000; left -= d; S.clock += d; C.step(d); bubble.step(d); table.step(d); Z.step(d);
    for (const q of S.slots) { const u = q.guest; u.t.step(d); u.F.step(d); q.shut.step(d); const h = u.d.push(u.t.p); for (const k in h) u.L[k].step(dt, h[k]); }
    for (const p of S.plates) { if (p.lid) p.lid.step(d); if (p.t) { p.t.step(d); for (const a of ['x', 'y', 's', 'r', 'k']) if (p.t.p[a] !== undefined) p[a] = p.t.p[a]; } }
    const h = S.held; if (h && S.clock > h.grab) { const w = h.d * .5 * h.s, r = h.r * .01745; C.p.fx = (h.x + w * .93 * Math.cos(r) - CF.x) / CF.s + 8; C.p.fy = (h.y + w * .93 * Math.sin(r) - CF.y) / CF.s + 5; C.p.hF = 'grip'; C.p.rF = 186 + h.r; }
    const n = childNeck(C.p); CL.plait.step(dt, n[0] + C.p.hr * 1.4 + C.p.y * 1.2);
    if (S.crumbs.length) { for (const k of S.crumbs) { k.vy += 900 * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.r += k.vr * dt; k.t -= dt; } S.crumbs = S.crumbs.filter((k) => k.t > 0); }
  }
  const c = S.clock; for (const { guest: u } of S.slots) if (c > u.blinkAt) { u.L.blink = c < u.blinkAt + 110 ? 1 : 0; if (c > u.blinkAt + 110) u.blinkAt = c + 1700 + Math.random() * 2600; }
  if (c > cblinkAt) { CL.cblink = c < cblinkAt + 100 ? 1 : 0; if (c > cblinkAt + 100) cblinkAt = c + 1500 + Math.random() * 2600; }
  for (let i = 0; i < waits.length; i++) if (c >= waits[i][0]) { const [w] = waits.splice(i--, 1); w[1](); }
}
const moving = () => C.busy || bubble.busy || table.busy || Z.busy || S.crumbs.length || CL.plait.live || S.slots.some((q) => q.guest.t.busy || q.guest.F.busy || q.shut.busy || loose(q.guest).some((k) => k.live)) || S.plates.some((p) => p.t?.busy || p.lid?.busy);

// ---- one frame
const frameTo = (f, dx = 0, dy = 0) => g.setTransform(f.s * DPR, 0, 0, f.s * DPR, Math.round((f.x + dx * f.s) * DPR), Math.round((f.y + dy * f.s) * DPR));
function drawPlate(p) { if (p.gone || p.s < .01) return; const k = p.d / 100 * p.s; on(p.x, p.y, p.r || 0, k, k * (p.k ?? 1), () => { if (!p.lid || p.lid.p.y < -6) put('f_' + p.food + p.n); if (p.lid && p.lid.p.s > .02) { const q = p.lid.p, u = 100 / p.d; on(q.x * u, q.y * u, q.r, q.s, q.s, () => put('lid')); } }); }
function draw() {
  const c = cv.getContext('2d'), close = S.mode === 'close', E = edge(), T12 = Math.floor(S.clock / 83) * 83; use(c); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
  if (close) { frameTo(G0); PLACE.life(T12); }
  const outdoors = close && !PLACE.window, br = (f) => { if (calm) return 0; const u = 1 / (f.s * DPR); return Math.round(Math.sin(S.clock / 520) * 1.3 / u) * u; }, sliding = (u) => Math.abs(u.t.p.slide) > .5 || Math.abs(u.t.p.drop) > .5;
  const list = S.slots.map((q) => ({ ...q, u: q.guest, p: q.guest.t.p, b: br(q.frame), front: close && !sliding(q.guest) }));
  const layer = (q, n) => q.u.d.draw[n](q.p, q.u.L, q.u.F.p, q.b), clip = (q, a, fn) => { g.save(); g.beginPath(); g.rect(WIN.x0 - q.p.slide, WIN.y0 - a - q.p.drop, WIN.x1 - WIN.x0, WIN.y1 - WIN.y0 + a * 1.4); g.clip(); fn(); g.restore(); };
  const flapAt = (q) => { const o = q.shut.p.o, j = q.shut.p.j; if (o > .97 && close) return; frameTo(q.frame); const w = Math.max(.07, 1 - o * .93) * (1 + Math.max(0, j) * .002); for (const [n, x, s] of [['shutL', WIN.x0, 1], ['shutR', WIN.x1, -1]]) on(x, SHUT.y0 + j * s * .5, 0, w, 1, () => put(n)); };
  for (const q of list) { frameTo(q.frame, q.p.slide, q.p.drop); if (outdoors) { drawGoatBody(q.p, q.u.L, q.b); continue; } clip(q, 0, () => layer(q, 'back')); if (q.front) { layer(q, 'mid'); continue; } clip(q, 11, () => { for (const n of ['mid', 'neck', 'feet', 'head']) layer(q, n); }); flapAt(q); }
  // the child, behind the table
  const cf = close ? CF : { ...CF, y: E - 372 * CF.s }, cb = br(cf) * .8, c1 = C.p, frameC = () => { frameTo(cf); g.translate(c1.sx / cf.s, c1.sy / cf.s); }, aboveTable = (fn) => { g.save(); g.setTransform(DPR, 0, 0, DPR, 0, 0); g.beginPath(); g.rect(0, -20, S.W, 20 + E - 3 * cf.s); g.clip(); fn(); g.restore(); };
  aboveTable(() => { frameC(); drawChildBody(c1, cb); });
  const lead = list.find((q) => q.front); if (lead) aboveTable(() => { frameTo(lead.frame); layer(lead, 'neck'); });
  frameC(); const nr = drawArm(c1, 1, cb); if (c1.ny >= 250) nr.hand();
  if (lead) { frameTo(lead.frame); outdoors ? drawGoatLeg({ ...lead.p, hoof: lead.p.hoof + lead.u.F.p.hoof }, 0) : layer(lead, 'feet'); }
  const px = () => g.setTransform(DPR, 0, 0, DPR, 0, 0); px(); for (const p of S.plates) if (p !== S.held) drawPlate(p); if (S.held && close) drawPlate(S.held);
  frameC(); drawChildHead(c1, CL, cb); if (c1.ny < 250) nr.hand(); drawArm(c1, -1, cb).hand(); px(); if (S.held && !close) drawPlate(S.held);
  if (lead) { frameTo(lead.frame); layer(lead, 'head'); } else if (S.held && S.eater != null && list[S.eater]) { const q = list[S.eater]; frameTo(q.frame); clip(q, 11, () => layer(q, 'head')); }
  px(); for (const k of S.crumbs) { g.fillStyle = k.c; on(k.x, k.y, k.r, 1, 1, () => { g.beginPath(); g.moveTo(-k.s, -k.s * .5); g.lineTo(k.s * .3, -k.s); g.lineTo(k.s, k.s * .2); g.lineTo(-k.s * .2, k.s * .8); g.fill(); }); }
  const b = bubble.p; if (b.s > .02) { const q = bubbleAt(); on(q.x, q.y, b.r, b.s * q.s, b.s * q.s, () => { on(0, 0, 0, q.flip, q.up, () => put('bubble')); on(2, -2 * q.up, 0, 1, 1, () => { put('mouthlet'); const n = S.clock < S.talkUntil ? 1 + (T12 / 166 | 0) % 3 : 3; for (let i = 1; i <= n; i++) put('wave' + i); }); }); }
  tab.style.transform = `translateY(${(E - 10).toFixed(1)}px)`;
  const z = Z.p.k; if (z || S.zoomed) { const f = F2[zoomSlot], u = 1 + (G0.s / f.s - 1) * z, t = z ? `translate(${((G0.x - f.x * G0.s / f.s) * z).toFixed(2)}px,${((G0.y - f.y * G0.s / f.s) * z).toFixed(2)}px) scale(${u.toFixed(4)})` : ''; $('zoom').style.transform = cv.style.transform = t; near.style.opacity = close ? 1 : Math.max(0, (z - .82) / .18).toFixed(2); S.zoomed = !!z; }
}
export const STAT = []; let last = 0, lastDraw = -1e9, tapped = 0;
export function step(ms) { advance(ms); draw(); }
export const touched = () => { tapped = performance.now(); };
function frame(now) {
  const dt = Math.min(50, now - last || 16); last = now; const t0 = performance.now(); advance(dt); S.tick?.();
  // moving: every frame. Holding: twelve drawings a second, which is all a held pose needs and lets a phone rest
  const act = moving(); if (act || dirty || now - lastDraw > 82) { dirty = false; draw(); lastDraw = now; STAT.push([performance.now() - t0, act ? 1 : 0, now]); if (STAT.length > 6000) STAT.shift(); if (tapped) { S.tapToDraw = performance.now() - tapped; tapped = 0; } }
  else if (WAITING.size && S.pumping !== false) pump(4); // paint ahead only in frames with nothing to draw
  requestAnimationFrame(frame);
}
export const run = () => requestAnimationFrame((t) => { last = t; frame(t); });
