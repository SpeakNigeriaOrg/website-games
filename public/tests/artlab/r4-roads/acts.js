// Eight things an animal can be seen doing, as one painted board moved about and a prop or two. t in seconds, sizes in animal heights.
import { board, shade } from './core.js';
const TAU = 6.2832, s_ = Math.sin;
export const ACTS = { // [transform, props behind and in front, ground colour of its hoarding]
  sleep: { id: 'sun_to_sleep', pad: () => dk(T.blue, .4), pose: t => ({ rot: -1.42, dx: .42, dy: .2, sy: 1 + s_(t * 2) * .03, shut: 1 }), back: () => [['mat', 0, -.02, 1.35], ['moon', .42, .86, .34]] },
  run: { id: 'sare_run', pad: () => lt(T.yellow, .1), pose: t => ({ rot: .16 + s_(t * 13) * .05, dy: Math.abs(s_(t * 13)) * .13, dx: s_(t * 2) * .06, sy: 1 - Math.abs(s_(t * 13)) * .06 }), back: t => [0, 1, 2].map(i => { const k = (t * 1.9 + i / 3) % 1; return ['puff', .45 + k * .5, .02 + k * .1, .34 * (1 - k * .5)]; }) },
  drink: { id: 'mu_omi_drink_water', pad: () => lt(T.green, .45), pose: t => ({ rot: .34 + s_(t * 5) * .05, dx: .16, dy: 0 }), front: () => [['bucket', -.47, 0, .52]] },
  eat: { id: 'jeun_eat', pad: () => lt(T.red, .5), pose: t => ({ rot: .22 + Math.max(0, s_(t * 7)) * .16, dx: .16, dy: 0 }), front: () => [['basin', -.45, 0, .66]] },
  swim: { id: 'luwe_swim', pad: () => lt(T.blue, .6), pose: t => ({ rot: s_(t * 3) * .09, dy: .01 + s_(t * 3 + 1) * .04, dx: s_(t * 1.2) * .1 }), front: t => [['water', s_(t * 2.2) * .05, -.05, 1.36]] },
  jump: { id: 'fo_jump', pad: () => lt(T.green, .2), pose: t => { const k = (t * 1.35) % 1, u = 4 * k * (1 - k); return { dy: u * .55, rot: (k - .5) * -.3, sy: k < .08 || k > .92 ? .8 : 1.04 }; }, back: () => [['puff', -.3, 0, .3], ['puff', .3, 0, .3]] },
  fall: { id: 'subu_to_fall', pad: () => mix(T.earth, T.white, .3), pose: t => { const k = (t * .55) % 1, a = Math.min(1, k * 4.5); return { rot: a * a * 2.9, dy: a * .78, dx: -.05, up: 1 }; }, back: t => { const k = (t * .55) % 1; return k > .22 && k < .95 ? [['star', -.42, .74 + s_(t * 9) * .04, .24], ['star', .4, .84 - s_(t * 9) * .04, .3], ['puff', -.4, 0, .4], ['puff', .4, 0, .4]] : []; } },
  dance: { id: 'jo_dance', pad: () => lt(mix(T.red, T.yellow, .5), .15), pose: t => ({ rot: s_(t * 6.4) * .28, dy: Math.abs(s_(t * 6.4)) * .12, fx: s_(t * 1.6) > 0 }), front: t => [['dun', .54, 0, .34, s_(t * 12.8) * .07]] },
  idle: { pose: t => ({ dy: Math.max(0, s_(t * 3.2)) * .06, rot: s_(t * 1.6) * .04 }) }
};
/** Draws an animal doing something. at: { x, y, z, yaw }, s its height in metres. */
export function perform(who, act, at, s, t, o = {}) {
  const A = ACTS[act], p = A.pose(t), c = Math.cos(at.yaw), n = Math.sin(at.yaw), put = (cell, dx, dy, w, rot, d, more) => board(cell, at.x + dx * s * c + n * d, at.y + dy * s, at.z - dx * s * n + c * d, { w: w * s, yaw: at.yaw, rot, ...more });
  if (!o.noshade) shade(at.x, at.y, at.z, s * 1.1, s * .3, at.yaw);
  for (const [cell, dx, dy, w, r] of A.back?.(t) || []) put(cell, dx, dy, w, r, .02);
  put(who + (p.shut ? 'Z' : ''), p.dx || 0, (p.dy || 0) + (o.hop || 0), 1, p.rot || 0, .06, { ax: .534, ay: .027, sy: p.sy, fx: p.fx });
  for (const [cell, dx, dy, w, r] of A.front?.(t) || []) put(cell, dx, dy, w, r, .1);
}
