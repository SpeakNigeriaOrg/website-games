/* cast.js: the character sheet. Wide on a desk, stacked on a phone. */
'use strict';
(() => {
  const el = document.getElementById('k'), C2 = { d: 20, b: 22, sa: .3, wash: .22, ra: .9, rw: 2, rb: 1.1 };
  const person = (c, x, y, s, B, Hd, J, h = 780) => { soft(c, blob([[x - 60 * s, y - 8 * s], [x + 40 * s, y - 12 * s], [x + 260 * s, y + 52 * s], [x + 90 * s, y + 66 * s]]), 'rgba(74,30,90,.38)', 7 * s); soft(c, ell(x, y, 66 * s, 9 * s), 'rgba(50,16,70,.6)', 5 * s); at(c, x, y, 0, s, s, g => lit(g, [-250, -h, 500, h + 40], z => { B(z, J); Hd(z, J); }, C2)); };
  const bust = (c, x, y, s, f, col) => { c.save(); const p = ell(x, y, 92 * s, 92 * s); fillp(c, p, col); inner(c, p, 'rgba(60,24,90,.35)', 14 * s, -9 * s, -8 * s); c.beginPath(); c.rect(x - 200 * s, y - 220 * s, 400 * s, 220 * s); c.ellipse(x, y, 92 * s, 92 * s, 0, 0, Math.PI); c.clip(); const J = { ...KID.wave, hands: [['relaxed', 3.2, -1], ['relaxed', 3.1, 1]], el: [[-52, -190], [52, -190]], wr: [[-56, -140], [56, -140]], face: f, tilt: f.tilt || 0 }; at(c, x, y + 286 * s, 0, s, s, g => lit(g, [-160, -500, 320, 520], z => { kidBody(z, J); kidHead(z, J); }, C2)); c.restore(); };
  const EX = [[{ mouth: 'grin', eye: 'open', brow: [6, 8], tilt: -.05, yaw: -.08 }, '#f3a65a'], [{ mouth: 'o', open: 1.2, brow: [15, 16], iris: 14.5, yaw: .05 }, '#6fb3b0'], [{ mouth: 'sad', open: .8, brow: [14, -9], gaze: [-.1, .75], pitch: .1, tilt: .09 }, '#8f9cc8'], [{ mouth: 'think', gaze: [.85, -.85], brow: [2, 13], yaw: .2, pitch: -.08, tilt: -.08 }, '#e58f7c']];
  function paint(W, H, lay) {
    const D = Math.min(devicePixelRatio || 1, 2) * Math.min(1, el.clientWidth / W || 1); el.width = W * D; el.height = H * D; el.style.aspectRatio = W + '/' + H; const c = el.getContext('2d'); c.scale(D, D);
    c.fillStyle = lin(c, 0, 0, W, H, '#ffe3b4', '#f4c795', '#dfa48c'); c.fillRect(0, 0, W, H); c.fillStyle = rad(c, W * .15, 0, Math.max(W, H) * .7, 'rgba(255,248,214,.85)', 'rgba(255,230,170,0)'); c.fillRect(0, 0, W, H); dry(c, 0, 0, W, H, '#fff6dc', .1, 60, 2, -.5, .3);
    lay(c); grain(c, .2);
  }
  const floor = (c, y, W, h) => { fillp(c, blob([[-40, y - 26, 1], [W * .3, y - 34], [W * .7, y - 26], [W + 40, y - 34, 1], [W + 40, y + h, 1], [-40, y + h, 1]]), lin(c, 0, y - 30, 0, y + h, 'rgba(178,104,112,.55)', 'rgba(178,104,112,0)')); };
  const wide = c => {
    floor(c, 590, 1600, 70); floor(c, 1100, 1600, 70);
    person(c, 175, 590, .78, granBody, granHead, GRAN.stand); person(c, 440, 596, .78, dadBody, dadHead, DAD.stand); person(c, 720, 590, .78, traderBody, traderHead, TRADER.stand); person(c, 950, 596, .78, kidBody, kidHead, KID.front);
    EX.forEach((e, i) => bust(c, 1200 + (i % 2) * 266, 340 + (i >> 1) * 470, 1.26, e[0], e[1]));
    person(c, 170, 1100, .95, kidBody, kidHead, KID.wave); football(c, 700, 1084, 26, .3); person(c, 520, 1100, .95, kidBody, kidHead, KID.run); person(c, 880, 1092, 1.08, kidBody, kidHead, KID.eat);
  };
  const tall = c => {
    floor(c, 520, 860, 60); person(c, 165, 520, .67, granBody, granHead, GRAN.stand); person(c, 420, 526, .67, dadBody, dadHead, DAD.stand); person(c, 690, 520, .67, traderBody, traderHead, TRADER.stand);
    floor(c, 1045, 860, 60); person(c, 205, 1045, .93, kidBody, kidHead, KID.front); person(c, 600, 1045, .93, kidBody, kidHead, KID.wave);
    floor(c, 1560, 860, 60); football(c, 420, 1550, 24, .3); person(c, 215, 1562, .92, kidBody, kidHead, KID.run); person(c, 640, 1554, 1.0, kidBody, kidHead, KID.eat);
    EX.forEach((e, i) => bust(c, 230 + (i % 2) * 400, 1880 + (i >> 1) * 460, 1.5, e[0], e[1]));
  };
  innerWidth < 760 ? paint(860, 2520, tall) : paint(1600, 1160, wide);
})();
