/* people.js: bodies. Units: the child stands 420 tall, feet on y=0, up is negative. */
'use strict';
const TEX = {
  gingham(c) { return cloth(c, 'gingham', 11, (g, n) => { g.fillStyle = '#fdf4e4'; g.fillRect(0, 0, n, n); g.fillStyle = 'rgba(38,112,160,.48)'; g.fillRect(0, 0, n / 2, n); g.fillRect(0, 0, n, n / 2); }, 8); },
  /* resist-dyed indigo: rings of tied dots, combed squares */
  adire(c, ang = -6, s = 58) { return cloth(c, 'adire' + s, s, (g, n) => {
    g.scale(n / 60, n / 60); g.fillStyle = '#27407f'; g.fillRect(0, 0, 60, 60); const R = rng(4); for (let i = 0; i < 40; i++) { g.fillStyle = R() < .5 ? 'rgba(18,28,84,.35)' : 'rgba(86,128,196,.28)'; g.beginPath(); g.arc(R() * 60, R() * 60, 2 + R() * 6, 0, TAU); g.fill(); }
    const W = 'rgba(224,234,246,.92)', ring = (x, y, r, k) => { g.fillStyle = W; for (let i = 0; i < k; i++) { const a = i / k * TAU + r; g.beginPath(); g.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, 1.5, 1, a, 0, TAU); g.fill(); } };
    ring(15, 15, 11, 18); ring(15, 15, 7, 11); ring(15, 15, 3, 5); ring(45, 45, 11, 18); ring(45, 45, 7, 11); ring(45, 45, 3, 5);
    g.strokeStyle = W; g.lineWidth = 1.2; g.lineCap = 'round'; [[45, 15], [15, 45]].forEach(([x, y], j) => { for (let i = -2; i <= 2; i++) { g.beginPath(); j ? (g.moveTo(x - 9, y + i * 4), g.quadraticCurveTo(x, y + i * 4 + 2, x + 9, y + i * 4)) : (g.moveTo(x + i * 4, y - 9), g.quadraticCurveTo(x + i * 4 + 2, y, x + i * 4, y + 9)); g.stroke(); } });
    g.strokeStyle = 'rgba(224,234,246,.5)'; g.setLineDash([1.5, 2.5]); g.strokeRect(0, 0, 60, 60); g.strokeRect(0, 0, 30, 60); g.strokeRect(0, 0, 60, 30); }, ang); },
  /* wax print, two colourings */
  wax(c, a = '#e8a02a', b = '#1f6d74', d = '#c23a3a', ang = 8, s = 46) { return cloth(c, 'wax' + a + b + s, s, (g, n) => {
    g.scale(n / 60, n / 60); g.fillStyle = b; g.fillRect(0, 0, 60, 60);
    const fl = (x, y) => { for (let i = 0; i < 8; i++) { g.save(); g.translate(x, y); g.rotate(i * TAU / 8); g.fillStyle = a; g.beginPath(); g.ellipse(0, -14, 4.6, 9, 0, 0, TAU); g.fill(); g.fillStyle = mix(b, '#10102a', .5); g.beginPath(); g.ellipse(0, -14, 1.6, 5.5, 0, 0, TAU); g.fill(); g.restore(); } g.fillStyle = d; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); g.fillStyle = '#fbe9c4'; g.beginPath(); g.arc(x, y, 3.4, 0, TAU); g.fill(); };
    fl(30, 30); [[0, 0], [60, 0], [0, 60], [60, 60]].forEach(p => { g.fillStyle = d; g.beginPath(); g.arc(p[0], p[1], 10, 0, TAU); g.fill(); g.strokeStyle = '#fbe9c4'; g.lineWidth = 1.8; g.setLineDash([2, 3]); g.beginPath(); g.arc(p[0], p[1], 13, 0, TAU); g.stroke(); g.setLineDash([]); g.fillStyle = a; g.beginPath(); g.arc(p[0], p[1], 4, 0, TAU); g.fill(); }); }, ang); }
};
/* hands: wrist at 0,0, fingers toward -y, 100 long. k mirrors the thumb. */
function hand(c, x, y, size, ang, kind, sk, k = 1) {
  at(c, x, y, ang, size / 100 * k, size / 100, g => {
    const fr = (pts, col, d = 4) => form(g, tube(pts), col, { d, b: d, sa: .4, sh: sk.d, ra: .35, rw: 2 });
    if (kind === 'open') { // palm to us: the lighter inside of the hand
      const pc = lin(g, 0, -100, 0, 0, sk.palm, [.65, mix(sk.palm, sk.l, .4)], sk.b);
      [[-15, -46, -32, -88, 8.4], [-5, -50, -11, -104, 9], [7, -50, 10, -103, 9], [18, -44, 29, -89, 7.6]].forEach(f => fr([[f[0], f[1] + 14, f[4] + 1.5], [lerp(f[0], f[2], .5), lerp(f[1], f[3], .5), f[4]], [f[2], f[3], f[4] * .86]], pc));
      form(g, blob([[-13, 6], [12, 6], [25, -14], [27, -44], [12, -57], [-10, -57], [-24, -45], [-24, -18]]), pc, { d: 5, sa: .3, sh: sk.d });
      fr([[-10, -10, 12], [-30, -28, 10.5], [-45, -52, 8]], pc);
      line(g, S('M-16 -6Q-3 -18 -9 -40'), rgba(sk.s, .55), 2.4); line(g, S('M-18 -42Q0 -32 22 -40M-6 -26Q8 -24 22 -30'), rgba(sk.s, .4), 2);
    } else if (kind === 'grip') { // closed on a handle, knuckles to us
      form(g, blob([[-13, 4], [13, 4], [25, -14], [26, -42], [4, -52], [-20, -44], [-24, -18]]), sk.b, { d: 7, sa: .45, sh: sk.d, ra: .4 });
      [[-16, 9], [-4, 10], [9, 9.6], [20, 8]].forEach(([u, w], i) => fr([[u, -44, w], [u + 1, -30, w * 1.02], [u + 2, -17 + Math.abs(i - 1.5) * -2, w * .82]], lin(g, 0, -56, 0, -8, mix(sk.b, sk.l, .5), sk.b), 4));
      fr([[-22, -10, 9], [-14, -22, 10], [4, -21, 8]], mix(sk.b, sk.l, .2));
    } else if (kind === 'hold') { // cupped sideways round something
      form(g, blob([[-12, 6], [12, 6], [22, -16], [20, -44], [0, -54], [-18, -42], [-20, -16]]), sk.b, { d: 7, sa: .4, sh: sk.d });
      [[-14, -40, -22, -74, 8], [-3, -44, -6, -84, 8.6], [8, -44, 10, -82, 8.4], [17, -38, 24, -72, 7.2]].forEach(f => fr([[f[0], f[1] + 10, f[4] + 1.5], [lerp(f[0], f[2], .5) + 2, lerp(f[1], f[3], .5), f[4]], [f[2], f[3], f[4] * .84]], lin(g, 0, -80, 0, -20, mix(sk.b, sk.l, .45), sk.b)));
      fr([[-12, -12, 11], [-30, -28, 9.5], [-36, -48, 7.6]], mix(sk.b, sk.l, .25));
    } else { // relaxed, back of the hand, fingers drifting together
      form(g, blob([[-12, 6], [12, 6], [22, -14], [23, -40], [6, -54], [-14, -48], [-21, -18]]), sk.b, { d: 7, sa: .4, sh: sk.d });
      [[17, -40, 18, -72, 7.4], [8, -46, 7, -86, 8.4], [-2, -47, -4, -88, 8.8], [-12, -44, -13, -80, 8.4]].forEach(f => fr([[f[0], f[1] + 10, f[4] + 1.6], [lerp(f[0], f[2], .5) + 2.5, lerp(f[1], f[3], .5), f[4]], [f[2] - 2, f[3], f[4] * .82]], lin(g, 0, -90, 0, -30, mix(sk.b, sk.l, .4), sk.b)));
      fr([[-14, -12, 10], [-27, -30, 9.4], [-25, -52, 7.4]], mix(sk.b, sk.l, .25));
    }
  });
}
const skinLimb = (c, pts, sk, d = 7) => {
  // a sharp elbow or knee is two round-ended pieces, a soft one is a single curve
  if (pts.length === 3) { const [a, b, e] = pts, u = [b[0] - a[0], b[1] - a[1]], v = [e[0] - b[0], e[1] - b[1]]; if ((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v) || 1) < .35) { const m = (p, q, k) => [lerp(p[0], q[0], .5), lerp(p[1], q[1], .5), lerp(p[2], q[2], .5) + k]; skinLimb(c, [a, m(a, b, 0), b, b], sk, d); skinLimb(c, [b, m(b, e, 1), e, e], sk, d); return; } }
  return form(c, tube(pts), lin(c, pts[0][0], pts[0][1], pts[pts.length - 1][0], pts[pts.length - 1][1], sk.b, mix(sk.b, sk.l, .28), sk.b), { d, b: d * 1.1, sa: .5, sh: sk.d, ra: .3, rw: 2 }); };
/* cast shadow that only lands on what is already painted (each person is painted on their own sheet) */
const cast = (c, ...a) => { c.save(); c.globalCompositeOperation = 'source-atop'; soft(c, ...a); c.restore(); };
const angTo = (a, b) => Math.atan2(b[0] - a[0], -(b[1] - a[1]));

/* ---- the child ---- */
function shoe(c, x, y, ang, kind, s = 1) {
  at(c, x, y, ang, s, s, g => {
    if (kind === 'side') { form(g, blob([[-13, -9], [12, -10], [22, 0], [40, 4], [43, 13, 1], [-15, 13, 1], [-17, 0]]), '#4b2230', { d: 5, ra: .6 }); form(g, tube([[-7, -4, 3.4], [5, 0, 3.4], [16, -5, 3.4]]), '#6b3040', { d: 2 }); fillp(g, rrect(-16, 10.5, 60, 5.5, 2.5), '#e9d2ae'); fillp(g, ell(30, 4, 6, 2, .4), 'rgba(255,220,190,.35)'); }
    else if (kind === 'sole') { form(g, blob([[-13, -10], [13, -10], [18, 8], [14, 26], [0, 31], [-14, 26], [-18, 8]]), '#e3c59b', { d: 5 }); [0, 7, 14, 21].forEach(v => line(g, S(`M-10 ${v}H10`), 'rgba(110,60,50,.4)', 2.2)); }
    else { form(g, blob([[-15, -8], [15, -8], [20, 8], [16, 20], [0, 23], [-16, 20], [-20, 8]]), '#4b2230', { d: 6, ra: .6, rw: 2 }); fillp(g, blob([[-19, 13, 1], [-15, 20], [0, 23], [15, 20], [19, 13, 1], [16, 24], [0, 28], [-16, 24]]), '#e9d2ae'); form(g, tube([[-16, 0, 3.6], [0, 4, 3.8], [16, 0, 3.6]]), '#6b3040', { d: 2 }); fillp(g, ell(11, 1.6, 2.6), '#f1c46a'); fillp(g, ell(-5, 13, 6, 2.6, -.2), 'rgba(255,220,190,.4)'); }
  });
}
/* J: hip, neck, sh/el/wr [L,R], kn/an [L,R], shoe [[kind,ang],..], hands [[kind,ang?,mirror],..], hem [l,r,y,sway], order */
function kidBody(c, J, o = {}) {
  const sk = SKIN.kid, H = J.hip, N = J.neck, ax = N[0] - H[0], P0 = '#1c8a84', P1 = '#2fb0a0', P2 = '#0f5a68';
  const u = angTo(H, N); // torso lean
  const T = (x, y) => { const t = -y / 112; const cx = lerp(H[0], N[0], t), cy = lerp(H[1], N[1], t); return [cx + x * Math.cos(u), cy + x * Math.sin(u)]; };
  const leg = i => { const k = i ? 1 : -1, hp = [H[0] + k * 15, H[1] - 4], kn = J.kn[i], an = J.an[i]; skinLimb(c, [[...hp, 17], [...kn, 13], [...an, 9]], sk); soft(c, ell(kn[0] - 3, kn[1] - 2, 6, 5), rgba(sk.l, .7), 3);
    const t = [lerp(kn[0], an[0], .42), lerp(kn[1], an[1], .42)]; form(c, tube([[...t, 12.2], [lerp(t[0], an[0], .5), lerp(t[1], an[1], .5), 11.4], [...an, 10]]), '#fff6e8', { d: 6, sa: .4, sh: '#6a4a8c', ra: .5 }); const ca = angTo(kn, an) + Math.PI; at(c, t[0], t[1], ca, 1, 1, g => form(g, rrect(-13.5, -4, 27, 9, 4), '#fffaf0', { d: 3, sh: '#6a4a8c', over: h => line(h, S('M-13 1H13'), '#e3402f', 1.8) })); shoe(c, an[0], an[1] + 5, J.shoe[i][1], J.shoe[i][0]); };
  const arm = i => { const sh = J.sh[i], el = J.el[i], wr = J.wr[i], h = J.hands[i]; const an = h[1] ?? angTo(el, wr);
    hand(c, wr[0], wr[1], h[4] || 36, an, h[0], sk, h[2] ?? (i ? 1 : -1));
    skinLimb(c, [[...sh, 12.5], [...el, 10.4], [...wr, 7.6]], sk, 6);
    const m = [lerp(sh[0], el[0], .72), lerp(sh[1], el[1], .72)], a = angTo(sh, el);
    at(c, sh[0], sh[1], a, 1, 1, g => { const L = Math.hypot(m[0] - sh[0], m[1] - sh[1]); form(g, blob([[-15, 8], [-19, -L * .4], [-17, -L, 1], [17, -L, 1], [20, -L * .45], [15, 8], [0, 14]]), TEX.gingham(g), { d: 7, sa: .38, sh: '#3b2a7a', ra: .5, over: h => { fold(h, [[-8, 4], [-10, -L * .5], [-9, -L]], '#3b2a7a', .3, 2.4); fold(h, [[7, 6], [9, -L * .5], [6, -L]], '#3b2a7a', .3, 2.4); } }); form(g, rrect(-17.5, -L - 4, 35, 7.5, 3.5), '#fff8ea', { d: 3, sh: '#6a4a8c' }); });
    if (J.over === i) { cast(c, tube([[...el, 11], [...wr, 9]]), 'rgba(30,14,70,.5)', 4, 2, 4); hand(c, wr[0], wr[1], h[4] || 36, an, h[0], sk, h[2] ?? (i ? 1 : -1)); skinLimb(c, [[...el, 10.8], [lerp(el[0], wr[0], .5), lerp(el[1], wr[1], .5), 10], [...wr, 7.8]], sk, 6); } };
  const [hl, hr, hy, sw] = J.hem;
  const body = () => {
    if (J.pack !== 0) [-1, 1].forEach(k => { const p = [T(k * 42, -92), T(k * 46, -30), T(k * 30, -8), T(k * 14, -90)]; form(c, blob(p), '#d8432f', { d: 6 }); });
    // shirt
    form(c, blob([T(-30, -110), T(-40, -96), T(-34, -50), T(-33, -20), T(33, -20), T(34, -50), T(40, -96), T(30, -110)]), TEX.gingham(c), { d: 9, sa: .36, sh: '#3b2a7a' });
    // neck
    const n0 = T(0, -98), n1 = T(0, -126); skinLimb(c, [[...n0, 13], [...n1, 13]], sk, 5); soft(c, ell(n1[0], n1[1] + 8, 15, 8), rgba(sk.d, .75), 4);
    // skirt
    const wl = T(-33, -36), wr = T(33, -36), hem = [[hl, hy - 3, 1], [lerp(hl, hr, .18), hy + 5], [lerp(hl, hr, .34), hy + 2], [lerp(hl, hr, .5), hy + 8], [lerp(hl, hr, .68), hy + 3], [lerp(hl, hr, .84), hy + 6], [hr, hy - 3, 1]];
    const sk1 = blob([[...wl, 1], [lerp(wl[0], hl, .5) - 3, lerp(wl[1], hy, .5)], ...hem, [lerp(wr[0], hr, .5) + 3, lerp(wr[1], hy, .5)], [...wr, 1]]);
    cast(c, blob(hem.map(p => [p[0], p[1] - 4]).concat([[hr - 8, hy - 20], [hl + 8, hy - 20]])), 'rgba(40,16,60,.6)', 5, 4, 9);
    form(c, sk1, lin(c, hl, wl[1], hr, hy, P1, [.45, P0], P2), { d: 13, b: 12, sa: .45, ra: .7, rw: 2, over: g => {
      [.13, .28, .43, .58, .73, .88].forEach((t, i) => { const a = [lerp(wl[0], wr[0], t), wl[1]], b = [lerp(hl, hr, t) + sw, hy + 6]; fold(g, [a, [lerp(a[0], b[0], .5) - 1, lerp(a[1], b[1], .5)], b, [b[0], b[1] + 12]], '#0a3a50', .6, 4.6); fold(g, [[a[0] + 4, a[1] + 6], [lerp(a[0], b[0], .5) + 5, lerp(a[1], b[1], .5)], [b[0] + 8, b[1]]], '#7fe0c4', .3, 2.6); });
      line(g, blob(hem.map(p => [p[0], p[1] - 9]), true), 'rgba(255,240,205,.9)', 2.6); } });
    // bib, straps, belt
    [-1, 1].forEach(k => { const a = T(k * 25, -114), b = T(k * 21, -70); form(c, tube([[...a, 6], [...b, 6.4]]), P0, { d: 3, ra: .5 }); });
    form(c, blob([[...T(-25, -78), 1], T(0, -74), [...T(25, -78), 1], T(31, -52), [...T(34, -34), 1], T(0, -30), [...T(-34, -34), 1], T(-31, -52)]), lin(c, ...T(-30, -80), ...T(30, -30), P1, P0), { d: 7, sa: .35, ra: .5 });
    line(c, blob([T(-23, -73), T(0, -69), T(23, -73)], true), 'rgba(255,240,205,.85)', 2); form(c, blob([[...T(-34, -40), 1], T(0, -35), [...T(34, -40), 1], [...T(35, -31), 1], T(0, -26), [...T(-35, -31), 1]]), P2, { d: 3 });
    [-1, 1].forEach(k => { const b = T(k * 20, -71); form(c, ell(b[0], b[1], 3.6), '#ffd27a', { d: 1.6 }); });
    { const b = T(9, -53), e = T(-9, -53); line(c, S(`M${e[0]} ${e[1]}L${b[0]} ${b[1]}`), rgba('#0a3a50', .7), 1.6); line(c, blob([e, T(-7, -43), T(7, -43), b], true), rgba('#0a3a50', .7), 1.6); }
    // round collar
    [-1, 1].forEach(k => { const p = [[...T(k * 1, -104), 1], T(k * 5, -90), T(k * 20, -90), T(k * 27, -103), [...T(k * 15, -115), 1]]; soft(c, blob(p), 'rgba(40,20,80,.4)', 2, 1, 3); form(c, blob(p), '#fffaf0', { d: 4, sa: .35, sh: '#6a4a8c' }); });
    if (J.pack !== 0) [-1, 1].forEach(k => form(c, tube([[...T(k * 33, -112), 5], [...T(k * 34, -88), 5.4], [...T(k * 38, -58), 4.6]]), '#e8553a', { d: 3, ra: .6 }));
  };
  const parts = { legL: () => leg(0), legR: () => leg(1), armL: () => arm(0), armR: () => arm(1), body };
  J.order.forEach(k => typeof k === 'function' ? k(c, T) : parts[k]());
}
const HEADK = .63;
function kidHead(c, J, o) { const n = J.neck; at(c, n[0] + (J.hx || 0), n[1] - 72, J.tilt || 0, HEADK, HEADK, g => head(g, J.who || 'kid', { ...J.face, ...o })); }
const KID = {
  front: { hip: [0, -152], neck: [0, -264], sh: [[-34, -246], [34, -246]], el: [[-54, -196], [54, -196]], wr: [[-60, -148], [60, -148]], hands: [['relaxed', Math.PI + .12, -1], ['relaxed', Math.PI - .12, 1]], kn: [[-18, -82], [18, -82]], an: [[-19, -24], [21, -24]], shoe: [['front', .14], ['front', -.14]], hem: [-60, 60, -104, 0], order: ['legL', 'legR', 'armL', 'armR', 'body'], tilt: 0, face: { mouth: 'smile', brow: [5, 5] } },
  wave: { over: 0, hip: [5, -153], neck: [-5, -264], sh: [[-38, -247], [29, -245]], el: [[-76, -204], [72, -254]], wr: [[-42, -212], [92, -308]], hands: [['grip', .35, 1, 0, 33], ['open', .14, 1, 0, 45]], kn: [[-20, -84], [21, -82]], an: [[-34, -30], [22, -24]], shoe: [['front', .34], ['front', -.06]], hem: [-55, 64, -104, 2], order: ['legL', 'legR', 'body', 'armL', 'armR'], hx: -2, tilt: .1, face: { mouth: 'grin', brow: [8, 4], yaw: .06 } },
  eat: { over: 1, hip: [0, -62], neck: [0, -174], sh: [[-34, -156], [34, -156]], el: [[-62, -100], [76, -100]], wr: [[-34, -68], [52, -148]], hands: [['hold', .9, -1, 0, 34], ['grip', -.5, 1, 0, 34]], hem: [-70, 70, -32, 0], kn: [], an: [], shoe: [], pack: 0, tilt: -.05, hx: 0, face: { mouth: 'smile', eye: 'happy', brow: [11, 7], yaw: .06, pitch: .03 },
    order: [c => { const sk = SKIN.kid; [-1, 1].forEach(k => { form(c, blob([[k * 14, -62], [k * 56, -58], [k * 92, -40], [k * 98, -22], [k * 84, -7], [k * 50, -4], [k * 20, -18]]), lin(c, 0, -60, 0, -4, mix(sk.b, sk.l, .4), sk.b), { d: 10, b: 11, sa: .5, sh: sk.d, ra: .4 }); }); [1, -1].forEach(k => { form(c, tube([[k * 66, -16, 13], [k * 30, -10, 12], [k * -2, -10, 11]]), '#fff6e8', { d: 6, sa: .4, sh: '#6a4a8c', ra: .5 }); line(c, S(`M${k * 60} -28q${-k * 5} 10 ${-k * 1} 24`), '#e3402f', 2.4); at(c, k * -14, -8, 0, -k, 1, g => shoe(g, 0, 0, .1, 'side', .95)); }); }, 'body', 'armL', c => { bowl(c, 0, -76, 78); }, 'armR', c => { const w = [52, -152]; line(c, S(`M${w[0] - 34} ${w[1] - 24}L${w[0] + 12} ${w[1] - 6}`), '#c9c3d4', 4.5); form(c, ell(w[0] - 40, w[1] - 27, 11, 6.5, .35), '#ebe6f0', { d: 3 }); form(c, blob([[w[0] - 50, w[1] - 29], [w[0] - 41, w[1] - 37], [w[0] - 30, w[1] - 26]]), '#e2702c', { d: 2 }); const sk = SKIN.kid; [0, 1, 2].forEach(i => form(c, tube([[w[0] - 6 - i * 5, w[1] - 18 + i * 6, 4.6], [w[0] - 15 - i * 3, w[1] - 11 + i * 6, 4.2]]), mix(sk.b, sk.l, .35), { d: 2.5, sh: sk.d, ra: .3 })); }] },
  run: { hip: [0, -166], neck: [22, -276], sh: [[-10, -262], [52, -254]], el: [[-58, -238], [84, -212]], wr: [[-78, -192], [116, -248]], hands: [['grip', -2.6, -1], ['grip', .5, 1]], kn: [[-34, -108], [58, -140]], an: [[-92, -76], [84, -82]], shoe: [['side', 1.0], ['side', -.42]], hem: [-66, 62, -116, -10], order: ['armL', 'legL', 'legR', 'body', 'armR'], hx: 8, tilt: .1, face: { mouth: 'laugh', yaw: .34, pitch: -.04, gaze: [.5, 0], brow: [3, 5] } },
};

/* ---- grown-ups share one arm. sl: how far down the sleeve reaches 0..2 (1 = elbow) ---- */
function bigArm(c, sk, J, i, o) {
  const sh = J.sh[i], el = J.el[i], wr = J.wr[i], h = J.hands[i], W = o.w || [18, 14.5, 10], k = i ? 1 : -1;
  if (h) hand(c, wr[0], wr[1], h[3] || 50, h[1] ?? angTo(el, wr), h[0], sk, h[2] ?? k);
  skinLimb(c, [[...sh, W[0]], [...el, W[1]], [...wr, W[2]]], sk, 8);
  if (o.bangle) { const a = angTo(el, wr), p = [lerp(el[0], wr[0], .86), lerp(el[1], wr[1], .86)]; at(c, p[0], p[1], a, 1, 1, g => [0, 6].forEach((y, j) => form(g, rrect(-12, y, 24, 5, 2.5), j ? '#e0503c' : '#f0b440', { d: 2, ra: .7 }))); }
  const s = sample([[...sh, 1], [...el, 1], [...wr, 1]], 10), end = Math.round(clamp(o.sl / 2) * (s.length - 1)), a = [], b = [], w0 = o.sw[0], w1 = o.sw[1];
  for (let j = 0; j <= end; j += 2) { const t = j / end, w = lerp(w0, w1, t) + Math.sin(t * Math.PI) * 2; a.push([s[j][0] + s[j][3] * w, s[j][1] + s[j][4] * w]); b.unshift([s[j][0] - s[j][3] * w, s[j][1] - s[j][4] * w]); }
  a[a.length - 1][2] = 1; b[0][2] = 1; const e = s[end], u = Math.atan2(e[4], e[3]), sh0 = s[0], ux = s[2][0] - s[0][0], uy = s[2][1] - s[0][1], ul = Math.hypot(ux, uy);
  at(c, e[0], e[1], u, 1, 1, g => fillp(g, ell(0, 0, w1, w1 * .3), mix(o.dark, '#1a0d30', .5)));
  cast(c, ell(e[0], e[1], w1 * .9, 6, u), 'rgba(40,14,50,.7)', 4, 1, 6);
  form(c, blob([...a, [e[0] + (e[1] - s[end - 1][1]) * .0, e[1] + 2], ...b, [sh0[0] - ux / ul * w0 * .8, sh0[1] - uy / ul * w0 * .8]]), o.fill, { d: 12, b: 11, sa: .5, sh: o.sh, ra: .75, rw: 2.2, over: g => {
    [-.45, .15, .6].forEach((q, n) => { const L = [.12, .5, .98].map(t => { const z = s[Math.round(t * end)], w = lerp(w0, w1, t) * (q + (t - .5) * .12); return [z[0] + z[3] * w, z[1] + z[4] * w]; }); fold(g, L, n === 1 ? '#ffffff' : o.dark, n === 1 ? .16 : .55, 4.5); });
    o.trim && at(g, e[0], e[1], u, 1, 1, h => { h.fillStyle = o.trim; h.fillRect(-w1 - 4, -9, w1 * 2 + 8, 4.5); }); } });
}
const neck = (c, sk, x, y, r, h) => { skinLimb(c, [[x, y, r + 3], [x, y - h, r]], sk, 7); cast(c, ell(x, y - h + 14, r * 1.5, 13), rgba(sk.d, .8), 6); };
const beads = (c, pts, r, col) => { const s = sample(pts, 12); let acc = 0; s.forEach((p, i) => { if (i) acc += Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]); if (!i || acc >= r * 1.85) { acc = 0; form(c, ell(p[0], p[1], r), col, { d: r * .5, sa: .6 }); fillp(c, ell(p[0] - r * .3, p[1] - r * .35, r * .28), 'rgba(255,240,210,.9)'); } }); };
const slipper = (c, sk, x, y, k, col) => { form(c, blob([[x - 17, y - 4], [x + 17, y - 4], [x + 21, y + 12], [x, y + 19], [x - 21, y + 12]]), '#5a2c36', { d: 4 }); form(c, blob([[x - 13, y - 20], [x + 13, y - 20], [x + 17, y + 4], [x + 6, y + 12], [x - 10, y + 12], [x - 17, y + 4]]), sk.b, { d: 6, sa: .45, sh: sk.d, ra: .4 }); [-10, -3, 4, 10].forEach((d, i) => { form(c, ell(x + k * d, y + 9 - i * .9, 4.4 - i * .4, 5), mix(sk.b, sk.l, .3), { d: 2, sh: sk.d }); fillp(c, ell(x + k * d, y + 11 - i, 2, 1.8), sk.palm); }); form(c, blob([[x - 18, y + 2, 1], [x - 8, y - 11], [x + 8, y - 11], [x + 18, y + 2, 1], [x + 8, y - 1], [x - 8, y - 1]]), col, { d: 3, ra: .6 }); };

function granBody(c, J) {
  const sk = SKIN.gran, A = TEX.adire(c), D = '#141a4c', sw = J.sway || 0, fan = lin(c, -80, -300, 90, -60, '#ef6a49', '#d8453f', '#9b2546');
  const arm = i => bigArm(c, sk, J, i, { sl: J.sl?.[i] ?? 1.12, sw: [24, 31], fill: TEX.adire(c, i ? 14 : -20), dark: D, sh: '#120f3c', trim: '#f6e7c6', bangle: 1, w: [18, 14.5, 10.5] });
  J.order.forEach(q => ({
    armL: () => arm(0), armR: () => arm(1),
    body: () => {
      const fy = J.sit ? -66 : 0; slipper(c, sk, -26 + sw * .5, -22 + fy, -1, '#e0503c'); slipper(c, sk, 26 + sw, -16 + fy, 1, '#e0503c');
      // wrapper: one long cloth, the overlap falling on her left
      if (J.sit) {
        // seated: thighs come toward us, so the lap is a short bright shelf and the shins hang from the knees
        const Q = blob([[-72, -240, 1], [-104, -218], [-116, -186], [-104, -158], [-84, -140], [-72, -104, 1], [-34, -97], [0, -103], [38, -95], [74, -104, 1], [86, -140], [106, -158], [116, -186], [104, -218], [72, -240, 1]]);
        form(c, Q, TEX.adire(c, 4), { d: 16, b: 16, sa: .5, sh: '#120f3c', ra: .85, rw: 2.6, over: g => { soft(g, blob([[-110, -160], [-56, -146], [0, -160], [56, -146], [110, -160], [84, -80], [-84, -80]]), 'rgba(10,8,50,.85)', 9); soft(g, ell(-60, -192, 42, 17, .1), 'rgba(190,214,250,.6)', 9); soft(g, ell(56, -192, 40, 16, -.1), 'rgba(190,214,250,.48)', 9); soft(g, blob([[-9, -232], [9, -232], [12, -90], [-12, -90]]), 'rgba(10,8,50,.85)', 7); [[-62, -56], [-34, -26], [34, 26], [60, 62]].forEach(([a, b]) => fold(g, [[a, -150], [(a + b) / 2, -124], [b, -96]], D, .6, 6)); fold(g, [[-100, -204], [-56, -174], [-12, -190]], D, .45, 5); fold(g, [[100, -204], [54, -174], [12, -190]], D, .45, 5); g.fillStyle = 'rgba(246,231,198,.85)'; g.fillRect(-100, -110, 210, 2.6); } });
      } else { const W = blob([[-66, -262, 1], [-83, -204], [-82, -140], [-66 + sw, -84], [-60 + sw, -38, 1], [-34 + sw, -31], [2 + sw, -34], [38 + sw, -22], [66 + sw, -27, 1], [74, -110], [82, -196], [66, -262, 1]]);
      form(c, W, TEX.adire(c, 4), { d: 20, b: 20, sa: .55, sh: '#120f3c', ra: .8, rw: 2.4, over: g => {
        soft(g, ell(-38, -152, 26, 44, .15), 'rgba(150,186,240,.42)', 14); soft(g, blob([[4, -200], [14, -120], [6 + sw, -20], [-22 + sw, -20], [-14, -110]]), 'rgba(12,10,56,.8)', 9); fold(g, [[-50, -104], [-30, -84], [0, -92]], D, .6, 5); fold(g, [[-52, -78], [-34, -56], [-10, -60]], D, .5, 4); fold(g, [[-60, -222], [-30, -206], [14, -214]], D, .45, 5); fold(g, [[-52, -92], [-34, -72], [-6, -78]], '#bcd2f2', .3, 3);
        const fl = blob([[70, -262, 1], [34, -240], [22, -150], [30 + sw, -20, 1], [90, -20, 1], [100, -200, 1]]); soft(g, fl, 'rgba(10,8,50,.75)', 7, -7, 2); g.fillStyle = TEX.adire(g, 14); g.fill(fl); line(g, blob([[36, -244], [23, -150], [31 + sw, -20]], true), '#f6e7c6', 2.6);
        fold(g, [[56, -230], [46, -140], [54 + sw, -20]], D, .65, 8); soft(g, ell(44, -150, 9, 50), 'rgba(150,186,240,.35)', 9); g.fillStyle = 'rgba(246,231,198,.85)'; g.fillRect(-90, -41, 200, 2.6); } }); }
      // buba: loose blouse
      cast(c, blob([[-70, -226], [70, -226], [66, -205], [-66, -205]]), 'rgba(8,6,44,.75)', 7, 3, 6);
      form(c, blob([[-26, -424], [-58, -408], [-72, -370], [-70, -300], [-80, -226, 1], [-40, -217], [0, -221], [42, -215], [80, -224, 1], [70, -300], [72, -370], [58, -408], [26, -424]]), TEX.adire(c, -4), { d: 20, b: 20, sa: .5, sh: '#120f3c', ra: .7, rw: 2.4, over: g => {
        soft(g, ell(-30, -340, 24, 40), 'rgba(150,186,240,.4)', 14); fold(g, [[-60, -362], [-44, -300], [-58, -215]], D, .7, 9); fold(g, [[46, -360], [36, -300], [44, -210]], D, .55, 7); fold(g, [[-20, -330], [-14, -270], [-20, -212]], D, .4, 6); fold(g, [[14, -320], [12, -270], [20, -212]], '#bcd2f2', .2, 6); fold(g, [[-36, -340], [-30, -280], [-36, -215]], '#bcd2f2', .22, 5);
        g.save(); g.shadowColor = 'transparent'; line(g, blob([[-84, -232], [-40, -224], [0, -228], [42, -222], [84, -231]], true), '#f6e7c6', 3); g.restore(); } });
      form(c, blob([[-30, -426], [-24, -396], [0, -372], [24, -396], [30, -426]]), sk.b, { d: 6, sa: .4, sh: sk.d }); line(c, blob([[-31, -424], [-24, -395], [0, -371], [24, -395], [31, -424]], true), '#f6e7c6', 4);
      neck(c, sk, 0, -404, 17, 40); [-14, -24].forEach(d => line(c, S(`M-13 ${-404 + d}q13 7 26 0`), rgba(sk.d, .5), 1.8));
      beads(c, [[-27, -414], [-17, -376], [0, -362], [17, -376], [27, -414]], 5, '#e2492f'); beads(c, [[-21, -416], [-12, -392], [0, -385], [12, -392], [21, -416]], 4.2, '#f07a3c');
      // shoulder cloth
      const I = blob([[30, -424, 1], [66, -416], [84, -384], [82, -300], [86, -212, 1], [58, -204], [34, -210, 1], [40, -300], [38, -380]]); cast(c, I, 'rgba(8,6,44,.6)', 7, 3, 5);
      form(c, I, fan, { d: 11, sa: .45, sh: '#6d0f45', ra: .85, rw: 2.4, over: g => { [[[46, -410], [52, -320], [46, -205]], [[62, -405], [66, -310], [64, -205]]].forEach(f => fold(g, f, '#6d0f45', .6, 5)); fold(g, [[54, -405], [58, -320], [55, -205]], '#ffd9a8', .45, 4); [40, 47, 71, 78].forEach(x => line(g, S(`M${x} -420q8 100 ${x > 60 ? 2 : -2} 215`), 'rgba(255,210,122,.6)', 1.6)); } });
      for (let i = 0; i < 12; i++) line(c, S(`M${36 + i * 4.2} -210q${i % 2 ? 2 : -2} 8 ${i % 3 - 1} 15`), i % 3 ? '#e4543f' : '#ffd27a', 2);
    }, ...J.x && { x: () => J.x(c) }, ...J.y && { y: () => J.y(c) }
  })[q]());
}
const granHead = (c, J, o) => at(c, J.hx || 0, -486, J.tilt || 0, .6, .6, g => head(g, 'gran', { studs: 1, ...J.face, ...o }));

function dadBody(c, J) {
  const sk = SKIN.dad, X = a => TEX.wax(c, '#f0b04a', '#1d5f78', '#d9503c', a, 44), D = '#0d2748';
  const arm = i => bigArm(c, sk, J, i, { sl: .82, sw: [27, 29], fill: X(i ? 30 : -24), dark: D, sh: '#160f40', trim: '#f0b04a', w: [21, 17, 12] });
  const leg = k => { const x = k * 27, F = k > 0 ? 20 : -2, B = k > 0 ? 10 : 2; form(c, blob([[x - 29, -310, 1], [x + 30, -310, 1], [x + 28 + B, -240], [x + 24 + B, -165], [x + 25 + F, -100], [x + 20 + F, -26, 1], [x + F, -21], [x - 20 + F, -26, 1], [x - 21 + F * .7, -100], [x - 22 + B, -170], [x - 27 + B * .4, -240]]), lin(c, x - 28, 0, x + 28, 0, '#e2c39a', '#c79f78', '#93685e'), { d: 12, b: 12, sa: .45, sh: '#3f2058', ra: .7, rw: 2.2, over: g => { fold(g, [[x + k * 2, -290], [x + B, -200], [x + B - 3, -150]], '#7a4c58', .35, 5); soft(g, ell(x + B - 4, -176, 13, 20), 'rgba(255,238,205,.3)', 12); fold(g, [[x + 26 + B, -160], [x + 8 + B, -146], [x - 8 + B, -150]], '#8a5a62', .4, 3); fold(g, [[x - 24 + B, -140], [x - 8 + B, -132], [x + 4 + B, -136]], '#8a5a62', .3, 2.6); fold(g, [[x - 20 + F, -58], [x + F, -44], [x + 24 + F, -52]], '#8a5a62', .5, 3.4); fold(g, [[x - 22 + F, -38], [x - 4 + F, -32], [x + 14 + F, -36]], '#8a5a62', .45, 2.8); soft(g, blob([[x - 34, -314], [x + 34, -314], [x + 30, -286], [x - 30, -286]]), 'rgba(70,30,80,.5)', 8); } });
    at(c, x + F + k * 3, 0, 0, 1, 1, g => { form(g, blob([[-19, -28], [17, -28], [24 + k * 3, -7], [21 + k * 4, 3, 1], [-21 + k * 4, 3, 1], [-24 + k * 3, -7]]), '#fbf0e0', { d: 7, sa: .45, ra: .6 }); fillp(g, blob([[-21 + k * 4, -4], [k * 4, -10], [21 + k * 4, -4], [22 + k * 4, 1], [-22 + k * 4, 1]]), 'rgba(255,255,250,.75)'); form(g, rrect(-24 + k * 4, -1, 48, 7.5, 3.5), '#e3654a', { d: 2 }); [-21, -15, -9.5].forEach(y => line(g, S(`M${-8 + k * 2} ${y}h16`), 'rgba(60,40,90,.6)', 2.4)); }); };
  J.order.forEach(q => ({ armL: () => arm(0), armR: () => arm(1), x: () => J.x(c), body: () => {
    leg(-1); leg(1); cast(c, blob([[-56, -290], [56, -290], [54, -272], [-54, -272]]), 'rgba(30,10,60,.65)', 6, 3, 5);
    cast(c, blob([[-70, -500], [-86, -400], [-70, -330], [-60, -400]]), 'rgba(20,8,50,.5)', 6); form(c, blob([[-28, -532], [-64, -518], [-84, -484], [-76, -400], [-66, -340], [-62, -284, 1], [-30, -279], [0, -283], [30, -279], [62, -284, 1], [66, -340], [76, -400], [84, -484], [64, -518], [28, -532]]), X(6), { d: 28, b: 24, sa: .62, sh: '#160f40', ra: .75, rw: 2.6, over: g => { fold(g, [[-52, -470], [-46, -380], [-50, -280]], D, .5, 7); fold(g, [[50, -460], [42, -380], [48, -280]], D, .5, 7); fold(g, [[-30, -360], [-26, -320], [-28, -278]], '#fff', .15, 6); line(g, S('M0 -500V-270'), rgba(D, .8), 2.4); [-470, -430, -390, -350, -310].forEach(y => form(g, ell(6, y, 3.4), '#fbf0e0', { d: 1.4 })); g.strokeStyle = rgba(D, .8); g.lineWidth = 2; g.strokeRect(22, -450, 34, 38); } });
    form(c, blob([[-24, -536], [0, -490, 1], [24, -536]]), sk.b, { d: 5, sh: sk.d }); neck(c, sk, 0, -512, 23, 38);
    [-1, 1].forEach(k => { const p = blob([[k * 25, -545, 1], [k * 36, -524], [k * 25, -492, 1], [k * 2, -492, 1], [k * 12, -512]]); cast(c, p, 'rgba(8,8,50,.6)', 4, 2, 4); form(c, p, X(k * 40), { d: 5, sa: .4, ra: .7 }); });
  } })[q]());
}
const dadHead = (c, J, o) => at(c, J.hx || 0, -606, J.tilt || 0, .58, .58, g => head(g, 'dad', { ...J.face, ...o }));

function traderBody(c, J) {
  const sk = SKIN.trader, Y = '#f4b63c', D = '#a3501e', X = a => TEX.wax(c, '#f3a63a', '#7c2c5c', '#e8553a', a, 50);
  const arm = i => bigArm(c, sk, J, i, { sl: .74, sw: [29, 30], fill: lin(c, i ? 40 : -90, -420, i ? 100 : -40, -320, '#ffd466', Y, '#dd8a2c'), dark: D, sh: '#6a1f4a', trim: '#fff3d4', w: [19, 15.5, 11] });
  J.order.forEach(q => ({ armL: () => arm(0), armR: () => arm(1), x: () => J.x(c), body: () => {
    slipper(c, sk, -26, -20, -1, '#1f9e8f'); slipper(c, sk, 26, -16, 1, '#1f9e8f');
    form(c, blob([[-64, -262, 1], [-88, -206], [-78, -110], [-64, -36, 1], [-20, -27], [20, -30], [64, -34, 1], [80, -110], [88, -206], [64, -262, 1]]), X(5), { d: 22, b: 22, sa: .5, sh: '#260b46', ra: .8, rw: 2.4, over: g => { [[-50, -46], [44, 42]].forEach(([a, b]) => fold(g, [[a, -240], [a * 1.2, -140], [b, -25]], '#2a0c3c', .55, 7)); fold(g, [[4, -200], [10, -130], [2, -25]], '#2a0c3c', .4, 6); } });
    form(c, blob([[-26, -418], [-56, -404], [-72, -372], [-64, -320], [-58, -282], [-72, -244, 1], [0, -236], [72, -244, 1], [58, -282], [64, -320], [72, -372], [56, -404], [26, -418]]), lin(c, -70, -400, 70, -250, '#ffd466', Y, '#d9822c'), { d: 20, b: 18, sa: .42, sh: '#7a1f4a', ra: .8, rw: 2.4, over: g => { fold(g, [[-46, -380], [-36, -320], [-52, -240]], D, .5, 6); fold(g, [[48, -370], [34, -310], [50, -240]], D, .5, 6); [[-40, -286], [30, -290]].forEach(([x, y]) => fold(g, [[x, y], [x + 8, y + 5], [x + 26, y]], D, .4, 3)); } });
    form(c, blob([[-30, -420], [-26, -398], [0, -384], [26, -398], [30, -420]]), sk.b, { d: 5, sh: sk.d }); line(c, blob([[-31, -418], [-26, -397], [0, -383], [26, -397], [31, -418]], true), '#fff3d4', 4.4); neck(c, sk, 0, -402, 18, 38);
    line(c, blob([[-17, -408], [0, -392], [17, -408]], true), '#e9a92c', 2.4); form(c, ell(0, -389, 4.5), '#f6c550', { d: 2 });
    // money apron
    const P = blob([[-50, -270, 1], [0, -262], [50, -270, 1], [56, -180], [48, -122], [0, -114], [-48, -122], [-56, -180]]); cast(c, P, 'rgba(30,6,50,.6)', 7, 3, 6);
    form(c, P, lin(c, -50, -260, 50, -120, '#3f7ab0', '#2b5b95', '#26407c'), { d: 13, sa: .45, ra: .7, rw: 2, over: g => { [-24, 22].forEach(x => fold(g, [[x, -262], [x * 1.2, -190], [x, -116]], '#152a60', .5, 5)); } });
    form(c, blob([[-34, -216, 1], [0, -211], [34, -216, 1], [31, -160], [0, -154], [-31, -160]]), '#3f7ab0', { d: 6, ra: .5 }); line(c, S('M0 -211V-156M-32 -208Q0 -203 32 -208'), 'rgba(255,240,205,.7)', 1.8);
    form(c, rrect(-60, -276, 120, 12, 5), '#26407c', { d: 3, ra: .6 });
  } })[q]());
}
const traderHead = (c, J, o) => at(c, J.hx || 0, -482, J.tilt || 0, .6, .6, g => head(g, 'trader', { studs: 1, ...J.face, ...o }));

/* ---- things people carry ---- */
/* today's drawing: a sun, a house, two people holding hands */
function drawing(c, x, y, a, s = 1) { at(c, x, y, a, s, s, g => { const p = blob([[-24, -32, 1], [0, -33], [25, -31, 1], [24, 0], [26, 32, 1], [0, 30], [-24, 33, 1], [-25, 0]]); cast(g, p, 'rgba(30,14,70,.5)', 4, 3, 4); form(g, p, '#fffaf0', { d: 7, sa: .3, sh: '#6a4a8c', ra: .8 });
  fillp(g, ell(-13, -21, 5.5), '#f6b02c'); for (let i = 0; i < 8; i++) { const t = i * TAU / 8; line(g, S(`M${-13 + Math.cos(t) * 7.5} ${-21 + Math.sin(t) * 7.5}L${-13 + Math.cos(t) * 11} ${-21 + Math.sin(t) * 11}`), '#f6b02c', 1.6); }
  line(g, S('M4 -4V-18L13 -26L21 -18V-4Z'), '#d8432f', 2); line(g, S('M11 -4V-12H15V-4'), '#2b6fa8', 1.6); line(g, S('M-22 24Q0 20 23 24M-20 27Q0 24 20 28'), '#3f9a4c', 2); line(g, ell(-9, 3, 4), '#6a3a28', 1.8); line(g, S('M-9 7V16L-13 23M-9 16L-5 23M-15 10L-9 10L1 12'), '#1c8a84', 2); line(g, ell(9, -.5, 5), '#6a3a28', 1.8); line(g, S('M9 5V13M9 7L1 12M9 7L16 12M3 23L9 11L15 23Z'), '#2b5b95', 2); line(g, S('M4 -5Q9 -11 14 -5'), '#e4543f', 2.4); }); }
/* party rice, a drumstick, fried plantain */
function bowl(c, x, y, w) { form(c, blob([[x - w / 2, y], [x - w * .3, y - w * .17], [x, y - w * .24], [x + w * .3, y - w * .16], [x + w / 2, y], [x, y + w * .12]]), '#e2702c', { d: 6, sa: .35, over: g => { const r = rng(6); for (let i = 0; i < 150; i++) at(g, x + (r() - .5) * w, y - r() * w * .26, r() * 3, 1, 1, h => fillp(h, ell(0, 0, 2.6, 1.05), ['#f7a04a', '#c94f22', '#ffbe6a', '#d9602a', '#5f8f3a'][r() * (r() < .2 ? 5 : 4) | 0])); } });
  form(c, tube([[x + 8, y - w * .2, 9], [x + 20, y - w * .26, 7], [x + 32, y - w * .34, 3.4]]), '#a4521f', { d: 4, ra: .7 }); form(c, ell(x + 34, y - w * .36, 4.2, 3.6), '#fbeed6', { d: 1.6 }); [[-22, -.15], [-12, -.2], [-28, -.08]].forEach(([u, v]) => form(c, ell(x + u, y + w * v, 8.5, 4.6, -.3), lin(c, x + u, y + w * v - 5, x + u, y + w * v + 5, '#ffd66a', '#d98a2a'), { d: 2.6, ra: .6 })); basin(c, x, y, w * 1.06, '#f4efe6', '#d8432f'); }
function football(c, x, y, r, a = 0) { at(c, x, y, a, r / 30, r / 30, g => { form(g, ell(0, 0, 30), rad(g, -9, -11, 44, '#fffdf4', '#f4e6d2', '#c9a8a4'), { d: 9, sa: .45, ra: .6, over: h => { const pent = (px, py, s, k, rot) => { h.save(); h.translate(px, py); h.rotate(rot); h.scale(k, 1); h.beginPath(); for (let i = 0; i < 5; i++) { const t = -Math.PI / 2 + i * TAU / 5; h.lineTo(Math.cos(t) * s, Math.sin(t) * s); } h.closePath(); h.fillStyle = '#332147'; h.fill(); h.restore(); }; pent(0, 0, 10, 1, 0); for (let i = 0; i < 5; i++) { const t = -Math.PI / 2 + i * TAU / 5, u = Math.cos(t), v = Math.sin(t); line(h, S(`M${u * 10} ${v * 10}L${u * 18} ${v * 18}L${Math.cos(t + .4) * 24} ${Math.sin(t + .4) * 24}M${u * 18} ${v * 18}L${Math.cos(t - .4) * 24} ${Math.sin(t - .4) * 24}`), 'rgba(80,50,80,.6)', 1.5); h.save(); h.rotate(t + Math.PI / 2 + TAU / 10); h.translate(0, -26); h.scale(1, .5); h.beginPath(); for (let j = 0; j < 5; j++) { const q = Math.PI / 2 + j * TAU / 5; h.lineTo(Math.cos(q) * 10, Math.sin(q) * 10); } h.closePath(); h.fillStyle = '#332147'; h.fill(); h.restore(); } } }); }); }
const tomato = (c, x, y, r, col = '#dd3b28') => { form(c, ell(x, y, r, r * .9), rad(c, x - r * .3, y - r * .4, r * 1.5, mix(col, '#ff9a5c', .55), [.5, col], mix(col, '#5a0f3a', .5)), { d: r * .3, sa: .35 }); fillp(c, ell(x - r * .32, y - r * .38, r * .2, r * .13, -.6), 'rgba(255,244,220,.85)'); line(c, S(`M${x} ${y - r * .7}l${-r * .3} ${-r * .1}M${x} ${y - r * .7}l${r * .3} ${-r * .12}M${x} ${y - r * .7}l${r * .05} ${-r * .3}`), '#3f6b2a', r * .13); };
function heap(c, x, y, w, n, col, seed = 1) { const r = w / n * .56; for (let row = n - 1; row >= 0; row--) { } for (let row = 0; row < Math.min(n, 4); row++) for (let i = 0; i < n - row; i++) tomato(c, x + (i - (n - row - 1) / 2) * r * 1.75, y - row * r * 1.35, r, typeof col === 'string' ? col : col[(i + row * 2 + seed) % col.length]); }
function basin(c, x, y, w, col = '#f4efe6', rim = '#2f63a8') { form(c, blob([[x - w / 2, y, 1], [x - w * .4, y + w * .24], [x - w * .26, y + w * .32, 1], [x + w * .26, y + w * .32, 1], [x + w * .4, y + w * .24], [x + w / 2, y, 1]]), lin(c, x - w / 2, 0, x + w / 2, 0, '#fffdf6', col, '#a996b4'), { d: w * .08, sa: .4, ra: .6 }); line(c, S(`M${x - w * .44} ${y + w * .15}Q${x} ${y + w * .22} ${x + w * .44} ${y + w * .15}`), rim, w * .022); form(c, tube([[x - w / 2, y, w * .022], [x, y + w * .035, w * .026], [x + w / 2, y, w * .022]]), rim, { d: 1.5, ra: .6 }); }
function plantain(c, x, y, s, a, col = '#8fae3a') { at(c, x, y, a, s, s, g => { [-2, -1, 0, 1, 2].forEach((i, n) => form(g, tube([[i * 5, 0, 4], [i * 13, 26, 9.4], [i * 13 + i * 3, 54, 8], [i * 10 + i * 2, 74, 2.6]]), lin(g, i * 13 - 9, 0, i * 13 + 9, 0, mix(col, '#e9e07a', .55), col, mix(col, '#24452a', .5)), { d: 5, ra: .4 })); form(g, tube([[0, -20, 5], [0, 6, 9]]), '#6d6a30', { d: 3 }); }); }
/* woven raffia shopping bag, handles up */
function raffia(c, x, y, w, h, fill) {
  line(c, S(`M${x - w * .26} ${y}C${x - w * .2} ${y - h * .72} ${x + w * .2} ${y - h * .72} ${x + w * .26} ${y}`), '#7a3a2c', w * .07); fill && fill(c);
  form(c, blob([[x - w * .46, y, 1], [x - w * .52, y + h * .5], [x - w * .42, y + h, 1], [x, y + h * 1.04], [x + w * .42, y + h, 1], [x + w * .52, y + h * .5], [x + w * .46, y, 1], [x, y + h * .04]]), '#e0ad5c', { d: w * .13, sa: .5, ra: .7, over: g => { const n = 9; for (let j = 0; j < n; j++) for (let i = 0; i < 12; i++) { const u = x - w * .56 + (i + (j % 2) * .5) * w * .1, v = y + j * h / n; g.fillStyle = [2, 3, 6].includes(j) ? (i % 2 ? '#c9402f' : '#22718c') : i % 2 ? '#d39a48' : '#efc77c'; g.beginPath(); g.roundRect(u, v + 1, w * .092, h / n - 1.4, 2); g.fill(); } } });
  form(c, tube([[x - w * .47, y, w * .03], [x, y + h * .04, w * .035], [x + w * .47, y, w * .03]]), '#b5703a', { d: 2, ra: .6 }); line(c, S(`M${x - w * .3} ${y + 3}C${x - w * .24} ${y - h * .6} ${x + w * .24} ${y - h * .6} ${x + w * .3} ${y + 3}`), '#a2503a', w * .07); line(c, S(`M${x - w * .315} ${y + 3}C${x - w * .255} ${y - h * .62} ${x + w * .2} ${y - h * .62} ${x + w * .2} ${y - h * .3}`), 'rgba(255,212,150,.6)', w * .018);
}
const GRAN = { sit: { sit: 1, sh: [[-58, -392], [58, -392]], el: [[-100, -306], [98, -302]], wr: [[-56, -222], [54, -220]], hands: [['relaxed', 2.0, -1, 48], ['relaxed', -2.0, 1, 48]], order: ['body', 'armR', 'armL'], face: { mouth: 'smile', yaw: -.3, pitch: .13, gaze: [-.7, .55], open: .8, brow: [4, 4] }, tilt: -.1 }, stand: { sh: [[-58, -392], [58, -392]], el: [[-92, -318], [90, -316]], wr: [[-48, -262], [36, -262]], hands: [['grip', 1.2, -1, 48], ['relaxed', -1.25, 1, 50]], order: ['body', 'armR', 'armL'], face: { mouth: 'smile', yaw: .05, brow: [1, 1] }, tilt: -.03 } };
const DAD = { stand: { sh: [[-74, -492], [74, -492]], el: [[-104, -400], [106, -404]], wr: [[-108, -318], [78, -470]], hands: [['relaxed', Math.PI - .05, -1, 54], null], order: ['armL', 'body', 'armR', 'x'], x: c => { at(c, 66, -488, -.16, 1, 1, g => { hand(g, 6, 20, 52, -.1, 'hold', SKIN.dad, -1); form(g, rrect(-22, -62, 36, 66, 6), '#2a2344', { d: 5, ra: .8 }); form(g, ell(-13, -52, 4), '#4d4a78', { d: 2 }); [-46, -34, -22, -10].forEach((y, i) => form(g, tube([[18, y + 2, 6.4], [9, y, 5.6]]), mix(SKIN.dad.b, SKIN.dad.l, .4), { d: 3, sh: SKIN.dad.d })); }); }, face: { mouth: 'smile', brow: [2, 3], yaw: .1 }, tilt: .04 } };
const TRADER = { stand: { sh: [[-58, -388], [58, -388]], el: [[-104, -322], [104, -322]], wr: [[-84, -262], [84, -262]], hands: [['hold', .5, -1, 48], ['hold', -.5, 1, 48]], order: ['body', 'x', 'armL', 'armR'], x: c => { heap(c, 0, -282, 150, 6, ['#dd3b28', '#e4532c', '#d23028']); basin(c, 0, -278, 184); }, face: { mouth: 'grin', brow: [8, 4], yaw: -.06 }, tilt: .05 } };
