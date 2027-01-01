// Yorùbá on the wall. Always Andika, always the kit's own text: this file is handed syllables and never holds any.
// A word is set syllable by syllable, each standing on the line its mark belongs to, then painted: flat face, black shade, bristle tracks.
'use strict';
const YO = (z) => `${z}px Andika`;
const HIGH = '\u0301', LOW = '\u0300';
const levelOf = s => { const d = s.normalize('NFD'); return d.includes(HIGH) ? 2 : d.includes(LOW) ? 0 : 1; };
function widths(syls, z) { g.font = YO(z); let t = ''; return syls.map(s => { const a = g.measureText(t).width; t += s; return [a, g.measureText(t).width]; }); }
const heavy = z => z * .052; // the one weight we load is thickened into the sign-writer's
function setWord(syls, z, gap, col, chalk) {
  const was = g, W = widths(syls, z), w = W[W.length - 1][1], up = z * 1.18 + 2 * gap, h = up + z * .5, ox = 10, c = cvs(w + 28, h, SC), S = syls.map((s, i) => [s, W[i][0], -levelOf(s) * gap]);
  const lay = (f) => { g.font = YO(z); g.lineJoin = 'round'; g.textBaseline = 'alphabetic'; for (const [s, x, y] of S) f(s, x, y); };
  g.translate(ox, up); reseed(5);
  if (chalk) { g.strokeStyle = chalk; for (const [lw, a] of [[2.2, .85], [1, .6]]) { g.lineWidth = lw; g.globalAlpha = a; g.save(); g.translate(rr(-.8, .8), rr(-.8, .8)); lay((s, x, y) => g.strokeText(s, x, y)); g.restore(); } g.globalAlpha = 1; }
  else {
    const t = z * .062; g.fillStyle = g.strokeStyle = T.black; g.lineWidth = heavy(z); for (let i = 14; i >= 1; i--) { g.save(); g.translate(t * i / 14, t * i / 14); lay((s, x, y) => { g.fillText(s, x, y); g.strokeText(s, x, y); }); g.restore(); }
    const f = cvs(w + 28, h, SC); g.translate(ox, up); g.fillStyle = g.strokeStyle = col; g.lineWidth = heavy(z); lay((s, x, y) => { g.fillText(s, x, y); g.strokeText(s, x, y); });
    g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < w / 5; i++) tuft(rr(-10, w), rr(-up, z * .4), rr(20, 70), z * .11, rnd() < .5 ? lt(col, .13) : dk(col, .11)); for (const [, x, y] of S) stroke([[x + z * .06, y - z * .66], [x + z * .055, y - z * .3], [x + z * .06, y - z * .1]], lt(col, .3), z * .045, { dry: .5 });
    use(c.getContext('2d')); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(f, 0, 0);
  }
  rough(c, SC, .85); use(was); return { c, ox, oy: up, w, W, S, z, gap };
}
// small Yorùbá: over a head, or inside a line of English
function small(s, x, y, z, col) { g.font = YO(z); g.fillStyle = g.strokeStyle = col; g.lineWidth = heavy(z) * 1.1; g.lineJoin = 'round'; g.fillText(s, x, y); g.strokeText(s, x, y); return g.measureText(s).width; }

;
// The answer in words, on the wall before anything has been touched: a visitor who came with a question reads it and hears it at once.
// The words go as soon as something in the picture is touched, because that is where the picture writes its own.
//   const place = firstWords(wall, [{ yo, en, play, col }]);   place(x, y, w) in CSS pixels, after every layout
// yo comes from the page's own data, never typed. play: null for a word with no recording, which is then written without the mark. line: a whole sentence, its English underneath.
'use strict';
function firstWords(wall, items) {
  const box = document.createElement('div'); box.className = 'first';
  for (const { yo, en, play, col, line } of items) {
    const b = document.createElement(play ? 'button' : 'p'), w = Object.assign(document.createElement('b'), { lang: 'yo', textContent: yo }); if (play) { b.type = 'button'; b.onclick = play; } if (line) b.className = 'line'; if (col) b.style.color = col;
    b.append(w, ' ', Object.assign(document.createElement('span'), { textContent: en })); box.append(b);
  }
  wall.append(box); wall.addEventListener('click', (e) => { if (!box.contains(e.target) && e.target.closest('[data-n]')) box.remove(); });
  wall.addEventListener('pointerdown', (e) => { if (e.target.closest('[data-n=piece]')) box.remove(); });
  return (x, y, w) => Object.assign(box.style, { left: x + 'px', top: y + 'px', width: w + 'px' });
}
