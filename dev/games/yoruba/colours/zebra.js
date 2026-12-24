// The zebra, 280 by 212, feet on y = 206. Its body is painted once; its stripes once for each tin, so a new coat can be swept across.
'use strict';
HG.z = [9, '.8,-9.6! 7.6,-10! .8,-.4! 8.2,-.6!']; // the painter's alphabet next door has no z
const BODY = '18,84 36,62 84,55 136,60 172,54 196,30 214,6 230,4 246,24 262,48 268,62 258,72 242,66 226,54 218,60 214,86 204,116 178,128 130,132 84,128 52,128 26,116';
const NEAR = ['22,96! 64,112! 56,136 50,160 50,204! 34,204! 34,164 24,134', '172,104! 206,104! 204,136 199,164 199,204! 183,204! 183,164 174,134'];
const FAR = ['54,112! 84,112! 78,140 74,162 74,200! 60,200! 60,164', '146,112! 176,112! 172,140 170,162 170,200! 156,200! 156,164'];
const EAR = '216,10 210,-8 220,-14 228,4', EAR2 = '226,6 226,-10 236,-10 236,8';
const STRIPES = [ // path, width: body, rump, neck, face
  ['82,48 80,84 86,116', 9], ['102,48 99,86 104,122', 9], ['122,50 119,88 123,122', 9], ['142,52 139,88 142,120', 8], ['160,50 160,84 164,116', 8], ['178,44 182,80 184,110', 8],
  ['62,50 58,78 42,100 24,108', 9], ['44,54 40,72 26,88 12,92', 8], ['66,84 60,104 40,120 20,124', 8],
  ['184,38 200,58 214,74', 8], ['196,24 210,42 224,52', 8], ['207,10 218,26 232,34', 7], ['190,62 202,82 214,92', 7],
  ['240,16 236,32 226,42', 4.5], ['250,28 246,44 238,54', 4.5], ['259,42 254,54 249,62', 4]
];
const BANDS = [[NEAR[0], 24, 66], [NEAR[1], 172, 208], [FAR[0], 54, 86], [FAR[1], 146, 178]];
function zebraBody() {
  for (const d of FAR) { paint(d, dk(T.white, .16), { dir: 88 }); line(d, T.black, 2, { closed: 1 }); }
  line('20,82 6,98 4,128', T.black, 5); paint('4,122 12,138 6,158 -4,140', T.black, { coat: 0 });
  paint(EAR2, dk(T.white, .16)); line(EAR2, T.black, 1.8, { closed: 1 });
  for (const d of NEAR) { paint(d, T.white, { dir: 88 }); line(d, T.black, 2.2, { closed: 1 }); }
  paint(BODY, T.white, { dir: 4, bw: 9 }); line(BODY, T.black, 2.4, { closed: 1, t0: .8, t1: .8 });
  for (const d of NEAR) { const F = flat(d, true); g.save(); g.beginPath(); g.rect(0, 80, 280, 40); g.clip(); trace(F, true); g.fillStyle = T.white; g.fill(); g.restore(); } // the leg grows out of the body: no line across it
  paint(EAR, T.white); line(EAR, T.black, 1.8, { closed: 1 });
  for (const x of [34, 183]) paint([[x - 1, 196, 1], [x + 17, 196, 1], [x + 18, 206, 1], [x - 2, 206, 1]], T.black, { coat: 0 }); for (const x of [60, 156]) paint([[x - 1, 193, 1], [x + 15, 193, 1], [x + 16, 201, 1], [x - 2, 201, 1]], T.black, { coat: 0 });
  inside(BODY, () => dab(265, 64, 12, 13, dk(T.grey, .55), 20)); dab(262, 58, 1.8, 1.3, T.black); line('252,68 259,67 264,69', T.black, 1.6);
  dab(236, 25, 3.6, 3.2, T.black); dab(237.2, 24, 1, 1, T.white);
}
/** col: the paint, or null for the chalk marks the painter leaves to fill in */
function zebraStripes(col) {
  const chalk = !col, c = col || mix(T.blue, T.white, .25), one = (d, w) => (chalk ? line(d, c, 1.6, { even: 1 }) : stroke(d, c, w, { dry: .06 }));
  inside(BODY, () => { for (const [d, w] of STRIPES) if (d.startsWith('240') || d.startsWith('25')) (chalk ? one(d, w) : line(d, c, w, { t0: .6, t1: .4 })); else one(d, w); });
  for (const [d, a, b] of BANDS) inside(d, () => { for (const y of [136, 152, 168, 184]) one([[a, y - 3], [(a + b) / 2, y + 1], [b, y - 2]], 6); });
  const M = '176,50 190,30 204,10 212,-2'; if (chalk) line('170,44 184,22 200,0 210,-10', c, 1.6, { even: 1 }); else { stroke(M, c, 13, { dry: .05 }); line('172,46 186,24 201,2 210,-8', dk(c, .3), 1.8); }
  dab(236, 25, 3.6, 3.2, T.black); dab(237.2, 24, 1, 1, T.white);
}
function tin(col, on) { // 58 wide, standing on y = 0
  const W = '#8d9a98'; line('-25,-44 -20,-66 0,-73 20,-66 25,-44', T.black, 1.8, { even: 1 });
  paint('-25,-46! 25,-46! 24,0! 0,4 -24,0!', W, { dir: 88 }); paint('-25,-34! 25,-34! 24.5,-10! 0,-7 -24.5,-10!', col, { dir: 2 }); line('-25,-46! 25,-46! 24,0! 0,4 -24,0!', T.black, 2, { closed: 1 });
  dab(0, -46, 25, 7, T.black); dab(0, -46, 22.6, 5.2, col); if (col === T.white) line('-14,-46 0,-44 14,-47', dk(T.white, .25), 1.2); else line('-14,-47 0,-45 12,-48', lt(col, .3), 1.4);
  paint('8,-41 14,-41 13,-24 10,-20 8,-26', col, { coat: 0 });
  if (on) { stroke('2,-48 14,-82 21,-104', T.earth, 7, { dry: 0 }); line('-1,-49 12,-84 18,-105 25,-103 18,-80 6,-47', T.black, 1.6); stroke('0,-46 7,-64', '#b9b9ae', 9, { dry: 0 }); }
}
