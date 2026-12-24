// How the thirteen lines of The Little Dog stand and move in the space, and what the child has to do to make each one happen. Order: tale.json.
// Nothing here is a word of the story: lines are known by their place in it. The acting follows story/scenes_dog.js, line by line.
import { FIG, SPOT, S, barks, door, go, hop, lie, lift, look, night, put3, run, shake, unlie } from './set.js';
import { fx } from './sound.js';
const PLAIN = { mouth: 'smile', eN: 'open', eF: 'open', bN: 0, bF: 0, brN: 0, brF: 0, gx: -.5, gy: .1, hr: 4, lean: 0 }, HAPPY = { mouth: 'beam', eN: 'happy', eF: 'happy' }, GLUM = { mouth: 'press', eN: 'half', eF: 'half', bN: 3, bF: 3, brN: 12, brF: -12 }, WIDE = { eN: 'wide', eF: 'wide', mouth: 'oh' }, SHUT = { eN: 'shut', eF: 'shut', mouth: 'calm' };
const REST = { kid: { fx: -43, fy: 108, nx: 45, ny: 108, hF: 'flat', hN: 'flat' }, dad: { fx: -57, fy: 180, nx: 60, ny: 180, hF: 'flat', hN: 'flat' } }, GOWN_ = { wear: 'yellow', feet: 0 };
export const LINES = 13, SPEAKER = ['kid', null, 'kid', null, 'dad', 'dad', 'dad', 'kid', null, 'dad', 'kid', 'dad', null]; // null: the narrator
export const LEAST = [3000, 4000, 3600, 4000, 4300, 3400, 3000, 4600, 3200, 3600, 3600, 3200, 4600]; // the least a line needs in the film, ms
const K = (at, flip, o = {}) => ({ at, flip, o: { ...PLAIN, ...REST.kid, ...GOWN_, ...o } }), D = (at, flip, o = {}) => ({ at, flip, o: { ...PLAIN, ...REST.dad, ...o } }), G = (at, flip, st, o = {}) => ({ at, flip, o: { st, eyes: 'open', tongue: 0, hr: 0, ear: 0, run: 0, ...o } });
const BED = { bed: 1, o: { ...PLAIN, ...GOWN_, ...REST.kid, ...SHUT, fx: -40, fy: 100, nx: 36, ny: 100 } }, UNDER = G([1.5, -1.12], 1, 'curl', { eyes: 'shut' }), OLD = { at: [.98, -1.05], show: ['pair'] };
/** Where everybody is as each line begins. */
const WHERE = [
  { night: 0, kid: K([-.12, .95], 1, { wear: 'play', feet: 1 }), dog: G([-.78, 1], 1, 'sit'), look: [.12, -.45, .55, .7, 1.6] },
  { kid: BED, dog: G([-1, .8], 1, 'stand'), look: [.22, 0, .68, -.1, 1] },
  { kid: K([-.72, .72], 1, GLUM), dog: G([-1.35, .68], 1, 'sit'), look: [.2, -.95, .55, .5, 1.6] },
  { kid: BED, dad: D([-1.85, .6], -1), dog: UNDER, look: [.12, -.75, .75, .1, 1.35] },
  { kid: BED, dad: D([-.66, -.02], -1), dog: UNDER, look: [-.05, -.75, .8, -.1, 1.45] },
  { door: 1, kid: K([.34, .36], 1), dad: D([-.72, .3], -1, { fx: -80, fy: 160 }), dog: UNDER, neu: { at: [-.2, .5], show: ['box'] }, look: [.08, -.2, .65, .2, 1.65] },
  { door: 1, kid: K([.34, .36], 1), dad: D([-.72, .3], -1), dog: UNDER, neu: { at: [-.2, .5], show: ['box'] }, look: [.08, -.2, .65, .2, 1.65] },
  { kid: K([.42, -.18], -1), dad: D([-.35, .3], -1), dog: UNDER, look: [.02, .98, .6, -.7, 1.55] },
  { lift: 1, kid: K([.45, -.35], -1), dad: D([-.35, .3], -1), dog: UNDER, look: [.1, 1.2, .35, -.9, 2.1] },
  { lift: 1, kid: K([1.2, -.22], 1), dad: D([.4, 0], -1), dog: UNDER, old: { at: [1.18, -.16], show: ['pair'] }, look: [.05, .85, .6, -.3, 1.65] },
  { lift: 1, kid: K([1.3, -.2], 1), dad: D([.3, 0], -1), dog: UNDER, old: { at: [1.75, -.3], show: ['pair'] }, neu: { at: [.8, .02], show: ['open', 'pair'] }, look: [.05, .85, .6, -.3, 1.65] },
  { kid: BED, dad: D([.52, -.42], -1, { gy: .7 }), dog: G([1.45, .7], 1, 'curl', { eyes: 'shut' }), neu: { at: [1.75, -.72], show: ['worn'] }, look: [.05, .9, .7, -.5, 1.5] },
  { kid: BED, dad: D([.52, -.42], -1), dog: G([1.1, .8], 1, 'stand'), neu: { at: [1.75, -.72], show: ['worn'] }, look: [.22, 0, .68, -.1, 1] },
];
/** Lined up at the front of the stage, waiting to be moved. */
export const EDGE = { kid: K([1.24, 1.44], 1), dad: D([.7, 1.38], 1), dog: G([-.2, 1.42], 1, 'sit'), old: { at: [-.9, 1.5], show: ['pair'] }, neu: { at: [1.8, 1.46], show: ['open', 'pair'] }, look: [.3, .02, .62, .1, .94] };

let timers = []; export const stopActing = () => { timers.forEach(clearTimeout); timers = []; }; const at = (ms, fn) => timers.push(setTimeout(fn, ms));
/** Everybody to their places: those in sight walk there, the others are simply there. */
export function set(w, quick = false) {
  stopActing(); night(w.night ?? 1, quick ? 1 : 700); door(w.door ?? 0, quick ? 1 : 300); lift(w.lift ?? 0, quick ? 1 : 260);
  for (const id of ['kid', 'dad', 'dog', 'old', 'neu']) {
    const f = FIG[id], s = w[id] ?? (id === 'old' && w !== EDGE ? OLD : null), was = f.g.visible && !quick; f.g.visible = !!s; f.lifted = false; if (!s) continue; if (f.t) { f.pose(s.o); f.wag = 0; if (id === 'dog' && s.o.st === 'sit') f.wag = 1; } else f.show(...s.show);
    if (id === 'kid') { if (s.bed) { lie(); continue; } unlie(); } const p = f.g.position, d = Math.hypot(p.x - s.at[0], p.z - s.at[1]);
    if (!was || f.lying || id === 'kid' && p.y > .4) put3(id, s.at, s.flip); else if (d > .04 || p.y > .01) { const pose = s.o; go(id, s.at, { ms: Math.min(750, 220 + d * 330), face: s.flip }).then(() => { if (pose) f.pose(pose); }); } else { put3(id, s.at, s.flip); }
  }
  look(...w.look);
}
export const setLine = (i, quick) => set(WHERE[i], quick);
const k = () => FIG.kid.t, d = () => FIG.dad.t, g_ = () => FIG.dog.t, bark = (...ts) => ts.forEach((t) => at(t, () => { fx.bark(); barks(); }));
const knock = () => { fx.knock(); const t = d(); for (let i = 0; i < 3; i++) t.to(80, { fx: -96, fy: 30 }, 'out').to(90, { fx: -84, fy: 42 }, 'io'); };
const doorOpens = () => { fx.creak(); door(1); at(250, () => { unlie(); put3('kid', [.8, -.5], 1); FIG.kid.pose(K([0, 0], 1).o); go('kid', [.2, .34], { face: 1 }).then(() => { FIG.kid.pose({ ...HAPPY }); hop('kid', 2); }); }); d().cut().to(200, { ...REST.dad, ...HAPPY, mouth: 'smile' }); };
const bedLifts = () => { fx.flap(); lift(1); k().cut().to(160, { gx: -.9, gy: 1, lean: -10, ...WIDE }).hold(500).to(200, { ...PLAIN }); };
/** What happens while each line is said. */
const ACT = [
  () => { k().to(240, { fx: -92, fy: 96, hF: 'open', lean: -8, gy: .7 }, 'back').hold(700).to(200, { fx: -98, fy: 128, hF: 'flat', lean: -13 }).to(130, { fy: 116 }).to(130, { fy: 130 }).to(260, { ...HAPPY, lean: -4 }); at(200, () => hop('dog', 2, .12)); at(900, () => g_().set({ tongue: 1, eyes: 'happy' })); },
  () => { go('dog', [-1.35, .62], { ms: 420, face: 1 }).then(() => FIG.dog.pose({ st: 'stand' })); bark(520, 860, 1450, 1800, 2400); at(700, () => k().set(WIDE).to(90, { hr: 10 }, 'out').to(160, { hr: 0 }).hold(700).set({ eN: 'squeeze', eF: 'squeeze', mouth: 'wince' })); },
  () => { const t = k().to(160, { fx: -88, fy: 58, hF: 'up', lean: -8 }, 'back'); for (let i = 0; i < 3; i++) t.to(110, { fy: 46 }, 'io').to(110, { fy: 66 }, 'io'); t.hold(300).to(260, { ...PLAIN, ...REST.kid }); at(450, () => { FIG.dog.wag = 0; g_().to(160, { ear: 26, hr: -8 }, 'io'); }); at(1500, () => go('dog', [1.3, -.55], { ms: 1300, face: -1 }).then(() => { lift(.7, 160); go('dog', [1.5, -1.12], { ms: 300 }).then(() => { FIG.dog.pose({ st: 'curl', eyes: 'shut' }); lift(0); }); })); }, // off it goes, into the house and under the bed: whoever watches will know where it is
  () => { fx.steps(14); go('dad', [-.95, .3], { ms: 1500, face: -1 }).then(() => go('dad', [-.66, -.02], { ms: 450, face: -1 }).then(() => FIG.dad.pose({ ...PLAIN, ...REST.dad, fx: -70, fy: 60, hF: 'open', gy: -.3 }))); },
  () => { at(60, knock); },
  () => { at(450, () => { fx.flap(); FIG.neu.show('open', 'pair'); const m = FIG.neu.m.pair; run(420, (v) => { m.position.y = .18 + Math.sin(v * Math.PI) * .22; }, { key: 'pop' }); d().to(200, { ...HAPPY, mouth: 'smile' }); k().set({ ...WIDE, fx: -66, fy: 40, nx: 66, ny: 40, hF: 'open', hN: 'open' }).hold(420).set({ ...HAPPY }); hop('kid', 2); }); },
  () => { const t = d().hold(250).to(260, { fx: -110, fy: 128, hF: 'grip', lean: -8, gy: .7 }, 'back').to(130, { fy: 116 }).to(130, { fy: 134 }).hold(250).to(240, { ...REST.dad, lean: 0 }); void t; k().hold(700).set({ gy: 1, ...WIDE }).hold(500).set({ ...HAPPY }); at(1500, () => hop('kid', 1)); },
  () => { k().to(200, { ...HAPPY, nx: 58, ny: 50, hN: 'up' }, 'back').hold(1100).to(220, { ...PLAIN, ...REST.kid }); }, // she points at nothing: only the line says where
  () => { k().set({ ...WIDE, gx: -.9, gy: 1, lean: -8 }).hold(1300).to(200, { ...HAPPY, lean: 0 }); at(600, () => g_().to(70, { ear: 14 }).to(80, { ear: -6 }).to(90, { ear: 10 }).to(120, { ear: 0 })); },
  () => { const t = k().set({ gy: 1, mouth: 'press' }); for (let i = 0; i < 4; i++) t.to(130, { eN: 'squeeze', eF: 'squeeze', lean: 6 }, 'io').to(130, { lean: -5 }, 'io'); t.set(WIDE).hold(300).to(200, { ...HAPPY, lean: 0 }); hop('kid', 4, .05); at(1200, () => { fx.pop(); go('old', [1.75, -.3], { ms: 520, hop: .7 }).then(() => fx.pat()); d().set({ ...WIDE }).hold(500).set({ ...HAPPY, mouth: 'smile' }); }); },
  () => { k().to(260, { fx: -96, fy: 84, nx: -10, ny: 104, hF: 'open', hN: 'open', lean: -10, gy: .5 }, 'back').hold(500).to(300, { ...HAPPY, ...REST.kid, lean: 0 }); at(950, () => { FIG.neu.show('pair'); go('neu', [1.3, -.12], { ms: 420, hop: .3 }).then(() => { FIG.neu.show('worn'); hop('kid', 3); hopWith(3); }); }); d().hold(1300).to(200, { ...HAPPY, mouth: 'smile' }); },
  () => { d().to(260, { fx: -112, fy: 108, lean: -14, hF: 'flat' }, 'io').to(260, { fx: -96 }, 'io').to(260, { fx: -112 }, 'io').to(400, { ...HAPPY, mouth: 'smile', lean: -6 }); k().set({ ...HAPPY, mouth: 'smile' }).hold(700).set({ eN: 'half', eF: 'half' }).hold(500).set(SHUT); },
  () => { go('dog', [-1.35, .62], { ms: 1100, face: 1 }).then(() => FIG.dog.pose({ st: 'stand' })); bark(1200, 1520, 2050, 2380, 2950); at(1250, () => { k().set(WIDE).to(90, { hr: 0 }, 'out').hold(900).set({ ...HAPPY, mouth: 'smile' }); d().set(WIDE).hold(700).set(HAPPY); }); },
];
const hopWith = (n) => { const g = FIG.neu.g; run(330 * n, (v) => { g.position.y = v >= 1 ? 0 : Math.abs(Math.sin(v * Math.PI * n)) * .16; }, { ease: 'lin', key: 'hopneu' }); };
export function act(i) { ACT[i](); }

// ---- the two turns of the telling: three things to touch, one of them the one the line names
export const TURNS = { 4: { of: ['door', 'window', 'gate'], right: 'door', done: doorOpens }, 7: { of: ['bed', 'under', 'table'], right: 'under', done: bedLifts } };

// ---- the retelling. A move is a figure and where it goes; a pair counts either way round (the dog to the child, or the child to the dog). 'door' alone: it was touched.
export const MOVERS = ['old', 'dog', 'dad', 'kid', 'neu'], PLACES = ['gate', 'door', 'bed', 'under'];
export const pair = (a, b) => (b ? [a, b].sort().join('+') : a);
/** What makes each line happen. More than one where the sentence itself leaves it open (a dog may bark at the gate or at the door, and sleep on the bed or under it). */
export const MAKES = [
  ['dog+kid'], ['dog+gate', 'dog+door'], ['dog+kid'], ['dad+door', 'dad+gate'], ['door', 'door+kid'], ['dad+neu'], ['dad+old'], ['old+under'], ['dog+under', 'bed+dog'], ['kid+old'], ['kid+neu'], ['bed+kid'], ['dog+gate', 'dog+door'],
].map((l) => l.map((p) => (p.includes('+') ? pair(...p.split('+')) : p)));
/** How a line is made when the stage has to show it: who, where. */
export const SHOWN = [['dog', 'kid'], ['dog', 'gate'], ['kid', 'dog'], ['dad', 'door'], ['door'], ['neu', 'dad'], ['old', 'dad'], ['old', 'under'], ['dog', 'under'], ['old', 'kid'], ['neu', 'kid'], ['kid', 'bed'], ['dog', 'gate']];
/** The word of the kit a first answer speaks for, in the shuffled part only. Not every line has one word that decides it. */
export const CREDIT = { 1: 'gbo_to_bark', 3: 'baba_father', 4: 'ilekun_door', 7: 'ibusun_bed', 8: 'sun_to_sleep' };
/** The figure goes where it was put. Resolves when it is there. */
export async function move(a, b) {
  const shoes = a === 'old' || a === 'neu'; if (a === 'door') { fx.creak(); door(1); return; } FIG[a].lifted = false;
  if (b === 'bed') { if (a === 'kid') { await go('kid', [.95, -.5]); lie(); FIG.kid.pose({ ...PLAIN, ...GOWN_, ...REST.kid, fx: -40, fy: 100, nx: 36, ny: 100 }); return; } if (a === 'dad') return go('dad', [.98, -.45], { face: -1 }); await go(a, [1.35, -.6]); await go(a, [1.35, -1.16, .7], { ms: 300, hop: .25 }); if (a === 'dog') FIG.dog.pose({ st: 'sit' }); return; }
  if (b === 'under') { lift(1); if (!shoes && a !== 'dog') return go(a, [1.3, -.55], { face: 1 }); await go(a, [1.3, -.6]); await go(a, shoes ? [1.05, -1.08] : [1.42, -1.12], { ms: 300 }); if (a === 'dog') FIG.dog.pose({ st: 'curl', eyes: 'open' }); return; }
  if (b === 'gate' || b === 'door') { await go(a, b === 'gate' ? [-1.42, .62] : SPOT.door, { face: b === 'gate' ? 1 : -1 }); if (a === 'dog') FIG.dog.pose({ st: 'stand' }); return; }
  const p = FIG[b].g.position, me = FIG[a].g.position, side = me.x < p.x ? -1 : 1, off = shoes || b === 'old' || b === 'neu' ? .4 : .56; await go(a, [Math.max(-1.8, Math.min(1.85, p.x + side * off)), p.z + (shoes ? .1 : .02)], { face: side < 0 ? -1 : 1 }); if (a === 'dog') FIG.dog.pose({ st: 'sit' }); if (FIG[b].t) { FIG[b].flip = side < 0 ? 1 : -1; FIG[b].stale = true; }
}
/** And then it happens. */
const DONE = [
  () => { FIG.dog.wag = 1; g_().set({ tongue: 1, eyes: 'happy' }); k().set(HAPPY); hop('dog', 2, .12); },
  () => { bark(60, 380, 900, 1250, 1800); at(500, () => k().set(WIDE)); },
  () => { FIG.dog.wag = 0; FIG.dog.pose({ st: 'sit' }); const t = k().set(GLUM).to(160, { fx: -88, fy: 58, hF: 'up', lean: -8 }, 'back'); for (let i = 0; i < 3; i++) t.to(110, { fy: 46 }, 'io').to(110, { fy: 66 }, 'io'); at(400, () => g_().to(160, { ear: 26, hr: -8 })); },
  () => { d().set({ ...HAPPY, mouth: 'smile', fx: -96, fy: 20, hF: 'open' }); hop('dad', 1, .06); },
  () => { fx.creak(); door(1); hop('kid', 2); k().set(HAPPY); d().set(HAPPY); },
  () => { fx.flap(); d().set({ ...HAPPY, fx: -100, fy: 130, hF: 'open' }); hop('neu', 2, .12); },
  () => { d().set({ ...HAPPY, fx: -100, fy: 150, hF: 'open', lean: -8 }); hop('old', 1, .2); },
  () => { fx.flap(); lift(1); hop('old', 1, .1); k().set(HAPPY); },
  () => { FIG.dog.wag = 0; FIG.dog.pose({ st: 'curl', eyes: 'shut' }); g_().hold(500).to(70, { ear: 14 }).to(120, { ear: 0 }); },
  () => { const p = FIG.kid.g.position; put3('old', [p.x, p.z + .06]); const t = k().set({ gy: 1, mouth: 'press' }); for (let i = 0; i < 4; i++) t.to(130, { eN: 'squeeze', eF: 'squeeze', lean: 6 }, 'io').to(130, { lean: -5 }, 'io'); t.set({ ...WIDE, lean: 0 }); at(1150, () => { fx.pop(); go('old', [Math.min(1.9, p.x + .5), p.z + .1], { ms: 480, hop: .6 }); }); },
  () => { const p = FIG.kid.g.position; FIG.neu.show('worn'); put3('neu', [p.x, p.z + .07]); k().set(HAPPY); hop('kid', 3); hopWith(3); },
  () => { k().set({ ...HAPPY, mouth: 'smile' }).hold(500).set({ eN: 'half', eF: 'half' }).hold(350).set(SHUT); },
  () => { bark(60, 380, 900, 1250, 1800); at(500, () => { k().set(WIDE); d().set(WIDE); }); },
];
export const done = (i) => DONE[i]();
export const no = (a) => { if (a === 'door') { door(0); return; } if (FIG[a].t && a !== 'dog') FIG[a].t.set({ mouth: 'press', eN: 'wide', eF: 'wide' }); shake(a); };
export { S };
