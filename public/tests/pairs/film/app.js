// The short films of the pair "wash" and "wear": one boy, one action, one thing.   ?v=wash|wear&n=clothes|trousers|shoes
// The same boy, the same place and the same three things in all six, so that only the action or the thing is different. Silent: the slide says the words.
// tools/film/pairs.mjs turns each into pairs/video/<v>-<n>.mp4. Drawn from the time alone, so any moment can be looked at: __look(seconds).
import { T, as, at, cel, celCanvas, dab, dk, inside, line, lt, mix, on, paint, paintFrame, reseed, use, wear } from '../../artkit/core.js';
import { FACES, cast, personFrame, pose } from '../../artkit/people.js';
import { propFrame } from '../../artkit/props.js';
const Q = new URLSearchParams(location.search), V = Q.get('v') ?? 'wash', N = Q.get('n') ?? 'clothes';
const W = 720, H = 720, G = 662, S = 1.32, cv = document.getElementById('c'), x = cv.getContext('2d'), INK = '#1b1210';
const SHIRT = mix(T.green, T.white, .22), BLUE = mix(T.blue, T.black, .08), RED = T.red, PLAIN = mix(mix(T.yellow, T.earth, .5), T.white, .25);
const base = { preset: 'lowcut', facing: 'left' }, under = { cut: 'tee', col: T.white, print: null, front: null, low: PLAIN, legs: 'shorts', shoe: null, sock: null, trim: null };
const boys = { plain: cast({ ...base, wear: under }), clothes: cast({ ...base, wear: { ...under, col: SHIRT, front: 'sun' } }), trousers: cast({ ...base, wear: { ...under, low: BLUE, legs: 'trousers' } }) };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), part = (t, a, b) => clamp((t - a) / (b - a)), io = (v) => v * v * (3 - 2 * v), mx = (a, b, u) => a + (b - a) * u;

// ---- the three things, in the boy's own measure, hung from the middle of their top edge
const sun = () => { paint('-15,42! 13,41! 14,66! -14,67!', T.white, { coat: .3 }); dab(-1, 54, 8, 7, T.yellow); for (let i = 0; i < 8; i++) line([[-1 + Math.cos(i * .785) * 9, 54 + Math.sin(i * .785) * 8], [-1 + Math.cos(i * .785) * 12, 54 + Math.sin(i * .785) * 11]], T.red, 2, { even: 1 }); };
as('pair:', () => {
  const D = (n, b, f) => cel(n, b, f, { rough: .5 }), mud = (L) => { const M = dk(T.earth, .35); for (const [a, b, r] of L) { dab(a, b, r, r * .75, M, 12); dab(a - 2, b - 1, r * .55, r * .4, lt(M, .14), 12); } };
  for (const dirty of [0, 1]) { const k = dirty ? '1' : '';
    D('clothes' + k, [-70, -8, 70, 116], () => { for (const s of [-1, 1]) wear([[s * 30, 6, 1], [s * 62, 34, 1], [s * 48, 54, 1], [s * 34, 40, 1]], SHIRT, { line: 3 }); wear('-17,4! 0,14 18,3! 33,7 39,22 37,52 39,104! 0,108 -39,104! -37,52 -40,24 -33,8', SHIRT, { sh: '14,0! 18,36 12,70 18,110! 60,110! 60,0!', line: 3 }); line('-17,5 0,15 18,4', dk(SHIRT, .35), 4, { even: 1 }); sun(); if (dirty) mud([[-22, 80, 13], [18, 88, 10], [24, 30, 8], [-26, 32, 6], [2, 94, 6]]); });
    D('trousers' + k, [-52, -6, 52, 176], () => { wear('-36,0! 36,0! 44,90 46,168! 12,170! 2,56! -10,170! -46,168! -44,90', BLUE, { sh: '10,0! 14,60 26,170! 60,170! 60,0!', line: 3, folds: ['-24,60 -28,140', '24,60 30,140'] }); line('-37,12 0,14 37,12', dk(BLUE, .5), 3, { even: 1 }); if (dirty) mud([[-28, 130, 12], [26, 110, 13], [-22, 60, 8], [32, 150, 8], [-32, 154, 7]]); });
    D('shoe' + k, [-46, -30, 30, 26], () => { const P = '18,-22! 21,6 18,17! -34,18! -40,6 -20,-4 -8,-20!'; paint(P, RED, { coat: .3 }); inside(P, () => { paint('-50,10! 30,10! 30,24! -50,24!', T.white, { coat: .2 }); }); line(P, INK, 3, { closed: 1 }); line('-39,10 20,9', INK, 2); line('-22,-3 -14,4', T.white, 3, { even: 1 }); line('-14,-10 -6,-3', T.white, 3, { even: 1 }); if (dirty) mud([[-24, 4, 9], [6, -4, 9], [12, 10, 6]]); });
  }
  D('bundle', [-44, -34, 44, 34], () => { wear('-38,4 -26,-22 -4,-28 20,-24 38,-4 30,20 4,28 -26,24', '#ffffff', { sh: '6,-30! 10,34! 60,34! 60,-30!', dark: '#bdbdbd', line: 3, folds: ['-24,-10 -8,4 -14,20', '6,-20 12,0 4,22', '26,-8 16,6'] }); });
});
const has = new Map(), put = (n) => { let q = has.get(n); if (!q) has.set(n, q = celCanvas(n, 4)); x.drawImage(q.c, q.x, q.y, q.w, q.h); };
const local = (X, Y, s, r, fn, sy = s) => { x.save(); x.translate(X, Y); if (r) x.rotate(r); x.scale(s, sy); fn(); x.restore(); };
const item = (n, dirty = 0) => put(`pair:${n === 'shoes' ? 'shoe' : n}${dirty ? '1' : ''}`), COLOUR = { clothes: SHIRT, trousers: BLUE, shoes: RED };
const props = new Map(), prop = (n, X, Y, s, wide = 1) => { if (!props.has(n)) props.set(n, propFrame(n)); local(X, Y, s * wide, 0, () => paintFrame(x, props.get(n), 3), s); };
const dye = (n, col) => { const k = n + col; if (!has.has(k)) { const q = celCanvas('pair:' + n, 4), c = document.createElement('canvas'); c.width = q.c.width; c.height = q.c.height; const y = c.getContext('2d'); y.drawImage(q.c, 0, 0); y.globalCompositeOperation = 'multiply'; y.fillStyle = col; y.fillRect(0, 0, c.width, c.height); y.globalCompositeOperation = 'destination-in'; y.drawImage(q.c, 0, 0); has.set(k, { ...q, c }); } const q = has.get(k); x.drawImage(q.c, q.x, q.y, q.w, q.h); };

// ---- the boy. X: where he stands; a point of his body on the film: P(p, x, y)
const X0 = V === 'wash' ? 440 : 360, blink = (t) => (t % 2.7 > 2.58 ? 1 : 0), boy = (who, p, t) => local(X0, G, S, 0, () => paintFrame(x, personFrame(boys[who], { ...p, shoes: 0 }, { a: 0, blink: blink(t), breath: Math.sin(t * 2) * 1.2, say: '' }), 2.5));
const sm = boys.plain.small, K = S * sm, P = (p, a, b) => [X0 + K * a, G + K * (b - p.base - p.up)];
const face = (n) => FACES[n], sit = pose(boys.plain, 'sit'), stand = pose(boys.plain, 'stand');
const gleam = (t, spots) => spots.forEach(([a, b], i) => { const q = (t * 1.1 + i * .37) % 1, r = Math.sin(q * Math.PI) * 17; x.save(); x.strokeStyle = '#fff'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); for (const [u, v] of [[1, 0], [0, 1]]) { x.moveTo(a - u * r, b - v * r); x.lineTo(a + u * r, b + v * r); } x.stroke(); x.restore(); });
const drip = (t, X, Y, w) => { for (let i = 0; i < 6; i++) { const q = (t * 1.5 + i * .29) % 1; x.save(); x.globalAlpha = 1 - q * .6; x.fillStyle = mix(T.blue, T.white, .5); x.beginPath(); x.ellipse(X - w + (i * 2 * w) / 5, Y + q * q * 110, 4, 7, 0, 0, 7); x.fill(); x.restore(); } };
const bubbles = (t, X, Y, a) => { if (a <= 0) return; for (let i = 0; i < 9; i++) { const q = (t * .42 + i * .137) % 1, r = 8 + (i % 4) * 5; x.save(); x.globalAlpha = a * Math.min(1, q * 8, (1 - q) * 4); x.strokeStyle = '#5f93b8'; x.fillStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 3; x.beginPath(); x.arc(X + Math.sin(i * 2.4 + q * 3) * (70 + i * 10), Y - q * 250, r, 0, 7); x.fill(); x.stroke(); x.restore(); } };
const suds = (X, Y, t, a) => { for (let i = 0; i < 13; i++) { const r = (15 + (i * 7) % 13) * a; if (r < 1) continue; x.save(); x.fillStyle = '#fff'; x.strokeStyle = '#7fa6c0'; x.lineWidth = 2.5; x.beginPath(); x.arc(X + Math.cos(i * 2.4) * (24 + i * 7.5) + Math.sin(t * 9 + i) * 3, Y + Math.sin(i * 2.4) * 13 + Math.cos(t * 8 + i * 2) * 2, r, 0, 7); x.fill(); x.stroke(); x.restore(); } };

/** no hand further away than the arm is long. side: -1 the far arm, 1 the near one */
const reach = ([a, b], side, lean, most = 94) => { const [sx, sy] = boys.plain.b.sh, hy = boys.plain.b.hip[1], r = lean * .0174533, X = side * sx * Math.cos(r) - (sy - hy) * Math.sin(r), Y = hy + side * sx * Math.sin(r) + (sy - hy) * Math.cos(r), d = Math.hypot(a - X, b - Y), k = Math.min(1, most / d); return [X + (a - X) * k, Y + (b - Y) * k]; };

// ---- washing: he holds up the dirty thing, puts it in the basin, rubs it, and holds it up clean
const BX = 260, BY = 500, WATER = BY - 34, size = N === 'shoes' ? 2.2 : N === 'trousers' ? .98 : 1.24, tall = N === 'trousers' ? 168 : 104;
function wash(t) {
  const down = io(part(t, 1.2, 1.8)), up = io(part(t, 4.6, 5.3)), rub = part(t, 1.8, 2.1) * (1 - part(t, 4.3, 4.6)), high = 1 - down + up, clean = t > 3.2;
  const a = Math.sin(t * 13) * 15 * rub, hx = BX + mx(34, 44, high), top = N === 'shoes' ? mx(WATER - 6, 350, high) : mx(WATER - 16, N === 'trousers' ? 292 : 326, high), half = N === 'shoes' ? 58 : (N === 'trousers' ? 38 : 44) * size;
  const L = (X, Y) => [(X - X0) / K, (Y - G) / K + sit.base], hw = mx(26, half, high), lean = mx(-27, -12, high) + a * .06, f = reach(L(hx - hw - a, top + (N === 'shoes' ? 30 : 4) + a * .3), -1, lean), n = reach(L(hx + hw + a, top + (N === 'shoes' ? 30 : 4) - a * .3), 1, lean), look = t > 5.1 ? face('joy') : t < 1.2 ? face('unsure') : face('smile');
  const p = { ...sit, ...look, lean, hr: mx(-4, 4, high), fx: f[0], fy: f[1], nx: n[0], ny: n[1], hF: 'fist', hN: 'fist', bend: 1, bendN: -1, gx: -1, gy: mx(1, .3, high), rx: sit.rx + 14, lx: sit.lx + 34 };
  prop('stool', X0 + 8, G - 6, S * 1.02);
  boy('plain', p, t);
  prop('stool', BX, G + 2, S * 1.02, 1.5); prop('basin', BX, BY, 1.85);
  const thing = () => { if (high > .35) { if (N === 'shoes') local(hx, top, size, Math.sin(t * 3) * .06, () => item(N, !clean)); else local(hx, top, size, Math.sin(t * 2.2) * .02, () => item(N, !clean)); } else local(hx + a * .6, WATER - 8, N === 'shoes' ? 2 : 1.7, a * .012, () => (N === 'shoes' ? item(N, !clean) : dye('bundle', COLOUR[N])), N === 'shoes' ? 2 : 1.5); };
  x.save(); x.beginPath(); x.rect(0, 0, W, WATER + (high > .95 ? 400 : 14)); x.clip(); thing(); x.restore();
  suds(BX, WATER + 6, t, clamp(down * 1.2 - up * .5) * (.65 + .35 * rub)); hands(p, t); bubbles(t, BX, WATER - 20, rub);
  if (t > 4.9) { const b = N === 'shoes' ? top + 34 : top + tall * size; drip(t, hx, b, half * .8); if (t > 5.2) gleam(t, N === 'shoes' ? [[hx - 62, top - 44], [hx + 62, top - 30]] : [[hx - half - 26, top + 40], [hx + half * .5, top + tall * size * .45], [hx - half * .6, top + tall * size * .8]]); }
}
// the hands again, over what they hold
const hands = (p, t) => { const f = P(p, p.fx, p.fy), n = P(p, p.nx, p.ny), k = boys.plain.key; for (const [a, b] of [f, n]) { x.save(); x.beginPath(); x.arc(a, b, 30, 0, 7); x.restore(); } for (const [q, m] of [[f, 1], [n, -1]]) local(q[0], q[1], K * boys.plain.b.hand * m, 0, () => put(k + 'h_fist'), K * boys.plain.b.hand); };

// ---- wearing: he holds it, puts it on, and is pleased
function put_on(t) {
  if (N === 'shoes') return shoes(t); const joy = t > 4.1, dressed = t > 3.5, q = io(part(t, 1.3, 1.9)), go = io(part(t, 2, 3.4)), done = io(part(t, 3.5, 4));
  let p = { ...stand, ...(joy ? face('joy') : face('smile')) }; const hop = joy && t < 4.9 ? Math.abs(Math.sin((t - 4.1) * 7.9)) * 26 : 0; p.up = hop;
  if (N === 'clothes') {
    // up over the head, and down
    const y0 = 62, y1 = -128, y2 = 0, y = t < 2 ? mx(y0, y1, q) : mx(y1, y2, go), hold = dressed ? 1 - done : 1, out = 30 * Math.sin(go * Math.PI), low = 84 * go; Object.assign(p, { fx: mx(stand.fx, -44 - out, hold), nx: mx(stand.nx, 44 + out, hold), fy: mx(stand.fy, y + 12 + low, hold), ny: mx(stand.ny, y + 12 + low, hold), hF: hold > .4 ? 'fist' : 'flat', hN: hold > .4 ? 'fist' : 'flat', bend: y < -20 ? -1 : 1, bendN: y < -20 ? 1 : -1, gy: q < .5 ? .8 : 0 }); if (go > .05 && go < .55) Object.assign(p, face('sleeping'));
    if (joy) cheer(p, t); boy(dressed ? 'clothes' : 'plain', p, t); if (!dressed) { const [a, b] = P(p, 0, y); local(a, b, K, Math.sin(t * 2) * .015, () => item(N)); hands(p, t); }
  } else {
    // down to the feet, and up the legs
    const hip = 98, knee = 178; let y = t < 2 ? mx(72, knee, q) : mx(knee, hip, go); const hold = dressed ? 1 - done : 1, bow = clamp((y - 104) / 74) * (t > 1.3 ? 1 : 0), down = 62 * bow; Object.assign(p, { base: stand.base - down, ly: stand.ly - down, ry: stand.ry - down, lean: -bow * 38, hr: 4 - bow * 14, fx: mx(stand.fx, -38 - bow * 8, hold), nx: mx(stand.nx, 38, hold), fy: mx(stand.fy, y + 8, hold), ny: mx(stand.ny, y + 8, hold), hF: hold > .4 ? 'fist' : 'flat', hN: hold > .4 ? 'fist' : 'flat', gy: q > .1 && !dressed ? 1 : .2 });
    if (!dressed) { [p.fx, p.fy] = reach([p.fx, p.fy], -1, p.lean); [p.nx, p.ny] = reach([p.nx, p.ny], 1, p.lean); y = Math.min(y, (p.fy + p.ny) / 2 - 6); } if (joy) cheer(p, t); boy(dressed ? 'trousers' : 'plain', p, t);
    if (!dressed) { const [a, b] = P(p, 0, y); if (t < 2) { const f = P(p, 0, p.base - 4)[1], long = (f - b) / (170 * K); local(a, b, K, 0, () => item(N), K * Math.min(1, long)); } else { x.save(); x.beginPath(); x.rect(0, b, W, H); x.clip(); boy('trousers', { ...p, fx: stand.fx, fy: 60, nx: stand.nx, ny: 60, lean: 0 }, t); x.restore(); } hands(p, t); }
  }
  if (joy) gleam(t, N === 'clothes' ? [[X0 - 120, G - 290], [X0 + 124, G - 230]] : [[X0 - 110, G - 150], [X0 + 112, G - 100]]);
}
const glad = pose(boys.plain, 'cheer'), cheer = (p, t) => { const u = io(part(t, 4.1, 4.35)); Object.assign(p, { ...FACES.joy, hF: 'fist', hN: 'fist', bend: -1, bendN: 1 }); for (const k of ['fx', 'fy', 'nx', 'ny']) p[k] = mx(stand[k], glad[k], u); };
function shoes(t) {
  // sitting with a shoe in each hand: one foot, and then the other
  const joy = t > 4.2, turn = (a) => ({ foot: io(part(t, a, a + .5)) * (1 - io(part(t, a + 1, a + 1.4))), hand: io(part(t, a + .1, a + .75)), on: t > a + .85, back: io(part(t, a + .95, a + 1.4)) }), one = turn(1.1), two = turn(2.6), up = Math.max(one.foot, two.foot);
  const p = { ...sit, ...(joy ? face('joy') : face('smile')), gy: joy ? 0 : .8, lean: -4 - 24 * up, lx: sit.lx - 10 + 12 * one.foot, ly: sit.ly - 96 * one.foot, rx: sit.rx - 6 + 6 * two.foot, ry: sit.ry - 100 * two.foot, hF: 'fist', hN: 'fist', bend: 1, bendN: -1 };
  if (joy) { const k = Math.sin((t - 4.2) * 7); Object.assign(p, { lx: p.lx - 16 + k * 6, ly: p.ly - 24 + k * 15, rx: p.rx - 6, ry: p.ry - 14 - k * 15 }); }
  const hold = { f: [-74, 74 + Math.sin(t * 3) * 3], n: [6, 88 - Math.sin(t * 3) * 3] }, go = (h, ankle, m, rest) => { const a = [mx(h[0], ankle[0] + 6, m.hand), mx(h[1], ankle[1] - 14, m.hand)]; return [mx(a[0], rest[0], m.back), mx(a[1], rest[1], m.back)]; };
  [p.fx, p.fy] = reach(go(hold.f, [p.lx, p.ly], one, [-52, 116]), -1, p.lean); [p.nx, p.ny] = reach(go(hold.n, [p.rx, p.ry], two, [22, 122]), 1, p.lean);
  prop('stool', X0 + 8, G - 6, S * 1.02); boy('plain', p, t); const z = K * .8, F = P(p, p.lx, p.ly), R = P(p, p.rx, p.ry), f = P(p, p.fx, p.fy), n = P(p, p.nx, p.ny), shoe = ([a, b], [c, d], m) => { const u = m.on ? 1 : io(part(m.hand, .6, 1)); local(mx(a - 12, c, u), mx(b + 20, d + 6, u), z, 0, () => item(N)); };
  shoe(f, F, one); shoe(n, R, two); if (!joy) hands(p, t); if (joy) gleam(t, [[F[0] - 64, F[1] - 26], [R[0] + 50, R[1] - 24], [F[0] - 20, F[1] - 60]]);
}

const end = V === 'wash' ? 6.6 : 5.6, draw = V === 'wash' ? wash : put_on;
let bg = null; const backdrop = (k) => { bg = document.createElement('canvas'); bg.width = Math.round(W * k); bg.height = Math.round(H * k); const c = bg.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); use(c); reseed(12); const box = (a, b, c2, d) => [[a, b, 1], [c2, b, 1], [c2, d, 1], [a, d, 1]]; c.fillStyle = '#ead7ab'; c.fillRect(0, 0, W, H); c.fillStyle = '#c99a78'; c.fillRect(0, 530, W, H); c.fillStyle = '#dcc592'; c.fillRect(0, 506, W, 24); line([[-10, 530], [W / 2, 529], [W + 10, 530]], '#5c4636', 3, { even: 1 }); };
let shown = 0, began = null;
function frame(now) { const k = Math.min(2, devicePixelRatio || 1), w = Math.round(innerWidth * k), h = Math.round(innerHeight * k), s = Math.min(w / W, h / H); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } if (!bg || bg.width !== Math.round(W * s)) backdrop(s); if (began !== null) shown = Math.min(end, (now - began) / 1000);
  x.setTransform(s, 0, 0, s, (w - W * s) / 2, (h - H * s) / 2); x.drawImage(bg, 0, 0, W, H); draw(shown); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
window.__film = { start() { began = performance.now(); }, duration: end }; window.__look = (t) => { began = null; shown = t; };
/** The small pictures on the slide's buttons: the three things, a basin of suds, and a shirt going over a head. */
window.__tile = (n) => { const c = document.createElement('canvas'), D = 360; c.width = c.height = D; const y = c.getContext('2d'); began = null;
  if (n === 'wash' || n === 'wear') { const [a, b, w] = n === 'wash' ? [80, 330, 360] : [190, 50, 340], keep = draw; x.setTransform(1, 0, 0, 1, 0, 0); cv.width = W; cv.height = H; x.fillStyle = '#ead7ab'; x.fillRect(0, 0, W, H); if (n === 'wash') { prop('basin', 260, 540, 1.85); suds(260, 512, 0, 1); bubbles(1.7, 260, 490, 1); } else keep(2.5); y.drawImage(cv, a, b, w, w, 0, 0, D, D); }
  else { y.fillStyle = '#ead7ab'; y.fillRect(0, 0, D, D); const q = celCanvas(`pair:${n === 'shoes' ? 'shoe' : n}`, 6), one = (X, Y, k) => y.drawImage(q.c, X + q.x * k, Y + q.y * k, q.w * k, q.h * k); if (n === 'shoes') { one(236, 150, 3); one(150, 250, 3); } else one(180, n === 'clothes' ? 36 : 28, n === 'clothes' ? 2.6 : 1.8); }
  return c.toDataURL('image/jpeg', .9); };
