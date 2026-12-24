// Sign-writer's capitals, drawn as shapes. Cap height 100, baseline 0. No font is used anywhere.
'use strict';
const GL = {
  I: [46, '0,0! 0,-14! 10,-17! 9,-84! 0,-86! 0,-100! 45,-101! 45,-87! 36,-84! 36,-16! 46,-14! 45,0!'],
  L: [74, '0,0! 0,-14! 9,-16! 8,-84! 0,-86! 0,-100! 45,-100! 45,-86! 35,-84! 35,-20! 50,-20! 58,-38! 73,-38! 70,0!'],
  E: [74, '0,0! 0,-14! 9,-16! 8,-84! 0,-86! 0,-100! 68,-100! 70,-67! 57,-67! 51,-82! 35,-82! 35,-60! 43,-60! 46,-69! 56,-69! 56,-33! 46,-33! 43,-43! 35,-43! 35,-18! 53,-18! 60,-35! 74,-35! 71,0!'],
  N: [92, '0,0! 0,-14! 8,-16! 8,-84! 0,-86! 0,-100! 34,-100! 62,-44! 62,-84! 54,-86! 54,-100! 91,-100! 91,-86! 83,-84! 83,1! 60,1! 28,-62! 28,-16! 36,-14! 36,0!'],
  J: [66, '22,-100! 66,-100! 66,-86! 58,-84! 58,-30 47,-4 22,2 0,-8 -4,-36! 19,-39! 21,-23 27,-20 32,-32! 32,-84! 22,-86!'],
  O: [78, '39,-102 67,-90 78,-50 67,-10 39,2 11,-10 0,-50 11,-90', '39,-83 48,-75 52,-50 48,-26 39,-17 30,-26 26,-50 30,-74'],
  A: [88, '0,0! 0,-14! 8,-16! 31,-101! 57,-101! 80,-16! 88,-14! 88,0! 53,0! 53,-14! 57,-16! 54,-28! 32,-28! 29,-16! 35,-14! 35,0!', '35,-43! 52,-43! 44,-78!'],
  U: [88, '0,-100! 36,-100! 36,-86! 28,-84! 28,-34 34,-20 44,-16 54,-20 60,-34! 60,-84! 52,-86! 52,-100! 88,-100! 88,-86! 80,-84! 80,-34 71,-8 44,2 17,-8 8,-34! 8,-84! 0,-86!'],
  K: [92, '0,0! 0,-14! 8,-16! 8,-84! 0,-86! 0,-100! 43,-100! 43,-86! 35,-84! 35,-58! 56,-84! 50,-86! 50,-100! 88,-100! 88,-86! 80,-84! 56,-56! 83,-16! 92,-14! 92,0! 54,0! 54,-14! 37,-42! 35,-40! 35,-16! 43,-14! 43,0!'],
  B: [80, '0,0! 0,-14! 8,-16! 8,-84! 0,-86! 0,-100! 48,-100! 68,-94 75,-76 69,-58 58,-52! 72,-46 80,-28 71,-6 50,0!', '34,-82! 44,-82! 50,-72 44,-61! 34,-61!', '34,-42! 46,-42! 54,-30 46,-18! 34,-18!'],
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
// Sketch A paints pictures of places to choose between, so a word on a wall would be a false clue there: NO_WORDS puts lozenges instead.
function lozenges(s, o) { let x = 0; for (const l of spell(s)) { if (l.sp) { x += 34; continue; } const w = GL[l.c][0], m = x + w / 2, r = Math.min(46, w * .5); paint([[m, -50 - r, 1], [m + r, -50, 1], [m, -50 + r, 1], [m - r, -50, 1]], o.face, { coat: 0 }); dab(m, -50, r * .3, r * .3, o.shade || T.black); x += w + (o.gap ?? 9); } }
function word(s, o) {
  if (globalThis.NO_WORDS || o.plain) return lozenges(s, o);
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
