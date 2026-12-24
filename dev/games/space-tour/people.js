// The people of this room, painted into the room's one sheet from artkit (dev/games/artkit/people.js): whole flat boards, one to a pose, one to each way they
// face, and one more with the mouth open for speaking. Nothing here is bent or turned over.
import { cast, pose, personFrame, FACES } from '../artkit/people.js';
import { paintFrame } from '../artkit/core.js';
const S = .7; export const PM = .0025; // paint units and metres to one unit of a person
const mouthful = ({ w, h, L }) => ({ fx: -34, fy: 2, hF: 'up', rF: 100, bend: 1 });
const GIVE = { fx: -96, fy: 92, nx: -62, ny: 104, hF: 'up', hN: 'up', rF: 174, rN: 178, bend: 1, bendN: 1, hr: 6, gy: .6 };
const WHO = {
  ma: { preset: 'grandmother' }, dad: { preset: 'father' }, pa: { preset: 'grandfather' }, guest: { preset: 'mother' }, kid: { preset: 'beads' },
};
// who, pose name here, artkit pose, which ways, face, joints, speaking too?
const LIST = [
  ['ma', 'stand', 'stand', 'lr', 'smile', {}, 1], ['ma', 'point', 'point', 'lr', 'smile', {}, 1], ['ma', 'hold', 'stand', 'lr', 'smile', GIVE, 1], ['ma', 'sit', 'sit', 'r', 'smile', {}, 1],
  ['ma', 'sip', 'stand', 'lr', 'neutral', { ...mouthful({}), eN: 'half', eF: 'half' }, 0],
  ['dad', 'phone', 'stand', 'l', 'smile', { nx: 52, ny: -30, hN: 'fist', rN: -100, bendN: 1, near: 1 }, 1], ['pa', 'stand', 'stand', 'l', 'smile', {}, 0], ['pa', 'sit', 'sit', 'r', 'smile', {}, 0],
  ['guest', 'stand', 'stand', 'l', 'smile', {}, 0], ['guest', 'sit', 'sit', 'r', 'smile', {}, 0],
  ['kid', 'stand', 'stand', 'r', 'smile', {}, 0], ['kid', 'floor', 'floor', 'l', 'smile', {}, 0], ['kid', 'sleep', 'sleep', 'l', null, {}, 0], ['kid', 'carry', 'carry', 'l', 'smile', {}, 0],
];
export const BOARDS = {}; // name -> { ax, ay: where the soles are in the cell, w: metres, hand: [x, y] metres from the soles }
/** Adds a cell to the sheet for every board. Call before paintSheet(). */
export function addPeople() {
  const cv = document.createElement('canvas'), q = .25, W = 260, H = 260; cv.width = W; cv.height = H; const x = cv.getContext('2d', { willReadFrequently: true });
  for (const [who, name, ps, ways, face, joints, says] of LIST) for (const way of ways) {
    const c = cast({ ...WHO[who], facing: way === 'l' ? 'left' : 'right' }), p = pose(c, ps, { ...(face ? FACES[face] : {}), ...joints });
    for (const say of says ? ['', 'oh'] : ['']) {
      const f = personFrame(c, p, { a: 0, blink: 0, breath: 0, say }); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(q, 0, 0, q, W / 2, H - 30); paintFrame(x, f, q);
      const d = x.getImageData(0, 0, W, H).data; let a = W, b = H, e = 0, g = 0; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (d[(j * W + i) * 4 + 3] > 20) { a = Math.min(a, i); b = Math.min(b, j); e = Math.max(e, i + 1); g = Math.max(g, j + 1); }
      const x0 = (a - 1 - W / 2) / q, y0 = (b - 1 - H + 30) / q, w = (e - a + 2) / q, h = (g - b + 2) / q, id = `${who}_${name}_${way}${say ? '_oh' : ''}`;
      cell(id, w * S, h * S, () => { const t = CUR(); t.save(); t.scale(S, S); t.translate(-x0, -y0); paintFrame(t, f, S * 1.6); t.restore(); });
      BOARDS[id] = { w: w * PM, h: h * PM, ax: (x0 + w / 2) * PM, ay: -(y0 + h) * PM, hand: [(p.near ? p.nx : p.fx) * c.small * (way === 'l' ? 1 : -1) * PM, (p.base - (p.near ? p.ny : p.fy)) * c.small * PM] };
    }
  }
}
