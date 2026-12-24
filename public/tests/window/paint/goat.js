// Copied from artlab/r3-animated/goat.js (its STYLE.md holds the rules) and changed here for the game.
// The goat: a West African dwarf goat, russet with a white blaze and black points, painted as cut parts.
// Head cels are in head units: origin between the ears, muzzle down. "m" cels are the same drawing painted for a
// flipped head, with the dark side moved over so the light still comes from the left.
'use strict';
const GC = { coat: mix(T.earth, T.red, .26), pale: mix(T.white, T.earth, .1), ink: '#1b1210', horn: mix(T.black, T.grey, .22), pink: mix(T.red, T.white, .42) };
GC.dark = mix(GC.coat, '#2a1512', .46); GC.paleD = mix(GC.pale, T.grey, .62); GC.sock = mix(T.black, T.earth, .12);
const tuftLine = (p, col, w = 3) => p.forEach(([x, y, a, l]) => { const r = a * Math.PI / 180; line([[x, y], [x + Math.cos(r) * l * .55, y + Math.sin(r) * l * .5], [x + Math.cos(r) * l, y + Math.sin(r) * l]], col, w, { t0: .9, t1: 0 }); });

function goatCels() {
  const { coat, dark, pale, paleD, ink, horn, pink, sock } = GC;
  // ---- skulls
  const skullR = lit => {
    const HN = '-14,-52! -22,-66 -34,-80 -50,-88! -56,-84! -44,-68 -36,-50 -30,-42!', HF = '14,-58! 12,-74 6,-90 -6,-102! -2,-106! 18,-94 30,-76 34,-52!';
    for (const [h, a] of [[HF, 0], [HN, 1]]) { paint(h, horn, { dir: 60 }); inside(h, () => { for (let i = 0; i < 5; i++) line(a ? [[-14 - i * 9, -56 - i * 7], [-34 - i * 5, -50 - i * 8]] : [[10 - i * 3, -62 - i * 9], [36 - i * 6, -62 - i * 8]], mix(horn, T.grey, .45), 2); }); line(h, ink, 2.6, { closed: 1, t0: .6, t1: .6 }); }
    const K = '-20,-58 6,-66 32,-57 48,-36 52,-12 52,14 60,40 64,56 50,76 22,80 0,72 -10,52 -20,30 -38,14 -51,-8 -53,-30 -42,-48';
    paint(K, coat, { dir: 72, bw: 9 });
    inside(K, () => {
      paint(lit > 0 ? '30,-80! 26,-50 36,-30 28,-6 38,16 34,40 46,90! 90,90! 90,-80!' : '-70,-80! -36,-52 -42,-28 -30,-4 -36,16 -14,34 -4,60 -14,90! -80,90!', dark, { dir: 70, bw: 8 });
      paint('-2,-50! 8,-52 18,-44 24,-14 30,14 40,42! 0,46! 4,20 2,-10 -6,-34', pale, { dir: 80, bw: 6 }); // blaze
      if (lit > 0) paint('16,-54! 18,-30 24,-6 26,20 40,46! 44,40! 34,10 28,-18 22,-46', paleD, { coat: 0 });
      // black face stripes: the real marking runs from the eye to the muzzle, and does the work of a cheekbone
      paint('-30,4 -18,8 -8,26 4,48 -4,54 -18,34 -32,14', sock, { coat: .4 }); paint('40,-2 48,4 52,24 58,40 50,38 42,20', sock, { coat: .4 });
      tuftLine([[-10, -58, 70, 15], [2, -62, 82, 18], [14, -60, 100, 15], [22, -56, 112, 12]], coat, 6); tuftLine([[-4, -60, 76, 14], [9, -61, 92, 15]], dark, 3);
      stroke(lit > 0 ? '-46,-34 -46,-16 -38,2' : '36,-40 44,-20 46,2', lt(coat, .34), 7, { dry: .6 });
    });
    line('-42,-48 -53,-30 -51,-8 -38,14 -20,30 -10,52 -2,68', ink, 3.8, { t0: .4, t1: .2 }); line('4,-66 32,-57 48,-36 52,-12 52,14 58,34', ink, lit > 0 ? 4.2 : 3, { t0: .2, t1: .3 }); line('-42,-48 -20,-60 0,-66', ink, 3);
  };
  cel('R_skull', [-64, -112, 72, 84], () => skullR(1)); cel('Rm_skull', [-64, -112, 72, 84], () => skullR(-1));
  cel('F_skull', [-66, -114, 66, 82], () => {
    for (const s of [-1, 1]) { const h = [[s * 8, -56, 1], [s * 12, -78], [s * 24, -96], [s * 40, -108, 1], [s * 45, -102, 1], [s * 34, -84], [s * 30, -62], [s * 28, -50, 1]]; paint(h, horn, { dir: 60 }); inside(h, () => { for (let i = 0; i < 5; i++) line([[s * (6 + i * 5), -62 - i * 9], [s * (32 + i * 4), -58 - i * 10]], mix(horn, T.grey, .4), 2); }); line(h, ink, 2.6, { closed: 1, t0: .6, t1: .6 }); }
    const K = '-14,-66 16,-67 40,-52 51,-28 49,-2 38,18 32,42 34,62 0,80 -34,62 -32,42 -39,18 -50,-2 -52,-28 -41,-51';
    paint(K, coat, { dir: 80, bw: 9 });
    inside(K, () => {
      paint('22,-80! 28,-46 20,-20 30,4 22,30 30,56 24,90! 80,90! 80,-80!', dark, { dir: 78, bw: 8 });
      paint('-14,-48 0,-54 13,-48 12,-18 18,16 26,44! -26,44! -17,16 -13,-18', pale, { dir: 86, bw: 6 }); paint('8,-50! 7,-20 10,14 16,46! 30,46! 18,14 13,-20 14,-46', paleD, { coat: 0 });
      paint('-36,6 -26,8 -20,28 -22,50 -30,48 -32,26', sock, { coat: .4 }); paint('36,6 26,8 21,28 23,50 31,48 33,26', sock, { coat: .4 });
      tuftLine([[-14, -62, 72, 17], [-3, -66, 84, 20], [9, -64, 98, 17], [18, -60, 112, 12]], coat, 6); tuftLine([[-8, -64, 80, 14], [5, -64, 92, 16]], dark, 3); stroke('-46,-38 -46,-18 -40,0', lt(coat, .34), 7, { dry: .6 });
    });
    line('-14,-66 -41,-51 -52,-28 -50,-2 -39,18 -32,42 -33,56', ink, 3.8, { t0: .4, t1: .2 }); line('-8,-67 16,-67 40,-52 51,-28 49,-2 38,18 32,42 33,56', ink, 4.2, { t0: .3, t1: .2 });
  });
  // ---- muzzles: whole replacement drawings, one per mouth shape
  const nose = (D, a, b, hi) => { paint(D, ink, { coat: 0 }); for (const n of [a, b]) line(n, mix(T.black, T.red, .62), 3.4, { t0: .8, t1: .3 }); stroke(hi, mix(ink, T.grey, .55), 4, { dry: .5 }); };
  const whisk = p => p.forEach(([x, y]) => dab(x, y, 1.3, 1.1, mix(pale, T.black, .55)));
  const muzR = (kind, lit) => {
    const M = { neutral: '-14,42 2,32 28,28 54,34 67,50 72,68 66,86 50,95 26,95 4,89 -9,76 -15,58', smile: '-18,38 0,31 28,28 54,34 67,50 71,66 64,83 48,91 26,92 2,83 -12,68 -20,52', press: '-12,42 2,32 28,28 54,34 68,50 75,70 71,88 58,99 36,99 14,91 -2,78 -13,60', curl: '-14,40 2,30 28,22 54,20 74,28 86,42 84,54 70,60 48,68 24,78 2,80 -12,66 -16,52' }[kind];
    if (kind === 'curl') { const G = '14,72 40,64 66,54 84,48 86,58 72,70 48,80 24,86'; paint(G, pink, { coat: .4 }); line(G, ink, 2.6, { closed: 1 }); line('30,76 52,68 72,60', mix(T.white, pink, .3), 5, { t0: .7, t1: .7 }); }
    paint(M, pale, { dir: 78, bw: 7 });
    inside(M, () => paint(lit > 0 ? '30,20! 34,50 26,66 34,82 28,110! 100,110! 100,20!' : '-30,20! 0,40 -6,60 10,74 4,90 14,110! -40,110!', paleD, { coat: .6, dir: 76 }));
    if (kind === 'curl') { nose('40,28 56,22 74,28 82,42 74,50 60,50 46,42', '50,34 56,33 57,40', '76,40 72,34 68,37', '46,30 56,26 66,27'); line('2,44 14,38 26,40', ink, 2.4); line('4,54 18,47 32,50', ink, 2.4); line('12,34 24,28 36,30', ink, 2.2); line('-10,68 4,79 24,78 48,68 70,60 85,53', ink, 4.2, { t0: .6, t1: .5 }); }
    else {
      nose('22,54 38,48 56,51 66,62 60,72 46,77 32,72 24,64', '31,60 38,58 40,65', '61,65 56,59 51,62', '30,55 40,52 52,54'); line('46,77 47,86', ink, 3);
      if (kind === 'neutral') line('69,78 60,92 47,87 34,95 12,90 -6,76 -11,70', ink, 4, { t0: .5, t1: .7 });
      if (kind === 'smile') { line('68,72 60,87 47,85 32,92 8,84 -10,66 -18,48', ink, 4.6, { t0: .5, t1: .9 }); line('-25,53 -18,45 -9,46', ink, 3.2); }
      if (kind === 'press') { line('73,78 62,97 48,90 34,98 16,92 4,82', ink, 4, { t0: .5, t1: .6 }); line('2,70 10,64 18,66', ink, 2.4); }
    }
    whisk([[10, 66], [18, 74], [8, 76], [22, 82]]); line('-15,46 -14,60 -8,76', ink, 2.6);
  };
  for (const k of ['neutral', 'smile', 'press', 'curl']) { cel('R_mz_' + k, [-28, 14, 92, 104], () => muzR(k, 1)); cel('Rm_mz_' + k, [-28, 14, 92, 104], () => muzR(k, -1)); }
  const muzF = kind => {
    const M = { neutral: '-28,40 0,31 28,40 39,58 37,78 20,91 0,93 -20,91 -37,78 -39,58', smile: '-30,38 0,31 30,38 41,54 39,72 20,88 0,91 -20,88 -39,72 -41,54', press: '-26,40 0,31 28,40 37,56 34,78 18,95 2,97 -14,94 -32,80 -37,58', curl: '-30,36 0,24 30,36 42,52 40,64 22,72 0,70 -22,72 -40,64 -42,52' }[kind];
    if (kind === 'curl') { const G = '-34,60 0,66 34,60 26,78 0,82 -26,78'; paint(G, pink, { coat: .4 }); line(G, ink, 2.6, { closed: 1 }); line('-22,74 0,77 20,74', mix(T.white, pink, .3), 5, { t0: .7, t1: .7 }); }
    paint(M, pale, { dir: 88, bw: 7 }); inside(M, () => paint('10,20! 14,50 8,70 14,110! 70,110! 70,20!', paleD, { coat: .6 }));
    const y = kind === 'curl' ? -12 : 0;
    nose([[-19, 52 + y], [0, 46 + y], [19, 52 + y], [21, 63 + y], [8, 74 + y], [0, 76 + y], [-9, 74 + y], [-21, 63 + y]], [[-14, 62 + y], [-10, 57 + y], [-5, 63 + y]], [[15, 62 + y], [11, 57 + y], [6, 63 + y]], [[-12, 53 + y], [-3, 50 + y], [8, 51 + y]]);
    if (kind === 'curl') { line('-38,64 -20,72 0,69 20,72 39,64', ink, 4.2, { t0: .5, t1: .5 }); line('-26,42 -14,37 -6,40', ink, 2.2); line('26,42 14,37 6,40', ink, 2.2); line('-30,50 -22,46', ink, 2.2); }
    else line([[0, 76], [1, 84]], ink, 3);
    if (kind === 'neutral') line('-36,74 -18,89 0,84 18,90 36,76', ink, 4, { t0: .5, t1: .5 }); // straight and unimpressed
    if (kind === 'smile') { line('-41,54 -34,74 -16,87 0,83 17,87 34,75 42,56', ink, 4.6, { t0: .8, t1: .8 }); line('-47,56 -41,51 -34,54', ink, 3); line('48,57 42,52 35,55', ink, 3); }
    if (kind === 'press') line('-28,84 -12,93 4,88 18,95 30,86', ink, 4, { t0: .5, t1: .5 });
    whisk([[-26, 66], [-30, 74], [-22, 78], [28, 67], [24, 77]]); line('-29,40 -39,58 -36,74', ink, 2.8); line('29,40 39,58 36,74', ink, 3);
  };
  for (const k of ['neutral', 'smile', 'press', 'curl']) cel('F_mz_' + k, [-52, 18, 52, 102], () => muzF(k));
  // ---- lower jaws, with the inside of the mouth painted on top so any opening just shows more of it
  const jawR = lit => {
    const J = '-28,24 -20,48 -8,78 6,98 22,112 42,112 58,102 66,86 50,66 20,44'; paint(J, lit > 0 ? paleD : pale, { dir: 70, bw: 6 }); if (lit < 0) inside(J, () => paint('-40,20! -10,60 4,90 20,120! -40,120!', paleD, { coat: .4 }));
    const I = '-14,42! 20,50 52,64 63,82 56,94 38,102 20,99 4,84 -6,66'; paint(I, mix(T.red, '#1a0d0c', .72), { coat: 0 }); paint('0,62 24,62 46,74 54,88 42,97 24,94 8,82', pink, { coat: .5 }); line('8,68 26,76 44,90', mix(pink, T.red, .5), 2.6);
    for (const [x, y, r] of [[38, 100, -10], [46, 97, -22], [54, 92, -40], [30, 101, 4]]) at(x, y, 1, r, () => { paint('-4,-8! 4,-8! 4,4! -4,4!', T.white, { coat: 0 }); }); // goats have front teeth only below
    line('4,86 20,101 38,103 57,95 65,82', ink, 3); line('-28,26 -20,48 -8,78 6,98 22,112 42,112 58,102 67,86', ink, 3.8, { t0: .3, t1: .5 });
  };
  cel('R_jaw', [-36, 18, 74, 120], () => jawR(1)); cel('Rm_jaw', [-36, 18, 74, 120], () => jawR(-1));
  cel('F_jaw', [-38, 38, 38, 112], () => { const J = '-30,44 -30,72 -20,96 0,105 20,96 30,72 30,44'; paint(J, paleD, { dir: 88 }); paint('-27,44 -26,70 -17,90 0,96 17,90 26,70 27,44', mix(T.red, '#1a0d0c', .72), { coat: 0 }); paint('-16,56 0,52 16,56 17,78 0,90 -17,78', pink, { coat: .5 }); line('0,58 1,80', mix(pink, T.red, .5), 2.6); for (const [x, r] of [[-11, 14], [-4, 4], [4, -4], [11, -14]]) at(x, 92 - Math.abs(x) * .25, 1, r, () => paint('-3.6,-8! 3.6,-8! 3.6,4! -3.6,4!', T.white, { coat: 0 })); line('-20,88 0,98 20,88', ink, 3); line(J, ink, 3.8, { closed: 1, t0: .5, t1: .5 }); });
  cel('beard', [-20, -10, 18, 56], () => { const B = '-14,-6 12,-6 15,10 10,20! 11,34 3,30! 1,50 -5,34! -11,40 -10,22! -17,14'; paint(B, sock, { dir: 88, bw: 4 }); tuftLine([[-8, 2, 95, 26], [0, 0, 90, 38], [7, 2, 86, 24]], mix(sock, T.grey, .4), 2.4); line('-14,-2 -17,14 -10,22 -11,40', ink, 2); });
  cel('tongue', [-14, -8, 18, 44], () => { const D = '-11,-4! 12,-4! 15,16 11,32 2,39 -7,32 -11,16'; paint(D, mix(pink, T.red, .22), { dir: 88 }); inside(D, () => paint('6,-8! 5,16 8,46! 30,40! 30,-8!', mix(pink, T.red, .6), { coat: 0 })); line('0,2 1,18 2,28', mix(T.red, T.black, .4), 2.4); line(D, ink, 3, { closed: 1, t0: .7, t1: .7 }); });
  // ---- ears: base at 0,0, lying along +x
  const ear = (lit, L) => { const E = [[-4, -8], [L * .25, -15], [L * .6, -15], [L, -2, 1], [L * .7, 11], [L * .3, 13], [-4, 9]]; paint(E, lit ? coat : dark, { dir: 4, bw: 5 }); inside(E, () => paint([[2, 1], [L * .35, -5], [L * .8, -2], [L * .55, 7], [L * .2, 8]], mix(lit ? pink : mix(pink, T.black, .35), T.earth, .35), { coat: .6, dir: 6 })); line([[-4, -8], [L * .25, -15], [L * .6, -15], [L, -2, 1], [L * .7, 11], [L * .3, 13], [-4, 9]], ink, 3.4, { t0: .5, t1: .4 }); tuftLine([[3, -2, 18, 14], [2, 3, 4, 16]], pale, 2.6); };
  cel('ear_l', [-8, -20, 66, 18], () => ear(1, 62)); cel('ear_d', [-8, -20, 66, 18], () => ear(0, 62)); cel('ear_ls', [-8, -20, 54, 18], () => ear(1, 48)); cel('ear_ds', [-8, -20, 54, 18], () => ear(0, 48));
  // ---- eyes: iris with the goat's own bar pupil; lids are swapped drawings
  const eyeC = (n, w, h, sk, sock2) => {
    const E = [[-w, 1, 1], [-w * .45, -h], [w * .4, -h], [w, 0, 1], [w * .4, h * .85], [-w * .45, h * .85]], B = [-w - 9, -h - 11, w + 9, h + 10], patch = () => paint([[-w - 4, 0], [-w * .5, -h - 5], [w * .5, -h - 5], [w + 4, -1], [w * .5, h + 4], [-w * .5, h + 4]], sk, { coat: .4 });
    cel(n + '_ball', B, () => { line(E, sock2, 6, { closed: 1, even: 1 }); paint(E, lt(T.yellow, .3), { coat: 0 }); inside(E, () => paint([[-w, -h - 2, 1], [w, -h - 2, 1], [w, -h * .3, 1], [-w, -h * .2, 1]], dk(T.yellow, .22), { coat: 0 })); }, { relief: 0, rough: .4 });
    cel(n + '_open', B, () => { line([[-w - 2, 2], [-w * .45, -h], [w * .4, -h], [w + 3, 1]], ink, 5, { t0: .6, t1: .4 }); line([[-w * .6, h * .9], [w * .1, h], [w * .7, h * .7]], ink, 2); }, { relief: 0, rough: .4 });
    cel(n + '_wide', [B[0], B[1] - 4, B[2], B[3]], () => { line([[-w - 2, 1], [-w * .5, -h - 2], [w * .4, -h - 2], [w + 3, 0]], ink, 4, { t0: .6, t1: .4 }); line([[-w * .8, -h - 8], [0, -h - 11], [w * .8, -h - 8]], ink, 2.6); line([[-w * .7, h * .8], [0, h + 1], [w * .8, h * .6]], ink, 2.6); }, { relief: 0, rough: .4 });
    cel(n + '_half', B, () => { paint([[-w - 3, 0, 1], [-w * .5, -h - 5], [w * .5, -h - 5], [w + 4, -1, 1], [w * .4, 0], [-w * .4, 0]], sk, { coat: .4 }); line([[-w - 3, 1], [-w * .3, -1], [w * .4, -1], [w + 4, 1]], ink, 5.4, { t0: .7, t1: .5 }); line([[-w * .6, h * .9], [w * .1, h], [w * .7, h * .7]], ink, 2); line([[-w * .7, -h * .8], [0, -h - 1], [w * .7, -h * .8]], ink, 1.8); }, { relief: 0, rough: .4 });
    cel(n + '_happy', B, () => { patch(); line([[-w - 1, 4], [-w * .4, -h * .7], [w * .4, -h * .7], [w + 2, 4]], ink, 6, { t0: .5, t1: .4 }); line([[-w * .6, h], [0, h * .7], [w * .6, h]], ink, 1.8); }, { relief: 0, rough: .4 });
    cel(n + '_shut', B, () => { patch(); line([[-w - 1, -1], [-w * .3, h * .6], [w * .4, h * .6], [w + 2, -1]], ink, 5.4, { t0: .5, t1: .4 }); }, { relief: 0, rough: .4 });
    cel(n + '_squeeze', B, () => { patch(); line([[-w, -h * .8], [w * .5, 0, 1], [-w, h * .8]], ink, 4.8, { t0: .6, t1: .5 }); line([[w * .75, -h * .5], [w + 3, 0], [w * .7, h * .7]], ink, 2.4); }, { relief: 0, rough: .4 });
    cel(n + '_squeeze2', B, () => { patch(); line([[w, -h * .8], [-w * .5, 0, 1], [w, h * .8]], ink, 4.8, { t0: .6, t1: .5 }); line([[-w * .75, -h * .5], [-w - 3, 0], [-w * .7, h * .7]], ink, 2.4); }, { relief: 0, rough: .4 });
  };
  eyeC('eA', 14, 9.5, coat, sock); eyeC('eB', 11, 9, dark, sock); eyeC('eAd', 14, 9.5, dark, sock); eyeC('eBl', 11, 9, coat, sock);
  cel('pupil', [-8, -5, 8, 5], () => paint('-6.4,-2.8 0,-3.2 6.4,-2.8 6.6,2.6 0,3 -6.6,2.6', '#120b0a', { coat: 0 }), { relief: 0, rough: .3 });
  cel('brow', [-18, -8, 18, 8], () => stroke('-15,3 -4,-3 14,1', ink, 7, { dry: .35, hair: 1.6 }), { relief: 0 });
  // ---- body
  cel('gbody', [-122, -60, 62, 100], () => {
    const D = '-6,-40 26,-26 46,8 50,52 40,96! -84,96! -104,60 -112,16 -100,-22 -70,-42 -36,-38';
    paint(D, coat, { dir: 20, bw: 13 });
    inside(D, () => { paint('10,-50! 16,-10 4,30 14,60 4,110! 80,110! 80,-50!', dark, { dir: 60, bw: 10 }); paint('-120,50! -84,40 -60,60 -30,56 -10,80 -14,110! -120,110!', dark, { dir: 10, bw: 9 }); paint('-94,-30 -60,-42 -24,-36 -30,-28 -64,-32 -92,-18', sock, { dir: 8 }); /* dorsal stripe */ paint('-112,24! -98,6 -82,12 -66,-6 -52,2 -44,22 -56,34 -50,48 -70,58 -90,48 -112,56!', pale, { dir: 30 }); paint('-112,44! -88,40 -70,50 -50,46 -70,60 -112,60!', paleD, { coat: 0 }); tuftLine([[-66, -2, 80, 14], [-56, 4, 96, 13], [-46, 20, 120, 12], [-54, 34, 100, 13]], pale, 5); stroke('-98,-8 -84,-22 -60,-26', lt(coat, .3), 9, { dry: .8 }); tuftLine([[-30, 40, 110, 14], [-14, 30, 105, 14], [-52, 44, 112, 12], [-90, 24, 100, 12], [22, 20, 95, 16], [28, 44, 95, 14]], ink, 2.2); });
    line('-6,-40 -36,-38 -70,-42 -100,-22 -112,16 -104,60 -86,96', ink, 4, { t0: .2, t1: .4 }); line('20,-28 46,8 50,52 40,96', ink, 4.4, { t0: .3, t1: .5 });
  });
  cel('gneck', [-46, -122, 50, 40], () => {
    const D = '-40,20 -36,-20 -30,-62 -28,-100 0,-114 28,-100 30,-62 38,-22 46,16 4,34';
    paint(D, coat, { dir: 80, bw: 10 });
    inside(D, () => { paint('6,-120! 12,-80 4,-50 14,-20 6,10 14,50! 60,50! 60,-120!', dark, { dir: 80, bw: 9 }); tuftLine([[-22, -30, 100, 16], [-10, -14, 96, 18], [2, -34, 92, 18], [14, -10, 90, 18], [-28, -4, 104, 14], [20, -40, 86, 16]], ink, 2.2); stroke('-28,-60 -32,-30 -34,0', lt(coat, .3), 7, { dry: .7 }); });
    line('-28,-96 -30,-62 -36,-20 -40,16', ink, 4, { t0: .3, t1: .1 }); line('28,-96 30,-62 38,-22 46,14', ink, 4.4, { t0: .3, t1: .1 });
    // a turn of blue nylon rope, knotted, fraying
    const rp = lt(T.blue, .12); stroke('-37,-24 -16,-12 10,-11 38,-22', rp, 9, { dry: 0 }); for (let i = 0; i < 9; i++) { const x = -32 + i * 8, y = -21 + Math.sin(i / 8 * 3.1) * 11; line([[x - 2, y - 4], [x + 3, y + 4]], dk(T.blue, .5), 1.8); } line('-38,-28 -16,-17 10,-16 38,-27', ink, 2); line('-38,-20 -16,-7 10,-6 38,-17', ink, 2); dab(-17, -10, 8, 7, rp); line('-24,-12 -17,-17 -10,-11 -16,-4', ink, 2); tuftLine([[-20, -5, 100, 13], [-15, -4, 82, 12]], rp, 3);
  });
  cel('bell', [-10, -4, 10, 22], () => { const D = '-4,0 4,0 6,8 9,17! -9,17! -6,8'; paint(D, mix(T.yellow, T.grey, .25), { dir: 86, bw: 3 }); paint('2,-2! 2,18! 14,18! 10,-2!', dk(T.yellow, .4), { coat: 0 }); line(D, ink, 2.2, { closed: 1, even: 1 }); dab(0, 18, 2.6, 2.4, ink); });
  cel('gtail', [-26, -52, 14, 10], () => { const D = '-10,4 -14,-14 -24,-34! -12,-32 -10,-48! 0,-36 6,-44! 8,-22 10,4'; paint(D, sock, { dir: 80, bw: 4 }); tuftLine([[-4, -4, -100, 26], [2, -6, -92, 26]], mix(sock, T.grey, .4), 2.4); line(D, ink, 2.2, { closed: 1, t0: .5, t1: .5 }); });
  cel('gleg', [-32, -98, 26, 8], () => {
    const D = '-30,-96! -18,-70 -13,-56 -15,-46 -11,-24 -14,-4! 15,-4! 12,-24 15,-46 14,-58 8,-78 -4,-96!'; paint(D, dark, { dir: 86 }); inside(D, () => { paint('-30,-70! -8,-78 -4,-50 -8,0! -30,0!', coat, { coat: .6 }); paint('-30,-44! -4,-50 24,-42! 24,4! -30,4!', sock, { dir: 86 }); });
    line('-16,-66 -13,-56 -15,-46 -11,-24 -14,-4', ink, 3.4, { t0: .1 }); line('9,-78 14,-58 15,-46 12,-24 15,-4', ink, 3.8, { t0: .1 }); const H = '-15,-8! 16,-8! 20,4! 2,5! 1,-2! 0,5! -19,5!'; paint(H, horn, { coat: .4 }); line(H, ink, 2.4, { closed: 1, even: 1 }); stroke('-8,-40 -8,-22', mix(sock, T.grey, .4), 4, { dry: .5 });
  });
}

// ---- the same goat come in at a window: only these three parts are new. The rest of it hangs outside.
function goatWindowCels() {
  const { coat, dark, pale, paleD, ink, sock } = GC;
  cel('wback', [-116, -46, 40, 90], () => { const D = '10,-34 -24,-38 -54,-30 -80,-8 -96,26 -106,84! 30,84! 30,-20!'; paint(D, coat, { dir: 40, bw: 12 }); inside(D, () => { paint('-10,-44 -50,-40 -90,-10 -110,40 -100,44 -78,2 -48,-22 -12,-28', sock, { dir: 30, coat: .5 }); paint('-96,40! -74,20 -56,28 -50,46 -62,60 -60,90! -110,90!', pale, { dir: 50 }); paint('-50,90! -40,40 -20,20 30,10! 30,90!', dark, { dir: 60, coat: .5 }); tuftLine([[-60, 6, 120, 14], [-44, -4, 118, 14], [-36, 22, 112, 14]], ink, 2.2); }); line('10,-34 -24,-38 -54,-30 -80,-8 -96,26 -106,84', ink, 4, { t0: .3, t1: .6 }); });
  cel('wchest', [-70, -46, 70, 84], () => { // chest and shoulders, resting their weight over the sill
    const D = '-34,-26 0,-40 32,-26 50,0 58,32 54,58 40,69 14,73 -20,73 -46,70 -60,58 -62,30 -52,0'; paint(D, coat, { dir: 78, bw: 12 });
    inside(D, () => { paint('12,-50! 20,-14 10,24 22,52 14,90! 90,90! 90,-50!', dark, { dir: 72, bw: 10 }); paint('-20,30 -8,16 8,22 14,44 8,80! -22,80! -26,52', pale, { dir: 84 }); paint('2,24 10,34 8,56 12,84! 0,84! -2,50', paleD, { coat: 0 }); tuftLine([[-40, 10, 96, 18], [-30, 34, 92, 16], [-46, 38, 98, 14], [-14, 26, 92, 20], [-6, 40, 88, 22], [4, 30, 90, 18], [30, 14, 84, 18], [38, 38, 86, 16]], ink, 2.2); stroke('-50,10 -56,30 -54,50', lt(coat, .32), 8, { dry: .7 }); });
    line('-34,-26 -52,0 -62,30 -60,58 -46,70 -20,73 14,73 40,69 54,58 58,32 50,0 32,-26', ink, 4.2, { t0: .3, t1: .3 });
  });
  cel('wleg', [-26, -76, 26, 14], () => { // foreleg folded over the sill, hoof hanging into the room
    const D = '-17,-72! -19,-50 -14,-34 -14,-16 -12,-4! 13,-4! 14,-18 13,-34 17,-52 14,-72!'; paint(D, dark, { dir: 86 }); inside(D, () => { paint('-22,-76! 4,-76! 2,-46 -2,-30 -4,0! -24,0!', coat, { coat: .5 }); paint('-24,-34! 0,-39 24,-33! 24,4! -24,4!', sock, { dir: 86 }); }); line('-18,-60 -14,-34 -14,-16 -12,-4', ink, 3.6, { t0: .1 }); line('16,-60 13,-34 14,-18 13,-4', ink, 3.8, { t0: .1 });
    const H = '-13,-7! 14,-7! 17,9! 3,11! 1,1! -1,11! -16,9!'; paint(H, GC.horn, { coat: .4 }); line(H, ink, 2.6, { closed: 1, even: 1 }); stroke('-7,-28 -7,-12', mix(sock, T.grey, .4), 4, { dry: .5 });
  });
}
function drawGoatWindowBody(p, L, by) { const X = NECK[0] + p.x, Y = NECK[1] + p.y + by; on(X - 78, Y - 14, p.tail + L.tail.a - 24, .9, .9, () => put('gtail')); on(X, Y + 4, p.lean, 1, 1, () => put('wback')); }
function drawGoatChest(p, by) { on(NECK[0] + p.x * .8, NECK[1] + p.y * .6 + by, p.lean * .5, 2 - p.sq, p.sq, () => put('wchest')); }
function drawGoatWindowLeg(p, near) { near ? on(150 + p.hoofx + p.x * .35, 346 - p.hoof, p.hoof * -.5 + p.hoofx * .5 - 3, 1, 1, () => put('wleg')) : on(74 + p.x * .35, 347, 5, -1, 1, () => put('wleg')); }

// ---- assembling a frame ---------------------------------------------------------
const VIEW = {
  R: { pre: 'R_', earN: [-43, -34, 180], earF: [44, -40, 0], eN: [-24, -9, 'eA'], eF: [39, -12, 'eB'], hinge: [-26, 24], beard: [32, 108], sp: 1, longN: 'ear_l', longF: 'ear_ds', tongue: [34, 88] },
  F: { pre: 'F_', earN: [-45, -36, 180], earF: [45, -37, 0], eN: [-32, -9, 'eA'], eF: [32, -9, 'eAd'], beard: [0, 102], sp: 1, longN: 'ear_l', longF: 'ear_d', tongue: [2, 82] }
};
VIEW.L = { ...VIEW.R, pre: 'Rm_', flip: 1, longN: 'ear_d', longF: 'ear_ls', eN: [-24, -9, 'eAd'], eF: [39, -12, 'eBl'] };
const GOAT0 = { x: 0, y: 0, lean: 0, sq: 1, nk: 12, nl: 1, hx: 0, hy: 0, hr: 0, hs: 1, view: 'R', earN: 6, earF: 8, jaw: 0, jx: 0, mouth: 'neutral', eN: 'open', eF: 'open', bN: 0, bF: 0, brN: 0, brF: 0, tongue: 0, gx: 0, gy: 0, tail: 0, hoof: 0, hoofx: 0 };
const NECK = [114, 276];
function goatHeadPos(p) { const r = p.nk * .0174533, L = 94 * p.nl; return [NECK[0] + p.x + Math.sin(r) * L + p.hx, NECK[1] + p.y - Math.cos(r) * L + p.hy]; }
function goatMouth(p) { const h = goatHeadPos(p), r = p.hr * .0174533, f = p.view === 'L' ? -1 : 1, x = (p.view === 'F' ? 0 : 40) * f, y = 88; return [h[0] + x * Math.cos(r) - y * Math.sin(r), h[1] + x * Math.sin(r) + y * Math.cos(r)]; }
function drawGoatBody(p, L, by) {
  const [nx, ny] = NECK, X = nx + p.x, Y = ny + p.y + by;
  on(X - 92, Y - 4, p.tail + L.tail.a - 12, 1, 1, () => put('gtail'));
  on(X, Y + 20, p.lean, 2 - p.sq, p.sq, () => put('gbody'));
}
function drawGoatNeck(p, L, by) { const X = NECK[0] + p.x, Y = NECK[1] + p.y + by; on(X, Y, p.nk, 1, p.nl, () => { put('gneck'); }); const r = p.nk * .0174533; on(X + Math.sin(r) * 6 + 6 * Math.cos(r), Y - 6 * p.nl + 2, L.bell.a, 1, 1, () => put('bell')); }
function drawGoatLeg(p, by) { on(154 + p.hoofx + p.x * .3, 404 - p.hoof, p.hoof * -.5 + p.hoofx * .5, 1, 1, () => put('gleg')); }
function drawEye(e, st, gx, gy, b, br, near) {
  on(e[0], e[1], 0, 1, 1, () => {
    if (st === 'squeeze' && !near) st = 'squeeze2';
    const shut = st === 'happy' || st === 'shut' || st[0] === 's';
    if (!shut) { const w = st === 'wide' ? 1.18 : 1; on(0, 0, 0, w, w, () => put(e[2] + '_ball')); on(gx * 5, gy * 3.6 + (st === 'half' ? 2.5 : 0), 0, w * (e[2] === 'eB' ? .85 : 1), w, () => put('pupil')); }
    put(e[2] + '_' + st);
    on(0, -18 - b, br, near ? 1 : .85, 1, () => put('brow'));
  });
}
function drawGoatHead(p, L, by) {
  const [hx, hy0] = goatHeadPos(p), hy = hy0 + by, V = VIEW[p.view], f = V.flip ? -1 : 1, bl = L.blink ? 'shut' : null, pre = V.pre;
  on(hx, hy, p.hr + p.nk * .25, f * (2 - p.hs), p.hs, () => {
    const eN = p.earN + L.ear.a * f, eF = p.earF - L.ear.a * f;
    on(V.earF[0], V.earF[1], -eF, 1, 1, () => put(V.longF));
    on(V.earN[0], V.earN[1], eN, -1, 1, () => put(V.longN));
    // jaw: swings on its hinge in three-quarter, drops straight in front view; slides sideways to chew
    const j = p.jaw, jaw = () => { put(pre + 'jaw'); };
    const beard = () => on(V.beard[0], V.beard[1] - 4, L.beard.a * f - p.hr * .6 * f, 1, 1, () => put('beard'));
    if (p.view === 'F') on(p.jx, j * 34 - 8, p.jx * .5, 1, 1, () => { beard(); jaw(); });
    else on(p.jx - 3, -5 * (1 - Math.min(1, j * 4)), 0, 1, 1, () => on(V.hinge[0], V.hinge[1], j * 24 - 4, 1, 1, () => on(-V.hinge[0], -V.hinge[1], 0, 1, 1, () => { beard(); jaw(); })));
    if (p.tongue > 0) on(V.tongue[0] + p.jx, V.tongue[1] + j * 16, 4, 1, Math.min(1.2, p.tongue), () => put('tongue'));
    put(pre + 'skull'); on(p.jx * .3, 0, 0, 1, 1, () => put(pre + 'mz_' + p.mouth));
    drawEye(V.eF, bl && !/happy|squeeze/.test(p.eF) ? bl : p.eF, p.gx * f, p.gy, p.bF, p.brF, false);
    drawEye(V.eN, bl && !/happy|squeeze/.test(p.eN) ? bl : p.eN, p.gx * f, p.gy, p.bN, p.brN, true);
    if (p.tongue < 0) on(V.tongue[0] + 14, V.tongue[1] - 4, 196, 1, Math.min(1.15, -p.tongue), () => put('tongue')); // licking the nose
  });
}
