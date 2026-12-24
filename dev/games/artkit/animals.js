// The animals. Goat, hen, tortoise and dog at a window, with every act they know: window/paint/ (the later, working copies of artlab/r3-animated).
// The dog out in the lane: story/paint/dog.js. The cow: the still in artlab/r3-animated/animals.js, cut in three.
import { T, mix, dk, lt, g, flat, box, paint, inside, at, line, stroke, dab, own, R, INK2, closed, part, mirror, ell, leaf, on, Track, as, cel, has, put, frame, svg } from './core.js';
const WIN = { x0: 6, x1: 226, y0: 26, y1: 336 }; // the window the animals were painted at; its sill is at y1
const eyeball = (x, y, w, h, iris, gx, gy, lid, o = {}) => at(x, y, 1, o.r || 0, () => { const E = [[-w, 0, 1], [-w * .4, -h], [w * .4, -h], [w, 0, 1], [w * .4, h * .85], [-w * .4, h * .85]]; if (lid === 'shut') { line([[-w - 2, -2], [0, h * .6], [w + 2, -2]], INK2, 5); return; } paint(E, o.white || T.white, { coat: 0 }); inside(E, () => { dab(gx, gy, o.i || h * .9, o.i || h * .95, iris); dab(gx, gy, (o.i || h) * .5, (o.i || h) * .55, '#0e0807'); if (lid) paint([[-w - 4, -h - 4, 1], [w + 4, -h - 4, 1], [w + 4, -h + 2 * h * lid, 1], [-w - 4, -h + 2 * h * lid, 1]], o.skin, { coat: 0 }); }); if (lid) line([[-w - 1, -h + 2 * h * lid], [w + 2, -h + 2 * h * lid]], INK2, 4.4); else line([[-w - 2, 1], [-w * .4, -h], [w * .4, -h], [w + 2, 0]], INK2, 4.6); line([[-w * .7, h * .7], [0, h], [w * .7, h * .7]], INK2, 1.8); });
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
const HC = { coat: mix(T.red, T.earth, .45), horn: mix(T.yellow, T.earth, .2), iris: mix(T.yellow, T.red, .35) };
const HEN0 = { x: 0, y: 0, lean: 0, sq: 1, flip: 0, hx: 0, hy: 0, hr: 0, view: 'R', jaw: 0, eye: 'open', gx: 0, gy: 0, brow: 0, wing: 0, tail: 0, kick: 0, kickx: 0, slide: 0, drop: 0 };
const HIP = [118, 290], HNECK = [170, 216], HHEAD = [176, 142];
function henCels() {
  const c = HC.coat, y = HC.horn, lozenge = (p, col, l) => p.forEach(([a, b, r]) => leaf(a, b, l, l * .22, r, col));
  for (const m of [0, 1]) { const M = m ? mirror : d => d, X = m ? -1 : 1, n = m ? 'm' : '';
    cel('hbody' + n, m ? [-86, -112, 62, 14] : [-62, -112, 86, 14], () => { // hip at the origin
      const D = '-54,-46 -34,-68 -4,-68 18,-86 36,-104 60,-106 74,-92 77,-58 60,-16 22,8 -20,4 -48,-14'; paint(M(D), c, { dir: 80, bw: 10 });
      inside(M(D), () => { paint(m ? '-10,-120! 2,-60 -22,-30 0,20! 100,20! 100,-120!' : '34,10! 56,-46 54,-96 66,-120! 120,-120! 120,20!', dk(c, .3), { coat: .5, dir: 76 }); lozenge([[34, -30, 120], [42, -48, 110], [40, -72, 96], [46, -60, 100], [30, -88, 96], [4, 0, 165], [-18, -4, 170], [-34, -18, 160]].map(([a, b, r]) => [a * X, b, m ? 180 - r : r]), dk(c, .34), 15); stroke(M('-42,-42 -30,-58 -8,-60'), lt(c, .3), 8, { dry: .6 }); });
      line(M('18,-86 -4,-68 -34,-68 -54,-46 -48,-14 -20,4 22,8 60,-16 77,-58 78,-84'), INK2, 3.8, { t0: .2, t1: .3 });
    });
    cel('hneck' + n, [-36, -92, 36, 26], () => { // from the shoulder up; the joints are left open
      const D = '-32,18! -27,-10 -19,-44 -17,-86! 17,-86! 20,-44 28,-12 32,18!'; paint(D, c, { dir: 84, bw: 8 });
      inside(D, () => { paint('8,-92! 12,-40 10,24! 44,24! 44,-92!', dk(c, .3), { coat: .5, dir: 84 }); lozenge([[-14, -34, 92], [1, -38, 90], [15, -34, 88], [-20, -14, 98], [-4, -18, 92], [12, -15, 86], [-10, 2, 94], [8, 4, 88]], lt(T.yellow, .15), 17); });
      line('-32,16 -27,-10 -19,-44 -17,-84', INK2, 3.8, { t0: .1, t1: .4 }); line('32,16 28,-12 20,-44 17,-84', INK2, 3.8, { t0: .1, t1: .4 });
    });
    cel('hhead' + n, m ? [-54, -36, 34, 32] : [-34, -36, 54, 32], () => {
      const F = M('-24,10 -26,-12 -14,-28 6,-30 22,-18 25,0 18,20 -4,26'); part(F, c, m ? '4,-34! -4,-8 6,30! 40,30! 40,-34!' : '6,-34! 14,-8 6,30! 40,30! 40,-34!', { line: 3.6 });
      part(M('21,-11! 48,2! 38,5 22,3!'), y, null, { line: 3 }); dab(31 * X, -4, 1.6, 1.3, INK2);
    });
    cel('hwing' + n, m ? [-20, -26, 80, 40] : [-80, -26, 20, 40], () => part(M('-62,4 -44,-14 -14,-15 12,0 6,22 -20,32 -50,24'), dk(c, .16), m ? '-4,-30! 6,10 -6,50! 90,50! 90,-30!' : null, { in() { for (let i = 0; i < 3; i++) line(M(`${-50 + i * 6},${10 + i * 7} -26,${16 + i * 6} ${4 - i * 8},${10 + i * 5}`), dk(c, .55), 2.6); } }));
  }
  cel('hbeak', [-6, -6, 28, 16], () => part('-3,-2! 19,1! 12,8 -1,9!', dk(y, .16), null, { line: 2.8 }), { relief: 0 });
  cel('hcomb', [-30, -36, 34, 12], () => part('-20,6! -24,-16 -13,-9 -9,-26 2,-12 10,-26 14,-9 24,-14 19,8! 0,2', T.red, '6,-40! 10,20! 40,20! 40,-40!', { line: 3 }));
  cel('hwattle', [-12, -8, 14, 36], () => part('-5,-3 5,-2 9,12 6,26 -2,29 -8,14', T.red, '3,-8! 4,34! 20,34! 20,-8!', { line: 2.8 }));
  cel('hthroat', [-12, -8, 18, 14], () => paint('-8,-3! 10,-3! 14,3 2,9 -8,6', mix(T.red, '#1a0d0c', .72), { coat: 0 }), { relief: 0 });
  for (const [n, d, col] of [['1', '14,-6! -34,-30 -54,-78! -26,-60 -8,-38', T.black], ['2', '8,-12! -26,-54 -30,-108! -8,-82 8,-44', dk(T.green, .55)], ['3', '20,-16! -4,-66 4,-120! 20,-86 28,-42', T.black]]) cel('htail' + n, [-60, -126, 34, 2], () => part(d, col, null, { line: 3, in: () => stroke(n === '1' ? '-6,-18 -30,-40' : n === '2' ? '-2,-36 -18,-76' : '10,-44 8,-92', mix(col, T.grey, .35), 5, { dry: .6 }) }));
  cel('hleg', [-28, -6, 34, 60], () => { const F = [[-17, 52], [4, 55], [23, 51]]; for (const [w, k] of [[9.5, INK2], [5.4, y]]) { line([[0, -4], [1, 22], [2, 43]], k, w, { even: 1 }); for (const q of F) line([[2, 42], [q[0] * .8, 48], q], k, w * .8, { even: 1 }); } });
  const o = { relief: 0, rough: .35 }, B = [-20, -20, 20, 18];
  cel('he_ball', B, () => { dab(0, 0, 11.4, 11.4, INK2); dab(0, 0, 9.2, 9.2, HC.iris); }, o); cel('he_big', B, () => { dab(0, 0, 13.4, 13.4, INK2); dab(0, 0, 11, 11, lt(HC.iris, .25)); }, o);
  cel('he_pupil', [-8, -8, 8, 8], () => { dab(0, 0, 4.8, 5, '#0e0807'); }, o);
  cel('he_half', B, () => { paint('-13,-1! -9,-12 0,-15 9,-12 13,-1! 0,-.5', dk(c, .18), { coat: 0 }); line('-13,0 0,-1 13,0', INK2, 4.4, { even: 1 }); }, o);
  const patch = () => paint(ell(12.5, 1, 12), dk(c, .06), { coat: 0 }); cel('he_shut', B, () => { patch(); line('-11,-1 0,6 11,-1', INK2, 4.6, { t0: .6, t1: .6 }); }, o); cel('he_happy', B, () => { patch(); line('-11,5 0,-6 11,5', INK2, 5, { t0: .6, t1: .6 }); }, o);
  cel('hbrow', [-16, -8, 16, 8], () => line('-12,2 0,-3 12,2', INK2, 3.8), o);
}
function henNeckBase(p) { const f = p.flip ? -1 : 1, r = p.lean * f * .0174533, x = (HNECK[0] - HIP[0]) * f, y = (HNECK[1] - HIP[1]) * p.sq; return [HIP[0] + p.x + x * Math.cos(r) - y * Math.sin(r), HIP[1] + p.y + x * Math.sin(r) + y * Math.cos(r)]; }
function henHead(p) { return [(p.flip ? 2 * HIP[0] - HHEAD[0] : HHEAD[0]) + p.x + p.hx, HHEAD[1] + p.y + p.hy]; }
function henTail(p, L) { const f = p.flip ? -1 : 1; on(HIP[0] + p.x, HIP[1] + p.y, p.lean * f, f, p.sq, () => { for (const [n, x, y, k] of [['1', -44, -46, 1.25], ['2', -38, -52, 1], ['3', -34, -56, .8]]) on(x, y, (p.tail + L.tail.a) * k, 1, 1, () => put('htail' + n)); }); }
function henLegs(p, F) { const f = p.flip ? -1 : 1; for (const [x, near] of [[-5, 0], [24, 1]]) { const k = near ? F.kick : 0; on(HIP[0] + x * f, HIP[1] - 2 - k * .35 + Math.min(0, p.y), near ? -k * f - F.kickx * f : 0, f, 1, () => put('hleg')); } }
function henBody(p, L) {
  const f = p.flip ? -1 : 1, m = p.flip ? 'm' : '', [bx, by] = henNeckBase(p), [hx, hy] = henHead(p);
  on(HIP[0] + p.x, HIP[1] + p.y, p.lean * f, 2 - p.sq, p.sq, () => { put('hbody' + m); });
  const dx = hx - bx, dy = hy + 8 - by; on(bx, by, Math.atan2(dx, -dy) * 57.2958, 1, Math.max(.35, Math.hypot(dx, dy) / 76), () => put('hneck'));
  on(HIP[0] + p.x, HIP[1] + p.y, p.lean * f, 1, p.sq, () => on(30 * f, -46, p.wing * f, 1, 1, () => put('hwing' + m)));
}
function henHeadDraw(p, L) {
  const [hx, hy] = henHead(p), f = p.view === 'L' ? -1 : 1, m = f < 0 ? 'm' : '';
  on(hx, hy, p.hr, 1, 1, () => {
    on(0, -20, L.comb.a * .6, f, 1, () => put('hcomb'));
    if (p.jaw > .05) on(22 * f, 3, 0, f, 1, () => put('hthroat')); on(22 * f, 3, p.jaw * 30 * f, f, 1, () => put('hbeak'));
    put('hhead' + m); on(17 * f, 13, L.wattle.a, f, 1, () => put('hwattle'));
    on(3 * f, -8, 0, 1, 1, () => { const st = L.blink && !/happy|shut/.test(p.eye) ? 'shut' : p.eye; if (!/happy|shut/.test(st)) { put(st === 'wide' ? 'he_big' : 'he_ball'); on(p.gx * 4, p.gy * 3 + (st === 'half' ? 2 : 0), 0, 1, 1, () => put('he_pupil')); } if (!/wide|open/.test(st)) put('he_' + st); on(0, -16 - p.brow, 0, 1, 1, () => put('hbrow')); });
  });
}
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
const DC = { coat: mix(T.earth, T.yellow, .4), bib: lt(T.white, .2), iris: '#5a3416', tongue: mix(T.red, T.white, .32) }; DC.dark = dk(DC.coat, .28);
const DOG0 = { x: 0, y: 0, sq: 1, hx: 0, hy: 0, hr: 5, jaw: 0, mouth: 'smile', eye: 'open', gx: .15, gy: .1, brow: 0, up: 1, eL: 0, eR: 0, tail: 0, slide: 0, drop: 0 };
const DHEAD = [122, 206], DNECK = [120, 270];
function dogCels() {
  const c = DC.coat, d = DC.dark, w = DC.bib, flat0 = { relief: 0, rough: .35 };
  cel('dbody', [18, 214, 190, 344], () => part('26,344! 30,266 56,232 100,224 150,240 176,280 182,344!', c, '130,214! 146,280 140,350! 200,350! 200,214!', { bw: 13 }));
  cel('dtail', [-36, -84, 16, 12], () => part('-7,4! -12,-24 -28,-50 -20,-74 -2,-78 6,-66 -6,-56 4,-30 9,4!', c, null, { line: 3.4 }));
  cel('dneck', [-38, -72, 38, 14], () => { const D = '-34,12! -30,-20 -26,-68! 26,-68! 30,-20 34,12!'; paint(D, c, { dir: 84, bw: 9 }); inside(D, () => paint('10,-72! 14,-20 12,16! 50,16! 50,-72!', d, { coat: .5, dir: 82 })); line('-34,10 -30,-20 -26,-66', INK2, 3.8, { t0: .2, t1: .3 }); line('34,10 30,-20 26,-66', INK2, 3.8, { t0: .2, t1: .3 }); });
  cel('dbib', [76, 242, 160, 354], () => part('84,250! 78,290 84,330 104,346 134,346 150,328 152,288 146,250!', w, '124,244! 130,300 122,354! 170,354! 170,244!', { dark: mix(w, T.grey, .7) }));
  cel('dpaw', [-26, -82, 26, 18], () => {
    part('-13,-66! -4,-76 8,-74 14,-62! 15,-32 20,-10 20,6 4,12 -14,8 -20,-8 -18,-30!', c, '4,-80! 6,-20 10,14! 30,14! 30,-80!', { line: 0 });
    line('-17,-58 -18,-30 -20,-8 -14,8', INK2, 3.8, { t0: .1 }); line('15,-58 15,-32 20,-10 20,6', INK2, 3.8, { t0: .1 }); part('-20,-8 -14,8 4,12 20,6 20,-12 0,-16', w, null, { line: 3 }); for (const q of [-6, 6]) line([[q, -1], [q + 1, 9]], INK2, 2.4);
  });
  // ears hang from their own roots
  cel('dearU', [-26, -70, 24, 20], () => part('18,2! 6,-50 -6,-64! -20,-32 -16,16!', c, null, { in: () => paint('8,-2 -4,-48 -12,-16 -8,6', mix(T.red, T.white, .4), { coat: 0 }) }));
  cel('dearR', [-24, -24, 46, 32], () => part('-18,-4! 4,-18 34,0 40,26! 18,22 10,20!', d, null)); cel('dearL', [-46, -24, 24, 32], () => part('18,-4! -4,-18 -34,0 -40,26! -18,22 -10,20!', dk(c, .16), null));
  cel('dhead', [-60, -68, 60, 72], () => {
    part('-34,-54 0,-62 34,-54 54,-26 52,2 36,24 32,52 14,66 -14,66 -32,52 -36,24 -52,2 -54,-26', c, '16,-70! 28,-30 24,0 30,30 14,70! 80,70! 80,-70!', { bw: 9, dark: d, in() { paint('-10,-64! -7,-20 -20,14 -30,40 -20,70! 24,70! 32,40 20,14 8,-20 9,-64!', w, { coat: .4 }); paint('9,-64! 8,-20 20,14 32,40 22,70! 8,70! 12,30 2,-10!', mix(w, T.grey, .6), { coat: 0 }); } });
    part('-17,22 -10,15 10,15 18,22 11,34 0,38 -10,34', T.black, null, { coat: 0, line: 2 }); stroke('-8,20 0,19 7,20', mix(T.black, T.grey, .5), 3.4, { dry: .4 });
  });
  const M = [-38, 32, 38, 92];
  cel('dmsmile', M, () => { part('-8,48! 10,48! 13,72 4,86 -6,78', DC.tongue, null, { line: 3 }); line('2,54 3,74', mix(T.red, T.black, .3), 2.4); line('0,38 0,47 -16,54 -31,44', INK2, 4.4); line('0,47 16,54 31,44', INK2, 4.4); }, flat0);
  cel('dmshut', M, () => { line('0,38 0,47 -14,52 -27,46', INK2, 4.4); line('0,47 14,52 27,46', INK2, 4.4); }, flat0);
  cel('dmsmirk', M, () => { line('0,38 -2,46 -18,50 -30,44', INK2, 4); line('-2,46 12,52 24,45', INK2, 4); for (const q of [6, 0]) line([[-13, 8 - q], [0, 5 - q], [13, 8 - q]], dk(w, .45), 2.4); }, flat0);
  // open: the dark of the mouth and a tongue, hung from the lip and stretched by jaw. No teeth
  cel('dmopen', [-30, -6, 30, 34], () => { const D = '-25,-1! -12,5 0,2 12,5 25,-1! 19,18 0,28 -19,18'; paint(D, mix(T.red, '#1a0d0c', .72), { coat: 0 }); inside(D, () => paint('-13,30! -11,14 0,11 11,14 13,30!', DC.tongue, { coat: 0 })); line(D, INK2, 4, { closed: 1, t0: .8, t1: .8 }); }, flat0); cel('dmlip', [-6, 32, 6, 48], () => line('0,36 0,45', INK2, 4.4), flat0);
  const W = 13, H = 11, B = [-20, -18, 20, 18], E = [[-W, 0, 1], [-W * .4, -H], [W * .4, -H], [W, 0, 1], [W * .4, H * .85], [-W * .4, H * .85]], bag = () => line([[-W * .7, H * .7], [0, H], [W * .7, H * .7]], INK2, 1.8);
  cel('de_ball', B, () => paint(E, T.white, { coat: 0 }), flat0); cel('de_iris', [-11, -11, 11, 11], () => { dab(0, 0, 9, 9.4, DC.iris); dab(0, 0, 4.8, 5.2, '#0e0807'); }, flat0);
  cel('de_open', B, () => { line([[-W - 2, 1], [-W * .4, -H], [W * .4, -H], [W + 2, 0]], INK2, 4.6); bag(); }, flat0); cel('de_wide', B, () => { line([[-W - 1, 0], [-W * .4, -H - 2], [W * .4, -H - 2], [W + 1, 0], [W * .4, H], [-W * .4, H]], INK2, 3.6, { closed: 1 }); }, flat0);
  cel('de_half', B, () => { paint([[-W - 3, -1, 1], [-W * .5, -H - 3], [W * .5, -H - 3], [W + 3, -1, 1], [0, -2]], c, { coat: .2 }); line([[-W - 2, -1], [0, -3], [W + 2, -1]], INK2, 4.6); bag(); }, flat0);
  cel('de_shut', B, () => line('-14,-2 0,5 14,-2', INK2, 5), flat0); cel('de_happy', B, () => line('-14,4 0,-7 14,4', INK2, 5.2), flat0);
  cel('dbrow', [-18, -9, 18, 9], () => line('-14,-4 1,-5 14,4', INK2, 5), flat0);
}
function dogHead(p) { return [DHEAD[0] + p.x + p.hx, DHEAD[1] + p.y + p.hy]; }
function dogBack(p, L) {
  on(40 + p.x, 262 + p.y, -14 + p.tail + L.tail.a, 1, 1, () => put('dtail')); on(p.x, 344 + p.y * .6, 0, 1, p.sq, () => on(0, -344, 0, 1, 1, () => put('dbody')));
  const [hx, hy] = dogHead(p), bx = DNECK[0] + p.x, by = DNECK[1] + p.y * .6, dx = hx - bx, dy = Math.min(-8, hy + 10 - by); on(bx, by, Math.max(-50, Math.min(50, Math.atan2(dx, -dy) * 57.2958)), 1, Math.max(.2, Math.hypot(dx, dy) / 62), () => put('dneck'));
}
function dogBib(p) { on(p.x * .6, 346 + Math.min(0, p.y * .3), 0, 1, p.sq, () => on(0, -346, 0, 1, 1, () => put('dbib'))); }
function dogPaws(p, F) { on(70 + p.x * .3, 340, 5, 1, 1, () => put('dpaw')); on(172 + p.x * .3 + F.pawx, 341 - F.paw, -5 - F.pawx * .5, 1, 1, () => put('dpaw')); }
function dogHeadDraw(p, L) {
  const [hx, hy] = dogHead(p);
  on(hx, hy, p.hr, 1, 1, () => {
    on(-40, -44, p.eL + L.ear.a * (p.up ? .5 : 1), 1, 1, () => put(p.up ? 'dearU' : 'dearL')); on(40, -44, p.eR + L.ear.a, 1, 1, () => put('dearR')); put('dhead');
    if (p.jaw > .06) { put('dmlip'); on(0, 44, 0, 1, Math.min(1.15, .3 + p.jaw * .8), () => put('dmopen')); } else put('dm' + p.mouth);
    const st = L.blink && !/happy|shut/.test(p.eye) ? 'shut' : p.eye;
    for (const s of [-1, 1]) on(s * 25, -14, 0, 1, 1, () => { if (!/happy|shut/.test(st)) { put('de_ball'); g.save(); g.beginPath(); g.ellipse(0, -.5, 12, 9.6, 0, 0, 7); g.clip(); on(p.gx * 6, 1 + p.gy * 3 + (st === 'half' ? 1.5 : 0), 0, 1, 1, () => put('de_iris')); g.restore(); } put('de_' + st); on(0, -24 - p.brow, 0, s, 1, () => put('dbrow')); });
  });
}
const TAN = mix(T.earth, T.yellow, .4), TAND = dk(TAN, .28), PAW = lt(T.white, .2);
function laneDogCels() {
  as('dog:', () => {
    cel('body', [-96, -140, 90, -28], () => part('-84,-112 -60,-130 -10,-124 40,-124 74,-112 82,-88 72,-62 44,-54 6,-48 -34,-42 -70,-46 -88,-74', TAN, '-90,-70! -40,-62 20,-70 60,-90 84,-120! 110,-120! 100,-20! -90,-20!', { bw: 12, in() { paint('-96,-90! -72,-92 -62,-66 -50,-40! -96,-36!', PAW, { coat: .4 }); } }));
    for (const f of ['', 'd']) cel('leg' + f, [-20, -12, 18, 72], () => { const c = f ? TAND : TAN; part('-12,-6! 0,-10 12,-6! 10,22 7,42 9,54 6,62 -8,64 -16,60 -12,50 -8,34', c, f ? null : '4,-12! 5,30 2,66! 30,66! 30,-12!', { line: 3.2, dark: TAND }); part('-10,46! 8,44! 9,54 6,62 -8,64 -16,60 -13,52', PAW, null, { line: 2.8 }); line('-9,57 -8,63', INK2, 1.8); line('-3,57 -2,63', INK2, 1.8); });
    cel('tail', [-26, -80, 20, 10], () => part('-7,4! -12,-24 -20,-46 -14,-68 2,-74 8,-62 0,-50 6,-28 9,4!', TAN, null, { line: 3.2 }));
    cel('sit', [-70, -150, 74, 10], () => { part('-34,-136! -44,-90 -46,-40 -40,0! 60,0! 66,-34 52,-74 30,-110 24,-138!', TAN, '20,-140! 26,-80 44,0! 90,0! 90,-140!', { bw: 12, in() { paint('-40,-120 -46,-60 -30,-20 -8,-10 0,-50 -12,-110', PAW, { coat: .3 }); } }); part('14,2! 6,-28 24,-52 50,-44 60,-12 56,2!', TAN, null, { line: 3.2 }); part('0,2! 2,-12 24,-14 34,2!', PAW, null, { line: 2.8 }); });
    cel('curl', [-112, -92, 104, 14], () => { part('-88,-4 -98,-30 -74,-60 -30,-80 24,-82 70,-64 92,-34 84,-6 40,4 -40,5', TAN, '-60,10! 0,-14 50,-20 76,-60 120,-60! 120,20! -60,20!', { bw: 14 }); part('28,-2 20,-24 34,-46 62,-46 80,-26 74,-4', TAN, null, { line: 3.2 }); part('76,2! 84,-18 70,-8 30,-4 -20,-8 -54,-4! -52,8 0,9 50,9', TAND, null, { line: 3 }); });
    cel('ear', [14, -72, 88, -8], () => part('22,-48! 44,-62 74,-44 80,-18! 58,-22 50,-24!', TAND, null)); cel('earup', [-66, -116, -14, -22], () => part('-22,-44! -34,-94 -46,-108! -60,-76 -56,-30!', TAN, null, { in: () => paint('-32,-46 -44,-92 -52,-60 -48,-40', mix(T.red, T.white, .4), { coat: 0 }) })); cel('earlow', [-88, -72, -14, -8], () => part('-22,-48! -44,-62 -74,-44 -80,-18! -58,-22 -50,-24!', TAN, null));
    cel('head', [-60, -70, 60, 74], () => { part('-34,-54 0,-62 34,-54 54,-26 52,2 36,24 32,52 14,66 -14,66 -32,52 -36,24 -52,2 -54,-26', TAN, '16,-70! 28,-30 24,0 30,30 14,70! 80,70! 80,-70!', { bw: 9, dark: TAND, in() { paint('-10,-64! -7,-20 -20,14 -30,40 -20,70! 24,70! 32,40 20,14 8,-20 9,-64!', PAW, { coat: .4 }); paint('9,-64! 8,-20 20,14 32,40 22,70! 8,70! 12,30 2,-10!', mix(PAW, T.grey, .6), { coat: 0 }); } }); part('-17,22 -10,15 10,15 18,22 11,34 0,38 -10,34', T.black, null, { coat: 0, line: 2 }); stroke('-8,20 0,19 7,20', mix(T.black, T.grey, .5), 3.4, { dry: .4 }); line('0,38 0,47 -16,54 -31,44', INK2, 4.4); line('0,47 16,54 31,44', INK2, 4.4); });
    cel('tongue', [-14, 42, 18, 92], () => { part('-8,48! 10,48! 13,72 4,86 -6,78', mix(T.red, T.white, .32), null, { line: 3 }); line('2,54 3,74', mix(T.red, T.black, .3), 2.4); });
    const E = [[-13, 0, 1], [-5.2, -11], [5.2, -11], [13, 0, 1], [5.2, 9.4], [-5.2, 9.4]];
    cel('eopen', [-20, -18, 20, 16], () => { paint(E, T.white, { coat: 0 }); inside(E, () => { dab(-2, 1, 9.5, 10, '#5a3416'); dab(-2, 1, 4.8, 5.2, '#0e0807'); }); line('-15,1 -5,-11 5,-11 15,0', INK2, 4.6); }, { relief: 0 }); cel('eshut', [-20, -12, 20, 16], () => line('-14,-2 0,7 14,-2', INK2, 5), { relief: 0 }); cel('ehappy', [-20, -14, 20, 12], () => line('-14,5 0,-7 14,5', INK2, 5), { relief: 0 });
    cel('brow', [-20, -10, 20, 10], () => line('-14,3 0,-5 14,1', INK2, 5), { relief: 0 });
  });
}
const LANE0 = { x: 0, y: 0, s: .5, st: 'stand', ph: 0, run: 0, hx: -84, hy: -146, hr: 0, eyes: 'open', tongue: 0, ear: 0, tail: 0, up: 0, rot: 0 };
/** st: stand (legs swing with ph when run is 1), sit or curl. L: { ear, tail, breath }. */
function drawDog(p, L, flip = 1) {
  as('dog:', () => on(p.x, p.y - p.up * p.s, p.rot, p.s * flip, p.s, () => {
    const b = L.breath || 0, lie = p.st === 'curl', sit = p.st === 'sit', sw = (k) => Math.sin(p.ph + k) * 42 * p.run;
    if (lie) { on(0, 0, 0, 1, 1 + b * .03, () => put('curl')); }
    else if (sit) { on(54, -12, 62 + L.tail + p.tail, 1, 1, () => put('tail')); put('sit'); on(-26, -62, 3, 1, .98, () => put('leg')); on(-2, -62, -3, 1, .98, () => put('leg')); }
    else { const y = Math.sin(p.ph * 2) * 5 * p.run; on(66, -108 + y, 24 + L.tail + p.tail, 1, 1, () => put('tail')); on(-44, -62, sw(.6), 1, 1, () => put('legd')); on(58, -62, sw(3.6), 1, 1, () => put('legd')); on(0, y, Math.sin(p.ph) * 3 * p.run, 1, 1, () => put('body')); on(-62, -62, sw(0), 1, 1, () => put('leg')); on(42, -62, sw(3), 1, 1, () => put('leg')); }
    on(lie ? -66 : sit ? -14 : p.hx, (lie ? -34 : sit ? -164 : p.hy) + (lie ? b * .6 : b), p.hr + (lie ? -12 : 0), .92, .92, () => {
      if (p.tongue) put('tongue'); on(-30, -50, -L.ear - p.ear, 1, 1, () => on(30, 50, 0, 1, 1, () => put(lie ? 'earlow' : 'earup'))); on(30, -50, L.ear + p.ear, 1, 1, () => on(-30, 50, 0, 1, 1, () => put('ear'))); put('head');
      const e = L.blink && p.eyes === 'open' ? 'eshut' : 'e' + p.eyes; on(-25, -14, 0, 1, 1, () => put(e)); on(25, -14, 0, -1, 1, () => put(e)); if (!lie) { on(-27, -36, 0, 1, 1, () => put('brow')); on(27, -36, 0, -1, 1, () => put('brow')); }
    });
  }));
}

const LEAF = mix(T.green, T.yellow, .24);
function cowCels() { // the still of animals.js cut in three, so that the head can move: body, the horn that is outside, the head (easy, refusing)
  const w = lt(T.white, .25), s = mix(w, T.grey, .75), k = mix(T.black, T.earth, .12), hn = mix(T.earth, T.white, .5);
  cel('cowbody', [-8, 150, 240, 346], () => { part('0,340! 4,220 40,170 120,160 200,176 232,230 232,340!', w, '150,150! 170,240 150,350! 240,350! 240,150!', { dark: s, bw: 15 }); part('58,336! 70,290 110,276 150,290 166,336!', s, null, { line: 3 }); });
  cel('cowhorn', [24, -8, 124, 138], () => { part('104,130! 66,108 38,62 32,0! 48,0! 58,46 86,82 116,98!', hn, null, { in: () => paint('30,-4! 60,-4! 56,24 32,24', k, { coat: .3 }) }); });
  for (const no of [0, 1]) cel('cowhead' + no, [-112, -214, 124, 126], () => {
    part('26,-112! 58,-122 92,-154 100,-206! 116,-202! 114,-142 78,-98 34,-90!', hn, null, { in: () => paint('90,-210! 122,-210! 118,-176 96,-178', k, { coat: .3 }) });
    for (const q of [-1, 1]) part([[q * 40, -78, 1], [q * 70, -92], [q * 104, -84, 1], [q * 98, -62], [q * 72, -52], [q * 42, -56, 1]], k, null, { in: () => stroke([[q * 52, -72], [q * 74, -76], [q * 92, -76]], mix(T.red, T.white, .3), 9, { dry: .4 }) });
    part('-34,-106 0,-116 36,-106 54,-74 50,-36 40,4 42,44 52,76 38,108 0,118 -38,108 -52,76 -42,44 -40,4 -50,-36 -54,-74', w, '18,-120! 34,-70 22,-20 32,40 20,120! 90,120! 90,-120!', { dark: s, bw: 13, in() { tuftLine([[-16, -104, 76, 30], [-4, -108, 88, 36], [9, -106, 100, 30], [20, -100, 112, 24]], s, 7); } });
    part('-44,62 -24,48 0,45 24,48 44,62 52,84 38,108 0,118 -38,108 -52,84', k, null, { in: () => stroke('-34,68 0,56 30,64', mix(k, T.grey, .4), 7, { dry: .6 }) }); for (const q of [-1, 1]) line([[q * 28, 66], [q * 18, 72], [q * 22, 82], [q * 32, 80]], INK2, 6);
    if (no) { for (const x of [-34, 34]) eyeball(x, -36, 16, 11, '#000', 0, 0, 'shut'); for (const x of [-34, 34]) for (const q of [-10, 0, 10]) line([[x + q, -31], [x + q * 1.3, -23]], INK2, 2.6); part('4,100! 26,100! 38,84 34,60 22,54 14,62 18,78 6,88', mix(T.red, T.white, .3), '20,50! 26,80 10,104! 50,104! 50,50!', { line: 3.4 }); line('-34,100 -10,106 6,100', mix(k, T.grey, .55), 4); line('-50,-60 -34,-64 -18,-56', INK2, 5); line('20,-56 36,-64 52,-60', INK2, 5); }
    else { for (const x of [-34, 34]) { eyeball(x, -36, 16, 12, '#3a2414', 4, 2, .22, { skin: s, i: 11 }); for (const q of [-12, -2, 8]) line([[x + q, -44], [x + q * 1.3 - 2, -53]], INK2, 2.4); } line('-38,98 -12,108 14,104 36,96', mix(k, T.grey, .55), 4); line('36,96 58,90 72,100', mix(LEAF, T.yellow, .4), 3.4, { even: 1 }); line('30,100 50,104 60,116', mix(LEAF, T.yellow, .4), 3, { even: 1 }); }
  });
}
const FACE = { mouth: 'neutral', eN: 'open', eF: 'open', bN: 0, bF: 0, brN: 0, brF: 0, tongue: 0 };
const REST = { ...FACE, x: 0, y: 0, lean: 0, sq: 1, nk: 12, nl: 1, hx: 0, hy: 0, hr: 0, hs: 1, view: 'R', earN: 6, earF: 8, jaw: 0, jx: 0, tail: 0, hoof: 0, hoofx: 0 };
const chew = (t, n, o = {}) => { for (let i = 0; i < n; i++) { const s = i % 2 ? -1 : 1; t.to(75, { jx: 7 * s, jaw: .3, hy: (o.hy || 0) - 1 }, 'io').to(85, { jx: -5 * s, jaw: .04, hy: (o.hy || 0) + 2 }, 'io'); } return t; };
const ACT = {
  // ---- goat
  rest: t => t.to(260, REST),
  ask: (t, say, ms = 420) => { t // straight at you: gather, throw the head up, say the word, land. The jaw moves for as long as the word lasts
    .to(110, { ...FACE, view: 'R', nk: 16, hy: 9, hr: 6, gx: 0, gy: 0, sq: .96, eN: 'half', eF: 'half', earN: -8, earF: -4 }, 'out')
    .to(130, { view: 'F', mouth: 'smile', eN: 'wide', eF: 'open', nk: -4, hy: -12, hr: -9, jaw: .85, sq: 1.04, earN: 30, earF: 14, bN: 4, tail: 22 }, 'whip').do(() => say && say());
    for (let i = 0, n = Math.max(2, Math.round(ms / 150)); i < n; i++) t.to(75, { jaw: i % 2 ? .45 : .28, hr: -5 }, 'io').to(75, { jaw: i % 3 ? .7 : .9, hr: -9 }, 'io');
    return t.to(180, { ...REST, mouth: 'press', hr: 3 }).hold(160).to(120, { mouth: 'neutral', hr: 0 }); },
  perk: t => t.to(70, { ...FACE, view: 'R', earN: 40, earF: 36, bN: 5, bF: 5, eN: 'wide', eF: 'wide', hy: -4, jaw: 0 }, 'back'),
  gather: t => t.to(150, { nk: 0, hr: -12, hy: -10, jaw: .3, mouth: 'smile', sq: 1.05, tail: 24, earN: 22 }, 'out'),
  chomp: (t, bite) => t
    .to(85, { x: 12, nk: 25, hy: 16, hx: 2, hr: 13, jaw: .95, sq: .95, eN: 'open', eF: 'open', earN: 46, earF: 66 }, 'in')
    .to(45, { jaw: 0, hy: 26, hs: .88, eN: 'squeeze', eF: 'squeeze', mouth: 'press' }, 'lin').do(bite)
    .to(130, { x: 4, nk: 10, hx: 0, hy: -5, hr: -5, hs: 1, sq: 1.02, earN: 4, earF: 26 }),
  chewing: t => chew(t.to(30, { mouth: 'press', eN: 'half', eF: 'open', gx: .2, gy: -.2 }), 3).to(20, { eN: 'happy' }).do(() => {}) && chew(t, 2),
  joy: t => t
    .to(110, { ...FACE, eN: 'happy', eF: 'happy', mouth: 'smile', y: 10, sq: .9, nk: 18, hy: 8, hr: 8, jx: 0, jaw: 0, earN: -14, earF: -10 }, 'out')
    .to(150, { view: 'F', y: -26, sq: 1.1, nk: -6, hy: -10, hr: -14, jaw: .6, earN: 48, earF: 26, tail: 40, hoof: 34, hoofx: -4 }, 'out')
    .to(110, { y: 6, sq: .92, hoof: 0, hr: 6, hy: 8, earN: -6, earF: 40, tail: -20 }, 'in')
    .to(120, { y: -10, sq: 1.05, hr: 12, tail: 38, hoof: 14, earN: 30, earF: 0 }, 'out').to(100, { y: 0, sq: .97, tail: -14, hoof: 0, hr: 7 }, 'in')
    .to(180, { sq: 1, hr: 4, jaw: .12, tail: 16, earN: 12, earF: 16 }).hold(260)
    .to(90, { view: 'R', mouth: 'neutral', eN: 'half', eF: 'half', jaw: .1, tongue: -1, hr: -4 }, 'out').hold(150).to(70, { tongue: 0 }, 'lin').to(220, REST),
  nuzzle: t => t // shoves the whole head into the child's cheek
    .to(120, { ...FACE, view: 'R', eN: 'happy', eF: 'happy', mouth: 'smile', jx: 0, jaw: 0, nk: 2, hx: -8, hr: -6, hy: 4, earN: -10 }, 'out')
    .to(170, { nk: 36, hx: 26, hy: -14, hr: -20, x: 10, lean: 4, earN: -30, earF: -8, tail: 34 }, 'back')
    .to(130, { hx: 14, hr: -14, tail: -14 }, 'io').to(130, { hx: 30, hr: -23, tail: 34 }, 'io').to(130, { hx: 16, hr: -14, tail: -10 }, 'io').to(150, { hx: 28, hr: -21, tail: 30 }, 'io').hold(200)
    .to(240, { ...REST, eN: 'half', eF: 'half', mouth: 'smile' }).hold(120).to(140, REST),
  sniff: t => { t.to(150, { ...FACE, x: 6, nk: 22, hx: 2, hy: 6, hr: 12, jaw: 0, mouth: 'press', eN: 'half', eF: 'half', gx: .5, gy: .9, sq: 1, tail: 0, earN: 14, earF: 62 }); for (let i = 0; i < 2; i++) t.to(55, { hy: 12, hs: .96, mouth: 'neutral' }, 'out').to(75, { hy: 7, hs: 1.01, mouth: 'press' }, 'io'); return t; },
  freeze: t => t.to(50, { view: 'F', eN: 'wide', eF: 'wide', mouth: 'press', gx: 0, gy: 0, hr: 0, nk: 14, hy: 2, hx: -6, earN: 4, earF: 38, bN: 6, bF: 6 }, 'out').hold(230),
  yuck: t => { // the lip goes up, the tongue comes out, and the ears fly while the head shakes it off
    t.to(110, { ...FACE, view: 'R', mouth: 'curl', eN: 'squeeze', eF: 'squeeze', jaw: .55, tongue: 1, x: -12, nk: 0, hx: -8, hy: -8, hr: -24, sq: 1.05, earN: -30, earF: 34 }, 'whip').hold(330);
    for (const [v, x, r] of [['F', -6, 8], ['L', -16, 12], ['F', 0, -8], ['R', 10, -12], ['F', -4, 8]]) t.to(62, { view: v, hx: x, hr: r, hy: 0, earN: x < 0 ? 46 : -30, earF: x < 0 ? -30 : 46 }, 'lin'); return t;
  },
  turn: t => t.to(150, { ...FACE, x: -18, y: 4, view: 'L', mouth: 'press', eN: 'happy', eF: 'happy', nk: -10, hx: -4, hy: -8, hr: 16, jaw: 0, earN: 26, earF: 4 }, 'whip').hold(360)
    .to(60, { eN: 'half', eF: 'open', gx: .95, gy: .3, bN: 4 }, 'lin').hold(420), // one eye back, to see whether it worked
  shove: t => t.to(80, { hoof: 34, hoofx: -10 }, 'out').to(90, { hoof: 14, hoofx: 40 }, 'in').to(170, { hoof: 0, hoofx: 0 }),
  stare: t => t.to(110, { ...FACE, x: 0, view: 'F', eN: 'half', eF: 'half', mouth: 'neutral', nk: 6, hx: 0, hy: 0, hr: 0, hs: 1, earN: -6, earF: -6, gx: 0, gy: 0, jaw: 0 }, 'out').hold(620)
    .to(40, { eN: 'shut', eF: 'shut' }, 'lin').hold(130).to(30, { eN: 'half', eF: 'open', bF: 5 }, 'lin').hold(330),
  spit: t => { t.to(80, { mouth: 'curl', tongue: 1.15, jaw: .3, eN: 'squeeze', eF: 'squeeze', hy: 6, hr: 7 }, 'back'); for (let i = 0; i < 4; i++) t.to(45, { hr: i % 2 ? 7 : -5, jx: i % 2 ? 3 : -3 }, 'lin'); return t.to(120, { tongue: 0, jaw: 0, jx: 0, hr: 0, hy: 0, ...FACE }, 'back'); },
  tap: t => { t.to(90, { ...FACE, view: 'F', eN: 'half', eF: 'half', hr: 6, nk: 8 }); for (let i = 0; i < 3; i++) t.to(90, { hoof: 20 }, 'out').to(60, { hoof: 0 }, 'in'); return t.hold(300).to(240, REST); },
  cud: t => chew(t.to(60, { eN: 'half', eF: 'open', mouth: 'press' }, 'lin'), 4).to(140, { jx: 0, jaw: 0, hy: 0, ...FACE }, 'io'),
  droop: t => t.to(420, { ...FACE, view: 'F', eN: 'half', eF: 'half', brN: -14, brF: 14, nk: 18, hy: 22, hr: 9, sq: .94, earN: -44, earF: -50, mouth: 'press' }, 'io'),
  full: t => t.to(260, { ...FACE, x: 6, view: 'F', eN: 'happy', eF: 'happy', mouth: 'smile', nk: 10, hy: 52, hr: 5, sq: .9, earN: -30, earF: -24 }, 'back').hold(500)
    .to(110, { hy: 38, sq: 1.02, eN: 'wide', eF: 'wide', mouth: 'press', earN: 20, earF: 20 }, 'out').hold(160).to(90, { jaw: .8, hy: 28, eN: 'shut', eF: 'shut', earN: 44, earF: 44, hs: 1.05 }, 'whip').hold(280)
    .to(260, { hy: 54, jaw: 0, hs: 1, mouth: 'smile', eN: 'happy', eF: 'half', earN: -30, earF: -36, sq: .9 }).hold(1100)
};
const hops = (t, n, up, o = {}) => { for (let i = 0; i < n; i++) t.to(85, { y: -up, ...o }, 'out').to(80, { y: 3 }, 'in'); return t.to(70, { y: 0 }, 'out'); };
const G_FACE = { ...FACE, jx: 0, jaw: 0 };
const GUESTS = {
  goat: {
    id: null, pose: { ...GOAT0, slide: 0, drop: 0 }, feet: { hoof: 0, hoofx: 0 }, at: [188, 322], loose: { ear: [420, 17, .5], beard: [230, 11, .75], bell: [300, 7, 1.1], tail: [300, 14, .3] },
    cels() { goatCels(); goatWindowCels(); },
    push(p) { const h = goatHeadPos(p); return { ear: h[0] + p.hr * 1.5 + h[1] * .7, beard: h[0] + p.hr, bell: p.nk * 2 + p.x + p.slide * .2 + p.y * .6, tail: p.x + p.y * 2 }; },
    head: p => { const h = goatHeadPos(p); return [h[0], h[1] + 10]; },
    draw: {
      back(p, L, F, b) { drawGoatWindowBody(p, L, b); }, mid(p, L, F, b) { drawGoatChest(p, b); drawGoatWindowLeg(p, 0); }, neck(p, L, F, b) { drawGoatNeck(p, L, b); },
      feet(p, L, F) { drawGoatWindowLeg({ ...p, hoof: p.hoof + F.hoof, hoofx: p.hoofx + F.hoofx }, 1); }, head(p, L, F, b) { drawGoatHead(p, L, b * 2); }
    },
    act: {
      rest: t => t.to(260, REST), ask: ACT.ask, perk: ACT.perk, gather: ACT.gather, chomp: ACT.chomp, look: (t, a, b, i) => { const v = Math.abs(a) < .3 ? 'F' : a < 0 ? 'L' : 'R'; return t.to(90, { eN: 'shut', eF: 'shut' }, 'lin').to(170, { view: v, eN: 'open', eF: 'open', gx: a, gy: b, nk: 12 + a * 9, hy: 9, hr: v === 'L' ? -5 : 5, earN: 18, earF: -2, mouth: i % 2 ? 'press' : 'neutral' }).hold(620).to(220, REST); },
      chew: (t, n = 3) => chew(t.to(30, { mouth: 'press', eN: 'half', eF: 'open', gx: .2, gy: -.2 }), n),
      joy: t => t.to(90, { ...G_FACE, eN: 'happy', eF: 'happy', mouth: 'smile', y: 10, sq: .9, nk: 18, hy: 8, hr: 8, earN: -14, earF: -10 }, 'out').to(140, { view: 'F', y: -26, sq: 1.1, nk: -6, hy: -10, hr: -14, jaw: .6, earN: 48, earF: 26, tail: 40, hoof: 34, hoofx: -4 }, 'out').to(100, { y: 6, sq: .92, hoof: 0, hr: 6, hy: 8, earN: -6, earF: 40, tail: -20 }, 'in').to(120, { y: 0, sq: 1, hr: 4, jaw: .12, tail: 16, earN: 12, earF: 16 }).hold(160).to(90, { view: 'R', mouth: 'neutral', eN: 'half', eF: 'half', jaw: .1, tongue: -1, hr: -4 }, 'out').hold(130).to(60, { tongue: 0 }, 'lin').to(200, REST),
      sniff: t => t.to(120, { ...FACE, x: 6, nk: 22, hx: 2, hy: 6, hr: 12, jaw: 0, mouth: 'press', eN: 'half', eF: 'half', gx: .5, gy: .9, sq: 1, tail: 0, earN: 14, earF: 62 }).to(50, { hy: 12, hs: .96, mouth: 'neutral' }, 'out').to(70, { hy: 7, hs: 1.01, mouth: 'press' }, 'io'),
      freeze: t => t.to(50, { view: 'F', eN: 'wide', eF: 'wide', mouth: 'press', gx: 0, gy: 0, hr: 0, nk: 14, hy: 2, hx: -6, earN: 4, earF: 38, bN: 6, bF: 6 }, 'out').hold(150),
      no: [
        (t, F, push) => { t.to(110, { ...FACE, view: 'R', mouth: 'curl', eN: 'squeeze', eF: 'squeeze', jaw: .55, tongue: 1, x: -12, nk: 0, hx: -8, hy: -8, hr: -24, sq: 1.05, earN: -30, earF: 34 }, 'whip').hold(190).do(() => { ACT.shove(F.cut()); push(130); }); for (const [v, x, r] of [['F', -6, 8], ['L', -16, 12], ['F', 0, -8], ['R', 10, -12]]) t.to(62, { view: v, hx: x, hr: r, hy: 0, earN: x < 0 ? 46 : -30, earF: x < 0 ? -30 : 46 }, 'lin'); return ACT.turn(t).to(240, REST); },
        (t, F, push) => { t.to(100, { ...FACE, x: 0, view: 'F', eN: 'half', eF: 'half', nk: 6, hx: 0, hy: 0, hr: 0, hs: 1, earN: -6, earF: -6, gx: 0, gy: 0, jaw: 0 }, 'out').hold(210).to(40, { eN: 'shut', eF: 'shut' }, 'lin').hold(70).do(() => { ACT.shove(F.cut()); push(110); }); return ACT.spit(t).to(200, REST); }
      ],
      fidget: [ACT.tap, ACT.cud], full: ACT.full
    }
  },
  hen: {
    id: 'adiye_chicken', pose: HEN0, feet: { kick: 0, kickx: 0 }, at: [204, 300], peep: -28, first: { hy: -6, hx: 0 }, loose: { comb: [520, 13, .5], wattle: [300, 10, .8], tail: [300, 14, .4] }, cels: henCels,
    push(p) { const h = henHead(p); return { comb: h[0] + h[1] * .5 + p.hr, wattle: h[0] + p.hr * 1.4, tail: p.x + p.y * 1.4 + p.lean * 2 }; }, head: henHead,
    draw: { back(p, L) { henTail(p, L); }, mid() {}, neck(p, L, F) { henLegs(p, F); henBody(p, L); }, feet() {}, head(p, L) { henHeadDraw(p, L); } },
    act: (() => {
      const R0 = { ...HEN0 }; delete R0.slide; delete R0.drop; const snap = (t, to, h = 90) => t.to(55, to, 'out').hold(h);
      const flap = (t, n, o = {}) => { for (let i = 0; i < n; i++) t.to(55, { wing: 46, ...o }, 'out').to(55, { wing: 4 }, 'in'); return t; };
      return {
        rest: t => t.to(200, R0),
        ask(t, say, ms = 500) { t.to(100, { ...R0, lean: 6, hy: 10, hx: -4, sq: .97, eye: 'half' }, 'out').to(120, { lean: -7, hx: 0, hy: -18, hr: -10, eye: 'wide', brow: 4, jaw: .9, wing: 14, tail: -10, sq: 1.03 }, 'whip').do(() => say && say()); for (let i = 0, n = Math.max(2, Math.round(ms / 140)); i < n; i++) t.to(70, { jaw: .3, hr: -7 }, 'io').to(70, { jaw: i % 2 ? .85 : 1, hr: -11 }, 'io'); return t.to(90, { ...R0, hr: 6 }, 'out').hold(200).to(60, { hr: 0 }, 'out'); },
        perk: t => t.to(70, { ...R0, hy: -12, hr: -6, eye: 'wide', brow: 4, tail: -12 }, 'back'), gather: t => t.to(150, { lean: -8, hy: -14, hx: -6, jaw: .4, wing: 22 }, 'out'),
        chomp(t, bite) { return t.to(75, { lean: 24, hx: -8, hy: 122, hr: 48, jaw: .8, wing: 0, tail: 18, eye: 'open' }, 'in').do(bite).to(45, { jaw: 0, eye: 'shut', hy: 128 }, 'lin').to(100, { lean: 12, hx: 2, hy: 66, hr: 20, eye: 'open', jaw: .3 }, 'out'); },
        chew(t, n = 3) { for (let i = 0; i < n; i++) t.to(80, { lean: 20, hy: 112, hx: -4, hr: 44, jaw: .5 }, 'in').to(80, { lean: 10, hy: 60, hx: 4, hr: 14, jaw: .1, eye: i % 2 ? 'half' : 'open' }, 'out'); return t; },
        joy(t) { t.to(80, { ...R0, sq: .9, y: 5, hy: 10, eye: 'happy', wing: 10 }, 'out').to(120, { y: -30, sq: 1.08, hy: -14, hr: -12, wing: 62, tail: -26, jaw: .7 }, 'out').to(60, { wing: 12 }, 'in').to(60, { wing: 58 }, 'out').to(110, { y: 4, sq: .93, wing: 4, jaw: 0 }, 'in').to(110, { y: 0, sq: 1, tail: 10, eye: 'happy' }).hold(220); return snap(t, { eye: 'open', hr: 12, hx: 4 }).to(120, R0); },
        sniff: t => t.to(60, { ...R0, lean: 12, hy: 66, hx: 14, hr: 24, eye: 'open', gx: .3, gy: .6 }, 'out').hold(80).to(40, { hr: 42, hx: 8 }, 'out').hold(70), // one eye on it
        freeze: t => t.to(50, { view: 'L', hr: -16, hx: 6, eye: 'wide', brow: 5 }, 'out').hold(150), // then the other
        no: [
          (t, F, push) => snap(t.to(90, { ...R0, flip: 1, view: 'L', hx: 0, hy: 4, eye: 'half', tail: 26, brow: -2 }, 'out').hold(90).do(() => push(150)).to(70, { tail: -30 }, 'out').to(70, { tail: 24 }, 'io').to(90, { tail: 0 }), { view: 'R', hr: 6, eye: 'half' }, 520).to(80, { ...R0, flip: 0 }), // turns her back, tail over the plate, then looks round to be sure you saw
          (t, F, push) => { t.to(90, { ...R0, lean: -6, hy: -10, hr: -8, view: 'L', eye: 'half', brow: -2 }, 'out').do(() => { F.cut(); for (let i = 0; i < 3; i++) F.to(70, { kick: 22, kickx: -12 }, 'out').to(70, { kick: 6, kickx: 36 }, 'in'); F.to(90, { kick: 0, kickx: 0 }); }).hold(150).do(() => push(160)); return snap(flap(t, 2), { view: 'R', hr: 10, eye: 'open' }, 260).to(80, R0); } // scratches it away, as hens do
        ],
        look: (t, a, b) => snap(snap(t, { ...R0, view: a < 0 ? 'L' : 'R', gx: Math.abs(a), gy: b, hy: 26, hx: a * 14, hr: a < 0 ? -22 : 22, lean: 6 }, 420), { hr: a < 0 ? -6 : 34 }, 260).to(70, R0),
        fidget: [t => { for (const [v, r] of [['L', -8], ['R', 10], ['R', -6]]) snap(t, { view: v, hr: r, hx: r * .6 }, 170); return t.to(60, R0); }, t => flap(t.to(60, { hy: -6 }), 2).to(100, R0)],
        peek: t => t.to(120, { ...R0, y: 0, hy: -6 }), pop: t => flap(t.to(70, { ...R0, sq: .92, y: 6, hy: 12 }, 'out').to(120, { y: -22, sq: 1.06, hy: -8, hr: -8, eye: 'wide', jaw: .5, tail: -20, wing: 50 }, 'out'), 1).to(90, { y: 3, sq: .96, jaw: 0 }, 'in').to(90, R0), duck: t => t.to(150, { ...R0, hy: 34, sq: .92, eye: 'shut' }, 'in')
      };
    })()
  },
  dog: {
    id: 'aja_dog', pose: DOG0, feet: { paw: 0, pawx: 0 }, at: [188, 322], face: .84, peep: -38, first: { hy: -20, hx: 0 }, loose: { ear: [360, 13, .5], tail: [300, 14, .4] }, cels: dogCels,
    push(p) { const h = dogHead(p); return { ear: h[0] + h[1] * .6 + p.hr * 1.4, tail: p.x + p.y }; }, head: dogHead,
    draw: { back(p, L) { dogBack(p, L); }, mid(p) { dogBib(p); }, neck() {}, feet(p, L, F) { dogPaws(p, F); }, head(p, L) { dogHeadDraw(p, L); } },
    act: (() => {
      const R0 = { ...DOG0 }; delete R0.slide; delete R0.drop;
      const wag = (t, n, o = {}) => { for (let i = 0; i < n; i++) t.to(75, { tail: 26, ...o }, 'io').to(75, { tail: -16 }, 'io'); return t; };
      const ease = (F) => F.cut().to(130, { paw: 16, pawx: -8 }, 'out').to(170, { paw: 2, pawx: 24 }, 'io').to(150, { paw: 0, pawx: 0 }); // one paw, easing it away
      return {
        rest: t => t.to(220, R0),
        ask(t, say, ms = 500) { t.to(100, { ...R0, hy: 12, sq: .97, eye: 'shut', mouth: 'shut', eL: -10 }, 'out').to(120, { hy: -16, hr: -7, sq: 1.02, eye: 'wide', brow: 6, jaw: .8, eL: 8, eR: -12, tail: 20 }, 'whip').do(() => say && say()); for (let i = 0, n = Math.max(2, Math.round(ms / 150)); i < n; i++) t.to(75, { jaw: .3, hr: -4, tail: -14 }, 'io').to(75, { jaw: i % 2 ? .8 : .95, hr: -8, tail: 24 }, 'io'); return t.to(130, { ...R0, hr: 9 }, 'out').hold(180).to(140, R0); },
        perk: t => t.to(70, { ...R0, hy: -10, eye: 'wide', brow: 6, eL: 8, eR: -14, mouth: 'shut' }, 'back'), gather: t => t.to(150, { hy: -16, hx: -8, hr: -10, jaw: .45, tail: 22 }, 'out'),
        chomp(t, bite) { return t.to(95, { hx: 48, hy: 54, hr: 10, jaw: 1, eye: 'open', eR: -18, eL: -12 }, 'in').do(bite).to(40, { jaw: 0, mouth: 'shut', hy: 60, eye: 'shut' }, 'lin').to(100, { hx: 34, hy: 34, hr: 4, eye: 'half', eR: 0, eL: 0 }, 'out'); },
        chew(t, n = 3) { for (let i = 0; i < n; i++) t.to(80, { jaw: .3, hy: 36, hr: 1, eye: 'happy', tail: 24 }, 'io').to(80, { jaw: 0, mouth: 'shut', hy: 31, hr: 7, tail: -14 }, 'io'); return t; },
        joy(t) { t.to(80, { ...R0, sq: .93, y: 6, hy: 10, eye: 'happy', mouth: 'smile' }, 'out').to(120, { y: -16, sq: 1.05, hy: -14, hr: -10, jaw: .7, eL: 10, eR: -34, tail: 30 }, 'out').to(100, { y: 3, sq: .96, jaw: 0, hr: 8, eR: 14, tail: -20 }, 'in').to(90, { y: 0, sq: 1 }); return wag(t, 3).to(180, R0); }, // all of him goes with the tail
        sniff: t => t.to(110, { ...R0, hx: 38, hy: 42, hr: 12, mouth: 'shut', eye: 'half', gx: .5, gy: .8, eL: -6 }, 'out').to(55, { hy: 47 }, 'out').to(55, { hy: 43 }, 'io'),
        freeze: t => t.to(50, { hy: 26, hx: 20, hr: 0, eye: 'wide', brow: 6, gx: 0, gy: 0, mouth: 'shut' }, 'out').hold(150),
        no: [
          (t, F, push) => t.to(130, { ...R0, up: 0, hx: -28, hy: -14, hr: -13, eye: 'half', gx: -.9, gy: .1, mouth: 'smirk', eL: 10, eR: -10, tail: 12 }, 'out').do(() => { ease(F); }).hold(120).do(() => push(170)).hold(360).to(60, { gx: .9, gy: .7 }, 'lin').hold(200).to(60, { gx: -.9, gy: .1 }, 'lin').hold(160).set({ up: 1 }).to(220, R0), // ears flat, eyes anywhere but the plate, and one look to see that it has gone
          (t, F, push) => { t.to(90, { ...R0, hx: 0, hy: -4, eye: 'shut', mouth: 'smirk', up: 0 }, 'out').do(() => { ease(F); push(170); }); for (const s of [1, -1, 1, -1]) t.to(70, { hr: 16 * s, hx: 8 * s, eL: 30 * s, eR: 30 * s }, 'io'); return t.to(90, { hr: 0, hx: 0, eL: 0, eR: 0, eye: 'half', gx: -.6 }, 'out').hold(220).set({ up: 1 }).to(200, R0); } // shakes it off, ears and all
        ],
        look: (t, a, b) => t.to(150, { ...R0, eye: 'open', mouth: 'shut', gx: a, gy: b, hx: a * 20, hy: 14, hr: a * 10, eL: 6 }, 'out').hold(560).to(200, R0),
        fidget: [t => wag(t.to(90, { mouth: 'smile', eye: 'open' }), 3).to(100, R0), t => t.to(140, { ...R0, hr: 20, eye: 'wide', mouth: 'shut', eR: -8 }, 'out').hold(420).to(200, R0)], // the head on one side
        peek: t => t.to(130, { ...R0, hy: -20, hr: 0 }), pop: t => wag(t.to(70, { ...R0, hy: 20, sq: .95, eye: 'shut' }, 'out').to(130, { y: -10, hy: -16, sq: 1.04, hr: -6, jaw: .6, eye: 'wide', brow: 6, eR: -26 }, 'back').to(90, { y: 0, sq: 1, jaw: 0, eR: 0 }, 'in'), 2).to(100, R0), duck: t => t.to(150, { ...R0, hy: 40, sq: .94, eye: 'shut', mouth: 'shut', eL: -14 }, 'in')
      };
    })()
  },
  tortoise: {
    id: 'ijapa_tortoise', pose: TORT0, feet: { claw: 0, clawx: 0 }, at: [196, 318], peep: -72, first: { hy: -52, hx: -26 }, loose: {}, cels: tortoiseCels, push: () => ({}), head: p => (p.shut ? [118, 300] : tortHead(p)),
    draw: { back(p, L, F) { tortBack(p); }, mid() {}, neck(p) { tortNeck(p); }, feet(p, L, F) { tortClaws(p, F); }, head(p, L) { tortHeadDraw(p, L); } },
    act: (() => {
      const R0 = { ...TORT0 }; delete R0.slide; delete R0.drop; const IN = { hx: -30, hy: 106, hs: .62, hr: 0, jaw: 0, eye: 'shut' };
      return {
        rest: t => t.to(320, R0, 'io'),
        ask(t, say, ms = 500) { t.to(120, { ...R0, hy: 14, hx: -6, eye: 'shut', sq: .97 }, 'io').to(170, { hy: -30, hx: 6, hr: -16, eye: 'open', brow: 5, jaw: .9, sq: 1.02, clawF: 6 }, 'back').do(() => say && say()); for (let i = 0, n = Math.max(2, Math.round(ms / 180)); i < n; i++) t.to(90, { jaw: .3, hr: -11 }, 'io').to(90, { jaw: .95, hr: -16 }, 'io'); return t.to(260, R0, 'io'); },
        perk: t => t.to(70, { ...R0, eye: 'wide', brow: 6, hy: -8 }, 'out'), gather: t => t.to(150, { hy: -22, hx: -10, hr: -14, jaw: .35 }, 'io'),
        chomp(t, bite) { return t.to(110, { hy: 88, hx: 0, hr: 34, jaw: 1, eye: 'open' }, 'in').to(35, { jaw: 0, hy: 96 }, 'lin').do(bite).to(110, { hy: 60, hx: -4, hr: 14, eye: 'half' }, 'out'); }, // the one quick thing it does
        chew(t, n = 3) { for (let i = 0; i < n; i++) t.to(80, { jaw: .35, hx: -4, hr: 10, eye: 'happy' }, 'io').to(80, { jaw: .04, hx: 2, hr: 14 }, 'io'); return t; },
        joy(t) { t.to(120, { ...R0, eye: 'happy', hy: -14, clawF: 0 }, 'io'); for (const s of [1, -1, 1, -1]) t.to(105, { hx: 16 * s, hr: 13 * s, clawF: s > 0 ? 12 : 0, sq: s > 0 ? 1.03 : .98, jaw: .25 }, 'io'); return t.to(200, { hx: 0, hr: -5, clawF: 0, sq: 1, jaw: 0 }, 'io').hold(200).to(300, R0, 'io'); }, // a dance, all of it in the neck
        sniff: t => t.to(120, { ...R0, hy: 56, hx: 8, hr: 24, gx: .6, gy: .8 }, 'io').to(60, { hx: 13 }, 'out').to(60, { hx: 8 }, 'io'), freeze: t => t.to(60, { eye: 'wide', brow: 6, hr: 6, hy: 44 }, 'out').hold(150),
        no: [
          (t, F, push) => t.to(130, IN, 'in').set({ shut: 1, eyes: 'a', sq: .94 }).to(90, { sq: 1 }).do(() => { F.cut().to(110, { claw: 14, clawx: 0 }, 'out').to(170, { claw: 4, clawx: 30 }, 'io').to(150, { claw: 0, clawx: 0 }); }).hold(120).do(() => push(170)).hold(240).set({ eyes: 'b' }).hold(260).set({ eyes: 's' }).hold(90).set({ eyes: 'b' }).hold(200).set({ shut: 0, ...IN }).to(300, R0, 'back'), // goes in; two eyes stay behind to watch the plate leave
          (t, F, push) => t.to(230, { ...R0, view: 'L', eye: 'shut', hx: -22, hy: -4, hr: 8, brow: 3 }, 'io').do(() => { F.cut().to(130, { claw: 16, clawx: -8 }, 'out').to(170, { claw: 4, clawx: 34 }, 'io').to(150, { claw: 0, clawx: 0 }); }).hold(120).do(() => push(170)).hold(200).to(60, { eye: 'half' }, 'lin').hold(300).to(280, R0, 'io') // turns away with its eyes shut, and does not hurry
        ],
        look: (t, a, b) => t.to(90, { eye: 'shut' }, 'lin').to(330, { ...R0, eye: 'half', view: a < 0 ? 'L' : 'R', gx: Math.abs(a), gy: b, hy: 26, hx: a * 26, hr: 10 }, 'io').hold(480).to(330, R0, 'io'),
        fidget: [t => t.to(120, { eye: 'shut' }, 'lin').hold(320).to(140, { eye: 'half' }, 'lin'), t => t.to(240, { hx: 10, hr: 6 }, 'io').to(300, { hx: -8, hr: -9 }, 'io').to(240, R0, 'io')],
        peek: t => t.to(200, { ...R0, hy: -52, hx: -26, hr: -4 }, 'io'), pop: t => t.to(60, { ...R0, hy: 30, sq: .95, eye: 'wide' }, 'out').to(170, { hy: -18, hr: -10, sq: 1.03, jaw: .4, brow: 5 }, 'back').to(200, R0, 'io'), duck: t => t.to(180, { ...R0, ...IN, hy: 80 }, 'in')
      };
    })()
  }
};

// ---- the cow and the lane dog, given the same shape as the guests ----
const swayTo = (t, n, a, ms = 260) => { for (let i = 0; i < n; i++) t.to(ms, { hr: i % 2 ? a : -a, hy: i % 2 ? 2 : -1 }, 'io'); return t; };
const COW0 = { x: 0, y: 0, hx: 0, hy: 0, hr: -4, no: 0 };
GUESTS.cow = {
  id: 'maluu_cow', pose: COW0, feet: {}, loose: {}, cels: cowCels, push: () => ({}), head: (p) => [120 + p.x + p.hx, 212 + p.y + p.hy],
  draw: { back(p) { on(p.x, p.y, 0, 1, 1, () => { put('cowbody'); on(120 + p.hx, 212 + p.hy, p.hr + 4, 1, 1, () => on(-120, -212, 0, 1, 1, () => put('cowhorn'))); on(120 + p.hx, 212 + p.hy, p.hr, 1, 1, () => put('cowhead' + p.no)); }); }, mid() {}, neck() {}, feet() {}, head() {} },
  act: { rest: (t) => t.to(400, COW0, 'io'), chew: (t, n = 3) => swayTo(t, n * 2, 3).to(260, COW0, 'io'), look: (t, a) => t.to(420, { ...COW0, hx: a * 14, hr: a * 7 }, 'io').hold(500).to(420, COW0, 'io'), ask: (t, say) => t.to(220, { ...COW0, hy: 8, hr: 3 }, 'io').to(260, { hy: -14, hr: -11 }, 'back').do(() => say && say()).hold(500).to(360, COW0, 'io'), joy: (t) => swayTo(t.to(160, { ...COW0, hy: -10 }, 'back'), 4, 7, 180).to(300, COW0, 'io'),
    no: [(t, F, push) => t.to(200, { ...COW0, hy: -8, hr: 9 }, 'io').set({ no: 1 }).do(() => push && push(170)).hold(900).set({ no: 0 }).to(320, COW0, 'io')], fidget: [(t) => t.to(300, { hr: 2 }, 'io').to(360, COW0, 'io')] }
};
// st: stand (legs swing with ph when run is 1), sit, curl. Origin of the drawing: the ground under its middle
const LANE = { ...LANE0, s: 1 };
const LANEDOG = {
  id: 'aja_dog', pose: LANE, feet: {}, loose: { ear: [260, 11, .5], tail: [300, 14, .3] }, cels: laneDogCels, whole: 1, push: (p) => ({ ear: p.x + p.up * 1.2 + p.ph * 6 * p.run, tail: p.x }), head: (p) => [p.x + p.hx, p.y + p.hy],
  draw: { back(p, L, F, b, flip) { drawDog(p, { ear: L.ear.a, tail: L.tail.a, blink: L.blink, breath: b }, flip); }, mid() {}, neck() {}, feet() {}, head() {} },
  act: { rest: (t) => t.to(200, { ...LANE, x: t.p.x }, 'io'), run: (t, ms = 1600, dx = 0) => t.set({ st: 'stand', run: 1, tongue: 1 }).to(ms, { ph: t.p.ph + ms / 62, x: t.p.x + dx }, 'lin').set({ run: 0 }), sit: (t) => t.set({ st: 'sit' }).hold(200), sleep: (t) => t.set({ st: 'curl', eyes: 'shut' }).hold(200),
    ask: (t, say) => t.to(120, { up: 0, hr: 6 }).do(() => say && say()).to(130, { up: 14, hr: -8 }, 'out').to(120, { up: 0 }, 'in').to(130, { up: 10 }, 'out').to(120, { up: 0, hr: 0 }, 'in'), joy: (t) => { t.set({ eyes: 'happy', tongue: 1 }); for (let i = 0; i < 3; i++) t.to(130, { up: 26, tail: 20 }, 'out').to(130, { up: 0, tail: -14 }, 'in'); return t.set({ eyes: 'open' }).to(100, { tail: 0 }); }, look: (t, a) => t.to(200, { hr: a * 12 }).hold(500).to(200, { hr: 0 }), fidget: [(t) => t.to(160, { hr: 16 }).hold(400).to(200, { hr: 0 })], no: [(t) => { t.set({ eyes: 'shut' }); for (const s of [1, -1, 1, -1]) t.to(70, { hr: 14 * s, ear: 20 * s }, 'io'); return t.to(90, { hr: 0, ear: 0 }).set({ eyes: 'open' }); }] }
};
const BEASTS = { goat: GUESTS.goat, hen: GUESTS.hen, tortoise: GUESTS.tortoise, dog: GUESTS.dog, cow: GUESTS.cow, laneDog: LANEDOG };
const ANIMALS = Object.keys(BEASTS), ready = new Set();
const beast = (name) => { const d = BEASTS[name]; if (!d) throw new Error(`artkit: no animal "${name}". There are: ${ANIMALS.join(', ')}`); if (!ready.has(name)) { as(name + ':', () => d.cels()); ready.add(name); } return d; };
/** The acts an animal knows. 'no' and 'fidget' are lists: 'no:1' is the second way. */
const actsOf = (name) => Object.entries(beast(name).act).flatMap(([k, a]) => Array.isArray(a) ? a.map((_, i) => i ? `${k}:${i}` : k) : [k]);
/** Put an act on an animal's tracks. t: the pose, F: the foot that pushes. */
function animalAct(name, act, t, F, ...more) { const [k, i] = act.split(':'), q = beast(name).act[k], fn = Array.isArray(q) ? q[+i || 0] : q; if (!fn) throw new Error(`artkit: the ${name} has no act "${act}". It has: ${actsOf(name).join(', ')}`); if (k === 'no') return fn(t, F, more[0] || (() => {})); if (k === 'chomp') return fn(t, more[0] || (() => {})); if (k === 'look') return fn(t, more[0] ?? -.8, more[1] ?? .5, 0); return fn(t, ...more); }
const stillL = (d) => ({ blink: 0, ...Object.fromEntries(Object.keys(d.loose).map((k) => [k, { a: 0 }])) });
/** One frame of an animal. Units are the window's (6..226 wide, sill at 336); the lane dog stands on y 0. */
function animalFrame(name, p = {}, L, F, breath = 0, flip = 1) { const d = beast(name), q = { ...d.pose, ...p }, l = L || stillL(d), f = { ...d.feet, ...F }; return frame(() => as(name + ':', () => { const go = () => { for (const z of ['back', 'mid', 'neck', 'feet', 'head']) d.draw[z](q, l, f, breath, flip); }; go(); })); }
/** animal('goat', { act: 'joy', at: 300 }): an <svg> string. act and at (ms into it) pick a still from an act; pose overrides single numbers. */
function animal(name, o = {}) { const d = beast(name), t = new Track({ ...d.pose }), F = new Track({ ...d.feet }); if (o.act) { animalAct(name, o.act, t, F); let ms = o.at ?? 300; while (ms > 0) { t.step(Math.min(16, ms)); F.step(Math.min(16, ms)); ms -= 16; } } return svg(animalFrame(name, { ...t.p, ...o.pose }, null, F.p, 0, o.facing === 'right' ? -1 : 1), { title: o.title, ...o }); }
export { WIN, eyeball, GC, tuftLine, goatCels, goatWindowCels, drawGoatWindowBody, drawGoatChest, drawGoatWindowLeg, VIEW, GOAT0, NECK, goatHeadPos, goatMouth, drawGoatBody, drawGoatNeck, drawGoatLeg, drawEye, drawGoatHead, HC, HEN0, HIP, HNECK, HHEAD, henCels, henNeckBase, henHead, henTail, henLegs, henBody, henHeadDraw, TC, TORT0, TNECK, THEAD, dome, tortoiseCels, tortHead, tortBack, tortNeck, tortClaws, tortHeadDraw, DC, DOG0, DHEAD, DNECK, dogCels, dogHead, dogBack, dogBib, dogPaws, dogHeadDraw, TAN, TAND, PAW, laneDogCels, LANE0, drawDog, LEAF, cowCels, FACE, REST, chew, ACT, hops, G_FACE, GUESTS, swayTo, COW0, LANE, LANEDOG, BEASTS, ANIMALS, ready, beast, actsOf, animalAct, stillL, animalFrame, animal };
