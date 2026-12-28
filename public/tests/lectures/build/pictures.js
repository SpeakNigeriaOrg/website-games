// The pictures of the word films. Most are the yard's (sandbox/art.js) and the art kit's people; painted here is only what neither has.
// PIC[key](t, o): drawn on the ground at 0,0, in film pixels, t seconds after it came. o.moving: it is being pulled along.
import '../../sandbox/art.js';
import { T, as, cel, celCanvas, dab, dk, ell, inside, line, lt, mix, paint, paintFrame, stroke } from '../../artkit/core.js';
import { actor } from '../../artkit/puppet.js';
import { animalFrame } from '../../artkit/animals.js';
const INK = '#1b1210', TAU = Math.PI * 2, out = (d, w = 2.6) => line(d, INK, w, { closed: 1, t0: .6, t1: .6 }), WATER = mix(T.blue, T.white, .4);
export let c = null; export const pen = (x) => { c = x; };
export const at = (x, y, s, r, fn, sy = s) => { c.save(); c.translate(x, y); if (r) c.rotate(r); c.scale(s, sy); fn(); c.restore(); };
const has = new Map(), put = (n) => { let q = has.get(n); if (!q) has.set(n, q = celCanvas(n, 4)); c.drawImage(q.c, q.x, q.y, q.w, q.h); };
export const yard = (n) => put('sand:' + n), own = (n) => put('build:' + n);

as('build:', () => {
  const D = (n, b, f) => cel(n, b, f, { rough: .5 });
  D('swat', [-34, -46, 34, 58], () => { line('24,54 0,-6', INK, 7); line('24,54 0,-6', T.yellow, 4); const P = '-27,-14! -8,-40! 14,-26! -5,1!'; paint(P, lt(T.red, .25), { coat: .3 }); inside(P, () => { for (let i = -60; i < 60; i += 7) { line([[i, -44], [i + 28, 6]], INK, 1.3, { even: 1 }); line([[i + 28, -44], [i - 8, 6]], INK, 1.3, { even: 1 }); } }); out(P); });
  D('fly', [-18, -16, 18, 10], () => { dab(0, 0, 8, 5, INK); dab(-9, 0, 4, 4, INK); for (const a of [-1, 1]) { const W = ell(8, .5, 9, 3 + a * 6, -8); paint(W, mix(T.grey, T.white, .5), { coat: 0 }); line(W, INK, 1.4, { closed: 1 }); } });
  D('flames', [-24, -48, 24, 12], () => { for (const [k, col] of [[1, T.red], [.72, mix(T.red, T.yellow, .6)], [.42, lt(T.yellow, .3)]]) { const P = [[0, -44, 1], [8, -28], [18, -22], [20, -6], [12, 6], [0, 9], [-13, 6], [-20, -8], [-13, -24], [-9, -18], [-6, -32]].map(([x, y, q]) => [x * k, 7 + (y - 7) * k, q]); paint(P, col, { dir: 88, bw: 4 }); if (k === 1) out(P, 2.4); } });
  D('eyes', [-46, -22, 46, 22], () => { for (const k of [-1, 1]) { const E = [[k * 23 - 19, 0, 1], [k * 23, -14], [k * 23 + 19, 0, 1], [k * 23, 12]]; paint(E, '#fbf4e2', { coat: 0 }); dab(k * 23, -1, 9, 9.5, '#3a2013'); dab(k * 23, -1, 4.6, 5, INK); dab(k * 23 - 3, -4, 2.2, 2.2, '#fff'); line(E, INK, 2.6, { closed: 1 }); line([[k * 23 - 18, -13], [k * 23, -20], [k * 23 + 18, -13]], INK, 3); } });
  D('hull', [-96, -84, 96, 18], () => { const C = '-34,-22! -34,-58! 40,-58! 40,-22!'; paint(C, lt(T.white, .3), { dir: 86, bw: 6 }); for (const x of [-18, 6, 30]) { dab(x - 3, -41, 8, 8, INK); dab(x - 3, -41, 5.6, 5.6, mix(T.blue, T.white, .6)); } out(C); const R = '-42,-58! 48,-58! 44,-68! -38,-68!'; paint(R, T.yellow, { dir: 3 }); out(R); const H = '-88,-26! 88,-26! 66,12! -60,12!'; paint(H, T.red, { dir: 3, bw: 7 }); inside(H, () => { paint('-95,-26! 95,-26! 95,-17! -95,-17!', lt(T.white, .3), { coat: 0 }); paint('-80,2! 90,2! 90,20! -80,20!', dk(T.red, .3), { coat: .3 }); }); out(H, 3.2); });
  D('frame', [-60, -54, 60, 54], () => { const w = 9; for (const P of [[[-56, -50, 1], [56, -50, 1], [56, -50 + w, 1], [-56, -50 + w, 1]], [[-56, 50 - w, 1], [56, 50 - w, 1], [56, 50, 1], [-56, 50, 1]], [[-56, -50, 1], [-56 + w, -50, 1], [-56 + w, 50, 1], [-56, 50, 1]], [[56 - w, -50, 1], [56, -50, 1], [56, 50, 1], [56 - w, 50, 1]]]) { paint(P, mix(T.yellow, T.earth, .3), { coat: .5 }); out(P, 1.8); } });
  D('sea', [-92, -16, 92, 34], () => { const P = [[-88, -4, 1], ...Array.from({ length: 12 }, (_, i) => [-80 + i * 14.5, i % 2 ? -10 : -3]), [88, -4, 1], [88, 30, 1], [-88, 30, 1]]; paint(P, WATER, { dir: 3, bw: 6 }); line(P.slice(0, 14).map(([x, y]) => [x, y]), T.blue, 3); for (const [x, y] of [[-50, 12], [4, 17], [48, 9]]) line([[x - 10, y], [x, y - 4], [x + 10, y]], lt(WATER, .5), 2.4); });
  D('hunger', [-34, -30, 34, 28], () => { const P = [[-17, -22, 1], [17, -22, 1], [14, -15], [25, 4], [14, 22], [-14, 22], [-25, 4], [-14, -15]], q = '#a7603f'; paint(P, q, { dir: 70, bw: 6 }); line(P, T.black, 2.6, { closed: 1 }); dab(0, -22, 16, 4, T.black); for (const k of [-1, 1]) { dab(k * 8, -6, 5.4, 5.8, T.black); dab(k * 8, -6, 4.4, 4.8, T.white); dab(k * 8, -4.8, 2.3, 2.6, T.black); line([[k * 14, -15], [k * 2.5, -11]], T.black, 2.8, { even: 1 }); } dab(0, 9, 9, 7.5, '#33130f'); for (const k of [-5, 0, 5]) paint([[k - 2.4, 3.4, 1], [k + 2.4, 3.4, 1], [k, 7.6, 1]], T.white, { coat: 0 }); });
});

// ---- people, each made once and stepped by the film
export const cast = {}; const who = (k, preset, o, set) => { cast[k] = actor(typeof preset === 'string' ? { preset, ...o } : preset, { x: 0, y: 0, s: 1, ...o }); set?.(cast[k]); };
who('child', 'beads', { face: 'smile', pose: 'wave' }); who('fireman', 'father', { helmet: 'red', wear: { col: T.red, trim: T.yellow }, face: 'smile' }, (a) => { a.t.p.ride = 1; }); who('plain', 'father', { face: 'neutral' });
who('fisher', 'father', { face: 'smile', pose: 'point', facing: 'left' }, (a) => { a.t.p.fy += 150; a.t.p.fx *= .86; }); who('singer', 'beads', { face: 'joy' }, (a) => a.say(1e9)); who('me', 'beads', { face: 'sad' }); who('you', 'lowcut', { face: 'neutral' }); who('dad', 'father', { face: 'neutral' });
const person = (k, s, x = 0, y = 0) => at(x, y, s, 0, () => paintFrame(c, cast[k].items(), 2));
let shade = null; const shadow = () => { if (!shade) { shade = document.createElement('canvas'); shade.width = 700; shade.height = 1000; const x = shade.getContext('2d'), keep = c; x.setTransform(1.6, 0, 0, 1.6, 350, 960); paintFrame(x, cast.plain.items(), 2); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#6b5a4c'; x.fillRect(0, 0, 700, 1000); c = keep; } return shade; };
export const smoke = (t, x = 0, y = 0) => { for (let i = 0; i < 5; i++) { const q = (Math.abs(t) * .42 + i * .2) % 1; c.save(); c.globalAlpha = .55 * Math.min(1, Math.abs(t) * 2) * (1 - q); c.fillStyle = '#6e6862'; c.beginPath(); c.ellipse(x + Math.sin(i * 2.3 + q * 4) * 16, y - q * 150, 13 + q * 26, 11 + q * 22, 0, 0, TAU); c.fill(); c.restore(); } };
/** fire on its logs, k: how high. The flames sway a little */
export const fire = (t, k = 1, s = 4) => { at(0, -10 * s, s * .9, 0, () => { if (k > .02) at(0, 6, 1 + Math.sin(t * 9) * .02, Math.sin(t * 5) * .03, () => own('flames'), k * (1 + Math.sin(t * 11) * .045)); at(0, 4, 1, 0, () => yard('logs')); }); };
/** the swatter over something. u: 0 raised, 1 down */
export const swat = (u, x = 0, y = 0, s = 3.2) => at(x + 120 - 62 * u, y - 210 + 185 * u, s, .55 - 1.25 * u, () => own('swat'));
export const beat = (t, from = .9) => { const q = t - from; return q < -.35 ? 0 : q < 0 ? -.25 * Math.sin((q + .35) / .35 * Math.PI) + Math.max(0, (q + .14) / .14) : q < .25 ? 1 : Math.max(0, 1 - (q - .25) / .35); };
const truck = (kind, t, moving) => at(0, -8, 1.9, 0, () => { yard(kind); for (const x of [-50, 48]) at(x, -13, 1, -moving * .06, () => yard('wheel')); });
const note = (t, i) => { const q = (t * .45 + i * .33) % 1; c.save(); c.globalAlpha = Math.min(1, q * 6, (1 - q) * 3); at(70 + q * 90, -230 - q * 90 + Math.sin(q * 9 + i) * 12, 1.7, Math.sin(q * 6) * .2, () => yard('note')); c.restore(); };
const pot = (t) => { at(0, 0, 2.5, 0, () => { at(0, -14, .62, 0, () => own('flames'), .5 + Math.sin(t * 11) * .03); yard('pot'); }); smoke(t, 0, -190); };
const donkey = (k) => at(0, 0, 2, 0, () => { for (const x of [-26, 30]) at(x, -36, 1, 0, () => yard(k + 'Leg')); yard(k); for (const x of [-16, 40]) at(x, -36, 1, 0, () => yard(k + 'Leg')); });
const house = (k) => at(0, -4, 1.62, 0, () => yard(k));
const dog = (s, x = 0) => at(x, 0, s, 0, () => paintFrame(c, animalFrame('laneDog', { ph: 0, tongue: 1 }), 2));
const hop = (t) => Math.abs(Math.sin(t * 4)) * 16 * (t % 2.4 < 1.57 ? 1 : 0);

export const PIC = {
  pa(t) { at(-34, -14, 2.6, 0, () => own('fly')); swat(beat(t % 2.6, .8), -34, 6); },
  ina(t) { fire(t); },
  pana(t) { const q = t % 3.4, h = q < .9 ? 1 : 0; fire(t, h ? 1 : Math.max(0, 1 - (q - .9) * 9)); if (!h) smoke(q - .9, 0, -60); swat(beat(q), 0, -10); },
  panapana(t) { for (const x of [-120, 120]) at(x, 0, .5, 0, () => { fire(t, 0); smoke(t + .8 + x, 0, -50); }); person('fireman', .56); },
  oko(t, o = {}) { truck('truck', t, o.moving ?? 0); }, firetruck(t, o = {}) { truck('firetruck', t, o.moving ?? 0); if (t % .6 < .3) { c.save(); c.globalAlpha = .45; c.fillStyle = '#6fa8ff'; c.beginPath(); c.arc(-78, -146, 24, 0, TAU); c.fill(); c.restore(); } },
  eja(t) { at(0, -110 - Math.abs(Math.sin(t * 3)) * 14, 4, Math.sin(t * 6) * .08, () => yard('fish')); }, peja(t) { at(0, -118 + Math.sin(t * 2) * 5, 3.3, 0, () => yard('rodman')); },
  a() { const q = shadow(); c.drawImage(q, -350 * .36, -960 * .36, 700 * .36, 1000 * .36); }, apeja(t) { person('fisher', .58, 70); at(-116, -120 + Math.sin(t * 2) * 5, 3, 0, () => yard('rodman')); },
  da(t) { at(0, -130, 3.4 + Math.sin(t * 5) * .2, Math.sin(t * 2) * .12, () => yard('i_da')); }, dana: pot,
  i() { at(0, -140, 2.5, 0, () => own('frame')); }, idana(t) { at(0, -48, .76, 0, () => pot(t)); PIC.i(); },
  ile: () => house('home'), kitchen(t) { house('kitchen'); smoke(t, 71, -252); }, school: () => house('school'), iwe(t) { at(0, -110, 3.4, Math.sin(t * 2) * .05, () => yard('book')); },
  donkey: () => donkey('donkey'), zebra: () => donkey('zebra'), abila() { at(0, -120, 3.6, 0, () => yard('i_abila')); },
  omo() { person('child', .56); }, ehoro(t) { at(0, 0, 3, 0, () => yard('rabbit')); }, bunny(t) { at(-60, 0, 2.7, 0, () => yard('rabbit')); at(110, -hop(t), 1.5, 0, () => yard('rabbit')); }, aja() { dog(.82); }, puppy(t) { dog(.74, -80); at(150, -hop(t), .36, 0, () => paintFrame(c, animalFrame('laneDog', { ph: 0, tongue: 1 }), 2)); },
  ko(t) { at(0, -130, 3.4 + Math.sin(t * 4) * .06, 0, () => yard('i_ko')); }, orin(t) { at(0, -125, 3, Math.sin(t * 3) * .07, () => yard('speaker')); }, korin(t) { person('singer', .58); for (const i of [0, 1, 2]) note(t, i); },
  oju(t) { at(0, -120, 3, 0, () => own('eyes'), t % 2.6 > 2.42 ? .4 : 3); }, omi(t) { at(Math.sin(t * 1.6) * 6, -70, 1.75, 0, () => own('sea')); }, ojuomi(t) { PIC.omi(t); at(Math.sin(t * 1.6) * 6, -76, 1.5, 0, () => own('eyes'), t % 2.6 > 2.42 ? .2 : 1.5); },
  boat(t) { at(Math.sin(t * 1.3) * 10, -84 + Math.sin(t * 2) * 4, 1.9, Math.sin(t * 1.7) * .035, () => own('hull')); at(Math.sin(t * 1.6) * 6, -52, 2.1, 0, () => own('sea')); }
};
/** hunger, with its two hands. grip: it is squeezing */
export const hunger = (x, y, s, t, grip) => { const h = Math.abs(Math.sin(t * 5)), ink = (p, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(...p[0]); c.quadraticCurveTo(...p[1], ...p[2]); c.stroke(); }; at(x, y, s, 0, () => { for (const k of [-1, 1]) { const e = grip ? [k * 25, 14 - h * 11] : [k * 27, 10], q = [[k * 13, 2], [k * 25, 4], e]; ink(q, INK, 8); ink(q, '#a7603f', 5); } own('hunger'); }); };
export { person };
export const step = (ms, clock) => { for (const a of Object.values(cast)) a.step(ms, clock); };
export const wall = (x, W, H, G) => { x.fillStyle = '#e9cd92'; x.fillRect(0, 0, W, G); };
