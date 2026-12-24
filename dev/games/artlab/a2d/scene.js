/* scene.js: walking home from school, about six in the evening. */
'use strict';
const PAIR = {
  kid: { hip: [0, -156], neck: [2, -268], sh: [[-32, -250], [36, -252]], el: [[-70, -206], [66, -198]], wr: [[-72, -170], [106, -222]], hands: [['grip', -2.95, -1, 0, 34], ['grip', .75, 1, 0, 34]], kn: [[-19, -84], [24, -96]], an: [[-22, -24], [30, -46]], shoe: [['front', .12], ['front', -.2]], hem: [-62, 62, -108, 4], order: ['legL', 'legR', 'body', c => drawing(c, -78, -124, .1, 1.08), 'armL', 'armR'], hx: 6, tilt: .16, face: { mouth: 'grin', yaw: .36, pitch: -.16, gaze: [.75, -.55], brow: [9, 5] } },
  gran: { sh: [[-56, -392], [58, -392]], el: [[-96, -324], [98, -322]], wr: [[-122, -262], [112, -252]], sl: [1.1, 1.1], hands: [['grip', Math.PI + .12, 1, 46], ['grip', Math.PI, 1, 48]], order: ['x', 'armR', 'body', 'armL'], x: c => raffia(c, 112, -166, 92, 100, g => { plantain(g, 92, -208, .8, -.35); plantain(g, 126, -204, .72, .4, '#d9b83a'); [[104, -176], [128, -174], [84, -172]].forEach(p => tomato(g, p[0], p[1], 14)); }), sway: 4, hx: -4, tilt: -.13, face: { mouth: 'smile', yaw: -.34, pitch: .1, gaze: [-.75, .5], open: .82, brow: [3, 2] } }
};
/* two compositions, not one stretched */
const LEAF = (layer, L) => layer(L.W - 190, -20, 200, 170, c => { bough(c, L.W + 6, 6, 1.05, 2.75, 4, 10); bough(c, L.W + 10, -14, 1, 2.3, 8, 8); }, 'sway', 'transform-origin:100% 0;');
const LAY = {
  tall: { W: 430, H: 932, cam: { vx: 176, hy: 468, f: 560, eye: 1.6 }, sun: [150, 372], kid: [112, 868, .74], gran: [290, 880, .74],
    danfo: [-1.75, 9.4], keke: [1.0, 24], Xl: -4.4, Xr: 3.3, kerb: -.92, leaves: [[196, 868, .5, 1], [214, 902, -.4, 1.15], [398, 812, .3, .9], [370, 770, -.7, .7], [60, 906, .2, 1.1], [402, 906, -.3, 1.2]], lamp: [3.3, 1.9, 10.3], birds: [[60, 200, .8], [96, 214, .6], [150, 178, .7]], front: LEAF },
  wide: { W: 932, H: 430, cam: { vx: 372, hy: 176, f: 400, eye: 1.6 }, sun: [312, 104], kid: [566, 404, .5], gran: [686, 412, .5],
    danfo: [-2.7, 8.2], keke: [.6, 19], Xl: -6, Xr: 5.2, kerb: .2, leaves: [[470, 372, .4, .9], [504, 404, -.4, 1.1], [640, 360, .8, .7], [780, 392, -.3, 1], [836, 366, .5, .8], [884, 408, .2, 1.1], [330, 396, -.2, .9]], lamp: [-6, 1.9, 7.2], birds: [[330, 60, .7], [362, 50, .55], [392, 74, .6]], front: LEAF }
};
function ground(c, L) {
  const { W, H } = L, k = L.kerb, xl = L.Xl, N = .9; const hy = cam.hy;
  fillp(c, q3([-60, 0, 90], [60, 0, 90], [60, 0, N], [-60, 0, N]), lin(c, 0, hy, 0, H, '#ffd9a0', [.07, '#eeb287'], [.22, '#b67f7e'], [.55, '#7e5a78'], '#5a3f68'));
  // road surface
  const road = q3([xl + 1, 0, 90], [k, 0, 90], [k, 0, N], [xl + 1, 0, N]); c.save(); c.clip(road); c.fillStyle = lin(c, 0, hy, 0, H, '#ffdca6', [.06, '#e9a97e'], [.2, '#a3707a'], [.5, '#6b4a70'], '#483258'); c.fillRect(-40, hy - 4, W + 80, H);
  const r = rng(5); for (let i = 0; i < 260; i++) { const Z = 1.6 + Math.pow(r(), 2) * 30, p = P3(lerp(xl, k, r()), 0, Z), s = sc(Z) * (.08 + r() * .4); fillp(c, ell(p[0], p[1], s, s * .1), r() < .5 ? 'rgba(255,214,160,.10)' : 'rgba(50,22,70,.13)'); } c.restore();
  // pavement slabs
  const pv = q3([k, .0, 90], [L.Xr, 0, 90], [L.Xr, 0, N], [k, 0, N]); fillp(c, pv, lin(c, 0, hy, 0, H, '#ffe6b8', [.08, '#f2c092'], [.25, '#c4938c'], [.6, '#94708a'], '#6e5078')); c.save(); c.clip(pv);
  for (let z = 1.2, i = 0; z < 34; z += .62, i++) for (let j = 0; j < 7; j++) { const x = k + .22 + j * .62 + (i % 2) * .3; const q = q3([x + .02, 0, z + .02], [x + .6, 0, z + .02], [x + .6, 0, z + .6], [x + .02, 0, z + .6]); c.globalAlpha = .2 * r(); fillp(c, q, r() < .5 ? '#ffdca8' : '#4a2a62'); c.globalAlpha = clamp(.5 - z * .02); line(c, q, 'rgba(70,40,80,.5)', Math.max(.4, sc(z) * .008)); c.globalAlpha = 1; } c.restore();
  // sunlight falling through the gaps on the left, raking toward us
  [[4.2, 5.6], [8.5, 10.6], [14, 17], [21, 27]].forEach(([a, b], i) => { const p = q3([xl, 0, b + 3], [L.Xr, 0, b - 2.2], [L.Xr, 0, a - 1.6], [xl, 0, a + 2]); c.save(); c.globalCompositeOperation = 'soft-light'; soft(c, p, `rgba(255,214,120,${.95 - i * .1})`, 5); c.restore(); soft(c, p, `rgba(255,190,104,${.34 - i * .03})`, 6); });
  // kerb blocks
  for (let z = 1.1, i = 0; z < 60; z += .9, i++) { const cc = i % 2 ? '#fff1d6' : '#3f2c52'; fillp(c, q3([k, .13, z], [k + .2, .13, z], [k + .2, .13, z + .9], [k, .13, z + .9]), hz(i % 2 ? '#ffe9c4' : '#6b4d74', z)); fillp(c, wallR(k, z, z + .9, 0, .13), hz(shaded(cc, .3), z)); }
  { const a = P3(k, .13, 1), b = P3(k, .13, 60); line(c, S(`M${a}L${b}`), 'rgba(255,232,170,.6)', 1); }
}
function puddle(c, X, Z, w, d) { const p = P3(X, 0, Z), s = sc(Z), R = rng(8), pt = k => { const o = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, q = .8 + .22 * Math.sin(a * 3 + 1) + .1 * Math.sin(a * 5); o.push([p[0] + Math.cos(a) * w * s * q * k, p[1] + Math.sin(a) * d * s * .34 * (k > 1 ? k * 1.12 : k)  * (.85 + .2 * Math.cos(a * 2 + .6))]); } return blob(o); };
  soft(c, pt(1.12), 'rgba(40,18,66,.6)', s * .03); const q = pt(1); fillp(c, q, lin(c, 0, p[1] - d * s * .34, 0, p[1] + d * s * .34, '#fbd49a', [.35, '#e2a08c'], '#8a78a8')); c.save(); c.clip(q); for (let i = 0; i < 9; i++) fillp(c, ell(p[0] + (R() - .5) * w * s * 1.6, p[1] + (R() - .5) * d * s * .5, s * (.06 + R() * .14), s * .006), 'rgba(255,248,214,.6)'); c.restore(); inner(c, q, 'rgba(50,24,80,.7)', s * .02, 0, s * .025); }
function street(c, L) {
  const { W, H } = L, tall = H > W, l = L.Xl, r = L.Xr;
  sky(c, W, H, L.sun);
  // where the road bends: far flats
  if (tall) { block(c, -9.5, -3.2, 7.2, 58, '#c78a8a', { roof: [['tank', 2, '#3f6a9a']] }); block(c, -1.8, 8, 15, 60, '#d9a08a', { bal: 1, roof: [['tank', 2.5], ['tank', 5, '#3f6a9a'], ['dish', 7.5]] }); block(c, 2, 11, 11.5, 46, '#a8a0b8', { bal: 1, roof: [['dish', 1.5], ['tank', 3.4]] }); }
  else { block(c, -14, -5, 6.5, 60, '#c78a8a', { roof: [['tank', 5, '#3f6a9a']] }); block(c, -3, 6, 11.8, 58, '#d9a08a', { bal: 1, roof: [['tank', 2], ['tank', 4.5, '#3f6a9a'], ['dish', 7.5]] }); block(c, 5, 14, 9.6, 48, '#a8a0b8', { bal: 1, roof: [['dish', 1.5], ['tank', 3.4]] }); }
  c.fillStyle = rad(c, L.sun[0], cam.hy - 10, Math.max(W, H) * .32, 'rgba(255,232,170,.75)', [.4, 'rgba(255,208,140,.35)'], 'rgba(255,200,140,0)'); c.fillRect(0, 0, W, H);
  ground(c, L);
  building(c, { s: 1, X: r + .5, z0: 31, z1: 44, floors: 3, col: '#c9a07a', shops: [], roof: [['tank', 1, 33]], shadeY: 2.6 });
  building(c, { s: -1, X: l, z0: 30, z1: 46, floors: 2, col: '#b58a90', roof: [['tank', 1.2, 33, '#3f6a9a']] });
  wires(c, [l + 1, 30], [l + 1, 60]); pole(c, l + 1, 30);
  building(c, { s: 1, X: r - .1, z0: 20.5, z1: 30, floors: 4, col: '#7fa6a4', trim: '#fff0d8', balc: [[1, 21.5, 24.5, 4], [2, 21.5, 24.5, 9], [3, 21.5, 24.5], [2, 26, 28.5]], shops: [[22, 25, 'goods', ['#d8503f', '#fbf0dc']]], roof: [['tank', 1.2, 22], ['dish', .5, 21]], shadeY: 4.2 });
  building(c, { s: -1, X: l - .3, z0: 17.5, z1: 28, floors: 3, col: '#c4766a', balc: [[1, 18.5, 21.5, 5], [2, 18.5, 21.5]], roof: [['tank', 1.2, 19.5], ['dish', .6, 18]] });
  passer(c, r - .9, 19, { skirt: 1, top: '#f0b43c', bot: '#7c2c5c', load: 1, scarf: '#e8553a' }); passer(c, l + 1.6, 22, { top: '#fbf0dc', bot: '#3a4a7a', flip: 1 });
  passer(c, tall ? -.2 : -1.6, 17, { moto: 1, top: '#4f9a78' }); keke(c, L.keke[0] - 1.6, L.keke[1]);
  if (tall) {
    building(c, { s: -1, X: l, z0: 9.6, z1: 16.5, floors: 3, col: '#6f8fa6', trim: '#f6e6cc', balc: [[1, 11, 14.5, 3], [2, 11, 14.5, 12]], shops: [[10.6, 13.6, 'goods', ['#e8a83a', '#fbf0dc']]], roof: [['tank', 1.2, 11], ['dish', .4, 13]] });
    building(c, { s: 1, X: r, z0: 7.4, z1: 19, floors: 4, col: '#e2a25e', trim: '#fff0d8', balc: [[1, 9, 12.6, 7], [2, 9, 12.6, 15], [3, 9, 12.6], [1, 14.4, 17.4, 11], [2, 14.4, 17.4, 2], [3, 14.4, 17.4, 21]], shops: [[8.2, 12.4, 'cloth', ['#1f8f88', '#fbf0dc']], [14, 17.4, 'goods', ['#d8503f', '#fbf0dc']]], shadeY: 3.8 });
    pole(c, l + 1.1, 12.5, 7.6, 1); wires(c, [l + 1.1, 12.5], [l + 1, 30]); wires(c, [l + 1.4, 1.8], [l + 1.1, 12.5], 7.6);
    umbrella(c, -3.0, 15.4, 1.3, 2.5, ['#d8432f', '#fbeed6', '#2b6fa8', '#fbeed6', '#f0b43c'], -.2);
    sign(c, r - .75, 3.75, 9.2, 1.35, .62, 'ASO', '#1f6d8a', '#fff3d6', '#c23a2f', 1);
  } else {
    building(c, { s: -1, X: l, z0: 5.2, z1: 15.5, floors: 3, col: '#6f8fa6', trim: '#f6e6cc', balc: [[1, 7.4, 10.6, 3], [2, 11, 14.5, 12]], shops: [[5.8, 8.6, 'goods', ['#e8a83a', '#fbf0dc']], [10, 13, 'goods', ['#d8503f', '#fbf0dc']]], roof: [['tank', 1.2, 11]] });
    building(c, { s: 1, X: r, z0: 3.2, z1: 19, floors: 4, col: '#e2a25e', trim: '#fff0d8', balc: [[1, 5, 8.4, 7], [1, 10.4, 14, 11], [2, 10.4, 14, 2]], shops: [[4.6, 8.4, 'cloth', ['#1f8f88', '#fbf0dc']], [10.4, 14, 'goods', ['#d8503f', '#fbf0dc']]], shadeY: 3.8 });
    pole(c, l + 1.1, 12.5, 7.6, 1); wires(c, [l + 1.1, 12.5], [l + 1, 30]); wires(c, [l + 1.4, 1.8], [l + 1.1, 12.5], 7.6);
    passer(c, -4.35, 7.1, { skirt: 1, top: '#f0b43c', bot: '#7c2c5c', scarf: '#1f9e8f', arm: 'up', yaw: .2 }); stall(c, -4.6, 6.4, 2.3); umbrella(c, -4.7, 6.7, 1.55, 2.5, ['#d8432f', '#fbeed6', '#2b6fa8', '#fbeed6', '#f0b43c'], -.2);
    sign(c, r - 1.2, 3.4, 7.2, 1.4, .62, 'ASO', '#1f6d8a', '#fff3d6', '#c23a2f', 1);
    puddle(c, -1.5, 3.9, .7, .45);
  }
  if (tall) { plant(c, r - .35, 7.7, 1); plant(c, r - .4, 13.4, 3); plant(c, l + .4, 9.9, 5); hen(c, -1.12, 4.3, .92); hen(c, .3, 3.3, .3, 1); hen(c, .1, 2.95, .3, 1); }
  else { tailor(c, 4.2, 4.15); plant(c, r - .4, 9.6, 1); plant(c, r - .32, 3.75, 6, 1); hen(c, -2.35, 3.15); hen(c, -1.75, 3.0, .34, 1); hen(c, -1.5, 3.25, .34, 1); hen(c, -1.95, 3.42, .34, 1); }
  // shafts of dusty light slipping over the roofs on the left: soft-edged, felt more than seen
  { const g = mk(W, H), q = g.getContext('2d'), [sx, sy] = L.sun, R = Math.max(W, H) * 1.05, p = t => [sx + Math.cos(t) * R, sy + Math.sin(t) * R];
    [[.34, .045], [.50, .03], [.66, .06], [.86, .04]].forEach(([a, w], i) => { soft(q, poly([[sx, sy], p(a - w), p(a + w)]), `rgba(255,216,140,${i % 2 ? .3 : .42})`, 7); });
    q.globalCompositeOperation = 'destination-in'; q.fillStyle = rad(q, sx, sy, R * .72, 'rgba(0,0,0,0)', [.12, 'rgba(0,0,0,.2)'], [.4, 'rgba(0,0,0,.75)'], 'rgba(0,0,0,0)'); q.fillRect(0, 0, W, H); c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = .62; c.drawImage(g, 0, 0); c.restore(); }
  { const g = rad(c, W * .52, H * .56, Math.hypot(W, H) * .62, 'rgba(50,20,80,0)', [.62, 'rgba(50,20,80,0)'], 'rgba(50,20,80,.38)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  // a few leaves down from the almond tree
  L.leaves.forEach(([x, y, a, k], i) => { soft(c, ell(x + 3 * k, y + 2 * k, 8 * k, 2.2 * k, a * .3), 'rgba(36,12,60,.6)', 1.5); at(c, x, y, a, k, k * .55, g => { form(g, blob([[-10, 0, 1], [-4, -5], [4, -4.5], [11, 0, 1], [4, 4.5], [-4, 5]]), ['#e08a34', '#c9502f', '#8a9a3a'][i % 3], { d: 2.5, ra: .9, rw: 1 }); line(g, S('M-13 1H9'), 'rgba(90,30,40,.5)', .8); }); });
  // long shadows reaching toward us
  [[L.kid, .85], [L.gran, 1]].forEach(([p, m]) => { const s = p[2]; soft(c, blob([[p[0] - 40 * s, p[1] - 14 * s], [p[0] + 30 * s, p[1] - 16 * s], [p[0] + 250 * s * m, p[1] + 170 * s], [p[0] + 90 * s, p[1] + 200 * s]]), 'rgba(44,18,76,.62)', 6 * s); soft(c, ell(p[0], p[1] - 4 * s, 52 * s, 9 * s), 'rgba(30,8,56,.75)', 4 * s); });
}
const LITE = { d: 20, b: 22, sa: .34, wash: .26, ra: .85, rw: 2, rb: 1.1 };
/* the stage: one still painting, a few small moving sheets above it. Motion is CSS transforms only. */
function stage(el, L) {
  const vw = innerWidth, vh = innerHeight, S0 = Math.max(vw / L.W, vh / L.H), D = Math.min(devicePixelRatio || 1, 2), ox = (vw - L.W * S0) / 2, oy = (vh - L.H * S0) * .97; el.textContent = '';
  cam = L.cam;
  const layer = (x, y, w, h, draw, cls = '', st = '') => { const k = mk(w * S0 * D, h * S0 * D), c = k.getContext('2d'); c.scale(S0 * D, S0 * D); c.translate(-x, -y); draw(c); k.className = cls; k.style.cssText = `left:${ox + x * S0}px;top:${oy + y * S0}px;width:${w * S0}px;height:${h * S0}px;${st}`; el.append(k); return k; };
  layer(0, 0, L.W, L.H, c => { street(c, L); grain(c, .2); });
  { const [X, Z] = L.danfo, a = P3(X - 1.4, 3, Z), b = P3(X + 2.6, -.2, Z); layer(a[0], a[1], b[0] - a[0], b[1] - a[1], c => { danfo(c, X, Z, { conductor: 1 }); grain(c, .18, 1); }, 'idle'); }
  birds(el, L, S0, ox, oy); for (let i = 0, r = rng(3); i < 9; i++) { const d = document.createElement('i'); d.className = 'mote'; d.style.cssText = `left:${15 + r() * 75}%;top:${38 + r() * 40}%;animation-delay:${-r() * 9}s;animation-duration:${7 + r() * 6}s`; el.append(d); }
  { const n = L.lamp, p = P3(...n), r = sc(n[2]) * .5; layer(p[0] - r, p[1] - r, r * 2, r * 2, c => { c.fillStyle = rad(c, p[0], p[1], r, 'rgba(255,226,140,.8)', [.35, 'rgba(255,196,96,.28)'], 'rgba(255,180,90,0)'); c.fillRect(p[0] - r, p[1] - r, r * 2, r * 2); }, 'lamp'); }
  const [kx, ky, ks] = L.kid, [gx, gy, gs] = L.gran, x0 = kx - 110 * ks, x1 = gx + 190 * gs, y0 = gy - 440 * gs;
  layer(x0, y0, x1 - x0, gy + 30 * gs - y0, c => {
    at(c, kx, ky, 0, ks, ks, g => lit(g, [-240, -340, 480, 380], z => kidBody(z, PAIR.kid), LITE));
    at(c, gx, gy, 0, gs, gs, g => lit(g, [-240, -450, 480, 490], z => granBody(z, PAIR.gran), LITE)); grain(c, .18, 1); }, 'breathe');
  const hd = (p, box, fn, J, cls, nx, ny) => { const [x, y, k] = p, X = x + box[0] * k, Y = y + box[1] * k, st = `transform-origin:${(nx - box[0]) / box[2] * 100}% ${(ny - box[1]) / box[3] * 100}%;`; const pt = o => c => { at(c, x, y, 0, k, k, g => lit(g, box, z => fn(z, J, o), { sa: 0, wash: .2, d: 16, ra: .5, rw: 1.6, rb: 1 })); grain(c, .18, 1); };
    layer(X, Y, box[2] * k, box[3] * k, pt(), cls, st); layer(X, Y, box[2] * k, box[3] * k, pt({ eye: 'closed' }), cls + ' blink', st); };
  hd(L.gran, [-190, -760, 380, 370], granHead, PAIR.gran, 'nodg', 0, -420); hd(L.kid, [-120, -500, 250, 260], kidHead, PAIR.kid, 'nodk', 0, -280);
  L.front && L.front(layer, L);
}
function birds(el, L, s, ox, oy) { L.birds.forEach(([x, y, k], i) => { const d = document.createElement('div'); d.className = 'bird'; d.style.cssText = `left:${ox + x * s}px;top:${oy + y * s}px;--k:${k * s};animation-delay:${-i * 5.3}s`; d.innerHTML = '<svg width="26" height="14" viewBox="-13 -8 26 14"><path class="wing" d="M0 0Q-5 -7 -12 -4Q-6 -3 0 2Q6 -3 12 -4Q5 -7 0 0Z" fill="#4a3358"/></svg>'; el.append(d); }); }
