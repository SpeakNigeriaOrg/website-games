// Body parts: touch a part of the boy, hear its name, and he moves it. Touching his head brings the face near; his shoulder takes you back.
'use strict';
(async () => {
const { media } = await import('../../engine/media.js');
const $ = s => document.querySelector(s), cv = $('#c'), calm = matchMedia('(prefers-reduced-motion: reduce)'), RED = '#a3281f';
const { words } = await (await fetch('words.json')).json(); await document.fonts.load('20px Andika', Object.values(words).map(w => w.display).join(''));
const PAGE = window.PAGE = { said: [], near: false, moving: false };
// Where a hand may land: [left, top, right, bottom] from the neck joint, in body units when he is far, in head units when he is near.
const FAR = { head: [-50, -110, 50, -12], belly: [-45, 40, 45, 130], knee: [-52, 190, 52, 280], foot: [-60, 280, 60, 370], hand: [38, 80, 128, 170], hand2: [-128, 80, -38, 170], shoulder: [30, -11, 120, 79], shoulder2: [-120, -11, -30, 79] };
const NEAR = { hair: [-45, -114, 56, -75], eye: [-48, -75, 28, -43], ear: [28, -70, 60, -28], nose: [-34, -43, 8, -18], mouth: [-34, -18, 12, 8], neck: [-20, 8, 20, 34], shoulder: [20, 10, 58, 36], shoulder2: [-54, 10, -20, 36] };

let L, bg, room, small_, big, said = null, sayC, wordC, cam, from = null, act = null, blink = 0, raf = 0;
function plan() {
  const iw = cv.parentNode.clientWidth, ih = innerHeight, wide = iw > ih * 1.15;
  if (wide) { const H = 400, W = Math.max(700, iw / ih * H), x = W * .7; return { wide, W, H, k: iw / W, tx: W * .06, title: 50, say: 86, word: 194, z: 92, max: W * .42, floor: 384, far: { s: .8, x, y: 384 - SOLE * .8 }, near: { s: 2.72 / HEAD, x, y: 306 } }; }
  let W = 360, H = Math.min(800, ih / iw * 360); if (H < 640) { H = 640; W = Math.max(360, H * iw / ih); }
  const e = H - 640, o = W / 2, s = .9 + e * .0012, f = H - 38; return { W, H, k: iw / W, tx: o - 164, title: 36, say: 66 + e * .05, word: 137 + e * .33, z: 60 + e * .2, max: 326, floor: f, far: { s, x: o, y: f - SOLE * s }, near: { s: 3.2 / HEAD, x: o - 8, y: 520 + e * .88 } };
}
const first = firstWords($('.wall'), ['head', 'hand', 'foot', 'eye', 'ear', 'mouth'].map(n => ({ yo: words[n].display, en: words[n].en.split(', ')[0], play: () => say(n) })));
function build() {
  L = plan(); SC = L.k * Math.min(2, devicePixelRatio || 1); cv.width = Math.ceil(L.W * SC); cv.height = Math.ceil(L.H * SC); cv.style.aspectRatio = `${L.W}/${L.H}`;
  bg = cvs(L.W, L.H, SC); reseed(12); paint(rect(0, 0, L.W, L.H), WALL, { dir: 86, bw: 20, coat: 1.4 }); handText('Parts of the body in Yorùbá', L.tx, L.title, Math.min(1.7, 1.7 * L.max / handW('Parts of the body in Yorùbá', 1.75)), T.black, 2.4); rough(bg, SC, 1);
  // the lower wall, oil-painted to the height of a child's hands as at home, the red floor, and his shadow
  const d = L.far.s * 176, r = d + L.H - L.floor + 8; room = cvs(L.W, r, SC); reseed(8); const fl = mix(T.red, T.earth, .45), y = d - 12;
  paint(rect(-4, 4, L.W + 8, y), lt(T.green, .42), { dir: 3, bw: 14 }); line([[-4, 4], [L.W / 2, 5], [L.W + 4, 4]], T.black, 2.4, { even: 1 }); paint(rect(-4, y - 12, L.W + 8, 14), T.green, { dir: 1, coat: .5 }); line([[-4, y - 12], [L.W + 4, y - 12]], T.black, 1.8, { even: 1 });
  paint(rect(-4, y, L.W + 8, r), fl, { dir: 1, bw: 8, coat: 1.4 }); line([[-4, y], [L.W + 4, y]], T.black, 2, { even: 1 }); dab(L.far.x - 2, d + 1, 54 * L.far.s, 7 * L.far.s, dk(fl, .45)); rough(room, SC, 1);
  small_ = paintBoy(L.far.s * SC); big = null; cam = { ...(PAGE.near ? L.near : L.far) }; from = null; if (PAGE.near) big = paintBoy(L.near.s * SC); write(); boxes(); draw(performance.now()); first(L.tx * L.k, (L.say + 16) * L.k, L.max * L.k); document.documentElement.classList.add('painted');
  if (!big) setTimeout(near_, 400);
}
const near_ = () => big ??= paintBoy(L.near.s * SC);
function boxes() {
  const q = PAGE.near ? NEAR : FAR, c = PAGE.near ? L.near : L.far, s = c.s * (PAGE.near ? HEAD : 1);
  for (const b of document.querySelectorAll('.wall [data-n]')) { const r = q[b.dataset.n], had = document.activeElement === b; b.hidden = !r; if (!r) { if (had) $(`.wall [data-n=${PAGE.near ? 'eye' : 'head'}]`).focus({ preventScroll: true }); continue; }
    const x0 = Math.max(0, c.x + r[0] * s), x1 = Math.min(L.W, c.x + r[2] * s), y0 = Math.max(0, c.y + r[1] * s), y1 = Math.min(L.H, c.y + r[3] * s); Object.assign(b.style, { left: x0 * L.k + 'px', top: y0 * L.k + 'px', width: (x1 - x0) * L.k + 'px', height: (y1 - y0) * L.k + 'px' }); }
}
function write() {
  const was = g, w = said && words[said], t = !w ? 'Touch any part of him.' : PAGE.near && said === 'head' ? 'head. Now touch his face.' : w.en, back = PAGE.near && w && said !== 'head' && 'his shoulder: go back';
  sayC = cvs(L.max + 20, 40, SC); reseed(3); handText(t, 2, 24, Math.min(1.25, L.max / handW(t, 1.12)), T.black, 2); if (back) handText(back, L.max - handW(back, .9) - 3 * 5, 24, .9, dk(T.earth, .6), 1.9);
  wordC = null; if (w) { g.font = YO(L.z); const z = Math.min(L.z, L.z * (L.max - 10) / g.measureText(w.display).width); wordC = setWord([w.display.normalize('NFC')], z, 0, RED); wordC.dy = 0; } use(was);
}

// ---- how each part moves. u: seconds since the touch; a pose with nothing in it is the boy at rest.
const wave = (u, n, len) => u > len ? 0 : Math.sin(u / len * Math.PI * 2 * n) * Math.min(1, (len - u) / len * 2), hold = (u, len, r = .18) => Math.max(0, Math.min(1, u / r, (len - u) / r)), ease = t => t * t * (3 - 2 * t), to = (a, b, t) => a + (b - a) * ease(t);
const MOVES = {
  head: u => ({ hy: 5 * Math.abs(wave(u, 1.5, 1.2)), hr: 5 * wave(u, 1.5, 1.2), eye: u < 1.1 ? 'happy' : 'open', mouth: 'smile' }),
  hand: (u, l) => { const h = hold(u, 1.9, .24), s = Math.sin(u * 13) * 11 * h, m = l ? -1 : 1, x = m * to(64, 84 + s, h), y = to(104, -34, h), q = h > .5 ? 'up' : 'flat'; return l ? { fx: x, fy: y, hF: q, bend: h > .2 ? -1 : 1, mouth: 'smile', gx: -1 } : { nx: x, ny: y, hN: q, bendN: h > .2 ? 1 : -1, mouth: 'smile', gx: .8 }; },
  shoulder: u => ({ shrug: 11 * Math.abs(wave(u, 1, 1.3)), brow: 3 * hold(u, 1.2), mouth: 'press' }),
  belly: u => { const h = hold(u, 1.9, .24); return { belly: .05 * Math.abs(wave(u, 1.5, 1.8)), nx: to(64, 6 + Math.cos(u * 8) * 9, h), ny: to(104, 78 + Math.sin(u * 8) * 7, h), gy: h, mouth: 'smile', eye: h > .5 ? 'happy' : 'open' }; },
  knee: u => ({ legN: 34 * Math.abs(wave(u, 1, 1.4)), gx: .3, gy: 1, mouth: 'smile' }),
  foot: u => ({ legN: 13 * hold(u, 1.7), footN: 17 * wave(u, 4, 1.7), gy: 1, mouth: 'smile' }),
  hair: u => { const h = hold(u, 1.9, .3); return { hr: -9 * h + 2 * wave(u, 3, 1.9), hy: 7 * h, hx: -3 * h, eye: h > .6 ? 'shut' : 'open', mouth: 'smile' }; },
  eye: u => ({ eye: u < .16 ? 'wide' : u < .34 ? 'shut' : u < .6 ? 'wide' : u < .78 ? 'shut' : u < 1.3 ? 'wide' : 'open', brow: 3 * hold(u, 1.3), gx: u < .6 ? -1 : .9 }),
  ear: u => ({ ear: 20 * wave(u, 4, 1.5), gx: 1, mouth: 'smile', brow: 2 * hold(u, 1.4) }),
  nose: u => ({ nose: .2 * wave(u, 4, 1.4), eye: u < 1.2 ? 'squeeze' : 'open', mouth: 'press' }),
  mouth: u => ({ mouth: ['oh', 'smile', 'oh', 'beam'][Math.min(3, u / .32 | 0)] }),
  neck: u => ({ hy: -7 * hold(u, 1.7), hr: 9 * wave(u, 1.5, 1.7), hx: 5 * wave(u, 1.5, 1.7), gx: wave(u, 1.5, 1.7) })
}, LONG = 2.1;

function draw(now) {
  raf = 0; use(cv.getContext('2d')); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0);
  if (from) { const t = Math.min(1, (now - from.t0) / 520), e = ease(t), b = PAGE.near ? L.near : L.far; cam = { s: from.s * (b.s / from.s) ** e, x: from.x + (b.x - from.x) * e, y: from.y + (b.y - from.y) * e }; if (t === 1) { cam = { ...b }; from = null; } }
  g.imageSmoothingQuality = 'high'; const floor = cam.y + SOLE * cam.s, top = floor - L.far.s * 176; if (top < L.H) g.drawImage(room, 0, Math.round(top * SC));
  g.setTransform(SC, 0, 0, SC, 0, 0); let p = { ...REST }; if (act) { const u = calm.matches ? .5 : (now - act.t0) / 1e3; if (now - act.t0 > LONG * 1e3) act = null; else Object.assign(p, MOVES[act.n](u, act.left)); } if (now < blink && p.eye === 'open') p.eye = 'shut';
  on(cam.x, cam.y, 0, cam.s, cam.s, () => drawBoy(cam.s > L.far.s * 1.5 && big ? big : small_, p));
  g.drawImage(sayC, L.tx - 2, L.say - 24, sayC.width / SC, sayC.height / SC); if (wordC) g.drawImage(wordC.c, L.tx - wordC.ox, L.word - wordC.oy, wordC.c.width / SC, wordC.c.height / SC);
  PAGE.moving = !!(act || from); if (PAGE.moving || now < blink) go();
}
// for checking: one pose, drawn at once and held. PAGE.still('hand', .5)
PAGE.still = (n, u, near = false, left = false) => { if (near) near_(); PAGE.near = near; from = null; cam = { ...(near ? L.near : L.far) }; said = n; write(); boxes(); act = { n, left, t0: performance.now() - u * 1e3 }; draw(performance.now()); act = null; return cv; };
const go = () => { raf ||= requestAnimationFrame(draw); };
function view(near) { if (PAGE.near === near) return; if (near) near_(); PAGE.near = near; from = calm.matches ? null : { ...cam, t0: performance.now() }; if (!from) cam = { ...(near ? L.near : L.far) }; boxes(); }

// ---- saying. One sound at a time; a new touch stops the last.
const sound = {}; for (const n in words) { const a = sound[n] = new Audio(media(words[n].audio)); a.preload = 'auto'; }
let later = 0; PAGE.say = n => say(n);
const quiet = PAGE.hush = () => { for (const a of Object.values(sound)) { a.pause(); a.currentTime = 0; } };
function say(n) { quiet(); PAGE.before?.(); PAGE.said.push(n); sound[n].play().catch(e => { if (e.name !== 'AbortError') console.warn(e.message); }); }
function touch(n, left) {
  clearTimeout(later); say(n); said = n; act = { n, left, t0: performance.now() }; if (PAGE.near && n === 'shoulder') view(false);
  const w = words[n], s = document.createElement('span'); s.lang = 'yo'; s.textContent = w.display; write(); $('.live').replaceChildren(w.en + ': ', s); go();
  if (n === 'head') later = setTimeout(() => { view(true); write(); go(); }, 1300);
}
for (const b of document.querySelectorAll('.wall [data-n]')) b.onclick = () => touch(b.dataset.w, b.dataset.n.endsWith('2'));
for (const a of document.querySelectorAll('.answer a[data-k]')) a.onclick = e => { e.preventDefault(); say(a.dataset.k); };
(function lids() { setTimeout(() => { if (!calm.matches && !document.hidden) { blink = performance.now() + 130; go(); } lids(); }, 3200 + Math.random() * 2600); })();
build(); let wait = 0, wasW = innerWidth, wasH = innerHeight;
addEventListener('resize', () => { if (innerWidth === wasW && Math.abs(innerHeight - wasH) < 120) return; wasW = innerWidth; wasH = innerHeight; clearTimeout(wait); wait = setTimeout(build, 150); }); // a phone's address bar sliding away is not a new size
})();
