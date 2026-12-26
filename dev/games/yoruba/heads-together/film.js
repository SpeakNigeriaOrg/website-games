// The story of the word, as a short painted film without a voice: before there was speech, people touched heads and understood each other. Made the way
// ../thank-you-2/film.js is (a timeline, and a picture that can be drawn at any moment of it). That film's own scene is written into it, so what is shared is the paint.
//   window.__film = { start(), duration, done } is what tools/film/export.mjs asks for.
import { cvs, quiet, still, tell, vw } from '../thank-you-2/plates.js';
const box = document.querySelector('#film .screen'), make = (t, o) => Object.assign(document.createElement(t), o), cv = make('canvas', { tabIndex: -1 }), said = make('p', { className: 'said' }), row = make('div', { className: 'turn' }), bar = make('input', { type: 'range', min: 0, max: 1000, value: 0 }), again = make('button', { type: 'button', textContent: 'Play' });
bar.setAttribute('aria-label', 'Move through the film'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'A woman has found a tree full of mangoes and cannot tell a man about it. They touch heads, and he sees the tree as well. Then two more people come, and all four put their heads together.'); row.append(again, bar); box.append(cv, said, row);

// ---- the timeline, in seconds
const T0 = { want: 3.6, lost: 6.2, meet: 9, touch: 10.8, know: 13.4, more: 16.6, all: 18.4, end: 23.5 };
const TOLD = [[0, 'Long ago, nobody could speak. There were no words yet.'], [T0.want, 'This woman has found a tree full of ripe mangoes, and she wants to tell her neighbour.'], [T0.lost, 'She points and points, but he can’t tell what she means.'], [T0.meet, 'So they put their heads together.'], [T0.touch, 'Their heads touched, and their souls could talk to each other.'], [T0.know, 'Now he sees the tree too, and nobody has said a word.'], [T0.more, 'There were too many mangoes for two people to carry, so more people came.'], [T0.all, 'All of them put their heads together until they knew how to bring the mangoes home.']];
const STILLS = [0, T0.want + 1, T0.lost + 1, T0.touch + 1, T0.know + 1.2, T0.all + 2.4]; // with reduced motion the picture steps from one of these to the next

let L, SC, back, pose = new Map(), t = 0, on = false, began = 0, from = 0, raf = 0, told = '';
const clamp = (v) => Math.max(0, Math.min(1, v)), e = (a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); }, within = (a, b) => t >= a && t < b, INKY = '#211c1b', CREAM = '#f3ead2';
const NEAR = 1.7; // the figures are painted large enough for the moment when the picture comes close
function figure(who, key, o) { const id = who + key; if (pose.has(id)) return pose.get(id); const was = g, [l, r, up] = ROOM[who], z = L.s, c = cvs((r - l) * z, (up + 30) * z, SC * NEAR); g.scale(z, z); g.translate(-l, up); reseed(who.length * 7 + 5); ALL[who](o); rough(c, SC * NEAR, .8); use(was); const p = { c, l: -l * z, t: up * z, w: c.width / SC / NEAR, h: c.height / SC / NEAR, o }; pose.set(id, p); return p; }
const POSES = {
  rest: { arm: 'down', face: { smile: 2 } }, point: { arm: 'point', face: { smile: 6, teeth: 1, browA: 4 } }, puzzled: { arm: 'open', face: { smile: -5, browA: 8, lid: 1 } }, walk: { arm: 'down', face: { smile: 3 } },
  touch: { arm: 'reach', tilt: -13, face: { smile: 3, lid: 7, down: 2 } }, glad: { arm: 'reach', tilt: -13, face: { smile: 11, teeth: 1, lid: 3 } }, behind: { arm: 'reach', tilt: -9, face: { smile: 6, lid: 4 } }
};
/** where the forehead of a figure is, from between its feet, when it leans over by a (radians), looking left */
function brow(key, a) { const tilt = (POSES[key].tilt ?? 0) * Math.PI / 180, turn = (x, y, r) => [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)], [hx, hy] = turn(-60, -158, tilt), z = L.s; return turn((-2 + hx * .57) * z, (-574 + hy * .57) * z, a); }
function size() {
  const iw = vw(), wide = iw > innerHeight * 1.15, W = wide ? 800 : 360, H = wide ? 372 : 356; L = { W, H, wide, k: iw / W, foot: H - 26, cx: W / 2, gap: wide ? 130 : 88, s: .325 }; SC = Math.min(2, devicePixelRatio || 1) * L.k; cv.width = Math.round(W * SC); cv.height = Math.round(H * SC); pose = new Map();
  back = cvs(W, H, SC * 1.4); reseed(41); const R = (y, h, c, o) => paint(rect(-4, y, W + 8, h, 0), c, o); INK = () => INKY; // evening, open country, no house and no road
  R(-4, H * .72, '#eec27a', { dir: 2, bw: 22, coat: 1.6 }); R(-4, H * .26, '#e2a15e', { dir: 2, bw: 16, coat: 1.2 }); const sx = W * (wide ? .14 : .16), sy = H * .47; paint(Array.from({ length: 22 }, (_, i) => [sx + Math.cos(i * .2856) * 30, sy + Math.sin(i * .2856) * 30]), '#c8502e', { dir: 10 });
  const hill = (y, a, c, p) => { const F = [[-6, H, 1]]; for (let i = 0; i <= 12; i++) F.push([i / 12 * W * 1.02 - 4, y + Math.sin(i * .9 + p) * a]); F.push([W + 6, H, 1]); paint(F, c, { dir: 3, bw: 14 }); }; hill(H * .6, 13, '#7c7a4a', .6); hill(H * .7, 9, '#3f5f45', 2.4);
  R(H * .8, H * .22, '#a9683f', { dir: 1, bw: 10, coat: 1.5 }); for (let i = 0; i < W / 9; i++) { const x = rr(0, W), y = rr(H * .8, H * .84); for (const d of [-4, 0, 4]) line([[x, y], [x + d * .6, y - 8], [x + d * 1.6, y - rr(11, 17)]], '#3f5f45', 2.2); } for (let i = 0; i < W / 6; i++) dab(rr(0, W), rr(H * .85, H), rr(.8, 2.4), rr(.5, 1.2), i % 2 ? '#7f4a2c' : '#c98a5c');
  rough(back, SC * 1.4, 1); draw();
}
/** what somebody has in mind: a cloud, with small rounds leading up from the head it belongs to */
function mind(x, y, w, h, to, u, inside) { if (u < .04) return; at(x, y, Math.min(1, u), 0, () => { const B = []; for (let i = 0; i < 11; i++) { const a = i / 11 * 6.2832, r = i % 2 ? 1 : .88; B.push([Math.cos(a) * w / 2 * r, Math.sin(a) * h / 2 * r]); } for (const [px, py] of to) for (const [m, r] of [[.25, 3], [.55, 4.6]]) { const qx = px - x + (x - px) * m, qy = py - y + (h / 2 + 4 - (py - y)) * m; dab(qx, qy, r + 1.7, r + 1.7, INKY); dab(qx, qy, r, r, CREAM); } paint(B, CREAM, { coat: .3 }); line(B, INKY, 2.4, { closed: 1, t0: .8, t1: .8 }); inside(); }); }
function tree(x, y, z) { at(x, y, z, 0, () => { paint('-5,30! -4,6 -12,-6! 12,-6! 4,6 6,30!', '#7a4a2c', { coat: 0 }); line([[-5, 30], [-4, 6], [-12, -6]], INKY, 1.8); line([[6, 30], [4, 6], [12, -6]], INKY, 1.8); const C = [[-34, -4], [-38, -20], [-22, -36], [0, -42], [24, -36], [38, -18], [32, -2], [10, 3], [-14, 2]]; paint(C, '#23523a', { coat: .6 }); line(C, INKY, 2.2, { closed: 1 }); for (const [a, b] of [[-24, -14], [-10, -28], [6, -14], [20, -26], [26, -10], [-8, -8], [8, -33]]) { line([[a, b - 8], [a, b - 4]], INKY, 1.2, { even: 1 }); dab(a, b, 4.6, 5.8, '#e08a24', 14); dab(a - 1, b - 1.6, 1.5, 1.8, '#f6cf7a'); } }); }
function draw() {
  const real = t; if (still && t > 0) t = STILLS.findLast((s) => s <= real);
  use(cv.getContext('2d')); g.setTransform(1, 0, 0, 1, 0, 0); reseed(31);
  const { W, H, cx, gap, foot, s } = L, near = e(T0.meet, T0.touch) * (1 - e(T0.more, T0.more + 1.3)), lean = .1 * e(T0.meet + .9, T0.touch), by = brow('touch', -.1), headY = foot + by[1], zoom = 1 + near * .62, top = foot - 700 * s;
  g.setTransform(SC * zoom, 0, 0, SC * zoom, SC * (cx - cx * zoom), SC * (H * .5 - zoom * (H * .5 + near * (headY - 30 - H * .5)) + near * 4)); g.drawImage(back, 0, 0, W, H);
  const go = e(T0.meet, T0.touch), hit = t >= T0.meet + .9, know = t >= T0.know, stepX = gap + (-by[0] - gap) * go, bob = go > 0 && go < 1 ? Math.abs(Math.sin(t * 9)) * 4 : 0;
  const blit = (who, key, x, dir, a = 0, up = 0) => { const p = figure(who, key, POSES[key]); g.save(); g.translate(x, foot - up); at(0, 0, 1, 0, () => { g.fillStyle = 'rgba(70,40,24,.35)'; g.beginPath(); g.ellipse(0, 2 + up, 78 * s, 10 * s, 0, 0, 7); g.fill(); }); g.scale(dir, 1); g.rotate(a); g.drawImage(p.c, -p.l, -p.t, p.w, p.h); g.restore(); }; // dir 1 looks left, -1 looks right
  // two more, coming in from the sides and leaning in behind the first two
  if (t > T0.more) { const c = e(T0.more, T0.all), far = -by[0] + 122 * s, x = W * .5 + 60 + (far - W * .5 - 60) * c, k = c > .9 ? 'behind' : 'walk', b2 = c < 1 ? Math.abs(Math.sin(t * 9)) * 4 : 0, a2 = -.09 * e(T0.all - .5, T0.all + .3); blit('ma', k, cx - x, -1, a2, b2); blit('pa', k, cx + x, 1, a2, b2); }
  const pointing = within(T0.want, T0.meet), shake = pointing ? Math.sin(t * 7) * .02 : 0;
  blit('her', know ? 'glad' : hit ? 'touch' : go > 0 ? 'walk' : pointing ? 'point' : 'rest', cx - stepX, -1, -lean + shake, bob); blit('him', know ? 'glad' : hit ? 'touch' : go > 0 ? 'walk' : within(T0.lost - .8, T0.meet) ? 'puzzled' : 'rest', cx + stepX, 1, -lean, bob);
  // what goes across when the heads meet
  const joined = e(T0.touch - .1, T0.touch + .3) * (1 - e(T0.know - .4, T0.know)); if (joined > .02) { const wave = 1 + Math.sin(t * 5) * .14; for (let i = 0; i < 11; i++) { const a = Math.PI * (1.04 + i / 10 * .92), r = (17 + (i % 2) * 5) * wave; line([[cx + Math.cos(a) * r, headY + 2 + Math.sin(a) * r], [cx + Math.cos(a) * (r + 15 * joined), headY + 2 + Math.sin(a) * (r + 15 * joined)]], i % 2 ? '#fff6dc' : '#c8502e', 3.6, { even: 1 }); } }
  const cy = Math.max(38, top - 34); if (within(T0.want, T0.meet + .7)) mind(cx - gap + (L.wide ? -30 : -16), cy, 92, 76, [[cx - gap, top + 4]], e(T0.want + .2, T0.want + .6) * (1 - e(T0.meet, T0.meet + .5)), () => tree(0, 4, .74));
  if (within(T0.lost - .8, T0.meet + .5)) mind(cx + gap + (L.wide ? 30 : 16), cy + 4, 64, 60, [[cx + gap, top + 4]], e(T0.lost - .7, T0.lost - .3) * (1 - e(T0.meet, T0.meet + .4)), () => handText('?', -8, 13, 2.2, '#a3281f', 2.4));
  if (know) { const u = e(T0.know, T0.know + .5), all = e(T0.all - .2, T0.all + .5), y = near > .5 ? headY - 62 : cy + 4; mind(cx, headY - 66 + (cy + 6 - headY + 66) * (1 - near), 96 + 50 * all, 72 + 8 * all, all > .3 ? [[cx - 34, headY - 12], [cx + 34, headY - 12]] : [[cx - 13, headY - 8], [cx + 13, headY - 8]], u, () => { tree(-26 * all, 3, .72); if (all > .4) { at(34, 18, .86 * all, 0, () => { for (const [a, b] of [[-14, -12], [0, -15], [13, -12], [-7, -20], [7, -21]]) { dab(a, b, 6.6, 7.4, INKY); dab(a, b, 5.4, 6.2, '#e08a24'); } const K = '-24,-9! -17,13 17,13 24,-9!'; paint(K, '#b98a55', { coat: .5 }); line(K, INKY, 2.2, { closed: 1 }); line([[-20, 0], [0, 3], [20, 0]], '#7a4a2c', 2.2); }); } }); }
  g.setTransform(SC, 0, 0, SC, 0, 0);
  t = real; if (!on && t === 0) { const x = W / 2, y = H * .42; paint(ring(x, y, 35), INKY, { coat: 0 }); paint(ring(x, y, 32), '#a3281f', { dir: 10 }); paint([[x - 10, y - 16, 1], [x + 18, y, 1], [x - 10, y + 16, 1]], CREAM, { coat: 0 }); }
}

// ---- playing it
function caption() { const c = t === 0 && !on ? 'Touch the picture to play. It has no sound.' : TOLD.findLast((x) => x[0] <= t)[1]; if (c !== told) said.textContent = told = c; }
const clock = () => performance.now() / 1000;
function tick() { raf = 0; if (on) { t = Math.min(T0.end, from + clock() - began); if (t >= T0.end) stop(); bar.value = t / T0.end * 1000; } draw(); caption(); if (on) raf = requestAnimationFrame(tick); }
function stop() { on = false; again.textContent = t >= T0.end ? 'Again' : 'Play'; if (!raf) raf = requestAnimationFrame(tick); }
function start() { quiet(); if (t >= T0.end) t = 0; from = t; began = clock(); on = true; again.textContent = 'Stop'; const r = cv.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight - 90) cv.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' }); if (!raf) raf = requestAnimationFrame(tick); }
const toggle = () => (on ? stop() : start()); cv.onclick = toggle; again.onclick = toggle; bar.oninput = () => { if (on) stop(); t = +bar.value / 1000 * T0.end; draw(); caption(); };
tell.push(() => { if (on) stop(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && on) stop(); });
new IntersectionObserver((l) => { if (!l.at(-1).isIntersecting && on) stop(); }).observe(cv);
size(); caption(); let iw = vw(); addEventListener('resize', () => { if (vw() !== iw) { iw = vw(); size(); } });
window.__film = { start() { t = 0; start(); }, stop, get duration() { return T0.end; }, get done() { return t >= T0.end && !on; }, get playing() { return on; }, get t() { return t; }, seek(x) { stop(); t = x; bar.value = t / T0.end * 1000; draw(); caption(); }, T: T0, TOLD };
