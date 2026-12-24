// Sign-writer's capitals, drawn as shapes. Cap height 100, baseline 0. No font is used anywhere.
'use strict';
const GL = {
  E: [74, '0,0! 0,-14! 9,-16! 8,-84! 0,-86! 0,-100! 68,-100! 70,-67! 57,-67! 51,-82! 35,-82! 35,-60! 43,-60! 46,-69! 56,-69! 56,-33! 46,-33! 43,-43! 35,-43! 35,-18! 53,-18! 60,-35! 74,-35! 71,0!'],
  O: [78, '39,-102 67,-90 78,-50 67,-10 39,2 11,-10 0,-50 11,-90', '39,-83 48,-75 52,-50 48,-26 39,-17 30,-26 26,-50 30,-74'],
  S: [70, '66,-70! 48,-70! 44,-84 32,-85 28,-74 36,-63 58,-52 70,-34 64,-8 38,2 18,-3! 14,0! 2,0! 2,-34! 20,-34! 26,-18 40,-15 44,-26 36,-37 14,-48 2,-66 6,-90 30,-102 50,-97! 54,-100! 66,-100!']
};
const MARK = { acute: '24,-108! 38,-136! 60,-131! 40,-106!', grave: '46,-108! 34,-136! 12,-131! 32,-106!' };
// "E.^" -> letter, "." under-dot, "/" acute, "\" grave
function spell(s) { const out = []; for (const c of s) { const l = out[out.length - 1]; if (c === '.') l.dot = 1; else if (c === '/') l.up = 'acute'; else if (c === '\\') l.up = 'grave'; else if (c === ' ') out.push({ sp: 1 }); else out.push({ c }); } return out; }
const wordW = (s, gap = 9) => spell(s).reduce((w, l) => w + (l.sp ? 34 : GL[l.c][0] + gap), -gap);
function eachLetter(s, gap, fn) { let x = 0; for (const l of spell(s)) { if (l.sp) { x += 34; continue; } const [w, o, ...h] = GL[l.c]; fn(x, w, o, h, l); x += w + gap; } }
function glyphPath(o, h, l, w) {
  const add = d => { flat(d, true).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
  g.beginPath(); add(o); h.forEach(add);
  if (l.dot) add([[w / 2 - 12, 28], [w / 2 - 8, 19], [w / 2 + 1, 15], [w / 2 + 10, 19], [w / 2 + 13, 28], [w / 2 + 8, 37], [w / 2, 40], [w / 2 - 9, 37]]);
  if (l.up) { const k = MARK[l.up]; add(pts(k).map(p => ({ x: p.x + w / 2 - 36, y: p.y, c: p.c }))); }
}
// face colour, block shade thrown down-right, lining in a lighter colour, one highlight stroke per stem
function word(s, o) {
  const gap = o.gap ?? 9;
  if (o.shade) { const [dx, dy] = o.throw || [12, 11]; eachLetter(s, gap, (x, w, a, h, l) => at(x + rr(-1, 1), rr(-1, 1), 1, 0, () => { g.fillStyle = o.shade; for (let i = 14; i >= 0; i--) { g.save(); g.translate(dx * i / 14, dy * i / 14); glyphPath(a, h, l, w); g.fill('evenodd'); g.restore(); } })); }
  eachLetter(s, gap, (x, w, a, h, l) => at(x + rr(-1.2, 1.2), rr(-1, 1), 1, rr(-.7, .7), () => {
    if (o.lining) { glyphPath(a, h, l, w); g.strokeStyle = o.lining; g.lineJoin = 'round'; g.lineWidth = o.liningW || 7; g.stroke(); }
    glyphPath(a, h, l, w); g.fillStyle = o.face; g.fill('evenodd');
    g.save(); glyphPath(a, h, l, w); g.clip('evenodd');
    for (let i = 0; i < 9; i++) tuft(rr(-10, w * .5), rr(-105, 5), rr(20, w), 12, rnd() < .5 ? lt(o.face, .12) : dk(o.face, .1));
    if (o.low) paint([[-10, -46, 1], [w * .3, -40], [w * .7, -48], [w + 10, -42, 1], [w + 10, 20, 1], [-10, 20, 1]], o.low, { dir: 2, bw: 6 });
    if (o.hi) { stroke([[14, -92], [14, -60], [13, -24]], o.hi, 5, { dry: .5 }); stroke([[8, -94], [w * .5, -95], [w - 12, -94]], o.hi, 4, { dry: .5 }); }
    g.restore();
  }));
}
