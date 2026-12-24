// The puppet stage, from story/stage.js, made for a film that can be scrubbed: a picture is rebuilt and run forward to any moment, and the same
// moment always looks the same (nothing here reads the clock or Math.random). A picture is 360 x 380 units that are always all seen.
// cast: who has to be painted, for the film being shown (films.js).
export const S = { cast: ['kid', 'elder'], W: 0, H: 0, k: 1, ox: 0, oy: 0, scene: null, quiet: false };
const DPR = Math.min(2, devicePixelRatio || 1), still = new Map(); let cv, baked = 0;
export const EASED = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
export class Scene {
  constructor(def, c) { let n = 7; this.rnd = () => (n = (n * 16807) % 2147483647) / 2147483647; Object.assign(this, { def, c, place: def.place, tracks: [], people: [], waits: [], cam: new Track({ cx: 180, cy: 190, z: 1, ...def.cam }), clock: 0 }); this.tracks.push(this.cam); def.make?.(this, c); def.act?.(this, c); }
  /** Somebody, with their soles on `ground`. flip -1: turned to the right. */
  person(who, x, ground, s, more = {}, flip = 1) { const c = CAST[who], a = { who, flip, t: new Track({ ...standing(who), x, y: ground - (c.foot - c.hip[1]) * s, s, ...more }), L: { a: 0, blink: 0, breath: 0, say: '' }, plait: new Loose(520, 13, .8), blinkAt: 700 + this.rnd() * 2200 }; this.tracks.push(a.t); this.people.push(a); return a; }
  thing(cel, x, y, more = {}) { const a = { t: new Track({ cel, x, y, r: 0, s: 1, sx: 1, a: 1, ...more }) }; this.tracks.push(a.t); return a; }
  at(ms, fn) { this.waits.push([ms, fn]); }
  /** Where a hand must be, in its owner's own units, to be at x, y in the picture. */
  reach(a, x, y) { const p = a.t.p, c = CAST[a.who]; return [(x - p.x) / (p.s * a.flip), (y - p.y) / p.s + c.hip[1]]; }
  far(a, x, y) { const [fx, fy] = this.reach(a, x, y); return { fx, fy }; }
  near(a, x, y) { const [nx, ny] = this.reach(a, x, y); return { nx, ny }; }
  runTo(ms) { while (this.clock < ms) this.step(Math.min(8, ms - this.clock)); }
  step(d) {
    const c = (this.clock += d); for (let i = 0; i < this.waits.length; i++) if (c >= this.waits[i][0]) { const [w] = this.waits.splice(i--, 1); w[1](); }
    for (const t of this.tracks) t.step(d);
    for (const a of this.people) {
      const p = a.t.p; a.plait.step(d / 1000, p.x / p.s * a.flip + p.hr * 1.3 + p.rot * .8 + p.up); a.L.a = a.plait.a;
      if (c > a.blinkAt) { a.L.blink = c < a.blinkAt + 105 ? 1 : 0; if (c > a.blinkAt + 105) a.blinkAt = c + 1500 + this.rnd() * 2800; }
      a.L.breath = Math.round(Math.sin(c / 540 + p.x) * 1.5); const v = a === this.speaker && this.c.voices.find((v) => c >= v.on * 1000 && c < v.off * 1000); a.L.say = v ? (c < v.on * 1000 + 90 ? 'press' : c > v.off * 1000 - 90 ? 'calm' : 'oh') : '';
    }
  }
}
export const put1 = (a) => { const p = a.t.p; if (p.a > .02 && p.s > .02) on(p.x, p.y, p.r, p.s * p.sx, p.s, () => put(p.cel)); };
function running(p) { // legs and arms of somebody running, laid over the pose by as much as p.run; carry 1: the far hand is full, 2: both are
  if (!p.run) return p; const q = { ...p }, m = (a, b) => a + (b - a) * p.run, l = (ph) => [Math.cos(ph) * 66, 282 - Math.max(0, Math.sin(ph)) * 64], [a, b] = l(p.ph), [c, d] = l(p.ph + Math.PI);
  return Object.assign(q, { lx: m(p.lx, a - 8), ly: m(p.ly, b), rx: m(p.rx, c + 8), ry: m(p.ry, d), ...(p.carry ? {} : { fx: m(p.fx, -44 + Math.cos(p.ph + Math.PI) * 44), fy: m(p.fy, 82 - Math.abs(Math.cos(p.ph)) * 20) }), ...(p.carry > 1 ? {} : { nx: m(p.nx, 30 + Math.cos(p.ph) * 44), ny: m(p.ny, 84 - Math.abs(Math.cos(p.ph)) * 18) }), up: p.up + Math.abs(Math.sin(p.ph)) * 12 * p.run });
}
const posed = (p) => { if (!p.go) return running(p); const q = { ...p }; stride(q); const a = Math.cos(q.ph) * 30 * q.go; q.fx -= a; q.nx += a; return q; }; // go: a grown-up walking (paint/dad.js)
export const draw1 = (a, part) => { const p = a.t.p; if (p.x > -170 && p.x < 600) drawPerson(a.who, posed(p), a.L, a.flip, part); };
export const shade = (x, y, w, c = '#5d3b28') => { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 14; i++) { const t = i / 14 * 6.283; g.lineTo(x + w * .16 + Math.cos(t) * w, y + Math.sin(t) * w * .13); } g.fill(); };
function paintStill(name) {
  if (still.has(name)) return still.get(name); const px = S.k * DPR, h = 420 - Y0, c = document.createElement('canvas'), keep = g; c.width = Math.ceil((X1 - X0) * px); c.height = Math.ceil(h * px); use(c.getContext('2d', { willReadFrequently: true })); g.setTransform(px, 0, 0, px, -X0 * px, -Y0 * px); reseed(name.charCodeAt(0) * 131 + name.length); PLACE[name].paint(); g.setTransform(1, 0, 0, 1, 0, 0); roughen(c, .8, 4242, 1, 1);
  const f = document.createElement('canvas'); f.width = c.width; f.height = c.height; f.getContext('2d').drawImage(c, 0, 0); c.width = 0; g = keep; still.set(name, f); return f;
}
/** The empty place, painted into whatever is being drawn: for a photograph of it. */
export const placeIn = (name) => g.drawImage(paintStill(name), X0, Y0, X1 - X0, 420 - Y0);
export function layout(canvas, { width: W, height: H }) {
  cv = canvas; if (S.W === W && S.H === H) return; S.W = W; S.H = H; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); const k = S.k = Math.min(W / 360, H / 380); S.ox = (W - 360 * k) / 2; S.oy = H - 380 * k;
  X0 = -S.ox / k - 2; X1 = 360 + S.ox / k + 2; Y0 = -S.oy / k - 2; TIGHT = false; still.clear();
  const px = Math.max(.9, k * DPR * .72); if (Math.abs(px - baked) > .02) { baked = px; PX = k * DPR; CELS.clear(); WAITING.clear(); S.cast.forEach(castCels); thingCels(); filmCels(); globalThis.moreCels?.(); for (const [n, w] of WAITING) if (/^[a-z]+:/.test(n)) w[2] = { ...w[2], px }; }
}
/** Paint what is still to come, a little at a time. */
export function paintAhead(names) { const n = names.find((x) => !still.has(x)); if (n) paintStill(n); else if (WAITING.size) pump(5); }
export function draw() {
  const s = S.scene, k = S.k * DPR, c = s.cam.p, u = 1 - 1 / c.z, y0 = Y0 + (190 - Y0) / c.z, cx = Math.max(180 - (180 - X0) * u, Math.min(180 + (X1 - 180) * u, c.cx)), cy = Math.max(Math.min(190, y0), Math.min(420 - 190 / c.z, c.cy)), z = k * c.z, back = paintStill(s.place);
  use(cv.getContext('2d')); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#ece4d0'; g.fillRect(0, 0, cv.width, cv.height); g.setTransform(z, 0, 0, z, Math.round(S.ox * DPR + (180 - cx * c.z) * k), Math.round(S.oy * DPR + (190 - cy * c.z) * k));
  g.drawImage(back, X0, Y0, X1 - X0, 420 - Y0); s.def.draw(s, s.clock / 1000);
}
