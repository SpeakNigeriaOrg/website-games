// Puts the two actors, the plates and the crumbs into one frame.
'use strict';
const G = new Track(GOAT0), C = new Track(CHILD0), HOOF = new Track({ hoof: 0, hoofx: 0 });
const L = { ear: new Loose(420, 17, .5), beard: new Loose(230, 11, .75), bell: new Loose(300, 7, 1.1), tail: new Loose(300, 14, .3), plait: new Loose(520, 13, .8), blink: 0, cblink: 0 };
const LOOSE = ['ear', 'beard', 'bell', 'tail', 'plait'];
let plates = [], crumbs = [], held = null;
function stepLoose(dt) {
  const h = goatHeadPos(G.p), c = childNeck(C.p); L.ear.step(dt, h[0] + G.p.hr * 1.5 + h[1] * .7); L.beard.step(dt, h[0] + G.p.hr); L.bell.step(dt, G.p.nk * 2 + G.p.x + G.p.y * .6); L.tail.step(dt, G.p.x + G.p.y * 2); L.plait.step(dt, c[0] + C.p.hr * 1.4 + C.p.y * 1.2);
}
// PLATE: position is in stage units; s is the size against its size on the table; k squashes it when it is tilted
const platePut = (p, size) => on(p.x, p.y, p.r || 0, size / 100 * p.s, size / 100 * p.s * (p.k ?? 1), () => put('f_' + p.food + p.n));
function drawFrame(E, size, breath) { // E: table edge in stage units
  const g1 = G.p, c1 = C.p, gb = breath[0], cb = breath[1], p = { ...g1, hoof: HOOF.p.hoof + g1.hoof, hoofx: HOOF.p.hoofx + g1.hoofx };
  const win = typeof PLACE !== 'undefined' && PLACE.window;
  if (win) { g.save(); g.beginPath(); g.rect(WIN.x0, WIN.y0, WIN.x1 - WIN.x0, WIN.y1 - WIN.y0); g.clip(); drawGoatWindowBody(p, L, gb); g.restore(); drawGoatChest(p, gb); drawGoatWindowLeg(p, 0); }
  g.save(); g.beginPath(); g.rect(-2000, -2000, 5000, 2000 + E - 3); g.clip();
  if (!win) drawGoatBody(p, L, gb); drawChildBody(c1, cb); drawGoatNeck(p, L, gb); g.restore();
  rope(p, E, win);
  const near = drawArm(c1, 1, cb); if (c1.ny >= 250) near.hand();
  win ? drawGoatWindowLeg(p, 1) : drawGoatLeg(p, 0);
  for (const q of plates) if (q !== held && !q.gone) platePut(q, size);
  if (held) platePut(held, size); // carried: in front of the table, under the hand and the muzzle
  drawChildHead(c1, L, cb); if (c1.ny < 250) near.hand();
  drawArm(c1, -1, cb).hand();
  drawGoatHead(p, L, gb * 2);
  for (const k of crumbs) { g.fillStyle = k.c; on(k.x, k.y, k.r, 1, 1, () => { g.beginPath(); g.moveTo(-k.s, -k.s * .5); g.lineTo(k.s * .3, -k.s); g.lineTo(k.s, k.s * .2); g.lineTo(-k.s * .2, k.s * .8); g.fill(); }); }
}
function rope(p, E, win) { const x = NECK[0] + p.x - 20, y = NECK[1] + p.y - 6, ex = win ? WIN.x0 + 2 : Math.min(-30, (typeof X0 === 'number' ? X0 : 0) - 12); for (const [c, w] of [['#1b1210', 5.4], [lt(T.blue, .12), 3.2]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(win || ex > -60 ? x - 38 : (x + ex) / 2, y + (win ? 40 : 74), ex, y + (win ? 22 : 34)); g.stroke(); } }
function crumble(x, y, cols, n = 14) { for (let i = 0; i < n; i++) crumbs.push({ x: x + (Math.random() - .5) * 34, y: y + (Math.random() - .5) * 10, vx: (Math.random() - .5) * 300, vy: -90 - Math.random() * 190, r: Math.random() * 360, vr: (Math.random() - .5) * 700, s: 2 + Math.random() * 3.4, c: cols[i % cols.length], t: .55 + Math.random() * .3 }); }
function stepCrumbs(dt) { for (const k of crumbs) { k.vy += 900 * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.r += k.vr * dt; k.t -= dt; } crumbs = crumbs.filter(k => k.t > 0); }
