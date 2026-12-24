// The six panels: what is behind, who stands where, and what a balloon's words make happen. Every panel is 360 by 300.
// f: where the soles are (children) or the neck is (Grandma, the aunt). flip: facing right. then: what changes once the words have been said.
'use strict';
const PW = 360, PH = 300, YARD = mix(lt(T.yellow, .5), T.white, .25), DADO = mix(T.red, T.earth, .45);
const slab = (x, y, w, h, c, o) => paint(rect(x, y, w, h, 0), c, o);
function wallAndFloor(floor, c = YARD) {
  slab(-6, -6, 372, floor + 8, c, { dir: 86, bw: 18, coat: 1.2 }); slab(-6, floor - 34, 372, 36, DADO, { dir: 1, bw: 8 }); line([[0, floor - 34], [180, floor - 35], [360, floor - 34]], T.black, 1.6, { even: 1 });
  slab(-6, floor, 372, 310 - floor, lt(T.grey, .35), { dir: 1, bw: 8 }); line([[0, floor], [180, floor + 1], [360, floor]], T.black, 2, { even: 1 });
  for (let x = -60; x < 460; x += 62) line([[180 + (x - 180) * .9, floor + 2], [180 + (x - 180) * 1.25, 302]], dk(T.grey, .2), 1.3, { even: 1 });
}
function louvres(x, y, w, h) { // glass blades in a painted frame, curtain behind
  slab(x, y, w, h, mix(T.blue, T.grey, .55), { coat: .4 }); 
  for (let i = 0; i < 6; i++) { const Y = y + 4 + i * (h - 4) / 6; slab(x, Y, w, h / 6 - 5, lt(mix(T.blue, T.grey, .6), .35), { coat: .3, dir: 2 }); line([[x, Y + h / 6 - 5], [x + w, Y + h / 6 - 5]], mix(T.blue, T.black, .2), 1.2, { even: 1 }); }
  line(rect(x, y, w, h), T.white, 7, { closed: 1, even: 1 }); line(rect(x - 4, y - 4, w + 8, h + 8), T.black, 1.8, { closed: 1, even: 1 });
}
function croton(x, y, z) { at(x, y, z, 0, () => { // a clipped croton in a glazed pot
  const C = [lt(T.green, .12), T.yellow, lt(T.green, .25), mix(T.red, T.yellow, .35)];
  for (let i = 0; i < 17; i++) { const a = -2.75 + (i * 7 % 17) / 16 * 2.35, l = rr(38, 64), c = Math.cos(a), s = Math.sin(a), X = c * l, Y = -34 + s * l, D = [[c * 6, -34, 1], [c * l * .5 - s * 8, -34 + s * l * .5 + c * 8], [X, Y, 1], [c * l * .5 + s * 8, -34 + s * l * .5 - c * 8]]; paint(D, C[i % 4], { coat: 0 }); line(D, T.black, 1.5, { closed: 1 }); line([[c * 8, -34 + s * 6], [X * .9, -34 + s * l * .9]], dk(C[i % 4], .35), 1.2); }
  const P = '-22,-38! 22,-38! 16,0! -16,0!'; paint(P, T.blue, { coat: .6 }); line('-19,-24! 19,-24!', T.white, 3, { even: 1 }); line(P, T.black, 2, { closed: 1 }); }); }
function backcloth(x, y, w, h) { // the photographer's painted cloth: far bank, lake, balustrade
  const SKY = lt(mix(T.blue, T.grey, .72), .42), b = y + h, hz = b - h * .4, C = [[x, y, 1], [x + w * .5, y + 3], [x + w, y, 1], [x + w + 2, b - 40], [x + w, b, 1], [x + w * .5, b + 2], [x, b, 1], [x - 2, b - 50]]; paint(C, SKY, { dir: 3, bw: 16 });
  inside(C, () => {
    for (const [u, v, k] of [[.18, .22, 34], [.8, .3, 40]]) { const X = x + w * u, Y = y + h * v; paint([[X - k, Y], [X - k * .3, Y - 9], [X + k * .5, Y - 7], [X + k, Y + 3], [X, Y + 6]], lt(SKY, .5), { coat: .5, dir: 2 }); }
    paint([[x - 5, hz + 4, 1], [x - 5, hz - 13, 1], [x + w * .2, hz - 22], [x + w * .42, hz - 9], [x + w * .7, hz - 19], [x + w + 5, hz - 10, 1], [x + w + 5, hz + 4, 1]], mix(T.green, SKY, .45), { coat: .8, dir: 88, bw: 6 });
    const lake = mix(T.blue, T.white, .38), st = lt(T.grey, .45), y0 = b - 32; slab(x - 5, hz, w + 10, h * .45, lake, { dir: 1, bw: 6 }); for (let i = 0; i < 14; i++) { const X = rr(x, x + w), Y = rr(hz + 4, b - 34); line([[X, Y], [X + 9, Y - 1.4], [X + 20, Y]], lt(lake, .5), 1.6); }
    for (let X = x + 10; X < x + w; X += 20) { const D = [[X - 5, y0 + 5, 1], [X - 3, y0 + 10], [X - 7, y0 + 18], [X - 3, y0 + 27, 1], [X + 3, y0 + 27, 1], [X + 7, y0 + 18], [X + 3, y0 + 10], [X + 5, y0 + 5, 1]]; paint(D, st, { coat: 0 }); line(D, dk(st, .55), 1.3, { closed: 1 }); }
    for (const Y of [y0 - 2, b - 7]) { slab(x - 5, Y, w + 10, 8, st, { dir: 1, coat: .4 }); line([[x, Y + 8], [x + w, Y + 8]], dk(st, .55), 1.5, { even: 1 }); }
  });
  line(C, T.black, 2.2, { closed: 1, t0: .7, t1: .7 }); line([[x - 8, y], [x + w * .5, y + 1], [x + w + 8, y]], dk(T.earth, .45), 5, { even: 1 });
}
// the aunt is on the screen only: the seated woman's face, with her own colouring
WHO.aunt = { ...WHO.mum, name: 'Your aunt', k: ['#6b412c', '#48291c', '#21120d', '#95664a'] };
const PHONE = [26, 96, 108, 172];
function phone(p) { // held up, screen to us: she sees a sleeve, and so do we, in the small picture in the corner
  const [x, y, w, h] = PHONE; g.fillStyle = T.black; g.beginPath(); g.roundRect(x - 7, y - 10, w + 14, h + 24, 13); g.fill(); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  slab(x, y, w, h, lt(T.green, .4), { dir: 86 }); slab(x, y + 6, 30, 90, lt(T.yellow, .4), { coat: .5 });
  on(x + w * .42, y + 112, 0, .7, .7, () => drawPerson('aunt', { mouth: p.mouth, hr: p.hr, gx: .3, L: { plait: { a: 0 } } }));
  const X = x + w - 44; slab(X, y + 6, 38, 50, YARD, { coat: .3 }); const J = mix(T.red, T.black, .3); paint([[X + 10, y + 6, 1], [X + 38, y + 6, 1], [X + 38, y + 56, 1], [X + 19, y + 56, 1]], J, { coat: .4 }); line([[X + 10, y + 6], [X + 19, y + 56]], T.black, 2); line([[X + 27, y + 6], [X + 31, y + 56]], dk(J, .5), 1.6); line(rect(X, y + 6, 38, 50), T.white, 2.4, { closed: 1, even: 1 });
  g.restore(); line([[x + w * .36, y + h + 7], [x + w * .64, y + h + 7]], T.grey, 2.6, { even: 1 });
}
const PANELS = [
  { bg() { wallAndFloor(214); louvres(62, 92, 58, 62); slab(196, 22, 170, 290, lt(T.yellow, .72), { coat: .6 }); slab(184, 12, 190, 14, T.green, { dir: 1 }); slab(184, 12, 14, 296, T.green); line([[198, 302], [198, 26, 1], [364, 26]], T.black, 2); line([[184, 302], [184, 12, 1], [364, 12]], T.black, 2.2); croton(160, 246, .72); },
    who: [{ n: 'd', x: 28, f: 252, s: .28, flip: 1 }, { n: 'you', x: 64, f: 258, s: .28, flip: 1 }, { n: 'b', x: 98, f: 252, s: .28, flip: 1 }, { n: 'a', x: 130, f: 260, s: .28, flip: 1 }, { n: 'gran', x: 278, f: 174, s: .82, mouth: 'calm', then: { mouth: 'smile' } }],
    speaker: 'gran', after: { hop: 1 }, box: [6, 10], tip: [214, 108] },
  { bg() { wallAndFloor(262); louvres(262, 66, 74, 72); croton(338, 284, .8); },
    who: [{ n: 'd', x: 66, f: 284, s: .44, mouth: 'smile', then: { x: 306, mouth: 'press', gx: -.6 } }, { n: 'a', x: 142, f: 284, s: .44, eN: 'half', eF: 'half', mouth: 'press', then: { x: 66, mouth: 'smile', eN: 'open', eF: 'open' } }, { n: 'b', x: 216, f: 284, s: .44, then: { x: 142 } }, { n: 'you', x: 290, f: 284, s: .44, then: { x: 216 } }],
    speaker: 'a', box: [118, 3] },
  { bg() { wallAndFloor(330, lt(mix(T.green, T.grey, .6), .5)); louvres(22, 26, 86, 78); },
    who: [{ n: 'b', x: 152, f: 420, s: .82, flip: 1, then: { mouth: 'smile' } }, { n: 'a', x: 64, f: 420, s: .82, flip: 1, then: { mouth: 'smile' } }, { n: 'you', x: 288, f: 424, s: .82 }],
    speaker: 'you', box: [186, 8] },
  { bg() { wallAndFloor(340); croton(346, 316, 1); },
    who: [{ n: 'd', x: 312, f: 438, s: .82, then: { mouth: 'smile' } }, { n: 'you', x: 208, f: 432, s: .82, stand: { fx: -102, fy: 72, hF: 'grip' } }], phone: 1,
    speaker: 'you', box: [12, 6] },
  { bg() { wallAndFloor(262); backcloth(18, 12, 300, 246); },
    who: [{ n: 'a', x: 62, f: 284, s: .46, then: { mouth: 'smile', tall: 1.14 } }, { n: 'b', x: 136, f: 284, s: .46 }, { n: 'you', x: 216, f: 284, s: .46, then: { mouth: 'smile' } }, { n: 'd', x: 306, f: 284, s: .46 }],
    speaker: 'you', box: [92, 6] },
  { bg() { backcloth(-8, -6, 376, 312); }, flash: 1,
    who: [{ n: 'd', x: 306, f: 448, s: .72, mouth: 'smile', then: { mouth: 'beam', eN: 'happy', eF: 'happy' } }, { n: 'b', x: 58, f: 444, s: .72, mouth: 'smile', flip: 1, then: { mouth: 'beam' } }, { n: 'you', x: 222, f: 448, s: .74, mouth: 'smile', then: { mouth: 'beam', eN: 'happy', eF: 'happy' } }, { n: 'a', x: 140, f: 468, s: .82, mouth: 'smile', then: { mouth: 'beam' } }],
    speaker: 'a', box: [8, 5], tip: [138, 142] }
];
