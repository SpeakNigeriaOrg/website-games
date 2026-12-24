'use strict';
/* Art lab b2d: tiny painting kit on Canvas 2D.
   One idea: every solid is a "form" = flat fill + a soft core shadow on the side away from the
   light (multiply, violet) + a thin warm rim on the side facing it (screen). Light is global. */
const TAU = Math.PI * 2;
const Lgt = { x: -0.72, y: -0.69, shade: '#7667b0', rim: '#ffbf78', sa: 0.85, ra: 0.9 };

function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
function rng(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const P = d => new Path2D(d);
const lerp = (a, b, t) => a + (b - a) * t;
function gsc(g) { const m = g.getTransform(); return Math.hypot(m.a, m.b); }
function lg(g, x0, y0, x1, y1, ...st) {
  const r = g.createLinearGradient(x0, y0, x1, y1);
  st.forEach((s, i) => Array.isArray(s) ? r.addColorStop(s[0], s[1]) : r.addColorStop(i / (st.length - 1), s));
  return r;
}
function rg(g, x, y, r0, r1, ...st) {
  const r = g.createRadialGradient(x, y, r0, x, y, r1);
  st.forEach((s, i) => Array.isArray(s) ? r.addColorStop(s[0], s[1]) : r.addColorStop(i / (st.length - 1), s));
  return r;
}
// outer shape is deliberately not a rectangle: Skia's nested-rect blur path rasterises the whole huge mask and is ~1000x slower
function inv(path) { const p = new Path2D(); p.moveTo(-6000, -6000); p.lineTo(6100, -5900); p.lineTo(6000, 6000); p.lineTo(-100, 6200); p.lineTo(-6100, 5900); p.closePath(); p.addPath(path); return p; }

/* the form */
let _scratch = null;
function invMask(g, path, box, pad) { // canvas whose alpha is "everything but the path"; for joined (overlapping) paths
  const m = g.getTransform(), xs = [], ys = [];
  for (const [x, y] of [[box[0], box[1]], [box[0] + box[2], box[1]], [box[0], box[1] + box[3]], [box[0] + box[2], box[1] + box[3]]]) { xs.push(m.a * x + m.c * y + m.e); ys.push(m.b * x + m.d * y + m.f); }
  const bx = Math.floor(Math.min.apply(null, xs) - pad), by = Math.floor(Math.min.apply(null, ys) - pad);
  const w = Math.ceil(Math.max.apply(null, xs) + pad) - bx, h = Math.ceil(Math.max.apply(null, ys) + pad) - by;
  if (!_scratch) _scratch = document.createElement('canvas');
  _scratch.width = Math.max(1, Math.min(w, 4096)); _scratch.height = Math.max(1, Math.min(h, 4096));
  const s = _scratch.getContext('2d');
  s.setTransform(m.a, m.b, m.c, m.d, m.e - bx, m.f - by); s.fillStyle = '#000'; s.fill(path);
  s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'xor'; s.fillRect(0, 0, _scratch.width, _scratch.height);
  return [_scratch, bx, by];
}
function form(g, path, fill, o) {
  o = o || {};
  g.save();
  g.fillStyle = fill; g.fill(path); g.clip(path);
  if (o.in) { g.save(); o.in(g); g.restore(); }
  const s = gsc(g);
  const sd = o.sd == null ? 6 : o.sd, sb = o.sb == null ? 8 : o.sb, rd = o.rd == null ? 2.6 : o.rd, rb = o.rb == null ? 2.5 : o.rb;
  let ip = null, mk3 = null;
  if (o.box) mk3 = invMask(g, path, o.box, (Math.max(sb, rb) * 2 + Math.max(sd, rd) + 2) * s); else ip = inv(path);
  const cast = (dx, dy) => {
    if (mk3) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.shadowOffsetX = dx + 30000; g.shadowOffsetY = dy; g.drawImage(mk3[0], mk3[1] - 30000, mk3[2]); g.restore(); }
    else { g.shadowOffsetX = dx; g.shadowOffsetY = dy; g.fillStyle = '#000'; g.fill(ip, 'evenodd'); }
  };
  if (o.shade !== 0) {
    g.globalCompositeOperation = 'multiply';
    g.globalAlpha = o.sa == null ? Lgt.sa : o.sa;
    g.shadowColor = o.shade || Lgt.shade; g.shadowBlur = sb * s;
    cast(Lgt.x * sd * s, Lgt.y * sd * s);
  }
  if (o.rim !== 0) {
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = o.ra == null ? Lgt.ra : o.ra;
    g.shadowColor = o.rim || Lgt.rim; g.shadowBlur = rb * s;
    cast(-Lgt.x * rd * s, -Lgt.y * rd * s);
  }
  g.restore();
}
/* soft blob: fill a path blurred, with a blend (cast shadows, glows, blush) */
function soft(g, path, col, blur, op, alpha) {
  g.save();
  const s = gsc(g);
  g.globalCompositeOperation = op || 'multiply'; g.globalAlpha = alpha == null ? 1 : alpha;
  // draw far off-canvas, let the shadow land in place
  const off = 20000;
  g.shadowColor = col; g.shadowBlur = blur * s; g.shadowOffsetX = off; g.shadowOffsetY = 0;
  g.translate(-off / s, 0);
  // translate is in local units; if rotated this is approximate, fine for our use
  g.fillStyle = '#000'; g.fill(path);
  g.restore();
}
function ln(g, path, col, w, o) {
  g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
  if (o && o.op) g.globalCompositeOperation = o.op; if (o && o.a != null) g.globalAlpha = o.a;
  if (o && o.dash) g.setLineDash(o.dash);
  g.stroke(typeof path === 'string' ? P(path) : path); g.restore();
}
function fl(g, path, col, o) {
  g.save(); g.fillStyle = col; if (o && o.op) g.globalCompositeOperation = o.op; if (o && o.a != null) g.globalAlpha = o.a;
  g.fill(typeof path === 'string' ? P(path) : path); g.restore();
}
function ell(x, y, rx, ry, rot) { const p = new Path2D(); p.ellipse(x, y, rx, ry == null ? rx : ry, rot || 0, 0, TAU, true); return p; }
function rr(x, y, w, h, r) {
  const p = new Path2D(); r = Math.min(r, w / 2, h / 2);
  p.moveTo(x + r, y); // anticlockwise to match tube()
  p.arcTo(x, y, x, y + r, r); p.lineTo(x, y + h - r); p.arcTo(x, y + h, x + r, y + h, r);
  p.lineTo(x + w - r, y + h); p.arcTo(x + w, y + h, x + w, y + h - r, r); p.lineTo(x + w, y + r);
  p.arcTo(x + w, y, x + w - r, y, r); p.closePath(); return p;
}
/* tapered rubber limb through 2 or 3 points */
function tube(pts, w0, w1, n) {
  n = n || 14;
  const a = pts[0], c = pts[pts.length - 1];
  const b = pts.length === 3 ? pts[1] : [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
  const cx = 2 * b[0] - (a[0] + c[0]) / 2, cy = 2 * b[1] - (a[1] + c[1]) / 2;
  const L = [], R = []; let th0 = 0, th1 = 0;
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    const x = u * u * a[0] + 2 * u * t * cx + t * t * c[0], y = u * u * a[1] + 2 * u * t * cy + t * t * c[1];
    let dx = 2 * u * (cx - a[0]) + 2 * t * (c[0] - cx), dy = 2 * u * (cy - a[1]) + 2 * t * (c[1] - cy);
    const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const w = lerp(w0, w1, t) / 2;
    L.push([x - dy * w, y + dx * w]); R.push([x + dy * w, y - dx * w]);
    if (i === 0) th0 = Math.atan2(dy, dx); if (i === n) th1 = Math.atan2(dy, dx);
  }
  const p = new Path2D();
  p.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i <= n; i++) p.lineTo(L[i][0], L[i][1]);
  p.arc(c[0], c[1], w1 / 2, th1 + Math.PI / 2, th1 - Math.PI / 2, true);
  for (let i = n - 1; i >= 0; i--) p.lineTo(R[i][0], R[i][1]);
  p.arc(a[0], a[1], w0 / 2, th0 - Math.PI / 2, th0 - Math.PI * 1.5, true);
  p.closePath(); return p;
}
function join() { const p = new Path2D(); for (const q of arguments) p.addPath(q); return p; }
function xf(path, m) { const p = new Path2D(); p.addPath(path, m); return p; }
function at(g, x, y, rot, k, fn) { g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (k != null && k !== 1) g.scale(k, k); fn(g); g.restore(); }

/* pattern from a draw function; tile drawn at 4x for crispness */
function pat(g, w, h, draw, k) {
  k = k || 4; const c = mk(w * k, h * k), t = c.getContext('2d'); t.scale(k, k); draw(t, w, h);
  const p = g.createPattern(c, 'repeat'); p.setTransform(new DOMMatrix().scale(1 / k)); return p;
}
/* noise tiles */
function noiseTile(size, seed, lo, hi, mono) {
  const c = mk(size, size), t = c.getContext('2d'), im = t.createImageData(size, size), r = rng(seed);
  for (let i = 0; i < im.data.length; i += 4) {
    const v = lo + r() * (hi - lo);
    im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255;
  }
  t.putImageData(im, 0, 0); return c;
}
/* grain + painterly mottling over a finished canvas (device pixels) */
function finish(g, W, H, o) {
  o = o || {};
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  // large soft mottling
  const m = noiseTile(48, 7, 90, 166), big = mk(W, H), b = big.getContext('2d');
  b.imageSmoothingEnabled = true; b.imageSmoothingQuality = 'high';
  b.drawImage(m, 0, 0, 48, 48, 0, 0, Math.max(W, H), Math.max(W, H));
  g.globalCompositeOperation = 'soft-light'; g.globalAlpha = o.mottle == null ? 0.5 : o.mottle; g.drawImage(big, 0, 0);
  // fine grain
  const n = noiseTile(128, 11, 96, 160);
  g.globalAlpha = o.grain == null ? 0.55 : o.grain; g.fillStyle = g.createPattern(n, 'repeat'); g.globalCompositeOperation = 'overlay';
  g.fillRect(0, 0, W, H);
  g.restore();
}
/* sign lettering: system font, painted by hand feel (drop shade + highlight) */
const SIGN_FONT = '"Avenir Next","Roboto","Noto Sans","Helvetica Neue",Arial,sans-serif';
function sign(g, txt, x, y, size, col, o) {
  o = o || {};
  g.save(); g.font = (o.weight || 800) + ' ' + size + 'px ' + SIGN_FONT; g.textAlign = o.align || 'center'; g.textBaseline = 'middle';
  if (o.rot) { g.translate(x, y); g.rotate(o.rot); g.translate(-x, -y); }
  if (o.shadow) { g.fillStyle = o.shadow; g.fillText(txt, x + size * 0.05, y + size * 0.06); }
  g.fillStyle = col; g.fillText(txt, x, y);
  g.restore();
}
