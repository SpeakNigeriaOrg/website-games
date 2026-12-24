/* faces.js: skin, eyes, mouths, hair. Head space: skull about 200 tall, centred on 0,0. */
'use strict';
const SKIN = {
  kid:   { b: '#9a5a36', l: '#c98652', s: '#6b3226', d: '#3f1a1c', blush: '#d0533c', lip: '#8d3f38', lipL: '#c56a5a', palm: '#d79a78' },
  gran:  { b: '#87492d', l: '#b97548', s: '#5a2822', d: '#351519', blush: '#bd4a3a', lip: '#7a3231', lipL: '#a9544a', palm: '#c98d6c' },
  dad:   { b: '#6a3a28', l: '#9c603f', s: '#44201f', d: '#27101a', blush: '#9c3c34', lip: '#5e2a2b', lipL: '#98534b', palm: '#bd8468' },
  trader:{ b: '#b06f42', l: '#dc9f66', s: '#7c402c', d: '#4a2020', blush: '#dd6447', lip: '#a0443f', lipL: '#d57a68', palm: '#e2ab86' },
  boy:   { b: '#7a4329', l: '#ad6b43', s: '#51251f', d: '#2f1319', blush: '#b0473a', lip: '#6e2f2d', lipL: '#a4564b', palm: '#c58a6a' }
};
/* map a face point through a turned head */
function turner(yaw = 0, pitch = 0) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  return (x, y, out = 1) => { const z = Math.sqrt(Math.max(.02, 1 - (x / 112) ** 2 - (y / 125) ** 2)) * 96 * out, X = x * cy + z * sy, Z = z * cy - x * sy; return [X, y * cp + Z * sp, clamp(Z / z, .25, 1.15)]; };
}
/* one eye, 100-unit head. k = 1 right of face on screen, -1 left */
function eye(c, sk, o, k) {
  const w = o.ew, h = o.eh * o.open;
  if (o.eye === 'happy' || o.eye === 'closed' || h < 3) {
    const u = o.eye === 'happy' ? -1 : 1, b = o.eye === 'happy' ? 11 : 5;
    fillp(c, tube([[-w * .98, 3 * -u, 1.2], [-w * .5, u * b * .75 + 1, 3.2], [0, u * b + 1, 4], [w * .5, u * b * .75 + 1, 3.4], [w * 1.0, 3 * -u, 1.4]]), sk.d);
    if (o.lash) [-1, 1].forEach(j => { if (j === k) { line(c, S(`M${j * w * .8} ${u * 5}q${j * 6} ${u * 1 - 2} ${j * 10} ${-5}`), sk.d, 2.4); line(c, S(`M${j * w * .95} 0q${j * 5} 0 ${j * 9} ${-2}`), sk.d, 2.2); } });
    if (u < 0) line(c, S(`M${-w * .6} 9Q0 13 ${w * .6} 9`), rgba(sk.s, .55), 2); else line(c, S(`M${-w * .8} -9Q0 -14 ${w * .8} -9`), rgba(sk.s, .6), 2);
    return;
  }
  const up = -h * 1.05, dn = h * .92, sh = blob([[-k * w * .98, h * .22, 1], [-k * w * .55, up * .72], [0, up], [k * w * .62, up * .78], [k * w * 1.05, -h * .08, 1], [k * w * .62, dn * .72], [0, dn], [-k * w * .6, dn * .7]]);
  soft(c, ell(0, -h * .2, w * 1.1, h * 1.1), rgba(sk.d, .35), 5);
  fillp(c, sh, '#fbf1e2');
  c.save(); c.clip(sh);
  const gx = o.gaze[0] * w * .42, gy = o.gaze[1] * h * .4, r = o.iris;
  fillp(c, ell(gx, gy, r, r), rad(c, gx, gy + r * .5, r * 1.3, '#8a4a22', [.45, '#5a2a16'], '#1d0a0c'));
  line(c, ell(gx, gy, r - .8), 'rgba(20,6,10,.8)', 1.8);
  fillp(c, ell(gx, gy, r * .5), '#140609');
  fillp(c, blob([[gx - r * .72, gy + r * .25], [gx, gy + r * .86], [gx + r * .72, gy + r * .25], [gx, gy + r * .58]]), 'rgba(214,128,62,.55)');
  c.fillStyle = 'rgba(60,20,50,.30)'; soft(c, blob([[-w * 1.4, -h * 2.2], [w * 1.4, -h * 2.2], [w * 1.3, -h * .55], [0, up * .55], [-w * 1.3, -h * .5]]), 'rgba(50,14,40,.6)', 2.5);
  fillp(c, ell(gx - r * .34, gy - r * .4, r * .32, r * .36), '#fffaf0'); fillp(c, ell(gx + r * .4, gy + r * .36, r * .14), 'rgba(255,244,220,.85)');
  c.restore();
  fillp(c, tube([[-k * w * 1.02, h * .3, 1], [-k * w * .55, up * .78, 2.6], [0, up, 3.8], [k * w * .64, up * .8, 4], [k * w * 1.12, -h * .16, 2.2]]), sk.d);
  if (o.lash) { line(c, S(`M${k * w * .98} ${-h * .3}q${k * 5} -2 ${k * 9} -7`), sk.d, 2.6); line(c, S(`M${k * w * .74} ${up * .72}q${k * 4} -4 ${k * 6} -9`), sk.d, 2.2); }
  line(c, S(`M${-k * w * .7} ${dn * .86}Q0 ${dn * 1.18} ${k * w * .8} ${dn * .66}`), rgba(sk.d, .55), 1.5);
  line(c, S(`M${-k * w * .75} ${up - 3}Q${k * 2} ${up - 10} ${k * w * .95} ${up * .75 - 5}`), rgba(sk.s, .75), 2);
}
function mouth(c, sk, kind, m = 1) {
  c.save(); c.scale(m, m);
  const lipU = q => fillp(c, q, lin(c, 0, -10, 0, 8, sk.lip, mix(sk.lip, sk.d, .3))), lipL = q => { fillp(c, q, sk.lipL); };
  if (kind === 'grin' || kind === 'laugh') {
    const D = kind === 'laugh' ? 34 : 25, op = blob([[-31, -7, 1], [-15, -3.5], [0, -2.5], [15, -3.5], [31, -7, 1], [23, D * .62], [0, D], [-23, D * .62]]);
    lipL(tube([[-31, -5, 1.4], [-21, D * .7, 4], [0, D + 2, 5.6], [21, D * .7, 4], [31, -5, 1.4]]));
    fillp(c, op, '#43101d'); c.save(); c.clip(op);
    fillp(c, blob([[-18, D], [-12, D * .62], [0, D * .72], [12, D * .62], [18, D], [0, D + 10]]), '#d5615a');
    fillp(c, blob([[-32, -12], [32, -12], [24, 7], [0, 10], [-24, 7]]), lin(c, 0, -6, 0, 9, '#e9dccb', '#fffaf0'));
    if (kind === 'grin' && sk === SKIN.kid) { fillp(c, rrect(2, -8, 9, 20, 2), '#43101d'); line(c, S('M-8 -6V9'), 'rgba(150,110,100,.4)', 1); } else line(c, S('M0 -6V10M-10 -6V9M10 -6V9'), 'rgba(150,110,100,.35)', 1);
    c.restore();
    lipU(tube([[-33, -8.5, 1.2], [-16, -7, 3.4], [-5, -7.6, 4], [0, -5.6, 3.2], [5, -7.6, 4], [16, -7, 3.4], [33, -8.5, 1.2]]));
    fillp(c, ell(-6, D + 1.4, 7, 1.8), 'rgba(255,220,190,.45)');
    line(c, S('M-37 -14q-3 5 1 9M37 -14q3 5 -1 9'), rgba(sk.d, .5), 2.4);
  } else if (kind === 'o') {
    lipU(ell(0, 6, 15, 18)); lipL(blob([[-14, 9], [0, 25], [14, 9], [0, 17]])); fillp(c, ell(0, 6, 9.5, 12.5), '#43101d'); fillp(c, ell(0, 14, 6, 4), '#c9554f'); fillp(c, ell(-3, 21.5, 4, 1.3), 'rgba(255,220,190,.5)');
  } else if (kind === 'sad') {
    lipL(blob([[-19, 11, 1], [-9, 5], [0, 4], [9, 5], [19, 11, 1], [9, 15], [0, 16.5], [-9, 15]])); lipU(blob([[-22, 12, 1], [-9, 1], [0, 1], [9, 1], [22, 12, 1], [9, 6.5], [0, 5], [-9, 6.5]]));
    line(c, S('M-22 12Q-10 4 0 4.5Q10 4 22 12'), sk.d, 2.6); line(c, S('M-9 22Q0 19 9 22'), rgba(sk.s, .7), 2.4);
  } else if (kind === 'think') {
    lipL(blob([[-13, 5, 1], [2, 5], [17, 0, 1], [8, 12], [-4, 13]])); lipU(blob([[-15, 5, 1], [-5, -3], [2, -1], [9, -5], [20, -2, 1], [6, 5]])); line(c, S('M-15 5Q4 8 20 -2'), sk.d, 2.6); line(c, S('M23 -7q4 4 1 9'), rgba(sk.d, .5), 2.2);
  } else if (kind === 'chew') {
    lipL(blob([[-13, 3, 1], [0, 6], [13, 3, 1], [0, 13]])); lipU(blob([[-15, 3, 1], [-6, -4], [0, -2], [6, -4], [15, 3, 1], [0, 6]])); line(c, S('M-15 3Q0 9 15 3'), sk.d, 2.6);
  } else { // smile
    lipL(blob([[-24, -1, 1], [-12, 8], [0, 9], [12, 8], [24, -1, 1], [13, 15], [0, 19], [-13, 15]]));
    lipU(blob([[-29, -5, 1], [-12, -1], [-5, -2.5], [0, 0], [5, -2.5], [12, -1], [29, -5, 1], [13, 9], [0, 11], [-13, 9]]));
    line(c, S('M-30 -6Q-16 10 0 10Q16 10 30 -6'), sk.d, 2.8); line(c, S('M-34 -10q-1 5 4 7M34 -10q1 5 -4 7'), rgba(sk.d, .45), 2.4);
    fillp(c, ell(-5, 14, 7, 1.8), 'rgba(255,220,190,.4)');
  }
  c.restore();
}
const FACES = {
  kid:    { ew: 22, eh: 21, iris: 17, ex: 41, ey: 10, by: -29, bw: 5, nose: 15, ny: 40, my: 66, ms: .92, lash: 1, skull: [[0, -100], [58, -86], [93, -36], [95, 14], [86, 54], [58, 85], [22, 99], [0, 101]] },
  boy:    { ew: 21, eh: 19, iris: 16, ex: 41, ey: 10, by: -28, bw: 6, nose: 17, ny: 41, my: 67, ms: .92, lash: 0, skull: [[0, -100], [58, -86], [92, -36], [94, 14], [84, 54], [56, 86], [22, 100], [0, 102]] },
  gran:   { ew: 19, eh: 14, iris: 13, ex: 39, ey: 0, by: -31, bw: 4.2, nose: 21, ny: 38, my: 67, ms: 1, lash: 0, skull: [[0, -102], [56, -88], [88, -40], [89, 10], [85, 52], [62, 88], [24, 106], [0, 108]] },
  trader: { ew: 20, eh: 16, iris: 14, ex: 40, ey: 1, by: -30, bw: 4.4, nose: 20, ny: 37, my: 66, ms: 1.05, lash: 1, skull: [[0, -100], [56, -86], [89, -38], [93, 10], [90, 52], [66, 87], [26, 103], [0, 105]] },
  dad:    { ew: 18, eh: 13, iris: 12.5, ex: 38, ey: -4, by: -30, bw: 6.6, nose: 22, ny: 34, my: 65, ms: 1.02, lash: 0, skull: [[0, -102], [54, -89], [84, -42], [86, 8], [82, 52], [62, 90], [28, 110], [0, 113]] }
};
/* Draw a head. o: yaw, pitch, gaze, eye, open, brow [innerLift, outerLift], mouth, hair */
function head(c, who, o = {}) {
  const sk = SKIN[who], F = FACES[who]; o = { ...F, yaw: 0, pitch: 0, gaze: [0, 0], eye: 'open', open: 1, brow: [0, 0], mouth: 'smile', ...o };
  const m = turner(o.yaw, o.pitch), sy = Math.sin(o.yaw), HR = HAIR[who];
  HR.back && HR.back(c, sk, o, m);
  lit(c, [-150, -165, 300, 310], g => {
    // ears
    const earAt = k => { const v = k * sy, ex = v < 0 ? k * (92 + v * 40) : k * 90; if (v > .2) return; const e = blob([[ex - k * 6, -14], [ex + k * 9, -20], [ex + k * 15, -4], [ex + k * 9, 16], [ex + k * 1, 28], [ex - k * 6, 18]]); form(g, e, sk.b, { d: 4 }); line(g, S(`M${ex + k * 8} -11q${k * 2} 10 ${-k * 5} 20`), rgba(sk.d, .55), 3); if (o.studs) { fillp(g, ell(ex + k * 3, 30, 4.4), '#e9a92c'); fillp(g, ell(ex + k * 2, 28.6, 1.6), '#fff3c4'); } };
    [-1, 1].forEach(k => k * sy > -.12 && earAt(k));
    const pts = F.skull, full = pts.concat(pts.slice(1, -1).reverse().map(p => [-p[0], p[1]])).map(([x, y]) => [x + (y > 0 ? sy * y * .22 : sy * 4) + (y > 10 && y < 80 ? sy * 5 : 0), y + (y > 60 ? o.pitch * 8 : 0)]);
    const skull = blob(full);
    fillp(g, skull, lin(g, -70, -90, 60, 110, mix(sk.b, sk.l, .5), [.45, sk.b], mix(sk.b, sk.s, .5)));
    g.save(); g.clip(skull);
    const P = (x, y, e) => m(x, y, e), sp = (x, y, r, col, a, b) => { const p = P(x, y); soft(g, ell(p[0], p[1], r * p[2], r), rgba(col, a), b); };
    sp(0, -46, 44, sk.l, .55, 16); sp(-44, 38, 22, sk.l, .42, 10); sp(44, 38, 22, sk.l, .3, 10);        // forehead, cheeks
    sp(-56, 46, 20, sk.blush, .42, 10); sp(56, 46, 20, sk.blush, .42, 10);                              // blood under the skin
    sp(0, 96, 24, sk.s, .35, 9); [-1, 1].forEach(k => sp(k * F.ex, F.ey - 6, 24, sk.s, .28, 7));        // sockets, chin
    HR.under && HR.under(g, sk, o, m);
    if (who === 'gran') { // lines earned by laughing
      const w = (a, b, d, al = .5, lw = 2.2) => { const A = P(...a), B = P(...b), D = P(...d); line(g, S(`M${A[0]} ${A[1]}Q${B[0]} ${B[1]} ${D[0]} ${D[1]}`), rgba(sk.d, al), lw); };
      [-1, 1].forEach(k => { w([k * 25, 36], [k * 46, 46], [k * 45, 74], .5, 2.8); w([k * 62, -3], [k * 72, -8], [k * 80, -9], .38, 1.8); w([k * 63, 3], [k * 73, 4], [k * 80, 8], .38, 1.8); w([k * 24, 18], [k * 38, 25], [k * 54, 17], .34, 1.8); });
      w([-34, -56], [0, -62], [34, -56], .26, 2); w([-26, -47], [0, -52], [26, -47], .22, 1.8);
    }
    g.restore();
    // nose: plane, wings, nostrils, light on the tip
    const n = P(0, F.ny, 1.13), b0 = P(0, F.ey - 4, .98), W = F.nose, sd = sy * 6;
    soft(g, blob([[b0[0] + 5, b0[1]], [n[0] + 9 + sd, n[1] - 10], [n[0] + W + 2, n[1] + 6], [n[0], n[1] + 9]]), rgba(sk.s, .55), 3.5);
    soft(g, ell(n[0], n[1] + 9, W * .95, 4.5), rgba(sk.d, .5), 3);
    fillp(g, blob([[n[0] - W, n[1] + 3], [n[0] - W * .72, n[1] - 7], [n[0], n[1] - 13], [n[0] + W * .72, n[1] - 7], [n[0] + W, n[1] + 3], [n[0] + W * .6, n[1] + 9], [n[0], n[1] + 11], [n[0] - W * .6, n[1] + 9]]), rad(g, n[0] - 4, n[1] - 5, W * 1.25, mix(sk.b, sk.l, .62), [.55, sk.b], mix(sk.b, sk.s, .55)));
    [-1, 1].forEach(k => { fillp(g, ell(n[0] + k * W * .48, n[1] + 6.4, W * .25, 2.9, k * -.25), sk.d); line(g, S(`M${n[0] + k * W * .98} ${n[1] - 3}q${k * 4} 7 ${-k * 4} 11`), rgba(sk.d, .5), 2); });
    soft(g, ell(n[0] - 4, n[1] - 6, 5, 3.6), 'rgba(255,226,186,.75)', 1.8); soft(g, blob([[b0[0] - 3, b0[1]], [b0[0] + 1, b0[1]], [n[0] - 2, n[1] - 14], [n[0] - 6, n[1] - 14]]), rgba(sk.l, .8), 2.5);
    // eyes and brows
    [-1, 1].forEach(k => {
      const e = P(k * F.ex, F.ey), q = clamp(e[2], .45, 1); at(g, e[0], e[1], k * -.03, q, 1, h => eye(h, sk, o, k));
      const bi = P(k * 20, F.by - 4 - o.brow[0]), bm = P(k * 43, F.by - 8 - (o.brow[0] + o.brow[1]) * .55), bo = P(k * 66, F.by + 2 - o.brow[1]);
      fillp(g, tube([[bi[0], bi[1], F.bw * .7], [bm[0], bm[1], F.bw], [bo[0], bo[1], F.bw * .35]]), who === 'gran' ? '#6e5a58' : mix(sk.d, '#120509', .5));
    });
    const mo = P(0, F.my, 1.02); at(g, mo[0], mo[1], 0, mo[2] * 1, 1, h => mouth(h, sk, o.mouth, F.ms));
    HR.front && HR.front(g, sk, o, m);
    [-1, 1].forEach(k => k * sy <= -.12 && earAt(k));
  }, { d: 13, b: 14, sa: .42, sh: mix(sk.d, '#2a1650', .45), ra: o.rim ?? .85, rw: 2.6, rb: 1.6 });
  HR.top && HR.top(c, sk, o, m);
}
/* ---- hair ---- */
const INK = '#1a0d18', HI = '#5a3c48';
/* a plait lying on the scalp or hanging: overlapping lobes along a curve */
function plait(c, pts, o = {}) {
  const s = sample(pts, 10), col = o.col || INK, hi = o.hi || HI;
  fillp(c, tube(pts.map(p => [p[0], p[1], p[2] * .95]), 10), col);
  let acc = 0; for (let i = 1; i < s.length; i++) { const a = s[i - 1], b = s[i]; acc += Math.hypot(b[0] - a[0], b[1] - a[1]); const st = b[2] * 1.15; if (acc >= st) { acc = 0; const an = Math.atan2(b[1] - a[1], b[0] - a[0]);
    [-1, 1].forEach(k => { const x = b[0] + b[3] * k * b[2] * .42, y = b[1] + b[4] * k * b[2] * .42; fillp(c, ell(x, y, b[2] * .78, b[2] * .48, an - k * .62), col); line(c, (() => { const q = new Path2D(); q.ellipse(x, y, b[2] * .56, b[2] * .28, an - k * .62, Math.PI * 1.05, Math.PI * 1.9); return q; })(), rgba(hi, k > 0 ? .85 : .6), Math.max(.5, b[2] * .17)); }); } }
}
/* coiled hair mass: a soft-edged cloud of small curls, brighter toward the light */
function afro(c, x, y, r, seed, o = {}) {
  const R = rng(seed), n = Math.round(r * 1.1); const edge = [];
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; edge.push([x + Math.cos(a) * r * (.97 + R() * .08) * (o.sx || 1), y + Math.sin(a) * r * (.95 + R() * .08)]); }
  const p = blob(edge); fillp(c, p, rad(c, x - r * .3, y - r * .35, r * 1.5, '#4a2e38', [.5, '#26141f'], '#140914'));
  c.lineCap = 'round';
  for (let i = 0; i < n * 5; i++) { const a = R() * TAU, d = Math.sqrt(R()) * r * 1.0, u = x + Math.cos(a) * d * (o.sx || 1), v = y + Math.sin(a) * d, li = clamp(.5 - (Math.cos(a) * .6 + Math.sin(a) * .7) * d / r * .75), q = r * .035 * (.8 + R()); c.strokeStyle = R() < .5 ? `rgba(18,8,18,.75)` : rgba(mix('#4b303c', '#d08e5c', li * li), .3 + li * .5); c.lineWidth = r * .028; c.beginPath(); c.arc(u, v, q * 1.5, R() * 6, R() * 6 + 3.6); c.stroke(); }
}
const HAIR = {
  /* girl: all-back cornrows gathered in two puffs with red ribbons */
  kid: {
    back(c, sk, o, m) { },
    front(g, sk, o, m) {
      const sy = Math.sin(o.yaw), hl = [[-93, 4], [-84, -26], [-62, -50], [-30, -61], [0, -64], [30, -61], [62, -50], [84, -26], [93, 4]].map(p => { const q = m(p[0] * .97, p[1]); return [clamp(q[0], -96, 96), q[1]]; });
      const cap = blob([...hl, ...(sy < -.12 ? [[99, 10]] : []), [101, -30], [84, -78], [44, -106], [0, -112], [-44, -106], [-84, -78], [-101, -30], ...(sy > .12 ? [[-99, 10]] : [])]);
      soft(g, blob(hl.concat([[80, -60], [-80, -60]])), rgba(sk.d, .5), 5, 0, 2);
      fillp(g, cap, lin(g, -60, -100, 60, -40, mix(sk.s, sk.d, .25), mix(sk.d, INK, .35)));
      g.save(); g.clip(cap);
      const ends = [[-58, -112], [58, -112]];
      if (Math.abs(sy) > .12) { const k = sy > 0 ? -1 : 1; [[96, 10], [96, 2], [92, -6]].forEach(([x, y], i) => plait(g, [[k * x, y, 4], [k * (100 - i * 6), y - 50, 8], [k * 62, -112, 7]])); }
      [-1, 1].forEach(k => plait(g, [[k * 5, -70, 5], [k * 9, -96, 7.4], [k * 34, -110, 7.4], [k * 60, -114, 7]].map(p => [p[0] + sy * 14, p[1], p[2]])));
      const st = [-88, -71, -53, -36, -21, -7, 7, 21, 36, 53, 71, 88];
      st.forEach((x, i) => { const y = -64 + 58 * Math.pow(Math.abs(x) / 90, 2.6), a = m(x * .97, y), e = ends[i < 6 ? 0 : 1], k = i < 6 ? -1 : 1, q = Math.abs(x) / 88, mid = [lerp(a[0], k * (13 + q * 80) + sy * 8, .62), lerp(-88, -60, q)]; const pts = [[clamp(a[0], -97, 97), a[1] + 1, 3.6], [lerp(a[0], mid[0], .45) + k * q * 3, lerp(a[1], mid[1], .5), 6.6], [mid[0], mid[1], 8], [e[0] + sy * 6, e[1], 7]]; fillp(g, tube(pts.map(p => [p[0] + 1.5, p[1] + 1.5, p[2] + 1.2])), 'rgba(12,4,14,.7)'); plait(g, pts); });
      g.restore();
      // baby hairs
      [-1, 1].forEach(k => { const a = m(k * 86, 4); line(g, S(`M${a[0]} ${a[1] - 8}q${-k * 5} 9 ${-k * 1} 18`), rgba(INK, .8), 2.4); });
    },
    back(c, sk, o) { },
    top(c, sk, o) {
      const s = Math.sin(o.yaw) * 6; [-1, 1].forEach(k => { const x = k * 66 + s, y = -116; at(c, x, y, k * .5, 1, 1, h => {
        lit(h, [-70, -100, 140, 130], g => { afro(g, 0, -30, 45, 5 + k); }, { d: 10, b: 9, sa: .5, ra: .75, rw: 3, rb: 3 });
        lit(h, [-40, -20, 80, 50], g => { [[-1, 0], [1, 0]].forEach(([z]) => { form(g, blob([[0, 8, 1], [z * 14, -3], [z * 30, -4], [z * 34, 9], [z * 27, 22], [z * 12, 17]]), '#e3402f', { d: 5 }); line(g, S(`M${z * 6} 9Q${z * 16} 5 ${z * 26} 8`), 'rgba(110,10,30,.55)', 2); }); form(g, rrect(-8, 0, 16, 17, 6), '#f0563c', { d: 3 }); }, { d: 3, ra: .6 });
      }); });
    }
  },
  boy: { front(g, sk, o, m) { shortCrop(g, sk, o, m, [[-92, -6], [-82, -34], [-66, -54], [-34, -60], [0, -62], [34, -60], [66, -54], [82, -34], [92, -6]]); } },
  /* father: skin fade, sharp line-up, full short beard */
  dad: {
    under(g, sk, o, m) {
      const B = [[-90, 4], [-86, 40], [-66, 58], [-40, 50], [-30, 52], [0, 46], [30, 52], [40, 50], [66, 58], [86, 40], [90, 4], [110, 60], [60, 125], [0, 135], [-60, 125], [-110, 60]].map(p => { const q = m(p[0], p[1]); return Math.abs(p[0]) > 80 ? [p[0] + Math.sin(o.yaw) * 14, p[1]] : [q[0], q[1]]; });
      const b = blob(B); soft(g, b, 'rgba(20,9,16,.85)', 3); g.save(); g.clip(b); const r = rng(3); for (let i = 0; i < 420; i++) { const x = (r() * 2 - 1) * 96, y = 20 + r() * 100; line(g, S(`M${x} ${y}q2 3 ${(r() - .5) * 5} 5`), r() < .5 ? 'rgba(10,4,10,.7)' : 'rgba(110,72,66,.34)', 1.3); } g.restore();
      const l = m(0, 80); soft(g, ell(l[0], l[1] + 8, 7, 5), 'rgba(16,7,14,.8)', 2);
    },
    front(g, sk, o, m) {
      shortCrop(g, sk, o, m, [[-90, 0], [-80, -14], [-78, -48], [-60, -62], [-30, -65], [0, -66], [30, -65], [60, -62], [78, -48], [80, -14], [90, 0]], 1);
    }
  },
  /* market woman: shuku, rows sweeping up into a high wrapped bun */
  trader: {
    front(g, sk, o, m) {
      const hl = [[-93, 8], [-84, -24], [-64, -48], [-32, -60], [0, -63], [32, -60], [64, -48], [84, -24], [93, 8]].map(p => { const q = m(p[0] * .97, p[1]); return [clamp(q[0], -96, 96), q[1]]; });
      const cap = blob([...hl, [100, -34], [80, -82], [44, -110], [0, -120], [-44, -110], [-80, -82], [-100, -34]]);
      soft(g, blob(hl.concat([[80, -60], [-80, -60]])), rgba(sk.d, .5), 5, 0, 2); fillp(g, cap, lin(g, -60, -100, 60, -40, sk.s, mix(sk.d, INK, .3)));
      g.save(); g.clip(cap); [-88, -74, -58, -41, -24, -8, 8, 24, 41, 58, 74, 88].forEach(x => { const y = -63 + 62 * Math.pow(Math.abs(x) / 90, 2.5), a = m(x * .97, y), q = Math.abs(x) / 88, pts = [[a[0], a[1] + 1, 2.8], [a[0] * lerp(.92, 1.03, q), lerp(a[1], -100, .42), 6], [x * lerp(.62, .72, q), lerp(-100, -92, q), 5.8], [x * .3, -126, 5]]; fillp(g, tube(pts.map(p => [p[0] + 1.2, p[1] + 1.2, p[2] + 1])), 'rgba(12,4,14,.7)'); plait(g, pts); }); g.restore();
    },
    top(c, sk, o) { lit(c, [-60, -200, 120, 100], g => {
      // plaits coiled into a bun
      fillp(g, blob([[-44, -140], [-34, -176], [0, -192], [34, -176], [44, -140], [26, -120], [-26, -120]]), INK); for (let i = 0; i < 6; i++) { const t = i / 5, y = -186 + t * 60, w = 45 * Math.sin(.55 + t * 1.75); plait(g, [[-w, y + 3, 5.4], [-w * .4, y + 9, 7.6], [w * .4, y + 6, 7.6], [w, y - 2, 5.4]]); }
      form(g, tube([[-40, -122, 8], [0, -114, 10], [40, -122, 8]]), '#1f9e8f', { d: 4 }); line(g, S('M-34 -124Q0 -112 36 -125'), 'rgba(255,214,120,.8)', 2.4); }, { d: 9, ra: .7, rw: 2.4, rb: 2 }); }
  },
  /* grandmother: silver at the temples, a tall gele in stiff coral cloth */
  gran: {
    under(g, sk, o, m) { [-1, 1].forEach(k => { const a = m(k * 86, -34), r = rng(9 + k); for (let i = 0; i < 26; i++) line(g, S(`M${a[0] + (r() - .5) * 20 - k * 4} ${a[1] - 10 + r() * 18}q${k * 5} 7 ${k * 3} 17`), rgba(mix('#c9bfc4', '#6d5a62', r()), .85), 2); }); },
    top(c, sk, o, m) { gele(c, o.gele || GELE.coral, Math.sin(o.yaw)); }
  }
};
function shortCrop(g, sk, o, m, L, sharp) {
  const hl = L.map(p => { const q = m(p[0] * .97, p[1]); return [clamp(q[0], -94, 94), q[1], sharp && Math.abs(p[0]) > 55 && Math.abs(p[0]) < 85 ? 1 : 0]; });
  const cap = blob([...hl, [97, -40], [80, -84], [44, -109], [0, -115], [-44, -109], [-80, -84], [-97, -40]]);
  g.save(); g.clip(cap); g.fillStyle = lin(g, 0, 8, 0, -50, rgba(INK, .15), [.55, rgba(INK, .85)], rgba('#22121c', 1)); g.fillRect(-120, -130, 240, 150);
  const r = rng(11); for (let i = 0; i < 900; i++) { const x = (r() * 2 - 1) * 98, y = -114 + r() * 110, li = clamp(.55 - x / 220 - (y + 60) / 160); g.strokeStyle = r() < .45 ? 'rgba(8,3,8,.6)' : rgba(mix('#3c2630', '#b27a56', li * li), .45 * clamp((10 - y) / 60)); g.lineWidth = 1.3; g.beginPath(); g.arc(x, y, 1.8 + r(), r() * 6, r() * 6 + 3); g.stroke(); } g.restore();
}
const GELE = { coral: { a: '#e4543f', b: '#f58a5c', c: '#a32743', gold: '#ffd27a' }, plum: { a: '#7d3f8f', b: '#b170b5', c: '#4c2168', gold: '#ffd27a' } };
function gele(c, G, sy) {
  const petal = (g, pts, fill, lines, d = 11) => { const p = blob(pts); form(g, p, fill, { d, b: d, sa: .5, sh: '#6d0f45', ra: .75, rw: 2.4, rb: 1.6, over: h => {
    lines.forEach(([q, w, k]) => { fold(h, q, k > 0 ? '#ffd9a8' : '#6d0f45', k > 0 ? .4 : .5, w); });
    // woven gold stripes follow the fold direction
    h.globalAlpha = .5; lines.forEach(([q], i) => { if (i % 2) return; line(h, blob(q.map(z => [z[0] + 6, z[1] + 1]), true), G.gold, 1.3); }); h.globalAlpha = 1; } }); };
  c.save(); c.translate(sy * 5, 0);
  lit(c, [-230, -320, 460, 320], g => {
    // stiff pleats fanned out from the knot, long on her right, folded short on her left
    const N = 9; for (let i = 0; i < N; i++) { const t = i / (N - 1), an = lerp(-2.86, -.62, t), L = lerp(150, 122, t) + Math.sin(t * 3.3 + .1) * 52, wd = 30 - t * 4, x = lerp(-34, 40, t), y = -88, ux = Math.cos(an), uy = Math.sin(an), nx = -uy, ny = ux, pt = (l, w) => [x + ux * l + nx * w, y + uy * l * .98 + ny * w];
      petal(g, [[...pt(0, -8), 1], pt(L * .5, -wd * .62), [...pt(L * .97, -wd), 0], [...pt(L * 1.05, -wd * .1)], [...pt(L * .98, wd * 1.05), 0], pt(L * .5, wd * .7), [...pt(0, 8), 1]], lin(g, x, y, ...pt(L, 0), G.c, [.4, G.a], [.8, mix(G.a, G.b, .55)], G.b), [[[pt(10, 4), pt(L * .5, 10), pt(L * .95, 14)], 3.4, 0], [[pt(20, -3), pt(L * .5, -8), pt(L * .93, -14)], 2.6, 1], [[pt(L * .3, 2), pt(L * .6, 1), pt(L * 1.0, 1)], 1.6, 0]], 7); }
    petal(g, [[-98, -40, 1], [-104, -78], [-78, -122], [-20, -148], [44, -140], [92, -104], [104, -60], [97, -28, 1], [62, -66], [0, -78], [-60, -64]], lin(g, -90, -140, 90, -40, G.b, [.45, G.a], G.c), [[[[-96, -58], [-40, -100], [50, -120]], 5, 0], [[[-90, -80], [-30, -118], [40, -134]], 4, 0], [[[-90, -48], [0, -92], [96, -72]], 5, 0], [[[-60, -112], [0, -132], [50, -132]], 4, 1]], 12);
    petal(g, [[97, -28, 1], [104, -62], [60, -104], [-10, -112], [-60, -92], [-40, -84], [20, -80], [70, -60]], lin(g, -50, -110, 100, -40, G.a, G.b, G.a), [[[[-50, -93], [20, -98], [96, -50]], 3.5, 0], [[[-20, -104], [40, -102], [98, -62]], 3, 1]], 7);
    // tucked knot
    petal(g, [[54, -118, 1], [44, -146], [66, -166], [96, -154], [98, -126], [80, -108]], lin(g, 44, -166, 96, -108, G.b, G.c), [[[[60, -118], [62, -142], [72, -160]], 3, 0], [[[72, -114], [84, -134], [88, -150]], 3, 0]], 6);
  }, { d: 12, b: 16, sa: .4, ra: .5, rw: 2.6, rb: 1.6 });
  c.restore();
}
