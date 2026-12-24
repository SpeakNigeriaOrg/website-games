// The yard behind a house: the house and its cookhouse, a fire, a mat of food, the river bank, and the people who belong to them. The stage, its light and its hand
// are the classroom's (../space-class/stage.js). Knows nothing about words or rounds.
import { face, box, gl, gd, board, Build } from '../space-class/kit.js';
import { createStage } from '../space-class/stage.js';
const X = 2, ZB = -1.95, ZF = 2, wood = mix(T.earth, T.yellow, .3), ground = mix('#d3a877', T.white, .22), dark = mix(ground, T.black, .34);
// the river comes in from the right: its bank, corner by corner
const BANK = [[.62, ZF], [.78, 1.55], [.72, 1.2], [1.0, .86], [1.42, .74], [X, .66]];
let fires = [], steam;

function shell() {
  const b = new Build(); box(b, -X - .06, X + .06, -.2, -.004, ZB, ZF + .02, mix(T.earth, T.black, .25), { line: .03 });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) gd(b, 'soil', -X + X / 2 * (i + .5), ZB + (ZF - ZB) / 4 * (j + .5), X / 2, (ZF - ZB) / 4, '#ffffff', 0);
  for (let i = 0; i < BANK.length - 1; i++) { const [p, q] = [BANK[i], BANK[i + 1]]; gl(b, ...p, ...q, .13, mix(T.earth, T.black, .15), 'line', .012); gl(b, ...p, ...q, .035, T.black, 'line', .016); }
  for (const [x, z, w, d] of [[-1.2, -1.1, 1.9, .3], [.85, -.92, 2.1, .3], [.94, -.62, 1.15, .3], [-.39, -.52, .62, .2], [-.36, .6, .6, .18], [-1.5, -.42, .75, .2], [-1.1, .36, .5, .18], [-.3, 1.05, 1.05, .5], [-1.6, 1.34, .5, .18], [-1.14, 1.62, .5, .16], [.3, 1.17, .5, .18], [1.6, .36, .55, .2], [.4, 1.74, .5, .18]]) gd(b, 'blot', x + .05, z, w, d, dark, .006);
  gd(b, 'solid', -.34, 1, 1.12, .66, lt(T.red, .14), .012); for (const z of [.72, 1.28]) gd(b, 'solid', -.34, z, 1.12, .06, T.yellow, .016); for (const [p, q] of [[[-.9, .67], [.22, .67]], [[-.9, 1.33], [.22, 1.33]], [[-.9, .67], [-.9, 1.33]], [[.22, .67], [.22, 1.33]]]) gl(b, ...p, ...q, .02, T.black, 'line', .02); // the mat
  return b;
}
/** The river, with a piece of its own to be touched: it is the same water as in the bucket. */
function river() { const b = new Build(), y = .009; for (let i = 0; i < BANK.length - 1; i++) { const [[x0, z0], [x1, z1]] = [BANK[i], BANK[i + 1]], u = (x) => (x - .6) / 1.4, v = (z) => (ZF - z) / 1.4; b.q([x0, y, ZF], [x1, y, ZF], [x1, y, z1], [x0, y, z0], 'water', '#ffffff', { uv: [u(x0), 0, u(x1), Math.max(.01, v((z0 + z1) / 2))] }); } return b; }

function furnish({ scene, one, two, thing, deco, B0, paintSky, run, wait }) {
  const room = shell().mesh(one); scene.add(room); paintSky(); const water = river().mesh(one); scene.add(water);
  deco('banana', -1.86, -1.02, .95); deco('banana', -.18, -1.72, 1.05); for (const p of [[1.86, .52, .26], [-1.84, .28, .24], [1.02, .7, .24]]) deco('tuft', ...p);
  const roof = (b, w, d, h, col) => { box(b, -w / 2 - .1, w / 2 + .1, h, h + .13, -d - .06, .12, col, { line: .018, top: lt(col, .12) }); for (let x = -w / 2; x < w / 2 + .08; x += .15) gl(b, x, -d, x, .1, .014, T.black, 'line', h + .138); };
  // the house, closed; the cookhouse, open in front. The foot of each is the middle of its front
  thing('ile_home', [-1.17, 0, -1.26], 1.42, 1.3, [B0((b) => { const f = box(b, -.71, .71, 0, 1.16, -.66, 0, lt(T.yellow, .5), {}); f.z.put('front', 0, 0, 1.42, 1.16, { t: 0, d: .008 }); f.z.frame(0, 0, 1.42, 1.16, .024); roof(b, 1.42, .66, 1.16, T.red); })]);
  thing('ile_idana_kitchen', [.88, 0, -1.08], 1.86, 1.44, [B0((b) => { const w = .93, d = .82, h = 1.3; face(b, -w, 0, -d, 'z').put('cookroom', 0, 0, 2 * w, h, { t: 0, d: 0 }); for (const [x, dir] of [[-w, 'l'], [w, 'r']]) { const f = face(b, x, 0, dir === 'l' ? 0 : -d, dir); f.wall(0, 0, d, h, lt(T.blue, .5)); f.ln(0, 0, d, 0, .02); f.ln(0, 0, 0, h, .02); } for (const x of [-w - .05, w - .05]) box(b, x, x + .1, 0, h, -.08, .02, wood, { cell: 'plank', line: .016 }); roof(b, 2 * w, d, h, mix(T.grey, T.black, .16)); }, two)], { cy: .92, h: .9 });
  const person = (id, cell, at, w, h, o = {}) => thing(id, at, w, h, [board(cell, CELLS[cell].mw * (o.k ?? .9), two)], { flat: 1, ...o });
  const mum = person('dana_cook', 'mother', [1.02, 0, -.62], .92, 1.4); steam = board('steam', .3, two); steam.position.set(-.38, .78, .012); steam.raycast = () => {}; mum.g.add(steam);
  const fire = thing('ina_fire', [-.4, 0, -.52], .5, .5, [board('fire0', .52, two), board('fire1', .52, two)], { flat: 1 }); fires = fire.g.children; fires[1].visible = false;
  person('pa_kill', 'killer', [-1.42, 0, -.4], .78, 1.08); person('ebi_n_pa_e_you_hungry', 'hungry', [-1.1, 0, .34], .46, 1.24);
  person('jije_eating', 'eater', [-.36, 0, .62], .5, .68);
  thing('ounje_food', [-.34, .02, 1.02], .86, .33, [board('food', .86, two)], { flat: 1 });
  person('mu_omi_drink_water', 'drinker', [-1.62, 0, 1.3], .5, 1.08); const omi = thing('omi_water', [-1.12, 0, 1.6], .36, .36, [board('bucket', .37, two)], { flat: 1 }); water.userData.thing = omi;
  person('peja_to_fish', 'angler', [.66, 0, 1.12], 1.1, 1.5, { cy: .7, ox: -.36 }); person('apeja_fisherman', 'catcher', [1.66, 0, .3], .62, 1.62, { k: .82 });
  thing('eja_fish', [.4, 0, 1.72], .46, .33, [board('fish', .47, two)], { flat: 1 });
  const body = board('father', CELLS.father.mw * .9, two), speaker = thing('okunrin_man', [-.24, 0, -1.12], .5, 1.66, [body], { flat: 1 }), mouth = board('mouth', .066, two); mouth.position.set(-.05, 1.37, .012); mouth.visible = false; mouth.raycast = () => {}; body.add(mouth);
  // the fire licks up when it is spoken of, and the rice steams
  const lick = (ms) => run(ms, (k) => { const s = Math.floor(k * ms / 130) % 2; fires[0].visible = k >= 1 || !s; fires[1].visible = k < 1 && !!s; }, { key: 'lick' }), boil = (ms) => run(ms, (k) => { steam.position.y = .78 + (k >= 1 ? 0 : (k * ms / 900 % 1) * .14); }, { key: 'boil' });
  return { room, extra: [water], speaker, body, mouth, plays: { ina_fire: 'lick', dana_cook: 'boil', peja_to_fish: 'cast' }, does: { lick: () => lick(2400), boil: () => boil(2700), cast: (t) => run(900, (k) => { t.g.rotation.z = k >= 1 ? 0 : Math.sin(k * Math.PI * 2) * -.07; }, { key: 'cast' }) } };
}
export const { light, run, wait, hop, shake, dadNo, dadYes, dadTalk, dadHush, dadStep, dadHead, act, view, visibleNow, plain, visibleAt, rectOf, pick, arc, yawForAll, yawFor, STAT, whenTurned, hand } = createStage({
  SKY: '#cfdcd6', clear: true, LIMIT: .8, yaw: -.2, fit: { span: 4.6, up: 4.6, across: 4.3 }, tall: [.6, .62], wide: [.46, .7], back: [-.24, -1.12], front: [.02, .16], furnish });
