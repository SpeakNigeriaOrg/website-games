// For the film "Smile, Please!": the front of a house with its garden, a phone, a printed photograph.
'use strict';
globalThis.moreCels = () => {
  for (const who of ['kid', 'dad']) as(who + ':', () => cel('m_ha', [-30, -20, 36, 24], () => { // a laugh: the mouth open, teeth showing
    const w = CAST[who].face.m.w * 1.35, E = [[-w * .9, -5, 1], [0, -2.4], [w, -6, 1], [w * .62, 5.4], [0, 8.6], [-w * .58, 5]]; paint(E, '#33130f', { coat: 0 }); inside(E, () => { paint([[-w, -8, 1], [w, -9, 1], [w * .9, -1.6, 1], [0, .8], [-w * .86, -1.4, 1]], T.white, { coat: 0 }); dab(0, 8, w * .5, 3.4, mix(T.red, T.white, .25)); }); line(E, mix(CAST[who].k[1], T.red, .2), 2.8, { closed: 1, even: 1 });
  }, { relief: 0, rough: .3 }));
  cel('phone', [-14, -24, 14, 24], () => { R(-10, -20, 20, 40, dk(T.blue, .3), { coat: .2 }); line(rect(-10, -20, 20, 40), INKP, 2.8, { closed: 1, even: 1 }); dab(-4, -13, 4, 4, INKP); dab(-4, -13, 1.8, 1.8, T.grey); dab(4, -14, 2, 2, T.yellow); });
  cel('print', [-84, -92, 88, 112], () => { paint('-73,-81! 82,-82! 84,108! -74,108!', INKP, { coat: 0 }); const D = '-79,-87! 78,-88! 79,102! -78,103!'; paint(D, lt(T.white, .35), { coat: .2 }); line(D, INKP, 3, { closed: 1, t0: .8, t1: .8 }); });
  cel('ha', [-20, -18, 20, 18], () => { for (const d of ['-14,8 -10,-8', '0,6 1,-14', '14,9 11,-7']) line(d, INKP, 4.4, { t0: .7, t1: .4 }); }, { relief: 0 });
};
/** A bed of leaves with flowers in it. */
function flowers(x, y, w, h, cols, n) { bush(x, y, w, h, LEAF, { hi: lt(LEAF, .3), s: 1.1 }); for (let i = 0; i < n; i++) { const a = rr(0, 6.283), q = Math.sqrt(rnd()) * .86, X = x + Math.cos(a) * w * q, Y = y + Math.sin(a) * h * q, c = cols[i % cols.length]; for (let k = 0; k < 5; k++) dab(X + Math.cos(k * 1.257) * 4, Y + Math.sin(k * 1.257) * 4, 3.4, 3.4, c); dab(X, Y, 2.2, 2.2, lt(T.yellow, .2)); } }
PLACE.garden = { paint() {
  bandR(Y0 - 10, 300, mix(T.blue, T.white, .58), { dir: 86, bw: 16, coat: .6 }); if (Y0 < -16) { const y = Math.max(-20, Y0 + 14); bandR(Y0 - 10, y, mix(T.red, T.earth, .4), { dir: 88, coat: .5 }); rule(y, INKC, 3); bandR(y, y + 9, T.white, { dir: 1, coat: .3 }); rule(y + 9, INKC, 1.8); }
  bandR(262, 306, T.white, { dir: 2, coat: .4 }); rule(262, INKC, 2);
  { const G = T.yellow; R(312, 70, 84, 236, T.white, { coat: .3 }); R(320, 78, 68, 228, G, { dir: 88 }); for (const [x, y, w, h] of [[328, 88, 22, 90], [358, 88, 22, 90], [328, 192, 22, 100], [358, 192, 22, 100]]) line(rect(x, y, w, h), dk(G, .4), 2.4, { closed: 1, even: 1 }); dab(327, 184, 4, 4, INKC); line(rect(320, 78, 68, 228), INKC, 2.4, { closed: 1, even: 1 }); line(rect(312, 70, 84, 236), INKC, 2.8, { closed: 1, even: 1 }); } // the front door
  pane(222, 92, 60, 74, T.white, lt(T.red, .25)); if (X1 > 420) { pane(440, 92, 70, 74, T.white, lt(T.red, .25)); flatLeafPot(424, 322, 1.2, 'palm'); flatLeafPot(556, 324, 1.2, 'croton'); } if (X0 < -40) { pane(-150, 92, 70, 74, T.white, lt(T.red, .25)); flatLeafPot(-176, 322, 1.2, 'palm'); }
  bandR(304, 430, mix(T.earth, T.red, .2), { dir: 1, coat: .5 }); { const x0 = X0; floorTiles(306, 430, 180, mix(T.white, T.yellow, .2), mix(T.earth, T.white, .3), 4); X0 = x0; } rule(305, INKC, 2.4);
  flowers(24, 262, 62, 40, [T.red, PINK, lt(T.red, .2)], 26); flowers(206, 276, 46, 28, [T.yellow, T.white, lt(T.yellow, .4)], 18); if (X0 < -40) flowers(-90, 268, 60, 34, [T.yellow, PINK], 20);
} };
