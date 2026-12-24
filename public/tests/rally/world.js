// The rally's moving world: a pseudo-3D road with curves, ground, scenery and sky, all drawn on one canvas.
//
// Everything on screen moves at the kart's real speed. The gates' timing is set by how far away they start
// (app.js, launchPair), never by slowing the world down to fit the prompt: that coupling is what made the first
// version crawl at about 1 unit/s.
//
// Units: x is in view units U at distance z = 1 (the kart): U is the screen's width on a phone held upright, and what a
// phone that tall would have on a wide screen, which then shows more country on each side rather than a bigger road.
// Large areas change brightness only slightly from band to band: they pass several times a second, and strong
// full-width flicker is a photosensitivity risk. Strong contrast is kept to thin things (kerbs, dashes).

export const VPX = 0.5, HY = 0.30, KY = 0.80, ROAD = 0.40; // horizon, the kart's line, the road's half-width at z = 1
const FAR = 30;
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const P = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
const disc = (c, x, y, rx, ry = rx) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); };

// ---------------------------------------------------------------- scenery, each painted once on its own canvas
// h: height in column widths at z = 1. Drawn with its foot at the bottom centre of a 200 x 300 box.
const PAINT = {
  palm: { h: 1.25, draw(c) {
    c.strokeStyle = '#8a5a33'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(96, 298); c.quadraticCurveTo(88, 180, 108, 78); c.stroke();
    for (const [a, col] of [[-2.9, '#1f7a3f'], [-0.25, '#1f7a3f'], [-2.35, '#2c9a50'], [-0.8, '#2c9a50'], [-1.6, '#37b160'], [0.35, '#1f7a3f'], [2.8, '#1f7a3f']]) {
      c.save(); c.translate(108, 76); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(48, -26, 92, 16); c.quadraticCurveTo(46, 4, 0, 0); c.fill(); c.restore();
    }
    c.fillStyle = '#6b3f1f'; disc(c, 100, 84, 8); disc(c, 114, 86, 8);
  } },
  acacia: { h: 1.0, draw(c) {
    c.strokeStyle = '#6e4027'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(100, 298); c.lineTo(100, 190); c.lineTo(58, 130); c.moveTo(100, 190); c.lineTo(146, 126); c.stroke();
    c.fillStyle = '#7f9a35'; disc(c, 100, 112, 96, 28); c.fillStyle = '#9ab744'; disc(c, 92, 100, 74, 20);
  } },
  tree: { h: 1.05, draw(c) {
    c.fillStyle = '#7a4a2a'; c.fillRect(88, 180, 24, 118);
    c.fillStyle = '#2b8547'; disc(c, 100, 128, 84, 78); c.fillStyle = '#3aa35a'; disc(c, 80, 104, 52, 46);
    c.fillStyle = '#f29a2e'; for (const [x, y] of [[62, 150], [130, 96], [140, 156], [98, 176]]) disc(c, x, y, 8); // mangoes
  } },
  bush: { h: 0.3, draw(c) { c.fillStyle = '#2b8547'; disc(c, 60, 250, 56, 48); disc(c, 138, 254, 58, 46); c.fillStyle = '#3aa35a'; disc(c, 98, 234, 56, 50); } },
  house: { h: 0.8, draw(c) {
    c.fillStyle = '#e9b872'; c.fillRect(22, 170, 156, 128); c.fillStyle = '#a8482c'; P(c, [[4, 174], [100, 92], [196, 174]]);
    c.fillStyle = '#6b3f1f'; c.fillRect(82, 220, 36, 78); c.fillStyle = '#3f7cd9'; c.fillRect(38, 200, 30, 30); c.fillRect(132, 200, 30, 30);
  } },
  stall: { h: 0.62, draw(c) {
    c.fillStyle = '#7a4a2a'; c.fillRect(24, 150, 10, 148); c.fillRect(166, 150, 10, 148); c.fillRect(20, 226, 160, 16);
    for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff4dc' : '#e4572e'; P(c, [[22 + i * 26, 112], [48 + i * 26, 112], [54 + i * 28 - 8, 160], [14 + i * 28, 160]]); }
    for (let i = 0; i < 5; i++) { c.fillStyle = ['#f29a2e', '#d8342a', '#f2c53d', '#37b160', '#f29a2e'][i]; disc(c, 42 + i * 29, 214, 15); }
  } },
  danfo: { h: 0.72, draw(c) { // a Lagos danfo: yellow with two black stripes
    c.fillStyle = '#f7c21c'; c.beginPath(); c.roundRect(10, 120, 180, 150, 22); c.fill();
    c.fillStyle = '#20242c'; c.fillRect(10, 208, 180, 9); c.fillRect(10, 226, 180, 9);
    c.fillStyle = '#bfe4f5'; c.beginPath(); c.roundRect(26, 134, 148, 58, 10); c.fill();
    c.fillStyle = '#d8342a'; c.fillRect(18, 242, 20, 14); c.fillRect(162, 242, 20, 14);
    c.fillStyle = '#20242c'; c.fillRect(26, 268, 34, 30); c.fillRect(140, 268, 34, 30);
  } },
  tower: { h: 2.1, draw(c) {
    c.fillStyle = '#3a3566'; c.fillRect(30, 20, 140, 278); c.fillStyle = '#ffd877';
    for (let y = 0; y < 9; y++) for (let x = 0; x < 4; x++) if ((x * 7 + y * 5) % 3) c.fillRect(44 + x * 30, 36 + y * 28, 18, 15);
  } },
  lamp: { h: 0.95, draw(c) { c.fillStyle = '#c9cfdb'; c.fillRect(96, 60, 8, 238); c.fillRect(50, 56, 54, 8); c.fillStyle = '#fff1b0'; disc(c, 54, 68, 16, 9); } },
};
const sprites = {};
for (const [name, p] of Object.entries(PAINT)) { const c = document.createElement('canvas'); c.width = 200; c.height = 300; p.draw(c.getContext('2d')); sprites[name] = c; }

// ---------------------------------------------------------------- places the road goes through
export const THEMES = [
  { name: 'palms', sky: ['#4fb6f0', '#cdeefb'], hills: ['#6fbf73', '#4fa55e'], sun: '#fff3b0', ground: ['#7ccb4f', '#74c247'], road: ['#c9583b', '#c25337'], kerb: ['#f7f3e8', '#d8342a'], things: ['palm', 'palm', 'bush', 'house', 'palm', 'bush'] },
  { name: 'savanna', sky: ['#45a9dd', '#fde6b4'], hills: ['#e39a5b', '#cc7b42'], sun: '#fff0a0', ground: ['#eac060', '#e2b756'], road: ['#c25f3a', '#bb5a36'], kerb: ['#fff4dc', '#8a4a2a'], things: ['acacia', 'bush', 'acacia', 'acacia', 'bush'] },
  { name: 'market', sky: ['#5cc0ee', '#ffe9c9'], hills: ['#8fc27a', '#6ba862'], sun: '#fff3b0', ground: ['#d99a62', '#d2935b'], road: ['#7d7a80', '#77747a'], kerb: ['#fff', '#29a36a'], things: ['stall', 'house', 'danfo', 'stall', 'tree', 'house'] },
  { name: 'orchard', sky: ['#66c7e8', '#e6f8e0'], hills: ['#4fa97e', '#3a8f68'], sun: '#fffbd0', ground: ['#62b955', '#5bb14e'], road: ['#a9674a', '#a26245'], kerb: ['#fff4dc', '#f29a2e'], things: ['tree', 'tree', 'bush', 'palm', 'tree'] },
  { name: 'lagos', sky: ['#3b2f6b', '#ff9d6b'], hills: ['#5a4685', '#46386f'], sun: '#ffd08a', ground: ['#4d4a72', '#48456c'], road: ['#4b4d5c', '#474957'], kerb: ['#ffe27a', '#2b2b3a'], things: ['tower', 'lamp', 'danfo', 'lamp', 'tower', 'palm'] },
];

const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

export function createWorld(canvas) {
  const g = canvas.getContext('2d');
  let W = 0, H = 0, U = 0, theme = THEMES[0], next = null, bgX = 0;
  const parts = []; // dust and sparks: { x, y, vx, vy, r, life, max, colour } in px
  const view = { s: 0, v: 0, cam: 0, curve: 0 };

  /** How far the bend carries the road sideways at distance z (nothing at the kart, so gates arrive where they should). */
  const bend = (z) => (z <= 1 ? 0 : view.curve * 0.011 * (z - 1) * (z - 1) / z);
  const X = (x, z) => VPX + ((x - view.cam) / z + bend(z)) * U / W; // fraction of the screen's width
  const Y = (z) => HY + (KY - HY) / z;

  function scene(t) {
    const hy = HY * H, s = view.s;
    const sky = g.createLinearGradient(0, 0, 0, hy); sky.addColorStop(0, t.sky[0]); sky.addColorStop(1, t.sky[1]);
    g.fillStyle = sky; g.fillRect(0, 0, W, hy + 2);
    g.fillStyle = t.sun; disc(g, (0.74 + bgX * 0.3) * W, hy * 0.62, U * 0.075);
    t.hills.forEach((col, layer) => { // two layers of hills slide with the bends, the nearer one faster
      g.fillStyle = col; g.beginPath(); g.moveTo(0, hy + 2);
      for (let x = 0; x <= W + 8; x += 8) {
        const u = x / U - bgX * (layer ? 1.6 : 0.9) + layer * 3;
        g.lineTo(x, hy - U * (layer ? 0.045 : 0.085) * (1 + 0.6 * Math.sin(u * 5.1) + 0.4 * Math.sin(u * 11.3 + 2)));
      }
      g.lineTo(W, hy + 2); g.fill();
    });
    // ground and road, row by row
    for (let py = Math.floor(hy); py < H; py += 2) {
      const z = (KY - HY) / Math.max(0.0005, (py + 1) / H - HY), w = s + z, near = z < 14;
      const cx = X(0, z) * W, hw = (ROAD / z) * U, k = near ? Math.floor(w / 1.1) & 1 : 0;
      g.fillStyle = t.ground[k]; g.fillRect(0, py, W, 2);
      const kw = Math.max(1, hw * 0.09);
      g.fillStyle = near ? t.kerb[Math.floor(w / 0.55) & 1] : t.kerb[0]; g.fillRect(cx - hw - kw, py, hw * 2 + kw * 2, 2);
      g.fillStyle = t.road[k]; g.fillRect(cx - hw, py, hw * 2, 2);
      if (near && w % 2.2 < 1) { g.fillStyle = 'rgba(255,255,255,.85)'; const d = Math.max(1, hw * 0.045); g.fillRect(cx - d / 2, py, d, 2); }
    }
    // roadside things, far to near, one every 0.8 units on alternate sides (more, and further out, on a wide screen), until they are behind the camera
    const gap = 0.8 * Math.min(1, U / W + 0.2), spread = 0.5 + 2.2 * (W / U - 1), first = Math.floor((s + 0.3) / gap) + 1;
    for (let k = first + Math.floor(FAR / gap); k >= first; k--) {
      const z = k * gap - s; if (z > FAR) continue;
      const name = t.things[Math.floor(hash(k) * t.things.length)], side = k & 1 ? 1 : -1;
      const h = (PAINT[name].h * (0.85 + 0.3 * hash(k + 0.5)) / z) * U, wd = h * 2 / 3;
      const x = X(side * (ROAD * 1.3 + PAINT[name].h * 0.25 + spread * hash(k + 0.25) ** 2), z) * W;
      if (x + wd < 0 || x - wd > W) continue;
      g.globalAlpha = Math.min(1, (FAR - z) / 5);
      g.drawImage(sprites[name], x - wd / 2, Y(z) * H - h, wd, h);
    }
    g.globalAlpha = 1;
  }

  return {
    view, X, Y,
    get U() { return U; },
    get theme() { return theme.name; },
    resize() {
      const r = canvas.parentElement, dpr = Math.min(2, devicePixelRatio || 1);
      W = r.clientWidth; H = r.clientHeight; U = Math.min(W, H * 832 / 1216); canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    },
    setTheme(n) { theme = THEMES[n % THEMES.length]; next = null; },
    /** The next place opens out from the horizon; resolves when it fills the view. */
    turnTo(n, ms = 1100) { return new Promise((done) => { next = { theme: THEMES[n % THEMES.length], t: 0, ms, done }; }); },
    /** Dust or sparks thrown from a point (fractions of the screen). */
    burst(x, y, n, colours) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, v = (0.15 + Math.random() * 0.5) * U, life = 0.35 + Math.random() * 0.35;
        parts.push({ x: x * W, y: y * H, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7 - U * 0.15, r: U * (0.008 + Math.random() * 0.016), life, max: life, colour: colours[i % colours.length] });
      }
    },
    draw(dt) {
      view.curve = calm ? 0 : 0.75 * Math.sin(view.s * 0.021) + 0.5 * Math.sin(view.s * 0.0127 + 1);
      bgX += view.curve * view.v * dt * 0.012;
      scene(theme);
      if (next) {
        next.t += dt * 1000;
        const k = Math.min(1, next.t / next.ms);
        g.save(); g.beginPath(); g.arc(VPX * W, HY * H, k * k * Math.hypot(W, H), 0, Math.PI * 2); g.clip(); scene(next.theme); g.restore();
        if (k === 1) { const d = next.done; theme = next.theme; next = null; d(); }
      }
      // air rushing past the edges of the view, only when really fast
      const rush = calm ? 0 : Math.min(1, Math.max(0, (view.v - 10) / 8));
      if (rush > 0) {
        g.lineCap = 'round';
        for (let i = 0; i < 14; i++) {
          const a = hash(i) * Math.PI * 2, p = (view.s * 0.22 + hash(i + 40)) % 1, r0 = (0.42 + p * 0.6) * H, r1 = r0 + (0.03 + 0.09 * rush) * H;
          g.strokeStyle = `rgba(255,255,255,${(0.5 * rush * p).toFixed(3)})`; g.lineWidth = 1 + 2.5 * p;
          g.beginPath(); g.moveTo(VPX * W + Math.cos(a) * r0, HY * H + Math.sin(a) * r0); g.lineTo(VPX * W + Math.cos(a) * r1, HY * H + Math.sin(a) * r1); g.stroke();
        }
      }
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += U * 1.2 * dt;
        g.globalAlpha = p.life / p.max; g.fillStyle = p.colour; disc(g, p.x, p.y, p.r * (1.6 - 0.6 * p.life / p.max));
      }
      g.globalAlpha = 1;
    },
  };
}
