/* world.js: the street. Real one-point perspective: everything has a place in metres (X across, Y up, Z away). */
'use strict';
const HAZE = '#ffcf9a', DUSK = '#5b3a7e', AMB = '#ffb861';
let cam = { vx: 190, hy: 470, f: 560, eye: 1.55 };
const P3 = (X, Y, Z) => [cam.vx + cam.f * X / Z, cam.hy + cam.f * (cam.eye - Y) / Z];
const sc = Z => cam.f / Z;
const hz = (col, Z, k = 46) => mix(col, HAZE, .86 * (1 - Math.exp(-Math.max(0, Z - 5) / k)));
const sunlit = (col, a = .34) => mix(mix(col, AMB, a), '#fff2c8', .1), shaded = (col, a = .42) => mix(col, DUSK, a);
const q3 = (...p) => poly(p.map(a => P3(...a)));
/* rectangle on a wall that runs away from us (constant X) */
const wallR = (X, Z0, Z1, Y0, Y1) => q3([X, Y0, Z0], [X, Y1, Z0], [X, Y1, Z1], [X, Y0, Z1]);
const faceR = (X0, X1, Y0, Y1, Z) => q3([X0, Y0, Z], [X0, Y1, Z], [X1, Y1, Z], [X1, Y0, Z]);
/* a box standing off a wall. s = which side of the street */
function box(c, s, Xw, dep, Z0, Z1, Y0, Y1, col, lit) {
  const X = Xw - s * dep, side = lit ? sunlit(col) : shaded(col, .5), fr = shaded(col, lit ? .34 : .4);
  if (Y0 > cam.eye) fillp(c, q3([Xw, Y0, Z0], [X, Y0, Z0], [X, Y0, Z1], [Xw, Y0, Z1]), hz(shaded(col, .72), Z0));
  if (Y1 < cam.eye) fillp(c, q3([Xw, Y1, Z0], [X, Y1, Z0], [X, Y1, Z1], [Xw, Y1, Z1]), hz(sunlit(col, .2), Z0));
  fillp(c, wallR(X, Z0, Z1, Y0, Y1), hz(side, (Z0 + Z1) / 2)); fillp(c, faceR(Xw, X, Y0, Y1, Z0), hz(fr, Z0));
}
function sky(c, W, H, sun) {
  const h = cam.hy; c.fillStyle = lin(c, 0, 0, 0, h, '#5f86b4', [.22, '#8fa6c4'], [.46, '#e3b7ae'], [.7, '#ffc48a'], [.9, '#ffdf9e'], '#fff0bd'); c.fillRect(-50, -50, W + 100, h + 80);
  const M = Math.max(W, H), r = rng(33);
  // heaped evening cloud: flat violet bases, tops and sun side catching gold
  const heapCloud = (x, y, w, hh, sd, far) => { const R = rng(sd), n = 15, save = LIGHT.dx; lit(c, [x - w * .75, y - hh * 2.2, w * 1.5, hh * 3], g => { const col = lin(g, 0, y - hh * 1.6, 0, y + hh * .25, far ? '#ffe6bd' : '#fbd9c4', [.6, far ? '#f6b897' : '#dba3a8'], far ? '#d98f8c' : '#9d83a8'); g.fillStyle = col;
      for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, b = Math.pow(1 - u * u, .7) * (.65 + .5 * Math.sin(i * 1.9 + sd)), q = hh * (.22 + Math.max(.05, b) * .55); fillp(g, ell(x + u * w * .5, y - q * .7 - b * hh * .38, q * 1.35, q), col); }
      fillp(g, blob([[x - w * .66, y], [x - w * .3, y - hh * .22], [x + w * .3, y - hh * .22], [x + w * .7, y], [x + w * .25, y + hh * .09], [x - w * .25, y + hh * .11]]), col); }, { d: hh * .3, b: hh * .32, sa: .3, sh: '#7a5a9a', ra: .8, rw: hh * .05, rb: hh * .045 }); };
  const u = M / 932, C = W > H ? [[.5, .17, 210, 24, 2, 1], [.3, .34, 120, 13, 5, 1]] : [[.2, .15, 250, 40, 3, 0], [.62, .27, 190, 24, 7, 0], [.12, .42, 170, 17, 5, 1], [.5, .5, 130, 11, 9, 1]];
  C.forEach(([a, b, w, hh, sd, far]) => heapCloud(a * W, b * h, w * u, hh * u, sd, far));
  for (let i = 0; i < 9; i++) { const y = h * (.3 + r() * .62), x = r() * W * .8; soft(c, tube([[x, y, .3], [x + W * .12, y - 1, h * .004], [x + W * (.2 + r() * .15), y + 1, .3]]), 'rgba(255,240,200,.55)', 1.2); }
  c.fillStyle = rad(c, sun[0], sun[1], M * .5, 'rgba(255,250,215,1)', [.05, 'rgba(255,240,180,.95)'], [.2, 'rgba(255,214,130,.5)'], [.55, 'rgba(255,180,110,.16)'], 'rgba(255,170,110,0)'); c.fillRect(-50, -50, W + 100, H + 100);
  soft(c, ell(sun[0], sun[1], M * .02), 'rgba(255,252,226,1)', M * .008); fillp(c, ell(sun[0], sun[1], M * .0175), '#fffdf0');
}
/* flat fronts far down the road, where the street bends */
function block(c, X0, X1, h, Z, col, o = {}) {
  const s = sc(Z), g0 = P3(X0, 0, Z), W = (X1 - X0), n = o.bays || Math.round(W / 2.8), F = Math.round(h / 3), R = rng((X0 * 97 + Z * 31 | 0) + 5), k = 58;
  c.save(); c.translate(g0[0], g0[1]); c.scale(s, -s);
  const C = a => hz(shaded(col, a), Z, k), wall = new Path2D(); wall.rect(0, 0, W, h); fillp(c, wall, lin(c, 0, 0, 0, h, C(.2), C(.42)));
  c.save(); c.clip(wall); dry(c, 0, 0, W, h, C(.6), .12, 40, 3 + Z | 0, Math.PI / 2, .3); c.restore();
  for (let f = 0; f < F; f++) for (let i = 0; i < n; i++) { const x = (i + .5) * W / n, y = f * 3 + .9, bal = o.bal && (i + f) % 2 === 0 && f > 0;
    fillp(c, rrect(x - .7, y - (bal ? .8 : 0), 1.4, bal ? 2.3 : 1.45, .03), C(.85)); c.fillStyle = R() < .3 ? hz('#ffc766', Z, 80) : C(.62); c.fillRect(x - .6, y + .1, .56, 1.2); c.fillStyle = C(.7); c.fillRect(x + .04, y + .1, .56, 1.2);
    if (bal) { c.fillStyle = C(.12); c.fillRect(x - 1.15, y - 1.0, 2.3, .16); c.fillStyle = C(.3); c.fillRect(x - 1.15, y - .02, 2.3, .09); for (let b = 0; b < 12; b++) c.fillRect(x - 1.12 + b * .2, y - .9, .06, .9); if (R() < .6) for (let l = 0; l < 4; l++) { c.fillStyle = hz(['#d8503f', '#3f7ab0', '#f2e6d2', '#e8a83a', '#2f9a8a'][R() * 5 | 0], Z, 70); c.fillRect(x - 1 + l * .5, y - .62, .4, .6 + R() * .25); } }
    else if (f && R() < .4) { c.fillStyle = C(.08); c.fillRect(x + .75, y - .3, .62, .45); c.fillStyle = C(.6); c.beginPath(); c.arc(x + 1.0, y - .08, .15, 0, TAU); c.fill(); }
    if (f && !bal) { c.fillStyle = C(.1); c.fillRect(x - .8, y - .12, 1.6, .1); } }
  for (let f = 1; f <= F; f++) { c.fillStyle = C(.1); c.fillRect(0, f * 3 - .08, W, .1); }
  c.fillStyle = C(.06); c.fillRect(-.15, h, W + .3, .32); c.fillStyle = hz('#ffe3a4', Z, 90); c.fillRect(-.15, h + .28, W + .3, .07); c.fillRect(-.03, 0, .1, h);
  c.restore();
  (o.roof || []).forEach(([t, x, z]) => t === 'tank' ? tank(c, X0 + x, h + .3, Z, z) : dish(c, X0 + x, h + .3, Z));
}
function tank(c, X, Y, Z, col = '#2a2540', r = .85, hh = 1.7, st = 1.1) {
  const s = sc(Z), p = P3(X, Y, Z), K = v => hz(v, Z, 60);
  c.save(); c.translate(p[0], p[1]); c.scale(s, s);
  line(c, S(`M${-r} 0V${-st}M${r} 0V${-st}M${-r * .4} 0V${-st}M${r * .4} 0V${-st}M${-r} ${-st * .1}L${r} ${-st * .9}M${r} ${-st * .1}L${-r} ${-st * .9}`), K('#4a3350'), .08); fillp(c, rrect(-r - .15, -st - .1, r * 2 + .3, .14, .02), K('#6a4a5c'));
  const T = blob([[-r, -st - .1, 1], [-r, -st - hh * .8], [-r * .72, -st - hh], [r * .72, -st - hh], [r, -st - hh * .8], [r, -st - .1, 1]]);
  form(c, T, lin(c, -r, 0, r, 0, K(mix(col, AMB, .5)), [.3, K(col)], K(mix(col, '#120a28', .4))), { d: .2, b: .16, sa: .3, ra: .9, rw: .06, rb: .012 }); [.25, .45, .65].forEach(k => line(c, S(`M${-r} ${-st - hh * k}Q0 ${-st - hh * k + .1} ${r} ${-st - hh * k}`), K(mix(col, '#120a28', .3)), .045)); fillp(c, rrect(-.28, -st - hh - .14, .56, .18, .06), K(mix(col, AMB, .25)));
  c.restore();
}
function dish(c, X, Y, Z, k = 1) {
  const s = sc(Z) * k, p = P3(X, Y, Z); c.save(); c.translate(p[0], p[1]); c.scale(s, s); const K = v => hz(v, Z, 60);
  line(c, S('M0 0V-.7'), K('#57406a'), .07); form(c, ell(0, -.95, .52, .44, -.5), lin(c, -.5, -1.3, .5, -.6, K('#fff0d6'), K('#b69ab0')), { d: .12, sa: .3 }); line(c, S('M-.1 -.9L.42 -1.38M.3 -.75L.42 -1.38'), K('#57406a'), .045); fillp(c, ell(.42, -1.38, .08), K('#3d2c52')); c.restore();
}
/* washing on a line between two points */
function washing(c, a, b, s, seed, n = 6) {
  const r = rng(seed), mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + s * .12]; line(c, S(`M${a[0]} ${a[1]}Q${mid[0]} ${mid[1]} ${b[0]} ${b[1]}`), 'rgba(60,36,70,.8)', Math.max(.6, s * .02));
  const cols = ['#d8503f', '#3f7ab0', '#fbf1e0', '#f0ae3e', '#2f9a8a', '#8a4a94', '#f0866a'];
  for (let i = 0; i < n; i++) { const t = (i + .5) / n, u = 1 - t, x = u * u * a[0] + 2 * u * t * mid[0] + t * t * b[0], y = u * u * a[1] + 2 * u * t * mid[1] + t * t * b[1], w = Math.hypot(b[0] - a[0], b[1] - a[1]) / n * .84, h = s * (.55 + r() * .4), col = cols[(r() * 7 + i) % 7 | 0], k = r();
    c.save(); c.translate(x, y); const pth = k < .4 ? blob([[-w * .5, 0, 1], [-w * .2, h * .05], [w * .2, h * .05], [w * .5, 0, 1], [w * .62, h * .3, 1], [w * .34, h * .34, 1], [w * .34, h, 1], [-w * .34, h, 1], [-w * .34, h * .34, 1], [-w * .62, h * .3, 1]], 0, .5) : blob([[-w * .48, 0, 1], [0, h * .03], [w * .48, 0, 1], [w * .44, h * .5], [w * .5, h, 1], [0, h * .95], [-w * .46, h, 1], [-w * .5, h * .5]]);
    form(c, pth, k > .75 ? (r() < .5 ? TEX.adire(c, 0, Math.max(9, s * .32)) : TEX.wax(c, '#f0b04a', '#7c2c5c', '#e8553a', 0, Math.max(9, s * .3))) : col, { d: w * .16, sa: .45, ra: .7, rw: Math.max(.6, s * .02), rb: .5, over: g => { fold(g, [[-w * .2, 0], [-w * .16, h * .5], [-w * .24, h]], DUSK, .4, w * .07); fold(g, [[w * .18, 0], [w * .14, h * .5], [w * .2, h]], DUSK, .35, w * .07); } });
    fillp(c, ell(-w * .3, 0, s * .025), '#fff2cc'); fillp(c, ell(w * .3, 0, s * .025), '#fff2cc'); c.restore(); }
}
/* one building along the kerb. b: side s, wall X, z0..z1, floors, col, trim, shop, balc [[floor, z0, z1, washingSeed]], roof */
function building(c, b) {
  const { s, X, z0, z1 } = b, h = b.floors * 3.1 + .5, lit = s > 0, col = b.col, far = z1 > 200, W = wallR(X, z0, z1, 0, h), Xo = X + s * 14;
  const a0 = P3(X, h, z0), a1 = P3(X, 0, z0);
  // end wall that faces us
  const E = faceR(X, Xo, 0, h, z0); fillp(c, E, lin(c, 0, a0[1], 0, a1[1], hz(shaded(col, .3), z0), hz(shaded(col, .5), z0)));
  c.save(); c.clip(E); dry(c, Math.min(a0[0], a0[0] + s * 200), a0[1], 200, a1[1] - a0[1], shaded(col, .75), .1, 60, z0 * 7 | 0, Math.PI / 2, .25); 
  for (let f = 0; f < b.floors; f++) { const y = f * 3.1 + 1.1, x = X + s * 1.5; if (f || !b.noEndWin) win(c, (u, v) => P3(x + s * u * 1.3, y + v * 1.35, z0), z0, col, false, f * 3 + z0 | 0); }
  c.restore();
  // long wall
  const pe = P3(X, 0, z1); fillp(c, W, lin(c, a0[0], 0, pe[0], 0, hz(lit ? sunlit(col, .3) : shaded(col, .5), z0), hz(lit ? sunlit(col, .5) : shaded(col, .34), z1)));
  c.save(); c.clip(W);
  if (lit) { // shadow of the houses opposite climbing the wall
    const L = [[z0 - 1, 3.4]]; const R = rng(z0 * 13 | 0); let z = z0, y = b.shadeY ?? 3.4; while (z < z1 + 2) { L.push([z, y]); z += 1.5 + R() * 2.5; L.push([z, y + .5]); y = (b.shadeY ?? 3.4) + (R() - .5) * 2.4; }
    const p = L.map(([Z, Y]) => P3(X, Y, Math.max(z0 - .5, Z))); fillp(c, poly([P3(X, 0, z0 - .5), ...p, P3(X, 0, z1 + 4)]), rgba('#4f2f78', .5));
  }
  const R = rng(z0 * 31 + 7 | 0); for (let i = 0; i < 16; i++) { const z = lerp(z0 + 1, z1, R()), y = h * (.3 + R() * .7), l = .6 + R() * 2.2, q = P3(X, y, z), e = P3(X, y - l, z); fillp(c, tube([[q[0], q[1], Math.min(3, sc(z) * .05)], [e[0], e[1], sc(z) * .02]]), rgba(DUSK, .16)); }
  fillp(c, wallR(X, z0, z1, 0, 1.05), rgba(b.dado || '#7a3f5a', .3)); { const A = P3(X, 1.05, z0), B = P3(X, 1.05, z1); line(c, S(`M${A}L${B}`), 'rgba(255,232,196,.35)', 1); }
  dry(c, Math.min(a0[0], pe[0]), a0[1], Math.abs(a0[0] - pe[0]), a1[1] - a0[1], '#fff0c4', lit ? .12 : .05, 50, 9, Math.PI / 2 - .1, .3);
  for (let f = 1; f <= b.floors; f++) fillp(c, wallR(X, z0, z1, f * 3.1 - .1, f * 3.1 + .06), hz(lit ? sunlit(b.trim || '#f4e2c6', .3) : shaded(b.trim || '#f4e2c6', .45), z0 + 4));
  c.restore();
  const n = Math.max(1, Math.round((z1 - z0) / 2.7));
  for (let f = 1; f < b.floors; f++) for (let i = n - 1; i >= 0; i--) { const za = z0 + (i + .24) * (z1 - z0) / n, zb = z0 + (i + .76) * (z1 - z0) / n, y = f * 3.1 + .95; if ((b.balc || []).some(k => k[0] === f && za > k[1] - .6 && zb < k[2] + .6)) continue; win(c, (u, v) => P3(X, y + v * 1.4, lerp(za, zb, u)), za, col, lit, i * 7 + f); if (R() < .4 && za < 26) { box(c, s, X, .34, zb + .15, zb + .85, y - .1, y + .42, '#e9dccb', lit); } }
  // ground floor shops
  (b.shops || []).forEach(k => shop(c, s, X, k, lit));
  // balconies, far to near
  (b.balc || []).slice().sort((p, q) => q[1] - p[1]).forEach(([f, za, zb, seed]) => {
    const y = f * 3.1, d = 1.0, Xb = X - s * d, K = (v, z) => hz(v, z); win(c, (u, v) => P3(X, y + v * 2.2, lerp(za + .5, zb - .5, u)), za, col, lit, 3); 
    box(c, s, X, d, za, zb, y - .16, y + .05, b.trim || '#f4e2c6', lit);
    if (seed) { const p = P3(Xb + s * .08, y + 2.35, za + .1), q = P3(Xb + s * .08, y + 2.35, zb - .1); }
    const rl = lit ? '#ffe0a8' : shaded('#e8cdb4', .4), bw = z => Math.max(.7, sc(z) * .045);
    const post = (x, z, w) => { const p = P3(x, y, z), q = P3(x, y + 1, z); line(c, S(`M${p}L${q}`), K(rl, z), w || bw(z)); };
    for (let z = zb; z >= za - .01; z -= .28) post(Xb, z); for (let i = 0; i <= 4; i++) post(X - s * d * i / 4, za);
    const A = P3(Xb, y + 1, za), B = P3(Xb, y + 1, zb), C = P3(X, y + 1, za); line(c, S(`M${C}L${A}L${B}`), K(mix(rl, '#fff', .2), za), bw(za) * 1.7);
    if (seed) { const o = P3(X, y + 1.0, za), e = P3(Xb, y + 1.02, za); washing(c, P3(Xb, y + 2.0, za + .1), P3(Xb, y + 2.0, zb - .1), sc((za + zb) / 2) * .95, seed, 5); [za + .05, zb].forEach(z => { const p = P3(Xb, y, z), q = P3(Xb, y + 2.9, z); line(c, S(`M${p}L${q}`), K(rl, z), bw(z) * 1.4); }); }
  });
  // parapet, tanks
  box(c, s, X, .16, z0, z1, h, h + .35, b.trim || '#f4e2c6', lit); if (lit) { const A = P3(X - .16, h + .35, z0), B = P3(X - .16, h + .35, z1); line(c, S(`M${A}L${B}`), '#fff0c0', 1.4); }
  (b.roof || []).forEach(([t, dx, z, v]) => t === 'tank' ? tank(c, X + s * dx, h + .3, z, v) : dish(c, X + s * dx, h + .3, z));
}
function win(c, F, Z, col, lit, seed) {
  const R = rng(seed * 77 + 5), K = v => hz(v, Z), Q = (a, b, d, e) => poly([F(a, b), F(a, e), F(d, e), F(d, b)]), px = sc(Z);
  fillp(c, Q(-.08, -.08, 1.08, 1.07), K(lit ? sunlit('#fff0d8', .2) : shaded('#e8d6cc', .42))); fillp(c, Q(0, 0, 1, 1), K('#2d2348'));
  const w = R(); if (w < .28) { c.fillStyle = K('#ffbe5c'); c.fill(Q(0, 0, 1, 1)); }
  const cu = ['#c8584a', '#e0a040', '#5a8fae', '#d9c3b0', '#7d5a9a'][R() * 5 | 0]; fillp(c, Q(0, .1, .3 + R() * .15, 1), K(shaded(cu, lit ? .25 : .5))); 
  if (lit) { fillp(c, poly([F(.55, 0), F(.75, 1), F(.95, 1), F(.75, 0)]), 'rgba(255,226,160,.5)'); } else fillp(c, poly([F(.5, 0), F(.66, 1), F(.8, 1), F(.64, 0)]), 'rgba(190,200,240,.2)');
  if (Z < 24) { c.beginPath(); for (let i = 1; i < 5; i++) { const a = F(i / 5, 0), b = F(i / 5, 1); c.moveTo(...a); c.lineTo(...b); } [.33, .66].forEach(v => { c.moveTo(...F(0, v)); c.lineTo(...F(1, v)); }); c.strokeStyle = K(lit ? '#f8dcae' : '#b69ab4'); c.lineWidth = Math.max(.5, px * .025); c.stroke(); }
  fillp(c, poly([F(-.12, -.16), F(-.12, -.07), F(1.12, -.07), F(1.12, -.16)]), K(lit ? '#fff0cc' : shaded('#e8d6cc', .3)));
}
/* open shop front with goods and a lamp inside. k: [z0,z1,kind,awningCols] */
function shop(c, s, X, [za, zb, kind, aw], lit) {
  const F = (u, v) => P3(X, v, lerp(za, zb, u)), Q = (a, b, d, e) => poly([F(a, b), F(a, e), F(d, e), F(d, b)]), I = Q(0, .12, 1, 2.45), K = v => hz(v, za), px = sc((za + zb) / 2), m = F(.5, 1.9);
  fillp(c, Q(-.05, 0, 1.05, 2.58), K(kind === 'cloth' ? '#2a6f86' : '#8a3550')); fillp(c, I, rad(c, m[0], m[1], px * 1.6, K('#ffc05a'), [.4, K('#b0563c')], K('#43204a')));
  c.save(); c.clip(I); const R = rng(za * 19 | 0);
  if (kind === 'cloth') { for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const u = i / 9, y = 1.2 + r * .32; fillp(c, Q(u + .01, y, u + .1, y + .27), K(mix(['#d8503f', '#2f6ab0', '#f0ae3e', '#2f9a8a', '#8a4a94', '#f0866a', '#fbe6c4'][R() * 7 | 0], '#5a2a50', .15 + R() * .3))); } }
  if (kind === 'cloth') { for (let i = 0; i < 13; i++) { const u = i / 13, h = .72 + R() * .34, cc = ['#d8503f', '#2f6ab0', '#f0ae3e', '#2f9a8a', '#8a4a94', '#fbe6c4'][R() * 6 | 0]; fillp(c, Q(u, .1, u + .072, h), K(mix(cc, '#4a2050', .25))); fillp(c, Q(u + .012, .1, u + .03, h), rgba('#ffe6b0', .28)); } }
  else for (let r = 0; r < 5; r++) { fillp(c, Q(0, .55 + r * .38, 1, .6 + r * .38), K('#8a5a3c')); for (let i = 0; i < 14; i++) { const u = i / 14, y = .6 + r * .38, h = .16 + R() * .14; fillp(c, Q(u + .008, y, u + .06, y + h), K(['#e4503c', '#f3b53c', '#4a9ac0', '#fbf0dc', '#53a060', '#e67a3a'][R() * 6 | 0])); } }
  c.restore(); soft(c, ell(m[0], m[1], px * .1), 'rgba(255,220,130,.9)', px * .25); fillp(c, ell(m[0], m[1], px * .06), '#fff6cf');
  if (kind === 'cloth') for (let i = 0; i < 3; i++) { const z = lerp(za, zb, .3 + i * .3), p = P3(X - s * .25, 2.3, z), k = sc(z); dress(c, p[0], p[1], k * .82, i + (za | 0)); }
  if (aw) { const d = 1.25, n = 8; for (let i = 0; i < n; i++) { const a = lerp(za - .15, zb + .15, i / n), b = lerp(za - .15, zb + .15, (i + 1) / n), cc = aw[i % aw.length]; fillp(c, q3([X, 2.95, a], [X - s * d, 2.5, a], [X - s * d, 2.5, b], [X, 2.95, b]), K(lit ? shaded(cc, .1) : shaded(cc, .35))); fillp(c, q3([X - s * d, 2.5, a], [X - s * d, 2.24, a], [X - s * d, 2.24, b], [X - s * d, 2.5, b]), K(lit ? shaded(cc, .02) : shaded(cc, .2))); }
    fillp(c, q3([X, 2.95, za - .15], [X - s * d, 2.5, za - .15], [X - s * d, 2.24, za - .15], [X, 2.7, za - .15]), K(shaded(aw[0], .5))); const A = P3(X - s * d, 2.5, za - .15), B = P3(X - s * d, 2.5, zb + .15); line(c, S(`M${A}L${B}`), 'rgba(255,240,190,.75)', Math.max(.8, px * .02)); }
}
function dress(c, x, y, s, i) {
  const f = [() => TEX.wax(c, '#f0b04a', '#7c2c5c', '#e8553a', 0, s * .3), () => TEX.adire(c, 0, s * .34), () => TEX.wax(c, '#fbd36a', '#1f7d74', '#e8553a', 0, s * .3), () => '#e8553a'][i % 4]();
  c.save(); c.translate(x, y); line(c, S(`M0 ${-s * .16}V0M${-s * .16} ${s * .04}L0 0L${s * .16} ${s * .04}`), '#5a3340', Math.max(.6, s * .02));
  form(c, blob([[-.13, 0], [-.05, .05], [.05, .05], [.13, 0], [.3, .16, 1], [.2, .27, 1], [.14, .22, 1], [.12, .46], [.32, 1.1, 1], [0, 1.15], [-.32, 1.1, 1], [-.12, .46], [-.14, .22, 1], [-.2, .27, 1], [-.3, .16, 1]].map(p => [p[0] * s, p[1] * s, p[2]])), f, { d: s * .06, sa: .45, ra: .6, rw: Math.max(.7, s * .02), over: g => { [-.12, .02, .14].forEach(u => fold(g, [[u * s * .4, s * .46], [u * s, s * .8], [u * s * 1.6, s * 1.12]], DUSK, .45, s * .03)); } }); c.restore();
}
/* a hanging sign that faces the street */
function sign(c, X, Y, Z, w, h, word, bg, fg, drop, s = 1) {
  const k = sc(Z), p = P3(X, Y, Z); c.save(); c.translate(p[0], p[1]); c.scale(k, k);
  line(c, S(`M${s * w * .95} -.12H${-w * .5}M${-w * .36} -.12V.06M${w * .36} -.12V.06`), '#4a2f4c', .05); c.globalAlpha = 1;
  form(c, rrect(-w / 2, 0, w, h, .06), lin(c, -w / 2, 0, w / 2, h, mix(bg, '#ffffff', .08), bg, mix(bg, DUSK, .3)), { d: .07, sa: .4, ra: .9, rw: .03, rb: .012, over: g => { dry(g, -w / 2, 0, w, h, '#fff', .12, 40, 3); dry(g, -w / 2, 0, w, h, '#40204a', .14, 24, 5); } }); line(c, rrect(-w / 2 + .06, .06, w - .12, h - .12, .04), fg, .025);
  letter(c, word, 0, h * .345, h * .43, fg, { drop }); c.restore();
}
/* a hen (or, small, her chicks) crossing when she likes */
function hen(c, X, Z, h = 1, chick) { const k = sc(Z) * h, p = P3(X, 0, Z); c.save(); c.translate(...p); c.scale(k, k); soft(c, blob([[-.16, -.01], [.12, -.02], [.52, .1], [.2, .12]]), 'rgba(30,10,56,.7)', .02);
  const b = chick ? '#f3c14c' : '#a8502f', o = { d: .045, sa: .5, ra: 1, rw: .014, rb: .008 }; line(c, S('M-.03 -.12L-.05 0L-.1 .01M-.05 0L-.01 .015M.05 -.12L.07 -.01L.02 .005M.07 -.01L.11 .005'), '#d98a3a', .016);
  if (!chick) form(c, blob([[.1, -.3], [.2, -.46], [.3, -.52, 1], [.31, -.42], [.38, -.4, 1], [.3, -.3], [.2, -.18]]), '#4a2440', o);
  form(c, blob([[-.17, -.27], [-.2, -.38], [-.13, -.42], [-.06, -.33], [.1, -.33], [.22, -.25], [.14, -.12], [0, -.08], [-.12, -.13]]), lin(c, -.2, -.4, .2, -.1, mix(b, '#ffd98a', .4), b, mix(b, '#4a1a40', .5)), o); form(c, blob([[-.02, -.28], [.12, -.27], [.2, -.2], [.08, -.15], [-.02, -.19]]), mix(b, '#4a1a40', .3), { ...o, ra: .6 }); [0, 1, 2].forEach(i => line(c, S(`M${.02 + i * .05} -.24q.03 .04 .07 .05`), 'rgba(255,220,150,.45)', .009));
  form(c, ell(-.17, -.44, .062, .06), b, { ...o, d: .02 }); if (!chick) { form(c, blob([[-.21, -.49], [-.22, -.55], [-.18, -.53], [-.16, -.57], [-.13, -.52], [-.1, -.54], [-.11, -.48]]), '#e2402f', { d: .012 }); fillp(c, ell(-.2, -.38, .016, .03), '#e2402f'); } fillp(c, poly([[-.225, -.455], [-.29, -.43], [-.225, -.42]]), '#f0a83a'); fillp(c, ell(-.19, -.45, .012), '#1a0a14'); fillp(c, ell(-.194, -.454, .004), '#fff'); c.restore(); }
/* the leads' own head, small */
function mini(c, x, y, r, who, o, noTop) { const T = HAIR[who].top; if (noTop) HAIR[who].top = null; at(c, x, y, o.tilt || 0, r / 105, r / 105, g => head(g, who, { rim: .9, ...o })); HAIR[who].top = T; }
/* yellow minibus coming toward us */
function danfo(c, X, Z, o = {}) {
  const k = sc(Z), s = X < 0 ? 1 : -1, Y = '#f7b21f', L = 4.4, xe = X + s * .86, z2 = Z + L, K = v => hz(v, Z, 90);
  const g0 = P3(X, 0, Z); soft(c, q3([X - .95, 0, Z - .1], [X + .95, 0, Z - .1], [X + .95, 0, z2], [X - .95, 0, z2]), 'rgba(36,14,60,.75)', k * .1, k * .1, k * .06);
  // side running back
  const Sd = (a, b, y0, y1) => wallR(xe, Z + a, Z + b, y0, y1); fillp(c, Sd(.1, L, .34, 2.02), K(shaded('#e29a1c', .28))); fillp(c, Sd(.1, L, .98, 1.1), K('#33203c')); fillp(c, Sd(.1, L, .8, .86), K('#33203c'));
  [[.25, .95], [1.15, 2.05], [2.25, 3.15], [3.3, 4.2]].forEach(([a, b], i) => { fillp(c, Sd(a, b, 1.22, 1.8), K('#3a2c58')); fillp(c, Sd(a + .1, a + .4, 1.25, 1.75), 'rgba(255,214,150,.3)'); if (i === 1) { fillp(c, Sd(a, b, .4, 1.86), K('#4c2440')); } });
  [[.6], [3.5]].forEach(([a]) => { const p = P3(xe, .3, Z + a + .3), q = sc(Z + a + .3); fillp(c, ell(p[0], p[1], q * .16, q * .32), '#1f142c'); });
  c.save(); c.translate(g0[0], g0[1]); c.scale(k, k);
  [-.68, .68].forEach(x => form(c, rrect(x - .13, -.5, .26, .52, .07), '#1f142c', { d: .05, ra: .4, rw: .02 }));
  const body = blob([[-.9, -.32, 1], [-.93, -.7], [-.92, -1.08], [-.86, -1.55], [-.76, -1.98], [-.5, -2.12], [.5, -2.12], [.76, -1.98], [.86, -1.55], [.92, -1.08], [.93, -.7], [.9, -.32, 1], [0, -.28]]);
  form(c, body, lin(c, -.9, -2.1, .9, -.3, '#ffd45a', [.4, Y], '#d9821f'), { d: .16, b: .16, sa: .45, sh: '#7a2350', ra: .95, rw: .035, rb: .012, over: g => { g.fillStyle = '#33203c'; g.fillRect(-1, -1.02, 2, .11); g.fillRect(-1, -.86, 2, .05); dry(g, -.9, -.8, 1.8, .5, '#8a4a2a', .25, 30, 3, 0, .2); } });
  const ws = blob([[-.76, -1.16, 1], [-.72, -1.55], [-.64, -1.88, 1], [0, -1.93], [.64, -1.88, 1], [.72, -1.55], [.76, -1.16, 1], [0, -1.12]]);
  form(c, ws, lin(c, 0, -1.9, 0, -1.1, '#8f95b8', [.4, '#5a4c78'], '#33264e'), { d: .06, sa: .5, over: g => {
    // driver and passenger
    [[-.36, '#6a3a28', '#f4efe2'], [.34, '#87492d', '#d8503f']].forEach(([x, sk, sh], i) => { fillp(g, blob([[x - .24, -1.05], [x - .2, -1.3], [x, -1.36], [x + .2, -1.3], [x + .24, -1.05]]), sh); mini(g, x, -1.52, .145, i ? 'boy' : 'dad', { mouth: i ? 'smile' : 'grin', yaw: i ? -.2 : .15 }); if (!i) form(g, blob([[x - .15, -1.58], [x - .13, -1.7], [x, -1.75], [x + .13, -1.7], [x + .15, -1.58], [x, -1.62]]), '#2f6ab0', { d: .03 }); });
    line(g, S('M-.56 -1.16A.2 .2 0 0 1 -.16 -1.16'), '#1a1028', .035); fillp(g, poly([[-.7, -1.1], [-.4, -1.95], [-.12, -1.95], [-.42, -1.1]]), 'rgba(255,232,180,.26)'); fillp(g, poly([[-.3, -1.1], [0, -1.95], [.06, -1.95], [-.24, -1.1]]), 'rgba(255,232,180,.2)'); } });
  line(c, ws, '#33203c', .035); line(c, S('M-.5 -1.14L-.12 -1.3M.12 -1.14L.5 -1.3'), '#1f142c', .025);
  [-1, 1].forEach(q => { fillp(c, ell(q * .64, -.62, .2, .16), '#8a4a2a'); form(c, ell(q * .64, -.62, .165, .13), rad(c, q * .64, -.62, .17, '#fffbe0', [.6, '#ffe9a4'], '#d9a860'), { d: .03, sa: .2 }); soft(c, ell(q * .64, -.62, .18), 'rgba(255,240,180,.55)', .16); form(c, blob([[q * .95, -1.4], [q * 1.1, -1.46], [q * 1.14, -1.22], [q * 1.0, -1.16]]), '#33203c', { d: .03, ra: .8, rw: .02 }); });
  form(c, rrect(-.34, -.72, .68, .2, .04), '#4c2a48', { d: .03 }); line(c, S('M-.3 -.66H.3M-.3 -.6H.3'), '#b08a90', .018); form(c, rrect(-.95, -.44, 1.9, .16, .06), '#e8dccf', { d: .05, sa: .5, ra: .9, rw: .02 }); fillp(c, rrect(-.22, -.43, .44, .13, .02), '#fff8e6');
  // roof rack
  line(c, S('M-.66 -2.1V-2.26H.66V-2.1M-.2 -2.26V-2.12M.2 -2.26V-2.12'), '#5a3a4c', .035); form(c, rrect(-.52, -2.62, .5, .38, .08), '#a8543c', { d: .07, ra: .8, rw: .03 }); line(c, S('M-.38 -2.62V-2.24M-.16 -2.62V-2.24'), '#5a2432', .03); form(c, blob([[.02, -2.26, 1], [.04, -2.5], [.14, -2.66], [.34, -2.66], [.46, -2.5], [.5, -2.26, 1]]), '#4f8a78', { d: .07, ra: .8, rw: .03 }); line(c, S('M.16 -2.66q.08 -.1 .16 0'), '#2c5a50', .04);
  c.restore();
  if (o.conductor) { const p = P3(xe + s * .05, .45, Z + 1.35), q = sc(Z + 1.35); c.save(); c.translate(...p); c.scale(q * s, q); form(c, tube([[.06, 0, .07], [.1, -.4, .08], [.06, -.75, .1]]), '#3a4a7a', { d: .04 }); form(c, blob([[-.1, -.7], [.22, -.72], [.32, -1.1], [.2, -1.32], [-.04, -1.28]]), '#e8553a', { d: .06, ra: .7, rw: .025 }); form(c, tube([[.26, -1.2, .055], [.52, -1.12, .045], [.66, -1.4, .035]]), '#6a3a28', { d: .03, ra: .6, rw: .02 }); form(c, ell(.68, -1.47, .05, .065), '#8a5038', { d: .02 }); mini(c, .2, -1.5, .15, 'boy', { mouth: 'laugh', yaw: .2 }); c.restore(); }
}
/* three-wheeler, front on */
function keke(c, X, Z, col = '#2f9a8a') {
  const k = sc(Z), p = P3(X, 0, Z), s = X < 0 ? 1 : -1, xe = X + s * .6; soft(c, q3([X - .65, 0, Z], [X + .65, 0, Z], [X + .65, 0, Z + 2.4], [X - .65, 0, Z + 2.4]), 'rgba(36,14,60,.75)', k * .08, k * .08, k * .04);
  fillp(c, wallR(xe, Z + .2, Z + 2.4, .35, 1.0), hz(shaded(col, .3), Z)); fillp(c, wallR(xe, Z + .2, Z + 2.4, 1.0, 1.7), hz('#3a2348', Z)); fillp(c, wallR(xe, Z + .1, Z + 2.4, 1.6, 1.82), hz(shaded('#33203c', .1), Z)); [.9, 1.0, 2.2].forEach(z => fillp(c, wallR(xe, Z + z, Z + z + .1, .9, 1.7), hz('#33203c', Z)));
  c.save(); c.translate(...p); c.scale(k, k); [-.52, .52].forEach(x => form(c, rrect(x - .08, -.4, .16, .42, .05), '#1f142c', { d: .04 }));
  form(c, blob([[-.62, -.32, 1], [-.64, -.9], [-.6, -1.5], [-.5, -1.76], [0, -1.84], [.5, -1.76], [.6, -1.5], [.64, -.9], [.62, -.32, 1], [.3, -.26], [-.3, -.26]]), lin(c, -.6, -1.8, .6, -.3, mix(col, '#fff', .3), col, mix(col, DUSK, .4)), { d: .12, sa: .45, ra: .95, rw: .03, rb: .012 });
  const w = blob([[-.52, -1.02, 1], [-.5, -1.4], [-.42, -1.64, 1], [0, -1.7], [.42, -1.64, 1], [.5, -1.4], [.52, -1.02, 1], [0, -.96]]); form(c, w, lin(c, 0, -1.7, 0, -.9, '#8f95b8', '#33264e'), { d: .05, sa: .5, over: g => { fillp(g, blob([[-.22, -.9], [-.2, -1.15], [0, -1.2], [.2, -1.15], [.22, -.9]]), '#f4efe2'); form(g, ell(0, -1.35, .115, .14), '#6a3a28', { d: .04, ra: .7, rw: .02 }); fillp(g, blob([[-.12, -1.37], [-.1, -1.48], [0, -1.52], [.1, -1.48], [.12, -1.37], [0, -1.43]]), '#e8553a'); fillp(g, poly([[-.45, -.95], [-.25, -1.75], [-.02, -1.75], [-.22, -.95]]), 'rgba(255,232,180,.28)'); } }); line(c, w, '#33203c', .03);
  form(c, blob([[-.16, -.82], [.16, -.82], [.2, -.4], [.12, -.3], [-.12, -.3], [-.2, -.4]]), mix(col, '#fff', .18), { d: .05, sa: .4, ra: .8, rw: .02 }); form(c, rrect(-.07, -.34, .14, .36, .05), '#1f142c', { d: .03 }); [-1, 1].forEach(q => { form(c, ell(q * .42, -.72, .1), rad(c, q * .42, -.72, .1, '#fffbe0', '#e8c070'), { d: .02, sa: .2 }); soft(c, ell(q * .42, -.72, .1), 'rgba(255,240,180,.5)', .1); }); line(c, S('M-.62 -.92H-.3M.3 -.92H.62'), '#fff0cc', .03); c.restore();
}
/* small people with weight and gesture, for the middle distance */
function passer(c, X, Z, o = {}) {
  const k = sc(Z) * (o.h || 1.65) / 1.65, p = P3(X, o.Y || 0, Z), sk = o.sk || '#6a3a28', f = o.flip ? -1 : 1, K = v => hz(v, Z, 60), f2 = (q, col, d = .05) => form(c, q, typeof col === 'string' ? K(col) : col, { d, sa: .45, ra: .95, rw: .028, rb: .012 });
  c.save(); c.translate(...p); if (!o.sit) soft(c, poly([[-.2, 0], [.2, 0], [1.0, .5], [.5, .5]]), 'rgba(40,16,70,.6)', k * .0 + .05); c.scale(k * f, k);
  if (o.moto) { f2(rrect(-.06, -.62, .12, .64, .06), '#1f142c'); f2(blob([[-.16, -.92], [.16, -.92], [.13, -.6], [-.13, -.6]]), '#c8402f'); f2(ell(0, -.86, .08), '#fff3c4', .01); line(c, S('M-.4 -1.02L-.12 -.94H.12L.4 -1.02'), '#33203c', .04); f2(tube([[-.14, -.7, .08], [-.26, -.55, .075], [-.22, -.24, .06]]), '#3a4a7a'); f2(tube([[.14, -.7, .08], [.26, -.55, .075], [.22, -.24, .06]]), '#3a4a7a'); f2(blob([[-.2, -.72], [-.22, -1.2], [-.1, -1.36], [.1, -1.36], [.22, -1.2], [.2, -.72]]), o.top); f2(tube([[-.2, -1.24, .06], [-.36, -1.12, .05], [-.36, -1.0, .04]]), o.top); f2(tube([[.2, -1.24, .06], [.36, -1.12, .05], [.36, -1.0, .04]]), o.top); mini(c, 0, -1.52, .14, 'dad', {}); f2(blob([[-.14, -1.56], [-.13, -1.64], [0, -1.71], [.13, -1.64], [.14, -1.5], [0, -1.55]]), '#f0b03c'); c.restore(); return; }
  const top = typeof o.top === 'function' ? o.top(c) : o.top, bot = typeof o.bot === 'function' ? o.bot(c) : o.bot;
  if (o.skirt) { f2(tube([[-.08, -.1, .05], [-.08, -.02, .055]]), sk); f2(tube([[.1, -.1, .05], [.1, -.02, .055]]), sk); f2(blob([[-.17, -.92, 1], [-.24, -.7], [-.22, -.12, 1], [.24, -.1, 1], [.25, -.7], [.17, -.92, 1]]), bot, .09); }
  else { f2(tube([[-.08, -.85, .1], [-.1, -.45, .075], [-.16, -.05, .055]]), bot); f2(tube([[.08, -.85, .1], [.14, -.47, .075], [.1, -.06, .055]]), bot); f2(ell(-.18, -.02, .09, .045), '#33203c', .02); f2(ell(.12, -.02, .09, .045), '#33203c', .02); }
  if (o.arm !== 'none') f2(tube([[-.2, -1.26, .06], [-.3, -1.02, .05], [-.24, -.82, .04]]), sk);
  f2(blob([[-.18, -.82, 1], [-.2, -1.05], [-.24, -1.26], [-.1, -1.37], [.1, -1.37], [.24, -1.26], [.2, -1.05], [.18, -.82, 1]]), top, .08); f2(tube([[-.2, -1.27, .075], [-.27, -1.12, .07]]), top); f2(tube([[.2, -1.27, .075], [.27, -1.12, .07]]), top);
  if (o.arm === 'up') f2(tube([[.25, -1.18, .05], [.42, -1.3, .045], [.44, -1.56, .035]]), sk); else f2(tube([[.25, -1.12, .05], [.32, -.98, .045], [.2, -.86, .038]]), sk);
  f2(tube([[0, -1.34, .055], [0, -1.42, .05]]), sk); mini(c, 0, -1.53, .145, o.who || (o.skirt ? 'trader' : 'boy'), { mouth: 'smile', yaw: o.yaw || 0 }, o.scarf);
  if (o.scarf) { f2(blob([[-.15, -1.52], [-.16, -1.64], [-.05, -1.75], [.1, -1.74], [.17, -1.62], [.15, -1.52], [0, -1.61]]), o.scarf); f2(ell(.12, -1.7, .06, .05), o.scarf); }
  if (o.load) { basin(c, 0, -1.84, .66, '#f4efe6', '#2f63a8'); heap(c, 0, -1.88, .5, 4, ['#f0962a', '#f7b03c']); }
  c.restore();
}
/* market umbrella with its table */
function umbrella(c, X, Z, r, h, cols, tilt = 0) {
  const k = sc(Z), p = P3(X, 0, Z); c.save(); c.translate(...p); c.scale(k, k); line(c, S(`M0 0L${tilt * .5} ${-h}`), '#6a4458', .055); line(c, S(`M-.015 0L${tilt * .5 - .015} ${-h}`), '#ffd9a0', .015); c.translate(tilt * .5, -h); c.rotate(tilt * .35);
  const n = cols.length, rim = .16 * r, pts = []; for (let i = 0; i <= n; i++) { const a = Math.PI * (1 - i / n); pts.push([Math.cos(a) * r, Math.sin(a) * rim * 1.1]); }
  fillp(c, ell(0, 0, r, rim), '#4c2440'); 
  const dome = new Path2D(); dome.moveTo(-r, 0); dome.bezierCurveTo(-r * .8, -r * .42, -r * .3, -r * .62, 0, -r * .64); dome.bezierCurveTo(r * .3, -r * .62, r * .8, -r * .42, r, 0); for (let i = n; i > 0; i--) { const a = pts[i], b = pts[i - 1]; dome.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - r * .055, b[0], b[1]); } dome.closePath();
  form(c, dome, cols[0], { d: r * .2, b: r * .2, sa: .5, ra: 1, rw: .035, rb: .012, over: g => { for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1], q = new Path2D(); q.moveTo(0, -r * .64); q.quadraticCurveTo(a[0] * .78, -r * .5, a[0], a[1] + .05); q.lineTo(b[0], b[1] + .05); q.quadraticCurveTo(b[0] * .78, -r * .5, 0, -r * .64); fillp(g, q, cols[i]); line(g, q, 'rgba(60,20,60,.3)', .012); } soft(g, ell(-r * .5, -r * .34, r * .3, r * .12, -.6), 'rgba(255,244,200,.65)', r * .12); } });
  fillp(c, ell(0, -r * .66, .04, .05), '#6a4458'); c.restore();
}
function stall(c, X, Z, w = 2.2) {
  const k = sc(Z), p = P3(X, 0, Z); soft(c, q3([X - w / 2, 0, Z], [X + w / 2, 0, Z], [X + w / 2 + .5, 0, Z - 1], [X - w / 2 + .6, 0, Z - 1]), 'rgba(40,16,70,.55)', k * .12); c.save(); c.translate(...p); c.scale(k, k);
  [-w * .44, w * .44].forEach(x => form(c, rrect(x - .05, -.7, .1, .7, .01), '#7a4a3a', { d: .03 })); form(c, blob([[-w / 2, -.8, 1], [w / 2, -.8, 1], [w * .49, -.24, 1], [w * .2, -.2], [-w * .2, -.26], [-w * .49, -.22, 1]]), TEX.wax(c, '#f3a63a', '#2b5b95', '#e8553a', 0, .32), { d: .1, sa: .5, ra: .6, rw: .02, over: g => [-.8, -.35, .1, .6].forEach(x => fold(g, [[x, -.8], [x + .03, -.5], [x - .02, -.2]], '#1a1048', .5, .05)) });
  form(c, poly([[-w / 2 - .04, -.78], [-w / 2 + .12, -.95], [w / 2 - .12, -.95], [w / 2 + .04, -.78]]), '#c98a58', { d: .02 });
  basin(c, -w * .33, -.98, .62); heap(c, -w * .33, -1.0, .52, 5, '#dd3b28'); basin(c, w * .02, -.96, .56, '#f7c23c', '#c23a3a'); heap(c, w * .02, -.98, .46, 5, ['#f0962a', '#f7a83c']); basin(c, w * .33, -.98, .6); heap(c, w * .33, -1.0, .5, 6, ['#d8352a', '#6fa03a', '#f2b030']);
  c.restore();
}
/* pole with cross-arms and a tangle of sagging wire */
function pole(c, X, Z, h = 7.5, tr) { const k = sc(Z), p = P3(X, 0, Z), K = v => hz(v, Z, 60); c.save(); c.translate(...p); c.scale(k, k); form(c, poly([[-.13, 0], [-.085, -h], [.085, -h], [.13, 0]]), K('#8a6a78'), { d: .06, sa: .5, ra: 1, rw: .035, rb: .012 }); [[-h + .4, 1.0], [-h + 1.1, .8]].forEach(([y, w]) => { form(c, rrect(-w, y, w * 2, .11, .02), K('#5a3a4c'), { d: .03, ra: .7, rw: .02 }); [-.9, -.45, .45, .9].forEach(q => form(c, rrect(q * w - .035, y - .15, .07, .16, .03), K('#e8d2c0'), { d: .02 })); }); if (tr) { form(c, rrect(.14, -h + 1.7, .62, .85, .08), K('#56607a'), { d: .1, ra: .9, rw: .03 }); fillp(c, rrect(.1, -h + 1.62, .7, .12, .03), K('#454c66')); [.27, .45, .63].forEach(x => { fillp(c, rrect(x - .03, -h + 1.42, .06, .22, .02), K('#b8a6a8')); line(c, S(`M${x} ${-h + 1.9}V${-h + 2.4}`), K('#3d4460'), .025); }); } c.restore(); }
function wires(c, A, B, h = 7.5, n = 7) { const r = rng(A[1] * 9 | 0); for (let i = 0; i < n; i++) { const u = lerp(-.95, .95, i / (n - 1)), y = h - (i % 2 ? .35 : 1.05), sag = .35 + r() * .55, q = new Path2D(); for (let j = 0; j <= 16; j++) { const t = j / 16, z = lerp(A[1], B[1], t), p = P3(lerp(A[0], B[0], t) + u, y - sag * 4 * t * (1 - t), z); j ? q.lineTo(...p) : q.moveTo(...p); } line(c, q, `rgba(62,34,74,${.45 + r() * .4})`, clamp(sc((A[1] + B[1]) / 2) * .018, .6, 1.6)); } }
/* paint-bucket planters */
function plant(c, X, Z, seed = 1, h = 1) { const k = sc(Z) * h, p = P3(X, 0, Z), r = rng(seed); c.save(); c.translate(...p); c.scale(k, k); soft(c, ell(.08, 0, .26, .06), 'rgba(36,14,60,.7)', .05);
  const tall = seed % 2; for (let i = 0; i < (tall ? 11 : 26); i++) { const a = tall ? (r() - .5) * .7 : (r() - .5) * 2.6, L = tall ? .55 + r() * .45 : .2 + r() * .42, x = (r() - .5) * .2; at(c, x, -.34, a, 1, 1, g => form(g, tall ? blob([[-.03, 0, 1], [-.05, -L * .5], [0, -L, 1], [.05, -L * .5], [.03, 0, 1]]) : blob([[0, 0, 1], [-.02, -L * .6], [-.1, -L * .9], [0, -L * 1.25, 1], [.1, -L * .9], [.02, -L * .6]]), hz(mix('#2f6b4c', tall ? '#b7bf5a' : '#6fa04a', r() * .8), Z, 90), { d: .035, sa: .45, ra: .8, rw: .012, rb: .008 })); if (!tall && r() < .35) form(c, ell(x + Math.sin(a) * L * 1.2, -.34 - Math.cos(a) * L * 1.2, .06, .05), r() < .5 ? '#e8553a' : '#f27a6a', { d: .02 }); }
  form(c, poly([[-.2, -.36], [.2, -.36], [.16, 0], [-.16, 0]]), hz(['#e9dccb', '#3f7ab0', '#d8503f'][seed % 3], Z, 90), { d: .06, sa: .5, ra: .8, rw: .015, rb: .01 }); line(c, S('M-.2 -.35H.2'), 'rgba(255,240,200,.7)', .02); c.restore(); }
/* a tailor working at the shop door */
function tailor(c, X, Z) { const k = sc(Z), p = P3(X, 0, Z); soft(c, blob([[p[0] - k * .7, p[1] - 4], [p[0] + k * .7, p[1] - 6], [p[0] + k * 1.0, p[1] + k * .22], [p[0] - k * .2, p[1] + k * .24]]), 'rgba(40,16,70,.65)', k * .06); c.save(); c.translate(...p); c.scale(k * 1.12, k * 1.12);
  const w = .0021; // person drawn in the same way as the leads, seated behind the table
  lit(c, [-.6, -1.6, 1.3, 1.6], g => { form(g, blob([[-.24, -.5], [-.27, -.88], [-.2, -1.02], [0, -1.05], [.2, -1.02], [.27, -.88], [.24, -.5]]), '#3f9a84', { d: .08, sa: .45 }); at(g, 0, 0, 0, w, w, h => { neck(h, SKIN.boy, 0, -486, 20, 36); const J = { sh: [[-98, -462], [98, -462]], el: [[-138, -372], [138, -372]], wr: [[-66, -352], [52, -352]], hands: [['relaxed', 1.5, 1, 52], ['relaxed', -1.5, -1, 52]] }; [0, 1].forEach(i => bigArm(h, SKIN.boy, J, i, { sl: .8, sw: [27, 27], fill: '#3f9a84', dark: '#1a4a5a', w: [20, 16, 12] })); line(h, blob([[-26, -500], [-34, -440], [-26, -400]], true), '#f0c040', 7); line(h, blob([[26, -500], [36, -430], [28, -385]], true), '#f0c040', 7); at(h, 0, -580, .04, .66, .66, q => head(q, 'boy', { yaw: -.12, pitch: .22, gaze: [-.1, .7], open: .7, mouth: 'smile', ew: 18, eh: 14, iris: 13 })); }); }, { d: .05, b: .05, sa: .25, ra: .8, rw: .012, rb: .008 });
  // machine and table
  form(c, poly([[-.62, -.68], [.62, -.68], [.68, -.6], [-.68, -.6]]), '#c98a58', { d: .02, ra: .8, rw: .01, rb: .008 }); form(c, rrect(-.66, -.61, 1.32, .07, .01), '#8a4f3c', { d: .02 }); line(c, S('M-.56 -.54L-.48 0M.56 -.54L.48 0M-.5 -.16H.5M-.52 -.3L.5 -.08'), '#33203c', .035); form(c, rrect(-.16, -.2, .32, .05, .01), '#4a3358', { d: .01 }); form(c, ell(.36, -.32, .15), 'rgba(0,0,0,0)', { sa: 0 }); line(c, ell(.36, -.32, .15), '#33203c', .03); line(c, S('M.21 -.32H.51M.36 -.47V-.17'), '#33203c', .012);
  form(c, blob([[-.2, -.68, 1], [-.2, -.74], [.1, -.76], [.12, -.9], [-.12, -.92], [-.16, -.8], [-.22, -.8], [-.22, -.96], [-.14, -1.0], [.24, -.98], [.28, -.9], [.27, -.68, 1]]), '#2c2348', { d: .04, sa: .4, ra: 1, rw: .012, rb: .008 }); line(c, S('M-.08 -.955H.16'), '#f0c040', .014); form(c, ell(.31, -.86, .07, .09), '#4a3a68', { d: .02, ra: .9, rw: .01, rb: .006 }); fillp(c, rrect(.02, -1.05, .05, .06, .01), '#e8553a');
  form(c, blob([[-.66, -.66], [-.56, -.73], [-.3, -.72], [-.12, -.71], [-.12, -.67], [-.3, -.64], [-.42, -.5], [-.44, -.28, 1], [-.56, -.32], [-.66, -.26, 1], [-.64, -.5]]), TEX.wax(c, '#f0b04a', '#7c2c5c', '#e8553a', 0, .2), { d: .05, sa: .45, ra: .8, rw: .012, rb: .008 }); c.restore(); }
/* leaves close to the lens, dark against the light */
function bough(c, x, y, s, a, seed = 1, n = 9) { at(c, x, y, a, s, s, g => { const r = rng(seed); line(g, S('M-20 -30Q60 0 130 30'), '#4a2a3c', 5); for (let i = 0; i < n * 3; i++) { const t = r(), u = -10 + t * 145, v = -24 + t * 52 + (r() - .5) * 26, an = r() * 2.4 + .1, L = 26 + r() * 24, col = mix(mix('#234a3c', '#5b8a3a', r()), DUSK, .3 * r()); at(g, u, v, an, 1, 1, h => { form(h, blob([[0, 0, 1], [L * .35, -L * .22], [L * .75, -L * .17], [L, 0, 1], [L * .75, L * .17], [L * .35, L * .22]]), r() < .16 ? '#d9822c' : col, { d: 4, sa: .4, ra: .8, rw: 1.2 }); line(h, S(`M2 0H${L * .9}`), 'rgba(255,226,150,.35)', 1); }); } }); }
