// The child's dog: the tan village dog of artlab/r3-animated/animals.js (its head almost unchanged), given a body to run, sit and sleep in.
// Turned to the left; one ear never does what the other does. Origin: the ground under its middle.
'use strict';
// Copied from story/paint/dog.js. Its pieces were kept as separate drawings there; here they are drawn straight on to the sheet.
const INKP = T.black, CEL = {}, cel = (n, b, fn) => { CEL[n] = fn; }, put = (n) => CEL[n](), as = (_, fn) => fn(), on = (x, y, r, sx, sy, fn) => { g.save(); g.translate(x, y); if (r) g.rotate(r * .0174533); if (sx !== 1 || sy !== 1) g.scale(sx, sy); fn(); g.restore(); };
const closed = (d, w = 3.8) => line(d, INKP, w, { closed: 1, t0: .5, t1: .5 });
const part = (d, c, sh, o = {}) => { paint(d, c, { dir: o.dir ?? 80, bw: o.bw || 10, coat: o.coat ?? .8 }); inside(d, () => { if (sh) paint(sh, o.dark || dk(c, .3), { coat: .5, dir: 76 }); o.in && o.in(); }); if (o.line !== 0) closed(d, o.line); };
const TAN = mix(T.earth, T.yellow, .4), TAND = dk(TAN, .28), PAW = lt(T.white, .2);
function dogCels() {
  as('dog:', () => {
    cel('body', [-96, -140, 90, -28], () => part('-84,-112 -60,-130 -10,-124 40,-124 74,-112 82,-88 72,-62 44,-54 6,-48 -34,-42 -70,-46 -88,-74', TAN, '-90,-70! -40,-62 20,-70 60,-90 84,-120! 110,-120! 100,-20! -90,-20!', { bw: 12, in() { paint('-96,-90! -72,-92 -62,-66 -50,-40! -96,-36!', PAW, { coat: .4 }); } }));
    for (const f of ['', 'd']) cel('leg' + f, [-20, -12, 18, 72], () => { const c = f ? TAND : TAN; part('-12,-6! 0,-10 12,-6! 10,22 7,42 9,54 6,62 -8,64 -16,60 -12,50 -8,34', c, f ? null : '4,-12! 5,30 2,66! 30,66! 30,-12!', { line: 3.2, dark: TAND }); part('-10,46! 8,44! 9,54 6,62 -8,64 -16,60 -13,52', PAW, null, { line: 2.8 }); line('-9,57 -8,63', INKP, 1.8); line('-3,57 -2,63', INKP, 1.8); });
    cel('tail', [-26, -80, 20, 10], () => part('-7,4! -12,-24 -20,-46 -14,-68 2,-74 8,-62 0,-50 6,-28 9,4!', TAN, null, { line: 3.2 }));
    cel('sit', [-70, -150, 74, 10], () => { part('-34,-136! -44,-90 -46,-40 -40,0! 60,0! 66,-34 52,-74 30,-110 24,-138!', TAN, '20,-140! 26,-80 44,0! 90,0! 90,-140!', { bw: 12, in() { paint('-40,-120 -46,-60 -30,-20 -8,-10 0,-50 -12,-110', PAW, { coat: .3 }); } }); part('14,2! 6,-28 24,-52 50,-44 60,-12 56,2!', TAN, null, { line: 3.2 }); part('0,2! 2,-12 24,-14 34,2!', PAW, null, { line: 2.8 }); });
    cel('curl', [-112, -92, 104, 14], () => { part('-88,-4 -98,-30 -74,-60 -30,-80 24,-82 70,-64 92,-34 84,-6 40,4 -40,5', TAN, '-60,10! 0,-14 50,-20 76,-60 120,-60! 120,20! -60,20!', { bw: 14 }); part('28,-2 20,-24 34,-46 62,-46 80,-26 74,-4', TAN, null, { line: 3.2 }); part('76,2! 84,-18 70,-8 30,-4 -20,-8 -54,-4! -52,8 0,9 50,9', TAND, null, { line: 3 }); });
    cel('ear', [14, -72, 88, -8], () => part('22,-48! 44,-62 74,-44 80,-18! 58,-22 50,-24!', TAND, null)); cel('earup', [-66, -116, -14, -22], () => part('-22,-44! -34,-94 -46,-108! -60,-76 -56,-30!', TAN, null, { in: () => paint('-32,-46 -44,-92 -52,-60 -48,-40', mix(T.red, T.white, .4), { coat: 0 }) })); cel('earlow', [-88, -72, -14, -8], () => part('-22,-48! -44,-62 -74,-44 -80,-18! -58,-22 -50,-24!', TAN, null));
    cel('head', [-60, -70, 60, 74], () => { part('-34,-54 0,-62 34,-54 54,-26 52,2 36,24 32,52 14,66 -14,66 -32,52 -36,24 -52,2 -54,-26', TAN, '16,-70! 28,-30 24,0 30,30 14,70! 80,70! 80,-70!', { bw: 9, dark: TAND, in() { paint('-10,-64! -7,-20 -20,14 -30,40 -20,70! 24,70! 32,40 20,14 8,-20 9,-64!', PAW, { coat: .4 }); paint('9,-64! 8,-20 20,14 32,40 22,70! 8,70! 12,30 2,-10!', mix(PAW, T.grey, .6), { coat: 0 }); } }); part('-17,22 -10,15 10,15 18,22 11,34 0,38 -10,34', T.black, null, { coat: 0, line: 2 }); stroke('-8,20 0,19 7,20', mix(T.black, T.grey, .5), 3.4, { dry: .4 }); line('0,38 0,47 -16,54 -31,44', INKP, 4.4); line('0,47 16,54 31,44', INKP, 4.4); });
    cel('tongue', [-14, 42, 18, 92], () => { part('-8,48! 10,48! 13,72 4,86 -6,78', mix(T.red, T.white, .32), null, { line: 3 }); line('2,54 3,74', mix(T.red, T.black, .3), 2.4); });
    const E = [[-13, 0, 1], [-5.2, -11], [5.2, -11], [13, 0, 1], [5.2, 9.4], [-5.2, 9.4]];
    cel('eopen', [-20, -18, 20, 16], () => { paint(E, T.white, { coat: 0 }); inside(E, () => { dab(-2, 1, 9.5, 10, '#5a3416'); dab(-2, 1, 4.8, 5.2, '#0e0807'); }); line('-15,1 -5,-11 5,-11 15,0', INKP, 4.6); }, { relief: 0 }); cel('eshut', [-20, -12, 20, 16], () => line('-14,-2 0,7 14,-2', INKP, 5), { relief: 0 }); cel('ehappy', [-20, -14, 20, 12], () => line('-14,5 0,-7 14,5', INKP, 5), { relief: 0 });
    cel('brow', [-20, -10, 20, 10], () => line('-14,3 0,-5 14,1', INKP, 5), { relief: 0 });
  });
}
const DOG0 = { x: 0, y: 0, s: .5, st: 'stand', ph: 0, run: 0, hx: -84, hy: -146, hr: 0, eyes: 'open', tongue: 0, ear: 0, tail: 0, up: 0, rot: 0 };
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
