// The people who come out to dance. Each is painted once in a few poses by the art kit; dancing is changing pose on the beat, with a bounce between.
import { actor, paintFrame, bounds } from '../artkit/puppet.js';
import { dims } from '../artkit/people.js';

export const WHO = ['mother', 'lowcut', 'grandmother', 'father', 'beads', 'natural', 'grandfather', 'puffs'];
/** Hands, knees and shoulders of each pose, measured in the person's own arms and legs. m = -1 is the same step to the other side. */
const step = (d, m) => { const near = { nx: d.w + d.L * 0.5, ny: d.h + d.L * 0.1, hN: 'fist', bendN: 1 }, far = { fx: -d.w - d.L * 0.36, fy: d.h + d.L * 0.52, hF: 'fist', bend: 1 }; const leg = d.leg[0] + d.leg[1];
  const skirt = d.skirt ? { lx: -d.hip - 4 + m * 3, rx: d.hip + 5 + m * 3, ly: d.q + leg * (m > 0 ? 0.95 : 1), ry: d.q + leg * (m > 0 ? 1 : 0.95), kF: 1, kN: 1 } : {}; // a wrapper does not let the knee out
  return m > 0 ? { ...near, ...far, lean: -5, hr: 7, ly: d.q + leg * 0.86, lx: -d.hip - 12, kF: 1, ...skirt } : { fx: -d.w - d.L * 0.5, fy: d.h + d.L * 0.1, hF: 'fist', bend: -1, nx: d.w + d.L * 0.36, ny: d.h + d.L * 0.52, hN: 'fist', bendN: -1, lean: 5, hr: -3, ry: d.q + leg * 0.86, rx: d.hip + 13, kN: -1, ...skirt }; };
const POSE = {
  rest: () => ({}),
  low: (d) => ({ fx: -d.w - d.L * 0.3, fy: d.h + d.L * 0.42, nx: d.w + d.L * 0.3, ny: d.h + d.L * 0.42, hF: 'fist', hN: 'fist', bend: 1, bendN: -1, lean: -2 }),
  left: (d) => step(d, -1), right: (d) => step(d, 1),
  up: (d) => ({ fx: -d.w - d.L * 0.5, fy: d.h - d.L * 0.66, nx: d.w + d.L * 0.5, ny: d.h - d.L * 0.7, hF: 'open', hN: 'open', bend: -1, bendN: 1, hr: -4 }),
};
export const POSES = Object.keys(POSE);
/** One picture: { c, ox, oy, s } with the soles at (ox, oy). high: the tallest person's height in pixels. */
export function painted(who, name, high, k) {
  const calm = name === 'rest', a = actor(who, { facing: 'right', pose: 'stand', face: calm ? 'smile' : name === 'low' ? 'smile' : 'joy' }), d = { ...dims(a.c), skirt: /mother|beads|puffs/.test(who) };
  Object.assign(a.t.p, POSE[name](d)); const items = a.items(), b = bounds(items), s = high / 560, pad = 8, w = (b[2] - b[0]) || 1, z = s * k, c = document.createElement('canvas');
  c.width = Math.ceil(w * z + pad * 2); c.height = Math.ceil((b[3] - b[1]) * z + pad * 2); const x = c.getContext('2d'); x.translate(pad - b[0] * z, pad - b[1] * z); x.scale(z, z); paintFrame(x, items, Math.max(0.4, Math.ceil(z * 10) / 10));
  return { c, ox: (pad - b[0] * z) / k, oy: (pad - b[1] * z) / k, w: c.width / k, h: c.height / k, tall: -b[1] * s };
}
