// Copied from ../thank-you-2/film.js, which explains it. Only where it gets its helpers from is different.
// A short film, painted by the page itself: your uncle asks how you are, and "fine, thank you" goes wrong. Made the way ../../films/tones/ is (a timeline laid out from the
// lengths of the recordings, and a picture that can be drawn at any moment of it), with this page's own two people. The voices are the kit's: a whole sentence and two cuts.
//   window.__film = { start(), duration, done } is what tools/film/export.mjs asks for.
import { read, hush as hushPage, before, still } from '../looks/looks.js';
import { hush } from '../../engine/pieces/sound.js';
import { sound } from '../thank-you-2/sound.js';
const SAY = (await read()).say, vw = () => document.documentElement.clientWidth, cvs = (w, h, s) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); use(c.getContext('2d', { willReadFrequently: true })); g.setTransform(s, 0, 0, s, 0, 0); return c; };
const box = document.querySelector('#film .screen'), cv = document.createElement('canvas'), said = Object.assign(document.createElement('p'), { className: 'said' }), row = Object.assign(document.createElement('div'), { className: 'turn' }), bar = Object.assign(document.createElement('input'), { type: 'range', min: 0, max: 1000, value: 0 }), again = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Play' });
bar.setAttribute('aria-label', 'Move through the film'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Your uncle asks how you are. You thank him, and he looks to see what he gave you. Then you give thanks, and he laughs.'); row.append(again, bar); box.append(cv, said, row);
const Q = 'ex:5c310a40', ESE = 'cut:ab91a955:1-2', DUPE = 'cut:5acd6221:0-1', A = {}; for (const k of [Q, ESE, DUPE]) A[k] = await sound(k, SAY[k]);
const long = (a) => (a.readyState ? Promise.resolve(a.duration) : new Promise((r) => { a.addEventListener('loadedmetadata', () => r(a.duration), { once: true }); a.load(); })), D = Object.fromEntries(await Promise.all(Object.entries(A).map(async ([k, a]) => [k, await long(a)])));

// ---- the timeline, in seconds
const T = {}; T.q1 = 1.7; T.think = T.q1 + D[Q] + .2; T.ese = T.think + 1.9; T.look = T.ese + D[ESE] + .5; T.over = T.look + 4.2; T.q2 = T.over + 1.4; T.dupe = T.q2 + D[Q] + .5; T.glad = T.dupe + D[DUPE] + .25; T.end = T.glad + 3.2;
const CUES = [[T.q1, Q], [T.ese, ESE], [T.q2, Q], [T.dupe, DUPE]], YO = (k) => SAY[k].yo;
const TOLD = [[0, 'Your uncle has just arrived.'], [T.q1, 'Hello, is everything all right?', YO(Q)], [T.think, 'You want to say “fine, thank you”, so you say…'], [T.ese, 'Thank you.', YO(ESE)], [T.look, 'You have just thanked him for something, and he can’t think what. He didn’t give you anything. He only asked.'], [T.over, 'Try it again.'], [T.q2, 'Hello, is everything all right?', YO(Q)], [T.dupe, 'We give thanks.', YO(DUPE)], [T.glad, 'That is the answer he was waiting for.']];
const STILLS = [0, T.q1 + 1, T.think + .8, T.ese + .1, T.look + 1.5, T.over + .4, T.q2 + 1, T.dupe + .1, T.glad + .8]; // with reduced motion the picture steps from one of these to the next

// ---- the picture: 360 x 300 on an upright phone, 800 x 380 lying down
let L, SC, back, pose = new Map(), t = 0, on = false, began = 0, from = 0, raf = 0, told = '', live = null, opened = false;
function figure(who, key, o) { const id = who + key; if (pose.has(id)) return pose.get(id); const was = g, [l, r, up] = ROOM[who], z = L.s[who], c = cvs((r - l) * z, (up + 30) * z, SC), flip = who === 'uncle'; g.scale(z, z); if (flip) { g.translate(r, up); g.scale(-1, 1); } else g.translate(-l, up); reseed(who.length * 7 + 5); paint('-90,-6 -20,-12 70,-8 110,4 40,16 -70,12', dk(T0.earth, .45), { dir: 2 }); ALL[who](o); rough(c, SC, .8); use(was); const p = { c, l: (flip ? r : -l) * z, t: up * z }; pose.set(id, p); return p; }
const T0 = { earth: '#b1714c' };
const UNCLE = { hello: { arm: 'up' }, shut: { arm: 'down', face: { teeth: 0, smile: 4 } }, talk: { arm: 'down', face: { teeth: 1, smile: 2, mouthy: 2 } }, empty: { arm: 'open', face: { teeth: 0, smile: -5, browA: 8, down: 2, lid: 4 } }, glad: { arm: 'up', face: { teeth: 1, smile: 11, lid: 4.6 } } };
const BOY = { hello: { arm: 'up' }, shut: { arm: 'down', face: { smile: 4 } }, talk: { arm: 'down', face: { smile: 4, teeth: 1, mouthy: 2 } }, oops: { arm: 'down', face: { smile: -7, browA: 7 } }, glad: { arm: 'up', face: { smile: 11, teeth: 1 } } };
function size() {
  const iw = vw(), wide = iw > innerHeight * 1.15, W = wide ? 800 : 360, H = wide ? 372 : 356; L = { W, H, wide, k: iw / W, foot: H - 24, ux: wide ? 290 : 104, bx: wide ? 520 : 268, s: wide ? { uncle: .38, boy: .43 } : { uncle: .33, boy: .38 } }; SC = Math.min(2, devicePixelRatio || 1) * L.k; cv.width = Math.round(W * SC); cv.height = Math.round(H * SC); pose = new Map();
  back = cvs(W, H, SC); reseed(77); const w = '#e4bd6a', R = (a, b, c, d, col, o) => paint(rect(a, b, c, d, 0), col, o); R(0, 0, W, H, w, { dir: 86, bw: 20, coat: 1.5 }); const x = wide ? 90 : -34; // the door he came in by, and flags for the new year
  R(x, H - 24 - 210, 96, 214, '#1f4f86', { dir: 88 }); line(rect(x, H - 234, 96, 214, 1), '#211c1b', 3, { closed: 1, even: 1 }); dab(x + 82, H - 124, 4, 4, '#dba02c');
  R(-4, H - 84, W + 8, 64, '#23483a', { dir: 2, bw: 12, coat: 1.4 }); R(x, H - 84, 96, 64, '#1f4f86', { dir: 88 }); line([[x + 1, H - 84], [x + 1, H - 24]], '#211c1b', 3, { even: 1 }); line([[x + 95, H - 84], [x + 95, H - 24]], '#211c1b', 3, { even: 1 }); R(-4, H - 28, W + 8, 40, T0.earth, { dir: 1, bw: 8, coat: 1.5 }); line([[0, H - 28], [W / 2, H - 26], [W, H - 28]], '#211c1b', 1.8, { even: 1 });
  const dip = (u) => 4 + 12 * Math.sin(u % 1 * Math.PI), n = wide ? 4 : 2; line(Array.from({ length: n * 8 + 1 }, (_, i) => [i / (n * 8) * W, dip(i / 8)]), '#211c1b', 2, { even: 1 }); for (let i = 0; i < n * 7; i++) { const u = (i + .5) / 7, a = u / n * W; paint([[a - 8, dip(u), 1], [a + 8, dip(u), 1], [a, dip(u) + 17, 1]], ['#a3281f', '#ece4d0', '#1f4f86', '#1f5a3c'][i % 4], { coat: .4 }); }
  rough(back, SC, 1); draw();
}
const e = (a, b) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); }, within = (a, b) => t >= a && t < b, flap = () => Math.floor(t * 7.5) % 2;
/** What somebody says or thinks, in a cloud of its own. lines: hand lettering; thought: small rounds instead of a tail. */
function cloud(lines, x, y, tx, ty, u, thought, inside) { if (u < .05) return; const z = L.wide ? 1.25 : 1.06, w = Math.max(70, ...lines.map((l) => handW(l, z))) + 26, h = inside ? 62 : lines.length * 21 * z + 14, a = Math.max(6, Math.min(L.W - w - 6, x - w / 2)), k = Math.min(1, u * 1.1);
  at(a + w / 2, y + h / 2, k, 0, () => { const X = -w / 2, Y = -h / 2, B = [[X + 8, Y], [0, Y - 3], [-X - 8, Y], [-X, Y + 10], [-X + 1, 0], [-X, -Y - 10], [-X - 8, -Y], [0, -Y + 2], [X + 8, -Y], [X, -Y - 10], [X - 1, 0], [X, Y + 10]], dx = tx - a - w / 2, dy = ty - y - h / 2;
    if (thought) for (const [m, r] of [[.72, 4], [.5, 6]]) { const px = dx * m, py = -Y + (dy + Y) * m; dab(px, py, r + 1.6, r + 1.6, '#211c1b'); dab(px, py, r, r, '#f3ead2'); } else { const t3 = [[Math.max(X + 14, Math.min(-X - 30, dx - 8)), -Y - 3, 1], [dx, dy, 1], [Math.max(X + 30, Math.min(-X - 14, dx + 10)), -Y - 3, 1]]; paint(t3, '#f3ead2', { coat: 0 }); line(t3, '#211c1b', 2.4); }
    paint(B, '#f3ead2', { coat: .3 }); line(B, '#211c1b', 2.4, { closed: 1, t0: .8, t1: .8 }); if (!thought) paint([[Math.max(X + 14, Math.min(-X - 30, dx - 8)) + 2, -Y - 4, 1], [Math.max(X + 30, Math.min(-X - 14, dx + 10)) - 2, -Y - 4, 1], [dx * .9, -Y + 1, 1]], '#f3ead2', { coat: 0 });
    lines.forEach((l, i) => handText(l, -handW(l, z) / 2, Y + 7 + (i + .75) * 21 * z, z, '#211c1b', 2)); inside?.(); }); }
function draw() {
  use(cv.getContext('2d')); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(back, 0, 0); g.setTransform(SC, 0, 0, SC, 0, 0); reseed(31);
  const real = t; if (still && t > 0) t = STILLS.findLast((s) => s <= real); const q = within(T.q1, T.q1 + D[Q]) || within(T.q2, T.q2 + D[Q]), sayE = within(T.ese, T.ese + D[ESE]), sayD = within(T.dupe, T.dupe + D[DUPE]), look = within(T.look, T.over), glad = t >= T.glad;
  const u = q ? (flap() ? 'talk' : 'shut') : look ? 'empty' : glad ? 'glad' : t < T.q1 - .2 ? 'hello' : 'shut', b = sayE || sayD ? (flap() ? 'talk' : 'shut') : look && t > T.look + 1.2 ? 'oops' : glad ? 'glad' : t < T.q1 - .2 ? 'hello' : 'shut';
  const walk = e(0, 1.2), ux = L.ux - (1 - walk) * (L.wide ? 170 : 150), hop = (on2, f) => (on2 ? Math.abs(Math.sin(t * f)) : 0), put = (who, p, x, up, tilt) => { g.save(); g.translate(x, L.foot - up); g.rotate(tilt); g.drawImage(p.c, -p.l, -p.t, p.c.width / SC, p.c.height / SC); g.restore(); };
  put('uncle', figure('uncle', u, UNCLE[u]), t === 0 ? L.ux : ux, walk < 1 ? hop(1, 11) * 5 : hop(glad, 9) * 6 + hop(q, 7) * 1.5, look ? Math.sin((t - T.look) * 2.6) * .035 : walk < 1 ? Math.sin(t * 11) * .025 : 0); put('boy', figure('boy', b, BOY[b]), L.bx, hop(glad, 9.5) * 7 + hop(sayE || sayD, 7) * 1.5, look ? .03 : 0);
  const uh = L.foot - 700 * L.s.uncle, bh = L.foot - 500 * L.s.boy, top = 27;
  if (within(T.q1, T.think)) cloud(split(YO(Q)), L.ux + 40, top, L.ux + 26, uh - 2, e(T.q1, T.q1 + .2)); if (within(T.q2, T.dupe - .1)) cloud(split(YO(Q)), L.ux + 40, top, L.ux + 26, uh - 2, e(T.q2, T.q2 + .2));
  if (within(T.think, T.ese)) cloud(['Fine, thank you.'], L.bx - 6, bh - 62, L.bx - 4, bh - 4, e(T.think, T.think + .25), 1); if (within(T.ese, T.look + .5)) cloud([YO(ESE)], L.bx - 10, bh - 58, L.bx - 6, bh - 4, e(T.ese, T.ese + .15));
  if (within(T.look + .4, T.over)) cloud([], L.ux + 24, top - 7, L.ux + 16, uh - 6, e(T.look + .4, T.look + .7), 1, () => { orange(-14, 0, 17, 10); handText('?', 14, 11, 1.7, '#a3281f', 2.4); });
  if (within(T.dupe, T.end + 1)) cloud([YO(DUPE)], L.bx - 14, bh - 58, L.bx - 6, bh - 4, e(T.dupe, T.dupe + .15));
  if (within(T.over, T.over + .9)) { const p = e(T.over, T.over + .45) - e(T.over + .45, T.over + .9); stroke([[-20, L.H * .3], [L.W * .5 * p * 2, L.H * .34], [-20 + (L.W + 60) * p, L.H * .3]], '#dba02c', L.H * 1.3 * Math.min(1, p * 3), { dry: .2, hair: 9 }); }
  t = real; if (!on && t === 0) { const x = L.W / 2, y = L.H / 2 + 10; const ring = (r) => Array.from({ length: 24 }, (_, i) => [x + Math.cos(i * .2618) * r, y + Math.sin(i * .2618) * r]); paint(ring(35), '#211c1b', { coat: 0 }); paint(ring(32), '#a3281f', { dir: 10 }); paint([[x - 10, y - 16, 1], [x + 18, y, 1], [x - 10, y + 16, 1]], '#f3ead2', { coat: 0 }); }
}
const split = (s) => { const w = s.split(' '); return L.wide ? [s] : [w.slice(0, 2).join(' '), w.slice(2).join(' ')]; };

// ---- playing it
function caption() { const c = t === 0 && !on ? [0, 'Touch the picture to play.'] : TOLD.findLast((x) => x[0] <= t), key = c.join(); if (key === told) return; told = key; said.replaceChildren(...(c[2] ? [Object.assign(document.createElement('span'), { lang: 'yo', textContent: c[2] })] : []), c[1]); }
const clock = () => performance.now() / 1000;
function tick() { raf = 0; if (on) { const was = t; t = Math.min(T.end, from + clock() - began); for (const [a, k] of CUES) if (a > was - 1e-6 && a <= t) { live?.pause(); live = A[k]; live.currentTime = 0; live.play().catch(() => { }); } if (t >= T.end) stop(); bar.value = t / T.end * 1000; } draw(); caption(); if (on) raf = requestAnimationFrame(tick); }
function stop() { on = false; live?.pause(); live = null; again.textContent = t >= T.end ? 'Again' : 'Play'; if (!raf) raf = requestAnimationFrame(tick); }
function start() { hushPage(); hush(); for (const a of Object.values(PAGE.el)) a.pause?.(); if (t >= T.end) t = 0; from = t; began = clock(); on = true; again.textContent = 'Stop'; const r = cv.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight - 50) cv.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' }); if (!raf) raf = requestAnimationFrame(tick); }
const toggle = () => (on ? stop() : start()); cv.onclick = toggle; again.onclick = toggle; bar.oninput = () => { if (on) stop(); t = +bar.value / 1000 * T.end; draw(); caption(); };
before.push(() => { if (on) stop(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && on) stop(); }); document.querySelector('.wall').addEventListener('pointerdown', () => { if (on) stop(); });
new IntersectionObserver((l) => { if (!l.at(-1).isIntersecting && on) stop(); }).observe(cv);
size(); caption(); let iw = vw(); addEventListener('resize', () => { if (vw() !== iw) { iw = vw(); size(); } });
window.__film = { start() { t = 0; start(); }, stop, get duration() { return T.end; }, get done() { return t >= T.end && !on; }, get playing() { return on; }, get t() { return t; }, seek(x) { stop(); t = x; bar.value = t / T.end * 1000; draw(); caption(); }, T };
