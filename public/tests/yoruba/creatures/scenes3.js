// The pictures of the three practical parts and of the names: who bites or stings whom and where, three rules with a dog, what somebody asks afterwards, which verb belongs to which animal,
// three complaints for the vet, an animal and its meat, and the parts of an animal. Coordinates are those of a picture 360 wide. Nobody bleeds: the one who is bitten is surprised.
import { CREAM, board, clamp, ease, mixn, now, small, speak, width } from '../looks/looks.js';
import { PIC, TAU, basin, boy, girl, ground, mark, person, stand, turned } from '../looks/acts.js';
import { DARK, WOODY, hut, lorry, meat, mound, oval, plate, pot, shape, street, tree } from '../looks/props.js';
import { cow, dog, fish, goatAt, hen, ram } from '../looks/animals.js';
import { Act, label } from './act.js';
import { noise, tufts } from './scenes1.js';
const pause = (ms) => new Promise((r) => setTimeout(r, ms)), GRASS = () => mix(T.green, T.yellow, .35), WOOL = '#e9dfc8';
const put = (x, y, s, flip, fn) => { g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); reseed(6); fn(); g.restore(); };
// ---- small animals, drawn larger than life so that they can be seen. x, y is the middle; they look to the left; f: where the wings are
const wings = (f, c = '#dfeaec', n = 2) => { for (let i = 0; i < n; i++) turned(3 + i * 7, -9, -.5 + i * .55 + Math.sin(f) * .35, () => shape(oval(0, -13, 6.5, 14), c, 1.8, { coat: 0 })); };
/** its sting is at 24, 3 */
const bee = (x, y, s, f = 0, flip = 0) => put(x, y, s, flip, () => { line([[17, 2], [25, 3]], T.black, 3, { even: 1 }); const B = oval(3, 0, 17, 11); shape(B, '#e3a52c', 2.4, { dir: 88 }); inside(B, () => { for (const k of [0, 8, 16]) line([[k, -14], [k + 1, 14]], T.black, 4, { even: 1 }); }); dab(-15, -2, 9, 8.6, T.black); dab(-18, -4, 2.6, 3, T.white); for (const k of [-20, -14]) line([[k, -9], [k - 5, -18]], T.black, 2, { even: 1 }); wings(f); });
/** thinner than a bee, with a waist and long legs; its sting is at 30, 9 */
const wasp = (x, y, s, f = 0, flip = 0) => put(x, y, s, flip, () => { for (const k of [-6, 0, 6]) line([[k, 4], [k + 3, 14], [k + 9, 20]], T.black, 2, { even: 1 }); line([[22, 6], [31, 10]], T.black, 2.8, { even: 1 }); const B = [[3, -1, 1], [12, -8], [23, 0], [27, 8, 1], [14, 8]]; shape(B, '#c9622a', 2.2, { dir: 88 }); inside(B, () => { for (const k of [11, 18]) line([[k, -10], [k + 1, 12]], T.black, 3.6, { even: 1 }); }); shape(oval(-5, -2, 9, 7), '#3b2a22', 2, { coat: 0 }); dab(-17, -2, 7, 7.4, T.black); dab(-20, -4, 2.4, 2.8, T.yellow); for (const k of [-21, -16]) line([[k, -8], [k - 7, -17]], T.black, 2, { even: 1 }); wings(f, '#e6d3a8'); });
/** it sticks its long mouth into the skin; the end of it is at -35, 11 */
const mosquito = (x, y, s, f = 0, flip = 0) => put(x, y, s, flip, () => { for (const k of [-5, 0, 5]) for (const q of [-1, 1]) line([[k, 1], [k + q * 9, -9 - q], [k + q * 14, 17]], T.black, 1.7, { even: 1 }); line([[2, 0], [16, 5], [27, 11]], T.black, 6.5, { even: 1 }); for (const k of [12, 18, 23]) dab(k, 4 + (k - 12) * .5, 1.7, 2, '#d8d2c2'); dab(-3, -2, 8, 6.6, T.black); dab(-14, 1, 5.6, 5.4, T.black); dab(-16, 0, 1.7, 2, T.white); line([[-17, 4], [-35, 11]], T.black, 2.2, { even: 1 }); line([[-16, -3], [-25, -9]], T.black, 1.6, { even: 1 }); wings(f, '#dfeaec', 1); });
/** a snake that lifts its head to x, y; its tail lies on the ground at the left */
const rising = (x, y, by, u, c = '#6f8a3a') => { reseed(6); const w = Math.sin(u * 6) * 4, P = [[x - 176, by - 4], [x - 148, by - 12 + w], [x - 118, by - 3], [x - 88, by - 11 - w], [x - 60, by - 5], [x - 46, mixn(by, y, .4)], [x - 58 + w, mixn(by, y, .78)], [x - 38, y - 2], [x - 20, y]]; line(P, T.black, 17); line(P, c, 12.5); for (let i = 1; i < 8; i++) dab(P[i][0], P[i][1], 3, 3, dk(c, .4)); shape(oval(x - 13, y - 1, 15, 10), c, 2.4); dab(x - 10, y - 5, 2.6, 2.8, T.black); };
const stars = (x, y, r, h) => { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .3, q = r + h * 6; line([[x + Math.cos(a) * q, y + Math.sin(a) * q], [x + Math.cos(a) * (q + 10), y + Math.sin(a) * (q + 10)]], T.red, 4.2, { even: 1 }); } };

// ---- which animal, and where
const Z = .44, AT = [246, 248], SPOT = { imu: [-15, -30], owo: [-100, 52], ese: [-20, 268] }, spotOf = (k) => [AT[0] + SPOT[k][0] * Z, AT[1] - (334 - SPOT[k][1]) * Z];
/** the animal with its mouth, its horns or its sting at x, y */
const BITER = {
  aja: (x, y, h, on) => turned(x, y, y < 200 ? -.75 - Math.sin(h * 20) * .08 : .08, () => dog(-66, 53, .85, h, 0, on ? 0 : h)),
  oyin: (x, y, h) => bee(x - 27, y - 3, 1.1, h * 60),
  ejo: (x, y, h) => rising(x, y, 250, h),
  efon: (x, y, h) => mosquito(x - 38, y - 12, 1.1, h * 70, 1),
  agbo: (x, y, h, on) => { g.save(); g.translate(x - 58, Math.min(252, y + 56)); g.scale(-1, 1); ram(0, 0, .92, WOOL, 0, on ? 0 : h * 3); g.restore(); }
};
export class Bite extends Act {
  set() { this.who = 'aja'; this.where = 'ese'; this.fresh(); } fresh() { this.tell(); }
  tell() { this.mine = {}; const { A, who, where } = this, c = A.say[who][where]; this.line(c, Object.assign(document.createElement('small'), { textContent: c.word })); this.run('u', 0, 1, 2400); this.later(1130, () => { this.bump('hit', 900); });
    this.buttons(...Object.entries(A.who).map(([k, t]) => ['w-' + k, t, () => { this.who = k; this.tell(); }, k === who]), ...Object.entries(A.where).map(([k, t]) => ['p-' + k, t, () => { this.where = k; this.tell(); }, k === where])); this.bar.children[Object.keys(A.who).length].before(Object.assign(document.createElement('i'), { className: 'brk' })); }
  plan() { this.H = 268; } back() { street(this.W, 226); tree(338, 222, .95); ground(this.W, 212, 90, '#b87a4e'); tufts(this.W, 264, 24); }
  draw() { const { who, where } = this, u = this.at('u', 1), hit = u > .46, h = this.hop('hit'), [x, y] = spotOf(where), q = ease(clamp(u / .46));
    const hand = { fx: SPOT.owo[0], fy: SPOT.owo[1], hF: 'open', bend: 1 }, ouch = { mouth: 'oh', eye: 'wide', brow: 5, nx: 74, ny: -30 - h * 16, hN: 'open', bendN: 1, mop: h * .5 }, calm = { gx: -1, mouth: 'calm' };
    boy(AT[0], AT[1], Z, { ...(hit ? ouch : calm), ...(where === 'owo' ? hand : hit ? { fx: -70, fy: where === 'imu' ? 92 : 20 - h * 12, hF: 'open' } : {}), ...(where === 'ese' && hit ? { legN: h * 14 } : {}) });
    if (!hit) mark(x, y, 17); const sx = { aja: -60, oyin: -20, ejo: 96, efon: -20, agbo: -50 }[who], sy = { aja: 196, oyin: 70, ejo: 214, efon: 60, agbo: 190 }[who], air = who === 'oyin' || who === 'efon';
    let X = mixn(sx, x, q), Y = mixn(sy, y, q); if (air && !hit) Y += Math.sin(u * 26) * 14; else if (!air && who !== 'ejo' && !hit) Y -= Math.abs(Math.sin(u * 22)) * 7; if (hit && who === 'agbo') X -= 4 + h * 3; if (hit && air && u < 1) X += Math.sin(now() / 90);
    BITER[who](X, Y, u < 1 ? u : 0, hit); if (hit) stars(x, y, 20, h);
    for (const [k, t] of Object.entries(this.A.where)) { const [a, b] = spotOf(k); this.spot('place', 'n-' + k, a - 24, b - 24, 48, 48, t, () => { this.where = k; this.tell(); }); } }
  async play() { for (const [a, b] of [['aja', 'ese'], ['oyin', 'owo'], ['ejo', 'ese'], ['efon', 'imu'], ['agbo', 'owo'], ['aja', 'imu']]) { if (this.touched) return; this.who = a; this.where = b; this.tell(); await pause(3600); } }
}

// ---- three things not to do with a dog
export class Rules extends Act {
  set() { this.what = 'tail'; this.fresh(); } fresh() { this.tell(); }
  tell() { this.mine = {}; const { A, what } = this; this.line(A.caps[what]); this.run('u', 0, 1, 2200); this.later(1100, () => this.bump('no', 900)); this.buttons(...A.picks.map(([k, t]) => [k, t, () => { this.what = k; this.tell(); }, k === what])); }
  plan() { this.H = 262; } back() { street(this.W, 222); hut(46, 224, .95); ground(this.W, 208, 90, '#b87a4e'); tufts(this.W, 258, 24); }
  draw() { const { what } = this, u = this.at('u', 1), q = ease(clamp(u / .5)), no = u > .5, h = this.hop('no'), dx = 142, dy = 244, D = { tail: [dx - 48, dy - 84], toy: [dx + 96, dy - 12], sleep: [dx + 74, dy - 34] }[what];
    const left = what === 'tail', bx = left ? 66 : 292, reach = 1 - (no ? .32 : 0), tx = (D[0] - bx) / Z, ty = 334 - (246 - D[1]) / Z, near = [Math.sign(tx) * 60, 90], low = left ? 0 : clamp(q - (no ? .5 : 0)) * 14; let hx = mixn(near[0], tx, q * reach), hy = mixn(near[1], ty, q * reach) - low / Z; { const s = left ? 31 : -31, d = Math.hypot(hx - s, hy - 20); if (d > 92) { hx = s + (hx - s) * 92 / d; hy = 20 + (hy - 20) * 92 / d; } } // an arm is no longer than that
    if (what === 'sleep' && !no) { g.save(); g.translate(0, 30); g.beginPath(); g.rect(0, 0, 360, dy - 26); g.clip(); dog(dx, dy, 1, 0); g.restore(); for (const [a, s] of [[0, 1], [14, 1.3], [32, 1.6]]) label('z', dx + 66 + a * .8, dy - 74 - a * 1.4, 14 * s, T.black); } else dog(dx, dy, 1, no ? h : 0);
    if (what === 'toy') { dab(dx + 84, dy - 10, 12, 11.6, T.black); dab(dx + 84, dy - 10, 10.2, 9.8, T.blue); line([[dx + 75, dy - 13], [dx + 84, dy - 9], [dx + 93, dy - 13]], '#f1b8a0', 2.6, { even: 1 }); }
    (left ? girl : boy)(bx, 246 + low, Z, { ...(left ? { nx: hx, ny: hy, hN: 'flat', bendN: 1 } : { fx: hx, fy: hy, hF: 'flat', bend: 1 }), gx: left ? 1 : -1, ...(no ? { mouth: 'oh', eye: 'wide', brow: 4 } : { mouth: 'smile' }) });
    if (no) { noise(dx + 88, dy - 64, 1, h, T.red); const [a, b] = D; for (const k of [-1, 1]) for (const [c, w] of [[T.black, 9], [T.red, 5.4]]) line([[a - 13, b - 13 * k], [a + 13, b + 13 * k]], c, w, { even: 1 }); } }
  async play() { for (const [k] of this.A.picks) { if (this.touched) return; this.what = k; this.tell(); await pause(3400); } }
}

// ---- what somebody asks afterwards, what you answer, and what to do
export class Nose extends Act {
  set() { this.fresh(); } fresh() { this.mine = {}; this.step(0); }
  step(n) { this.mine = {}; this.n = n; const c = this.A.caps; this.line([c.a, c.b, c.c][n], n === 2 ? this.A.soap : null); this.bump(['gran', 'lad', 'wash'][n], 800); if (n === 2) this.run('w', 0, 1, 5200); this.buttons(n < 2 ? ['next', this.A.steps[n], () => this.step(n + 1)] : ['next', this.A.steps[2], () => this.step(0)]); this.go(); }
  plan() { this.H = 272; } back() { street(this.W, 226); paint(rect(-4, 36, 118, 186, 0), '#e9cd8e', { dir: 88, bw: 16 }); line([[114, 222], [114, 36, 1], [-4, 36]], T.black, 2.4, { even: 1 }); ground(this.W, 212, 90, '#b87a4e'); tufts(this.W, 268, 20); }
  draw() { const { n } = this, w = n === 2, t = this.at('w', 1), rub = w && t < 1 ? Math.sin(t * 40) : 0; stand(person('k_grandma', .27), 66, 254, 0, this.hop('gran')); if (this.hop('gran') > .05) noise(102, 104, 1, this.hop('gran'));
    const bx = 216, by = 254, p = w ? { hx: -4, hy: 8, hr: -8, fx: -26 + rub * 5, fy: -18 + rub * 4, nx: 20 - rub * 5, ny: -14 - rub * 4, hF: 'open', hN: 'open', bend: 1, bendN: -1, eye: 'shut', mouth: 'press' } : { gx: -1, mouth: n === 1 && this.hop('lad') > .05 ? 'oh' : 'glum', eye: 'open', brow: 3, fx: -40, fy: n === 1 ? 10 : 104, hF: n === 1 ? 'open' : 'flat' };
    boy(bx, by, Z, p); const nx = bx - 15 * Z - (w ? 5 : 0), ny = by - (334 + 30) * Z + (w ? 4 : 0); if (!w) { dab(nx, ny, 8.6, 8, T.black); dab(nx, ny, 7, 6.6, '#cf5a42'); dab(nx - 2, ny - 2.4, 2, 1.6, '#f1b8a0'); }
    if (w) { basin(150, 256, 74); reseed(5); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 9 + (i % 4) * 6; dab(nx + Math.cos(a) * r, ny + 8 + Math.sin(a) * r * .8, 4.6, 4.4, '#7f9aa3'); dab(nx + Math.cos(a) * r, ny + 8 + Math.sin(a) * r * .8, 3.6, 3.4, '#ffffff'); } shape(rect(182, 246, 24, 10, .5), '#8fb98a', 2); } else dog(308 + (n ? 8 : 0), 256, .8, 0, 0); }
  async play() { for (const i of [0, 1, 2]) { if (this.touched) return; this.step(i); await pause(3000); } }
}

// ---- practice: the verb for each animal
const BIG = { aja: (h) => dog(174, 226, 1.35, h), oyin: (h) => bee(180, 172 - h * 8, 2, now() / 60), ejo: (h) => rising(252, 142 - h * 10, 232, h), efon: (h) => mosquito(184, 168 - h * 8, 2.2, now() / 60), agbo: (h) => ram(184, 228, 1.4, WOOL, h), agbon: (h) => wasp(178, 166 - h * 8, 2.1, now() / 60) };
export class Verbs extends Act {
  set() { this.order = Object.keys(this.A.items); this.fresh(); } fresh() { this.mine = {}; this.i = 0; this.got = 0; this.ask(); }
  ask() { this.ok = false; this.slip = false; const c = this.A.items[this.order[this.i]]; this.line({ yo: c.gap, en: this.A.ask }); this.bars(); this.bump('t', 500); }
  bars() { this.buttons(...Object.entries(this.A.verbs).map(([k, v]) => ['v-' + k, v.yo, () => this.take(k), this.ok && k === this.A.items[this.order[this.i]].verb]), this.ok && ['next', this.i < this.order.length - 1 ? 'Next animal' : 'Begin again', () => { this.mine = {}; if (this.i === this.order.length - 1) return this.fresh(); this.i++; this.ask(); }]); for (const b of this.bar.querySelectorAll('[data-k^=v-]')) b.lang = 'yo'; }
  take(k) { if (this.ok) return; const c = this.A.items[this.order[this.i]]; if (k !== c.verb) { this.slip = true; this.line({ yo: c.gap, en: `No, ${this.A.verbs[k].who}. Try another verb.` }); return; } this.ok = true; if (!this.slip) this.got++; this.line(c, this.i === this.order.length - 1 ? `You knew ${this.got} of ${this.order.length} at the first try.` : null); this.bump('t', 800); this.bars(); }
  plan() { this.H = 256; } back() { street(this.W, 210); tree(24, 206, .9); tree(342, 206, .8); ground(this.W, 196, 90, '#b87a4e'); tufts(this.W, 252, 24); }
  draw() { const c = this.A.items[this.order[this.i]], z = Math.min(.27, 250 / width(c.name, 1)), w = width(c.name, z) + 26 * z / .4; BIG[this.order[this.i]](this.hop('t')); board(c.name, 180 - w / 2, 62, z, { hop: this.hop('t') * 5, post: 0 }); small(c.is, 180, 90, { z: 1.15 }); if (this.ok && this.hop('t') > .05) stars(180, 168, 92, this.hop('t')); }
  play() { if (!this.touched) this.bump('t', 600); }
}

// ---- three complaints
export class Ill extends Act {
  set() { this.fresh(); } fresh() { this.show('leg'); }
  show(k) { this.mine = {}; this.what = k; this.line(this.A.caps[k]); this.bump(k, 900); if (k === 'hit') this.run('car', 0, 1, 1300); this.buttons(...this.A.picks.map(([q, t]) => [q, t, () => this.show(q), q === k])); this.go(); }
  plan() { this.H = 300; } back() { const { W } = this; street(W, 128); hut(306, 126, .9); tree(20, 124, .8); paint(rect(-4, 112, W + 8, 74, 0), '#8d8478', { dir: 1, bw: 12, coat: 1.4 }); line([[-4, 112], [W + 4, 112]], T.black, 1.8, { even: 1 }); line([[-4, 186], [W + 4, 186]], T.black, 1.8, { even: 1 }); for (let x = 8; x < W; x += 52) line([[x, 149], [x + 26, 149]], T.white, 3.4, { even: 1 }); paint(rect(-4, 187, W + 8, 120, 0), '#b87a4e', { dir: 2, bw: 12, coat: 1.4 }); tufts(W, 296, 34); }
  draw() { const { what } = this, h = (k) => this.hop(k), c = this.at('car', 1), hit = clamp((c - .55) * 4), X = mixn(-90, 74, ease(c)), dx = 196 + hit * 34; lorry(X, 174, .95, c, 0);
    g.save(); g.translate(dx, 176 - Math.sin(hit * Math.PI) * 22); if (hit < 1) dog(0, 0, .72, .4, 0, 0, '#6f5f50'); else { g.translate(0, 20); g.beginPath(); g.rect(-60, -90, 130, 70); g.clip(); dog(0, 0, .72, 0, 0, 0, '#6f5f50'); } g.restore(); if (what === 'hit' && hit >= 1) stars(dx + 34, 138, 20, h('hit'));
    goatAt(96, 288, 1, 0, h('leg')); { const x = 84, y = 288; for (const k of [-7, 7]) line([[x + k, y - 32], [x + k, y - 2]], '#c9a25c', 4, { even: 1 }); shape(rect(x - 9, y - 27, 18, 7, .4), T.white, 1.8, { coat: 0 }); shape(rect(x - 9, y - 13, 18, 7, .4), T.white, 1.8, { coat: 0 }); if (what === 'leg') mark(x, y - 17, 25 + h('leg') * 3); }
    dog(248, 288, 1.12, 0); { const x = 248 + 55 * 1.12, y = 288 - 70 * 1.12; dab(x - 1, y + 7, 3.4, 4.6, '#efe3a6'); dab(x + 3, y + 13, 2.6, 3.8, '#efe3a6'); dab(x + 5, y + 1, 2.4, 2.4, '#efe3a6'); if (what === 'eyes') mark(x + 1, y + 4, 21 + h('eyes') * 3); }
    for (const [k, x, y, w, H] of [['leg', 26, 178, 120, 112], ['eyes', 190, 196, 156, 94], ['hit', 20, 112, 260, 62]]) this.spot('beast', 'i-' + k, x, y, w, H, this.A.picks.find((p) => p[0] === k)[1], () => this.show(k)); }
  async play() { for (const [k] of this.A.picks) { if (this.touched) return; this.show(k); await pause(3600); } }
}

// ---- the animal above, its meat below
export class Meat extends Act {
  set() { this.line(null); } fresh() { }
  plan() { this.H = 334; } back() { const { W } = this; paint(rect(-4, 0, W + 8, 128, 0), '#bcd6dc', { dir: 3, bw: 20, coat: 1.4 }); paint(rect(-4, 104, W + 8, 64, 0), GRASS(), { dir: 2, bw: 12, coat: 1.4 }); tufts(W, 108, 46); paint(rect(-4, 166, W + 8, 180, 0), '#e4bd6a', { dir: 2, bw: 16, coat: 1.4 }); line([[-4, 166], [W + 4, 166]], T.black, 2, { even: 1 }); for (const x of [120, 240]) line([[x, 8], [x, 328]], '#6d4a2c', 2, { even: 1 }); }
  draw() { this.A.list.forEach((a, i) => { const x = 60 + i * 120, h = this.hop('m' + i); if (a.k === 'maluu') cow(x + 6, 132, .68, h); if (a.k === 'adie') hen(x, 132, .95, h); if (a.k === 'agutan') ram(x + 4, 132, .78, WOOL, h); label(a.yo, x, 156, 19, CREAM, '#211c1b');
      plate(x, 244 - h * 4, 1.36); const y = 240 - h * 4; if (a.k === 'maluu') { meat(x - 15, y, 17); meat(x + 16, y + 2, 17); meat(x + 1, y - 9, 17); } if (a.k === 'adie') for (const [dx, r] of [[-15, -.5], [14, .45]]) turned(x + dx, y - 6, r, () => { line([[0, -4], [0, -25]], T.black, 8, { even: 1 }); line([[0, -4], [0, -25]], '#f1e6c4', 4.6, { even: 1 }); dab(-3, -27, 4, 4, '#f1e6c4'); dab(3, -27, 4, 4, '#f1e6c4'); shape([[-5, -15], [5, -15], [12, -2], [8, 9], [-8, 9], [-12, -2]], '#b5652c', 2.2, { dir: 80 }); }); if (a.k === 'agutan') for (const dx of [-17, 15]) { line([[x + dx, y - 6], [x + dx + 5, y - 32]], T.black, 7, { even: 1 }); line([[x + dx, y - 6], [x + dx + 5, y - 32]], '#f1e6c4', 4, { even: 1 }); shape(oval(x + dx, y - 5, 13, 10), '#7d3a26', 2.2, { dir: 20 }); dab(x + dx - 1, y - 5, 5, 3.6, '#a8604a'); }
      const [e, ...n] = a.meat.split(' '); label(e, x, 278, 20, '#a3281f'); label(n.join(' '), x, 300, 20, '#a3281f'); small(a.en, x, 324, { z: 1.05 }); this.spot('beast', 'm-' + a.k, x - 56, 30, 112, 284, `${a.yo}, ${a.is}. ${a.meat}, ${a.en}`, () => { this.bump('m' + i, 700); this.live.textContent = `${a.meat}, ${a.en}`; if (a.say) speak(a.say); }); }); }
  async play() { for (const i of [0, 1, 2]) { if (this.touched) return; this.bump('m' + i, 700); await pause(900); } }
}

// ---- the parts of an animal, all of them at once. [part, where its word stands, the place on the animal]
const PARTS = [['agogo', [46, 50], [104, 72]], ['iye', [306, 40], [226, 92]], ['apa', [318, 118], [200, 128]], ['eekanna', [58, 160], [162, 187]], ['iwo', [42, 242], [94, 286]], ['iru', [190, 246], [180, 328]], ['patako', [48, 398], [98, 362]], ['ipe', [296, 250], [296, 340]]];
export class Parts extends Act {
  set() { this.line(null); } fresh() { }
  plan() { this.H = 432; } back() { const { W } = this; paint(rect(-4, 0, W + 8, 206, 0), '#e9d3a0', { dir: 4, bw: 20, coat: 1.4 }); paint(rect(-4, 206, 236, 232, 0), '#cfe0cf', { dir: 4, bw: 20, coat: 1.4 }); paint(rect(232, 206, 134, 232, 0), '#9fc6d4', { dir: 2, bw: 16, coat: 1.4 }); line([[-4, 206], [W + 4, 206]], '#6d4a2c', 2.4, { even: 1 }); line([[232, 206], [232, 436]], '#6d4a2c', 2.4, { even: 1 }); }
  draw() { const A = this.A.parts, h = (k) => this.hop(k); hen(180, 190, 1.9, h('agogo') * .5); reseed(3); for (const [a, b] of [[224, 92], [236, 84], [214, 100]]) line([[a - 8, b + 9], [a + 10, b - 9]], dk('#a85a34', .5), 2.4, { even: 1 });
    ram(118, 366, 1.08, WOOL, h('iwo')); line([[170, 314], [180, 322], [180, 338]], T.black, 11); line([[170, 314], [180, 322], [180, 338]], WOOL, 7); for (const a of [96, 107, 146, 157]) shape([[a - 7, 356, 1], [a + 6, 356, 1], [a + 8, 367, 1], [a - 9, 367, 1]], '#3a2a22', 1.6, { coat: 0 });
    fish(296, 340, 1.1, '', h('ipe')); reseed(3); for (const [a, b] of [[290, 334], [302, 332], [296, 342], [308, 341], [290, 350], [302, 349]]) line([[a + 4, b - 6], [a - 2, b], [a + 4, b + 6]], dk('#8fa9b2', .5), 2, { even: 1 });
    for (const [k, [x, y], [a, b]] of PARTS) { const w = A[k], up = b > y; line([[x + (a - x) * .18, y + (up ? 30 : -24)], [a, b]], T.black, 2.2, { even: 1 }); dab(a, b, 3.6 + h(k) * 3, 3.6 + h(k) * 3, T.red); label(w.yo, x, y, 23, '#a3281f'); small(w.en, x, y + 23, { z: 1.05 }); this.spot('part', 'q-' + k, x - 40, y - 24, 80, 46, `${w.yo}, ${w.en}`, () => { this.bump(k, 700); this.live.textContent = `${w.yo}, ${w.en}`; }); } }
  async play() { for (const [k] of PARTS) { if (this.touched) return; this.bump(k, 600); await pause(700); } }
}

// ---- pictures in which something is pulled, with a recorded sentence
const rice = (x, y, s) => { plate(x, y, s); shape(mound(x, y - 1, 25 * s, 20 * s), '#f1e7cf', 2.2, { dir: 30 }); reseed(4); for (let i = 0; i < 14; i++) dab(x + rr(-18, 18) * s, y - rr(3, 15) * s, 1.7, 1.2, '#cdbf98'); };
const tripe = (x, y, r = 0) => turned(x, y, r, () => { shape([[-15, -5], [-6, -9], [6, -8], [16, -4], [13, 6], [-2, 8], [-14, 5]], '#d8c3a0', 2.2, { dir: 10 }); for (const [a, b] of [[-8, -2], [0, -3], [8, -1], [-4, 3], [5, 4]]) dab(a, b, 2.4, 1.8, '#a88b62'); });
Object.assign(PIC, {
  bee: { tall: 24, back: street, pull: [150, 14], free: 1, ms: 2100, grip: (W, y, v) => [W / 2 - 136 + 300 * Math.min(.5, v), y - 104 + 14 * v, 90, 84], draw(W, y, h, v) { const c = W / 2, off = clamp((v - .5) / .5), gx = c + 62 + off * 62, run = off > 0 && off < 1 ? Math.sin(off * 20) : 0, hit = v > .46, t = clamp(v / .5), at = gx - 62 * Z; girl(gx, y + 16 - Math.abs(run) * 8, Z, hit ? { mouth: 'oh', eye: 'wide', brow: 5, gx: -1, fx: -62, fy: 40, hF: 'open', nx: 70, ny: -20, hN: 'open', bendN: 1, legF: Math.max(0, run) * 34, legN: Math.max(0, -run) * 34 } : { gx: -1, fx: -62, fy: 40, hF: 'flat' }); const X = off ? mixn(at, at - 46, Math.min(1, off * 2)) : mixn(c - 136, at - 27, t); bee(X, y - 104 + 14 * t + Math.sin(v * 30) * 7 * (hit ? .4 : 1), 1.1, v * 90); if (hit) stars(at + 2, y - 108, 13, h); } },
  wasp: { tall: 24, back: street, pull: [150, 20], free: 1, ms: 1500, grip: (W, y, v) => [W / 2 - 130 + 150 * v, y - 126 + 20 * v, 90, 84], draw(W, y, h, v) { const c = W / 2, j = v > .96 ? h : 0; tree(c - 150, y, .8); stand(person('k_bride', .28), c + 86, y + 16, 0, j * 1.4); wasp(c - 130 + 158 * v, y - 126 + 20 * v + Math.sin(v * 24) * 8 * (1 - v), 1.15, v * 90); if (v > .96) { stars(c + 62, y - 96, 14, h); noise(c + 118, y - 160, 1, h, T.red); } } },
  rams: { tall: 10, back: street, pull: [74, 0], ms: 900, grip: (W, y, v) => [W / 2 - 128 + 56 * v, y - 28, 124, 100], draw(W, y, h, v) { const c = W / 2, q = ease(v), l = c - 132 + 64 * q - h * 5, r = c + 132 - 64 * q + h * 5; g.save(); g.translate(l, y + 16); g.scale(-1, 1); ram(0, 0, 1.05, WOOL, 0, v && v < 1 ? v * 5 : 0); g.restore(); ram(r, y + 16, 1.05, '#8a6a4c', 0, v && v < 1 ? v * 5 : 0); if (v > .96) stars(c, y - 46, 15, h); } },
  saki: { tall: 12, back(W, y) { paint(rect(-4, 0, W + 8, y - 30, 0), '#e4bd6a', { dir: 86, bw: 20, coat: 1.5 }); const c = W / 2; shape([[-10, 8, 1], [W + 10, 8, 1], [W + 10, 34, 1], [-10, 34, 1]], T.red, 2.4, { dir: 88 }); shape(rect(-8, y - 32, W + 16, 74, .3), WOODY, 2.6, { dir: 1 }); pot(c + 116, y + 14, 1.12, 0); }, pull: [-196, 14], ms: 1500, grip: (W, y, v) => [W / 2 + 104 - 196 * v, y - 66 + 14 * v, 100, 90], draw(W, y, h, v) { const c = W / 2; rice(c - 112, y + 18, 1.35); rice(c - 6, y + 6, 1.15); const x = c + 106 - 214 * v, Y = y - 52 - Math.sin(v * Math.PI) * 26 + 38 * v - h * 4; for (const [a, b, r] of [[-17, 4, -.2], [15, 5, .25], [0, -7, 0]]) tripe(x + a, Y + b, r); if (v < .96) { line([[x + 24, Y + 8], [x + 62, Y - 34]], T.black, 7, { even: 1 }); line([[x + 24, Y + 8], [x + 62, Y - 34]], '#cfd4d2', 4, { even: 1 }); } } },
  tie: { tall: 10, back: street, pull: [-140, 24], free: 1, ms: 1200, grip: (W, y, v) => [W / 2 + 40 - 140 * v, y - 22 + 24 * v, 84, 76], draw(W, y, h, v) { const c = W / 2, px = c - 100, py = y + 16, X = c + 40 - 140 * v, Y = y - 22 + 24 * v; ram(c + 92, y + 16, 1.15, WOOL, v > .96 ? h : 0); const neck = [c + 92 - 40 * 1.15, y + 16 - 56 * 1.15]; shape(rect(px - 6, py - 34, 12, 36, .4), DARK, 2.2, { dir: 88 }); dab(px, py - 34, 8, 4, WOODY); for (const [co, w] of [[T.black, 7], ['#d9b36a', 4]]) { line([neck, [(neck[0] + X) / 2, Math.max(neck[1], Y) + 10 * (1 - v)], [X, Y]], co, w, { even: 1 }); line([[neck[0] - 7, neck[1] - 9], neck, [neck[0] + 4, neck[1] + 10]], co, w, { even: 1 }); } if (v > .96) for (const k of [-16, -10, -4]) line([[px - 9, py + k], [px + 9, py + k + 2]], '#d9b36a', 4.4, { even: 1 }); else { dab(X, Y, 7, 7, T.black); dab(X, Y, 5, 5, '#d9b36a'); } } }
});
// ---- three small pictures for the strip at the foot of the window
export const TINY3 = { bite: () => bee(25, 20, .8, 1), ill: () => { shape(rect(8, 9, 28, 22, .6), T.white, 2); for (const [x, y, w, h] of [[19, 12, 6, 16], [14, 17, 16, 6]]) paint(rect(x, y, w, h, 0), T.red, { coat: 0 }); }, meat: () => { plate(22, 29, .58); meat(22, 27, 13); } };
