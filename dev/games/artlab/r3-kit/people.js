import { lay } from './cloth.js';
import { T, mix, dk, lt, paint, line, stroke, dab, inside, at, rect, warped, px, solid, flat, rr, box, g } from './brush.js';
// Heads. Unit: 200 from chin (y=0) to crown (y=-200). All look to the viewer's left; flip to turn.
// skin = [light side, dark side, line, highlight]
export const SK = {
  deep: ['#6e4630', '#452a20', '#231512', '#9a6a48'], warm: ['#8d5835', '#5d3623', '#2b1812', '#ba8152'],
  ochre: ['#a96f3b', '#74462a', '#301b13', '#d29c5c'], red: ['#7f4a31', '#523023', '#28160f', '#ad7450'],
  dark: ['#54362a', '#35211b', '#1a100e', '#805640']
};
// a child's head: brain case large, features low and small, jaw short
export const KID = (x, y) => { const e = -84; const t = y > -103 ? -y / 103 * e : e + (y + 103) * (204 + e) / 105; const m = y > -103 ? 1 - .1 * (1 + y / 103) : 1 + .06 * Math.min(1, (-103 - y) / 60); return [x * m + 1, t]; };
const S = a => a.map(p => p.length > 2 ? p : [p[0], p[1]]);

export function face34(o) {
  const k = o.skin, jw = o.jaw || 0, ck = o.cheek || 0, cl = o.chin || 0, br = o.brow || 0, fl = !o.back;
  const soc = mix(k[0], k[1], o.young ? .25 : .68);
  const face = S([[-46, -176], [-62, -152], [-67 - br, -118], [-61, -101], [-67 - ck, -80], [-63 - ck, -54], [-53 - jw * .5, -28], [-40 - jw * .3, -7 + cl], [-17, 2 + cl], [14, -5 + cl], [42 + jw, -32], [59 + jw * .7, -66], [66, -100], [68, -140], [42, -184], [0, -197]]);
  // ear first, then the block of the face
  if (!o.noear) { paint(S([[56, -106], [66, -118], [80, -114], [82, -96], [74, -74], [62, -62], [56, -70]]), fl ? k[1] : k[0], { coat: .5 }); line(S([[62, -104], [72, -110], [76, -98], [68, -82], [64, -76]]), k[2], 2.6); }
  paint(face, k[0], { dir: 75, bw: 9 });
  inside(face, () => {
    const sh = fl ? S([[30, -200, 1], [24, -168], [34, -134], [22, -112], [38 + ck * .4, -88], [30, -64], [12, -46], [20, -26], [4, -9 + cl], [-16, -6 + cl], [-30, 6 + cl, 1], [40, 20 + cl, 1], [120, -20, 1], [110, -210, 1]])
      : S([[-70, -200, 1], [-46, -166], [-50, -126], [-28, -108], [-42, -86], [-30, -60], [-46, -44], [-36, -20], [-28, 6 + cl], [-90, 30, 1], [-110, -200, 1]]);
    paint(sh, k[1], { dir: 70, bw: 8 });
    // sockets: one flat dark patch each, no blending
    paint(S([[-12, -116], [6, -122], [26, -114], [28, -100], [18, -92], [-4, -92], [-14, -100]]), soc, { coat: 0 });
    paint(S([[-62, -116], [-46, -120], [-34, -114], [-36, -98], [-52, -92], [-64, -98]]), soc, { coat: 0 });
    if (o.old) { line(S([[-12, -88], [2, -82], [22, -86]]), k[2], 2.2); line(S([[-34, -90], [-46, -86], [-58, -90]]), k[2], 2); }
  });
  const nw = o.nose || 0, ny = o.nosey || 0;
  // nose: dark flank, broad base in line, one highlight stroke
  paint(S([[-30, -106], [-24, -86], [-10, -76 + ny], [-2 + nw, -66 + ny], [-8 + nw, -55 + ny], [-24, -52 + ny], [-40, -48 + ny], [-34, -62 + ny], [-34, -84]]), k[1], { coat: .4 });
  line(S([[-5 + nw, -77 + ny], [2 + nw, -66 + ny], [-6 + nw, -56 + ny], [-18, -57 + ny], [-28, -51 + ny], [-42, -51 + ny], [-50, -57 + ny], [-59 - nw * .6, -58 + ny], [-61 - nw * .6, -68 + ny]]), k[2], 3.8, { t0: .5, t1: .5 });
  dab(-17, -58 + ny, 6, 3, k[2], -12); dab(-49, -58 + ny, 4, 2.6, k[2], 14);
  line(S([[-41, -98], [-44, -82], [-46, -69 + ny]]), k[3], 6, { t0: .6 }); 
  // mouth
  const my = o.mouthy || 0, mw = o.mouth || 0, sm = o.smile || 0;
  const lipD = o.lipD || mix(k[1], T.red, .22), lipL = o.lipL || mix(k[0], T.red, .3);
  const mid = S([[-60 - mw * .5, -33 + my - sm], [-46, -33 + my], [-33, -31 + my + sm * .4], [-20, -33 + my + sm * .3], [10 + mw, -34 + my - sm * 1.4]]);
  paint(S([[-60 - mw * .5, -33 + my - sm], [-47, -41 + my], [-37, -44 + my], [-31, -42 + my], [-24, -44 + my], [-8, -40 + my], [10 + mw, -34 + my - sm * 1.4], [-20, -30 + my], [-40, -30 + my]]), lipD, { coat: 0 });
  paint(S([[-56 - mw * .5, -32 + my - sm * .7], [-40, -30 + my], [-20, -30 + my], [6 + mw, -33 + my - sm], [-8, -21 + my], [-26, -16 + my], [-44, -20 + my]]), lipL, { coat: 0 });
  if (o.teeth) { paint(S([[-52, -35 + my - sm * .6], [-34, -33 + my], [-14, -34 + my], [2 + mw, -36 + my - sm], [-14, -26 + my], [-34, -24 + my], [-48, -29 + my]]), T.white, { coat: 0 }); }
  line(mid, k[2], 3.6, { t0: .6, t1: .5 }); if (o.teeth) line(S([[-50, -30 + my], [-34, -24 + my], [-12, -26 + my], [4 + mw, -34 + my - sm]]), k[2], 2.4);
  line(S([[-44, -12 + my], [-30, -9 + my], [-14, -12 + my]]), k[2], 2.4);
  // eyes: small, lid heavy
  const lid = o.lid ?? 3, look = o.look || -3, dn = o.down || 0;
  const eye = (x, w, h, a) => at(x, -103, 1, a, () => { if (o.shut) { line(S([[-w - 1, -1], [-w * .4, 4], [w * .4, 5], [w + 3, 0]]), k[2], 5.4, { t0: .6, t1: .5 }); return; }
    const E = S([[-w, 1, 1], [-w * .4, -h], [w * .4, -h * .9], [w, 1, 1], [w * .3, h * .7], [-w * .4, h * .7]]);
    paint(E, mix(T.white, k[0], .28), { coat: 0 });
    inside(E, () => { dab(look * w / 14, dn, h * .98, h * 1.05, T.black); paint(rect(-w - 2, -h - 4, w * 2 + 4, 4 + lid), k[0], { coat: 0 }); });
    line(S([[-w - 1, 2], [-w * .4, -h + lid - 1], [w * .4, -h * .9 + lid - 1], [w + 3, 2]]), k[2], 4.4, { t0: .5, t1: .3 });
    line(S([[-w * .6, h * .8], [0, h * .9], [w * .8, h * .5]]), k[2], 1.6);
    if (o.old || lid > 3) line(S([[-w * .8, -h - 3], [0, -h - 6], [w * .9, -h - 2]]), k[2], 2);
  });
  eye(6, 16, 6.4, o.slant || 0); eye(-49, 11.5, 6, -(o.slant || 0));
  const bc = o.browcol || k[2], bw = o.browW || 7, ba = o.browA || 0;
  stroke(S([[-16, -121 - ba], [0, -129], [16, -128], [31, -119 + ba]]), bc, bw, { dry: .35, hair: 1.5 });
  stroke(S([[-35, -121 - ba], [-46, -128], [-61, -121 + ba]]), bc, bw * .85, { dry: .3, hair: 1.5 });
  // fold beside the nose, cheek mark, highlights as single strokes
  if (o.fold !== 0 && !o.young) { line(S([[4 + nw, -66], [16, -50], [20 + mw * .4, -32]]), k[2], 1.6 + (o.fold || 1.6)); }
  if (fl) { stroke(S([[-58, -156], [-40, -164], [-14, -164]]), k[3], o.hiW || 8, { dry: .5 }); stroke(S([[-60 - ck, -78], [-54, -70], [-44, -68]]), k[3], 5, { dry: .5 }); line(S([[-34, -5 + cl], [-24, -3 + cl]]), k[3], 4); }
  else { stroke(S([[8, -170], [30, -164], [46, -146]]), k[3], 8, { dry: .5 }); stroke(S([[20, -84], [32, -78], [44, -82]]), k[3], 6, { dry: .5 }); }
  if (o.old) { line(S([[-50, -146], [-24, -150], [8, -145]]), k[2], 2); line(S([[-46, -136], [-20, -139], [14, -134]]), k[2], 1.8); line(S([[32, -104], [44, -110]]), k[2], 2); line(S([[33, -99], [46, -99]]), k[2], 2); line(S([[34, -46], [30, -28], [16, -14]]), k[2], 2.4); }
  // contour, strong on the dark side, lost at the forehead
  line(S([[-62, -150], [-67 - br, -118], [-61, -101], [-67 - ck, -80], [-63 - ck, -54], [-53 - jw * .5, -28], [-40 - jw * .3, -7 + cl], [-17, 2 + cl], [14, -5 + cl], [42 + jw, -32], [59 + jw * .7, -66]]), k[2], 4, { t0: .3, t1: .6 });
}

// Profile, as on school walls. p shifts: bulge forehead, nose length, lips, chin
export function faceSide(o) {
  const k = o.skin, f = o.fore || 0, n = o.nose || 0, l = o.lip || 0, c = o.chin || 0, fl = !o.back;
  const prof = [[-44, -178], [-60 - f, -156], [-68 - f, -130], [-66 - f * .6, -110], [-60, -98], [-64, -88], [-74 - n * .6, -74], [-83 - n, -63], [-80 - n, -55], [-68, -51], [-69, -46], [-79 - l, -38], [-76 - l, -32], [-69, -30], [-75 - l, -23], [-72, -15], [-63, -12], [-64 - c, -4], [-56 - c, 4], [-42, 7]];
  const F = S([...prof, [-14, -4], [12, -20], [26, -44], [40, -80], [60, -120], [30, -190], [-10, -200]]);
  paint(F, k[0], { dir: 82, bw: 8 });
  inside(F, () => {
    paint(S(fl ? [[4, -200, 1], [-6, -150], [-10, -118], [4, -92], [-2 + (o.soft || 0), -70], [-8 + (o.soft || 0), -46], [-6, -28], [-30, -6], [-54, 12, 1], [90, 40, 1], [90, -200, 1]] : [[-100, -200, 1], [-48, -170], [-54, -128], [-44, -104], [-54, -80], [-48, -56], [-58, -40], [-50, -18], [-52, 14, 1], [-110, 20, 1]]), k[1], { dir: 78, bw: 7 });
    paint(S([[-62, -106], [-48, -112], [-34, -104], [-36, -92], [-50, -88], [-62, -92]]), mix(k[0], k[1], o.young ? .35 : 1), { coat: 0 });
  });
  // eye: a wedge
  if (o.shut) line(S([[-61, -100], [-54, -95], [-44, -95], [-35, -99]]), k[2], 5.4, { t0: .6 }); else {
  const E = S([[-60, -100], [-56, -106], [-46, -104], [-36, -97, 1], [-46, -94], [-56, -94]]);
  paint(E, mix(T.white, k[0], .22), { coat: 0 }); inside(E, () => dab(-55 + (o.look || 0), -100 + (o.up ? -1 : 0), 5, 6.4, T.black));
  line(S([[-61, -102], [-55, -107], [-45, -105], [-33, -96]]), k[2], 4.2, { t0: .5, t1: .3 }); line(S([[-57, -93], [-46, -93]]), k[2], 1.8); }
  stroke(S([[-66 - f * .5, -121], [-54, -127], [-32, -120]]), k[2], o.browW || 5, { dry: .3 });
  // nostril and wing, lips
  line(S([[-60, -68], [-54, -62], [-58, -53], [-68, -52]]), k[2], 3); dab(-70, -56, 5, 2.4, k[2], -8);
  paint(S([[-69, -46], [-79 - l, -38], [-76 - l, -32], [-69, -30], [-46, -29], [-58, -37]]), mix(k[1], T.red, .22), { coat: 0 });
  paint(S([[-69, -30], [-75 - l, -23], [-71, -16], [-60, -19], [-47, -29]]), mix(k[0], T.red, .32), { coat: 0 });
  line(S([[-76 - l, -32], [-68, -30], [-56, -30], [-43, -28 - (o.smile || 0)]]), k[2], 3.4);
  if (fl) { stroke(S([[-60 - f, -152], [-48, -162], [-30, -166]]), k[3], 7, { dry: .5 }); line(S([[-68, -84], [-77 - n, -67]]), k[3], 4.4); stroke(S([[-52, -78], [-40, -72], [-30, -76]]), k[3], 6, { dry: .5 }); }
  if (o.old) { line(S([[-50, -66], [-40, -48], [-42, -34]]), k[2], 2.6); line(S([[-30, -102], [-18, -108]]), k[2], 2); line(S([[-30, -96], [-18, -96]]), k[2], 2); line(S([[-58, -140], [-40, -142]]), k[2], 2); }
  line(S(prof.slice(1).concat([[-14, -4], [12, -20]])), k[2], 3.6, { t0: .4, t1: .3 });
  // ear
  const ex = o.ear ?? 14;
  paint(S([[ex - 10, -102], [ex, -112], [ex + 14, -110], [ex + 18, -94], [ex + 10, -72], [ex, -60], [ex - 8, -70]]), k[0], { coat: .5 }); line(S([[ex - 8, -100], [ex + 2, -111], [ex + 14, -108], [ex + 17, -92], [ex + 9, -70], [ex - 1, -60]]), k[2], 3); line(S([[ex - 2, -98], [ex + 8, -98], [ex + 6, -82], [ex - 2, -78]]), k[2], 2.4);
}

// ---- hair and headgear --------------------------------------------------------
export const hairSide = { // cornrows drawn by their partings, gathered and beaded at the nape
  rows(o) {
    const H = S([[-52, -172], [-26, -200], [18, -212], [62, -200], [92, -160], [94, -116], [76, -78], [56, -62], [44, -64], [38, -84], [32, -112], [10, -124], [-14, -140], [-34, -160]]);
    paint(H, T.black, { dir: 20 });
    inside(H, () => { [[-42, -176, 14, -206, 72, -182, 100, -140], [-32, -164, 14, -188, 62, -168, 92, -120], [-18, -148, 16, -168, 54, -150, 84, -100], [2, -132, 28, -146, 52, -130, 76, -82], [22, -118, 38, -124, 52, -110, 66, -70]].forEach(r => line(S([[r[0], r[1]], [r[2], r[3]], [r[4], r[5]], [r[6], r[7]]]), o.skin[1], 5, { t0: .8, t1: .8 })); });
    const tails = [[70, -84, 84, -58, 78, -30], [80, -100, 100, -74, 98, -42], [58, -72, 66, -48, 58, -24], [90, -122, 114, -96, 116, -66]];
    tails.forEach((t, i) => { line(S([[t[0], t[1]], [t[2], t[3]], [t[4], t[5]]]), T.black, 10, { t0: .9, t1: .8 }); const c = [T.white, T.yellow, T.white, T.red][i]; dab(t[4], t[5], 6.5, 6, c); dab(t[4] - 1, t[5] + 11, 6, 5.6, i % 2 ? T.white : T.red); });
  },
  crop(o) {
    const H = S([[-50, -174], [-22, -200], [20, -208], [62, -192], [84, -150], [82, -108], [66, -72], [48, -56], [36, -66], [32, -110], [20, -122], [4, -116], [-2, -140], [-28, -160], [-44, -166]]);
    paint(H, T.black, { dir: 60 }); stroke(S([[-20, -192], [16, -200], [50, -188]]), mix(T.black, T.grey, .28), 9, { dry: .6 });
  }
};
export const crop34 = (o = {}) => { // close crop with the barber's straight edge
  const h = o.h || 0, H = S([[-60, -146, 1], [-52, -178 - h], [-22, -202 - h], [22, -208 - h], [58, -192 - h], [76, -152], [74, -112], [66, -100, 1], [60, -122], [52, -146, 1], [36, -164, 1], [-4, -168], [-44, -162, 1]]);
  paint(H, o.col || T.black, { dir: 50 }); stroke(S([[-34, -186 - h], [0, -197 - h], [34, -192 - h]]), mix(o.col || T.black, T.grey, .3), 9, { dry: .7 });
};
export const beard34 = (col, o = {}) => { const B = S([[50, -84], [62, -78], [60, -52], [46, -22], [18, 4], [-16, 12], [-42, 4], [-56, -22], [-52, -30], [-40, -18], [-26, -12], [-8, -15], [12, -28], [28, -42], [42, -62]]); paint(B, col, { dir: 70, bw: 4, coat: 1.6 }); if (o.tache) stroke(S([[-58, -42], [-44, -47], [-30, -46], [-10, -47], [8, -38]]), col, 7, { dry: .25 }); };

// Working headtie: low, tight, knotted; folds are painted lines following the wrap
export function tie34(col, o = {}) {
  const d = o.dark || dk(col, .38), hi = o.hi || lt(col, .35), H = S([[-66, -140], [-70, -170], [-48, -204], [-4, -224], [44, -218], [80, -190], [92, -152], [84, -118], [70, -108], [62, -132], [30, -150], [-10, -154], [-44, -148]]);
  if (o.knot !== 0) at(o.kx ?? 84, o.ky ?? -150, 1, o.kr || 0, () => { for (const e of [[[0, 0], [28, -26], [58, -30], [62, -10], [40, 6], [10, 12]], [[0, 4], [30, 16], [48, 44], [34, 56], [14, 38], [-4, 18]]]) { paint(S(e), col, { dir: 20 }); line(S(e.slice(0, 5)), d, 3); line(S([e[0], [(e[1][0] + e[4][0]) / 2, (e[1][1] + e[4][1]) / 2], [(e[2][0] + e[3][0]) / 2 - 6, (e[2][1] + e[3][1]) / 2]]), d, 3); } dab(3, 6, 14, 13, col); line(S([[-8, 0], [2, -6], [14, 4], [8, 16]]), d, 3); });
  paint(H, col, { dir: -20 });
  inside(H, () => { paint(S([[30, -230, 1], [38, -190], [50, -160], [54, -100, 1], [120, -100, 1], [120, -230, 1]]), d, { dir: -30 }); if (o.print) o.print(); });
  [[-66, -150, -20, -178, 40, -178, 88, -140], [-62, -178, -20, -200, 36, -200, 84, -166], [-54, -150, -6, -164, 40, -160, 74, -126]].forEach(r => line(S([[r[0], r[1]], [r[2], r[3]], [r[4], r[5]], [r[6], r[7]]]), dk(col, .55), 3.6));
  stroke(S([[-56, -176], [-26, -198], [4, -204]]), hi, 9, { dry: .5 }); stroke(S([[-54, -160], [-24, -172], [8, -174]]), hi, 5, { dry: .5 });
  line(S([[-66, -140], [-44, -148], [-10, -154], [30, -150], [62, -132], [70, -110]]), T.black, 3.4); line(S([[-68, -146], [-70, -170], [-48, -204], [-4, -224], [44, -218], [80, -190], [92, -152], [84, -118]]), T.black, 3, { t0: .5 });
}
// fila: soft cap folded down to one side
export function cap34(col, o = {}) {
  const d = dk(col, .4), H = S([[-60, -138, 1], [-64, -176], [-50, -226], [-20, -246], [20, -240], [60, -214], [92, -170], [96, -148], [78, -142], [70, -126, 1], [28, -146], [-20, -150]]);
  paint(H, col, { dir: 80 }); inside(H, () => { paint(S([[10, -260, 1], [24, -210], [44, -182], [36, -150], [50, -110, 1], [130, -110, 1], [130, -260, 1]]), d, { dir: 60 }); if (o.print) o.print(); });
  line(S([[16, -240], [34, -206], [66, -184], [94, -164]]), T.black, 3.4); stroke(S([[-52, -190], [-42, -218], [-22, -234]]), lt(col, .4), 7, { dry: .5 });
  line(S([[-60, -138], [-64, -176], [-50, -226], [-20, -246], [20, -240], [60, -214], [92, -170], [96, -148], [78, -142], [70, -126]]), T.black, 3); line(S([[-60, -138], [-20, -150], [28, -146], [70, -126]]), T.black, 3.4);
}
// Straight on, the way a painter copies a passport photograph: one half of the face in the dark mix
export function faceFront(o) {
  const k = o.skin, j = o.jaw || 0, c = o.cheek || 0, cl = o.chin || 0, nw = o.nose || 0, ny = o.nosey || 0, my = o.mouthy || 0, mw = o.mouth || 0, sm = o.smile || 0;
  const F = S([[-48, -178], [-64, -146], [-67, -108], [-66 - c, -78], [-60 - j, -44], [-40 - j * .6, -14 + cl], [-14, 1 + cl], [12, 2 + cl], [38 + j * .7, -12 + cl], [59 + j, -42], [66 + c, -76], [66, -110], [62, -148], [46, -180], [0, -198]]);
  [[-1, k[0]], [1, k[1]]].forEach(([s, q]) => { const E = S([[s * 60, -110], [s * 74, -120], [s * 82, -110], [s * 78, -84], [s * 66, -66], [s * 60, -72]]); paint(E, q, { coat: .4 }); line(E, k[2], 2.8); line(S([[s * 70, -108], [s * 74, -96], [s * 68, -84]]), k[2], 2); });
  paint(F, k[0], { dir: 84, bw: 9 });
  inside(F, () => { paint(S([[16, -200, 1], [30, -160], [24, -126], [40, -106], [30, -82], [44, -60], [28, -40], [32, -18], [8, -6 + cl], [-10, 8 + cl, 1], [80, 20, 1], [100, -200, 1]]), k[1], { dir: 80, bw: 8 });
    for (const s of [-1, 1]) paint(S([[s * 12, -114], [s * 26, -120], [s * 48, -114], [s * 50, -100], [s * 34, -92], [s * 14, -96]]), s > 0 ? (o.young ? mix(k[1], k[0], .3) : k[1]) : mix(k[0], k[1], o.young ? .22 : .62), { coat: 0 }); });
  paint(S([[6, -106], [10, -84], [20 + nw, -70 + ny], [22 + nw, -60 + ny], [10, -54 + ny], [-6, -52 + ny], [2, -64 + ny], [2, -90]]), k[1], { coat: .3 });
  line(S([[-18 - nw, -76 + ny], [-24 - nw, -66 + ny], [-17 - nw, -57 + ny], [-7, -58 + ny], [1, -53 + ny], [9, -58 + ny], [18 + nw, -57 + ny], [25 + nw, -66 + ny], [19 + nw, -76 + ny]]), k[2], 3.6, { t0: .5, t1: .5 }); dab(-10, -58 + ny, 5, 2.6, k[2], 8); dab(11, -58 + ny, 5, 2.6, k[2], -8);
  line(S([[-3, -98], [-4, -82], [-4, -70 + ny]]), k[3], 5.6, { t0: .6 });
  const lD = mix(k[1], T.red, .24), lL = mix(k[0], T.red, .32), w = 28 + mw;
  paint(S([[-w, -34 + my - sm], [-12, -42 + my], [-5, -44 + my], [0, -42 + my], [6, -44 + my], [13, -42 + my], [w + 2, -35 + my - sm * .6], [10, -31 + my], [-12, -31 + my]]), lD, { coat: 0 }); paint(S([[-w + 3, -33 + my - sm * .7], [0, -31 + my], [w - 1, -34 + my - sm * .4], [14, -21 + my], [0, -18 + my], [-14, -21 + my]]), lL, { coat: 0 });
  if (o.teeth) paint(S([[-w + 5, -35 + my - sm * .6], [0, -34 + my], [w - 4, -36 + my - sm * .4], [14, -27 + my], [-13, -26 + my]]), T.white, { coat: 0 });
  line(S([[-w - 1, -34 + my - sm], [-10, -32 + my], [0, -30 + my], [10, -32 + my], [w + 3, -35 + my - sm * .6]]), k[2], 3.4, { t0: .6, t1: .6 }); line(S([[-12, -12 + my], [2, -9 + my], [14, -13 + my]]), k[2], 2.4);
  const lid = o.lid ?? 3; for (const s of [-1, 1]) at(s * 30, -103 + (s > 0 ? 1 : 0), 1, s * (o.slant || 0), () => { if (o.shut) { line(S([[-17, -1], [-6, 5], [7, 5], [18, -1]]), k[2], 6, { t0: .6, t1: .6 }); return; } const E = S([[-16, 1, 1], [-6, -6.4], [7, -6.4], [16, 1, 1], [6, 4.6], [-6, 4.6]]); paint(E, mix(T.white, k[s > 0 ? 1 : 0], .3), { coat: 0 }); inside(E, () => { dab(o.look || 0, 0, 6.4, 6.8, T.black); paint(rect(-18, -11, 36, 4 + lid), k[s > 0 ? 1 : 0], { coat: 0 }); }); line(S([[-17, 2], [-6, -7 + lid], [7, -7 + lid], [18, 2]]), k[2], 4.2, { t0: .5, t1: .5 }); line(S([[-9, 6], [2, 7], [12, 5]]), k[2], 1.7); if (lid > 3) line(S([[-14, -9], [0, -13], [15, -9]]), k[2], 2); });
  const b = o.browW || 6, ba = o.browA || 0; stroke(S([[-13, -121 - ba], [-28, -129], [-52, -119 + ba]]), k[2], b, { dry: .35, hair: 1.5 }); stroke(S([[13, -120 - ba], [30, -127], [54, -117 + ba]]), k[2], b, { dry: .35, hair: 1.5 });
  if (o.fold) { line(S([[-24 - nw, -62], [-36, -48], [-39, -34]]), k[2], o.fold); line(S([[26 + nw, -62], [38, -48], [41, -34]]), k[2], o.fold); }
  stroke(S([[-52, -152], [-34, -166], [-8, -168]]), k[3], 8, { dry: .5 }); stroke(S([[-56 - c, -82], [-44, -74], [-32, -76]]), k[3], 6, { dry: .5 });
  line(S([[-67, -108], [-66 - c, -78], [-60 - j, -44], [-40 - j * .6, -14 + cl], [-14, 1 + cl], [12, 2 + cl], [38 + j * .7, -12 + cl], [59 + j, -42], [66 + c, -76]]), k[2], 3.8, { t0: .3, t1: .7 });
}
export const cropFront = (h = 0) => { const H = S([[-66, -110, 1], [-67, -140], [-56, -180 - h], [-26, -204 - h], [6, -209 - h], [36, -200 - h], [60, -176 - h], [69, -138], [67, -110, 1], [58, -140, 1], [46, -166, 1], [4, -170], [-44, -166, 1], [-58, -142, 1]]); paint(H, T.black, { dir: 50 }); stroke(S([[-36, -186 - h], [-10, -198 - h], [20, -197 - h]]), mix(T.black, T.grey, .3), 9, { dry: .7 }); };
export function tieFront(col, o = {}) {
  const d = dk(col, .38), H = S([[-66, -128, 1], [-76, -160], [-64, -204], [-20, -226], [28, -224], [66, -202], [78, -158], [68, -126, 1], [44, -152], [0, -160], [-42, -152]]); paint(H, col, { dir: 10 });
  inside(H, () => { paint(S([[24, -240, 1], [36, -200], [28, -170], [46, -120, 1], [120, -120, 1], [120, -240, 1]]), d, { dir: 20 }); if (o.print) o.print(); });
  for (const r of [[-70, -140, -30, -172, 4, -184], [-72, -166, -36, -194, 0, -196], [70, -138, 36, -170, 8, -184], [74, -164, 40, -194, 8, -196]]) line(S([[r[0], r[1]], [r[2], r[3]], [r[4], r[5]]]), dk(col, .6), 3.6);
  line(H, T.black, 3, { closed: 1, t0: .7, t1: .7 });
  const e1 = S([[2, -190], [-24, -214], [-50, -232], [-62, -214], [-44, -196], [-12, -180]]), e2 = S([[4, -190], [34, -206], [56, -216], [62, -196], [42, -184], [14, -178]]); for (const e of [e1, e2]) { paint(e, col, { dir: 30 }); line(e, T.black, 3, { closed: 1, t0: .7, t1: .7 }); }
  line(S([[-6, -190], [-30, -204], [-46, -214]]), dk(col, .6), 3); line(S([[10, -188], [32, -196], [48, -202]]), dk(col, .6), 3); dab(3, -188, 14, 13, col); line(S([[-10, -192], [0, -202], [14, -196], [16, -182], [2, -175]]), T.black, 3);
}

// spectacles, three-quarter: black frames painted last, one dash of light on each glass
export const specs34 = () => { line(S([[-12, -112], [8, -118], [27, -112], [28, -94], [16, -84], [-4, -85], [-13, -95]]), T.black, 5, { closed: 1, even: 1 }); line(S([[-67, -112], [-52, -117], [-37, -111], [-36, -95], [-46, -86], [-60, -88], [-67, -97]]), T.black, 5, { closed: 1, even: 1 }); line(S([[-37, -104], [-24, -108], [-12, -104]]), T.black, 4.4, { even: 1 }); line(S([[28, -106], [48, -110], [66, -108]]), T.black, 4.6, { even: 1 }); line(S([[0, -112], [-6, -98]]), T.white, 2.6); line(S([[-56, -112], [-61, -100]]), T.white, 2.4); };

// ---- bodies ------------------------------------------------------------------
// Everything below is drawn for small sizes: big readable masses, black contour, few folds.
const W = 5; // contour, in units of a 200-unit picture
/** A limb or sleeve or trouser leg: centre line p [[x,y],..], widths w, colour c (light) and d (dark side). */
export function limb(p, w, c, d, o = {}) {
  const n = p.length, L = [], R = [], C = [];
  for (let i = 0; i < n; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], m = Math.hypot(x, y) || 1, h = (w[i] ?? w[w.length - 1]) / 2; L.push([p[i][0] - y / m * h, p[i][1] + x / m * h, !i || i === n - 1]); R.push([p[i][0] + y / m * h, p[i][1] - x / m * h, !i || i === n - 1]); C.push([p[i][0], p[i][1]]); }
  const D = [...L, ...R.slice().reverse()], sum = a => a.reduce((s, q) => s + q[0] + q[1] * .6, 0), dark = sum(L) > sum(R) ? L : R; // light from upper left
  paint(D, c, { coat: .8 }); if (o.cloth) lay(D, o.cloth, o.scale || 1, o.turn || 0);
  inside(D, () => { const s = [...C.map((q, i) => [q[0] + (dark[i][0] - q[0]) * .15, q[1] + (dark[i][1] - q[1]) * .15]), ...dark.map((q, i) => [q[0] + (q[0] - C[i][0]) * .5, q[1] + (q[1] - C[i][1]) * .5]).reverse()]; if (o.cloth) { g.globalCompositeOperation = 'multiply'; paint(s, '#8d8389', { coat: 0 }); g.globalCompositeOperation = 'source-over'; } else paint(s, d, { coat: 0 }); });
  const ink = o.ink || T.black; line(L, ink, o.w || W * .8, { t0: .8, t1: .7 }); line(R, ink, o.w || W * .8, { t0: .8, t1: .7 }); if (o.end) line([L[n - 1], R[n - 1]], ink, o.w || W * .8, { t0: .8, t1: .8 });
}
const arm = (p, k, w = [15, 13, 10]) => limb(p, w, k[0], k[1]);
const leg = (p, k, w = [22, 18, 12]) => limb(p, w, k[0], k[1]);
/** Hand: a mitten with a thumb; fingers only appear when there is room for them. r turns it, 0 = hanging down. */
export const mitt = (x, y, r, k, s = 1, fist) => at(x, y, s, r, () => { const H = fist ? '-8,-4! -10,5 -7,15 2,17 9,12 9,-3!' : '-7,-4! -9,6 -8,18 -4,25 3,25 8,17 8,-4!'; if (!fist) solid('-6,2 -13,9 -14,17 -9,17 -5,11', k[0], { ink: k[2], w: 2.4, coat: 0 }); solid(H, k[0], { ink: k[2], w: 3, sh: '2,-8! 3,30! 20,30! 20,-8!', dark: k[1], coat: 0 }); if (fist) line('-8,8 0,10 8,7', k[2], 2); line('-3,13 -3,24', k[2], 1.5); line('2,13 2,24', k[2], 1.5); });
const slip = (x, y, r, k, col = T.black, f = 1) => at(x, y, f, r, () => { solid('8,-12! 9,-2 -4,1 -20,1 -22,-4 -12,-9 -5,-13!', k[0], { ink: k[2], w: 3, coat: 0, sh: '-24,-3! 12,-6! 12,6! -24,6!', dark: k[1] }); paint('11,0! 10,5! -25,5! -24,0!', col, { coat: 0 }); line('-10,-9 -14,-4 -16,1', col, 4, { even: 1 }); }, 1);
const schoolshoe = (x, y, r, f = 1) => at(x, y, f, r, () => { paint('8,-12! 10,4! -22,4! -23,-2 -14,-8 -6,-12!', T.black, { coat: 0 }); line('-6,-9 2,-7', T.white, 3, { even: 1 }); }, 1);
const sockd = d => { solid(d, T.white, { w: 3.4, coat: 0 }); };

const pic = fn => () => at(100, 104, .93, 0, () => { g.translate(-100, -104); fn(); }); // a pose is drawn in the 200 x 200 picture, light from the left
const print = (d, name, s, turn, sh) => { paint(d, T.white, { coat: 0 }); lay(d, name, s, turn); solid2(d, sh); };
const solid2 = (d, sh) => { if (sh) inside(d, () => { g.globalCompositeOperation = 'multiply'; paint(sh, '#8d8389', { coat: 0 }); g.globalCompositeOperation = 'source-over'; }); line(d, T.black, W, { closed: 1, t0: .75, t1: .7 }); };
const kidHead = (x, y, s, r, view, o, hair) => at(x, y, s, r, () => warped(KID, () => { o.young = 1; view(o); hair && hair(o); }), Math.abs(s));

export const POSE = {
  // hand to mouth over a plate; the mouth is the point, so the head is a third of the picture
  eat: pic(() => {
    const k = SK.warm;
    solid('60,210! 62,150 82,128 112,120 146,128 168,150 172,210!', T.blue, { sh: '128,110! 118,150 132,210! 190,210! 190,110!' });
    solid('96,124! 104,142 126,140 136,120!', T.white, { w: 3, coat: 0 });
    limb([[112, 104], [114, 130]], [30, 34], k[0], k[1]);
    kidHead(106, 122, .5, 3, faceSide, { skin: k, soft: 14, fore: 9, nose: -13, lip: -4, chin: 2, browW: 6, ear: 16, look: 1 }, hairSide.rows);
    // the open mouth, then the hand bringing the food up from the plate
    solid('66,109 74,105 84,108 78,115 69,115', dk(T.red, .6), { w: 2.4, coat: 0 });
    arm([[150, 158], [116, 186], [70, 146]], k, [24, 22, 15]);
    mitt(70, 150, 172, k, 1.1); solid('50,116 59,110 68,113 67,123 54,125', T.white, { w: 3, coat: 0 });
    limb([[156, 140], [146, 172]], [36, 32], T.blue, dk(T.blue, .32), { end: 1 });
    // enamel plate, white mound and red stew
    solid('14,176 60,170 106,176 98,192 60,199 22,192', T.white, { w: 4.5, coat: 0 }); solid('28,176 34,154 54,146 74,152 82,175 54,181', lt(T.yellow, .72), { w: 4, coat: 0, sh: '60,140! 58,182! 94,182! 94,140!', dark: lt(T.yellow, .4) }); solid('62,176 72,164 90,166 98,175 82,181', T.red, { w: 3.6, coat: 0 }); line('16,180 60,187 104,180', T.blue, 4, { even: 1 });
  }),
  // on a striped mat, one hand under the cheek, a wrapper pulled over
  sleep: pic(() => { g.translate(12, 0);
    const k = SK.dark;
    const M = '4,140! 44,66! 206,82! 196,188!'; solid(M, lt(T.yellow, .35), { in: () => { for (let i = 0; i < 6; i++) line([[4 + i * 32, 148 + i * 7], [46 + i * 32, 62 + i * 3]], i % 2 ? T.red : T.green, 9, { even: 1 }); } });
    leg([[164, 138], [186, 150], [194, 160]], k, [20, 16, 14]);
    const B = '66,108! 84,82 118,78 150,92 178,112 190,142 172,166 130,166 92,158 72,146!'; print(B, 'adire', .95, 12, '60,150! 110,142 160,140 200,120! 200,190! 60,190!');
    line('106,86 120,112 116,140', '#141f42', 4); line('146,96 150,120 142,150', '#141f42', 4);
    arm([[82, 128], [58, 146], [40, 136]], k, [20, 17, 13]);
    kidHead(84, 116, .44, -72, faceFront, { skin: k, jaw: -7, cheek: 3, chin: -6, nose: -5, mouth: -7, browW: 6, shut: 1 }, () => cropFront(-3));
  }),
  // bathing with a bowl from a bucket: soap in the hair, water falling
  wash: pic(() => { g.translate(0, 6);
    const k = SK.deep;
    solid('30,166 36,196 164,196 170,166!', T.black, { w: 4, coat: .4 }); paint('30,166 100,154 170,166 100,180', mix(T.blue, T.white, .35), { coat: 0 }); line('30,166 100,154 170,166 100,180', T.black, 4, { closed: 1 });
    leg([[88, 128], [86, 150], [86, 170]], k); leg([[112, 128], [116, 150], [114, 170]], k);
    solid('74,112! 70,146! 98,148! 101,136! 104,148! 132,146! 126,112!', T.red, { sh: '106,108! 108,150! 136,150! 136,108!' });
    solid('80,86 70,96 76,122! 126,122! 130,96 120,84 100,80', k[0], { sh: '106,78! 102,100 110,126! 140,126! 140,78!', dark: k[1], w: 4.4 });
    arm([[76, 94], [52, 108], [72, 122]], k); mitt(72, 122, -100, k, .8);
    limb([[100, 74], [100, 90]], [20, 22], k[0], k[1]);
    kidHead(100, 82, .36, -5, faceFront, { skin: k, jaw: -7, cheek: 3, chin: -6, nose: -5, mouth: -5, browW: 6, shut: 1, smile: 5 }, () => cropFront(0));
    // water before the bowl, so it comes out of it
    // one thick fall from the bowl on to the crown, breaking into drops: strands down the face would read as hair
    const wt = mix(T.blue, T.white, .4); solid('126,18! 104,18 88,28 84,44! 108,48! 112,36 128,34!', wt, { w: 3.6, sh: '80,40! 130,28! 130,60! 80,60!', dark: mix(T.blue, T.white, .1) });
    for (const [x, y, r] of [[54, 40, 50], [46, 70, 15], [142, 66, -14], [44, 128, 5], [152, 112, -6]]) at(x, y, 1, r, () => solid('0,-10! 6,2 0,8 -6,2', wt, { w: 2.6, coat: 0 }));
    for (const [x, y, r] of [[78, 40, 8], [70, 52, 7], [122, 48, 8], [114, 58, 6]]) solid([[x - r, y], [x, y - r], [x + r, y], [x, y + r]], T.white, { w: 3, coat: 0 });
    arm([[126, 94], [158, 74], [148, 32]], k); at(136, 18, 1, -152, () => { solid('-24,-10! -18,12 0,17 18,12 24,-10!', T.yellow, { w: 4.4, sh: '4,-14! 4,20! 30,20! 30,-14!' }); }); mitt(150, 34, 190, k, .85, 1);
    for (const [x, y] of [[48, 146], [142, 138], [60, 156], [150, 152]]) dab(x, y, 3.6, 5, mix(T.blue, T.white, .4));
  }),
  // full stretch, football shirt, one foot off the road
  run: pic(() => { g.translate(-2, 8); g.scale(.97, .97);
    const k = SK.dark;
    paint('30,190 90,184 160,190 90,196', dk(T.earth, .3), { coat: 0 });
    arm([[108, 78], [142, 86], [158, 62]], k, [16, 14, 11]); mitt(158, 64, 200, k, .75, 1);
    leg([[110, 126], [146, 152], [186, 132]], k, [28, 21, 13]); at(186, 132, 1, 104, () => schoolshoe(0, 0, 0));
    solid('92,112! 84,136 100,150! 126,142! 152,156! 160,130 134,106!', T.green, { sh: '96,136! 130,130 160,124! 166,166! 90,160!' });
    leg([[98, 130], [56, 130], [40, 172]], k, [28, 21, 13]); schoolshoe(40, 179, 10);
    solid('112,102! 74,110 58,116! 62,144! 126,146 138,118!', T.green, { sh: '70,140! 110,128 140,112! 140,160! 70,160!' });
    solid('86,64 78,92 92,122! 138,120! 134,92 126,64 106,56', T.yellow, { sh: '112,54! 108,84 120,126! 148,126! 148,54!' });
    limb([[92, 48], [100, 66]], [18, 20], k[0], k[1]);
    kidHead(94, 62, .3, -6, faceSide, { skin: k, soft: 10, fore: 7, nose: -8, lip: -4, chin: 0, browW: 6, ear: 16, smile: 6 }, hairSide.crop);
    arm([[112, 80], [86, 106], [50, 92]], k, [17, 15, 11]); mitt(52, 92, 96, k, .8, 1); limb([[114, 70], [104, 92]], [28, 27], T.yellow, dk(T.yellow, .32), { end: 1 });
    for (const [y, l] of [[58, 26], [84, 18], [150, 30]]) stroke([[168, y], [168 + l * .5, y + 1], [168 + l, y]], T.white, 5, { dry: .5 });
    for (const [x, y] of [[80, 186], [96, 178], [112, 188]]) dab(x, y, 7, 5, lt(T.earth, .3));
  }),
  // bent double over a short palm-rib broom, free hand behind the back
  sweep: pic(() => {
    const k = SK.ochre;
    slip(118, 186, 0, k, T.blue); slip(156, 188, 0, k, T.blue);
    leg([[126, 150], [122, 182]], k, [20, 13]); leg([[156, 150], [158, 184]], k, [20, 13]);
    const S1 = '118,84! 104,120 104,166! 140,174 176,166! 178,116 168,80 144,68!'; print(S1, 'wheels', .62, 8, '146,60! 142,120 150,180! 190,180! 190,60!'); line('132,92 124,130 126,166', dk(T.blue, .6), 4);
    solid('130,64 160,66 170,84 150,100 116,98 82,104 66,92 72,72 100,60', T.red, { sh: '62,92! 110,86 176,78! 176,112! 62,112!' });
    arm([[146, 80], [122, 60], [142, 52]], k); mitt(142, 53, -80, k, .8);
    at(74, 92, .32, -36, () => { face34({ skin: k, jaw: 3, cheek: 3, nose: 2, browW: 8, down: 2, look: -2 }); tie34(T.yellow, { kr: -10 }); });
    // broom and the dust it raises
    solid('54,150! 62,156! 30,192! 4,184! 14,170!', lt(T.yellow, .25), { w: 4, in: () => { for (let i = 0; i < 6; i++) line([[58, 152], [8 + i * 4.6, 176 + i * 3.4]], dk(T.yellow, .55), 2.6); } }); line('48,154 58,163', T.red, 6, { even: 1 });
    arm([[92, 92], [84, 124], [62, 148]], k, [18, 15, 12]); mitt(64, 146, 36, k, .9, 1); limb([[98, 82], [86, 108]], [28, 27], T.red, dk(T.red, .32), { end: 1 });
    for (const [x, y, c] of [[10, 160, T.green], [22, 152, T.white], [36, 194, T.white], [70, 194, T.green], [3, 172, T.blue]]) paint([[x - 6, y, 1], [x, y - 4], [x + 6, y + 1, 1], [x, y + 4]], c, { coat: 0 });
  }),
  // a wide enamel basin of oranges on the head, one hand up, walking
  carry: pic(() => { g.translate(0, 4);
    const k = SK.red;
    slip(84, 190, -4, k, T.black); slip(136, 184, -18, k, T.black);
    leg([[92, 166], [88, 188]], k, [16, 13]); leg([[118, 164], [134, 182]], k, [16, 13]);
    const S1 = '78,126! 72,150 76,176! 108,178 138,172! 134,146 126,124!'; print(S1, 'lozenge', .62, 0, '106,120! 104,150 112,182! 146,182! 146,120!'); line('96,130 88,154 90,174', dk(T.blue, .75), 3.6);
    arm([[122, 98], [142, 116], [136, 142]], k); mitt(136, 140, 6, k, .85);
    solid('84,86 74,100 76,130! 128,130! 128,100 120,86 102,82', T.white, { sh: '106,80! 102,106 110,134! 136,134! 136,80!', dark: mix(T.white, T.grey, .8) });
    limb([[101, 76], [101, 92]], [17, 19], k[0], k[1]);
    limb([[86, 100], [68, 94]], [24, 22], T.white, mix(T.white, T.grey, .8), { end: 1 });
    at(98, 90, .3, 2, () => { face34({ skin: k, young: 1, jaw: 3, cheek: 6, nose: 2, browW: 8, smile: 5 }); });
    solid('76,44 82,34 100,30 118,34 122,46 100,42', T.blue, { w: 4 });
    // basin and load
    for (const [x, y] of [[62, 16], [82, 9], [102, 6], [122, 10], [140, 17], [92, 16], [112, 16]]) solid([[x - 12, y], [x, y - 12], [x + 12, y], [x, y + 12]], mix(T.yellow, T.red, .28), { w: 3.4, coat: 0, sh: [[x + 2, y - 14, 1], [x + 3, y + 14, 1], [x + 16, y + 14, 1], [x + 16, y - 14, 1]] });
    solid('40,16! 54,34 74,41 128,41 148,34 160,16! 100,24', T.white, { sh: '112,10! 110,46! 170,46! 170,10!', dark: mix(T.white, T.grey, .8) }); line('40,17 100,25 160,17', T.red, 5, { even: 1 });
    arm([[82, 98], [56, 78], [58, 40]], k); mitt(58, 44, 184, k, .85);
  }),
  // two people: a girl on her knees, an old woman's hand held out over her
  greet: pic(() => {
    const k = SK.red, q = SK.warm;
    // the elder, seated on the right
    solid('112,120! 196,120! 194,132! 116,132!', dk(T.earth, .4), { w: 4 }); solid('176,130! 186,130! 190,192! 180,192!', dk(T.earth, .4), { w: 4 });
    slip(124, 190, 0, k); const S1 = '122,104! 108,124 106,180! 150,186! 156,140 186,130! 184,96!'; print(S1, 'fans', .62, 6, '140,96! 134,150 142,190! 200,190! 200,96!');
    solid('138,60 128,78 128,116! 186,116! 188,82 176,60 156,54', T.blue, { sh: '160,50! 158,84 166,120! 200,120! 200,50!' });
    at(152, 62, .29, -4, () => { face34({ skin: k, old: 1, jaw: 6, cheek: 2, nose: 4, lid: 4, browcol: T.grey, browW: 8, smile: 6, look: -5, down: 2 }); tie34(T.yellow, { kr: 10 }); });
    arm([[140, 78], [112, 88], [82, 66]], k, [18, 15, 12]); mitt(84, 66, 70, k, 1); limb([[144, 70], [128, 92]], [27, 26], T.blue, dk(T.blue, .32), { end: 1 });
    // the girl, both knees down, looking at the ground
    solid('18,176 40,168 62,176! 62,190! 14,190!', q[0], { w: 4, dark: q[1], sh: '10,182! 70,180! 70,196! 10,196!' }); schoolshoe(14, 190, 0, -1);
    solid('32,142! 16,160 14,182! 72,184! 80,164 66,142!', T.green, { sh: '46,124! 44,156 54,186! 90,186! 90,124!' });
    solid('38,116 28,126 30,148! 68,148! 68,126 56,114', T.white, { w: 4.6, sh: '50,110! 48,152! 78,152! 78,110!', dark: mix(T.white, T.grey, .8) });
    limb([[50, 108], [48, 120]], [15, 17], q[0], q[1]);
    at(46, 122, -.29, 16, () => warped(KID, () => { const o = { skin: q, soft: 12, fore: 8, nose: -12, lip: -8, chin: -2, browW: 6, ear: 16, shut: 1, smile: 4 }; faceSide(o); hairSide.rows(o); }), .27);
    arm([[46, 126], [54, 150], [80, 154]], q, [14, 13, 10]); mitt(78, 154, -80, q, .75);
  }),
  // both arms round the ball; somebody else's hand is reaching
  mine: pic(() => {
    const k = SK.deep, j = SK.ochre;
    solid('52,210! 50,146 66,122 98,114 128,124 144,148 146,210!', T.yellow, { sh: '108,108! 100,150 112,210! 160,210! 160,108!' });
    limb([[98, 98], [98, 122]], [28, 32], k[0], k[1]);
    kidHead(98, 108, .47, -9, faceFront, { skin: k, jaw: -6, cheek: 4, chin: -6, nose: -5, mouth: -8, browW: 7, browA: 5, look: 5, smile: -5 }, () => cropFront(-3));
    // ball held high against the chest, one arm under it, one hand spread over it
    const B = '56,152 62,128 82,114 106,112 128,122 138,146 132,172 112,186 84,186 62,174'; solid(B, T.white, { w: 5.4, sh: '112,106! 112,150 118,192! 150,192! 150,106!', dark: mix(T.white, T.grey, .9), in: () => { paint('84,136! 108,134! 116,154! 98,168! 78,156!', T.black, { coat: 0 }); paint('56,140! 68,130! 68,112! 50,120!', T.black, { coat: 0 }); paint('124,130! 136,144! 146,120! 124,112!', T.black, { coat: 0 }); paint('60,176! 72,166! 84,190! 66,196!', T.black, { coat: 0 }); paint('116,190! 122,170! 140,168! 136,192!', T.black, { coat: 0 }); for (const l of ['84,136 68,130', '108,134 124,130', '116,154 122,170', '98,168 98,190', '78,156 72,166']) line(l, T.black, 3); } });
    arm([[52, 146], [38, 184], [98, 196]], k, [25, 23, 17]); mitt(94, 195, -84, k, 1.25); limb([[62, 128], [44, 162]], [33, 33], T.yellow, dk(T.yellow, .32), { end: 1 });
    arm([[142, 146], [164, 172], [130, 158]], k, [25, 22, 16]); mitt(136, 160, 84, k, 1.25); limb([[136, 128], [155, 160]], [33, 33], T.yellow, dk(T.yellow, .32), { end: 1 });
    arm([[214, 84], [184, 104]], j, [22, 15]); mitt(186, 102, 58, j, 1.15); 
  }),
  // arms up: the finale
  cheer: pic(() => {
    const k = SK.warm;
    leg([[88, 140], [70, 164], [84, 186]], k, [22, 18, 12]); leg([[112, 140], [128, 160], [150, 176]], k, [22, 18, 12]); schoolshoe(88, 192, 0); at(150, 180, -1, 20, () => schoolshoe(0, 0, 0), 1);
    solid('76,108! 58,150! 98,158! 142,148! 122,106!', T.green, { sh: '104,100! 104,130 116,164! 150,164! 150,100!' });
    solid('80,78 74,92 76,116! 124,116! 126,92 118,78 100,74', T.white, { sh: '106,72! 102,96 110,120! 134,120! 134,72!', dark: mix(T.white, T.grey, .8), in: () => { for (let i = 0; i < 7; i++) { line([[74 + i * 9, 70], [74 + i * 9, 122]], T.blue, 2.6, { even: 1 }); line([[70, 78 + i * 8], [130, 78 + i * 8]], T.blue, 2.6, { even: 1 }); } } });
    limb([[100, 68], [100, 84]], [17, 19], k[0], k[1]);
    kidHead(100, 78, .33, 6, faceFront, { skin: k, jaw: -5, cheek: 5, chin: -4, nose: -4, mouth: 3, browW: 6, smile: 9, teeth: 1 }, o => { cropFront(4); for (const s of [-1, 1]) { line([[s * 56, -168], [s * 86, -176], [s * 100, -146], [s * 96, -118]], T.black, 26, { t0: .8, t1: .8 }); dab(s * 68, -174, 11, 11, s > 0 ? T.yellow : T.red); } });
    arm([[82, 88], [48, 72], [40, 30]], k); mitt(40, 32, 176, k, .85); arm([[118, 88], [152, 66], [166, 28]], k); mitt(165, 30, 196, k, .85); limb([[84, 84], [62, 80]], [25, 25], T.white, mix(T.white, T.grey, .8), { end: 1 }); limb([[116, 84], [138, 76]], [25, 25], T.white, mix(T.white, T.grey, .8), { end: 1 });
  })
};

// ---- people in a street -----------------------------------------------------------
// Origin at the ground between the feet. An adult is about 175 tall. Each is drawn for itself; to add one, change
// at least build, head, headgear, garment kind and pose. Nobody stands square, everybody is doing something.
const hd = (x, y, s, r, fn) => at(x, y, s, r, fn, Math.abs(s));
export const FOLK = {
  schoolgirl() { const k = SK.warm; // walking left, bag on her back, books in hand
    leg([[8, -56], [22, -28], [30, -8]], k); leg([[-6, -56], [-18, -28], [-22, -4]], k); sockd('-27,-22! -28,-4! -14,-4! -12,-22!'); schoolshoe(-20, -2, 0); sockd('18,-24! 24,-6! 38,-12! 30,-28!'); schoolshoe(34, -6, -22);
    solid('8,-112 30,-116 40,-96 36,-70 12,-68', T.red, { sh: '24,-120! 24,-60! 50,-60! 50,-120!' });
    solid('-16,-86! -30,-44! 0,-38 30,-44! 14,-86!', T.yellow, { sh: '2,-90! 6,-30! 40,-30! 30,-90!' }); solid('-18,-116 -22,-84! 16,-84! 16,-112 4,-120', T.white, { in: () => lay('-18,-116 -22,-84! 16,-84! 16,-112 4,-120', 'gingham', 1.1) });
    limb([[-2, -126], [-2, -114]], [13, 15], k[0], k[1]); hd(2, -114, .24, -4, () => warped(KID, () => { const o = { skin: k, young: 1, soft: 14, fore: 9, nose: -13, lip: -8, chin: -2, browW: 6, ear: 16, smile: 5 }; faceSide(o); hairSide.rows(o); }));
    arm([[0, -106], [-10, -82], [-30, -74]], k, [13, 11, 9]); solid('-46,-84! -28,-88! -24,-64! -42,-60!', T.blue, { w: 4, coat: 0 }); },
  small() { const k = SK.dark; // little brother, pulled along, looking the other way
    leg([[-6, -36], [-12, -4]], k, [16, 11]); leg([[8, -36], [16, -6]], k, [16, 11]); slip(-10, 0, 0, k, T.red, .8); slip(18, -2, -10, k, T.red, .8);
    solid('-16,-56! -20,-28! 0,-26! 20,-30! 16,-56!', T.green, { sh: '4,-60! 4,-20! 30,-20! 30,-60!' }); solid('-14,-82 -20,-52! 18,-52! 18,-78 4,-88', T.red, { sh: '4,-90! 4,-46! 30,-46! 30,-90!' });
    limb([[0, -92], [0, -82]], [12, 13], k[0], k[1]); hd(0, -84, -.23, 6, () => warped(KID, () => { const o = { skin: k, young: 1, soft: 10, fore: 9, nose: -10, lip: -5, browW: 6, ear: 16 }; faceSide(o); hairSide.crop(o); })); arm([[-12, -78], [-30, -90], [-42, -96]], k, [12, 10, 8]); arm([[14, -76], [24, -58], [18, -44]], k, [12, 10, 8]); },
  uncle() { const k = SK.deep; // slim tunic set, cap leaning, telling a story with one hand
    slip(-14, 0, 0, k, T.black, .9); slip(22, 0, 0, k, T.black, .9); solid('-22,-72! -26,-8! -6,-8! 2,-60! 10,-8! 28,-8! 24,-72!', T.blue, { sh: '8,-80! 12,0! 40,0! 40,-80!' });
    solid('-20,-138 -30,-120 -28,-54! 30,-54! 30,-122 16,-138', T.blue, { sh: '6,-144! 2,-46! 44,-46! 44,-144!' }); line('-4,-136 -4,-104', T.yellow, 4, { even: 1 });
    limb([[0, -150], [0, -136]], [14, 16], k[0], k[1]); hd(-2, -138, .22, 4, () => { face34({ skin: k, jaw: 2, nose: 3, browW: 8, teeth: 1, smile: 6 }); cap34(T.red); beard34(T.black); });
    arm([[22, -126], [40, -104], [26, -82]], k, [15, 13, 10]); arm([[-20, -126], [-38, -108], [-56, -124]], k, [15, 12, 10]); mitt(-54, -122, 130, k, .8); limb([[-20, -128], [-34, -112]], [22, 21], T.blue, dk(T.blue, .3), { end: 1 }); limb([[20, -128], [34, -110]], [22, 21], dk(T.blue, .3), dk(T.blue, .4), { end: 1 }); },
  trader() { const k = SK.ochre; // sitting low behind her basins, chin up, one arm along the knee
    solid('-24,-30! 28,-30! 30,0! -26,0!', T.yellow, { sh: '4,-34! 4,4! 40,4! 40,-34!' }); slip(-34, 0, 0, k, T.green, .9); slip(-4, 0, 0, k, T.green, .9);
    { const d = '-16,-62! -52,-46 -50,-10! -6,-6! 10,-30 34,-32! 28,-62!'; print(d, 'lozenge', .7, 0, '0,-70! -14,-34 -10,0! 44,0! 44,-70!'); }
    solid('-22,-104 -30,-80 -24,-56! 30,-56! 36,-82 22,-108', T.green, { sh: '8,-112! 2,-50! 46,-50! 46,-112!' }); limb([[0, -118], [0, -104]], [15, 18], k[0], k[1]);
    hd(-2, -106, .225, -6, () => { face34({ skin: k, jaw: 12, cheek: 7, nose: 4, browW: 8, lid: 4 }); tie34(T.red, { kr: 10 }); }); arm([[24, -96], [34, -74], [4, -64]], k, [18, 15, 11]); arm([[-20, -96], [-36, -78], [-50, -58]], k, [18, 15, 11]); limb([[-18, -100], [-32, -82]], [25, 25], T.green, dk(T.green, .3), { end: 1 }); },
  mother() { const k = SK.dark; // seen from behind, baby tied on in a cloth that matches nothing
    slip(-12, 0, 0, k, T.blue, .9); slip(18, 0, 0, k, T.blue, .9); { const d = '-26,-78! -28,-40 -22,-8! 26,-8! 30,-40 26,-78!'; print(d, 'comb', .9, 0, '6,-84! 10,0! 40,0! 40,-84!'); }
    arm([[-24, -128], [-40, -102], [-20, -86]], k, [16, 14, 11]); arm([[24, -128], [42, -102], [22, -86]], k, [16, 14, 11]);
    solid('-24,-140 -32,-112 -26,-76! 26,-76! 32,-112 22,-140', T.white, { sh: '8,-146! 8,-70! 42,-70! 42,-146!', dark: mix(T.white, T.grey, .9) });
    solid('-26,-110! -30,-74! 0,-66 30,-74! 28,-108! 0,-100', T.red, { in: () => lay('-26,-110! -30,-74! 0,-66 30,-74! 28,-108! 0,-100', 'feather', .7), sh: 0 }); solid('-30,-84 -44,-78 -40,-68 -28,-72', k[0], { w: 3.4 }); solid('30,-84 44,-78 40,-68 28,-72', k[1], { w: 3.4 });
    solid('-16,-104 -18,-122 -4,-134 12,-130 18,-114 12,-100', T.black, { w: 3 }); limb([[0, -154], [0, -140]], [14, 16], k[1], k[1]); solid('-20,-154 -24,-172 -10,-188 12,-188 24,-172 20,-154 0,-148', T.blue, { sh: '4,-194! 6,-140! 34,-140! 34,-194!' }); line('-20,-160 0,-172 22,-162', dk(T.blue, .6), 3); solid('-8,-156 -22,-142 -12,-138 0,-150 10,-138 20,-144 8,-156', T.blue, { w: 3.4 }); },
  tailor() { const k = SK.red; // bent over the machine, tape round his neck
    solid('-10,-44! 30,-44! 32,0! 22,0! 18,-34! 0,-34! -4,0! -14,0!', dk(T.earth, .3), { w: 3.6 }); limb([[8, -52], [-28, -46], [-30, -6]], [24, 21, 16], mix(T.grey, K2, .3), mix(T.grey, K2, .55)); slip(-32, 0, 0, k, T.black, .9);
    solid('-14,-104 -8,-74 -10,-46! 30,-46! 32,-78 22,-104 4,-112', T.white, { in: () => lay('-14,-104 -8,-74 -10,-46! 30,-46! 32,-78 22,-104 4,-112', 'plaid', .8) }); limb([[-4, -118], [2, -104]], [14, 17], k[0], k[1]);
    hd(-8, -104, .22, -12, () => { const o = { skin: k, nose: 2, browW: 7, soft: 4 }; faceSide(o); hairSide.crop(o); }); line('-10,-104 -4,-84 -12,-64', T.yellow, 5, { even: 1 });
    arm([[6, -96], [-14, -70], [-46, -62]], k, [16, 14, 10]); limb([[8, -98], [-6, -80]], [23, 22], T.blue, dk(T.blue, .3), { end: 1 }); }
};
const K2 = T.black;
