// What can be done here and what comes of it. Every state stays as it was left until something changes it. Nothing is asked and nothing can go wrong.
// touch(id) does the thing; drop(id, where) is for loose things carried by a finger. say(key) is called when what the recording describes can be seen.
import { sfx } from '../engine/engine.js';
import * as R from './room.js';
const { move, wait, squash, rock, run, burst, show, HOME } = R, TT = .5, BT = .46;
const SLOT = { plate: [-.52, TT, .06], cup: [-.2, TT, .17], key: [-.82, TT, .22], book: [-.84, TT, -.08] }, PILLOW = [-1.65, BT, -1.24], UNDER = [-1.5, .01, .26], DADOUT = [.98, .01, .02], OWN = ['laugh', 'jump', 'dance', 'clap', 'sing'];
export const S = { door: 0, win: 0, lamp: 1, clock: 0, dog: 'awake', cloth: 'clean', cup: 'empty', plate: 'empty', shirt: 'a', hat: false, shoes: 'dirty', puddle: 0, pool: 'bucket', child: 'stand', own: 0, zone: { cup: 'floor', plate: 'table', book: 'floor', key: 'floor', pillow: 'floor', shoes: 'floor' }, at: {} };
for (const id of ['child', 'dad', 'friend', 'elder', 'dog', 'ball', 'cloth', ...Object.keys(S.zone)]) S.at[id] = [...HOME[id]];
// the shoes: S.zone.shoes is a place, or whoever has them on; then they are where that person is
const FEET = ['child', 'dad', 'friend', 'elder'], worn = () => (FEET.includes(S.zone.shoes) ? S.zone.shoes : null); { let lie = S.at.shoes; Object.defineProperty(S.at, 'shoes', { enumerable: true, get: () => (worn() ? S.at[worn()] : lie), set: (v) => { lie = v; } }); }
const C = { legs: 'stand', arms: 'down', head: 'calm', shirt: 'a', hat: false }, pose = (o) => { Object.assign(C, o, { hat: S.hat }); if (C.shirt !== 'n' || o.legs) C.shirt = S.child === 'tub' ? 'n' : S.shirt; C.shoes = worn() === 'child' && R.holding() !== 'shoes' ? S.shoes[0] : ''; R.look(C); };
/** The shoes on whoever has them on; in a finger they are off. */
const dress = () => { R.wear(R.holding() === 'shoes' ? null : worn(), S.shoes === 'dirty'); pose({}); };
let say = () => {}, token = 0; export const onSay = (fn) => { say = fn; };
const POSES = { stand: ['stand', 'down', 'calm'], chair: ['sit', 'down', 'calm'], floor: ['cross', 'down', 'calm'], bed: ['stand', 'down', 'sleep'], tub: ['none', 'wide', 'glad'], toys: ['cross', 'wide', 'glad'], fallen: ['cross', 'wide', 'calm'], crying: ['cross', 'tum', 'cry'] };
const posed = () => { const [legs, arms, head] = POSES[S.child]; pose({ legs, arms, head }); };
/** Everything as the state says it is. */
function settle(first) {
  for (const id of ['child', 'dad', 'friend', 'elder', 'dog', 'kitten', 'ball', 'cloth']) R.still(id);
  const far = (id) => { const p = R.placeOf(id); return Math.hypot(...p.map((v, i) => v - S.at[id][i])) > .02; };
  dress(); for (const id in S.at) if (id !== R.holding() && !(id === 'shoes' && worn()) && far(id)) move(id, S.at[id], first ? 1 : 420, { hops: ['child', 'dad', 'friend', 'dog'].includes(id) ? 2 : 0 });
  posed(); R.lie(S.child === 'bed'); show('bed', { blanket: S.child === 'bed' }); R.dogLook(S.dog === 'asleep' ? 'dog_curl' : 'dog_stand'); R.things.ball.g.visible = true; R.flow(false);
  show('lamp', { on: !!S.lamp, off: !S.lamp, glow: !!S.lamp }); show('cup', { full: S.cup === 'full', empty: S.cup !== 'full' }); show('plate', { full: S.plate === 'full', empty: S.plate === 'empty', bits: S.plate === 'broken' });
  show('cloth', { up: S.cloth === 'clean', down: S.cloth === 'dirty' }); show('shirt', { b: S.shirt === 'a', a: S.shirt === 'b' }); show('hat', { t: !S.hat }); R.things.puddle.g.visible = !!S.puddle;
}
/** The state as a plain object, and the room put into such a state (class/: one device tells the others). Whatever was going on stops. */
export const snapshot = () => JSON.parse(JSON.stringify(S));
export function restore(s) {
  token++; const { zone, at, ...rest } = s; Object.assign(S, rest); Object.assign(S.zone, zone); for (const id in S.at) if (at[id]) S.at[id] = [...at[id]];
  R.things.puddle.g.scale.set(1, 1, 1); R.things.plate.g.scale.set(1, 1, 1); const [x, z] = POOL[S.pool]; R.things.puddle.g.position.set(x, .016, z); settle(); R.turnDoor(S.door); R.turnWin(S.win); run(260, () => R.dim(S.lamp ? 0 : 1), { key: 'dim' }); if (S.clock) R.tick(true); else R.untick();
}
function begin() { const mine = ++token; for (const id of ['dad', 'friend', 'dog']) S.at[id] = id === 'dad' && worn() === 'dad' ? DADOUT : HOME[id]; settle(); // whoever came to help goes back to their own place
  return () => mine === token; }
const dist = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
async function walk(id, to, how = {}) { const d = dist(R.placeOf(id), to), n = Math.max(1, Math.round(d * 2.2)); for (let i = 0; i < Math.min(n, 5); i++) setTimeout(() => sfx._tone(150 + (i % 2) * 24, .05, 'sine', .05), i * 110 + 60); S.at[id] = to; await move(id, to, 200 + d * 260, { hops: n, ...how }); }
/** The child leaves whatever it was in and goes there on its feet. */
async function go(to, live) { if (S.child !== 'stand') { S.child = 'stand'; R.lie(false); show('bed', { blanket: false }); posed(); } await walk('child', [to[0], .01, to[2] ?? to[1]]); return live(); }
const POOL = { bucket: [.42, 1.24], tap: [1.3, -.92] }, wet = (at) => { S.puddle = 1; S.pool = at; R.things.puddle.g.position.set(POOL[at][0], .016, POOL[at][1]); };
const near = (id, dx = -.26, dz = -.05) => { const p = S.at[id]; return [Math.max(-2, Math.min(2.15, p[0] + dx)), .01, Math.max(-1.2, Math.min(1.6, p[2] + dz))]; };
const place = (id, zone, at) => { S.zone[id] = zone; S.at[id] = at; return move(id, at, 480, { up: .35 }).then(() => { squash(id); sfx.bump(); }); };
async function slip(live) { const [x, z] = POOL[S.pool]; if (!await go([x, z - .08], live)) return; S.child = 'fallen'; sfx.splash(); burst('drop', [x, .1, z]); posed(); sfx._tone(500, .3, 'sine', .14, .3); await squash('child', 2); if (live()) say('slip'); }
/** Shoes come off for the bed and the bath, and stand beside it. */
const bare = (at) => { if (worn() !== 'child') return; S.zone.shoes = 'floor'; S.at.shoes = at; dress(); move('shoes', at, 380, { up: .2 }); };
/** Somebody puts them on. Father comes out into the yard, where his feet can be seen. */
async function putOn(who, live) {
  if (who === 'child' && (S.child === 'bed' || S.child === 'tub')) { await DO.child(live); if (!live()) return; }
  S.zone.shoes = who; R.wear(null, S.shoes === 'dirty'); if (who === 'dad') await walk('dad', DADOUT); if (!live()) return;
  const p = R.placeOf(who); await move('shoes', [p[0], .03, p[2] + .06], 420, { up: .3 }); if (!live()) return; dress(); sfx.pop(); squash(who, .9); if (who === 'child') pose({ arms: 'wide', head: 'glad' }); if (who === 'dad') rock('dad', 1500, .05, .03); return 'shoes_on_' + who;
}
const WATER = { tap: { put: [1.22, .2, -1.25], stand: [.86, -.98], out: [1.2, .01, -.62] }, tub: { put: [1.8, .27, .99], stand: [1.36, 1.2], out: [1.42, .01, 1.5] } };
async function washShoes(where, live) {
  const { put, stand, out } = WATER[where]; S.zone.shoes = 'floor'; S.at.shoes = out; dress(); if (where === 'tap') { sfx._noise(1.6, .14, 5200, 2600); R.flow(true); } move('shoes', put, 420, { up: .3 }); if (!await go(stand, live)) return;
  for (let i = 0; i < 6; i++) setTimeout(() => { if (!live()) return; pose({ arms: i % 2 ? 'clap' : 'wide', head: 'glad' }); squash('shoes', .9); if (!(i % 2)) { sfx._noise(.14, .14, 2500, 900); burst('drop', [put[0], put[1] + .12, put[2] + .1], 6); } }, i * 260);
  S.shoes = 'clean'; setTimeout(() => { if (!live()) return; R.flow(false); dress(); sfx.pop(); move('shoes', out, 480, { up: .3 }).then(() => squash('shoes')); }, 1700); return 'shoes_wash';
}
const EATAT = [-.5, -.44];

const DO = {
  async door() { S.door ^= 1; if (S.door) { sfx._tone(210, .4, 'sawtooth', .02, 1.5); await R.turnDoor(1); } else { await R.turnDoor(0, 340); sfx._tone(90, .22, 'square', .16, .5); sfx._noise(.12, .3, 900, 200); squash('dad', .5); } return S.door ? 'door_open' : 'door_shut'; },
  async win() { S.win ^= 1; if (S.win) sfx.whoosh(); await R.turnWin(S.win); if (!S.win) sfx.bump(); return S.win ? 'win_open' : 'win_shut'; },
  async lamp(live) { if (S.lamp) { await walk('dad', [-.84, .01, -1.12]); if (!live()) return; S.lamp = 0; } else S.lamp = 1; sfx._tone(1400, .03, 'square', .08); show('lamp', { on: !!S.lamp, off: !S.lamp, glow: !!S.lamp }); run(260, (k) => R.dim(S.lamp ? 1 - k : k), { key: 'dim' }); squash('lamp'); return S.lamp ? 'lamp_on' : 'lamp_off'; },
  async clock() { S.clock ^= 1; for (let i = 0; i < 4; i++) setTimeout(() => sfx._tone(i % 2 ? 900 : 1300, .04, 'triangle', .1), i * (S.clock ? 260 : 60)); S.clock ? R.tick(true) : R.untick(); squash('clock'); await wait(320); return S.clock ? 'clock_on' : 'clock_off'; },
  async bed(live) { if (S.child === 'bed') return DO.child(live); if (!await go([-1.0, .5], live)) return; bare(HOME.shoes); sfx.boing(); S.child = 'bed'; S.at.child = [-1.65, BT + .05, .06]; await move('child', S.at.child, 420, { up: .5 }); if (!live()) return; R.lie(true); posed(); show('bed', { blanket: true }); squash('bed', .4); sfx.snore(); burst('zed', [-1.6, .75, -.9], 2); return 'bed_sleep'; },
  async pillow(live) {
    if (S.zone.pillow === 'bed') { if (!await go([-1.0, .1], live)) return; pose({ arms: 'up' }); sfx.whoosh(); await place('pillow', 'floor', [-.95, .01, .62]); return live() ? 'pillow_throw' : null; }
    await walk('dad', near('pillow', .34, -.12)); if (!live()) return; const c = [-1.0, .01, -.3]; await move('pillow', [R.placeOf('dad')[0] - .05, .8, R.placeOf('dad')[2] + .08], 240); if (!live()) return; move('pillow', [c[0] - .05, .85, c[2] + .08], 420); await walk('dad', c); if (!live()) return; await place('pillow', 'bed', PILLOW); return live() ? 'pillow_bed' : null; },
  async shoes(live) { const on = worn(); if (on) { const at = on === 'dad' ? HOME.shoes : near(on, .42, .2); S.zone.shoes = 'floor'; S.at.shoes = at; dress(); if (on === 'dad') walk('dad', HOME.dad); squash(on, .6); await place('shoes', 'floor', at); return live() ? 'shoes_off' : null; }
    if (S.zone.shoes === 'under') { if (!await go([-1.05, .55], live)) return; await place('shoes', 'floor', [-1.0, .01, .72]); return live() ? 'shoes_out' : null; } if (!await go(near('shoes', .34, .1), live)) return; await go([-1.0, .5], live); if (!live()) return; sfx.whoosh(); await place('shoes', 'under', UNDER); return live() ? 'shoes_under' : null; },
  async chair(live) { if (S.child === 'chair') { pose({ arms: 'down', head: 'calm' }); sfx.tick(); await wait(120); return 'chair_still'; } if (!await go([-1.3, 1.24], live)) return; S.child = 'chair'; S.at.child = [-1.31, .03, 1.02]; await move('child', S.at.child, 260, { up: .16 }); posed(); squash('chair', .6); squash('child', .7); sfx.bump(); return live() ? 'chair_sit' : null; },
  async rug(live) { if (!await go([-.62, 1.12], live)) return; S.child = 'floor'; posed(); squash('child', 1.2); sfx.bump(); return 'floor_sit'; },
  async toys(live) { squash('toys'); if (!await go([-.42, 1.3], live)) return; S.child = 'toys'; posed(); sfx.pop(); rock('child', 1900, .05); move('toys', [-.05, .01, 1.42], 900, { hops: 3 }); [0, 260, 520].forEach((t, i) => setTimeout(() => sfx._tone(400 + i * 120, .08, 'triangle', .1), t)); return 'play'; },
  async tub(live) { if (S.child !== 'tub') { if (!await go([1.5, .8], live)) return; bare([1.36, .01, 1.42]); S.child = 'tub'; S.at.child = [1.82, .01, .93]; await move('child', S.at.child, 380, { up: .45 }); if (!live()) return; posed(); } sfx.splash(); burst('drop', [1.82, .35, 1]); squash('tub'); rock('child', 1700, .05); setTimeout(() => live() && (sfx.splash(), burst('drop', [1.7, .35, 1])), 800); return 'bathe'; },
  async child(live) {
    if (S.child === 'fallen') { S.child = 'crying'; posed(); rock('child', 2600, .025); burst('drop', [R.placeOf('child')[0], .5, R.placeOf('child')[2] + .05], 5); return 'cry'; }
    if (S.child === 'crying') { const p = S.at.child; await walk('dad', [p[0] - .56, .01, p[2] - .2]); if (!live()) return; S.child = 'floor'; pose({ legs: 'cross', arms: 'down', head: 'glad' }); rock('dad', 900, .03); sfx.pop(); return 'comfort'; }
    if (S.child !== 'stand') { const p = R.placeOf('child'), was = S.child; S.child = 'stand'; R.lie(false); show('bed', { blanket: false }); posed(); sfx.boing(); S.at.child = was === 'bed' ? [-1.0, .01, .5] : was === 'tub' ? [1.35, .01, 1.15] : was === 'chair' ? [-1.2, .01, 1.3] : [p[0], .01, p[2]]; await move('child', S.at.child, 380, { up: .3 }); squash('child'); return live() ? 'get_up' : null; }
    const k = OWN[S.own++ % OWN.length]; if (S.puddle && (k === 'jump' || k === 'dance')) return slip(live).then(() => null);
    if (k === 'jump') { pose({ arms: 'up', head: 'glad' }); sfx.boing(); await move('child', S.at.child, 520, { up: .55, ease: 'lin' }); squash('child', 1.4); sfx.bump(); }
    else if (k === 'laugh') { pose({ arms: 'tum', head: 'glad' }); rock('child', 1300, .05, .08); [0, 130, 260].forEach((t) => setTimeout(() => sfx._tone(620, .07, 'triangle', .08, 1.3), t)); }
    else if (k === 'dance') { const p = S.at.child; rock('child', 2200, .11, .08); [0, 220, 440, 660, 880, 1100, 1320, 1540].forEach((t, i) => setTimeout(() => { if (!live()) return; sfx.drum(i % 2 ? 1.5 : 1); pose({ arms: i % 2 ? 'up' : 'wide', head: 'glad' }); move('child', [p[0] + (i % 2 ? .1 : -.1), .01, p[2]], 180, { up: .1 }); }, t)); setTimeout(() => live() && settle(), 2300); }
    else if (k === 'clap') { for (let i = 0; i < 6; i++) setTimeout(() => { if (!live()) return; pose({ arms: i % 2 ? 'wide' : 'clap', head: 'glad' }); if (!(i % 2)) sfx._noise(.06, .3, 2600, 900); }, i * 170); setTimeout(() => live() && pose({ arms: 'clap', head: 'glad' }), 1050); }
    else { const p = S.at.child; pose({ arms: 'wide', head: 'glad' }); burst('note', [p[0] + .12, .85, p[2]], 3); [392, 440, 523, 440].forEach((f, i) => setTimeout(() => live() && sfx._tone(f, .2, 'triangle', .09), i * 190)); }
    await wait(180); return live() ? k : null; },
  async ball(live) {
    if (S.puddle && S.pool === 'bucket') return slip(live).then(() => null); if (!await go([-.14, .9], live)) return; const kick = () => { sfx._tone(130, .14, 'sine', .35, .5); sfx._noise(.07, .25, 1400, 300); }; pose({ legs: 'kick', arms: 'wide', head: 'glad' }); kick();
    if (S.win) { S.dog = 'awake'; R.dogLook('dog_run0'); await move('ball', [-1.55, 1.42, -1.62], 520, { up: .5, spin: 9 }); if (!live()) return; R.things.ball.g.visible = false; pose({ legs: 'stand', arms: 'up' }); dogRun(1500, live); sfx._tone(520, .07, 'square', .05, .7); walk('dog', [-.9, .01, .58]).then(async () => { if (!live()) return; await wait(700); if (!live()) return; R.things.ball.g.visible = true; await move('ball', S.at.ball, 620, { up: .5, spin: -9 }); squash('ball'); sfx.bump(); if (live()) settle(); }); S.at.dog = HOME.dog; return 'ball_dog'; }
    await move('ball', [1.12, .01, .86], 420, { up: .3, spin: 9 }); if (!live()) return; pose({ legs: 'stand' }); kick(); squash('friend', 1.6); move('ball', S.at.ball, 520, { up: .42, spin: -9 }).then(() => { if (live()) { squash('ball'); sfx.bump(); } }); return 'ball_kick'; },
  async dog(live) { if (S.dog === 'awake') { S.dog = 'asleep'; squash('dog'); await wait(140); R.dogLook('dog_curl'); sfx.snore(); burst('zed', [.1, .3, .25], 2); run(2400, (k) => { R.things.dog.g.scale.y = 1 + Math.sin(k * 12.6) * .03; }, { key: 'sqdog' }); return 'dog_sleep'; } S.dog = 'awake'; R.dogLook('dog_stand'); for (const t of [0, 260]) setTimeout(() => { if (!live()) return; sfx._tone(330, .1, 'sawtooth', .09, .55); sfx._noise(.08, .14, 1500, 500); squash('dog', 1.3); }, t); await wait(420); return 'dog_bark'; },
  async bowl(live) { S.dog = 'awake'; R.dogLook('dog_stand'); squash('bowl'); if (!await go([.12, .62], live)) return; pose({ arms: 'clap', head: 'glad' }); dogRun(300, live); await walk('dog', [.84, .01, .64]); S.at.dog = HOME.dog; if (!live()) return; R.dogLook('dog_eat'); [0, 200, 400, 600].forEach((t) => setTimeout(() => live() && (sfx._noise(.05, .16, 1200, 500), squash('bowl', .5)), t)); setTimeout(() => live() && settle(), 3200); return 'dog_feed'; },
  async kitten(live) { const y = R.things.kitten.p.yarn; sfx._tone(700, .22, 'sine', .08, 1.5); rock('kitten', 1800, .07, .08); run(1800, (k) => { y.position.x = -.3 - Math.sin(k * 9.4) * .16; y.position.y = Math.abs(Math.sin(k * 9.4)) * .1; y.rotation.z = Math.sin(k * 9.4) * 3; if (k >= 1) y.position.set(-.3, 0, .03); }, { key: 'yarn' }); await wait(260); return live() ? 'kitten_play' : null; },
  async cloth(live) { if (S.cloth === 'dirty') return wash(live); S.cloth = 'dirty'; S.at.cloth = [1.84, .012, -.7]; sfx.whoosh(); await move('cloth', S.at.cloth, 420, { ease: 'in' }); show('cloth', { up: false, down: true }); squash('cloth', 1.6); sfx._noise(.2, .3, 500, 120); burst('drop', [1.84, .1, -.6], 5); return live() ? 'cloth_dirty' : null; },
  async tap(live) {
    if (S.cloth === 'dirty') return wash(live); sfx._noise(1.3, .16, 5200, 2600); R.flow(true); squash('tap', .3);
    if (S.cup === 'full') { await wait(500); if (!live()) return; sfx.splash(); wet('tap'); burst('drop', [1.2, .3, -1.2]); R.things.puddle.g.visible = true; squash('puddle'); setTimeout(() => live() && R.flow(false), 900); return 'tap_over'; }
    move('cup', [1.25, .24, -1.3], 380, { up: .4 }); if (!await go([.9, -.94], live)) return; await wait(350); if (!live()) return; S.cup = 'full'; S.zone.cup = 'floor'; S.at.cup = [.98, .01, -.55]; show('cup', { full: true, empty: false }); R.flow(false); move('cup', S.at.cup, 380, { up: .2 }); pose({ arms: 'tum', head: 'glad' }); return 'tap_fill'; },
  async cup(live) {
    if (S.cup === 'full') { if (S.child !== 'stand') { if (!await go(near('cup'), live)) return; } const p = R.placeOf('child'); pose({ arms: 'mouth', head: 'calm' }); await move('cup', [p[0] + .08, .78, p[2] + .06], 340, { up: .1 }); if (!live()) return; [0, 230, 460].forEach((t) => setTimeout(() => sfx._tone(210, .1, 'sine', .16, 1.7), t)); S.cup = 'empty'; setTimeout(() => { if (!live()) return; show('cup', { full: false, empty: true }); pose({ arms: 'tum', head: 'glad' }); move('cup', S.at.cup, 420, { up: .2 }); }, 1000); return 'cup_drink'; }
    if (S.zone.cup !== 'table') { if (!await go([-.02, .5], live)) return; await place('cup', 'table', SLOT.cup); return live() ? cupKey() : null; } await place('cup', 'floor', HOME.cup); return live() ? 'cup_floor' : null; },
  async bucket(live) { squash('bucket'); if (!await go([.72, 1.0], live)) return; pose({ arms: 'wide', head: 'glad' }); wet('bucket'); sfx.splash(); burst('drop', [.75, .35, 1.3]); await wait(260); R.things.puddle.g.visible = true; squash('puddle'); return live() ? 'splash' : null; },
  async puddle(live) { if (!await go([POOL[S.pool][0], POOL[S.pool][1] - .2], live)) return; pose({ legs: 'cross', arms: 'clap' }); const g = R.things.puddle.g; [0, 200, 400].forEach((t) => setTimeout(() => live() && sfx._noise(.12, .1, 3000, 1500), t)); await run(620, (k) => { g.scale.set(1 - k * .9, 1, 1 - k * .9); if (k >= 1) { g.scale.set(1, 1, 1); g.visible = false; } }, { key: 'wipe' }); S.puddle = 0; g.scale.set(1, 1, 1); if (live()) { S.child = 'floor'; return 'wipe'; } },
  async book(live) { const up = S.zone.book === 'table'; if (!await go(up ? [-1.14, .1] : near('book', .3), live)) return; pose({ arms: 'clap' }); if (!up) { move('book', [-1.06, .55, .24], 380); if (!await go([-1.14, .16], live)) return; } await place('book', up ? 'floor' : 'table', up ? [-1.05, .01, .56] : SLOT.book); return live() ? (up ? 'book_down' : 'book_put') : null; },
  async key(live) { const up = S.zone.key === 'table'; for (const t of [0, 70]) setTimeout(() => sfx._tone(2100 + t * 6, .06, 'triangle', .07), t); await place('key', up ? 'floor' : 'table', up ? HOME.key : SLOT.key); return live() ? (up ? 'key_floor' : 'key_table') : null; },
  async shirt(live) { if (!await go([-1.12, .5], live)) return; sfx.whoosh(); S.shirt = S.shirt === 'a' ? 'b' : 'a'; settle(); squash('child', 1.2); if (S.shirt === 'b') pose({ arms: 'wide', head: 'glad' }); return S.shirt === 'b' ? 'shirt_on' : 'shirt_off'; },
  async hat(live) { if (!await go([-1.04, .3], live)) return; sfx.pop(); S.hat = !S.hat; settle(); squash('child', .8); return S.hat ? 'hat_on' : 'hat_off'; },
  async pot(live) { squash('pot', 1.4); sfx._tone(700, .1, 'triangle', .1, .7); if (S.plate === 'broken' || S.zone.plate !== 'table') { S.plate = 'empty'; S.zone.plate = 'table'; S.at.plate = SLOT.plate; settle(); } await wait(200); S.plate = 'full'; show('plate', { full: true, empty: false, bits: false }); squash('plate', 1.5); sfx.bump(); if (!await go(EATAT, live)) return; pose({ arms: 'tum', head: 'glad' }); return 'pot_serve'; },
  async plate(live) {
    if (S.plate === 'broken') { if (!await go(near('plate', -.4, 0), live)) return; [0, 260, 520].forEach((t) => setTimeout(() => live() && sfx._noise(.18, .14, 3600, 1400), t)); rock('child', 700, .06); const g = R.things.plate.g; await run(620, (k) => { g.scale.setScalar(1 - k * .95); }, { key: 'sweep' }); g.scale.setScalar(1); S.plate = 'empty'; S.zone.plate = 'table'; S.at.plate = SLOT.plate; g.position.set(...SLOT.plate); settle(); return live() ? 'plate_sweep' : null; }
    if (!await go(S.zone.plate === 'table' ? EATAT : near('plate'), live)) return; if (S.plate !== 'full') { pose({ arms: 'tum', head: 'calm' }); squash('plate'); sfx.soft(); return 'plate_empty'; }
    for (let i = 0; i < 4; i++) { pose({ arms: i % 2 ? 'tum' : 'mouth', head: 'eat' }); sfx._noise(.05, .14, 1300, 500); squash('plate', .5); await wait(210); if (!live()) return; } S.plate = 'empty'; show('plate', { full: false, empty: true }); pose({ arms: 'tum', head: 'glad' }); sfx.pop(); return 'plate_eat'; },
  async plant(live) { if (!await go([-1.55, 1.42], live)) return; pose({ arms: 'wide' }); for (const t of [0, 90]) setTimeout(() => sfx._tone(1700, .03, 'square', .07), t); const p = R.placeOf('child'); await R.cutLeaf([p[0] + .27, .82, p[2] + .05]); return live() ? 'leaf_cut' : null; },
  async dad(live) { rock('dad', 1900, .03, .03); for (const t of [0, 130]) setTimeout(() => sfx._tone(880, .09, 'sine', .08), t); await wait(260); return live() ? 'dad_phone' : null; },
  async friend(live) { sfx.boing(); await move('friend', S.at.friend, 460, { up: .3 }); squash('friend'); return live() ? 'friend' : null; },
  async elder(live) { sfx.boing(); await move('elder', S.at.elder, 460, { up: .24 }); squash('elder'); return live() ? 'elder' : null; },
  async table(live) { for (const t of [0, 140]) setTimeout(() => sfx._tone(170, .08, 'square', .1, .6), t); squash('table', .5); await wait(200); return live() ? 'table' : null; },
};
const cupKey = () => (S.zone.plate === 'table' && S.plate !== 'broken' ? 'cup_plate' : 'cup_table');
function dogRun(ms, live) { const n = Math.round(ms / 90); for (let i = 0; i < n; i++) setTimeout(() => live() && R.dogLook(i % 2 ? 'dog_run1' : 'dog_run0'), i * 90); }
async function wash(live) { sfx._noise(1.6, .14, 5200, 2600); R.flow(true); move('cloth', [1.22, .2, -1.27], 420, { up: .4 }); walk('friend', [1.6, .01, -.98]); S.at.friend = HOME.friend; if (!await go([.86, -.98], live)) return; for (let i = 0; i < 6; i++) setTimeout(() => { if (!live()) return; pose({ arms: i % 2 ? 'clap' : 'wide', head: 'glad' }); squash('cloth', .8); squash('friend', .5); if (!(i % 2)) { sfx._noise(.14, .14, 2500, 900); burst('drop', [1.22, .3, -1.15], 6); } }, i * 260); S.cloth = 'clean'; S.at.cloth = HOME.cloth; setTimeout(() => { if (live()) { R.flow(false); show('cloth', { up: true, down: false }); move('cloth', HOME.cloth, 520, { up: .3 }).then(() => squash('cloth')); sfx.pop(); walk('friend', HOME.friend); } }, 1700); return 'cloth_wash'; }

/** A finger touched it: it does its thing, always. */
export async function touch(id) { if (!DO[id]) return; sfx.tap(); const live = begin(), key = await DO[id](live); if (key && live()) say(key); }
/** In a finger, and out of it again with nothing done: it goes back. */
export const hold = (id) => { R.setHand(id); if (id !== 'shoes') return; dress(); if (worn() === 'dad') move('dad', HOME.dad, 420, { hops: 2 }); }; // out of the way of whoever is behind him
export const letGo = (id) => { R.setHand(null); if (id === 'shoes') dress(); if (!(id === 'shoes' && worn())) move(id, S.at[id], 320, { up: .1 }); else if (worn() === 'dad') move('dad', S.at.dad, 420, { hops: 2 }); };
export const lift = (id) => { hold(id); begin(); sfx.pop(); R.stop('at' + id); if (S.child === 'bed' && id === 'pillow') squash('pillow'); return true; };
/** A loose thing was carried somewhere and let go: it stays there. Shoes can also be let go at a person (zone: who), or at the tap or the tub. */
export async function drop(id, { zone, at }) {
  R.setHand(null); if (id === 'shoes' && worn() === 'dad' && zone !== 'dad') { S.zone.shoes = 'floor'; S.at.shoes = [...at]; } const live = begin(); let key; if (id === 'shoes' && FEET.includes(zone)) key = await putOn(zone, live); else if (id === 'shoes' && WATER[zone]) key = await washShoes(zone, live);
  else if (id === 'plate' && zone === 'floor' && S.plate !== 'broken') { S.plate = 'broken'; S.zone.plate = 'floor'; S.at.plate = at; await move('plate', at, 160, { ease: 'in' }); settle(); sfx._noise(.35, .4, 7000, 1500); sfx._tone(1900, .16, 'triangle', .12, .5); squash('plate', 1.5); key = 'plate_break'; }
  else {
    if (id === 'shoes' && zone === 'bed') { zone = 'under'; at = UNDER; } const slot = zone === 'table' ? SLOT[id] : zone === 'bed' ? (id === 'pillow' ? PILLOW : [Math.max(-1.95, Math.min(-1.35, at[0])), BT, Math.max(-1.1, Math.min(.15, at[2]))]) : null;
    await place(id, zone, slot ?? at); const mud = id === 'shoes' && zone === 'floor' && live() && R.inMud(at); if (mud) { S.shoes = 'dirty'; dress(); sfx._noise(.2, .3, 500, 120); burst('drop', [at[0], .1, at[2] + .1], 5); }
    key = { pillow: { bed: 'pillow_onbed', table: 'pillow_ontable', floor: 'pillow_floor' }, shoes: { under: 'shoes_under', table: 'shoes_ontable', floor: 'shoes_floor' }, cup: { table: cupKey(), bed: 'cup_bed', floor: 'cup_floor' }, book: { table: 'book_table', bed: 'book_bed', floor: 'book_down' }, key: { table: 'key_table', bed: 'key_bed', floor: 'key_floor' }, plate: { table: 'plate_table', bed: 'plate_bed', floor: 'plate_sweep' } }[id][zone];
    if (id === 'plate' && S.plate === 'broken') key = 'plate_break'; if (mud) key = 'shoes_dirty';
  } if (key && live()) say(key);
}
settle(true); R.turnWin(0, 1);
