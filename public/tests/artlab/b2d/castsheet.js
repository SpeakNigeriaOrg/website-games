'use strict';
(function () {
  const t0 = performance.now();
  const W = 1200, H = 1640, dpr = Math.min(window.devicePixelRatio || 1, 2), q = new URLSearchParams(location.search), kk = +(q.get('k') || dpr);
  const c = document.getElementById('c'); c.width = W * kk; c.height = H * kk;
  const g = c.getContext('2d'); g.scale(kk, kk);
  const FONT = '"Avenir Next","Roboto","Noto Sans","Helvetica Neue",Arial,sans-serif';
  const label = (t, x, y, size, col, w, align) => { g.save(); g.font = (w || 600) + ' ' + size + 'px ' + FONT; g.fillStyle = col || '#5a3f4a'; g.textAlign = align || 'center'; g.fillText(t, x, y); g.restore(); };
  // paper
  g.fillStyle = lg(g, 0, 0, 0, H, '#f9ecd2', '#f1dbb8'); g.fillRect(0, 0, W, H);
  fl(g, rect0(0, 0, W, H), rg(g, 260, 200, 0, 900, '#fff6dc', '#fff6dc00'), { a: 0.8 });
  function rect0(x, y, w, h) { const p = new Path2D(); p.rect(x, y, w, h); return p; }
  const panel = (x, y, w, h) => { soft(g, rr(x + 4, y + 8, w, h, 26), '#b59a7a', 12, 'multiply', 0.35); fl(g, rr(x, y, w, h, 26), lg(g, 0, y, 0, y + h, '#fdf3df', '#f6e3c2')); };
  const floor = (x, y, w) => { fl(g, ell(x, y, w, 16), rg(g, x, y, 0, w, '#d9b98f', '#d9b98f00'), { a: 0.7 }); };
  label('THE FAMILY ON OUR STREET', 60, 62, 30, '#3a2f52', 800, 'left');
  label('cast sheet · drawn in code · light from upper left, warm rim, violet shade', 60, 90, 15, '#8a6f6a', 500, 'left');

  /* row 1: line-up */
  panel(40, 112, 1120, 660);
  for (let i = 0; i < 5; i++) { const y = 716 - i * 124; ln(g, `M 70,${y} L 1130,${y}`, '#c9a98a', 1, { a: 0.5, dash: [3, 7] }); }
  const k1 = 1.5, gy = 716;
  const row = [[205, 'Grandmother', 'adire iro and buba, gele, coral beads', g => gran(g, null, EX.warm, { reach: [44, -128] })],
    [455, 'Child, about 6', 'gingham uniform, cornrows into puffs', g => { g.scale(0.93, 0.93); child(g, 'stand', EX.calm); }],
    [720, 'Father', 'cream kaftan, low cut, beard', g => dad(g, 'wave', EX.happy)],
    [995, 'Market woman', 'ankara, braids, a basin of tomatoes', g => mkt(g, null, EX.happy)]];
  for (const [x, name, note, fn] of row) { floor(x, gy + 2, 120); at(g, x, gy, 0, k1, fn); }
  for (const [x, name, note] of row) { label(name, x, 748, 19, '#3a2f52', 800); label(note, x, 0, 0.1); }
  g.save(); g.restore();
  // notes sit under the names, inside the panel foot
  // (kept short so four fit on a phone-width sheet)
  /* row 2: the child in action */
  panel(40, 796, 1120, 430);
  label('Front, and three poses', 76, 836, 20, '#3a2f52', 800, 'left');
  const k2 = 1.5, y2 = 1186;
  const poses = [[190, 'front', 'stand', EX.calm], [470, 'waving', 'wave', EX.wave], [760, 'running', 'run', EX.happy], [1030, 'sitting, eating', 'sit', EX.yum]];
  for (const [x, name, p, e] of poses) { floor(x, y2 + 2, 90); at(g, x, y2, 0, k2, g => child(g, p, e)); label(name, x, y2 + 30, 14, '#8a6f6a', 600); }

  /* row 3: expressions, in medallions */
  panel(40, 1250, 1120, 356);
  label('Four expressions', 76, 1290, 20, '#3a2f52', 800, 'left');
  const k3 = 1.78, cy = 1428, R = 118;
  const exs = [[200, 'happy', EX.happy, {}, '#f9d79a'], [467, 'surprised', EX.surprised, { hands: 1 }, '#bfe0d4'], [733, 'sad', EX.sad, { tilt: 0.09 }, '#c3cfee'], [1000, 'thinking', EX.thinking, { chin: 1, tilt: -0.07 }, '#f2c3c0']];
  for (const [x, name, e, o, col] of exs) {
    soft(g, ell(x + 3, cy + 6, R, R), '#b59a7a', 8, 'multiply', 0.4);
    form(g, ell(x, cy, R), lg(g, x - R, cy - R, x + R, cy + R, '#fffaf0', col), { sd: 6, sb: 16, sa: 0.35, rim: 0 });
    g.save(); g.beginPath(); g.arc(x, cy, R, 0, TAU); g.clip();
    at(g, x, cy + 167 * k3 + 16, 0, k3, g => childBust(g, e, o)); g.restore();
    ln(g, ell(x, cy, R), '#fffaf0', 3);
    label(name, x, cy + R + 28, 15, '#5a3f4a', 700);
  }
  // skin and cloth chips
  const chips = [['#bb7d4f', '#96603c'], ['#b37642', '#8a5634'], ['#855433', '#633b24'], ['#d08f56', '#ad6d3e'], ['#f6c14b', '#d9871f'], ['#5a78d0', '#2a3378'], ['#e9f4f1', '#168086'], ['#f0902c', '#1d5a80'], ['#efe2c8', '#b5532f']];
  chips.forEach(([a, b], i) => { form(g, ell(790 + i * 42 + (i > 3 ? 22 : 0), 70, 15), lg(g, 780 + i * 42, 58, 800 + i * 42, 86, a, b), { sd: 4, sb: 6 }); });
  label('skin', 853, 102, 12, '#8a6f6a', 600); label('cloth', 1064, 102, 12, '#8a6f6a', 600);
  finish(g, c.width, c.height, { grain: 0.08, mottle: 0.25 });
  g.getImageData(0, 0, 1, 1);
  document.documentElement.dataset.ms = Math.round(performance.now() - t0) + 'ms';
})();
