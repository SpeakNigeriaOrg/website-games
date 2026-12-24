// The sitting room: a wall, an open door on the yard, a fan, an armchair, a mat with a pillow. x runs 0 to 360 whatever the screen; b is the bottom.
'use strict';
const WALL = mix(lt(T.earth, .62), lt(T.yellow, .6), .5), DOOR = [246, 340, 236]; // the opening: left, right, height above the floor line
const FLOOR = 150; // the floor's depth on the picture
function paintRoom(x0, x1, H, S) { // the room from x0 to x1, painted at S
  const c = cvs(x1 - x0, H, S), fl = H - FLOOR, w = x1 - x0 + 8, tile = mix(T.earth, T.white, .42), [l, r, h] = DOOR; g.translate(-x0, 0);
  reseed(12); paint(rect(x0 - 4, -4, w, fl + 8), WALL, { dir: 86, bw: 14, coat: .8 });
  reseed(8); R(x0 - 4, fl - 74, w, 74, lt(T.green, .5), { dir: 3, bw: 14, coat: 1 }); R(x0 - 4, fl - 78, w, 7, T.green, { dir: 1 }); line([[x0 - 4, fl - 78], [x1 + 4, fl - 78]], T.black, 1.6, { even: 1 });
  paint(rect(x0 - 4, fl, w, FLOOR + 8), tile, { dir: 1, bw: 9, coat: 1.2 }); // terrazzo
  for (let i = 0; i < w * .6; i++) dab(rr(x0, x1), fl + 4 + rnd() * rnd() * FLOOR * 1.6, 1.6, .9, [T.white, dk(T.earth, .4), T.green, T.yellow][i % 4]);
  line([[x0 - 4, fl], [x1 + 4, fl]], T.black, 2.2, { even: 1 });
  // through the door: sky, a painted fence, a hibiscus hedge, the paved yard
  const yard = rect(l, fl - h, r - l, h + 1); inside(yard, () => { R(l - 4, fl - h - 4, r - l + 8, h, mix(T.blue, T.white, .72), { dir: 3 }); R(l - 4, fl - 120, r - l + 8, 70, lt(T.yellow, .4), { dir: 2 }); R(l - 4, fl - 126, r - l + 8, 8, T.white); line([[l, fl - 118], [r, fl - 118]], T.black, 1.4);
    for (let i = 0; i < 46; i++) dab(rr(l, r), rr(fl - 78, fl - 34), 9, 6, i % 3 ? T.green : lt(T.green, .22)); for (let i = 0; i < 11; i++) dab(rr(l, r), rr(fl - 76, fl - 42), 3.4, 3, T.red); R(l - 4, fl - 36, r - l + 8, 44, lt(T.grey, .3), { dir: 1 }); line([[l, fl - 36], [r, fl - 36]], T.black, 1.4); line([[l, fl - 16], [r, fl - 17]], dk(T.grey, .3), 1.4); });
  for (const [x, y, a, b] of [[l - 9, fl - h - 9, 10, h + 9], [r, fl - h - 9, 10, h + 9], [l - 9, fl - h - 9, r - l + 19, 10]]) { R(x, y, a, b, T.white, { k: .3 }); line(rect(x, y, a, b), T.black, 1.8, { closed: 1, even: 1 }); }
  // a standing fan
  const fx = 212, fy = fl + 12; line([[fx, fy - 4], [fx, fy - 118]], dk(T.grey, .45), 4, { even: 1 }); paint([[fx - 19, fy, 1], [fx - 12, fy - 8], [fx + 12, fy - 8], [fx + 19, fy, 1]], dk(T.grey, .4)); dab(fx, fy - 134, 25, 25, lt(T.grey, .3)); for (let i = 0; i < 4; i++) dab(fx + Math.cos(i * 1.57 + .5) * 11, fy - 134 + Math.sin(i * 1.57 + .5) * 11, 11, 6, T.blue, i * 90 + 28); for (const q of [25, 17]) line(Array.from({ length: 12 }, (_, i) => [fx + Math.cos(i * .5236) * q, fy - 134 + Math.sin(i * .5236) * q]), T.black, q > 20 ? 2 : 1, { closed: 1, even: 1 }); dab(fx, fy - 134, 5, 5, T.black);
  // the mat, and a pillow at its left end
  const m = H - 74, M = [[24, m, 1], [330, m, 1], [348, H - 16, 1], [6, H - 16, 1]]; reseed(4); paint(M, mix(T.red, T.earth, .3), { dir: 1, bw: 5 }); inside(M, () => { for (let i = 0; i < 4; i++) line([[-4, m + 9 + i * 13], [360, m + 9 + i * 13]], i % 2 ? T.white : T.yellow, 3, { even: 1 }); }); line(M, T.black, 2.2, { closed: 1 });
  const P = [[14, H - 84], [52, H - 88], [92, H - 84], [96, H - 54], [90, H - 28], [52, H - 24], [12, H - 28], [9, H - 54]]; paint(P, T.white, { dir: 4, bw: 7 }); inside(P, () => { for (const x of [28, 76]) line([[x, H - 90], [x - 2, H - 20]], T.blue, 3, { even: 1 }); }); line(P, T.black, 2.2, { closed: 1 });
  rough(c, S, 1); return c;
}
function paintChair(S) { // armchair, front legs standing on 0,0 of a 150 x 175 cut-out (75,165)
  const c = cvs(150, 175, S), v = mix(T.green, T.blue, .25), wood = dk(T.earth, .35); g.translate(75, 165); reseed(21);
  for (const x of [-52, 44]) { R(x, -18, 8, 18, wood); line(rect(x, -18, 8, 18), T.black, 1.6, { closed: 1 }); }
  wear('-50,-30! -52,-110 -44,-146 0,-154 44,-146 52,-110 50,-30!', v, { sh: '20,-160! 14,-90 24,-20! 70,-20! 70,-160!', line: 2.6 }); for (const x of [-18, 18]) dab(x, -112, 3, 3, dk(v, .5));
  wear('-44,-66! 44,-66! 48,-46 46,-36! -46,-36! -48,-46', lt(v, .16), { line: 2.4 }); wear('-46,-38! 46,-38! 46,-16! -46,-16!', v, { line: 2.4 });
  for (const s of [-1, 1]) wear([[s * 42, -14, 1], [s * 42, -78], [s * 50, -88], [s * 63, -86], [s * 67, -74], [s * 64, -14, 1]], v, { line: 2.6 });
  rough(c, S, .8); return c;
}
