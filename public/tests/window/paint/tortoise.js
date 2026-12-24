// The tortoise (kit id ijapa_tortoise). At full stretch, standing on something you cannot see. It does everything slowly except bite,
// and when offended it goes in. Units are the window's own (WIN).
'use strict';
const TC = { sh: mix(T.earth, T.black, .28), sc: mix(mix(T.green, T.yellow, .4), T.earth, .5), nail: mix(T.white, T.earth, .4) };
const TORT0 = { x: 0, y: 0, sq: 1, hx: 0, hy: 0, hr: -5, hs: 1, view: 'R', jaw: 0, eye: 'half', gx: .3, gy: 0, brow: 0, claw: 0, clawx: 0, clawF: 0, shut: 0, eyes: 'a', slide: 0, drop: 0 };
const TNECK = [126, 322], THEAD = [148, 186];
function dome(x, y, k) {
  const sh = TC.sh, D = '-96,64! -92,20 -70,-22 -34,-48 6,-54 46,-44 78,-14 94,28 98,64!';
  at(x, y, k, 0, () => part(D, sh, '30,-70! 48,-10 40,70! 120,70! 120,-70!', { bw: 12, in() { for (const P of ['-24,-34 10,-40 34,-18 26,10 -12,14 -34,-6', '-74,-4 -44,-22 -38,-4 -18,18 -30,44 -72,40', '44,-20 74,0 84,38 42,44 32,16', '-14,22 26,18 36,50 -22,54']) { paint(P, mix(sh, T.yellow, .34), { coat: .5 }); line(P, dk(sh, .55), 4, { closed: 1 }); const F = flat(P, true), b = box(F), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2; line(F.filter((_, i) => i % 5 === 0).map(([a, c]) => [cx + (a - cx) * .55, cy + (c - cy) * .55]), dk(sh, .2), 2.2, { closed: 1 }); } } }));
}
function tortoiseCels() {
  const { sc, sh, nail } = TC, scale = (p, r, w = 2) => p.forEach(([a, b]) => line(ell(r, .75, 7, a, b), dk(sc, .35), w, { closed: 1 }));
  cel('tdome', [-100, -58, 102, 40], () => dome(0, 0, .98));
  cel('tclaw', [-28, -40, 28, 22], () => { part('-20,-34! -24,-14 -20,4 0,10 20,4 23,-14 18,-34!', sc, '4,-40! 6,14! 30,14! 30,-40!', { line: 3.4, in: () => scale([[-12, -20], [2, -24], [-6, -8], [10, -10]], 5, 1.8) }); for (const q of [-13, 0, 13]) part([[q - 5, 2, 1], [q + 5, 2, 1], [q + 1, 17, 1]], nail, null, { line: 2.4, coat: 0 }); });
  cel('tneck', [-36, -122, 36, 16], () => { // from the shell's mouth up
    const D = '-31,10! -27,-30 -23,-74 -22,-116! 22,-116! 23,-74 27,-30 31,10!'; paint(D, sc, { dir: 84, bw: 9 }); inside(D, () => { paint('8,-122! 12,-60 6,16! 50,16! 50,-122!', dk(sc, .3), { coat: .5, dir: 82 }); for (let i = 0; i < 7; i++) line([[-32, 2 - i * 17], [0, 7 - i * 17], [32, 2 - i * 17]], dk(sc, .45), 2.8); });
    line('-31,8 -27,-30 -23,-74 -22,-114', INK2, 3.8, { t0: .2, t1: .3 }); line('31,8 27,-30 23,-74 22,-114', INK2, 3.8, { t0: .2, t1: .3 });
  });
  for (const m of [0, 1]) { const M = m ? mirror : d => d, X = m ? -1 : 1, n = m ? 'm' : '';
    cel('thead' + n, m ? [-60, -48, 48, 38] : [-48, -48, 60, 38], () => {
      const D = '-38,18 -42,-10 -28,-34 4,-42 34,-32 50,-8! 55,7! 36,14 14,12 -4,17! -8,28 -22,31'; paint(M(D), sc, { dir: 80, bw: 9 });
      inside(M(D), () => { paint(m ? '6,-50! -4,-10 6,40! 70,40! 70,-50!' : '14,-50! 22,-10 12,40! 70,40! 70,-50!', dk(sc, .3), { coat: .5, dir: 76 }); scale([[-26, -18], [-14, -30], [-28, 2], [0, -34], [-18, 16]].map(([a, b]) => [a * X, b]), 6); });
      line(M('-10,29 -24,31 -38,18 -42,-10 -28,-34 4,-42 34,-32 50,-8! 55,7! 36,14 14,12 -6,17'), INK2, 3.8, { t0: .3, t1: .8 }); line(M('-4,17 -12,20 -15,16'), INK2, 3); dab(44 * X, -6, 2, 1.8, INK2); line(M('-8,6 4,10 18,6'), dk(sc, .55), 2.4);
    });
    cel('tjaw' + n, m ? [-58, -10, 14, 26] : [-14, -10, 58, 26], () => { // hinge at the origin; the inside is on top, so opening just shows more of it
      const D = M('-8,-8 14,-10 42,-12! 46,-4 36,10 12,18 -6,12'); paint(D, mix(sc, T.white, .22), { coat: .5 }); paint(M('-2,-7 14,-10 41,-11! 40,-4 14,1'), mix(T.red, '#1a0d0c', .66), { coat: 0 }); paint(M('6,-6 20,-9 32,-7 20,-2'), mix(T.red, T.white, .35), { coat: 0 }); line(M('42,-12! 46,-4 36,10 12,18 -6,12'), INK2, 3.6, { t0: .6, t1: .4 });
    });
  }
  const o = { relief: 0, rough: .35 }, sk = dk(sc, .2), w = 13, h = 11, B = [-22, -20, 22, 18], E = [[-w, 0, 1], [-w * .4, -h], [w * .4, -h], [w, 0, 1], [w * .4, h * .85], [-w * .4, h * .85]], bag = () => line([[-w * .8, h * .8], [0, h * 1.25], [w * .8, h * .8]], dk(sc, .5), 2);
  cel('te_ball', B, () => { paint(E, lt(T.yellow, .4), { coat: 0 }); }, o); cel('te_iris', [-10, -10, 10, 10], () => { dab(0, 0, 7, 7.2, '#3a2414'); dab(0, 0, 3.8, 4, '#0e0807'); }, o);
  cel('te_open', B, () => { line([[-w - 2, 1], [-w * .4, -h], [w * .4, -h], [w + 2, 0]], INK2, 4.8); bag(); }, o); cel('te_wide', B, () => { line([[-w - 1, 0], [-w * .4, -h - 2], [w * .4, -h - 2], [w + 1, 0], [w * .4, h], [-w * .4, h]], INK2, 3.8, { closed: 1 }); }, o);
  cel('te_half', B, () => { paint([[-w - 4, 0, 1], [-w * .5, -h - 5], [w * .5, -h - 5], [w + 4, 0, 1], [0, -1]], sk, { coat: .2 }); line([[-w - 3, 0], [0, -2], [w + 3, 0]], INK2, 5); line([[-w * .7, -h * .8], [0, -h - 1], [w * .7, -h * .8]], dk(sc, .5), 1.8); bag(); }, o);
  const patch = () => paint(ell(15, .85, 12), sk, { coat: 0 }); cel('te_shut', B, () => { patch(); line('-14,-1 0,6 14,-1', INK2, 5); bag(); }, o); cel('te_happy', B, () => { patch(); line('-14,5 0,-6 14,5', INK2, 5.4); bag(); }, o);
  cel('tbrow', [-20, -8, 20, 8], () => line('-15,3 0,-3 15,2', INK2, 4.6), o);
  // gone in: the same shell from the front, and two eyes that stay to watch
  cel('tshut', [6, 214, 232, 350], () => { dome(118, 282, 1.12); const H = '80,344! 76,312 90,290 118,282 146,290 160,312 156,344!'; part(H, '#17100d', null, { coat: 0, line: 4.4 }); line('70,344 66,308 84,280 118,270 152,280 170,308 166,344', mix(sh, T.yellow, .3), 9, { even: 1 }); line('64,344 60,304 80,274 118,263 156,274 176,304 172,344', INK2, 3); line([[50, 345], [118, 347], [188, 345]], INK2, 3); });
  const eyes = (n, a, b, gx, gy) => cel('tin_' + n, [-32, -14, 32, 14], () => { for (const [x, lid] of [[-14, a], [14, b]]) at(x, 0, 1, 0, () => { const q = [[-10, 0, 1], [-4, -8], [4, -8], [10, 0, 1], [4, 6.8], [-4, 6.8]]; if (lid === 1) { line('-10,0 0,4 10,0', lt(T.yellow, .2), 3.4); return; } paint(q, lt(T.yellow, .45), { coat: 0 }); inside(q, () => { dab(gx, gy, 6, 6.3, '#3a2414'); dab(gx, gy, 3.3, 3.5, '#0e0807'); if (lid) paint([[-14, -14, 1], [14, -14, 1], [14, -8 + 16 * lid, 1], [-14, -8 + 16 * lid, 1]], dk(sc, .35), { coat: 0 }); }); }); }, o);
  eyes('a', .5, .34, 3, 2); eyes('b', 0, 0, 0, -1); eyes('s', 1, 1, 0, 0);
}
function tortHead(p) { return [THEAD[0] + p.x + p.hx, THEAD[1] + p.y + p.hy]; }
function tortBack(p) { if (p.shut) return on(118 + p.x, 345, 0, 2 - p.sq, p.sq, () => on(-118, -345, 0, 1, 1, () => { put('tshut'); on(118, 316, 0, 1, 1, () => put('tin_' + p.eyes)); })); on(92 + p.x, 302 + p.y * .4, 0, 2 - p.sq, p.sq, () => put('tdome')); }
function tortNeck(p) { if (p.shut) return; const [hx, hy] = tortHead(p), bx = TNECK[0] + p.x, by = TNECK[1], dx = hx - 6 * (p.view === 'L' ? -1 : 1) - bx, dy = hy + 14 * p.hs - by; on(bx, by, Math.atan2(dx, -dy) * 57.2958, 1, Math.max(.12, Math.hypot(dx, dy) / 108), () => put('tneck')); }
function tortClaws(p, F) { on(72 + p.x * .3, 338 - (p.shut ? -60 : p.clawF), -4, 1, 1, () => { if (!p.shut) put('tclaw'); }); if (!p.shut || F.claw > 1) on(158 + F.clawx + p.x * .3, 338 - F.claw, 5 - F.clawx * .5, 1, 1, () => put('tclaw')); }
function tortHeadDraw(p, L) {
  if (p.shut) return; const [hx, hy] = tortHead(p), f = p.view === 'L' ? -1 : 1, m = f < 0 ? 'm' : '';
  on(hx, hy, p.hr * f, p.hs, p.hs, () => {
    on(-6 * f, 18, p.jaw * 24 * f, 1, 1, () => put('tjaw' + m)); put('thead' + m);
    on(8 * f, -10, 0, 1, 1, () => { const st = L.blink && !/happy|shut/.test(p.eye) ? 'shut' : p.eye; if (!/happy|shut/.test(st)) { put('te_ball'); g.save(); g.beginPath(); g.ellipse(0, -.5, 12, 9.4, 0, 0, 7); g.clip(); on(p.gx * 5, 1 + p.gy * 2.5 + (st === 'half' ? 1.5 : 0), 0, 1, 1, () => put('te_iris')); g.restore(); } put('te_' + st); on(0, -19 - p.brow, 0, 1, 1, () => put('tbrow')); });
  });
}
