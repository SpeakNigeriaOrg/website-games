// The cloth stall, painted: the market behind it, the shelf the cloths are stacked on, the cloths. The market and the frame are painted once for each time of day.
import { T, mix, dk, lt, g, use, rr, reseed, line, inside, dab, rect, R, paint, INK2, roughen, cel, celCanvas } from '../artkit/core.js';
import { bush, roofline, SK, MINT, BUTTER, PINKW, LEAF } from '../artkit/props.js';
import { tileCanvas } from '../artkit/patterns.js';
import { COLS, ROWS } from './rules.js';
import { bare, plain } from './words.js';

cel('stack:grain', [0, 0, 4, 4], () => {}); // painting one part first sets the grain roughen() uses
const painted = (w, h, k, seed, fn, rough = .5, solid = false) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const x = c.getContext('2d', { willReadFrequently: true }); x.scale(k, k); use(x); reseed(seed); fn(); x.setTransform(1, 0, 0, 1, 0, 0); if (rough) roughen(c, rough, seed, .8, solid); const f = document.createElement('canvas'); f.width = c.width; f.height = c.height; f.getContext('2d').drawImage(c, 0, 0); return f; }; // the kept copy may live on the graphics card
/** The day at the market: what the light multiplies the market by. */
export const DAY = [{ tint: null }, { tint: '#fff3cf' }, { tint: '#ffdca6' }, { tint: '#f2a27c' }, { tint: '#9c86ad' }, { tint: '#55608f' }];
const MARK = '#c0301c'; // tone marks and dots are red: they are what tells two pieces of the same cloth apart
const PRINTS = ['alaari', 'fans', 'comb', 'etu', 'lattice', 'wheels', 'feather', 'keys', 'adire', 'sanyan', 'lozenge', 'oniko'];
const EDGE = { alaari: T.red, fans: T.yellow, comb: T.green, etu: T.blue, lattice: T.red, wheels: '#c9b98f', feather: T.yellow, keys: T.blue, adire: '#1d2f5e', sanyan: '#c9b98f', lozenge: '#1d2f5e', oniko: '#1d2f5e' };
const hash = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.codePointAt(0)) >>> 0; return h; };
const calm = matchMedia('(prefers-reduced-motion: reduce)');

export function makeScene(cv, { picture }) {
  const x = cv.getContext('2d', { alpha: false }); let W, H, k, L, bg = {}, day = 0, was = null, fade = 1, clock = 0, shake = 0; const sprites = new Map(), views = new Map(), fx = [];
  function layout() {
    W = innerWidth; H = innerHeight; k = Math.min(2, devicePixelRatio || 1); celCanvas('stack:grain', k); cv.width = Math.round(W * k); cv.height = Math.round(H * k); const wide = W > H, ui = wide ? Math.max(1, Math.min(1.7, H / 560, W / 1000)) : 1; // on a laptop the cards and words grow with the shelf
    const top = wide ? 6 : Math.max(200, Math.min(236, H * .28)), left = wide ? Math.max((W < 760 ? 204 : 236) * ui, W * .27) : 0, right = wide ? Math.max((W < 800 ? 92 : 132) * ui, W * .13) : 0;
    const ch = Math.floor(Math.min(wide ? 100 : 72, (H - top - (wide ? 18 : 104)) / (ROWS + 1))), cw = Math.floor(Math.min(wide ? ch * 1.85 : 76, (W - left - right - 24) / COLS)), w = cw * COLS, h = ch * (ROWS + 1);
    const x0 = Math.round(left + (W - left - right - w) / 2); L = { W, H, wide, ui, cw, ch, w, h, x0, y0: top, floor: top + h }; sprites.clear(); bg = {}; return L;
  }
  const X = (c) => L.x0 + c * L.cw, Y = (r) => L.floor - (r + 1) * L.ch;
  function market(d) {
    if (bg[d]) return bg[d]; const { x0, w, y0, floor, ch } = L, post = L.wide ? 14 : Math.min(12, x0), tint = DAY[d].tint, hy = L.wide ? H * .74 : floor - ch * 2.2;
    const c = painted(W, H, L.wide ? k : Math.min(k, 1.5), 11, () => {
      R(-10, -10, W + 20, hy + 40, SK, { dir: 3, bw: 26, coat: .7 }); for (let i = 0; i < 4; i++) { const cx = rr(0, W), cy = rr(hy * .1, hy * .5); for (let j = 0; j < 4; j++) dab(cx + j * 22, cy + rr(-6, 6), rr(20, 34), rr(7, 12), lt(SK, .4)); }
      for (let q = -30, i = 0; q < W + 60; i++) { const bw = rr(110, 160), bh = rr(60, 100), col = [PINKW, BUTTER, MINT, lt(T.earth, .5)][i % 4]; bush(q + bw + 16, hy, rr(30, 46), rr(40, 70), i % 2 ? LEAF : dk(LEAF, .15)); R(q, hy - bh, bw, bh + 4, col, { coat: .5 }); roofline(q - 10, q + bw + 10, hy - bh, 28, i % 2 ? T.red : T.earth, 8); for (const u of [.2, .62]) { R(q + bw * u, hy - bh * .7, 24, 28, T.blue, { coat: .3 }); line(rect(q + bw * u, hy - bh * .7, 24, 28), INK2, 2, { closed: 1, even: 1 }); } q += bw + 34; }
      R(-10, hy, W + 20, H - hy + 10, mix(T.earth, T.white, .3), { dir: 1, bw: 16, coat: .8 }); for (let i = 0; i < 30; i++) dab(rr(0, W), rr(hy + 8, H), rr(6, 22), rr(1, 3), mix(T.earth, T.white, rr(.15, .45)));
      if (tint) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = tint; g.fillRect(0, 0, W, H); g.restore(); }
      // the shelf's back, its two posts and the counter
      R(x0 - 4, y0, w + 8, floor - y0 + 4, d >= 4 ? '#4b3a35' : '#6d5243', { dir: 88, bw: 14, coat: .7, k: 0 }); for (let i = 1; i < COLS; i++) line([[x0 + i * L.cw, y0 + ch], [x0 + i * L.cw, floor]], 'rgba(27,18,16,.30)', 1.6, { even: 1 });
      const lamp = d >= 3; if (lamp) { const r = g.createRadialGradient(x0 + w / 2, y0, 10, x0 + w / 2, y0, floor - y0); r.addColorStop(0, 'rgba(255,205,110,.55)'); r.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = r; g.fillRect(x0 - 4, y0, w + 8, floor - y0); }
      for (const px of [x0 - post, x0 + w]) { R(px, y0 - (L.wide ? 10 : 4), post, floor - y0 + 30, mix(T.earth, T.yellow, .35), { dir: 88, coat: .5, k: 0 }); line(rect(px, y0 - 4, post, floor - y0 + 34), INK2, 2.4, { closed: 1, even: 1 }); }
      R(x0 - post - 8, floor, w + post * 2 + 16, L.wide ? 14 : 20, mix(T.earth, T.yellow, .45), { dir: 1, coat: .5, k: 0 }); line(rect(x0 - post - 8, floor, w + post * 2 + 16, L.wide ? 14 : 20), INK2, 2.8, { closed: 1, even: 1 });
      if (H - floor > 40) { const D = rect(x0 - post, floor + 20, w + post * 2, H - floor); inside(D, () => { const p = g.createPattern(tileCanvas('adire'), 'repeat'); p.setTransform(new DOMMatrix().scale(.5)); g.fillStyle = p; g.fillRect(x0 - post, floor + 20, w + post * 2, H); }); line(D, INK2, 2.6, { closed: 1, even: 1 }); }
    }, .4, true); return (bg[d] = c);
  }
  /** One folded cloth with its paper label. state: '' | 'sewn' | 'ghost' */
  function cloth(p, state = '') {
    const id = `${p.text}|${p.w}|${p.part?.id ?? ''}|${state}`; let c = sprites.get(id); if (c && !(c.wants && picture(p.part))) return c;
    const w = p.w * L.cw - 2, h = L.ch - 2, name = PRINTS[hash(bare(p.text)) % PRINTS.length], edge = EDGE[name], img = p.part && picture(p.part);
    c = painted(w + 8, h + 8, k, 30 + hash(p.text) % 50, () => {
      g.translate(4, 4); const fold = Math.max(5, h * .13), body = [[2, 1, 1], [w - 3, 0, 1], [w, h * .12], [w - 1, h - 2, 1], [1, h - 1, 1], [0, h * .14]];
      inside(body, () => { const t = g.createPattern(tileCanvas(name), 'repeat'); t.setTransform(new DOMMatrix().scale(.36)); g.fillStyle = t; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(27,18,16,.18)'; g.fillRect(0, h - fold * 2, w, fold * 2); g.fillStyle = edge; g.fillRect(0, h - fold, w, fold); g.fillStyle = 'rgba(255,246,220,.28)'; g.fillRect(0, 0, w, 3); });
      line([[2, h - fold * 2], [w * .5, h - fold * 2 + 1.5], [w - 4, h - fold * 2]], INK2, 1.5, { even: 1 }); line([[2, h - fold], [w * .5, h - fold + 1], [w - 2, h - fold]], INK2, 1.5, { even: 1 }); line(body, INK2, 2.6, { closed: 1, even: 1 });
      const m = p.w === 2 ? 7 : w * .13, ly = h * .09; R(m, ly, w - m * 2, h * .74, state === 'sewn' ? '#f6cf6d' : '#f6f0e0', { coat: .25, k: .6 }); line(rect(m, ly, w - m * 2, h * .74), INK2, 1.6, { closed: 1, even: 1 });
    }, .35);
    const y = c.getContext('2d'); y.setTransform(k, 0, 0, k, 4 * k, 4 * k); y.fillStyle = INK2; y.textAlign = 'center'; y.textBaseline = 'alphabetic';
    const say = (t, cx, cy, size, max) => { y.font = `700 ${size}px Andika`; const m = y.measureText(t).width; if (m > max) y.font = `700 ${size * max / m}px Andika`; y.fillStyle = MARK; y.fillText(t, cx, cy); y.fillStyle = INK2; y.fillText(plain(t), cx, cy); };
    if (p.part) { const s = h * .72, mute = p.part.audio ? 0 : 16, tw = w - (img ? s + 20 : 18) - mute, cx = (img ? s + 10 + (tw + mute) / 2 : w / 2); if (img) y.drawImage(img, 9, h * .12, s, s); say(p.text, cx, h * .5, Math.min(38, h * .46), tw + mute); y.font = `500 ${Math.min(23, h * .31)}px Andika`; const q = y.measureText(p.part.gloss).width; if (q > tw) y.font = `500 ${Math.min(23, h * .31) * tw / q}px Andika`; y.fillText(p.part.gloss, cx + mute / 2, h * .78); c.wants = !!p.part.image && !img;
      if (!p.part.audio) { const gw = Math.min(q, tw), sx = cx - gw / 2 - 9, r = Math.min(1, h / 62); y.save(); y.translate(sx, h * .78 - 10 * r); y.scale(r, r); y.fillStyle = INK2; y.fill(new Path2D('M0 3h2.600L6 .4v9.200L2.600 7H0z')); y.strokeStyle = MARK; y.lineWidth = 1.7; y.lineCap = 'round'; y.stroke(new Path2D('M8 3l4 4M12 3l-4 4')); y.restore(); } } // not recorded yet
    else say(p.text, w / 2, h * .09 + h * .37 + Math.min(48, h * .52) * .3, Math.min(48, h * .52), w * .7);
    sprites.set(id, c); return c;
  }
  const put = (c, px, py, sx = 1, sy = 1, rot = 0, a = 1, w = L.cw) => { const cw = c.width / k, ch = c.height / k; x.save(); x.globalAlpha = a; x.translate(px + w / 2, py + L.ch); if (rot) { x.translate(0, -L.ch / 2); x.rotate(rot); x.translate(0, L.ch / 2); } x.scale(sx, sy); x.drawImage(c, -cw / 2, -L.ch - 3, cw, ch); x.restore(); };
  const chips = (px, py, n, cols, up = 170) => { if (calm.matches) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) fx.push({ kind: 'chip', x: px + (Math.random() - .5) * L.cw, y: py, vx: (Math.random() - .5) * 260, vy: -Math.random() * up - 30, t: 0, life: .4 + Math.random() * .4, r: 2.5 + Math.random() * 3.5, col: cols[i % cols.length], g: 620 }); };
  const S = {
    get L() { return L; }, layout, cloth, X, Y, onThud: () => {}, prepare: () => market(day),
    col: (px, w = 1) => (px - L.x0) / L.cw - .5, // the column under a finger, as a middle
    setDay(d) { d = Math.min(DAY.length - 1, d); if (d === day) return; was = market(day); day = d; market(d); fade = 0; },
    reset() { S.lost = null; views.clear(); fx.length = 0; day = 0; was = null; fade = 1; shake = 0; },
    spawn(p) { views.set(p.uid, { x: p.x, y: p.y + .1, v: 0, sq: 0, hold: 0 }); },
    land(p) { const v = views.get(p.uid); if (!v) return; v.fall = true; v.v = 46; v.from = v.y; },
    /** A word is built: its cloths flash and rise, the loose ones beside it are thrown off, what was above drops. Returns seconds until the flash. */
    clear({ hits, swept, moved, chain, big }) {
      const wait = .1 + (chain - 1) * .5; for (const h of hits) h.ps.forEach((p, i) => { const v = views.get(p.uid) ?? { x: p.x, y: p.y }; views.delete(p.uid); fx.push({ kind: 'word', p, v, at: { x: p.x, y: p.y }, t: -wait - i * .045, life: .46, big }); });
      for (const p of swept) { const v = views.get(p.uid) ?? { x: p.x, y: p.y }; views.delete(p.uid); const mid = hits[0].ps.reduce((a, q) => a + q.x + q.w / 2, 0) / hits[0].ps.length; fx.push({ kind: 'swept', p, v, t: -wait - .16, life: .9, vx: (p.x + p.w / 2 < mid ? -1 : 1) * (170 + Math.random() * 160), vy: -200 - Math.random() * 160, rot: (Math.random() - .5) * 9 }); }
      for (const [p] of moved) { const v = views.get(p.uid); if (v) { v.fall = true; v.v = 2; v.hold = wait + .36; } } return wait + .08;
    },
    /** A row pushed in from below: it and everything over it come up together. */
    rise(row) { for (const p of row) views.set(p.uid, { x: p.x, y: -1, v: 0, sq: 0, hold: 0 }); shake = Math.max(shake, .7); },
    /** Closing time: what is left on the shelf is lifted away, row by row. */
    close(pieces) { for (const p of pieces) { const v = views.get(p.uid) ?? { x: p.x, y: p.y }; fx.push({ kind: 'word', p, v, at: { x: p.x, y: p.y }, t: -.15 - (7 - p.y) * .09 - p.x * .03, life: .5 }); } views.clear(); },
    topple(pieces) { S.lost = null; for (const p of pieces) { const v = views.get(p.uid) ?? { x: p.x, y: p.y }; fx.push({ kind: 'swept', p, v, t: -.25 - Math.random() * .25, life: 1.4, vx: (Math.random() - .5) * 420, vy: -120 - Math.random() * 260, rot: (Math.random() - .5) * 7 }); } views.clear(); shake = 1; },
    draw(game, dt, help) {
      clock += dt; shake = Math.max(0, shake - dt * 5); fade = Math.min(1, fade + dt / 1.5); x.setTransform(k, 0, 0, k, 0, 0); if (was && fade < 1) { x.drawImage(was, 0, 0, W, H); x.globalAlpha = fade; } x.drawImage(market(day), 0, 0, W, H); x.globalAlpha = 1; if (!game) return;
      x.save(); if (shake && !calm.matches) x.translate(0, Math.sin(clock * 70) * 2.4 * shake);
      // the line the pile must stay under
      const high = Math.max(0, ...game.pieces.map((p) => p.y + 1)), near = high >= ROWS - 1; x.strokeStyle = near ? `rgba(230,70,45,${.6 + .4 * Math.sin(clock * 9)})` : 'rgba(246,240,224,.34)'; x.lineWidth = near ? 4 : 2; x.setLineDash([10, 7]); x.beginPath(); x.moveTo(L.x0, Y(ROWS - 1)); x.lineTo(L.x0 + L.w, Y(ROWS - 1)); x.stroke(); x.setLineDash([]);
      if (S.lost) { x.fillStyle = `rgba(230,60,40,${.32 + .2 * Math.sin(clock * 16)})`; x.fillRect(X(S.lost.x), L.y0, S.lost.w * L.cw, L.h); }
      const a = game.active; if (a) { // where it will come to rest
        const f = game.floor(a), px = X(a.x), w = a.w * L.cw, y0 = Y(a.y) + L.ch, y1 = Y(f) + L.ch; x.fillStyle = 'rgba(255,240,205,.10)'; if (y1 > y0) x.fillRect(px, y0, w, y1 - y0); x.fillStyle = 'rgba(255,240,205,.16)'; x.strokeStyle = 'rgba(255,240,205,.8)'; x.lineWidth = 2.5; x.beginPath(); x.roundRect(px + 3, Y(f) + 3, w - 6, L.ch - 6, 5); x.fill(); x.stroke();
        if (help) for (const c of help) { const b = .5 + .5 * Math.sin(clock * 6); x.strokeStyle = '#ffd35c'; x.fillStyle = `rgba(255,211,92,${.18 + .25 * b})`; x.lineWidth = 4 + 2 * b; x.beginPath(); x.roundRect(X(c.x) + 3, Y(c.y) + 3, c.w * L.cw - 6, L.ch - 6, 5); x.fill(); x.stroke(); }
      }
      if (game.rising <= 2 && !game.over) { x.fillStyle = `rgba(255,211,92,${.35 + .35 * Math.sin(clock * 11)})`; x.fillRect(L.x0, L.floor - 7, L.w, 7); }
      const lifting = game.pieces.some((p) => { const v = views.get(p.uid); return v && !v.fall && v.y < p.y; }); if (lifting) { x.save(); x.beginPath(); x.rect(L.x0 - 12, 0, L.w + 24, L.floor); x.clip(); }
      for (const p of game.pieces) { let v = views.get(p.uid); if (!v) views.set(p.uid, (v = { x: p.x, y: p.y, sq: 0 })); v.x += (p.x - v.x) * Math.min(1, dt * 40); if (!v.fall && v.y < p.y) v.y = Math.min(p.y, v.y + dt * 4);
        if (v.fall) { if (v.hold > 0) v.hold -= dt; else { const y0 = v.y; v.v += 150 * dt; v.y -= v.v * dt; if (v.from - v.y > 1.2) { x.fillStyle = 'rgba(255,246,220,.22)'; x.fillRect(X(v.x) + 6, Y(y0) - L.ch * .8, p.w * L.cw - 12, (y0 - v.y) * L.ch + L.ch); } if (v.y <= p.y) { v.y = p.y; v.fall = false; v.sq = 1; const hard = Math.min(1, v.v / 60); chips(X(p.x) + p.w * L.cw / 2, Y(p.y) + L.ch, 5, ['#e9dcc0', '#c9b98f'], 70); S.onThud(p, hard); } } }
        v.sq = Math.max(0, (v.sq ?? 0) - dt * 6.5); const q = Math.sin(v.sq * Math.PI) * .17; put(cloth(p, p.sewn ? 'sewn' : ''), X(v.x), Y(v.y), 1 + q * .7, 1 - q, 0, 1, p.w * L.cw);
        if (p.sewR && !v.fall) { const sx = X(p.x + p.w), y0 = Y(p.y) + 9; x.strokeStyle = '#ffcf4a'; x.lineWidth = 4; x.lineCap = 'round'; for (let i = 0; i < 4; i++) { const yy = y0 + i * (L.ch - 18) / 3; x.beginPath(); x.moveTo(sx - 8, yy - 3); x.lineTo(sx + 8, yy + 3); x.stroke(); } } }
      if (lifting) x.restore();
      if (a) { const v = views.get(a.uid) ?? { x: a.x, y: a.y }; v.x += (a.x - v.x) * Math.min(1, dt * 42); v.y += (a.y - v.y) * Math.min(1, dt * 26); const lean = calm.matches ? 0 : Math.max(-.16, Math.min(.16, (a.x - v.x) * .12)); put(cloth(a), X(v.x), Y(v.y) - (help === null ? 0 : 0), 1.03, 1.03, lean, 1, a.w * L.cw); }
      for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; if (f.kind === 'chip') { if (f.t > f.life) { fx.splice(i, 1); continue; } f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; x.globalAlpha = 1 - f.t / f.life; x.fillStyle = f.col; x.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2); x.globalAlpha = 1; continue; }
        if (f.kind === 'word') { const w = f.p.w * L.cw; if (f.v.y > f.at.y) f.v.y = Math.max(f.at.y, f.v.y - 75 * dt); f.v.x += (f.at.x - f.v.x) * Math.min(1, dt * 40); if (f.t < 0) { put(cloth(f.p, 'sewn'), X(f.v.x), Y(f.v.y), 1, 1, 0, 1, w); continue; } if (!f.lit) { f.lit = true; chips(X(f.at.x) + w / 2, Y(f.at.y) + L.ch / 2, f.big ? 16 : 9, ['#ffd35c', '#f6f0e0', EDGE.alaari, EDGE.etu], 300); } const u = f.t / f.life; if (u >= 1) { fx.splice(i, 1); continue; } const s = 1 + .22 * Math.sin(Math.min(1, u * 2) * Math.PI / 2); put(cloth(f.p, 'sewn'), X(f.v.x), Y(f.v.y) - u * u * L.ch * 1.3, s, s, 0, 1 - u * u, w); if (u < .3) { x.fillStyle = `rgba(255,244,205,${.85 * (1 - u / .3)})`; x.fillRect(X(f.v.x) - 3, Y(f.v.y) - 3, w + 6, L.ch + 6); } continue; }
        const w = f.p.w * L.cw; if (f.t < 0) { put(cloth(f.p), X(f.v.x), Y(f.v.y), 1, 1, 0, 1, w); continue; } if (f.t > f.life) { fx.splice(i, 1); continue; } const t = f.t; put(cloth(f.p), X(f.v.x) + f.vx * t, Y(f.v.y) + f.vy * t + 760 * t * t, 1, 1, f.rot * t, 1 - Math.max(0, t / f.life - .6) * 2.4, w); }
      x.restore();
    },
    /** The column that went over the top, shown for a moment before everything comes down. */ lost: null,
    bump() { shake = Math.max(shake, .5); },
  };
  return S;
}
