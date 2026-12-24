// The choosing sheet. Drawn by the game's own rig, so what is shown is what plays.
'use strict';
const BEST_BG = 1, DP = Math.min(2, devicePixelRatio || 1), GS = 430 / 360, root = document.getElementById('sheet'), still = { plait: { a: 0 }, cblink: 0 };
const LOOKS = [{ mouth: 'calm', hr: 3 }, { mouth: 'smile', hr: 6, bN: 2, bF: 2 }, { mouth: 'press', hr: -7, eN: 'half', eF: 'open', bN: -1, bF: 6, brF: 4, gx: -1, gy: 0 }];
const wall = mix(lt(T.yellow, .5), T.white, .25);
function strip(z) { // three heads and shoulders at z times the game's size
  const u = 132, h = 196, c = document.createElement('canvas'), px = GS * z * DP; c.width = Math.round(u * 3 * px); c.height = Math.round(h * px); c.style.width = c.width / DP + 'px';
  PX = px; childCels(); const x = c.getContext('2d'); use(x); g.fillStyle = wall; g.fillRect(0, 0, c.width, c.height);
  LOOKS.forEach((l, i) => { const p = { ...CHILD0, lean: 0, ...l }; g.setTransform(px, 0, 0, px, (i * u + 64 - NK[0]) * px, (158 - NK[1]) * px); g.save(); g.beginPath(); g.rect(NK[0] - 64, NK[1] - 158, u, h); g.clip(); drawChildBody(p, 0); drawArm({ ...p, fx: 246, fy: 356, nx: 330, ny: 356 }, 1, 0); drawArm({ ...p, fx: 246, fy: 356 }, -1, 0); drawChildHead(p, still, 0); g.restore(); });
  return c;
}
for (const n of [1, 2, 3, 4, 5, 6, 0]) {
  CHILD = n; const K = KIDS[n], s = document.createElement('section'), d = document.createElement('div');
  d.innerHTML = n ? `<h2>${n}. ${K.name}</h2><p>${K.kind}, about ${K.age}. ${K.look}</p><small>Hair: ${K.refs}<br>Clothes: ${K.cloth}</small><a href="index.html?bg=${BEST_BG}&amp;child=${n}">play with this one</a>` : `<h2>Current</h2><p>The design being replaced, for comparison. Girl, about 5.</p><small>Hair: 76c672e076d6 (thread-wrapped)</small><a href="index.html?bg=${BEST_BG}&amp;child=0">play with this one</a>`;
  s.append(d, strip(1), strip(2)); root.append(s);
}
window.DONE = Math.round(performance.now());
