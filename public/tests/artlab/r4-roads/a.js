// Sketch A. Junctions that go somewhere. Mode: practise, with a detour for a miss.
// Somebody gets in and says where they are going. The road forks; a painted hoarding over each way shows where it leads.
// The right way arrives, they get off and the next one gets in. A wrong way still arrives: that place says its own name, and
// the road comes round to the same fork, with the ways in a new order, so the child has now heard both words.
import { open, boards, load, words, say, interface_, run, hand, log, Q, shuffle, sfx, thumb, person, board, shade, clamp, wait, onScreen, audio, voice, put, geo, solid, vehicle, drop } from './core.js';
globalThis.NO_WORDS = 1; thingCells(); dropCells('taxiS', 'heads', 'dish', 'sand', 'tyrehole', 'tyre', 'crack', 'bills', 'sackman', 'sweeper', 'washer', 'braid', 'drip');
const PLACE = { house: 'ile_home', school: 'ile-iwe_school', market: 'oja_market', cloth: 'aso_cloth', oranges: 'osan_orange', soap: 'ose_soap', ball: 'boolu_ball', pot: 'ikoko_pot', hat: 'fila_hat', key: 'kokoro_key', bananas: 'ogede_banana', spoon: 'sibi_spoon' }, ALL = Object.keys(PLACE);
const LIKE = [['market', 'oranges', 'soap', 'bananas'], ['house', 'school', 'pot'], ['pot', 'key', 'house'], ['hat', 'spoon', 'pot'], ['cloth', 'soap', 'market']]; // words that begin alike or share their vowels
const { forkRoad, gantry, standOn, umbrella, prop, pt } = await import('./forkroad.js');

// ---- two dials, moved by different evidence. ?ear=0..3 and ?hand=0..3 hold them still
const dial = { ear: +(Q.get('ear') ?? 0), hand: +(Q.get('hand') ?? 0), held: Q.has('ear') || Q.has('hand') };
const EAR = [{ n: 2, like: 0 }, { n: 2, like: 1 }, { n: 3, like: 0 }, { n: 3, like: 1 }], HAND = [{ v: 13, cars: 0 }, { v: 14, cars: 1 }, { v: 15.5, cars: 1 }, { v: 17, cars: 2 }];
const FOLK = ['boy', 'student', 'agbada', 'mum', 'driver'], WAITS = ['trader', 'father', 'cook'];
let want, seen = [], tries = 0, clean = 0, smooth_ = 0, riding = null, getting = null, off = null, stopAt = null, R, done = 0, who = 0, lately = [];

function newWant() { let c = shuffle(ALL.filter(p => !lately.includes(p))); want = c[0]; lately = [want, ...lately].slice(0, 5); tries = 0; }
function choices() { const e = EAR[dial.ear]; let pool = []; if (e.like) { const g = LIKE.filter(l => l.includes(want)); pool = shuffle([...new Set(g.flat())].filter(p => p !== want)); } else pool = shuffle(ALL.filter(p => p !== want && !LIKE.some(l => l.includes(p) && l.includes(want)))); pool.push(...shuffle(ALL.filter(p => p !== want && !pool.includes(p)))); return shuffle([want, ...pool.slice(0, e.n - 1)]); }
let ask = null; // what the next fork shows: the same places again after a miss, in a new order
newWant();
function next() {
  const same = ask && tries > 0, items = same ? reorder(ask) : choices(); ask = items;
  return { n: items.length, items, want, dress(b, W) { W.forEach((w, i) => stall(b, w, items[i], i)); }, above(b, W) { W.forEach((w, i) => { const g = gantry(b, w, { w: items.length === 2 ? 5 : 4.7 }); standOn(b, w.P, g.f, 0, g.y, g.w, g.w, 'pic_' + items[i], undefined, .07); }); } };
}
const reorder = l => { const r = [...l]; do r.sort(() => Math.random() - .5); while (r.length > 2 ? r.every((x, i) => x === l[i]) : false); return r; };
const SIDE = w => w.turn > 0 ? -1 : 1; // on the side the eye is already on as the road turns
function stall(b, w, item, i) { const s = SIDE(w), P = w.P, [x, , z] = pt(P, 22, s * 3.9); umbrella(b, x, z, i % 2 ? T.blue : T.yellow, i % 2 ? T.white : T.red, 2.6, 1.5); const f = 21.4, y = .62; standOn(b, P, f, s * 3.8, 0, 2.2, y + 1.9, 'solid', T.black, -.02); standOn(b, P, f, s * 3.8, y, 2.0, 1.84, 'pic_' + item, undefined, .03); standOn(b, P, 21, s * 3.8, 0, 2.5, .62, 'plank', mix(T.earth, T.yellow, .25), .06); }

// ---- the ride
const place = id => words[PLACE[id]].url; let called = 0;
const call = why => { called = R.S.t; return say(place(want), why); };
function on(what, fork, i) {
  if (what === 'flare') { if (!voice.on && R.S.t - called > 1.6) call('again'); return; }
  if (what === 'commit') { const got = fork.spec.items[i], right = got === want; log('commit', { got, want, right, n: fork.spec.n, tries, sight: fork.sight, size: Math.round(fork.size || 0) }); hand.taken = 1;
    if (right) { sfx.step(clean); done++; if (!tries) clean++; else clean = 0; move(!tries); stopAt = 17.2; off = { fork, i, item: got, t: null }; const was = want; newWant(); ask = null; off.was = was; }
    else { tries++; clean = 0; move(false); off = { fork, i, item: got, wrong: 1, t: null }; R.S.vT = 13; if (tries >= 2 && !dial.held) dial.ear = Math.max(0, dial.ear - 1); }
    return; }
  if (what === 'street') { R.S.vT = HAND[dial.hand].v; cars(); }
}
let ears = 0; function move(first) { if (dial.held) return; ears = first ? ears + 1 : 0; if (ears >= 3) { ears = 0; if (dial.ear < 3) dial.ear++; } if (++smooth_ >= 4) { smooth_ = 0; if (dial.hand < 3) dial.hand++; } }
async function arrive(o) { // at the stall. Nobody waits for the voice: the hand steers all through it
  o.t = R.S.t; if (o.wrong) { R.S.tilt = 0; await say(place(o.item), 'wrong place says its name'); await wait(180); if (off === o) off = null; call('asks again'); R.S.vT = 17; return; }
  sfx.cheer(); getting = { cell: FOLK[who++ % FOLK.length], t: R.S.t, o }; thumb([['pic_' + o.item, 0, 0, 92]]); const st = document.getElementById('strip'); if (st.children.length > 6) st.firstChild.remove();
  await say(place(o.item), 'arrived'); riding = FOLK[who % FOLK.length]; R.S.hop = 1; sfx.pop(); stopAt = null; R.S.vT = HAND[dial.hand].v; called = R.S.t; await wait(120); call('new passenger');
}
// ---- traffic: the hand's own work, on the street between forks. A knock costs speed, never the answer
let TAX; const road_ = [];
function cars() { road_.length = 0; const h = HAND[dial.hand]; if (h.cars) road_.push({ kind: 'keke', x: Math.random() < .5 ? -1.2 : 1.2, f: 24, v: -3.4, T: R.S.leg.T }); if (h.cars > 1) road_.push({ kind: 'rider', x: -road_[0].x, f: 33, v: -4.5, T: R.S.leg.T }); }
function draw() {
  const S = R.S; TAX.visible = false;
  for (const c of road_) { const w = R.world(c.T, [c.x, -c.f]); if (c.kind === 'keke') { TAX.visible = true; TAX.position.set(w.x, 0, w.z); TAX.rotation.y = -w.h + Math.PI; shade(w.x, 0, w.z, 2, 3.2, -w.h); } else person({ cell: 'rider' }, w.x, 0, w.z, w.h, S.t); }
  const f = S.leg.kind === 'way' ? null : S.fork; // the people waiting at each stall, and the one getting off
  for (const p of R.live) if (p.kind === 'fork' && S.t - p.born > .5) p.proto.W.forEach((w, i) => { const [x, , z] = pt(w.P, 21.9, SIDE(w) * 5.4), q = R.world(p.T, [x, z, w.turn]); person({ cell: WAITS[(p.id + i) % 3] }, q.x, 0, q.z, q.h, S.t); });
  if (getting) { const k = clamp((S.t - getting.t) / .9), o = getting.o, w = o.fork.proto.W[o.i], s = SIDE(w), [x, , z] = pt(w.P, 18.6 + k * 1.2, s * (.9 + k * 1.75)), q = R.world(o.fork.T, [x, z, w.turn]); person({ cell: getting.cell, hop: Math.sin(k * Math.PI) * .5 }, q.x, 0, q.z, q.h, S.t); const j = clamp((S.t - getting.t - .75) / .55); if (j > 0 && j < 1) { const [a, , c] = pt(w.P, 21.5 - j * 3.6, s * (5.2 - j * 4.4)), e = R.world(o.fork.T, [a, c, w.turn]); person({ cell: FOLK[(who + 2) % FOLK.length], hop: Math.abs(Math.sin(j * 9)) * .15 }, e.x, 0, e.z, e.h, S.t); } if (S.t - getting.t > 6) getting = null; }
}
let shakeT = 0;
function step(dt) {
  const S = R.S; if (S.leg.kind === 'way' && off && off.t === null) { if (stopAt !== null) { const d = stopAt - S.s; S.vT = Math.max(0, Math.min(12, Math.sqrt(Math.max(0, 2 * 13 * d)))); if (d < .35) { S.v = 0; S.vT = 0; arrive(off); } } else if (S.s > 9) arrive(off); }
  if (off?.wrong) S.tilt = Math.sin(S.t * 22) * .012; else S.tilt = 0;
  for (const c of road_) { c.f += c.v * dt; if (S.leg.kind === 'street' && S.leg.T === c.T && !c.hit && Math.abs(c.f - S.s) < 2.6 && Math.abs(c.x - S.x) < 1.15) { c.hit = 1; S.v *= .35; S.hop = 1; sfx.bump(); smooth_ = 0; log('knock'); if (!dial.held) dial.hand = Math.max(0, dial.hand - 1); } }
  if (off && off.fork === S.leg.piece && S.leg.kind === 'way' && S.s < 20) { const w = off.fork.proto.W[off.i], [x, , z] = pt(w.P, 21.5, SIDE(w) * 3.6), q = R.world(off.fork.T, [x, z]); S.eye = { x: q.x, z: q.z, k: off.wrong ? .3 : .42 }; } else S.eye = null; R.step(dt);
  const k = S.fork; if (k && S.leg.kind !== 'way' && !k.gone) { const w = k.proto.W, m = w.map(q => { const [x, , z] = pt(q.P, 1.6, 0), p = R.world(k.T, [x, z]); return onScreen(p.x, 5, p.z, 4.7); }); if (m.every(Boolean)) { k.size = Math.min(...m.map(q => q.w)); if (!k.sight && m.every(q => q.w >= 44 && q.x > 20 && q.x < innerWidth - 20)) { k.sight = +(R.toFork() / Math.max(1, S.vT)).toFixed(2); log('readable', { ahead: +R.toFork().toFixed(1), s: k.sight }); } } }
}
open(); boards(); TAX = put(geo(vehicle('keke', true)), solid); R = forkRoad({ next, on, draw, startAt: 3 }); await load(); audio.preload(ALL.map(place));
interface_({ onStart() { R.S.vT = HAND[dial.hand].v; call('first'); go = 1; }, replay: () => call('replay') }); let go = Q.has('go') ? 1 : 0; if (go) document.getElementById('start').remove();
Object.assign(window, { GAME: { S: R.S, R, dial, get want() { const f = R.S.fork; return R.S.leg.kind === 'way' ? null : { i: f.spec.items.indexOf(want), n: f.spec.n, to: R.toFork(), id: f.id }; }, get done() { return done; } } });
if (+Q.get('at')) { for (let i = 0; i < +Q.get('at') * 30; i++) step(1 / 30); }
run(dt => { if (go && !Q.has('still')) step(dt); else R.step(0); }, () => R.draw());
