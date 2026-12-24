'use strict';
/* Characters. Units: child is ~210 tall, adults ~330. Origin at the ground between the feet, y up is negative.
   "L" means screen-left. */
const SKIN = {
  child: { b: '#96603c', l: '#bb7d4f', d: '#55301f', bl: '#e0553a', lip: '#7a382e' },
  gran: { b: '#8a5634', l: '#b37642', d: '#432417', bl: '#c24a30', lip: '#5e2b24' },
  dad: { b: '#633b24', l: '#855433', d: '#321a10', bl: '#a8402a', lip: '#4b231c' },
  mkt: { b: '#ad6d3e', l: '#d08f56', d: '#683a21', bl: '#e9603f', lip: '#8f3d33' },
};
const HAIR = '#261a19', HAIR_HI = '#5a4038';
const HEAD = P('M 0,-37 C 22,-37 38,-23 38,-3 C 38,10 34,22 25,30 C 17,36 8,38 0,38 C -8,38 -17,36 -25,30 C -34,22 -38,10 -38,-3 C -38,-23 -22,-37 0,-37 Z');

const EX = {
  calm: { mouth: 'smile', sq: 0.12 },
  happy: { mouth: 'grin', sq: 0.3, br: [-1.5, -0.05] },
  surprised: { mouth: 'o', wide: 1, br: [-5.5, 0.05] },
  sad: { mouth: 'sad', open: 0.72, look: [0, 0.7], br: [-1, 0.42], tear: 1 },
  thinking: { mouth: 'hmm', look: [0.75, -0.8], brL: [-0.5, -0.12], brR: [-4.5, 0.1], open: 0.92 },
  yum: { mouth: 'chew', closed: 'smile', br: [-2, 0] },
  wave: { mouth: 'grin', sq: 0.25, br: [-3, 0] },
  warm: { mouth: 'smile', sq: 0.35, br: [-1, 0] },
  laugh: { mouth: 'grin', closed: 'smile', br: [-2, 0] },
};

function skinG(g, sk, x0, y0, x1, y1) { return lg(g, x0, y0, x1, y1, sk.l, [0.7, sk.b]); }

/* ---------- hands ---------- */
function handPath(o) {
  const sp = o.spread == null ? 1 : o.spread, len = o.len == null ? 1 : o.len, s = o.side || 1;
  const parts = [ell(0, -5.2, 5.3, 5.7)];
  if (sp < 0.5) {
    const c = (o.curl || 0) * s;
    parts.push(tube([[0, -7], [c * 1.2, -8 - 3.4 * len], [c * 3.4, -8.6 - 6.6 * len]], 10.4, 8.6, 8));
    parts.push(tube([[3.4 * s, -3.4], [6.4 * s, -6], [6.9 * s, -9.6 * (0.7 + 0.3 * len)]], 4.1, 3.2, 6));
    return join.apply(null, parts);
  }
  const fx = [-3.6, -1.25, 1.2, 3.5], fL = [5.4, 7.0, 7.5, 6.6], fa = [-0.36, -0.13, 0.08, 0.3];
  for (let i = 0; i < 4; i++) {
    const a = fa[i] * sp, bx = fx[i] * s, by = -8.6 + Math.abs(fx[i]) * 0.25, L = fL[i] * len;
    const cv = (o.curl || 0) * L * 0.35;
    parts.push(tube([[bx, by], [bx + Math.sin(a) * s * L * 0.5 + cv * s, by - Math.cos(a) * L * 0.55], [bx + Math.sin(a) * s * L + cv * s * 1.6, by - Math.cos(a) * L * (1 - (o.curl || 0) * 0.25)]], 3.7, 3.1, 6));
  }
  const tx = 0.55 + 0.45 * sp;
  parts.push(tube([[3.6 * s, -3.2], [(6.2 + 1.2 * tx) * s, -5.2 - 1.2 * (1 - tx)], [(6.6 + 2.6 * tx) * s, -8.6 * (0.75 + 0.25 * len)]], 3.9, 3.0, 6));
  return join.apply(null, parts);
}
function hand(g, x, y, ang, k, sk, o) {
  o = o || {};
  at(g, x, y, ang, k, g => {
    form(g, handPath(o), skinG(g, sk, -6, -14, 6, 2), { sd: 2, sb: 3, rd: 1.1, rb: 1.3, box: [-13, -22, 26, 26] });
    if ((o.spread == null ? 1 : o.spread) < 0.5) { // finger divisions on the mitten
      const s = o.side || 1, len = o.len == null ? 1 : o.len, c = (o.curl || 0) * s;
      for (const fx of [-2.5, 0, 2.5]) ln(g, `M ${fx * 0.9 + c * 1.6},${-9.4 - 1.2 * len} L ${fx * 0.8 + c * 3.2},${-8.6 - 6.2 * len - (fx === 0 ? 2.4 : 1.6)}`, sk.d, 0.7, { a: 0.42 });
    }
  });
}

/* ---------- face ---------- */
function eye(g, x, y, rx, ry, e, sk, side, F) {
  at(g, x, y, 0, 1, g => {
    const lashC = '#1a0e0b';
    if (e.closed) {
      const up = e.closed === 'smile';
      ln(g, `M ${-rx - 0.5},${up ? 2.5 : -0.5} Q 0,${up ? -ry * 0.95 : ry * 0.75} ${rx + 0.5},${up ? 2.5 : -0.5}`, lashC, (F.lash || 2) + 0.3);
      if (F.flick) ln(g, `M ${side * (rx + 0.3)},${up ? 2.3 : -0.3} l ${side * 2.4},${up ? 0.8 : 1.6}`, lashC, 1.3);
      return;
    }
    const open = e.open == null ? 1 : e.open, sq = e.sq || 0;
    const ryy = ry * (e.wide ? 1.1 : 1);
    g.save(); g.clip(ell(0, 0, rx, ryy));
    g.fillStyle = lg(g, 0, -ryy, 0, ryy, '#cdb6ae', [0.42, '#fff7ec'], '#f1e2d6'); g.fillRect(-rx, -ryy, 2 * rx, 2 * ryy);
    const lx = (e.look ? e.look[0] : 0) * rx * 0.34, ly = (e.look ? e.look[1] : 0) * ryy * 0.3 + (e.wide ? 0 : 0.7);
    const ir = Math.min(rx, ry) * (e.wide ? 0.72 : 0.93);
    fl(g, ell(lx, ly, ir * 0.97, ir * 1.07), '#3a2013');
    fl(g, ell(lx, ly + ir * 0.5, ir * 0.72, ir * 0.5), '#8a4f24', { a: 0.85 });
    fl(g, ell(lx, ly - ir * 0.05, ir * 0.5, ir * 0.56), '#100807');
    fl(g, ell(lx - ir * 0.36, ly - ir * 0.44, ir * 0.3), '#fff');
    fl(g, ell(lx + ir * 0.42, ly + ir * 0.42, ir * 0.14), '#fff', { a: 0.85 });
    const cy = 1 - 2 * (ryy + 1) * open;
    fl(g, `M ${-rx - 1},1 Q 0,${cy} ${rx + 1},1 L ${rx + 1},${-ryy - 3} L ${-rx - 1},${-ryy - 3} Z`, sk.b);
    if (sq) fl(g, `M ${-rx - 1},1.5 Q 0,${1.5 + 2 * (ryy + 1) * (1 - sq)} ${rx + 1},1.5 L ${rx + 1},${ryy + 3} L ${-rx - 1},${ryy + 3} Z`, sk.l);
    g.restore();
    ln(g, `M ${-rx - 0.5},1.2 Q 0,${cy - 0.3} ${rx + 0.5},1.2`, lashC, F.lash || 2);
    if (F.flick) ln(g, `M ${side * (rx - 0.2)},0.6 q ${side * 1.4},-0.2 ${side * 2.2},-1.7`, lashC, 1.1);
    if (sq) ln(g, `M ${-rx + 0.5},${2.2 + (ryy) * (1 - sq) * 0.95} Q 0,${1.6 + 2 * (ryy + 1) * (1 - sq) - (ryy + 1) * (1 - sq) + 1.2} ${rx - 0.5},${2.2 + ryy * (1 - sq) * 0.95}`, sk.d, 0.8, { a: 0.35 });
  });
}
function mouth(g, kind, sk, F) {
  const lipC = F.lips ? sk.lip : sk.d, w = F.mw || 1;
  g.save(); g.scale(w, 1);
  if (kind === 'grin') {
    const m = P('M -11,-2.5 Q 0,2.5 11,-2.5 C 10,6 5,11 0,11 C -5,11 -10,6 -11,-2.5 Z');
    g.save(); g.fillStyle = '#571a20'; g.fill(m); g.clip(m);
    fl(g, ell(0, 11, 7, 5), '#e8727a');
    fl(g, 'M -12,-4 L 12,-4 L 10,2.2 Q 0,5.2 -10,2.2 Z', '#fffaf0');
    g.restore();
    ln(g, 'M -11,-2.5 Q 0,2.5 11,-2.5', lipC, 1.4);
    ln(g, 'M -12.6,-4 q -1.2,1.4 0.4,3', sk.d, 1, { a: 0.5 }); ln(g, 'M 12.6,-4 q 1.2,1.4 -0.4,3', sk.d, 1, { a: 0.5 });
    if (F.lips) ln(g, 'M -8,8.6 Q 0,13.6 8,8.6', sk.lip, 2.2, { a: 0.9 });
  } else if (kind === 'smile') {
    if (F.lips) { fl(g, 'M -10,-1 Q -4,-3.4 0,-1.8 Q 4,-3.4 10,-1 Q 0,3.5 -10,-1 Z', sk.lip); fl(g, 'M -10,-1 Q 0,3.5 10,-1 Q 5,8 0,8 Q -5,8 -10,-1 Z', sk.lip); fl(g, ell(-1, 4.3, 3.6, 1.2), '#fff', { a: 0.18 }); ln(g, 'M -10,-1 Q 0,3.6 10,-1', sk.d, 1.1, { a: 0.8 }); }
    else { ln(g, 'M -9,-1.5 Q 0,6.5 9,-1.5', lipC, 2); fl(g, ell(0, 7, 4, 1.4), sk.l, { a: 0.5 }); }
    ln(g, 'M -11.2,-3.2 q -1.2,1.6 0.6,3', sk.d, 1, { a: 0.45 }); ln(g, 'M 11.2,-3.2 q 1.2,1.6 -0.6,3', sk.d, 1, { a: 0.45 });
  } else if (kind === 'o') {
    const m = ell(0, 3, 4.6, 6); g.save(); g.fillStyle = '#571a20'; g.fill(m); g.clip(m); fl(g, ell(0, 9, 4, 3.4), '#e8727a'); fl(g, ell(0, -3.6, 3.4, 1.8), '#fffaf0'); g.restore();
    ln(g, m, lipC, 1.2, { a: 0.8 });
  } else if (kind === 'sad') {
    ln(g, 'M -7,4.5 Q 0,-1.5 7,4.5', lipC, 2); fl(g, ell(0, 7.2, 4.4, 1.5), sk.d, { a: 0.22 });
  } else if (kind === 'hmm') {
    ln(g, 'M -4,2.5 Q 2,3.4 7.5,0', lipC, 2); ln(g, 'M 8.6,-1.6 q 1.4,1.2 0.2,2.8', sk.d, 1, { a: 0.5 });
  } else if (kind === 'chew') {
    ln(g, 'M -6,0 Q 0,5 6,0', lipC, 2);
  }
  g.restore();
}
function face(g, sk, F, ex) {
  const e = ex || EX.calm;
  // blush
  for (const s of [-1, 1]) fl(g, ell(s * F.w * 0.62, F.mouthY - 7, F.w * 0.26, F.w * 0.17), rg(g, s * F.w * 0.62, F.mouthY - 7, 0, F.w * 0.26, sk.bl + 'aa', sk.bl + '00'), { a: F.blush == null ? 0.75 : F.blush });
  if (e.mouth === 'chew') for (const s of [-1, 1]) fl(g, ell(s * F.w * 0.6, F.mouthY - 3, F.w * 0.24, F.w * 0.2), rg(g, s * F.w * 0.6 - 2, F.mouthY - 5, 0, F.w * 0.24, sk.l + 'cc', sk.l + '00'));
  // nose
  at(g, 0, F.noseY, 0, F.nk || 1, g => {
    fl(g, ell(0, 2.4, 4.6, 1.7), sk.d, { a: 0.3 });
    fl(g, ell(-0.6, -0.8, 3.2, 2.5), rg(g, -1, -1.4, 0, 3.2, sk.l + 'ee', sk.l + '00'));
    fl(g, ell(-2.7, 1.9, 1.15, 0.75), sk.d, { a: 0.6 }); fl(g, ell(2.7, 1.9, 1.15, 0.75), sk.d, { a: 0.6 });
  });
  at(g, e.mouth === 'hmm' ? 2 : 0, F.mouthY, 0, 1, g => mouth(g, e.mouth, sk, F));
  for (const s of [-1, 1]) {
    const ee = Object.assign({}, e); if (F.sqMin) ee.sq = Math.max(ee.sq || 0, F.sqMin);
    eye(g, s * F.eyeDX, F.eyeY, F.erx, F.ery, ee, sk, s, F);
    const br = (s < 0 ? e.brL : e.brR) || e.br || [0, 0];
    at(g, s * F.eyeDX, F.eyeY - F.ery - 5.5 + br[0], s * br[1], 1, g => {
      fl(g, tube([[-s * (F.erx * 0.85), 1.2], [s * 1.5, -1.8], [s * (F.erx + 2.5), 1.6]], F.brow || 2.8, 1.3, 8), F.browC || '#21140f');
    });
  }
  if (e.tear) { fl(g, 'M ' + (-F.eyeDX - 4) + ',' + (F.eyeY + F.ery + 2) + ' q -3.2,5.4 0,7 q 3.2,-1.6 0,-7 Z', '#cfeaff', { a: 0.9 }); fl(g, ell(-F.eyeDX - 4.6, F.eyeY + F.ery + 7, 0.8), '#fff'); }
}
const FACE_CHILD = { w: 38, h: 37, eyeY: 3, eyeDX: 15.5, erx: 7.6, ery: 9, noseY: 14.5, mouthY: 23.5, lash: 2, flick: 1, brow: 2.6, nk: 0.9 };

function headBase(g, sk, F, o) {
  o = o || {};
  for (const s of [-1, 1]) {
    form(g, ell(s * (F.w - 0.5), F.eyeY + 3, 6.2, 8), sk.b, { sd: 2, sb: 3, rd: 1 });
    ln(g, `M ${s * (F.w + 1.5)},${F.eyeY - 1} q ${s * 2.6},3.4 ${s * -0.4},7`, sk.d, 1.1, { a: 0.45 });
    if (o.earring) { fl(g, ell(s * (F.w + 1), F.eyeY + 12.5, 2.6), o.earring); fl(g, ell(s * (F.w + 1) - 0.8, F.eyeY + 11.7, 0.9), '#fff', { a: 0.8 }); }
  }
  const hp = xf(HEAD, new DOMMatrix().scale(F.w / 38, F.h / 37));
  form(g, hp, lg(g, -F.w, -F.h, F.w * 0.7, F.h, sk.l, [0.62, sk.b]), { sd: 7, sb: 12, rd: 2.2, rb: 2.6 });
  return hp;
}

/* ---------- child ---------- */
function childHairBack(g) {
  for (const s of [-1, 1]) {
    const parts = [ell(s * 32, -35, 14.5)];
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + 0.2; parts.push(ell(s * 32 + Math.cos(a) * 13.5, -35 + Math.sin(a) * 13.5, 5.6)); }
    form(g, join.apply(null, parts), HAIR, { sd: 5, sb: 7, rd: 2.4, rb: 3, rim: '#d99a62', box: [s * 32 - 21, -56, 42, 42] });
    const r = rng(s > 0 ? 5 : 9);
    for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 16, x = s * 32 + Math.cos(a) * d, y = -35 + Math.sin(a) * d; ln(g, `M ${x},${y} q 1.6,-2 3,0`, HAIR_HI, 0.9, { a: 0.55 }); }
  }
}
function childHairFront(g, sk) {
  const cap = P('M -38.6,3 C -41.5,-24 -24,-41 0,-41 C 24,-41 41.5,-24 38.6,3 C 37.5,-7 33,-17 24,-21.5 C 15,-26 6,-24.5 0,-25.5 C -6,-24.5 -15,-26 -24,-21.5 C -33,-17 -37.5,-7 -38.6,3 Z');
  form(g, cap, HAIR, {
    sd: 3, sb: 5, rd: 1.6, rb: 2.4, rim: '#c98d5e', in: g => {
      // cornrows sweeping from the hairline up to each puff
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
        const x0 = s * (1 + i * 8.2), y0 = -25 + i * i * 0.55 + (i === 4 ? 6 : 0);
        ln(g, `M ${x0},${y0 + 1} Q ${s * (4 + i * 6)},${-38 + i * 1.5} ${s * 27},${-33 + i * 2.2}`, sk.b, 0.9, { a: 0.55 });
        ln(g, `M ${x0 + s * 4},${y0 - 1} Q ${s * (8 + i * 6)},${-37 + i * 1.5} ${s * 27},${-32 + i * 2.2}`, HAIR_HI, 2.2, { a: 0.6, dash: [1.5, 1.7] });
      }
    }
  });
  for (const s of [-1, 1]) { // bobbles
    for (const [dx, dy, c] of [[23.5, -26.5, '#ffc93c'], [27.5, -22.5, '#ff6f61']]) {
      form(g, ell(s * dx, dy, 3.3), c, { sd: 1.2, sb: 1.5, rd: 0.8, rb: 1 }); fl(g, ell(s * dx - 1, dy - 1, 0.9), '#fff', { a: 0.8 });
    }
  }
}
const GING = { v: null };
function gingham(g) {
  return GING.v || (GING.v = pat(g, 7, 7, (t) => {
    t.fillStyle = '#e9f4f1'; t.fillRect(0, 0, 7, 7);
    t.fillStyle = 'rgba(22,128,134,.62)'; t.fillRect(0, 0, 3.5, 7); t.fillRect(0, 0, 7, 3.5);
  }));
}
const POSE = {
  stand: {
    aL: { e: [-23, -103], h: [-25, -80], ha: 3.25 }, aR: { e: [23, -103], h: [25, -80], ha: -3.25 },
    lL: { k: [-10.5, -34], f: [-11.5, -5], fa: 0.1 }, lR: { k: [10.5, -34], f: [11.5, -5], fa: -0.1 },
  },
  wave: {
    tilt: -0.07, lean: 0.03,
    aL: { e: [-23, -103], h: [-26, -80], ha: 3.3 },
    aR: { e: [38, -112], h: [54, -146], ha: 0.3, spread: 1.2, len: 1.05, thumb: -1 },
    lL: { k: [-10.5, -34], f: [-12, -5], fa: 0.12 }, lR: { k: [11, -34], f: [13, -5], fa: -0.16 },
  },
  run: {
    lean: 0.16, by: -9, tilt: 0.05, air: 1,
    aL: { e: [-30, -108], h: [-22, -90], ha: 0.9, len: 0.3, spread: 0.2, back: 0 },
    aR: { e: [30, -100], h: [40, -82], ha: 2.3, len: 0.3, spread: 0.2 },
    lL: { k: [-19, -44], f: [-33, -22], fa: 0.95, side: 1 }, lR: { k: [13, -36], f: [8, -6], fa: -0.5, side: 1 },
    sway: 1,
  },
  sit: {
    by: 6, sit: 1, tilt: 0.04,
    aL: { e: [-31, -92], h: [-19, -79], ha: 1.25, len: 0.45, spread: 0.3, thumb: 1 },
    aR: { e: [32, -104], h: [18, -121], ha: -0.9, len: 0.01, spread: 0.3, hide: 1 },
    lL: { k: [-16, -50], f: [-15, -17], fa: 0.16 }, lR: { k: [16, -50], f: [15, -15], fa: -0.16 },
  },
  hold: { // hand up to hold grandmother's hand (screen-left)
    tilt: -0.1, hx: -2,
    aL: { e: [-30, -108], h: [-40, -124], ha: -0.9, len: 0.5, spread: 0.3, curl: 0.3 },
    aR: { e: [29, -106], h: [43, -93], ha: 2.05, len: 0.95, spread: 0.25, thumb: -1 },
    lL: { k: [-10.5, -34], f: [-12, -5], fa: 0.12 }, lR: { k: [11, -34], f: [13, -5], fa: -0.14 },
  },
};
function shoe(g, f, fa, o) {
  at(g, f[0], f[1], fa, 1, g => {
    if (o && o.side) { // side-ish view for running
      form(g, P('M -6,-4 C -6,-8 3,-8 6,-5 L 13,0 C 15,2 14,5.5 11,5.5 L -5,5.5 C -8,5.5 -8,0 -6,-4 Z'), '#3b2a2a', { sd: 2, sb: 3 });
      fl(g, P('M -7,4 L 13.5,4 L 12,6.5 L -6,6.5 Z'), '#e9dccb');
    } else {
      form(g, P('M -7,-6 C -7,-10 7,-10 7,-6 L 8.6,2 C 9,7 -9,7 -8.6,2 Z'), '#3b2a2a', { sd: 2, sb: 3 });
      fl(g, P('M -8.7,3 C -8,7.6 8,7.6 8.7,3 C 6,5.6 -6,5.6 -8.7,3 Z'), '#e9dccb');
      ln(g, 'M -6.6,-3.6 Q 0,-1.4 6.6,-3.6', '#6b5350', 1.6);
      fl(g, ell(0, -2.6, 1.3), '#d9b24a');
    }
  });
}
function child(g, poseName, ex, o) {
  o = o || {};
  const p = POSE[poseName || 'stand'], sk = SKIN.child, F = FACE_CHILD;
  const by = p.sit ? 0 : (p.by || 0), lean = p.lean || 0;
  const hipY = -66 + (p.sit ? p.by : 0);
  const T = (x, y) => { // torso space -> character space
    const dx = x, dy = y + 66, c = Math.cos(lean), s = Math.sin(lean);
    return [dx * c - dy * s, hipY + dx * s + dy * c + by];
  };
  const headC = T(0 + (p.hx || 0), -167), tilt = (p.tilt || 0) + lean * 0.5;
  // ground shadow
  if (!o.noShadow) soft(g, ell(6, 2, (p.sit ? 62 : 34) - (p.air ? 8 : 0), 5), Lgt.shade, 5, 'multiply', 0.8);
  if (p.sit) stool(g);
  // hair behind
  at(g, headC[0], headC[1], tilt, 1, childHairBack);
  // legs
  const legs = [['lL', -9], ['lR', 9]];
  for (const [key, hx] of legs) {
    const L = p[key], hip = p.sit ? [hx * 1.1, hipY + 2] : T(hx, -68);
    const k = [L.k[0], L.k[1] + by], f = [L.f[0], L.f[1] + (p.air ? 0 : 0) + by * (p.air ? 0.3 : 1) * (p.sit ? 0 : 1)];
    form(g, tube([hip, k, f], 15.5, 11), skinG(g, sk, hip[0] - 8, hip[1], hip[0] + 8, f[1]), { sd: 3.5, sb: 5 });
    const s0 = [lerp(k[0], f[0], 0.5), lerp(k[1], f[1], 0.5)];
    form(g, tube([s0, f], 12, 11.4), '#f6f1e6', { sd: 3, sb: 4 });
    
    shoe(g, [f[0], f[1] + 1], L.fa, L);
  }
  // arms behind the body
  const arm = (key, hx) => {
    const A = p[key], sh = T(hx, -122), sgn = hx < 0 ? -1 : 1;
    form(g, tube([sh, A.e, A.h], 11.8, 9), skinG(g, sk, sh[0] - 6, sh[1] - 6, sh[0] + 6, A.h[1] + 6), { sd: 3, sb: 4.5, rd: 1.4, rb: 1.8 });
    if (!A.hide) hand(g, A.h[0], A.h[1], A.ha, 1.08, sk, { spread: A.spread == null ? 0.2 : A.spread, len: A.len == null ? 0.72 : A.len, side: A.thumb || -sgn * (Math.cos(A.ha) < 0 ? -1 : 1), curl: A.curl });
    // sleeve
    const m = [lerp(sh[0], A.e[0], 0.62), lerp(sh[1], A.e[1], 0.62)];
    form(g, tube([[sh[0] - sgn * 1, sh[1] + 1], m], 15, 14.5), gingham(g), { sd: 3, sb: 4 });
    { const dx = A.e[0] - sh[0], dy = A.e[1] - sh[1], dl = Math.hypot(dx, dy) || 1, px = -dy / dl * 7.4, py = dx / dl * 7.4; ln(g, `M ${m[0] - px},${m[1] - py} L ${m[0] + px},${m[1] + py}`, '#fbf7ee', 2.6); }
  };
  // dress
  const dress = () => {
    g.save(); g.translate(0, by + (p.sit ? p.by : 0)); g.translate(0, -66); g.rotate(lean); g.translate(0, 66);
    const sw = p.sway ? 6 : 0;
    const d = p.sit
      ? P('M -13,-128 Q 0,-123 13,-128 L 18,-125 C 21,-116 21,-106 20,-99 L 31,-76 C 36,-66 31,-61 23,-62 Q 12,-57 0,-61 Q -12,-57 -23,-62 C -31,-61 -36,-66 -31,-76 L -20,-99 C -21,-106 -21,-116 -18,-125 Z')
      : P(`M -13,-128 Q 0,-123 13,-128 L 18,-125 C 21,-116 21,-106 20,-99 L ${32 + sw},-59 Q ${24 + sw},-53 ${16 + sw * 0.8},-56 Q ${8 + sw * 0.6},-51 ${sw * 0.5},-55 Q ${-8 + sw * 0.3},-51 -16,-56 Q -24,-53 -32,-59 L -20,-99 C -21,-106 -21,-116 -18,-125 Z`);
    form(g, d, gingham(g), {
      sd: 6, sb: 9, in: g => {
        // folds from the waistband
        g.globalCompositeOperation = 'multiply';
        for (const [x0, x1, w] of [[-12, -22, 5], [-3, -6, 4], [7, 13, 5], [15, 27, 4]]) fl(g, `M ${x0},-97 L ${x1 - w + sw * 0.5},-52 L ${x1 + w * 0.2 + sw * 0.5},-52 Z`, lg(g, 0, -97, 0, -52, '#8c7fc000', '#8c7fc0'), { a: 0.55 });
        g.globalCompositeOperation = 'screen';
        for (const [x0, x1, w] of [[-8, -14, 3], [2, 3, 3], [11, 20, 3]]) fl(g, `M ${x0},-96 L ${x1 - w + sw * 0.5},-52 L ${x1 + w + sw * 0.5},-52 Z`, lg(g, 0, -97, 0, -52, '#ffe2a800', '#ffe2a8'), { a: 0.35 });
        g.globalCompositeOperation = 'source-over';
        // waistband
        fl(g, 'M -21,-103 Q 0,-99 21,-103 L 21,-97 Q 0,-93 -21,-97 Z', '#0f6f78');
        fl(g, 'M -21,-103 Q 0,-99 21,-103 L 21,-101.6 Q 0,-97.6 -21,-101.6 Z', '#fff', { a: 0.25 });
        // collar
        fl(g, 'M -14,-129 Q -8,-124 0,-124 L -3,-115 Q -11,-116 -15,-122 Z', '#fbf7ee');
        fl(g, 'M 14,-129 Q 8,-124 0,-124 L 3,-115 Q 11,-116 15,-122 Z', '#fbf7ee');
        ln(g, 'M -3,-115 Q -11,-116 -15,-122', '#c9c2d6', 0.7); ln(g, 'M 3,-115 Q 11,-116 15,-122', '#c9c2d6', 0.7);
        fl(g, ell(0, -110, 1.3), '#fbf7ee'); fl(g, ell(0, -105.5, 1.3), '#fbf7ee');
        // shadow under the chin
        fl(g, ell(0, -128, 15, 6), Lgt.shade, { op: 'multiply', a: 0.5 });
      }
    });
    g.restore();
  };
  if (p.aL.back) arm('aL', -16); if (p.aR.back) arm('aR', 16);
  dress();
  if (p.sit) bowl(g, -8, -86, 0.92);
  if (o.pack) for (const s of [-1, 1]) { const a = T(s * 12, -127), b = T(s * 16.5, -100); form(g, tube([a, b], 6, 6.5), '#f0643c', { sd: 1.5, sb: 2.5 }); }
  if (o.mid) o.mid(g, p, T);
  // neck
  const n0 = T(0, -124), n1 = T(0, -134);
  fl(g, tube([n0, n1], 13, 13), sk.b); fl(g, tube([n0, n1], 13, 13), Lgt.shade, { op: 'multiply', a: 0.45 });
  if (!p.aL.back) arm('aL', -16); if (!p.aR.back) arm('aR', 16);
  // head
  at(g, headC[0], headC[1], tilt, 1, g => {
    headBase(g, sk, F); face(g, sk, F, ex); childHairFront(g, sk);
  });
  if (p.sit) { ln(g, 'M 17,-125 L 7,-134', '#c9ccd6', 2.2); form(g, ell(5, -135.5, 4.2, 3, -0.7), '#dfe2ea', { sd: 1, sb: 1.5 }); fl(g, ell(4.6, -136.2, 2.8, 1.8, -0.7), '#e8782c'); hand(g, 18, -122, -0.9, 1.08, sk, { len: 0.35, spread: 0.2, side: -1 }); }
  if (o.front) o.front(g, p, T);
}

function stool(g) { // a low wooden bench
  for (const x of [-50, 50]) form(g, tube([[x, -52], [x * 1.06, -2]], 9, 8), '#9a6238', { sd: 2, sb: 3 });
  ln(g, 'M -51,-22 L 51,-22', '#7d4d2b', 5);
  form(g, rr(-66, -62, 132, 11, 4), lg(g, 0, -62, 0, -51, '#cf9258', '#a86c3c'), { sd: 2.5, sb: 4, in: g => { ln(g, 'M -60,-57 L 60,-58', '#8a5630', 0.7, { a: 0.5 }); } });
}
function bowl(g, x, y, k) {
  at(g, x, y, 0, k, g => {
    form(g, P('M -15,-4 C -14,8 -8,11 0,11 C 8,11 14,8 15,-4 Z'), lg(g, -15, 0, 15, 0, '#fff6e6', '#e9d9c4'), { sd: 3, sb: 4 });
    ln(g, 'M -13.5,1 Q 0,5 13.5,1', '#2f7fa0', 1.6, { a: 0.9 });
    form(g, P('M -13,-4 C -11,-12 -4,-14 0,-14 C 5,-14 11,-11 13,-4 Z'), '#e8782c', { sd: 2, sb: 3 });
    const r = rng(3); for (let i = 0; i < 26; i++) fl(g, ell(-10 + r() * 20, -5 - r() * 7, 0.9, 0.55, r() * 3), r() > 0.5 ? '#ffb057' : '#c9541c');
    fl(g, ell(4, -10, 2, 1.4), '#3f8f3a'); fl(g, ell(-5, -8, 2.4, 2), '#7d3f22');
    fl(g, ell(0, -4, 15, 2.6), '#fffaf0'); fl(g, ell(0, -4, 13.4, 1.6), '#e8782c');
  });
}

/* ---------- cloth patterns ---------- */
const PATS = {};
function adire(g, key, base, ink) {
  return PATS[key] || (PATS[key] = pat(g, 34, 34, t => {
    t.fillStyle = base; t.fillRect(0, 0, 34, 34); t.strokeStyle = ink; t.fillStyle = ink; t.lineWidth = 1.1; t.lineCap = 'round';
    for (const [cx, cy] of [[8.5, 8.5], [25.5, 25.5]]) { for (let r = 1.6; r < 7; r += 2.5) { t.beginPath(); t.setLineDash([1.3, 1.7]); t.arc(cx, cy, r, 0, TAU); t.stroke(); } }
    t.setLineDash([]);
    for (const [cx, cy] of [[25.5, 8.5], [8.5, 25.5]]) { for (let i = 0; i < 4; i++) { t.save(); t.translate(cx, cy); t.rotate(i * TAU / 4 + 0.4); t.beginPath(); t.ellipse(0, -4, 1.3, 2.8, 0, 0, TAU); t.fill(); t.restore(); } }
  }));
}
function ankara(g, key, base, c1, c2, c3) {
  return PATS[key] || (PATS[key] = pat(g, 30, 30, t => {
    t.fillStyle = base; t.fillRect(0, 0, 30, 30);
    const flower = (cx, cy) => {
      t.fillStyle = c1; for (let i = 0; i < 8; i++) { t.save(); t.translate(cx, cy); t.rotate(i * TAU / 8); t.beginPath(); t.ellipse(0, -6.4, 2.5, 4.4, 0, 0, TAU); t.fill(); t.restore(); }
      t.fillStyle = c2; t.beginPath(); t.arc(cx, cy, 4, 0, TAU); t.fill();
      t.fillStyle = c3; t.beginPath(); t.arc(cx, cy, 1.9, 0, TAU); t.fill();
    };
    for (const [x, y] of [[0, 0], [30, 0], [0, 30], [30, 30], [15, 15]]) flower(x, y);
    t.fillStyle = c3; for (const [x, y] of [[15, 0], [0, 15], [30, 15], [15, 30]]) { t.beginPath(); t.arc(x, y, 1.5, 0, TAU); t.fill(); t.strokeStyle = c2; t.lineWidth = 0.8; t.beginPath(); t.arc(x, y, 3.2, 0, TAU); t.stroke(); }
  }));
}
function folds(g, list, y0, y1, dark, light) { // list of [xTop,xBot,w,isLight]
  for (const [a, b, w, hi] of list) {
    g.globalCompositeOperation = hi ? 'screen' : 'multiply';
    const c = hi ? (light || '#ffe2a8') : (dark || '#8477bd');
    fl(g, `M ${a},${y0} L ${b - w},${y1} L ${b + w},${y1} Z`, lg(g, 0, y0, 0, y1, c + '00', c), { a: hi ? 0.3 : 0.6 });
  }
  g.globalCompositeOperation = 'source-over';
}
function slipper(g, x, y, sk, col, rot) {
  at(g, x, y, rot || 0, 1, g => {
    fl(g, P('M -10,2 C -10,8 10,8 10,2 C 10,5 -10,5 -10,2 Z'), '#3a2a26');
    form(g, P('M -8,-7 C -8,-11 8,-11 8,-7 L 9.5,2 C 9.5,6.5 -9.5,6.5 -9.5,2 Z'), skinG(g, sk, -8, -10, 8, 6), { sd: 2, sb: 3 });
    for (const tx of [-5.2, -1.8, 1.8, 5.2]) ln(g, `M ${tx},3.4 l 0,1.8`, sk.d, 0.7, { a: 0.5 });
    form(g, P('M -9,-5.5 Q 0,-1 9,-5.5 L 9.4,-1 Q 0,3.2 -9.4,-1 Z'), col, { sd: 1.5, sb: 2 });
  });
}
function glasses(g, F, col) {
  for (const s of [-1, 1]) {
    fl(g, ell(s * F.eyeDX, F.eyeY + 0.5, 10.6, 10), lg(g, -8, -8, 8, 10, '#ffffff', '#ffffff00'), { a: 0.08 });
    ln(g, ell(s * F.eyeDX, F.eyeY + 0.5, 10.6, 10), col, 1.7);
    ln(g, `M ${s * (F.eyeDX + 10.4)},${F.eyeY - 1.5} L ${s * (F.w + 1)},${F.eyeY - 3}`, col, 1.5);
    ln(g, `M ${s * F.eyeDX - 6},${F.eyeY - 6.5} q 3,-2.4 6,-2.6`, '#fff', 1.1, { a: 0.5 });
  }
  ln(g, `M ${-F.eyeDX + 10.4},${F.eyeY - 1} Q 0,${F.eyeY - 5} ${F.eyeDX - 10.4},${F.eyeY - 1}`, col, 1.7);
}

/* ---------- grandmother ---------- */
const FACE_GRAN = { w: 36, h: 37, eyeY: 2, eyeDX: 14.6, erx: 6.9, ery: 7.4, noseY: 14, mouthY: 24, lash: 1.8, brow: 2.4, browC: '#8f8782', lips: 1, sqMin: 0.34, nk: 1.12, blush: 0.6, mw: 0.95 };
function gele(g, c1, c2, c3) {
  const stripes = (g, d, n, step) => { for (let i = 0; i < n; i++) { g.save(); g.translate(0, -i * step); ln(g, d, i % 2 ? c2 : c3, i % 2 ? 1.6 : 0.8, { a: 0.75 }); g.restore(); } };
  // tall fan behind
  form(g, P('M -40,-12 C -66,-40 -58,-84 -22,-88 C -4,-96 30,-98 52,-78 C 70,-60 62,-28 40,-12 Z'), lg(g, -50, -90, 50, -10, c2, [0.5, c1]), { sd: 8, sb: 12, in: g => stripes(g, 'M -70,-20 C -50,-70 30,-90 70,-40', 9, -9) });
  form(g, P('M -42,-14 C -58,-36 -50,-68 -18,-72 C 6,-80 40,-76 52,-56 C 60,-40 52,-22 40,-12 Z'), lg(g, -50, -70, 50, -10, c2, [0.6, c1]), { sd: 6, sb: 9, in: g => stripes(g, 'M -60,-10 C -40,-56 30,-70 62,-26', 8, -8) });
  form(g, P('M -41,-10 C -50,-30 -40,-52 -10,-56 C 14,-62 42,-54 46,-36 C 48,-24 44,-14 39,-8 Z'), lg(g, -50, -60, 50, -10, c2, [0.6, c1]), { sd: 5, sb: 8, in: g => stripes(g, 'M -56,-2 C -36,-44 30,-56 58,-14', 7, -7) });
}
function geleFront(g, c1, c2, c3) {
  form(g, P('M -38.5,2 C -42,-24 -24,-42 0,-42 C 24,-42 42,-24 38.5,2 C 36,-12 28,-21 14,-25 C 4,-28 -10,-28 -20,-23 C -30,-18 -36,-10 -38.5,2 Z'), lg(g, -40, -42, 40, 0, c2, [0.55, c1]), {
    sd: 4, sb: 6, in: g => { for (let i = 0; i < 6; i++) ln(g, `M -44,${-2 - i * 6} C -30,${-30 - i * 5} 20,${-38 - i * 5} 44,${-6 - i * 6}`, i % 2 ? c2 : c3, i % 2 ? 1.6 : 0.8, { a: 0.75 }); }
  });
}
function gran(g, pose, ex, o) {
  o = o || {};
  const sk = SKIN.gran, F = FACE_GRAN, c = o.reach || [44, -128];
  if (!o.noShadow) soft(g, ell(8, 2, 52, 6.5), Lgt.shade, 6, 'multiply', 0.8);
  const buba = adire(g, 'ad1', '#5a78d0', '#9fb4f2'), iro = adire(g, 'ad2', '#2a3378', '#5a6ec4');
  slipper(g, -15, -6, sk, '#8a3b2c', 0.1); slipper(g, 15, -6, sk, '#8a3b2c', -0.1);
  // iro (wrapper)
  form(g, P('M -37,-150 C -44,-120 -40,-50 -31,-13 Q -14,-8 0,-11 Q 16,-7 31,-13 C 40,-50 44,-120 37,-150 Z'), iro, {
    sd: 12, sb: 15, in: g => {
      folds(g, [[-20, -24, 6], [-4, -8, 5], [22, 26, 6]], -140, -10);
      fl(g, 'M 6,-150 C 10,-100 12,-50 15,-8 L 23,-8 C 18,-60 16,-110 14,-150 Z', '#141a45', { op: 'multiply', a: 0.35 });
      ln(g, 'M 6,-150 C 10,-100 12,-50 15,-9', '#dfe6fb', 1, { a: 0.5 });
      fl(g, 'M -45,-20 L 45,-20 L 45,-6 L -45,-6 Z', '#141a45', { op: 'multiply', a: 0.3 });
      fl(g, 'M -45,-150 L 45,-150 L 45,-108 Q 0,-100 -45,-108 Z', lg(g, 0, -124, 0, -104, '#141a45', '#141a4500'), { op: 'multiply', a: 0.6 });
    }
  });
  // far arm (screen-left) with bag
  const shL = [-27, -211], eL = [-41, -168], hL = [-39, -128];
  const arm = (sh, e, h, ha, side, hp) => {
    form(g, tube([sh, e, h], 15, 11), skinG(g, sk, sh[0] - 8, sh[1], sh[0] + 8, h[1]), { sd: 3.5, sb: 5 });
    hand(g, h[0], h[1], ha, 1.3, sk, Object.assign({ spread: 0.2, len: 0.72, side: side }, hp));
    const m = [lerp(sh[0], e[0], 0.95), lerp(sh[1], e[1], 0.95)];
    form(g, tube([[sh[0], sh[1] + 2], [lerp(sh[0], e[0], 0.5), lerp(sh[1], e[1], 0.5)], m], 25, 29), buba, { sd: 5, sb: 7, in: g => folds(g, [[sh[0], m[0] - 6, 4], [sh[0] + 4, m[0] + 8, 3, 1]], sh[1], m[1] + 10) });
  };
  if (pose !== 'nobag') {
    at(g, hL[0] - 1, hL[1] - 4, 0.04, 1, g => {
      ln(g, 'M -9,12 C -12,-8 12,-8 9,12', '#5b2f1c', 3);
      form(g, P('M -19,10 L 19,10 C 22,24 21,36 18,42 L -18,42 C -21,36 -22,24 -19,10 Z'), lg(g, -20, 10, 20, 42, '#b5673a', '#8f4a28'), { sd: 4, sb: 6 });
      ln(g, 'M -18.5,17 L 18.5,17', '#6e391f', 1.2, { a: 0.6 }); fl(g, rr(-4, 13, 8, 7, 2), '#e3b34b');
      // greens poking out
      for (const [x, r] of [[-9, -0.3], [-2, 0.1], [6, 0.35]]) fl(g, tube([[x, 11], [x + r * 14, -2]], 5, 2), '#4f8f3d');
    });
  }
  arm(shL, eL, hL, 3.2, 1);
  // buba (blouse)
  form(g, P('M -16,-221 Q 0,-212 16,-221 L 30,-215 C 37,-205 38,-180 39,-150 C 40,-138 38,-130 36,-126 Q 18,-120 0,-123 Q -18,-120 -36,-126 C -38,-130 -40,-138 -39,-150 C -38,-180 -37,-205 -30,-215 Z'), buba, {
    sd: 8, sb: 12, in: g => {
      folds(g, [[-22, -30, 5], [20, 30, 5], [0, -4, 4]], -200, -122);
      fl(g, ell(0, -222, 20, 9), Lgt.shade, { op: 'multiply', a: 0.55 });
      ln(g, 'M -16,-221 Q 0,-211 16,-221', '#dfe6fb', 2.2, { a: 0.85 });
      ln(g, 'M 0,-215 L 0,-198', '#dfe6fb', 1.1, { a: 0.7 });
      ln(g, 'M -36,-127.5 Q -18,-121.5 0,-124.5 Q 18,-121.5 36,-127.5', '#dfe6fb', 1.6, { a: 0.75 });
    }
  });
  // neck + beads
  fl(g, tube([[0, -214], [0, -228]], 17, 16), sk.b); fl(g, tube([[0, -214], [0, -228]], 17, 16), Lgt.shade, { op: 'multiply', a: 0.5 });
  for (let i = 0; i <= 10; i++) { const t = i / 10, x = lerp(-13, 13, t), y = -217 + Math.sin(t * Math.PI) * 9; form(g, ell(x, y, 2.5), '#e8553d', { sd: 1, sb: 1.2, rd: 0.7, rb: 0.8 }); }
  // near arm
  arm([27, -211], [42, -170], c, 3.05, -1, o.handPose);
  // head
  at(g, 0 + (o.hx || 0), -252, o.tilt == null ? 0.04 : o.tilt, 1, g => {
    gele(g, '#d9871f', '#f6c14b', '#fbe6a2');
    fl(g, ell(-33, -8, 6, 9), '#b9b2ad'); fl(g, ell(33, -8, 6, 9), '#b9b2ad');
    headBase(g, sk, F, { earring: '#f2c14e' });
    // age: smile lines, soft under-eye
    for (const s of [-1, 1]) { ln(g, `M ${s * 6.5},${F.noseY + 1} Q ${s * 13},${F.mouthY - 7} ${s * 13.5},${F.mouthY + 1.5}`, sk.d, 1, { a: 0.35 }); ln(g, `M ${s * 9},${F.eyeY + 8.6} q ${s * 5},2.4 ${s * 10},0`, sk.d, 0.8, { a: 0.28 }); ln(g, `M ${s * 23},${F.eyeY - 1} l ${s * 3.4},-1.6 M ${s * 23.2},${F.eyeY + 1.2} l ${s * 3.6},0.6`, sk.d, 0.7, { a: 0.35 }); }
    ln(g, 'M -9,-17 Q 0,-19 9,-17', sk.d, 0.8, { a: 0.22 });
    face(g, sk, F, ex || EX.warm);
    glasses(g, F, '#6d4423');
    geleFront(g, '#d9871f', '#f6c14b', '#fbe6a2');
  });
}

/* ---------- father ---------- */
const FACE_DAD = { w: 37.5, h: 40, eyeY: 0, eyeDX: 15, erx: 7.4, ery: 8.3, noseY: 12.5, mouthY: 23.5, lash: 1.9, brow: 3.8, nk: 1.2, blush: 0.35, sqMin: 0.2 };
function dad(g, pose, ex, o) {
  o = o || {};
  const sk = SKIN.dad, F = FACE_DAD, cloth = '#efe2c8', cloth2 = '#e2d0ae', trim = '#b5532f';
  if (!o.noShadow) soft(g, ell(8, 2, 50, 6.5), Lgt.shade, 6, 'multiply', 0.8);
  // legs
  for (const s of [-1, 1]) {
    form(g, tube([[s * 14, -150], [s * 15, -80], [s * 16, -12]], 31, 24), lg(g, -30, 0, 30, 0, cloth, cloth2), { sd: 5, sb: 8, in: g => folds(g, [[s * 12, s * 10, 3], [s * 16, s * 19, 2, 1]], -120, -10, '#8477bd') });
    at(g, s * 16, -5, 0, 1, g => {
      form(g, P('M -10,-8 C -10,-13 10,-13 10,-8 L 12,2 C 12,7 -12,7 -12,2 Z'), '#5a3220', { sd: 2.5, sb: 3.5 });
      fl(g, P('M -12,3 C -11,8 11,8 12,3 C 8,6 -8,6 -12,3 Z'), '#2a1812'); ln(g, 'M -8,-6 Q 0,-2 8,-6', '#7b4a30', 1.6);
    });
  }
  const arm = (sh, e, h, ha, side, hp, w) => {
    form(g, tube([sh, e, h], 25, 18), lg(g, sh[0] - 12, sh[1], sh[0] + 12, sh[1] + 30, cloth, cloth2), { sd: 5, sb: 8, in: g => { const m = lerp2(e, h, 0.82), dx = h[0] - e[0], dy = h[1] - e[1], dl = Math.hypot(dx, dy) || 1; ln(g, `M ${m[0] + dy / dl * 12},${m[1] - dx / dl * 12} L ${m[0] - dy / dl * 12},${m[1] + dx / dl * 12}`, trim, 1.6, { a: 0.85 }); } });
    hand(g, h[0], h[1], ha, 1.6, sk, Object.assign({ spread: 0.2, len: 0.72, side: side }, hp));
  };
  // far arm
  if (pose === 'wave') arm([-38, -257], [-64, -246], [-70, -296], -0.12, 1, { spread: 1.15, len: 1 });
  else arm([-36, -258], [-47, -208], [-42, -160], 3.2, 1);
  // kaftan body
  form(g, P('M -17,-272 Q 0,-264 17,-272 L 40,-266 C 50,-252 46,-210 40,-180 L 46,-122 Q 22,-114 0,-118 Q -22,-114 -46,-122 L -40,-180 C -46,-210 -50,-252 -40,-266 Z'), lg(g, -40, -270, 40, -130, cloth, cloth2), {
    sd: 9, sb: 13, in: g => {
      folds(g, [[-24, -30, 5], [24, 32, 5], [-6, -10, 3, 1], [10, 16, 3, 1]], -230, -124);
      fl(g, ell(0, -272, 22, 10), Lgt.shade, { op: 'multiply', a: 0.5 });
      // embroidered placket
      fl(g, 'M -7,-268 L 7,-268 L 6,-212 Q 0,-206 -6,-212 Z', trim, { a: 0.92 });
      for (let y = -262; y < -214; y += 6) { ln(g, `M -4,${y} L 0,${y + 3} L 4,${y}`, '#f4c871', 1); }
      ln(g, 'M -17,-272 Q 0,-262 17,-272', trim, 2.6);
      fl(g, rr(14, -238, 15, 17, 2), cloth2); ln(g, rr(14, -238, 15, 17, 2), trim, 0.9, { a: 0.7 });
      ln(g, 'M -45.5,-127 Q -22,-119 0,-123 Q 22,-119 45.5,-127', trim, 1.6, { a: 0.8 }); for (const s of [-1, 1]) ln(g, `M ${s * 30},-121 l ${s * -1},-20`, '#b9a78a', 1, { a: 0.7 });
    }
  });
  fl(g, tube([[0, -264], [0, -280]], 18, 17), sk.b); fl(g, tube([[0, -264], [0, -280]], 18, 17), Lgt.shade, { op: 'multiply', a: 0.5 });
  // near arm holds a phone at the chest
  at(g, 24, -196, -0.22, 1, g => { form(g, rr(-8, -15, 16, 28, 3), '#22252e', { sd: 2, sb: 3 }); fl(g, rr(-6.5, -13, 13, 23, 2), lg(g, -6, -13, 6, 10, '#8fd3e8', '#3f7fb5')); fl(g, 'M -6.5,-13 L 2,-13 L -6.5,2 Z', '#fff', { a: 0.25 }); });
  arm([38, -257], [54, -212], [31, -187], -0.75, -1, { len: 0.42, spread: 0.35 });
  at(g, 0, -302, o.tilt == null ? -0.03 : o.tilt, 1, g => {
    const hp = headBase(g, sk, F);
    // beard
    g.save(); g.clip(hp);
    fl(g, 'M -40,8 L -35.4,9 C -33,20 -28,29 -21,28 C -15,27 -13,18 -8,17.2 Q -3,16.6 0,18.8 Q 3,16.6 8,17.2 C 13,18 15,27 21,28 C 28,29 33,20 35.4,9 L 40,8 L 40,46 L -40,46 Z', lg(g, 0, 4, 0, 40, '#33231f', '#1f1514'));
    const r = rng(21); for (let i = 0; i < 60; i++) { const x = -30 + r() * 60, y = 14 + r() * 24; ln(g, `M ${x},${y} q 0.8,-1.2 1.6,0`, HAIR_HI, 0.7, { a: 0.4 }); }
    fl(g, ell(0, F.mouthY + 3, 11, 7.5), sk.b, { a: 0.0 });
    g.restore();
    face(g, sk, F, ex || EX.happy);
    // low cut with a sharp line
    form(g, P('M -35.6,2 C -39,-24 -24,-43 0,-43 C 24,-43 39,-24 35.6,2 L 33.6,-9 C 33,-17 30,-23 25,-26.5 Q 0,-31.5 -25,-26.5 C -30,-23 -33,-17 -33.6,-9 Z'), HAIR, {
      sd: 3, sb: 5, rim: '#c98d5e', in: g => {
        for (const s of [-1, 1]) fl(g, `M ${s * 40},6 L ${s * 26},6 L ${s * 30},-22 L ${s * 40},-22 Z`, lg(g, 0, 4, 0, -20, sk.b + 'cc', sk.b + '00'));
        const r = rng(4); for (let i = 0; i < 90; i++) { const x = -34 + r() * 68, y = -42 + r() * 20; ln(g, `M ${x},${y} q 0.8,-1.2 1.6,0`, HAIR_HI, 0.7, { a: 0.4 }); }
      }
    });
  });
}
function lerp2(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; }

/* ---------- market woman ---------- */
const FACE_MKT = { w: 37, h: 37, eyeY: 2, eyeDX: 15, erx: 6.9, ery: 7.6, noseY: 14, mouthY: 23.5, lash: 2.1, flick: 1, brow: 2.6, lips: 1, nk: 1.1, blush: 0.8 };
function mkt(g, pose, ex, o) {
  o = o || {};
  const sk = SKIN.mkt, F = FACE_MKT;
  const top = ankara(g, 'ank1', '#f0902c', '#f8b13c', '#1e6f8f', '#ffe9a8'), wrap = ankara(g, 'ank2', '#1d5a80', '#2a7aa6', '#f08c2a', '#ffd23f');
  if (!o.noShadow) soft(g, ell(8, 2, 54, 6.5), Lgt.shade, 6, 'multiply', 0.8);
  // calves + slippers
  for (const s of [-1, 1]) { form(g, tube([[s * 15, -60], [s * 15, -8]], 20, 13), skinG(g, sk, s * 15 - 10, -60, s * 15 + 10, -8), { sd: 4, sb: 6 }); slipper(g, s * 16, -5, sk, '#2f9c95', -s * 0.1); }
  // box braids falling over one shoulder (behind the body)
  for (let i = 0; i < 4; i++) { const x = -30 - i * 4.6, e = [x - 9 - i * 2, -214 + i * 7]; fl(g, tube([[x + 6, -286], [x - 8, -256], e], 4.4, 3.2), HAIR); ln(g, `M ${x + 5},-284 Q ${x - 9},-256 ${e[0]},${e[1]}`, HAIR_HI, 1.8, { a: 0.8, dash: [1.5, 2.3] }); form(g, ell(e[0], e[1] + 2, 2.7), i % 2 ? '#ffd23f' : '#e9603f', { sd: 1, sb: 1.5, rd: 0.7, rb: 1 }); }
  // wrapper
  form(g, P('M -36,-176 C -47,-140 -45,-80 -36,-42 Q -16,-36 0,-39 Q 18,-35 36,-42 C 45,-80 47,-140 36,-176 Z'), wrap, {
    sd: 9, sb: 13, in: g => {
      folds(g, [[-22, -26, 6], [20, 26, 6], [-8, -12, 3, 1], [10, 14, 3, 1]], -160, -38);
      fl(g, 'M -10,-176 C -14,-130 -16,-80 -18,-38 L -27,-38 C -24,-90 -22,-130 -19,-176 Z', '#0d2238', { op: 'multiply', a: 0.35 });
      ln(g, 'M -10,-176 C -14,-130 -16,-80 -18,-38', '#ffd23f', 1.2, { a: 0.6 });
      fl(g, 'M -50,-50 L 50,-50 L 50,-34 L -50,-34 Z', '#0d2238', { op: 'multiply', a: 0.3 });
    }
  });
  const armSkin = (sh, e, h, ha, side, hp) => {
    form(g, tube([sh, e, h], 17, 12), skinG(g, sk, sh[0] - 9, sh[1] - 10, sh[0] + 9, sh[1] + 40), { sd: 3.5, sb: 5 });
    hand(g, h[0], h[1], ha, 1.34, sk, Object.assign({ spread: 0.2, len: 0.72, side: side }, hp));
    form(g, tube([[sh[0], sh[1] + 1], lerp2(sh, e, 0.5)], 25, 27), top, { sd: 4, sb: 6 });
  };
  // hand-on-hip arm (screen-left)
  armSkin([-30, -238], [-56, -204], [-38, -176], 1.9, 1, { len: 0.5, spread: 0.3, curl: 0.4 });
  // blouse
  form(g, P('M -17,-248 Q 0,-232 17,-248 L 32,-243 C 39,-228 37,-204 32,-190 C 36,-180 40,-172 42,-164 Q 20,-158 0,-161 Q -20,-158 -42,-164 C -40,-172 -36,-180 -32,-190 C -37,-204 -39,-228 -32,-243 Z'), top, {
    sd: 9, sb: 13, in: g => {
      folds(g, [[-20, -30, 5], [22, 32, 5], [4, 8, 3, 1]], -196, -160);
      fl(g, ell(0, -246, 22, 12), Lgt.shade, { op: 'multiply', a: 0.5 });
      fl(g, ell(-14, -214, 15, 11), Lgt.shade, { op: 'multiply', a: 0.22 }); fl(g, ell(16, -214, 15, 11), Lgt.shade, { op: 'multiply', a: 0.3 });
      ln(g, 'M -32,-190 Q 0,-183 32,-190', '#7a3a10', 1.4, { a: 0.5 });
      ln(g, 'M -17,-248 Q 0,-231 17,-248', '#fff6dc', 2.4, { a: 0.9 });
    }
  });
  // money pouch
  at(g, 17, -172, 0.05, 1, g => { ln(g, 'M -55,-4 Q -17,2 21,-5', '#7b2d3b', 3); form(g, P('M -13,-6 L 13,-6 C 15,6 12,14 8,16 L -8,16 C -12,14 -15,6 -13,-6 Z'), '#a93f55', { sd: 3, sb: 4 }); ln(g, 'M -12.6,-1 Q 0,3 12.6,-1', '#7b2d3b', 1.1); fl(g, ell(0, 2.6, 1.6), '#f2c14e'); });
  // neck
  fl(g, tube([[0, -240], [0, -256]], 17, 16), sk.b); fl(g, tube([[0, -240], [0, -256]], 17, 16), Lgt.shade, { op: 'multiply', a: 0.45 });
  ln(g, 'M -12,-246 Q 0,-236 12,-246', '#f2c14e', 1.3);
  // basin on the head: pad, basin, tomatoes
  at(g, 2, -318, -0.03, 1, g => {
    form(g, ell(0, 2, 22, 6.5), '#d94f3a', { sd: 2, sb: 3 });
    const r = rng(8), tom = [];
    for (let i = 0; i < 9; i++) tom.push([-36 + i * 9 + r() * 3, -33 - Math.sin(i / 8 * Math.PI) * 9 - r() * 3, 8.2 + r() * 1.4]);
    for (let i = 0; i < 6; i++) tom.push([-24 + i * 9.6 + r() * 3, -45 - Math.sin(i / 5 * Math.PI) * 6, 8]);
    for (const [x, y, rad] of tom.reverse()) { form(g, ell(x, y, rad, rad * 0.92), rg(g, x - 2, y - 3, 0, rad * 1.3, '#ff6a4a', '#d6331f'), { sd: 2.5, sb: 3.5, rd: 1.2 }); fl(g, ell(x - 2.4, y - 3, 1.8, 1.2), '#fff', { a: 0.55 }); fl(g, P(`M ${x - 2},${y - rad * 0.8} l 2,-1.8 l 2,1.8 l -2,1 Z`), '#3f7d2c'); }
    form(g, P('M -50,-30 L 50,-30 C 48,-12 40,-2 30,0 L -30,0 C -40,-2 -48,-12 -50,-30 Z'), lg(g, -50, 0, 50, 0, '#f4f7fb', [0.6, '#c9d4e2']), { sd: 6, sb: 9, in: g => { ln(g, 'M -46,-20 Q 0,-13 46,-20', '#3f7fb5', 2, { a: 0.8 }); fl(g, 'M -30,-26 Q -34,-12 -24,-4 L -18,-4 Q -28,-12 -24,-26 Z', '#fff', { a: 0.6 }); } });
    form(g, rr(-52, -34, 104, 6.5, 3.2), '#2f5f9c', { sd: 1.5, sb: 2 });
  });
  // raised arm steadies the basin
  armSkin([30, -238], [58, -262], [47, -334], 0.12, -1, { len: 0.75, spread: 0.3, curl: 0.2 });
  at(g, 0, -278, o.tilt == null ? 0.03 : o.tilt, 1, g => {
    headBase(g, sk, F, { earring: '#f2c14e' });
    face(g, sk, F, ex || EX.happy);
    // head tie
    form(g, P('M -38.6,3 C -42,-24 -24,-42 0,-42 C 24,-42 42,-24 38.6,3 C 37,-8 32,-17 22,-21 C 10,-26 -10,-27 -22,-21 C -32,-17 -37,-8 -38.6,3 Z'), ankara(g, 'ank3', '#c2305a', '#ffd23f', '#f08c2a', '#fff6dc'), { sd: 4, sb: 6, in: g => { ln(g, 'M -40,-6 Q 0,-34 40,-6', '#7b1f3a', 1.2, { a: 0.5 }); ln(g, 'M -34,-20 Q 0,-42 34,-20', '#7b1f3a', 1.2, { a: 0.4 }); } });
    for (const [a, l] of [[-0.5, 17], [0.45, 14]]) at(g, 35, -16, a, 1, g => form(g, P(`M 0,0 C 6,-8 ${l},-9 ${l + 3},-3 C ${l},0 8,4 0,3 Z`), ankara(g, 'ank3'), { sd: 2, sb: 3 }));
    form(g, ell(35, -15, 4.4), '#c2305a', { sd: 1.5, sb: 2 });
  });
}

/* ---------- child bust for the expression row ---------- */
function childBust(g, ex, o) {
  o = o || {};
  const sk = SKIN.child, F = FACE_CHILD;
  g.save(); g.beginPath(); g.rect(-70, -140, 140, 62); g.clip();
  form(g, P('M -13,-128 Q 0,-123 13,-128 L 18,-125 C 30,-122 34,-110 35,-70 L -35,-70 C -34,-110 -30,-122 -18,-125 Z'), gingham(g), { sd: 6, sb: 9, in: g => {
    fl(g, 'M -14,-129 Q -8,-124 0,-124 L -3,-115 Q -11,-116 -15,-122 Z', '#fbf7ee'); fl(g, 'M 14,-129 Q 8,-124 0,-124 L 3,-115 Q 11,-116 15,-122 Z', '#fbf7ee');
    fl(g, ell(0, -110, 1.3), '#fbf7ee'); fl(g, ell(0, -128, 15, 6), Lgt.shade, { op: 'multiply', a: 0.5 });
  } });
  g.restore();
  fl(g, tube([[0, -124], [0, -134]], 13, 13), sk.b); fl(g, tube([[0, -124], [0, -134]], 13, 13), Lgt.shade, { op: 'multiply', a: 0.45 });
  at(g, o.hx || 0, -167, o.tilt || 0, 1, g => { childHairBack(g); headBase(g, sk, F); face(g, sk, F, ex); childHairFront(g, sk); });
  if (o.chin) { form(g, tube([[30, -78], [26, -100], [15, -122]], 11.5, 9), skinG(g, sk, 10, -120, 34, -80), { sd: 3, sb: 4.5 }); hand(g, 15, -124, -0.35, 1.08, sk, { len: 0.5, spread: 0.3, side: -1, curl: -0.4 }); }
  if (o.hands) for (const s of [-1, 1]) { form(g, tube([[s * 34, -78], [s * 36, -100], [s * 30, -124]], 11.5, 9), skinG(g, sk, -10, -120, 10, -80), { sd: 3, sb: 4.5 }); hand(g, s * 30, -126, s * 0.25, 1.08, sk, { len: 1, spread: 1.1, side: -s }); }
}
