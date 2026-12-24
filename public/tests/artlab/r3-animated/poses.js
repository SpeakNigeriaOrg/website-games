// Every expression and action as a still, cut from the same rig at the moment it reads best.
'use strict';
const flatL = () => { for (const k of LOOSE) L[k].a = 0; };
const SHEET = [
  ['Waiting', 'goat and child at rest', {}, {}],
  ['Asking', 'a bleat, straight at you', { view: 'F', mouth: 'smile', eN: 'wide', nk: -4, hy: -12, hr: -9, jaw: .85, sq: 1.04, earN: 30, earF: 14, bN: 4, tail: 22 }, { mouth: 'smile', hr: 4 }],
  ['Looking at a plate', 'looks go round every plate in turn', { gx: .45, gy: 1, nk: 16, hy: 10, hr: 8, earN: 20, earF: -2, mouth: 'press' }, { gy: 1, gx: -.6, mouth: 'press', hr: 2 }],
  ['Watching it come', 'ears up, mouth already open', { nk: 0, hr: -12, hy: -10, jaw: .3, mouth: 'smile', eN: 'wide', eF: 'wide', sq: 1.05, tail: 24, earN: 32, earF: 26, gx: .6, gy: .8 }, { lean: -5, x: 0, hr: -4, mouth: 'press', bN: 2, bF: 2, nx: 350, ny: 306, hN: 'open' }, [200, 324, 2, .56]],
  ['Bite', 'stretch in, squash on contact', { nk: 25, hy: 26, hx: 6, hr: 13, hs: .88, jaw: 0, sq: .95, eN: 'squeeze', eF: 'squeeze', mouth: 'press', earN: 46, earF: 66 }, { lean: -5, x: 0, hr: -6, mouth: 'oh', bN: 6, bF: 6, nx: 350, ny: 306, hN: 'open' }, [190, 330, 1, .56], 1],
  ['Chewing', 'the jaw goes sideways, one eye shuts', { mouth: 'press', eN: 'happy', eF: 'half', jx: 8, jaw: .28, nk: 10, hr: -5, earN: 2 }, { lean: -5, x: 0, mouth: 'smile', hr: 6, nx: 350, ny: 306, hN: 'open' }, [190, 322, 0, .56], 1],
  ['Delight', 'both off the ground', { view: 'F', eN: 'happy', eF: 'happy', mouth: 'smile', y: -26, sq: 1.1, nk: -6, hy: -10, hr: -14, jaw: .6, earN: 48, earF: 26, tail: 40, hoof: 34 }, { y: -14, lean: -5, hr: -10, mouth: 'beam', eN: 'happy', eF: 'happy', nx: 340, ny: 118, bendN: -.6, bN: 5, bF: 5, hN: 'fist', fx: 246, fy: 292, hF: 'fist' }],
  ['Licking its nose', 'after a good one', { eN: 'half', eF: 'half', jaw: .1, tongue: -1, hr: -4 }, { mouth: 'smile', hr: 3 }],
  ['Nuzzle', 'the other thank-you; the child laughs', { eN: 'happy', eF: 'happy', mouth: 'smile', nk: 36, hx: 28, hy: -14, hr: -21, x: 10, lean: 4, earN: -30, earF: -8, tail: 34 }, { lean: 6, x: -4, hr: 15, mouth: 'beam', eN: 'happy', eF: 'happy', fx: 214, fy: 214, rF: 200, nx: 326, ny: 316, hN: 'flat' }],
  ['Sniffing', 'not sure about this', { nk: 22, hx: 2, hy: 12, hr: 12, mouth: 'neutral', eN: 'half', eF: 'half', gx: .5, gy: .9, earN: 14, earF: 62 }, { lean: -5, x: 0, hr: -4, mouth: 'press', bN: 5, bF: 2, nx: 350, ny: 306, hN: 'open' }, [196, 330, 2, .56]],
  ['The penny drops', 'a held frame, nothing moves', { view: 'F', eN: 'wide', eF: 'wide', mouth: 'press', nk: 14, hy: 2, hx: -6, earN: 4, earF: 38, bN: 6, bF: 6 }, { lean: -5, x: 0, hr: -4, mouth: 'press', eN: 'wide', eF: 'wide', bN: 5, bF: 5, nx: 350, ny: 306, hN: 'open' }, [196, 330, 2, .56]],
  ['Disgust', 'lip up, tongue out: goats really do this', { mouth: 'curl', eN: 'squeeze', eF: 'squeeze', jaw: .55, tongue: 1, nk: 0, hx: -8, hy: -8, hr: -24, sq: 1.05, earN: -30, earF: 34 }, { lean: 7, x: -2, hr: 13, y: -7, hy: 5, mouth: 'wince', eN: 'squeeze', eF: 'half', bN: -3, bF: 3, brN: -12, brF: 14, nx: 318, ny: 296, hN: 'open', rN: -150, gx: -.8 }, [200, 330, 2, .56]],
  ['Refusing', 'turns away and pushes the plate with a hoof', { view: 'L', mouth: 'press', eN: 'happy', eF: 'happy', nk: -10, hx: -4, hy: -8, hr: 16, earN: 26, earF: 4, hoof: 16, hoofx: 18 }, { lean: 5, x: -2, hr: 9, y: -7, hy: 5, mouth: 'glum', eN: 'wide', eF: 'wide', bN: 5, bF: 6, brN: 16, brF: -16, nx: 318, ny: 296, hN: 'open', rN: -150, gx: -.8 }, [212, 338, 2, .66]],
  ['One eye back', 'to see whether it worked', { view: 'L', mouth: 'press', eN: 'half', eF: 'open', nk: -10, hx: -4, hy: -8, hr: 16, earN: 26, earF: 4, gx: .95, gy: .3, bN: 4 }, { lean: 2, hr: -13, y: -5, hy: 3, mouth: 'press', bN: 7, bF: 2, nx: 346, ny: 286, hN: 'up', rN: -20, fx: 232, fy: 318, hF: 'up', rF: 200, gx: 0, gy: 0 }],
  ['The stare', 'the second kind of no', { view: 'F', eN: 'half', eF: 'half', mouth: 'neutral', nk: 6, earN: -6, earF: -6 }, { lean: 3, hr: 9, y: -3, hy: 3, mouth: 'puff', eN: 'half', eF: 'open', bN: -1, bF: 7, brN: -6, gx: -1, gy: -.1 }, [200, 326, 2, .56]],
  ['Raspberry', 'and the child gets the giggles', { view: 'F', mouth: 'curl', tongue: 1.15, jaw: .3, eN: 'squeeze', eF: 'squeeze', hy: 6, hr: 7, nk: 6, earN: 20, earF: -20 }, { lean: -3, hr: 8, y: 5, mouth: 'smile', eN: 'happy', eF: 'happy', nx: 279, ny: 232, hN: 'flat', rN: 190, bendN: 1 }],
  ['Tapping a hoof', 'nobody has fed it for a while', { view: 'F', eN: 'half', eF: 'half', hr: 6, nk: 8, hoof: 20 }, { mouth: 'calm', gx: .2, gy: 1, hr: 10 }],
  ['Drooping', 'hungry', { view: 'F', eN: 'half', eF: 'half', brN: -14, brF: 14, nk: 18, hy: 22, hr: 9, sq: .94, earN: -44, earF: -50, mouth: 'press' }, { hr: 9, bN: 4, bF: 4, brN: 10, brF: -10, mouth: 'calm', gx: -.8 }],
  ['Full', 'chin on the table', { view: 'F', eN: 'happy', eF: 'half', mouth: 'smile', nk: 10, hy: 54, hr: 5, sq: .9, earN: -30, earF: -36 }, { lean: -3, hr: 8, mouth: 'smile', eN: 'happy', eF: 'happy', nx: 279, ny: 232, hN: 'flat', rN: 190, bendN: 1 }],
  ['Burp', 'five plates later', { view: 'F', jaw: .8, hy: 28, eN: 'shut', eF: 'shut', earN: 44, earF: 44, hs: 1.05, mouth: 'press', nk: 10 }, { lean: 5, hr: 8, mouth: 'oh', eN: 'wide', eF: 'wide', bN: 6, bF: 6, nx: 340, ny: 270, hN: 'open' }]
];
const DP = Math.min(2, devicePixelRatio || 1), CW = Math.max(158, Math.min(236, (innerWidth - 24) / Math.max(2, Math.floor((innerWidth - 12) / 216)) - 12)), sc = CW / 360;
CHILD = +(new URLSearchParams(location.search).get('child') ?? 3); PX = sc * DP; goatCels(); childCels(); foodCels(sc * DP * 1.3);
const wallC = [mix(mix(T.green, T.blue, .5), T.white, .5), mix(mix(T.white, T.grey, .55), T.earth, .1), lt(T.yellow, .35), mix(T.earth, T.white, .3)];
const root = document.getElementById('sheet');
SHEET.forEach(([name, sub, gp, cp, pl], i) => {
  const f = document.createElement('figure'), c = document.createElement('canvas'), h = 396; c.width = CW * DP; c.height = h * sc * DP; c.style.width = CW + 'px'; f.append(c); const cap = document.createElement('figcaption'); cap.innerHTML = `<b>${i + 1}. ${name}</b> ${sub}`; f.append(cap); root.append(f);
  use(c.getContext('2d', { willReadFrequently: true })); reseed(i * 91 + 5); g.setTransform(sc * DP, 0, 0, sc * DP, 0, 0); paint([[-5, -5, 1], [365, -5, 1], [365, 380, 1], [-5, 380, 1]], wallC[(i + (i / 4 | 0)) % 4], { dir: 86, bw: 26, coat: 1.2 }); paint([[-5, 370, 1], [365, 371, 1], [365, 420, 1], [-5, 420, 1]], mix(mix(T.earth, T.grey, .38), T.black, .12), { dir: 1, bw: 12 }); line([[-5, 369], [180, 370], [365, 369]], '#1b1210', 5, { even: 1 });
  flatL(); G.p = { ...GOAT0, ...gp }; C.p = { ...CHILD0, ...cp }; held = null; plates = [];
  if (pl) { held = { food: ['buredi_bread', 'isu_yam', 'osan_orange', 'ibepe_papaya', 'amala_amala'][i % 5], x: pl[0], y: pl[1], n: pl[2], s: 1, k: pl[3], r: -7 }; plates = [held]; Object.assign(C.p, { fx: pl[0] + 66, fy: pl[1] - 3, hF: 'grip', rF: 180 }); }
  drawFrame(372, 124, [0, 0]);
});
window.DONE = Math.round(performance.now());
