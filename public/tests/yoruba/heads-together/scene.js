// The people and the car of this page, and the picture at the top. Made with the brush, cloth, heads and body parts of ../thank-you/ and the family of ../thank-you-2/folk.js.
// Origin between the feet, up is negative, everybody looks to the left; about 640 from sole to crown for a grown person.
'use strict';
// ---- the family's car, looking left. in: 'bags' (nobody else fits) or 'us' (the family, sitting in it); roof: the bags are up there
const bag = (x, y, w, h, c, i = 0) => { const B = [[x + 4, y - h, 1], [x + w * .5, y - h - 6 - i], [x + w - 4, y - h + 2, 1], [x + w, y - h * .4], [x + w - 5, y, 1], [x + w * .5, y + 3], [x + 5, y - 1, 1], [x - 2, y - h * .5]]; wear(B, T.white, { print: (b) => cloth.gingham(b, c, 17), line: 3.4 }); line([[x + w * .3, y - h - 2], [x + w * .36, y - h - 20], [x + w * .6, y - h - 20], [x + w * .68, y - h]], T.black, 5, { even: 1 }); };
const ring = (x, y, r) => Array.from({ length: 20 }, (_, i) => [x + Math.cos(i * .31416) * r, y + Math.sin(i * .31416) * r]);
const seated = (x, y, f, k, more, o = {}) => at(x, y, f * .56, 0, () => { wear('-40,-20 -92,0 -120,60! 120,60! 96,0 44,-20', o.c ?? T.green); neck(2, -8, k); face34({ skin: k, smile: 9, teeth: 1, lid: 2, look: -4, mouth: 3, ...o }); more?.(); }, .56);
function car(o = {}) {
  const c = '#3f7f74', B = '-498,-86! -504,-180 -474,-228 -310,-250 -256,-262! -176,-392 -126,-416 60,-426 330,-420 392,-404 452,-258! 494,-240 504,-160 498,-84!';
  paint('-470,-10 -200,-16 200,-16 480,-10 470,10 0,16 -470,10', dk(T.earth, .45), { dir: 2 });
  if (o.roof) { bag(-128, -434, 178, 104, T.blue); bag(60, -432, 190, 118, T.red, 3); bag(248, -428, 116, 84, T.blue, 2); bag(-30, -538, 170, 82, T.red, 2); line([[-150, -420], [-134, -520], [-20, -636], [60, -640], [160, -632], [262, -556], [372, -508], [384, -412]], '#c49a63', 8, { even: 1 }); line([[40, -424], [54, -530], [62, -640]], '#c49a63', 7, { even: 1 }); }
  paint(B, c, { dir: 2, bw: 15 }); inside(B, () => { paint('-520,-150! 520,-150! 520,-60! -520,-60!', dk(c, .28), { dir: 2 }); stroke([[-150, -404], [60, -414], [330, -408]], lt(c, .4), 8, { dry: .5 }); stroke([[-470, -216], [-330, -238], [-270, -246]], lt(c, .4), 8, { dry: .5 }); });
  for (const [i, w] of ['-222,-262! -154,-380 -120,-396 22,-402! 22,-258!', '46,-258! 46,-402 318,-398 366,-384 414,-256!'].entries()) { paint(w, '#33403f', { dir: 60 }); inside(w, () => {
    if (o.in === 'bags') { if (i) { bag(40, -250, 170, 110, T.red); bag(206, -248, 210, 96, T.blue); bag(70, -346, 190, 80, T.blue); bag(254, -338, 130, 70, T.red); } else { bag(-90, -250, 130, 116, T.blue); dab(-36, -376, 34, 16, T.yellow); } }
    if (o.in === 'us') { if (i) { seated(330, -272, 1, SK.red, () => { specs34(); tie34(T.red, { kr: -30, ky: -166 }); }, { old: 1, browcol: T.grey, c: lt(T.yellow, .12) }); seated(216, -254, 1, SK.warm, () => { dab(-46, -192, 24, 26, T.black); dab(72, -180, 28, 28, T.black); crop34({ h: 0 }); }, { jaw: -9, cheek: 5, lid: 1, c: '#d98a7a' }); seated(112, -258, 1, SK.deep, () => crop34({ h: 2 }), { jaw: -9, cheek: 4, lid: 1, c: '#8e2f2a' }); } else seated(-54, -266, 1, SK.deep, () => { const H = S([[-66, -146, 1], [-74, -200], [-40, -232], [20, -244], [84, -250], [104, -226], [90, -180], [76, -128, 1], [40, -154], [-20, -160]]); paint(H, T.red, { dir: 20 }); line(H, T.black, 3.4, { closed: 1 }); }, { jaw: 9, cheek: 6, fold: 2, c: '#2f6a93' }); }
  }); line(w, T.black, 5, { closed: 1, even: 1 }); }
  line(B, T.black, 5, { closed: 1, t0: .8, t1: .8 }); line([[34, -258], [30, -120], [-10, -92]], T.black, 3.4, { even: 1 }); line([[-226, -258], [-210, -140], [-196, -96]], T.black, 3.4, { even: 1 }); for (const x of [-60, 180]) line([[x, -222], [x + 44, -224]], T.black, 7, { even: 1 });
  dab(-478, -196, 17, 22, '#f0dca6'); line([[-506, -108], [-440, -104]], T.grey, 16, { even: 1 }); line([[430, -106], [508, -108]], T.grey, 16, { even: 1 }); dab(490, -206, 11, 24, T.red);
  for (const x of [-318, 306]) { paint(ring(x, -74, 78), T.black, { dir: 20 }); paint(ring(x, -74, 40), T.grey, { dir: 70 }); line(ring(x, -74, 40), dk(T.grey, .5), 4, { closed: 1, even: 1 }); dab(x, -74, 10, 10, T.black); }
}
ALL.full = () => car({ in: 'bags' }); ALL.away = () => car({ in: 'us', roof: 1 }); ROOM.full = [-530, 530, 460]; ROOM.away = [-530, 530, 670];

// ---- the people of the story, each in a good cloth over the shoulder. o: arm 'down', 'point' (far arm out in front), 'reach' (near arm on the other one's shoulder), 'open'; tilt: how far the head bows; face
const OLD = {
  her: { k: SK.warm, c: '#1d2f6b', p: 'adire', mul: '#8b86a0', head: () => tie34(T.yellow, { kr: -24, ky: -164 }), beads: T.red, face: { jaw: -2, cheek: 5, nose: 1, mouth: 3 } },
  him: { k: SK.deep, c: '#b4553a', p: null, stripe: '#e6d8a8', head: () => crop34({ h: 0 }), beads: null, face: { jaw: 8, cheek: 1, brow: 2, nose: 4, mouth: 3, browW: 8 } },
  ma: { k: SK.red, c: T.white, p: 'wheels', mul: '#a39c98', head: () => tie34(T.white, { kr: -20, ky: -160 }), beads: T.blue, face: { old: 1, jaw: 3, cheek: 5, nose: 4, browcol: T.grey, browW: 5 } },
  pa: { k: SK.dark, c: '#2f5d49', p: null, stripe: T.yellow, head: () => { crop34({ h: -2, col: T.grey }); beard34(T.grey, { tache: 1 }); }, beads: T.red, face: { old: 1, jaw: 6, brow: 2, nose: 4, browcol: T.grey } }
};
const HEAD = [-2, -574, .57]; // where the head sits, and its size
function teller(who, o = {}) {
  const w = OLD[who], { k, c } = w, a = o.arm ?? 'down';
  slipper(-40, 0, 0, k, T.earth); slipper(48, -2, 5, k, T.earth); limb('-52,-90! -52,-30 -34,-20! -18,-22! -18,-90!', k); limb('22,-90! 28,-26 46,-22! 60,-26! 60,-90!', k);
  if (a === 'point') { limb(along([[-60, -500], [-136, -512], [-222, -556]], [33, 28, 22]), k); hand(-218, -554, 116, .95, k, 'hang'); } else if (a === 'open') { limb(along([[-66, -480], [-124, -400], [-196, -428]], [33, 28, 22]), k); hand(-192, -426, 112, .95, k, 'hang'); } else if (a === 'reach') { limb(along([[-60, -490], [-130, -452], [-206, -480]], [33, 28, 22]), k); hand(-202, -478, 104, .9, k, 'fist'); }
  limb('-30,-552 -66,-540 -88,-490! -80,-400! 84,-400! 92,-490 70,-542 36,-554', k, '24,-560! 20,-470 40,-390! 130,-390! 130,-560!'); // the shoulders
  const stripes = w.stripe && ((b) => { for (let y = b[1] + 40; y < b[3]; y += 62) { line([[b[0], y], [0, y + 8], [b[2], y]], w.stripe, 11, { even: 1 }); line([[b[0], y + 17], [0, y + 25], [b[2], y + 17]], w.stripe, 4, { even: 1 }); } });
  wear('-24,-556! -66,-544 -92,-480 -96,-380 -104,-220 -98,-62! 0,-44 98,-64! 106,-220 100,-380 92,-446! 40,-476', c, { print: w.p ? print(w.p, 1.7, 4) : stripes, mul: w.mul ?? '#8d8389', sh: '34,-560! 26,-380 46,-240 30,-40! 160,-40! 160,-560!', folds: ['-70,-520 -30,-430 60,-390', '-84,-440 -20,-340 70,-300', '-30,-300 -40,-180 -34,-80', '40,-260 46,-160 40,-80'], fw: 3.6 });
  line([[-24, -556], [24, -492], [92, -446]], T.black, 4, { t0: .7, t1: .7 });
  neck(0, -562, k); if (w.beads) for (let i = 0; i < 9; i++) dab(-26 + i * 7, -556 + Math.sin(i / 8 * Math.PI) * 26, 5, 5, w.beads);
  at(HEAD[0], HEAD[1], HEAD[2], o.tilt ?? 0, () => { face34({ skin: k, lid: 2.6, look: -5, fold: 1.4, ...w.face, ...o.face }); w.head(); });
  if (a === 'reach') { limb(along([[74, -480], [30, -396], [-116, -440]], [35, 30, 23]), k); hand(-112, -438, 96, .95, k, 'fist'); } else if (a === 'open') { limb(along([[84, -476], [104, -392], [30, -348]], [34, 30, 23]), k); hand(34, -350, 84, .95, k, 'hang'); } else { limb(along([[84, -480], [108, -390], [98, -302]], [34, 30, 23]), k); hand(98, -308, 2, .95, k, 'hang'); }
}
for (const n in OLD) { ALL[n] = (o) => teller(n, o); ROOM[n] = [-260, 190, 780]; }

// ---- the picture at the top: a wedding to go to, a car full of bags, and four of them still outside
(() => {
  const cv = document.getElementById('c'), vw = () => document.documentElement.clientWidth; let L, SC, iw;
  const line1 = 'Let’s put our', line2 = 'heads together';
  function plan() { iw = vw(); const ih = innerHeight, wide = iw > ih * 1.15, W = wide ? Math.max(800, Math.min(1000, iw / ih * 400)) : 360; return { wide, W, H: wide ? 400 : 430, k: iw / W, z: .74 }; }
  function paintIt() {
    INK = () => T.black; L = plan(); SC = Math.min(2, devicePixelRatio || 1) * L.k; const { W, H, wide } = L, foot = H - 26, dado = H - (wide ? 84 : 118), k = wide ? .4 : .3; cv.width = Math.round(W * SC); cv.height = Math.round(H * SC); use(cv.getContext('2d', { willReadFrequently: true })); g.setTransform(SC, 0, 0, SC, 0, 0); reseed(12);
    const w = mix(lt(T.yellow, .3), T.earth, .05); paint(rect(0, 0, W, H, 0), w, { dir: 86, bw: 20, coat: 1.5 });
    for (let i = 0; i < 9; i++) { const x = rr(0, W), y = rr(110, dado - 40), a = rr(16, 50), b = rr(6, 20); paint([[x - a, y], [x - a * .3, y - b], [x + a * .7, y - b * .7], [x + a, y + b * .3], [x, y + b]], mix(w, i % 2 ? T.yellow : T.earth, .12), { coat: .6, dir: 84 }); }
    paint(rect(-4, dado, W + 8, foot - dado + 6, 0), dk(T.green, .28), { dir: 2, bw: 12, coat: 1.4 }); const road = foot - (wide ? 26 : 44); paint(rect(-4, road, W + 8, H - road + 12, 0), T.earth, { dir: 1, bw: 8, coat: 1.5 }); line([[0, road], [W / 2, road + 2], [W, road]], T.black, 1.8, { even: 1 }); for (let i = 0; i < W / 7; i++) dab(rr(0, W), rr(road + 6, H), rr(.8, 2.2), rr(.5, 1.2), i % 3 ? dk(T.earth, .4) : lt(T.earth, .4));
    const put = (n, x, y, s, f, o) => at(x, y, 1, 0, () => { g.scale(f ? -s : s, s); reseed(n.length * 7 + 5); if (n !== 'full') paint('-90,-6 -20,-12 70,-8 110,4 40,16 -70,12', dk(T.earth, .45), { dir: 2 }); ALL[n](o); });
    const sad = { teeth: 0, smile: -5, browA: 8, lid: 4 };
    if (wide) { put('full', W * .52, road + 14, k, 0); put('boy', W * .52 - 250, foot, .43, 1, { arm: 'down', face: { smile: -6, browA: 7 } }); put('girl', W * .52 - 176, foot, .43, 1); put('gran', W - 208, foot, .37, 0); put('uncle', W - 92, foot, .37, 0, { arm: 'open', face: sad }); }
    else { put('full', 164, road + 12, k, 0); put('boy', 32, foot, .3, 1, { arm: 'down', face: { smile: -6, browA: 7 } }); put('girl', 88, foot + 4, .3, 1); put('gran', 258, foot + 2, .265, 0); put('uncle', 316, foot, .265, 0, { arm: 'open', face: sad }); }
    const z = wide ? 2.3 : 2.35; handText(line1, wide ? 24 : 14, wide ? 48 : 46, z, T.black, 2.5); handText(line2, wide ? 24 : 14, (wide ? 48 : 46) + 43, z, T.black, 2.5);
    { const t = ['We don’t', 'all fit in.'], cz = wide ? 1.35 : 1.15, x = wide ? W - 122 : 286, y = wide ? 40 : 112, cw = 96 * cz, h = 50 * cz, tx = wide ? W - 96 : 312, ty = foot - 705 * (wide ? .37 : .265) - 6, X = x - cw / 2, C = [[X + 8, y], [x, y - 3], [X + cw - 8, y], [X + cw, y + h / 2], [X + cw - 8, y + h], [x, y + h + 2], [X + 8, y + h], [X, y + h / 2]], tail = [[tx - 14, y + h - 3, 1], [tx, ty, 1], [tx + 6, y + h - 3, 1]]; paint(tail, '#f3ead2', { coat: 0 }); line(tail, T.black, 2.2); paint(C, '#f3ead2', { coat: .3 }); line(C, T.black, 2.2, { closed: 1, t0: .8, t1: .8 }); paint([[tx - 11, y + h - 5, 1], [tx + 3, y + h - 5, 1], [tx - 1, y + h + 5, 1]], '#f3ead2', { coat: 0 }); t.forEach((s, i) => handText(s, x - handW(s, cz) / 2, y + (20 + i * 19) * cz, cz, T.black, 2)); }
    rough(cv, SC, 1); document.documentElement.classList.add('painted'); window.PAGE = { el: {}, L, st: { bx: 0, by: 0 } };
  }
  paintIt(); if (vw() !== iw) paintIt(); // the scroll bar can come while it is being painted
  let tm; addEventListener('resize', () => { if (vw() === iw) return; clearTimeout(tm); tm = setTimeout(paintIt, 150); });
})();
