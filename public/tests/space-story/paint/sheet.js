// One sheet of painted pieces (2048 x 1024) for the compound and the house. Method and brush from room3d/paint/sheet.js; the bed's hem, the shoes, the box and the
// bark are the story's own drawings (story/paint/dogplaces.js, things.js). White cells are tinted by the geometry: they are the brush itself.
'use strict';
const AW = 2048, AH = 1024, CELLS = {}, LIST = [];
const cell = (n, w, h, fn, o = {}) => LIST.push({ n, w, h, fn, ...o });
const W_ = '#ffffff', wg = t => mix('#ffffff', '#000000', t), INKC = '#1b1210';
const edge = (x, y, w, h, k = 3) => line(rect(x, y, w, h), T.black, k, { closed: 1, even: 1 });
const NIGHT = mix(mix(T.blue, T.black, .5), T.white, .06), GATE = mix(T.green, T.blue, .2);
const post = (x, y, w, h, c, lw = 2.6) => { R(x, y, w, h, c, { dir: 88, coat: .5 }); line(rect(x, y, w, h), INKC, lw, { closed: 1, even: 1 }); };
// ---- brush
function strokeCell(w, h, dry) { const n = Math.round(h / 6); g.lineCap = 'butt'; for (let i = 0; i < n; i++) { const y = 2 + (i + .5) * (h - 4) / n, a = 2 + rnd() * w * .3, e = w - 2 - rnd() * rnd() * w * dry; g.strokeStyle = wg(rnd() * .1); g.lineWidth = (h - 4) / n * rr(.7, 1.15); g.beginPath(); g.moveTo(a, y); g.lineTo(e, y + rr(-.6, .6)); g.stroke(); } }
const lineCell = (w, h, k) => { const A = [], B = [], ph = rnd() * 9; for (let i = 0; i <= 40; i++) { const u = i / 40, x = 1 + u * (w - 2), p = h * k * (.41 + .06 * Math.sin(ph + u * 7) + rr(-.03, .03)) * Math.min(1, .5 + u * 9) * Math.min(1, .35 + (1 - u) * 9), y = h / 2 + Math.sin(ph * 2 + u * 11) * h * .07; A.push([x, y - p]); B.push([x, y + p]); } trace(A.concat(B.reverse()), true); g.fillStyle = W_; g.fill(); };
const coat = (w, h, dir, k, bw) => { g.fillStyle = wg(k); g.fillRect(-2, -2, w + 4, h + 4); at(w / 2, h / 2, 1, dir, () => { const L = Math.hypot(w, h); for (let i = 0; i < 64; i++) tuft(rr(-L / 2, L / 3), rr(-L / 2, L / 2), rr(L * .15, L * .7), bw * rr(.6, 1.5), wg(Math.max(0, k + rr(-k, k * 1.5)))); }); };
cell('dry', 250, 48, () => strokeCell(250, 48, .95)); cell('line', 250, 14, () => lineCell(250, 14, 1)); cell('line2', 250, 14, () => lineCell(250, 14, .9));
cell('solid', 10, 10, () => { g.fillStyle = W_; g.fillRect(-2, -2, 16, 16); });
cell('blot', 100, 60, () => { paint('8,34 20,14 50,6 82,12 95,30 80,50 46,56 18,50', W_, { coat: 0 }); });
cell('plaster', 150, 150, () => coat(150, 150, 86, .05, 11), { full: 1 });
cell('plank', 128, 128, () => { coat(128, 128, 90, .09, 6); for (let i = 1; i < 4; i++) line([[i * 32, 0], [i * 32 + rr(-1, 1), 64], [i * 32, 128]], wg(.55), 2, { even: 1 }); }, { full: 1 });
cell('ring', 150, 150, () => { for (let i = 0; i < 7; i++) { const a = i * .8976, P = []; for (let k = 0; k <= 8; k++) { const b = a + k * .083; P.push([75 + Math.cos(b) * 60, 75 + Math.sin(b) * 60]); } line(P, W_, 25, { even: 1 }); } });
// ---- the compound
cell('paving', 160, 160, () => { const c = mix(T.earth, T.white, .5); R(-2, -2, 164, 164, dk(c, .3), { coat: .2 }); for (let j = 0; j < 4; j++) for (let i = -1; i < 3; i++) R(i * 80 + (j % 2) * 40 + 2, j * 40 + 2, 75, 35, [c, lt(c, .12), dk(c, .06)][(i + j * 2 + 3) % 3], { dir: 3, coat: .4 }); }, { full: 1 });
cell('floor', 150, 150, () => { const f = mix(T.earth, T.white, .3); R(-2, -2, 154, 154, f, { dir: 3 }); for (const [x, y] of [[0, 0], [75, 75]]) R(x, y, 75, 75, dk(f, .14), { coat: .4 }); }, { full: 1 });
cell('gate', 210, 170, () => { for (const x of [4, 107]) { post(x, 6, 99, 158, GATE, 3.4); for (const y of [16, 92]) line(rect(x + 12, y, 75, y < 50 ? 64 : 60), lt(GATE, .4), 3, { closed: 1, even: 1 }); for (let i = 1; i < 5; i++) line([[x + 12 + i * 15, 18], [x + 12 + i * 15, 78]], lt(GATE, .4), 2.6, { even: 1 }); } dab(98, 88, 6, 6, T.yellow); dab(113, 88, 6, 6, T.yellow); }, { full: 1 });
cell('door', 110, 250, () => { R(0, 0, 110, 250, T.red, { dir: 88, coat: 1 }); for (const y of [16, 94, 172]) { R(16, y, 78, 62, lt(T.red, .15), { dir: 88 }); line(rect(16, y, 78, 62), dk(T.red, .5), 3, { closed: 1, even: 1 }); } dab(97, 134, 6, 6, T.yellow); line('97,134 82,136', T.yellow, 6); edge(1.5, 1.5, 107, 247, 3.5); }, { full: 1 });
cell('hall', 110, 250, () => { const c = mix(T.yellow, T.white, .5); R(-2, -2, 114, 192, c, { dir: 88 }); R(-2, 186, 114, 66, mix(T.earth, T.white, .3), { dir: 2 }); line('0,186 110,186', INKC, 2.4, { even: 1 }); line([[55, 0], [55, 26]], INKC, 2, { even: 1 }); paint('38,42! 46,24! 64,24! 72,42!', T.yellow, { coat: 0 }); line('38,42! 46,24! 64,24! 72,42!', INKC, 2.4, { closed: 1, even: 1 }); post(28, 74, 54, 44, T.white, 2.4); paint('32,112! 46,90 58,104 66,94 78,112!', lt(T.green, .2), { coat: 0 }); R(24, 204, 62, 28, T.blue, { dir: 3 }); line(rect(24, 204, 62, 28), INKC, 2, { closed: 1, even: 1 }); edge(0, 0, 110, 250, 3); }, { full: 1 });
cell('window', 130, 130, () => { R(0, 0, 130, 130, T.white, { coat: .3 }); R(10, 10, 110, 110, mix(T.yellow, T.white, .35), { dir: 88 }); for (const s of [0, 1]) paint(s ? '120,10! 92,10! 102,60 98,120! 120,120!' : '10,10! 38,10! 28,60 32,120! 10,120!', T.blue, { coat: .6 }); line([[65, 10], [65, 120]], T.white, 6, { even: 1 }); line([[10, 62], [120, 62]], T.white, 6, { even: 1 }); edge(10, 10, 110, 110, 2.4); edge(1.5, 1.5, 127, 127, 3); }, { full: 1 });
cell('panel', 170, 110, () => { R(0, 0, 170, 110, mix(T.blue, T.black, .45), { dir: 4 }); for (let i = 1; i < 6; i++) line([[i * 28, 4], [i * 28, 106]], mix(T.blue, T.white, .4), 1.8, { even: 1 }); for (let i = 1; i < 4; i++) line([[4, i * 27], [166, i * 27]], mix(T.blue, T.white, .4), 1.8, { even: 1 }); stroke('24,84 70,20', mix(T.blue, T.white, .3), 9, { dry: .5 }); edge(2, 2, 166, 106, 4); }, { full: 1 });
cell('plant', 110, 190, () => { for (const [a, l] of [[-62, 86], [-38, 104], [-14, 118], [12, 114], [36, 100], [60, 82]]) at(55, 134, 1, a, () => { const D = [[0, 0], [-13, -l * .45], [-3, -l, 1], [12, -l * .5]]; paint(D, a % 4 ? T.green : lt(T.green, .22), { dir: 88 }); line([[0, 0], [-1, -l * .9]], lt(T.green, .45), 2); line(D, T.black, 2.4, { closed: 1 }); }); wear('22,130! 88,130! 80,186! 30,186!', T.white, { sh: '64,120! 60,190! 100,190! 100,120!', dark: T.grey }); stroke('28,150 54,154 82,150', T.blue, 9, { dry: .1 }); });
cell('star', 20, 20, () => dab(10, 10, 6, 6, W_));
cell('moon', 60, 60, () => dab(30, 30, 26, 26, lt(T.yellow, .6)));
// ---- the bedroom
cell('nightwin', 120, 100, () => { R(0, 0, 120, 100, T.white, { coat: .3 }); R(9, 9, 102, 82, NIGHT, { coat: .3 }); dab(36, 32, 10, 10, lt(T.yellow, .55)); for (const [a, b] of [[70, 24], [92, 48], [54, 66]]) dab(a, b, 2, 2, T.white); line([[60, 9], [60, 91]], T.white, 5, { even: 1 }); edge(9, 9, 102, 82, 2); edge(1.5, 1.5, 117, 97, 3); }, { full: 1 });
cell('art', 100, 80, () => { R(0, 0, 100, 80, T.white, { coat: .3 }); paint('8,72! 28,26 50,56 66,38 92,72!', lt(T.green, .2), { coat: .3 }); dab(76, 22, 9, 9, T.yellow); edge(1.5, 1.5, 97, 77, 3.4); }, { full: 1 });
const dots = (c, d) => (q) => { let r = 0; for (let y = q[1] + 12; y < q[3] + 8; y += 24, r++) for (let x = q[0] + 8 + (r % 2) * 14; x < q[2] + 8; x += 28) { dab(x, y, 8, 7, d); dab(x, y, 4, 3.6, c); } };
const hem = (w, h, c, d) => () => { const D = [[3, 2, 1], [w - 3, 2, 1], [w - 1, h - 4, 1], [w * .8, h - 8], [w * .6, h - 3], [w * .4, h - 8], [w * .2, h - 3], [1, h - 5, 1]]; wear(D, c, { line: 3, folds: [.2, .42, .63, .84].map((u) => [[w * u, 6], [w * u + 3, h - 12]]), fw: 2.4, print: dots(c, d) }); };
cell('valance', 240, 70, hem(240, 70, T.blue, T.yellow)); cell('tcloth', 100, 110, hem(100, 110, T.red, T.white));
cell('quilt', 160, 120, () => { R(-2, -2, 164, 124, T.blue, { dir: 4 }); dots(T.blue, T.yellow)([0, 0, 160, 120]); }, { full: 1 });
cell('lamp', 80, 100, () => { R(36, 52, 9, 40, T.earth, { coat: 0 }); dab(40, 93, 20, 5, INKC); paint('10,56! 24,8! 56,8! 70,56!', lt(T.yellow, .25), { coat: .2 }); line('10,56! 24,8! 56,8! 70,56!', INKC, 2.8, { closed: 1, even: 1 }); });
// ---- what is carried
const slip = (x, y) => at(x, y, 1, -4, () => { const D = '-34,-4 -30,-13 -12,-14 10,-9 28,-10 34,0 28,9 6,8 -14,13 -30,9'; paint(D, lt(SHOE, .18), { coat: .4 }); line(D, INKP, 2.8, { closed: 1 }); line('-24,-13 -10,-1 -24,10', SHOE, 7, { even: 1 }); line('-26,-14 -12,-1 -26,11', INKP, 1.6); });
cell('oldshoes', 110, 56, () => { slip(68, 20); slip(42, 34); });
const shoe = (c, x, y) => at(x, y, 1, -4, () => { const D = '-34,-2 -31,-12 -14,-16 -2,-20 8,-26! 32,-24! 35,0 30,9 6,8 -14,12 -31,9'; paint(D, c, { coat: .4 }); line('-32,8 -12,11 8,7 32,7', T.white, 7, { even: 1 }); line(D, INKP, 2.8, { closed: 1 }); for (const q of [-12, -4, 4]) line([[q, -16], [q + 5, -7]], T.white, 2.8, { even: 1 }); });
cell('newshoes', 110, 66, () => { shoe(lt(T.green, .22), 68, 32); shoe(lt(T.green, .3), 42, 46); });
cell('box', 110, 74, () => { const c = mix(T.yellow, T.white, .25); post(9, 24, 92, 46, c); R(9, 54, 92, 16, dk(c, .2), { coat: 0 }); post(3, 10, 104, 18, T.red); });
cell('boxopen', 110, 74, () => { const c = mix(T.yellow, T.white, .25); post(9, 24, 92, 46, c); R(13, 26, 84, 9, dk(c, .5), { coat: 0 }); });
cell('bark', 70, 60, () => { for (const [k, w] of [[T.white, 10], [INKP, 4.8]]) for (const d of ['50,16 32,10 20,8', '46,30 26,30 8,29', '50,44 34,49 22,52']) line(d, k, w, { t0: .8, t1: .6 }); });

function paintSheet() {
  const L = [...LIST].sort((a, b) => b.h - a.h); let k = 1.9, spots;
  for (; !spots; k -= .02) { const s = []; let x = 0, y = 0, row = 0, ok = true; for (const c of L) { const w = Math.ceil(c.w * k) + 6, h = Math.ceil(c.h * k) + 6; if (x + w > AW) { x = 0; y += row; row = 0; } if (y + h > AH) { ok = false; break; } s.push([c, x, y, w, h]); x += w; row = Math.max(row, h); } if (ok) { spots = s; break; } }
  const cv = document.createElement('canvas'); cv.width = AW; cv.height = AH; const c = cv.getContext('2d'); use(c);
  for (const [o, x, y, w, h] of spots) {
    reseed(o.n.split('').reduce((a, b) => a * 31 + b.charCodeAt(0) | 0, 7)); cache.clear(); c.save(); c.beginPath(); c.rect(x + 1, y + 1, w - 2, h - 2); c.clip(); c.translate(x + 3, y + 3); c.scale(k, k); o.fn(); c.restore();
    const I = o.full ? 3 : 0; CELLS[o.n] = { u0: (x + 3 + I) / AW, v0: 1 - (y + 3 + I) / AH, u1: (x + 3 + o.w * k - I) / AW, v1: 1 - (y + 3 + o.h * k - I) / AH, w: o.w, h: o.h };
  }
  return { canvas: cv, k };
}
