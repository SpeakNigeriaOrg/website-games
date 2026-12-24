// One person made in code who can act: joints in a tree, clothes and skin as parameters, keyed poses with easing and
// blending, arms that reach for a point (so a hand really arrives at the mouth), things to hold, and a face that blinks
// and opens its mouth with a recording. No files: a character is about 20 small draws.
//   const r = makeRig(CAST.child); scene.add(r.root); r.play(clip); every frame: r.update(dt)
// A pose is an object of channels (CH below); anything left out is the standing rest pose. Angles are radians.
// Hands (lx ly lz, rx ry rz) are points in the chest's own space: x to the character's left, y up from the waist, z forward.
// A clip is { d: seconds, k: [[t, pose, ease?], ...], base?: pose, once?: true, prop?: { L, R, G }, f?: (t, V, I) => {} }.
import { T, model } from './lowpoly.js';

export const CH = 'px py pz pp pw pr tp tw tr hp hw hr lx ly lz le lt rx ry rz re rt lh la lk lf rh ra rk rf blink mouth smile tear'.split(' ');
export const I = Object.fromEntries(CH.map((c, i) => [c, i])), N = CH.length;
const UA = 0.21, FA = 0.2, TH = 0.27, SH = 0.27, TL = 0.36, SX = 0.19, SY = 0.31;
const REST = new Float32Array(N); REST[I.lx] = 0.25; REST[I.rx] = -0.25; REST[I.ly] = REST[I.ry] = -0.07; REST[I.lz] = REST[I.rz] = 0.03;
export const EASE = { l: (u) => u, s: (u) => u * u * (3 - 2 * u), i: (u) => u * u, o: (u) => 1 - (1 - u) * (1 - u), b: (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2 };
/** A pose object as numbers. */
export const pose = (o, out = new Float32Array(N)) => { out.set(REST); for (const k in o) out[I[k]] = o[k]; return out; };
/** The same pose with left and right exchanged (the other half of a walk). */
export const flip = (o) => { const f = {}; for (const k in o) { const m = /^[lr][a-z]$/.test(k) ? (k[0] === 'l' ? 'r' : 'l') + k[1] : k; f[m] = /^(px|pw|pr|tw|tr|hw|hr|[lr]x)$/.test(k) ? -o[k] : o[k]; } return f; };
/** A cycle from two poses: a, b, a mirrored, b mirrored. */
export const cycle = (d, a, b, more = {}) => ({ d, k: [[0, a], [d / 4, b], [d / 2, flip(a)], [d * 0.75, flip(b)]], ...more });
const ready = (c) => c._k ??= (() => { const k = c.k.map(([t, o, e]) => [t, pose({ ...c.base, ...o }), EASE[e] ?? EASE.s]); if (!c.once && k.at(-1)[0] < c.d) k.push([c.d, k[0][1], k[0][2]]); return k; })();
/** The clip's pose at time t, written into out. */
export function sample(c, t, out) {
  const k = ready(c); t = c.once ? Math.min(t, c.d) : t % c.d; let i = 1; while (i < k.length - 1 && k[i][0] < t) i++;
  const a = k[i - 1], b = k[i], u = b[2](Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0] || 1))));
  for (let j = 0; j < N; j++) out[j] = a[1][j] + (b[1][j] - a[1][j]) * u; c.f?.(t, out, I); return out;
}

// ---------------------------------------------------------------- things to hold or use (made where the hand grips them)
export const PROPS = {
  cup: () => model(['bowl', '#f3f1ea', [0, 0.03, 0.03], [0.052, 0.11, 0.052]], ['cyl', '#3d4fa8', [0, 0.08, 0.03], [0.054, 0.014, 0.054]], ['cyl', '#9fe0ff', [0, 0.086, 0.03], [0.044, 0.006, 0.044]], ['ring', '#3d4fa8', [0.058, 0.03, 0.03], [0.028, 0.033, 0.05]]),
  bowl: () => model(['bowl', '#2f9e8f', [0, 0, 0.02], [0.13, 0.08, 0.13]], ['ball', '#fff3cf', [0, 0.035, 0.02], [0.11, 0.035, 0.11]], ['ball', '#e2572e', [0.03, 0.06, 0], [0.04, 0.02, 0.04]]),
  ball: () => model(['ball', '#fff', [0, 0.11, 0.02], 0.11], ['gem', '#20242c', [0, 0.11, 0.02], 0.1]),
  book: () => model(['box', '#2f6fd6', [0, 0.07, 0.02], [0.3, 0.2, 0.02], [-0.5, 0, 0]], ['box', '#fffaf0', [-0.072, 0.075, 0.034], [0.135, 0.175, 0.016], [-0.5, 0.22, 0]], ['box', '#fffaf0', [0.072, 0.075, 0.034], [0.135, 0.175, 0.016], [-0.5, -0.22, 0]], ['box', '#c9a04a', [0, 0.075, 0.04], [0.012, 0.18, 0.012], [-0.5, 0, 0]]),
  broom: () => model(['cyl', '#c9a04a', [0, -0.03, 0], [0.03, 0.14, 0.03]], ['box', '#7a3fb5', [0, -0.09, 0], [0.075, 0.03, 0.075]], ['cone', '#e0bf6a', [0, -0.27, 0], [0.1, 0.36, 0.07], [Math.PI, 0, 0]], ['cone', '#c9a04a', [0.04, -0.28, 0], [0.06, 0.34, 0.05], [Math.PI, 0, 0.12]]),
  phone: () => model(['box', '#20242c', [0, 0.06, 0], [0.075, 0.15, 0.015]], ['box', '#7fd1f5', [0, 0.06, 0.008], [0.062, 0.125, 0.006]]),
  stool: () => model(['box', '#2f9e8f', [0, 0.27, -0.04], [0.42, 0.05, 0.36]], ...[-1, 1].flatMap((x) => [-1, 1].map((z) => ['box', '#20756a', [x * 0.17, 0.125, -0.04 + z * 0.14], [0.05, 0.25, 0.05]]))),
  mat: () => model(['box', '#e9c46a', [0.05, 0.012, 0], [1.5, 0.024, 0.62]], ...[-0.5, 0, 0.5].map((x) => ['box', '#c0392b', [0.05 + x, 0.026, 0], [0.07, 0.01, 0.62]]), ['ball', '#fff', [-0.5, 0.05, 0], [0.2, 0.06, 0.17]]),
  basin: () => model(['box', '#8a5633', [0, 0.2, 0.36], [0.05, 0.4, 0.05]], ['box', '#8a5633', [0, 0.02, 0.36], [0.3, 0.04, 0.26]], ['bowl', '#3f8fd0', [0, 0.47, 0.36], [0.2, 0.13, 0.2]], ['cyl', '#9fe0ff', [0, 0.52, 0.36], [0.17, 0.02, 0.17]]),
};

// ---------------------------------------------------------------- a cast (anything left out comes from `child`)
export const CAST = {
  child: { skin: '#8a5636', hair: '#1c120c', hairdo: 'puffs', top: '#ffb400', sleeve: 0.45, bottom: '#2f6fd6', legs: 'shorts', shoes: '#ffffff', sock: '#ffffff', size: 1, head: 1, wide: 1, leg: 1, trim: '#e4412e' },
  friend: { skin: '#6b3f27', hairdo: 'low', top: '#fdfdf6', bottom: '#1f7a4a', trim: '#1f7a4a', shoes: '#20242c', bag: '#e4412e', size: 1.04 },
  mum: { skin: '#7b4a2d', hairdo: 'bun', top: '#1f2a6b', print: '#f7c21c', legs: 'skirt', bottom: '#1f2a6b', shoes: '#e4572e', sock: null, size: 1.42, head: 0.74, leg: 1.12, trim: '#f7c21c' },
  dad: { skin: '#5d3722', hairdo: 'low', top: '#2f9e8f', bottom: '#2b3350', legs: 'trousers', shoes: '#7a4a2a', sock: null, size: 1.5, head: 0.72, leg: 1.14, wide: 1.1, beard: true, trim: '#fff' },
  grandpa: { skin: '#6b3f27', hair: '#d8d8d8', hairdo: 'low', hat: '#7a1f3d', top: '#f3efe4', sleeve: 1, bottom: '#f3efe4', legs: 'trousers', shoes: '#3a2414', sock: null, size: 1.44, head: 0.74, leg: 1.08, wide: 1.08, glasses: true, beard: true, trim: '#c9a94a', long: 1 },
  grandma: { skin: '#7b4a2d', hair: '#d8d8d8', hairdo: 'low', wrap: '#e4572e', top: '#f7b733', sleeve: 0.8, print: '#fff', bottom: '#1d6fb8', legs: 'wrapper', shoes: '#3a2414', sock: null, size: 1.36, head: 0.76, leg: 1.04, wide: 1.12, glasses: true, trim: '#e4572e' },
};

const DOWN = new T.Vector3(0, -1, 0), d = new T.Vector3(), e = new T.Vector3(), pole = new T.Vector3(), q = new T.Quaternion(), qx = new T.Quaternion(), XA = new T.Vector3(1, 0, 0);
export function makeRig(opts = {}) {
  const p = { ...CAST.child, ...opts }, G = (parent, x = 0, y = 0, z = 0, ...kids) => { const g = new T.Group(); g.position.set(x, y, z); parent?.add(g); if (kids.length) g.add(...kids); return g; };
  const w = p.wide, hs = p.head, th = TH * p.leg, sh = SH * p.leg, HIP = th + sh + 0.07, legCol = p.legs === 'trousers' || p.legs === 'wrapper' ? p.bottom : p.skin, dress = p.legs === 'skirt' || p.legs === 'wrapper';
  const root = new T.Group(); root.scale.setScalar(p.size);
  const pelvis = G(root); pelvis.rotation.order = 'YXZ';
  pelvis.add(model(['blob', p.bottom, [0, 0, 0], [0.165 * w, 0.115, 0.125]]));
  const skirt = dress ? G(pelvis, 0, 0, 0, model(['taper', p.bottom, [0, p.legs === 'skirt' ? -0.13 : -0.26, 0], [0.24 * w, p.legs === 'skirt' ? 0.3 : 0.56, 0.2]], ...(p.print && p.legs === 'skirt' ? [0, 1, 2, 3, 4, 5].map((i) => ['gem', p.print, [Math.cos(i * 1.05) * 0.2 * w, -0.2, Math.sin(i * 1.05) * 0.17], 0.035]) : []))) : null;
  const torso = G(pelvis, 0, 0.06, 0, model(['taper', p.top, [0, TL / 2 - (p.long ? 0.1 : 0.02), 0], [0.185 * w, TL + (p.long ? 0.24 : 0.04), 0.135]], ['blob', p.top, [0, SY - 0.01, 0], [0.2 * w, 0.075, 0.115]], ['cyl', p.skin, [0, TL + 0.01, 0], [0.05, 0.08, 0.05]],
    ['box', p.trim, [0, TL - 0.035, 0.085], [0.13, 0.03, 0.03]], ...(p.print ? [0, 1, 2, 3, 4].map((i) => ['gem', p.print, [(i % 2 - 0.5) * 0.17 * w, 0.06 + i * 0.055, 0.118 - i * 0.008], 0.03]) : []),
    ...(p.bag ? [['box', p.bag, [0, 0.19, -0.16], [0.26, 0.28, 0.12]], ['box', p.bag, [-0.12, 0.22, 0], [0.04, 0.26, 0.26]], ['box', p.bag, [0.12, 0.22, 0], [0.04, 0.26, 0.26]]] : [])));
  // head: drawn about the neck
  const hy = 0.2 * hs + 0.03, r = 0.25 * hs, hair = {
    low: [['ball', p.hair, [0, hy + 0.055 * hs, -0.03 * hs], [r * 1.02, r * 0.9, r * 0.99]]], bald: [],
    puffs: [['ball', p.hair, [0, hy + 0.055 * hs, -0.03 * hs], [r * 1.02, r * 0.9, r * 0.99]], ['blob', p.hair, [-0.2 * hs, hy + 0.2 * hs, -0.04], 0.12 * hs], ['blob', p.hair, [0.2 * hs, hy + 0.2 * hs, -0.04], 0.12 * hs], ['ring', p.trim, [-0.15 * hs, hy + 0.15 * hs, -0.03], [0.05, 0.05, 0.05], [0, 0, 0.8]], ['ring', p.trim, [0.15 * hs, hy + 0.15 * hs, -0.03], [0.05, 0.05, 0.05], [0, 0, -0.8]]],
    bun: [['ball', p.hair, [0, hy + 0.055 * hs, -0.03 * hs], [r * 1.03, r * 0.92, r * 1.0]], ['blob', p.hair, [0, hy + 0.3 * hs, -0.05], 0.13 * hs], ['ring', p.trim, [0, hy + 0.21 * hs, -0.05], [0.07, 0.07, 0.07], [Math.PI / 2, 0, 0]]],
  }[p.hairdo] ?? [];
  const head = G(torso, 0, TL + 0.02, 0, model(['ball', p.skin, [0, hy, 0], [r, r * 1.03, r * 0.96]], ['blob', p.skin, [-r, hy - 0.02, 0], [0.04, 0.055, 0.035]], ['blob', p.skin, [r, hy - 0.02, 0], [0.04, 0.055, 0.035]], ['blob', p.skin, [0, hy - 0.035 * hs, r * 0.97], [0.03, 0.026, 0.03]], ...hair,
    ...(p.hat ? [['cyl', p.hat, [0.02, hy + 0.23 * hs, -0.02], [r * 0.86, 0.15, r * 0.84], [0, 0, -0.14]], ['blob', p.hat, [0.05, hy + 0.3 * hs, -0.02], [r * 0.84, 0.05, r * 0.82], [0, 0, -0.14]]] : []),
    ...(p.wrap ? [['blob', p.wrap, [0, hy + 0.2 * hs, -0.03], [r * 1.15, r * 0.62, r * 1.08], [0.2, 0, 0]], ['blob', p.wrap, [0.14, hy + 0.36 * hs, -0.06], [0.15, 0.1, 0.13], [0, 0, 0.5]], ['blob', p.wrap, [-0.12, hy + 0.34 * hs, -0.04], [0.13, 0.09, 0.12], [0, 0, -0.4]]] : []),
    ...(p.beard ? [['blob', p.hair, [0, hy - 0.17 * hs, r * 0.5], [r * 0.6, r * 0.34, r * 0.55]]] : []),
    ...(p.glasses ? [['ring', '#20242c', [-0.085 * hs, hy + 0.03 * hs, r * 0.95], [0.058, 0.058, 0.03]], ['ring', '#20242c', [0.085 * hs, hy + 0.03 * hs, r * 0.95], [0.058, 0.058, 0.03]], ['box', '#20242c', [0, hy + 0.035 * hs, r * 0.97], [0.05, 0.012, 0.012]]] : [])));
  const fz = r * 0.9, eye = (x) => G(head, x * 0.088 * hs, hy + 0.03 * hs, fz - 0.012, model(['blob', '#fff', [0, 0, 0], [0.04, 0.047, 0.02]], ['blob', '#20140c', [0, -0.003, 0.012], [0.026, 0.032, 0.016]], ['gem', '#fff', [0.008, 0.01, 0.026], 0.007]));
  const eyes = [eye(-1), eye(1)], lips = G(head, 0, hy - 0.1 * hs, fz - 0.005, model(['smile', '#3a1410', [0, 0.03, 0], [0.05, 0.045, 0.05], [Math.PI, 0, 0]])), mouth = G(head, 0, hy - 0.105 * hs, fz - 0.014, model(['blob', '#3a1410', [0, 0, 0], [0.05, 0.05, 0.02]], ['blob', '#e0607a', [0, -0.022, 0.012], [0.03, 0.02, 0.012]]));
  const tears = [-1, 1].map((x) => G(head, x * 0.1 * hs, hy - 0.03 * hs, fz, model(['gem', '#5cc8ff', [0, 0, 0], [0.022, 0.034, 0.016]])));
  const sl = p.sleeve, arm = (s) => { const up = G(torso, s * SX * w, SY, 0, model(['blob', p.top, [0, 0, 0], 0.07], ['cyl', p.top, [0, -UA * sl / 2, 0], [0.06, UA * sl, 0.06]], ['cyl', p.skin, [0, -UA / 2, 0], [0.046, UA, 0.046]])), fore = G(up, 0, -UA, 0, model(['blob', sl >= 1 ? p.top : p.skin, [0, 0, 0], 0.05], ['cyl', sl >= 1 ? p.top : p.skin, [0, -FA / 2, 0], [sl >= 1 ? 0.052 : 0.042, FA, sl >= 1 ? 0.052 : 0.042]], ['blob', p.skin, [0, -FA, 0], 0.058])), hand = G(fore, 0, -FA, 0); return { up, fore, hand, s, at: new T.Vector3(s * SX * w, SY, 0) }; };
  const leg = (s) => { const short = p.legs === 'shorts', thigh = G(pelvis, s * 0.085 * w, -0.02, 0, model(['cyl', legCol, [0, -th / 2, 0], [0.062, th, 0.062]], ...(short ? [['cyl', p.bottom, [0, -th * 0.3, 0], [0.078, th * 0.6, 0.078]]] : []))), shin = G(thigh, 0, -th, 0, model(['blob', legCol, [0, 0, 0], 0.062], ['cyl', legCol, [0, -sh / 2, 0], [0.052, sh, 0.052]], ...(p.sock ? [['cyl', p.sock, [0, -sh + 0.05, 0], [0.056, 0.1, 0.056]]] : []))), foot = G(shin, 0, -sh, 0, model(['box', p.shoes, [0, -0.035, 0.04], [0.105, 0.07, 0.2]], ['box', p.trim, [0, -0.06, 0.04], [0.11, 0.02, 0.205]])); return { thigh, shin, foot, s }; };
  const L = arm(1), R = arm(-1), LL = leg(1), RL = leg(-1), V = new Float32Array(REST), from = new Float32Array(REST), held = {}, made = {};
  const reach = (a, x, y, z, out, tilt) => {
    const up = Math.min(1, Math.max(0, (y - 0.3) / 0.15)) * (1 - hs); y -= up * (y - 0.38); z -= up * z * 0.8; // poses are written for a child's big head: a hand going to a smaller head goes less far
    d.set(x * w - a.at.x, y - a.at.y, z); const len = Math.min(Math.max(d.length(), 0.06), UA + FA - 0.002); d.normalize();
    const ca = (UA * UA + len * len - FA * FA) / (2 * UA * len), sa = Math.sqrt(Math.max(0, 1 - ca * ca));
    pole.set(a.s * (0.45 + out), -1, -0.7); pole.addScaledVector(d, -pole.dot(d)).normalize(); e.copy(d).multiplyScalar(UA * ca).addScaledVector(pole, UA * sa);
    a.up.quaternion.setFromUnitVectors(DOWN, pole.copy(e).normalize()); e.multiplyScalar(-1).addScaledVector(d, len).normalize().applyQuaternion(q.copy(a.up.quaternion).invert());
    a.fore.quaternion.setFromUnitVectors(DOWN, e); a.hand.quaternion.copy(a.up.quaternion).multiply(a.fore.quaternion).invert().multiply(qx.setFromAxisAngle(XA, tilt)); // what is held stays level with the chest, then tilts
  };
  const rig = {
    root, head, torso, pelvis, hands: { L: L.hand, R: R.hand }, V, opts: p, hip: HIP, clip: null, t: 0, age: (opts.seed ?? 0) * 1.7, fade: 1, fadeS: 0.25, speed: 1, say: 0, m: 0, calm: false,
    /** Put a thing in a hand ('L', 'R') or on the ground at the feet ('G'); null takes it away. */
    hold(where, name) { if (held[where]) held[where].visible = false; held[where] = null; if (!name) return; const m = made[where + name] ??= (where === 'G' ? root : rig.hands[where]).add(PROPS[name]()).children.at(-1); m.visible = true; held[where] = m; },
    /** Start a clip, blending from whatever the body is doing now. */
    play(c, { fade = 0.25, speed = 1, at = 0 } = {}) { if (c === rig.clip) return rig; from.set(V); rig.clip = c; rig.t = at; rig.fade = fade > 0 ? 0 : 1; rig.fadeS = fade; rig.speed = speed; for (const k of ['L', 'R', 'G']) rig.hold(k, c.prop?.[k]); return rig; },
    update(dt) {
      rig.age += dt; rig.t += dt * rig.speed; if (rig.clip) sample(rig.clip, rig.t, V); else V.set(REST);
      if (rig.fade < 1) { rig.fade = Math.min(1, rig.fade + dt / rig.fadeS); const u = EASE.s(rig.fade); for (let j = 0; j < N; j++) V[j] = from[j] + (V[j] - from[j]) * u; }
      const a = rig.age, blink = Math.max(V[I.blink], a % 3.7 < 0.13 ? 1 : 0); rig.m += (Math.max(V[I.mouth], rig.say) - rig.m) * Math.min(1, dt * 28); const open = rig.m, smile = V[I.smile], breath = rig.calm ? 0 : Math.sin(a * 1.9) * 0.012;
      pelvis.position.set(V[I.px], HIP * (1 + V[I.py]), V[I.pz]); pelvis.rotation.set(V[I.pp], V[I.pw], V[I.pr]); torso.rotation.set(V[I.tp] + breath, V[I.tw], V[I.tr]); head.rotation.set(V[I.hp], V[I.hw], V[I.hr]);
      reach(L, V[I.lx], V[I.ly] + breath, V[I.lz], V[I.le], V[I.lt]); reach(R, V[I.rx], V[I.ry] + breath, V[I.rz], V[I.re], V[I.rt]);
      LL.thigh.rotation.set(-V[I.lh], 0, V[I.la]); LL.shin.rotation.x = V[I.lk]; LL.foot.rotation.x = V[I.lf]; RL.thigh.rotation.set(-V[I.rh], 0, -V[I.ra]); RL.shin.rotation.x = V[I.rk]; RL.foot.rotation.x = V[I.rf];
      if (skirt) skirt.rotation.x = -(V[I.lh] + V[I.rh]) * 0.42;
      for (const g of eyes) g.scale.y = 1 - 0.88 * blink; lips.visible = open < 0.12; lips.scale.set(1 + 0.25 * Math.abs(smile), Math.abs(smile) < 0.12 ? 0.12 : smile, 1); lips.position.y = hy - 0.1 * hs - (smile < 0 ? 0.035 : 0);
      mouth.visible = !lips.visible; mouth.scale.set(0.75 + 0.3 * smile * (smile > 0) + 0.1 * open, 0.25 + 0.95 * open, 1);
      tears.forEach((g, i) => { const k = V[I.tear], f = (a * 1.3 + i * 0.5) % 1; g.visible = k > 0.05; g.scale.setScalar(k * (1 - f * 0.4)); g.position.y = hy - 0.03 * hs - f * 0.16 * hs; });
    },
  };
  rig.update(0); return rig;
}

/** How open the mouth is t seconds into a word's recording: from the kit's naturalSyllables (open on each vowel) when
 * they are trustworthy, otherwise from the loudness of the decoded clip (an AudioBuffer), otherwise shut. */
export function mouthFrom(word, buf) {
  const ns = word?.alignStatus === 'ok' && word.naturalSyllables;
  if (ns) return (t) => { for (const s of ns) { const a = (s.vowelStartS ?? s.startS) - 0.03, b = (s.vowelEndS ?? s.endS) + 0.03; if (t >= a && t <= b) return 0.3 + 0.7 * Math.sin(Math.PI * (t - a) / (b - a)); } return 0; };
  if (!buf) return () => 0;
  const x = buf.getChannelData(0), hop = Math.round(buf.sampleRate / 50), env = []; let top = 1e-4;
  for (let i = 0; i + hop <= x.length; i += hop) { let s = 0; for (let j = i; j < i + hop; j++) s += x[j] * x[j]; env.push(Math.sqrt(s / hop)); top = Math.max(top, env.at(-1)); }
  return (t) => { const v = (env[Math.floor(t * 50)] ?? 0) / top; return v < 0.12 ? 0 : Math.min(1, 0.25 + v); };
}
