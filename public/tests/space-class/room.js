// The classroom with a veranda in front, and the things in it. The stage it stands on, its light and its hand are stage.js, shared with the yard (../space-yard/room.js).
// Knows nothing about words or rounds.
import { face, box, gl, gd, board, Build } from './kit.js';
import { createStage } from './stage.js';
const X = 2, ZB = -2, ZF = 1.2, ZV = 2, H = 2.3; // half width; back wall, front of the room, front of the veranda; wall height (m)
const wallC = lt(T.yellow, .68), wallB = lt(mix(T.green, T.blue, .45), .62), wood = mix(T.earth, T.yellow, .3);
let tvOn, gear;
function furnish({ scene, one, two, thing, deco, B0, paintSky, run, wait }) {
// ---- what never moves: one mesh
function shell() {
  const b = new Build(); box(b, -X - .06, X + .06, -.16, -.004, ZB, ZF + .02, mix(T.earth, T.black, .25), { line: .03 }); box(b, -X - .06, X + .06, -.2, -.07, ZF, ZV, lt(T.grey, .15), { line: .03, top: lt(T.grey, .35) });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const s = X / 2, t = (ZF - ZB) / 3; gd(b, 'floor', -X + s * (i + .5), ZB + t * (j + .5), s, t, '#ffffff', 0); }
  const D = ZF - ZB, B = face(b, -X, 0, ZB, 'z'), L = face(b, -X, 0, ZF, 'l'), R_ = face(b, X, 0, ZB, 'r');
  for (const [f, w, c] of [[B, 2 * X, wallC], [L, D, wallB], [R_, D, wallB]]) { f.wall(0, 0, w, H, c); f.put('solid', 0, 0, w, .5, { tint: T.blue, d: .008 }); f.ln(0, .5, w, .5, .022); f.ln(0, 0, w, 0, .025); f.ln(0, H, w, H, .05); f.ln(0, 0, 0, H, .025); f.ln(w, 0, w, H, .025); }
  // the board the class writes on, between the two windows, with its ledge
  B.put('board', 1.36, .96, 1.36, .9, { t: 0, d: .03 }); B.put('solid', 1.34, .9, 1.4, .05, { tint: wood, d: .07 }); B.ln(1.34, .9, 2.74, .9, .02, T.black, .08);
  // the teacher's table: closed in front, so what is behind it is not seen from here
  const t = box(b, .62, 1.52, 0, .6, -1.42, -.98, wood, { cell: 'plank', top: lt(wood, .14), topCell: 'plank' }); t.z.frame(.08, .1, .74, .38, .016);
  // low shelf by the left wall, small stand for the machine, step for the zebra, rug and shadows
  const s = box(b, -1.96, -1.56, 0, .42, -1.72, -.8, T.yellow, {}); s.l.frame(.06, .06, .36, .28, .016); s.l.frame(.5, .06, .36, .28, .016);
  box(b, 1.3, 1.84, 0, .34, -.5, -.04, wood, { cell: 'plank' }); box(b, 1.2, 1.9, 0, .1, .44, .78, lt(T.red, .1), {});
  const sh = mix('#d9c7a4', T.black, .42); for (const [x, z, w, d] of [[1.16, -.9, 1.1, .4], [-1.45, -1.2, .4, 1], [-.42, .42, 1.15, .7], [1.62, -.2, .7, .5], [.62, .5, .5, .2], [1.6, .66, .8, .4]]) gd(b, 'blot', x + .05, z, w, d, sh, .008);
  gd(b, 'solid', -1.3, .74, .96, .66, lt(T.green, .25), .006); gl(b, -1.78, .41, -.82, .41, .025, T.black, 'line', .012); gl(b, -1.78, 1.07, -.82, 1.07, .025, T.black, 'line', .012); gl(b, -1.78, .41, -1.78, 1.07, .025, T.black, 'line', .012); gl(b, -.82, .41, -.82, 1.07, .025, T.black, 'line', .012); gd(b, 'blot', -1.25, .72, .56, .2, dk(T.green, .2), .014);
  // the pupils' desk and bench
  for (const x of [-.84, .02]) for (const z of [.2, .56]) box(b, x, x + .05, 0, .43, z, z + .05, T.blue, { line: .01 }); box(b, -.9, .12, .43, .49, .14, .66, wood, { cell: 'plank', top: lt(wood, .2), topCell: 'plank' }); box(b, -.84, .06, .2, .25, .78, .98, wood, { cell: 'plank', line: .014 }); for (const x of [-.78, -.04]) box(b, x, x + .05, 0, .2, .84, .9, T.blue, { line: .01 });
  // rail for the striped cloth; posts of the veranda
  L.ln(.04, 1.86, .74, 1.86, .035, mix(T.earth, T.black, .4), .07); gd(b, 'blot', .55, 1.62, .5, .2, mix(T.grey, T.black, .25), -.055);
  return b.mesh(one);
}
const room = shell(); scene.add(room); paintSky();
for (const p of [[-1.68, 1.62, .4], [1.72, 1.66, .4]]) deco('plant', ...p).position.y = -.07;
const wallThing = (id, cell, side, at, w, h, k = .05) => thing(id, at, side === 'z' ? w : .06, h, [B0((b) => { const f = side === 'z' ? face(b, -w / 2, 0, 0, 'z') : side === 'l' ? face(b, 0, 0, w / 2, 'l') : face(b, 0, 0, -w / 2, 'r'); f.put(cell, 0, 0, w, h, { t: 0, d: .012 }); if (k) { for (const [x, y, a, c] of [[-k, -k, w + 2 * k, k], [-k, h, w + 2 * k, k], [-k, 0, k, h], [w, 0, k, h]]) f.put('solid', x, y, a, c, { tint: T.white, d: .05 }); f.frame(0, 0, w, h, .018, T.black, .055); f.frame(-k, -k, w + 2 * k, h + 2 * k, .018, T.black, .055); } })], side === 'z' ? {} : { d: w });
wallThing('ile_home', 'house', 'z', [-1.29, .96, ZB + .01], 1.04, .9); wallThing('ile-iwe_school', 'school', 'z', [1.35, .96, ZB + .01], 1.04, .9);
wallThing('ile_idana_kitchen', 'kitchen', 'r', [X - .01, .92, -1.18], 1.2, .95); wallThing('aworan_picture', 'photo', 'r', [X - .01, 1.02, .42], .86, .69, 0);
wallThing('abila_striped', 'stripes', 'l', [-X + .05, .86, .8], .62, .98, 0);
tvOn = B0((b) => face(b, .06, .015, .485, 'l').put('tvon', 0, 0, .97, .57, { t: 0, d: .01 })); tvOn.visible = false;
thing('ero_amohunmaworan_television', [-X + .06, 1.12, -.12], .1, .6, [B0((b) => { const f = box(b, -.04, .05, 0, .6, -.5, .5, T.black, { line: .012 }); f.l.put('tvoff', .015, .015, .97, .57, { t: 0, d: .006 }); }), tvOn], { d: 1 });
thing('ero_asoromagbesi_radio', [1.02, .605, -1.2], .52, .36, [board('radio', .52, two)], { flat: 1 });
gear = board('gear', .25, two); gear.geometry.translate(0, -.125, 0); gear.position.set(.165, .165, .012); thing('ero_machine', [1.57, .345, -.26], .56, .6, [board('mill', .56, two), gear], { flat: 1 });
thing('ketekete_donkey', [-1.74, .425, -1.26], .72, .68, [board('donkey', .72, two)], { flat: 1 }); thing('ketekete_abila_zebra', [1.55, .105, .62], .76, .72, [board('zebra', .76, two)], { flat: 1 });
thing('ehoro_rabbit', [-1.3, .01, .72], .62, .58, [board('rabbit', .62, two)], { flat: 1 }); thing('omo_ehoro_baby_bunny', [1.56, 0, -1.7], .46, .43, [board('bunny', .46, two)], { flat: 1 });
thing('omo_ologbo_kitten', [.5, -.065, 1.6], .56, .49, [board('kitten', .56, two)], { flat: 1 });
const bookM = board('book', .56, two); bookM.rotation.x = -1; thing('iwe_book', [-.4, .5, .54], .56, .24, [bookM], {});
thing('omo_child', [.62, 0, .42], CELLS.girl.mw * .9, 1.02, [board('girl', CELLS.girl.mw * .9, two)], { flat: 1 });

// the teacher
const dadM = board('father', CELLS.father.mw * .95, two), dadT = thing('okunrin_man', [.02, 0, -1.55], .5, 1.72, [dadM], { flat: 1 });
const mouth = board('mouth', .073, two); mouth.position.set(-.05, 1.445, .012); mouth.visible = false; mouth.raycast = () => {}; dadM.add(mouth);
return { room, speaker: dadT, body: dadM, mouth, plays: { ero_machine: 'work', ero_amohunmaworan_television: 'on' }, does: {
  on: async () => { tvOn.visible = true; await wait(3200); tvOn.visible = false; },
  work: async (t) => run(2200, (k) => { gear.rotation.z = -k * Math.PI * 4; t.g.position.x = t.home[0] + (k >= 1 ? 0 : Math.sin(k * 160) * .008); if (k >= 1) gear.rotation.z = 0; }, { key: 'work' }),
} };
}
export const { light, run, wait, hop, shake, dadNo, dadYes, dadTalk, dadHush, dadStep, dadHead, act, view, visibleNow, plain, visibleAt, rectOf, pick, arc, yawForAll, yawFor, STAT, whenTurned, hand } = createStage({
  SKY: '#cfdcd6', fit: { span: 4.6, up: 4.6, across: 4.3 }, tall: [.56, .7], wide: [.42, .78], back: [.02, -1.55], front: [.02, -.55],
  hideWhen: { ero_amohunmaworan_television: (cam) => cam.x > -X, abila_striped: (cam) => cam.x > -X }, furnish });
