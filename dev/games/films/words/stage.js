// One picture and everything that moves in it. scenes.js says who is in each picture and what they do; app.js says when. Nothing here knows
// the story. The painted parts are the plain scripts in paint/; their names (put, on, Track, CAST, PLACE, …) are globals.
// A picture is 360 x 380 units that are always all seen; a tall phone shows more above, a wide one more at the sides.
export const S = { W: 0, H: 0, k: 1, ox: 0, oy: 0, clock: 0, scene: null, talking: false, ready: false, stat: [], cast: ['kid', 'boy', 'mum', 'dad', 'elder'], time: null, still: false };
export const calm = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches; // the player then shows one still a beat, taken from inside the action
const DPR = Math.min(2, devicePixelRatio || 1);
let cv, still = new Map(), dirty = true, baked = 0;

// ---- who is in the picture
export class Scene {
  constructor(def) { Object.assign(this, { def, place: def.place, tracks: [], people: [], waits: [], cam: new Track({ cx: 180, cy: 190, z: 1, ...def.cam }), clock: 0, done: false }); this.tracks.push(this.cam); def.make(this); }
  /** Somebody, standing at ease with their soles on `ground`. flip -1: turned to the right. */
  person(who, x, ground, s, more = {}, flip = 1) { const c = CAST[who], p = { ...standing(who), x, y: ground - (c.foot - c.hip[1]) * s, s, ...more }, a = { who, flip, t: new Track(p), L: { a: 0, blink: 0, breath: 0, say: '' }, plait: new Loose(520, 13, .8), blinkAt: 700 + Math.random() * 2200, breathes: 1 }; this.tracks.push(a.t); this.people.push(a); return a; }
  dog(x, y, s, more = {}, flip = 1) { const a = { who: 'dog', flip, t: new Track({ ...DOG0, x, y, s, ...more }), L: { ear: 0, tail: 0, blink: 0, breath: 0 }, flap: new Loose(260, 11, .5), blinkAt: 900 + Math.random() * 2000, wag: 1, breathes: 1 }; this.tracks.push(a.t); this.people.push(a); return a; }
  thing(cel, x, y, more = {}) { const a = { t: new Track({ cel, x, y, r: 0, s: 1, sx: 1, a: 1, ...more }) }; this.tracks.push(a.t); return a; }
  at(ms, fn) { this.waits.push([this.clock + ms, fn]); }
  /** Where a hand must be, in its owner's own units, to be at x, y in the picture. */
  reach(a, x, y) { const p = a.t.p, c = CAST[a.who]; return [(x - p.x) / (p.s * a.flip), (y - p.y) / p.s + c.hip[1]]; }
  act() { this.waits = []; for (const t of this.tracks) t.cut(); this.def.act?.(this, this); }
  advance(ms) {
    let left = ms; while (left > 0) {
      const d = Math.min(left, 8); left -= d; this.clock += d; for (let i = 0; i < this.waits.length; i++) if (this.clock >= this.waits[i][0]) { const [w] = this.waits.splice(i--, 1); w[1](); }
      for (const t of this.tracks) t.step(d);
      for (const a of this.people) { const p = a.t.p; if (a.plait) { a.plait.step(d / 1000, p.x / p.s * a.flip + p.hr * 1.3 + p.rot * .8 + p.up); a.L.a = a.plait.a; } else { a.flap.step(d / 1000, p.x / p.s + p.up * 1.2 + p.ph * 6 * p.run); a.L.ear = a.flap.a; } }
    }
    const c = this.clock, talk = S.talking && this.def.speaker; for (const a of this.people) {
      if (c > a.blinkAt) { a.L.blink = c < a.blinkAt + 105 ? 1 : 0; if (c > a.blinkAt + 105) a.blinkAt = c + 1500 + Math.random() * 2800; }
      a.L.breath = calm ? 0 : Math.round(Math.sin(c / 540 + a.t.p.x) * 1.5); a.L.say = talk === a.who ? ['oh', 'press', 'oh', 'calm'][Math.floor(c / 125) % 4] : '';
      if (a.who === 'dog') a.L.tail = calm || !a.wag ? 0 : Math.sin(c / 90) * 16 * a.wag;
    }
  }
  get moving() { return this.tracks.some((t) => t.busy) || this.waits.length > 0 || this.people.some((a) => (a.plait ?? a.flap).live || (a.who === 'dog' && a.wag)) || this.def.lively?.(this); }
}
export const put1 = (a) => { const p = a.t.p; if (p.a > .02 && p.s > .02) on(p.x, p.y, p.r, p.s * p.sx, p.s, () => put(p.cel)); };
/** Legs and arms of somebody running: laid over the pose by as much as p.run. */
function running(p) {
  if (!p.run) return p; const q = { ...p }, m = (a, b) => a + (b - a) * p.run, l = (ph) => [Math.cos(ph) * 66, 282 - Math.max(0, Math.sin(ph)) * 64], [a, b] = l(p.ph), [c, d] = l(p.ph + Math.PI);
  Object.assign(q, { lx: m(p.lx, a - 8), ly: m(p.ly, b), rx: m(p.rx, c + 8), ry: m(p.ry, d), fx: m(p.fx, -44 + Math.cos(p.ph + Math.PI) * 44), fy: m(p.fy, 82 - Math.abs(Math.cos(p.ph)) * 20), nx: m(p.nx, 30 + Math.cos(p.ph) * 44), ny: m(p.ny, 84 - Math.abs(Math.cos(p.ph)) * 18), up: p.up + Math.abs(Math.sin(p.ph)) * 12 * p.run }); if (p.run > .5) q.hF = q.hN = 'fist'; return q;
}
export function draw1(a, part) { const p = a.t.p; if (p.x < -170 || p.x > 560) return; if (a.who === 'dog') drawDog(p, a.L, a.flip); else drawPerson(a.who, running(p), a.L, a.flip, part); }
export const shade = (x, y, w, c = '#5d3b28') => { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 14; i++) { const t = i / 14 * 6.283; g.lineTo(x + w * .16 + Math.cos(t) * w, y + Math.sin(t) * w * .13); } g.fill(); };

// ---- the still pictures behind
function paintStill(name) {
  if (still.has(name)) return still.get(name); const px = S.k * DPR, c = document.createElement('canvas'), h = 420 - Y0, one = (fn, edge) => { const c = document.createElement('canvas'); c.width = Math.ceil((X1 - X0) * px); c.height = Math.ceil(h * px); use(c.getContext('2d', { willReadFrequently: true })); g.setTransform(px, 0, 0, px, -X0 * px, -Y0 * px); reseed(name.charCodeAt(0) * 131 + name.length); fn(); g.setTransform(1, 0, 0, 1, 0, 0); roughen(c, .8, 4242, 1, edge); const f = document.createElement('canvas'); f.width = c.width; f.height = c.height; f.getContext('2d').drawImage(c, 0, 0); c.width = 0; return f; };
  const keep = g, q = { back: one(() => PLACE[name].paint(), 1), near: PLACE[name].near ? one(() => PLACE[name].near(), 0) : null }; g = keep; still.set(name, q); return q;
}
export function near() { const q = still.get(S.scene.place); if (q?.near) g.drawImage(q.near, X0, Y0, X1 - X0, 420 - Y0); }

export function layout(canvas, box) {
  cv = canvas; const { width: W, height: H } = box; if (S.W === W && S.H === H) return; S.W = W; S.H = H; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); const k = S.k = Math.min(W / 360, H / 380); S.ox = (W - 360 * k) / 2; S.oy = H - 380 * k;
  X0 = -S.ox / k - 2; X1 = 360 + S.ox / k + 2; Y0 = -S.oy / k - 2; TIGHT = false; still.clear();
  const px = Math.max(.9, k * DPR * .72); if (Math.abs(px - baked) > .02) { baked = PX = px; CELS.clear(); WAITING.clear(); for (const w of S.cast) castCels(w); dogCels(); PX = k * DPR; thingCels(); placeCels(); globalThis.storyCels?.(); globalThis.filmCels?.(); for (const [n, w] of WAITING) if (!/^(dog|dad|kid|boy|elder|mum):/.test(n)) w[2] = { ...w[2], px: PX }; PX = px; }
  dirty = true;
}
/** Paint what the coming pictures need, a little at a time. Returns true when there was nothing left to do. */
let ahead = []; export const paintAhead = (names) => { ahead = names; };
function pumpSome() { const n = ahead.find((x) => !still.has(x)); if (n) { paintStill(n); return false; } if (WAITING.size) { pump(5); return false; } return true; }

export function show(scene) { S.scene = scene; paintStill(scene.place); dirty = true; }
export function draw() {
  const s = S.scene; if (!s) return; use(cv.getContext('2d')); const k = S.k * DPR, c = aim(s.cam.p); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#ece4d0'; g.fillRect(0, 0, cv.width, cv.height);
  const z = k * c.z; g.setTransform(z, 0, 0, z, Math.round(S.ox * DPR + (180 - c.cx * c.z) * k), Math.round(S.oy * DPR + (190 - c.cy * c.z) * k));
  const q = paintStill(s.place); use(cv.getContext('2d')); g.drawImage(q.back, X0, Y0, X1 - X0, 420 - Y0); s.def.draw(s, Math.floor(s.clock / 83) * 83);
}
/** Where the camera really is: never so far to one side that the edge of the painting would show. */
function aim(c) { const u = 1 - 1 / c.z, y0 = Y0 + (190 - Y0) / c.z, y1 = 420 - 190 / c.z; return { z: c.z, cx: Math.max(180 - (180 - X0) * u, Math.min(180 + (X1 - 180) * u, c.cx)), cy: Math.max(Math.min(190, y0), Math.min(y1, c.cy)) }; }
/** From the page to the picture. */
export const toPicture = (x, y) => { const c = aim(S.scene.cam.p), r = cv.getBoundingClientRect(); return [((x - r.left - S.ox) / S.k - 180) / c.z + c.cx, ((y - r.top - S.oy) / S.k - 190) / c.z + c.cy]; };
/** And back, in px of the canvas. */
export const toPage = (x, y) => [S.ox + x * S.k, S.oy + y * S.k];
let last = 0, lastDraw = -1e9;
function frame(now) {
  last = now; const t0 = performance.now(); const dt = S.time?.() ?? 0, s = S.scene; if (s && dt && !S.still) s.advance(dt); // S.time: ms of film since the last frame, by the audio clock
  if (s && (dirty || (s.moving && dt) || now - lastDraw > 82)) { dirty = false; draw(); lastDraw = now; S.stat.push(performance.now() - t0); if (S.stat.length > 4000) S.stat.shift(); } else if (!document.hidden) pumpSome();
  if (s?.moving && now - lastPump > 120) { lastPump = now; if (WAITING.size) pump(3); }
  requestAnimationFrame(frame);
}
let lastPump = 0;
export const run = () => requestAnimationFrame((t) => { last = t; frame(t); });
export const redraw = () => { dirty = true; };
export const left = () => WAITING.size;
