// Sketch C. The route is the sentence. Mode: build. Nothing is right or wrong; what is recorded is "made", never "known".
// Two forks to a sentence. The first says who: the one you drive under climbs on the roof. The second says what they are doing,
// and shows that same animal at it. At the end of the road it happens, and the sentence the route spelled is said.
// Sentences are Word Magic's own (magic/fit.js: any of its four animals with any of its actions), joined by its own code.
import { open, boards, load, words, say, interface_, run, hand, log, LOG, Q, shuffle, sfx, thumb, person, shade, wait, onScreen, audio, voice, speaking, wrap } from './core.js';
import { WHO, DOES, IS } from '../../magic/fit.js';
import { phrase, preload, hush } from '../../engine/sentence.js';
import { ACTS, perform } from './acts.js';
animalCells(); dropCells('taxiS', 'taxiF', 'taxiB', 'heads', 'dish', 'sand', 'tyrehole', 'tyre', 'crack', 'bills', 'sackman', 'sweeper', 'washer', 'braid', 'drip', 'kekeF', 'greet');
const { forkRoad, gantry, standOn, umbrella, prop, pt } = await import('./forkroad.js');
const doing = Object.keys(ACTS).filter(k => k !== 'idle' && DOES.some(d => d.id === ACTS[k].id)), PADS = { dog: T.green, chicken: T.yellow, cow: T.red, rabbit: T.blue };
const ID = k => WHO.find(w => w.key === k)?.id || ACTS[k].id, clip = id => ({ ...words[id], audio: words[id].url });
let R, who = null, act = null, scene = null, made = window.MADE = [], stage = 'who', lastWho = [], lastDo = [];
const least = (all, last, n) => shuffle(shuffle(all).sort((a, b) => last.lastIndexOf(a) - last.lastIndexOf(b)).slice(0, n));
function next() {
  const kind = stage; stage = kind === 'who' ? 'does' : 'who'; const items = kind === 'who' ? least(WHO.map(w => w.key), lastWho, 3) : least(doing, lastDo, 3), rider = who; if (kind === 'who') lastWho = [...lastWho, ...items].slice(-4); else lastDo = [...lastDo, ...items].slice(-8);
  return { n: 3, kind, items, rider, dress(b, W) { if (kind === 'does') W.forEach((w, i) => stageSet(b, w, i)); }, above(b, W) { W.forEach((w, i) => { const g = gantry(b, w, { w: 4.8 }), c = kind === 'who' ? PADS[items[i]] : ACTS[items[i]].pad(); standOn(b, w.P, g.f, 0, g.y, g.w, g.w, 'plaster', c, .07); standOn(b, w.P, g.f, 0, g.y, g.w, .5, 'plaster', dk(c, .25), .075); }); } };
}
const SIDE = w => w.turn > 0 ? -1 : 1, AT = 25;
function stageSet(b, w, i) { const s = SIDE(w), [x, , z] = pt(w.P, AT + 1.4, s * 4.6); umbrella(b, x + 1.7, z - .6, i % 2 ? T.blue : T.red, T.white, 2.9, 1.5); standOn(b, w.P, AT + 1.2, s * 4.7, 0, 5, .28, 'plank', mix(T.earth, T.yellow, .3), 0); }
function on(what, fork, i) {
  if (what !== 'commit') { if (what === 'street' && !scene) R.S.vT = 14; return; }
  const sp = fork.spec, got = sp.items[i]; log('commit', { got, kind: sp.kind, n: 3, sight: fork.sight, size: Math.round(fork.size || 0) });
}
// the runner lays the next fork the moment a way is taken, so the choice has to be known before that
function chosen(fork, i) { const sp = fork.spec, got = sp.items[i]; if (sp.kind === 'who') { who = got; act = null; sfx.boing(); R.S.hop = 1; say(words[ID(got)].url, 'who'); } else { act = got; say(words[ID(got)].url, 'does'); scene = { fork, i, who, act, t: null }; } }
async function play(sc) {
  sc.t = R.S.t; const parts = [ID(sc.who), IS, ID(sc.act)].map(clip); audio.stop(); voice.t++; speaking(1); log('sentence', { ids: [ID(sc.who), IS, ID(sc.act)] });
  await phrase(parts, { onPart: k => { sc.part = k; } }); speaking(0); sc.said = R.S.t; if (!made.some(m => m[0] === sc.who && m[1] === sc.act)) made.push([sc.who, sc.act]); picture(sc); sfx.step(made.length);
  await wait(650); R.S.vT = 14; who = null; const was = sc; setTimeout(() => { if (scene === was) scene = null; }, 2600);
}
function picture(sc) { const P = { sleep: [['mat', 4, 66, 84], [sc.who + 'Z', 12, 10, 70, -1.42]], swim: [[sc.who, 10, 2, 74], ['water', 0, 58, 92]], eat: [[sc.who, 18, 4, 76], ['basin', 2, 56, 46]], drink: [[sc.who, 18, 4, 76], ['bucket', 2, 44, 36]], jump: [[sc.who, 14, 0, 62], ['puff', 24, 66, 44]], fall: [[sc.who, 12, 14, 70, 2.9], ['star', 2, 4, 26], ['star', 64, 2, 24]], run: [[sc.who, 0, 8, 74, .16], ['puff', 54, 60, 36]], dance: [[sc.who, 2, 8, 74, .25], ['dun', 62, 40, 28]] }[sc.act]; const c = thumb(P, ACTS[sc.act].pad()); c.title = ''; const st = document.getElementById('strip'); if (st.children.length > 6) st.firstChild.remove(); }
hand.onTap = () => { if (scene?.t != null) { scene.hop = R.S.t; sfx.boing(); } };
function step(dt) {
  const S = R.S; if (scene && scene.t === null && S.leg.kind === 'way' && S.leg.piece === scene.fork) { const d = 15.5 - S.s; S.vT = Math.max(0, Math.min(13, Math.sqrt(Math.max(0, 26 * d)))); if (d < .4) { S.v = S.vT = 0; play(scene); } }
  S.eye = scene && S.leg.piece === scene.fork && S.leg.kind === 'way' && S.s > 4 && S.vT < 13.5 ? { ...at_(scene.fork, scene.fork.proto.W[scene.i], AT, SIDE(scene.fork.proto.W[scene.i]) * 2.6), k: .35 } : null; R.step(dt);
  const k = S.fork; if (k && S.leg.kind !== 'way') { const m = k.proto.W.map(q => { const [x, , z] = pt(q.P, 1.6, 0), p = R.world(k.T, [x, z]); return onScreen(p.x, 5, p.z, 4.8); }); if (m.every(Boolean)) { k.size = Math.min(...m.map(q => q.w)); if (!k.sight && m.every(q => q.w >= 44 && q.x > 20 && q.x < innerWidth - 20)) k.sight = +(R.toFork() / Math.max(1, S.vT)).toFixed(2); } }
}
const at_ = (p, w, f, o, y) => { const [x, , z] = pt(w.P, f, o), q = R.world(p.T, [x, z, w.P(f)[2]]); return { x: q.x, y, z: q.z, yaw: -q.h }; };
function draw() {
  const S = R.S;
  for (const p of R.live) if (p.kind === 'fork' && S.t - p.born > .45 && (p === S.fork || S.leg.piece === p)) p.proto.W.forEach((w, i) => { if (p.over > 9) return; const a = at_(p, w, 1.45, 0, 3.55 + p.over); p.spec.kind === 'who' ? perform(p.spec.items[i], 'idle', a, 4, S.t + i * .7, { noshade: 1 }) : perform(p.spec.rider || who || 'dog', p.spec.items[i], a, 3.7, S.t + i * .3, { noshade: 1 }); });
  if (scene) { const w = scene.fork.proto.W[scene.i], a = at_(scene.fork, w, AT, SIDE(w) * 2.7, .02), h = scene.hop ? Math.max(0, 1 - (S.t - scene.hop) / .45) : 0; if (scene.t !== null) { perform(scene.who, scene.act, a, 2.6, S.t - scene.t, { hop: Math.sin(h * Math.PI) * .35 }); } person({ cell: 'trader', hop: scene.said ? Math.abs(Math.sin(S.t * 8)) * .18 : 0 }, ...at3(scene.fork, w, AT + 3.6, SIDE(w) * 5.6), S.t); person({ cell: 'boy', hop: scene.said ? Math.abs(Math.sin(S.t * 8 + 1)) * .25 : 0 }, ...at3(scene.fork, w, AT + 3.9, SIDE(w) * 3.3), S.t); }
  if (who && scene?.t == null) perform(who, 'idle', { x: S.X, y: 1.78 + (S.hop ? Math.abs(Math.sin(S.hop * 6)) * .3 : 0), z: S.Z, yaw: -S.h }, 1.12, S.t * 1.6, { noshade: 1 });
}
const at3 = (p, w, f, o) => { const q = at_(p, w, f, o, 0); return [q.x, 0, q.z, -q.yaw]; };
open(); boards(); R = forkRoad({ next, on, choose: chosen, draw, startAt: 3 }); await load(); preload([...WHO.map(w => w.id), IS, ...doing.map(ID)].map(clip)); audio.preload([...WHO.map(w => words[w.id].url), ...doing.map(k => words[ID(k)].url)]);
let go = 0; interface_({ onStart() { go = 1; R.S.vT = 14; }, replay() { if (scene?.t != null) { hush(); phrase([ID(scene.who), IS, ID(scene.act)].map(clip)); } else if (who) say(words[ID(who)].url, 'replay'); else if (made.length) phrase([ID(made.at(-1)[0]), IS, ID(made.at(-1)[1])].map(clip)); } });
Object.assign(window, { GAME: { S: R.S, R, get want() { const f = R.S.fork; return R.S.leg.kind === 'way' ? null : { i: f.id * 7 % 3, n: 3, to: R.toFork(), id: f.id }; }, get done() { return made.length; } } });
run(dt => { if (go) step(dt); else R.step(0); }, () => R.draw());
