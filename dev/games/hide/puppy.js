// The puppy: a few joints and a handful of poses, each a set of numbers it slides between. What is quick (a wag, a paddle, a look round) is worked out on top, from the clock.
import { T, model } from '../engine/lowpoly.js';
const TAN = '#d9924f', CREAM = '#fff0d6', DARK = '#8a4f2a', INK = '#20140c', sin = Math.sin;
// y: height of the body; pitch: nose down (+); legs: splay forwards and back; hp hy hr: head down, round, tilted; eyes 0 shut; wag: speed; wide: how far; ears: lift; tongue
const REST = { y: 0.17, pitch: 0, roll: 0, legs: 0, hp: 0, hy: 0, hr: 0, eyes: 1, wag: 9, wide: 0.5, ears: 0, tongue: 1, yaw: 0.3 };
export const POSES = {
  stand: REST,
  ask: { ...REST, tongue: 0, wag: 4, wide: 0.25, ears: 0.5, hp: -0.12, yaw: 0 }, // the same whatever is asked
  held: { ...REST, pitch: -0.85, hp: 0.75, legs: 0.2, ears: 0.9, wag: 14, yaw: 0.2, paddle: 1 },
  sleep: { ...REST, y: 0.085, legs: 1.35, hp: 0.3, hr: 0.35, eyes: 0, wag: 0, tongue: 0, yaw: 0.85 },
  peek: { ...REST, y: 0.085, legs: 1.35, hp: -0.1, ears: 0.35, tongue: 0, wag: 12, yaw: 0, look: 1 },
  dive: { ...REST, y: 0.1, pitch: 1.75, legs: 0.5, wag: 20, wide: 0.9, tongue: 0, yaw: 0.9, paddle: 0.6 },
  pop: { ...REST, y: 0.08, pitch: -1.25, hp: 1.2, legs: 0.7, ears: 0.3, wag: 12, yaw: 0 },
  puzzled: { ...REST, hr: 0.55, ears: 0.6, wag: 0, tongue: 0, yaw: 0 },
  joy: { ...REST, pitch: -0.45, hp: 0.35, ears: 1, wag: 22, wide: 0.9, yaw: 0, bounce: 1 },
};
export function makePuppy(size = 1.25) {
  const G = (p, x, y, z, m) => { const g = new T.Group(); g.position.set(x, y, z); if (m) g.add(m); p?.add(g); return g; }, root = new T.Group(); root.scale.setScalar(size);
  const body = G(root, 0, 0.17, 0, model(['ball', TAN, [0, 0, 0], [0.115, 0.11, 0.19]], ['ball', CREAM, [0, -0.03, 0.05], [0.095, 0.088, 0.145]], ['blob', DARK, [0.05, 0.055, -0.07], [0.07, 0.06, 0.08]]));
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => G(body, x * 0.072, -0.05, z * 0.115, model(['cyl', TAN, [0, -0.045, 0], [0.036, 0.1, 0.036]], ['blob', CREAM, [0, -0.1, 0.012], [0.043, 0.03, 0.055]])));
  const tail = G(body, 0, 0.05, -0.17, model(['cyl', TAN, [0, 0.08, 0], [0.024, 0.17, 0.024]], ['blob', CREAM, [0, 0.175, 0], 0.038]));
  const head = G(body, 0, 0.1, 0.16, model(['ball', TAN, [0, 0.085, 0.03], [0.155, 0.145, 0.14]], ['ball', CREAM, [0, 0.04, 0.135], [0.08, 0.058, 0.07]], ['blob', INK, [0, 0.075, 0.2], [0.032, 0.024, 0.02]], ['blob', DARK, [0.065, 0.13, 0.105], [0.062, 0.058, 0.055]], ['ring', '#e4412e', [0, -0.03, 0], [0.095, 0.095, 0.07], [1.1, 0, 0]], ['blob', '#f2b33d', [0, -0.085, 0.1], 0.026]));
  const eyes = [-1, 1].map((s) => G(head, s * 0.066, 0.115, 0.148, model(['ball', INK, [0, 0, 0], [0.024, 0.029, 0.018]], ['gem', '#fff', [0.008, 0.01, 0.016], 0.007]))), ears = [-1, 1].map((s) => G(head, s * 0.125, 0.165, 0.02, model(['blob', DARK, [s * 0.015, -0.075, 0], [0.036, 0.1, 0.062]]))), tongue = G(head, 0, 0.0, 0.17, model(['blob', '#f0708a', [0, -0.02, 0.01], [0.03, 0.04, 0.014]]));
  const P = { root, name: 'stand', t: 0, age: 0, now: { ...REST, paddle: 0, look: 0, bounce: 0 }, s: 1, sv: 0, turn: 0,
    /** Head first in the basket: what is inside it is not drawn, or an ear would come through the side. */
    deep(on) { head.visible = !on; legs[0].visible = legs[1].visible = !on; },
    pose(n) { P.name = n; P.t = 0; },
    update(dt, calm) {
      P.t += dt; P.age += dt; const n = P.now, to = POSES[P.name], k = 1 - Math.exp(-dt * 16), a = P.age; for (const key in n) n[key] += ((to[key] ?? 0) - n[key]) * k;
      body.position.y = n.y + (calm ? 0 : Math.abs(sin(a * 9)) * 0.14 * n.bounce); body.rotation.set(n.pitch, 0, n.roll); head.rotation.set(n.hp, n.hy + n.look * 0.5 * sin(a * 2.6), n.hr); root.rotation.y = n.yaw + P.turn;
      legs.forEach((l, i) => { l.rotation.x = (i < 2 ? -1 : 1) * n.legs + n.paddle * 0.55 * sin(a * 16 + i * 1.7); }); tail.rotation.set(-0.5, 0, n.wide * sin(a * n.wag) * Math.min(1, n.wag / 4));
      ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.z = s * (n.ears * 1.1 + (calm ? 0 : 0.05 * sin(a * 3))); }); const blink = a % 3.3 < 0.12 ? 0.1 : 1; for (const e of eyes) e.scale.y = Math.max(0.12, Math.min(blink, n.eyes)); tongue.visible = n.tongue > 0.5; tongue.scale.y = 1 + 0.2 * sin(a * 11);
      P.sv += ((1 - P.s) * 260 - P.sv * 14) * dt; P.s = Math.max(0.65, Math.min(1.4, P.s + P.sv * dt)); const s = calm ? 1 : P.s, w = 1 / Math.sqrt(s); root.scale.set(size * w, size * s, size * w);
    } };
  return P;
}
