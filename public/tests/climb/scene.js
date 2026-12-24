// The tower, the goat and the water, painted. Walls, steps and the goat's parts are painted once each and then only moved.
import { T, mix, dk, lt, g, use, rr, reseed, line, inside, dab, rect, R, paint, stroke, INK2, roughen, cel, celCanvas } from '../artkit/core.js';
import { bush, roofline, pane, MINT, BUTTER, PINKW, LEAF } from '../artkit/props.js';
import { tileCanvas } from '../artkit/patterns.js';
import { W, ROW } from './world.js';
import { bare, plain } from './words.js';

cel('climb:grain', [0, 0, 4, 4], () => {});
const painted = (w, h, k, seed, fn, rough = .5, solid = false) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const x = c.getContext('2d', { willReadFrequently: true }); x.scale(k, k); use(x); reseed(seed); fn(); x.setTransform(1, 0, 0, 1, 0, 0); if (rough) roughen(c, rough, seed, .8, solid); const f = document.createElement('canvas'); f.width = c.width; f.height = c.height; f.getContext('2d').drawImage(c, 0, 0); return f; };
const MARK = '#c0301c', PRINTS = ['alaari', 'fans', 'comb', 'etu', 'lattice', 'wheels', 'feather', 'keys', 'adire', 'sanyan', 'lozenge', 'oniko'], hash = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.codePointAt(0)) >>> 0; return h; };
const calm = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), WALL = 400; // a storey: four steps
/** The sky by height in metres: [height, top, bottom]. Morning in the street, then evening, night with stars, and morning again. */
const SKY = [[0, '#a9c6c9', '#e9dfc2'], [45, '#8fb9c6', '#f0dba6'], [95, '#7a8fb0', '#f0a86c'], [140, '#4a4a78', '#c9695a'], [190, '#1f2a4d', '#4d4a7a'], [270, '#1b2445', '#39507e'], [340, '#6d8fb8', '#f3c9a0'], [430, '#a9c6c9', '#e9dfc2']];

export function makeScene(cv) {
  const x = cv.getContext('2d', { alpha: false }); let vW, vH, k, s, L, clock = 0, cam = 0, shake = 0, walls = [], A = {}; const sprites = new Map(), fx = [], trail = [];
  const goat = { sx: 1, sy: 1, lean: 0, ear: 0, earV: 0, run: 0, face: 1, blink: 2 };
  function layout() {
    vW = innerWidth; vH = innerHeight; k = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(vW * k); cv.height = Math.round(vH * k); s = Math.min(vW / W, vH / 480); if (vH > vW) s = Math.min(vW / W, vH / 600);
    L = { W: vW, H: vH, s, wide: vW > vH, x0: (vW - W * s) / 2, w: W * s, view: vH / s, below: (vH / s) * (vW > vH ? .3 : .34) }; celCanvas('climb:grain', k * s); sprites.clear(); walls = []; A = {}; return L;
  }
  const X = (u) => L.x0 + u * s, Y = (y) => vH - (y - cam) * s, toX = (px) => (px - L.x0) / s;
  const own = (id, w, h, seed, fn, rough = .35) => { let c = sprites.get(id); if (!c) sprites.set(id, (c = painted(w, h, k * s, seed, fn, rough))); return c; };
  const blit = (c, u, y, ax = .5, ay = 1) => { const w = c.width / k, h = c.height / k; x.drawImage(c, X(u) - w * ax, Y(y) - h * ay, w, h); };

  // ---- the building: four storeys painted by those who live there, then one still being built
  function wall(i) {
    const v = i < 0 ? 0 : i % 9 === 8 ? 5 : i % 5; if (walls[v]) return walls[v]; const col = [mix(PINKW, T.white, .35), mix(MINT, T.white, .3), mix(BUTTER, T.white, .3), mix(T.earth, T.white, .55), mix(T.blue, T.white, .68), mix(T.grey, T.white, .3)][v];
    return (walls[v] = painted(W, WALL, k * s, 40 + v, () => {
      R(-6, -6, W + 12, WALL + 12, col, { dir: 88, bw: 20, coat: .7 });
      if (v === 5) for (let r = 0; r < 14; r++) { line([[0, r * 30 + 4], [W, r * 30 + 4]], dk(col, .22), 1.6, { even: 1 }); for (let q = 0; q < 7; q++) line([[q * 58 + (r % 2 ? 29 : 0), r * 30 + 4], [q * 58 + (r % 2 ? 29 : 0), r * 30 + 34]], dk(col, .22), 1.6, { even: 1 }); }
      const cloths = [T.red, T.yellow, T.green, T.blue, T.earth], frame = [T.blue, T.red, T.green, T.white, T.earth, T.grey][v];
      for (const [q, wx] of [78, 218].entries()) { pane(wx, 118, 64, 92, mix(frame, T.white, .3), v === 5 ? null : mix(cloths[(v + q * 2) % 5], T.white, .35)); R(wx - 12, 218, 88, 9, lt(col, .4), { coat: .3, k: 0 }); line(rect(wx - 12, 218, 88, 9), dk(col, .5), 1.6, { closed: 1, even: 1 }); }
      if (v < 5) for (let q = 0; q < 6; q++) for (let r = 0; r < 2; r++) { const bx = 96 + q * 29, by = 292 + r * 27; R(bx, by, 24, 22, dk(col, .16), { coat: .2, k: 0 }); line([[bx, by], [bx + 24, by + 22]], lt(col, .25), 3, { even: 1 }); line([[bx + 24, by], [bx, by + 22]], lt(col, .25), 3, { even: 1 }); }
      R(-6, 0, W + 12, 14, dk(col, .28), { dir: 1, coat: .4, k: 0 }); line([[0, 14], [W, 14]], dk(col, .6), 2, { even: 1 });
      g.fillStyle = 'rgba(243,234,212,.34)'; g.fillRect(0, 0, W, WALL); // quiet: the steps and the goat stand in front of it
      for (const px of [0, W - 13]) { R(px, -6, 13, WALL + 12, mix(T.earth, T.yellow, .4), { dir: 88, coat: .5, k: 0 }); line([[px + (px ? 0 : 13), 0], [px + (px ? 0 : 13), WALL]], INK2, 2.2, { even: 1 }); for (const n of [70, 200, 330]) line([[px, n], [px + 13, n - 2]], dk(T.earth, .35), 2, { even: 1 }); }
    }, .3, true));
  }
  function town() { return (A.town ??= painted(vW / s + 40, 300, k * s, 9, () => { const w = vW / s + 40; for (let q = -20, i = 0; q < w; i++) { const bw = rr(90, 130), bh = rr(70, 150), col = [PINKW, BUTTER, MINT, lt(T.earth, .4)][i % 4]; bush(q + bw + 8, 300, rr(26, 40), rr(50, 90), i % 2 ? LEAF : dk(LEAF, .15)); R(q, 300 - bh, bw, bh + 4, col, { coat: .5 }); roofline(q - 8, q + bw + 8, 300 - bh, 24, i % 2 ? T.red : T.earth, 7); for (const u of [.2, .6]) for (let r = 0; r < bh / 60 - .5; r++) { R(q + bw * u, 300 - bh + 18 + r * 50, 20, 24, dk(T.blue, .2), { coat: .3 }); } q += bw + 22; } }, .5)); }
  const cloud = () => (A.cloud ??= painted(150, 60, k * s, 21, () => { for (let i = 0; i < 9; i++) dab(24 + i * 13, 36 + Math.sin(i * 1.9) * 9, rr(20, 28), rr(10, 16), lt('#efe6d0', rr(.1, .6))); }, .6));

  // ---- steps
  function step(p) {
    const say = p.row.kind === 'say', w = p.w, id = say ? `s:${p.text}` : p.drum ? 'drum' : `e:${w}:${p.uid % 4}`;
    if (p.drum) return own(id, w + 8, 56, 5, () => { g.translate(4, 3); const c = T.red; for (let i = 0; i <= 6; i++) line([[4 + i * (w - 8) / 6, 10], [12 + ((i * 2.2) % 6) * (w - 24) / 6, 46]], T.yellow, 2.4, { even: 1 }); paint([[3, 9, 1], [w - 3, 9, 1], [w * .78, 30], [w - 8, 48, 1], [8, 48, 1], [w * .22, 30]], c, { dir: 88, coat: .7 }); for (let i = 0; i < 6; i++) line([[8 + i * (w - 16) / 5, 11], [14 + i * (w - 28) / 5, 46]], T.yellow, 2.2, { even: 1 }); line([[3, 9, 1], [w - 3, 9, 1], [w * .78, 30], [w - 8, 48, 1], [8, 48, 1], [w * .22, 30]], INK2, 2.4, { closed: 1, even: 1 }); R(0, 1, w, 10, T.white, { coat: .3, k: 0 }); line(rect(0, 1, w, 10), INK2, 2.4, { closed: 1, even: 1 }); });
    if (!say) return own(id, w + 8, 34, 60 + p.uid % 4, () => { g.translate(4, 4); const n = 5, cw = w / n, name = PRINTS[(p.uid % 4) * 3]; for (let i = 0; i < n; i++) { const D = [[i * cw + 2, 9, 1], [(i + 1) * cw, 9, 1], [(i + .5) * cw + 1, 26, 1]]; inside(D, () => { const q = g.createPattern(tileCanvas(name), 'repeat'); q.setTransform(new DOMMatrix().scale(.3)); g.fillStyle = q; g.fillRect(i * cw, 8, cw + 2, 20); }); line(D, INK2, 1.6, { closed: 1, even: 1 }); } R(0, 0, w, 12, mix(T.earth, T.yellow, .45), { dir: 1, coat: .6, k: 0 }); line(rect(0, 0, w, 12), INK2, 2.4, { closed: 1, even: 1 }); });
    return own(id, w + 8, 54, 30 + hash(p.text) % 50, () => {
      g.translate(4, 4); const h = 46, D = [[0, 0, 1], [w, 0, 1], [w - 2, h - 2, 1], [w * .5, h], [2, h - 1, 1]]; inside(D, () => { const t = g.createPattern(tileCanvas(PRINTS[hash(bare(p.text)) % 12]), 'repeat'); t.setTransform(new DOMMatrix().scale(.36)); g.fillStyle = t; g.fillRect(0, 0, w, h); }); line(D, INK2, 2.4, { closed: 1, even: 1 });
      R(11, 9, w - 22, h - 14, '#f8f2e2', { coat: .2, k: .5 }); line(rect(11, 9, w - 22, h - 14), INK2, 1.6, { closed: 1, even: 1 }); R(-2, -1, w + 4, 9, mix(T.earth, T.yellow, .45), { dir: 1, coat: .5, k: 0 }); line(rect(-2, -1, w + 4, 9), INK2, 2.4, { closed: 1, even: 1 });
      g.textAlign = 'center'; g.textBaseline = 'alphabetic'; let z = 30; g.font = `700 ${z}px Andika`; const m = g.measureText(p.text).width; if (m > w - 30) g.font = `700 ${z * (w - 30) / m}px Andika`; g.lineJoin = 'round'; g.lineWidth = 1.5; g.strokeStyle = g.fillStyle = MARK; g.strokeText(p.text, w / 2, 32); g.fillText(p.text, w / 2, 32); g.lineWidth = 1.5; g.strokeStyle = '#f8f2e2'; g.strokeText(plain(p.text), w / 2, 32); g.fillStyle = INK2; g.fillText(plain(p.text), w / 2, 32); // the marks, drawn heavy: they are small, and everything hangs on them
    }, .25);
  }

  // ---- the goat: body, head, ear, leg and tail, each painted once, facing right
  const COAT = '#a8552f', PALE = '#f1e6cd', HOOF = '#2b1a15';
  const part = (id, w, h, ox, oy, fn) => [own('g:' + id, w, h, 77, () => { g.translate(ox, oy); fn(); }, .2), ox, oy];
  const body = () => part('body', 60, 36, 30, 18, () => { const D = '-23,-6 -14,-14 4,-13 20,-12 24,-1 18,10 2,13 -16,11 -24,5'; paint(D, COAT, { dir: 10, bw: 6 }); inside(D, () => { paint('-12,4 4,2 20,5 22,16 -16,18', PALE, { coat: .4 }); paint('-24,-14 -14,-16 -13,2 -24,6', dk(COAT, .35), { coat: .3 }); }); line(D, INK2, 2.6, { closed: 1, even: 1 }); });
  const head = () => part('head', 60, 62, 24, 44, () => {
    for (const q of [0, 1]) { const H = q ? '2,-19 -2,-31 -12,-39 -7,-29 -7,-18' : '9,-19 7,-32 -1,-40 2,-29 1,-19'; paint(H, '#4a3b36', { coat: .4 }); line(H, INK2, 2, { closed: 1, even: 1 }); }
    const N = '-14,14! -12,-6 6,-4 8,14!', D = '-10,-12 0,-20 12,-18 22,-6 28,2 25,10 14,12 2,8 -9,2'; paint(N, COAT, { coat: .5 }); line([[-14, 14], [-12, -4]], INK2, 2.4, { even: 1 }); paint(D, COAT, { bw: 5 }); inside(D, () => { paint('4,-22 12,-20 24,-4 32,4 26,14 16,4 8,-6', PALE, { coat: .4 }); }); line(D, INK2, 2.6, { closed: 1, even: 1 });
    dab(24, 3, 2.4, 1.8, HOOF); line([[17, 9], [22, 8], [25, 6]], INK2, 1.6, { even: 1 }); paint('6,10 12,11 8,24!', dk(COAT, .5), { coat: 0 }); R(-15, 9, 24, 6, T.blue, { coat: .2, k: 0 }); line(rect(-15, 9, 24, 6), INK2, 1.6, { closed: 1, even: 1 }); dab(4, 17, 4.2, 4.6, T.yellow); line([[0, 19], [8, 19]], INK2, 1.4, { even: 1 }); });
  const ear = () => part('ear', 30, 16, 26, 7, () => { const D = '0,0 -10,-5 -23,-1 -12,5'; paint(D, COAT, { coat: .4 }); paint('-4,0 -11,-2 -18,0 -11,2', '#e3a58c', { coat: 0 }); line(D, INK2, 2, { closed: 1, even: 1 }); });
  const leg = (far) => part(far ? 'legF' : 'leg', 14, 26, 7, 3, () => { const D = '-4,-2! 4,-2! 3,12 3,20! -3,20! -3,12'; paint(D, far ? dk(COAT, .35) : COAT, { coat: .4 }); paint('-3.4,14! 3.4,14! 3.6,20! -3.6,20!', HOOF, { coat: 0 }); line(D, INK2, 2, { closed: 1, even: 1 }); });
  const tail = () => part('tail', 20, 20, 16, 14, () => { const D = '0,0 -6,-10 -13,-11 -8,-2'; paint(D, dk(COAT, .35), { coat: .3 }); line(D, INK2, 2, { closed: 1, even: 1 }); });
  const put = ([c, ox, oy], px, py, rot = 0) => { x.save(); x.translate(px, py); if (rot) x.rotate(rot); x.drawImage(c, -ox, -oy, c.width / k / s, c.height / k / s); x.restore(); };
  /** What the goat has earned by words in a row: a cap, then beads, then a striped cloth on its back (below), then a feather. */
  function finery(n) {
    x.strokeStyle = INK2; x.lineWidth = 2.2; x.lineJoin = 'round'; if (n > 0) { x.fillStyle = '#7b2f8f'; x.beginPath(); x.moveTo(-9, -17); x.quadraticCurveTo(-11, -31, 0, -31); x.quadraticCurveTo(13, -33, 16, -19); x.quadraticCurveTo(3, -14, -9, -17); x.fill(); x.stroke(); x.strokeStyle = '#f6cf6d'; x.lineWidth = 2; x.beginPath(); x.moveTo(-8, -19); x.quadraticCurveTo(4, -16, 15, -21); x.stroke(); }
    if (n > 1) for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#f6cf6d' : '#d8402c'; x.strokeStyle = INK2; x.lineWidth = 1.4; x.beginPath(); x.arc(-13 + i * 4.4, 17 + Math.sin(i / 5 * Math.PI) * 5, 3.1, 0, 7); x.fill(); x.stroke(); }
    if (n > 3) { x.fillStyle = '#2f8f5a'; x.strokeStyle = INK2; x.lineWidth = 2; x.beginPath(); x.moveTo(-6, -27); x.quadraticCurveTo(-22, -38, -17, -52); x.quadraticCurveTo(-4, -44, -3, -29); x.closePath(); x.fill(); x.stroke(); }
  }
  function cape() { x.lineJoin = 'round'; const P = new Path2D('M-15-39Q0-43 13-38L12-22Q-2-17-17-23Z'); x.fillStyle = '#dba02c'; x.fill(P); x.save(); x.clip(P); for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#27609c' : '#a33a2a'; x.fillRect(-15 + i * 6.4, -45, 3, 32); } x.restore(); x.strokeStyle = INK2; x.lineWidth = 2.2; x.stroke(P); }
  function drawGoat(w, dt, gx, gy) {
    const G = w.g, up = clamp(G.vy / 800, -1, 1), air = !G.on && !w.wet, want = air ? 1 + .1 * Math.abs(up) : 1; goat.sy += (want - goat.sy) * Math.min(1, dt * 14); if (goat.kick) { goat.sy = goat.kick; goat.kick = 0; }
    if (G.spring) goat.sy += (.62 - goat.sy) * Math.min(1, dt * 26); goat.face += (G.face - goat.face) * Math.min(1, dt * 22); const lean = air ? clamp(-up * .34, -.34, .3) : w.wet ? -.25 : 0; goat.lean += (lean - goat.lean) * Math.min(1, dt * 12); const earTo = -G.vy / 900; goat.earV += ((earTo - goat.ear) * 160 - goat.earV * 12) * dt; goat.ear += goat.earV * dt; goat.blink -= dt; if (goat.blink < -.12) goat.blink = 1.6 + Math.random() * 3;
    const f = Math.abs(goat.face) < .15 ? .15 * Math.sign(goat.face || 1) : goat.face, sy = goat.sy, sx = 1 / Math.sqrt(sy), bob = air ? 0 : Math.sin(clock * 3.4) * .7;
    x.save(); x.translate(X(gx), Y(gy)); x.scale(s * f * sx * .85, s * sy * .85); if (G.launch && G.vy > 200 && !calm.matches) goat.spin = Math.min(1, (goat.spin ?? 0) + dt * 1.7); else goat.spin = goat.spin > 0 && G.launch ? Math.min(1, goat.spin + dt * 1.7) : 0;
    const e = goat.spin ? goat.spin * goat.spin * (3 - 2 * goat.spin) * -6.283 : 0; x.translate(0, -28); x.rotate(goat.lean + e); x.translate(0, 28);
    const a = air ? up : 0, sw = w.wet ? Math.sin(clock * 11) * .7 : 0, back = air ? .75 * a : 0, front = air ? (a > 0 ? -1 : -.45) : 0, crackle = G.on?.state === 'crack' ? Math.sin(clock * 60) * .12 : 0;
    put(leg(1), -11, -19, back + .15 + sw + crackle); put(leg(1), 15, -19, front - .15 - sw + crackle); put(tail(), -22, -30, -.2 + goat.ear * .3 + Math.sin(clock * 5) * .08); put(body(), 0, -26 + bob); if ((w.prize ?? 0) > 2) cape(); put(leg(0), -16, -19, back - sw - crackle); put(leg(0), 10, -19, front + sw - crackle);
    x.save(); x.translate(20, -38 + bob); x.rotate(air ? -a * .16 : 0); put(head(), 0, 0); finery(w.prize ?? 0); put(ear(), -5, -9, -goat.ear * .9 + .1); x.fillStyle = '#e9b53c'; x.beginPath(); x.ellipse(8, -8, 4.3, goat.blink < 0 && !G.tumble ? .7 : 4.6, 0, 0, 7); x.fill(); x.lineWidth = 1.6; x.strokeStyle = INK2; x.stroke(); if (goat.blink >= 0 || G.tumble) { x.fillStyle = INK2; x.beginPath(); x.ellipse(9, -8, G.tumble ? 1.2 : 2.6, G.tumble ? 1.2 : 2, 0, 0, 7); x.fill(); } x.restore();
    x.restore();
  }

  function water(w, dt) {
    const y = Y(w.water); if (y > vH - 4 && w.rise && !w.ended) { const gapNow = (w.g.y - w.water) / 100, cx = L.x0 + L.w / 2, by = vH - 28, near = clamp(1.7 - gapNow / 7, .7, 1.25) * (gapNow < 3.4 ? 1 + .06 * Math.sin(clock * 10) : 1); x.save(); x.translate(cx, by); x.scale(near, near); x.fillStyle = gapNow < 3.4 ? '#c0402c' : '#2b7a88'; x.strokeStyle = INK2; x.lineWidth = 3; x.beginPath(); x.roundRect(-38, -17, 76, 34, 12); x.fill(); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 3.6; x.lineCap = 'round'; for (const q of [-5, 5]) { x.beginPath(); for (let j = 0; j <= 14; j++) x[j ? 'lineTo' : 'moveTo'](-24 + j * 3.4, q + Math.sin(j * .9 + (w.listening ? 0 : clock * 5)) * 2.8); x.stroke(); } x.restore(); } // the water, while it is out of sight: bigger as it nears, red when it is close, its waves still while it waits
    if (y > vH + 30) return; const wave = (u, a, sp, ph) => Math.sin(u * .021 + clock * sp + ph) * a + Math.sin(u * .047 - clock * sp * 1.3 + ph) * a * .5;
    for (const [i, col] of [[0, 'rgba(34,92,116,.62)'], [1, 'rgba(28,104,122,.72)']]) { x.fillStyle = col; x.beginPath(); x.moveTo(-5, vH + 5); for (let u = -5; u <= vW + 12; u += 12) x.lineTo(u, y + i * 9 * s + wave(u, 4, 1.6 - i * .5, i * 2)); x.lineTo(vW + 12, vH + 5); x.fill(); }
    x.strokeStyle = '#e8f0e4'; x.lineWidth = 3.2; x.lineCap = 'round'; for (let q = 0; q < vW / 60; q++) { const u0 = q * 64 + ((q * 37) % 30) + Math.sin(clock * .6 + q) * 10; x.beginPath(); for (let j = 0; j <= 4; j++) { const u = u0 + j * 8; x[j ? 'lineTo' : 'moveTo'](u, y + 1 + wave(u, 4, 1.6, 0)); } x.stroke(); }
    const bx = L.x0 + (.5 + .36 * Math.sin(clock * .23)) * L.w, by = y + wave(bx, 4, 1.6, 0); x.save(); x.translate(bx, by); x.rotate(Math.sin(clock * 1.7) * .16); x.scale(s, s); x.fillStyle = '#c98a35'; x.strokeStyle = INK2; x.lineWidth = 2.2; x.beginPath(); x.arc(0, -3, 12, 0, Math.PI); x.closePath(); x.fill(); x.stroke(); x.restore(); // a calabash bowl, afloat
  }

  const S = {
    get L() { return L; }, layout, X, Y, toX, get cam() { return cam; },
    prepare() { for (let i = 0; i < 9; i++) wall(i); town(); cloud(); body(); head(); ear(); leg(0); leg(1); tail(); },
    /** Paints one step that is still to come, so that a new word never costs a frame when it scrolls into view. */
    warm(rows) { const n = sprites.size; for (const r of rows) if (r.kind !== 'floor') for (const p of r.plats) { step(p); if (sprites.size > n) return; } },
    reset(w) { fx.length = trail.length = 0; cam = w.g.y - L.below; shake = 0; goat.face = 1; goat.sy = 1; },
    squash(v) { goat.kick = v; }, shake(v) { shake = Math.max(shake, v); },
    dust(u, y, n, col = ['#efe3c6', '#d9c39a']) { if (calm.matches) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const d = i % 2 ? 1 : -1; fx.push({ x: u + d * rr(4, 16), y: y + 2, vx: d * rr(30, 130), vy: rr(10, 70), g: -90, t: 0, life: rr(.25, .5), r: rr(3, 6.5), col: col[i % col.length], puff: 1 }); } },
    chips(u, y, n, cols, v = 240) { if (calm.matches) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) fx.push({ x: u + rr(-40, 40), y: y + rr(-14, 4), vx: rr(-.6, .6) * v, vy: rr(.2, 1) * v, g: -900, t: 0, life: rr(.4, .8), r: rr(2.5, 5), col: cols[i % cols.length] }); },
    party(u, y) { for (let i = 0; i < 3; i++) S.chips(u, y, 14, ['#ffd35c', '#d8402c', '#27609c', '#2f8f5a', '#f6f0e0'], 420 + i * 160); },
    drops(u, y, n) { S.chips(u, y, n, ['#dcebe6', '#6fa7ad', '#2f7f8c'], 420); },
    draw(w, dt, alpha, { best = 0, glow = false, keys = false, hover = null } = {}) {
      clock += dt; const G = w.g, gx = G.px + (G.x - G.px) * alpha, gy = G.py + (G.y - G.py) * alpha; shake = Math.max(0, shake - dt * 4);
      const to = Math.max(gy + clamp(G.vy * .1, -70, 130) - L.below, w.water - L.view * .3), rate = G.launch ? 8 : to > cam ? 5.5 : 7; cam += (to - cam) * (1 - Math.exp(-dt * rate)); cam = Math.min(cam, gy - L.view * .08); cam = Math.max(cam, gy - L.view * .72);
      const m = Math.max(0, cam / 100), i = Math.max(0, SKY.findIndex((q, n) => n === SKY.length - 1 || SKY[n + 1][0] > m)), q0 = SKY[i], q1 = SKY[i + 1] ?? q0, u = q1 === q0 ? 0 : clamp((m - q0[0]) / (q1[0] - q0[0]), 0, 1), top = mix(q0[1], q1[1], u), low = mix(q0[2], q1[2], u), night = clamp((m - 120) / 60, 0, 1) * clamp((340 - m) / 50, 0, 1);
      x.setTransform(k, 0, 0, k, 0, 0); const sky = x.createLinearGradient(0, 0, 0, vH); sky.addColorStop(0, top); sky.addColorStop(1, low); x.fillStyle = sky; x.fillRect(0, 0, vW, vH); if (shake && !calm.matches) x.translate(0, Math.sin(clock * 75) * 5 * shake);
      if (night) { x.fillStyle = `rgba(255,244,214,${.8 * night})`; for (let n = 0; n < 40; n++) x.fillRect((n * 137.5) % vW, ((n * 91.7 + cam * .05) % vH), 1.5 + n % 3, 1.5 + n % 3); }
      const ty = vH + cam * s * .3 + L.below * s * .1; if (ty - 300 * s < vH) x.drawImage(town(), -20, ty - 300 * s, vW + 40, 300 * s);
      for (let n = 0; n < 5; n++) { const span = L.view + 200, cy = ((n * 211 - cam * .5) % span + span) % span - 100, cx = ((n * 173 + clock * (5 + n)) % (vW + 260)) - 160; if (m > 4) { x.globalAlpha = .75 - .45 * night; x.drawImage(cloud(), cx, vH - cy * s, 150 * s, 60 * s); x.globalAlpha = 1; } }
      const f0 = Math.floor(cam / WALL); for (let f = Math.max(-1, f0); f <= Math.floor((cam + L.view) / WALL); f++) { if (f < 0) continue; const y1 = Y((f + 1) * WALL); x.drawImage(wall(f), L.x0, y1, L.w, WALL * s + 1); } if (night) { x.fillStyle = `rgba(30,34,70,${.42 * night})`; x.fillRect(L.x0, 0, L.w, vH); }
      if (Y(0) < vH + 40) { x.fillStyle = mix(T.earth, T.white, .28); x.fillRect(0, Y(0), vW, vH); x.fillStyle = INK2; x.fillRect(0, Y(0) - 1, vW, 3); }
      if (best > 5) { const y = Y(best * 100); if (y > -40 && y < vH + 40) { x.strokeStyle = INK2; x.lineWidth = 2; x.beginPath(); x.moveTo(L.x0, y); x.quadraticCurveTo(L.x0 + L.w / 2, y + 16 * s, L.x0 + L.w, y); x.stroke(); for (let n = 0; n < 12; n++) { const u = (n + .5) / 12, yy = y + 32 * s * u * (1 - u); x.fillStyle = [T.red, T.yellow, T.green, T.blue][n % 4]; x.beginPath(); x.moveTo(L.x0 + u * L.w - 9 * s, yy); x.lineTo(L.x0 + u * L.w + 9 * s, yy); x.lineTo(L.x0 + u * L.w, yy + 17 * s); x.fill(); } x.font = `700 ${17}px Andika`; x.textAlign = 'center'; x.lineWidth = 5; x.strokeStyle = '#f3ead4'; x.lineJoin = 'round'; x.strokeText('your highest', L.x0 + L.w / 2, y - 6); x.fillStyle = INK2; x.fillText('your highest', L.x0 + L.w / 2, y - 6); } }
      let after = null; const steps = (front) => { for (const r of w.rows) { if ((r.kind === 'say' && r.y > gy + 20) !== front || r.kind === 'floor' || r.y < cam - 60 || r.y > cam + L.view + 60) continue;
        for (const p of r.plats) { let y = r.y, rot = 0, al = 1, px = p.x; p.sq = Math.max(0, p.sq - dt * 5); const dip = Math.sin(p.sq * Math.PI) * 6; if (p.state === 'crack') { px += Math.sin(clock * 70) * 2.6; rot = .05 * p.t / w.crack; } if (p.state === 'gone') { p.f = (p.f ?? 0) + dt; if (p.f > .8) continue; y -= 900 * p.f * p.f; rot = .05 + p.f * 1.6; al = 1 - p.f / .8; } if (p.off) { p.f = (p.f ?? 0) + dt; if (p.f > .35) continue; al = 1 - p.f / .35; }
          const c = step(p), cw = c.width / k, ch = c.height / k; x.save(); x.translate(X(px), Y(y - dip)); if (rot) x.rotate(rot); if (al < 1) x.globalAlpha = al; if (p.off) x.scale(1, al);
          if (glow && p.ok && r.i === r.q.i && r.q === w.cur) { const b = .5 + .5 * Math.sin(clock * 6); x.strokeStyle = '#ffd35c'; x.lineWidth = 5 + 3 * b; x.beginPath(); x.roundRect(-cw / 2 - 1, -4 * s, cw + 2, ch + 2, 7); x.stroke(); }
          if (p.lit) x.scale(1.1, 1.1);
          x.drawImage(c, -cw / 2, -4 * s, cw, ch); if (r.kind === 'say' && p.ok && r.q.have[r.i]) { x.globalCompositeOperation = 'multiply'; x.fillStyle = '#ffd97a'; x.fillRect(-(p.w / 2 - 12) * s, 10 * s, (p.w - 24) * s, 29 * s); }
          if (p.lit) { x.lineCap = 'round'; for (const [col, wd] of [['#f3ead4', 7], [INK2, 3.4]]) { x.strokeStyle = col; x.lineWidth = wd; for (let n = 0; n < 3; n++) { if ((clock * 6) % 4 < n) continue; x.beginPath(); x.arc(cw / 2 - 12 * s, 0, (9 + n * 8) * s, -1.35, -.15); x.stroke(); } } } // it is speaking
          x.restore(); } } };
      steps(false);
      // the strip of cloth the goat trails: longer and brighter the more right steps running
      trail.push([gx - goat.face * 16, gy + 24]); while (trail.length > 3 + w.flow * 4 + (G.launch ? 14 : 0)) trail.shift(); if (trail.length > 4 && (w.flow > 0 || G.launch) && !calm.matches) for (let n = 1; n < trail.length; n++) { const u = n / trail.length; x.strokeStyle = [T.yellow, T.red, T.blue][Math.min(2, Math.floor(w.streak / 2))]; x.globalAlpha = u * .85; x.lineWidth = u * 11 * s; x.lineCap = 'round'; x.beginPath(); x.moveTo(X(trail[n - 1][0]), Y(trail[n - 1][1])); x.lineTo(X(trail[n][0]), Y(trail[n][1])); x.stroke(); x.globalAlpha = 1; }
      // which step the pointer would take, and which key goes to which step
      if ((keys || hover) && !w.ended && !G.spring && (G.on || w.wet)) { const r = w.ahead_(), open = r ? w.open(r).filter((p) => p !== G.on).sort((a, b) => a.x - b.x) : [];
        if (hover && r) { const p = w.over(r, hover); if (p) { x.strokeStyle = '#fffaf0'; x.lineWidth = 5; x.beginPath(); x.roundRect(X(p.x) - (p.w / 2 + 6) * s, Y(r.y) - 6 * s, (p.w + 12) * s, (r.kind === 'say' ? 58 : 38) * s, 8); x.stroke(); } }
        after = () => { if (keys) open.forEach((p, i) => { const one = open.length === 1, turn = one ? (p.x < gx - 20 ? -1 : p.x > gx + 20 ? 1 : 0) : i === 0 ? -1 : i === open.length - 1 ? 1 : 0, bx = X(p.x), by = Y(r.y) - 19 * s; x.fillStyle = '#fffaf0'; x.strokeStyle = INK2; x.lineWidth = 2.6; x.beginPath(); x.roundRect(bx - 15, by - 15, 30, 30, 6); x.fill(); x.stroke(); x.save(); x.translate(bx, by); x.rotate(turn * Math.PI / 2); x.lineWidth = 3.4; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(0, 8); x.lineTo(0, -7); x.moveTo(-6, -1); x.lineTo(0, -7); x.lineTo(6, -1); x.stroke(); x.restore(); }); }; }
      drawGoat(w, dt, gx, gy); steps(true); after?.(); water(w, dt); // letters above the goat hang in front of it, so its horns never hide them
      if ((w.wet || w.breath < 3) && !w.ended) for (let n = 0; n < 3; n++) { const left = clamp(w.breath - n, 0, 1), bx = (w.wet ? X(gx) : L.x0 + L.w - 74) + (n - 1) * 26, by = w.wet ? Y(gy) + 28 * s : vH - 30; x.beginPath(); x.arc(bx, by, 11, 0, 7); x.fillStyle = 'rgba(243,234,212,.6)'; x.fill(); x.lineWidth = 2.4; x.strokeStyle = INK2; x.stroke(); if (left > 0) { x.beginPath(); x.arc(bx, by, 9 * left, 0, 7); x.fillStyle = '#7fd4e0'; x.fill(); } } // the breaths left: in the water under the goat, else at the foot of the screen, never over a letter
      for (let n = fx.length - 1; n >= 0; n--) { const f = fx[n]; f.t += dt; if (f.t > f.life) { fx.splice(n, 1); continue; } f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; const u = f.t / f.life; x.globalAlpha = 1 - u; x.fillStyle = f.col; const r = f.r * s * (f.puff ? 1 + u : 1); x.beginPath(); x.arc(X(f.x), Y(f.y), r, 0, 7); x.fill(); } x.globalAlpha = 1;
    },
  };
  return S;
}
