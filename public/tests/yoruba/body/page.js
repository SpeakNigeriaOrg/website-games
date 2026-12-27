// Body parts: touch a part of the boy, hear its name, and he moves it. Touching his head brings the face near; his shoulder takes you back.
'use strict';
(async () => {
const { media } = await import('../../engine/media.js');
const $ = s => document.querySelector(s), cv = $('#c'), calm = matchMedia('(prefers-reduced-motion: reduce)'), RED = '#a3281f';
const { words, chart } = await (await import('../looks/read.js')).read(); await document.fonts.load('20px Andika', Object.values(words).map(w => w.display).join('') + Object.values(chart).join(''));
const part = n => words[n] ?? { display: chart[n], en: n, silent: true }; // a part with no recording yet is written in black, as in the list below the wall
const PAGE = window.PAGE = { said: [], near: false, moving: false }; // near: false for the whole boy, or 'face', 'mouth', 'hand', 'behind'
// Where a hand may land: [left, top, right, bottom] from the neck joint, in body units when he is far, in head units when he is near.
const FAR = { head: [-50, -110, 50, -12], shoulder: [30, -12, 120, 34], shoulder2: [-120, -12, -30, 34], chest: [-30, -12, 30, 42], belly: [-42, 42, 42, 86], navel: [-26, 86, 26, 132], arm: [42, 34, 128, 82], arm2: [-128, 34, -42, 82], hand: [44, 82, 128, 170], hand2: [-128, 82, -44, 170], thigh: [-46, 132, 46, 200], knee: [-52, 200, 52, 262], foot: [-60, 262, 60, 318], toe: [-60, 318, 60, 368] };
const BOX = {
  face: { hair: [-45, -114, 56, -77], eyebrow: [-48, -77, 28, -60], eye: [-48, -60, 28, -42], ear: [28, -70, 60, -30], cheek: [12, -30, 44, -2], nose: [-34, -42, 8, -19], mouth: [-34, -19, 12, -1], chin: [-34, -1, 14, 13], neck: [-20, 13, 20, 34], shoulder: [20, 13, 58, 36], shoulder2: [-54, 13, -20, 36] },
  mouth: { nose: [-30, -42, 6, -22], lip: [-31, -20, 9, -14], tooth: [-28, -14, 5, -7.6], tongue: [-22, -7.6, 1, .6], lip2: [-26, .6, 4, 7] },
  hand: { nail: [60, -68, 108, -54], finger: [60, -54, 108, -43], palm: [62, -43, 108, -22], arm: [60, -22, 108, 8] },
  behind: { head: [-50, -110, 50, -18], neck: [-24, -18, 24, 16], shoulder: [30, -12, 120, 34], shoulder2: [-120, -12, -30, 34], back: [-42, 16, 42, 96], arm: [42, 34, 128, 82], arm2: [-128, 34, -42, 82], hand: [44, 82, 128, 170], hand2: [-128, 82, -44, 170], thigh: [-46, 132, 46, 200], heel: [-60, 296, 60, 368] }
};
const HOME = { mouth: { mouth: 'wide' }, hand: { nx: 84, ny: -28, hN: 'palm', bendN: 1 }, behind: { back: 1 } }; // how he stands in each view
const camera = v => (v === 'face' ? L.near : v === 'mouth' || v === 'hand' ? L[v] : L.far), HEADED = { face: 1, mouth: 1 }; let detail = {}, turn = null, was_ = false;
// the mouth and the hand are looked at through a frame, so that nothing runs under the words
const frame = v => (v !== 'mouth' && v !== 'hand' ? [-12, -12, L.W + 24, L.H + 24] : L.wide ? [L.far.x - 128, 16, 256, 352] : [16, L.word + 34, L.W - 32, L.floor - L.word - 62]);

let L, bg, room, small_, big, said = null, sayC, wordC, cam, from = null, act = null, blink = 0, raf = 0;
function plan() {
  const iw = cv.parentNode.clientWidth, ih = innerHeight, wide = iw > ih * 1.15;
  if (wide) { const H = 400, W = Math.max(700, iw / ih * H), x = W * .7; return { wide, W, H, k: iw / W, tx: W * .06, title: 50, say: 86, word: 194, z: 92, max: W * .42, floor: 384, far: { s: .8, x, y: 384 - SOLE * .8 }, near: { s: 2.72 / HEAD, x, y: 306 }, mouth: { s: 7.4 / HEAD, x: x + 86, y: 262 }, hand: { s: 5, x: x - 84 * 5, y: 236 + 40 * 5 } }; }
  let W = 360, H = Math.min(800, ih / iw * 360); if (H < 640) { H = 640; W = Math.max(360, H * iw / ih); }
  const e = H - 640, o = W / 2, s = .9 + e * .0012, f = H - 38; return { W, H, k: iw / W, tx: o - 164, title: 36, say: 66 + e * .05, word: 137 + e * .33, z: 60 + e * .2, max: 326, floor: f, far: { s, x: o, y: f - SOLE * s }, near: { s: 3.2 / HEAD, x: o - 8, y: 520 + e * .88 }, mouth: { s: 8 / HEAD, x: o + 100, y: 470 + e * .7 }, hand: { s: 6, x: o - 84 * 6, y: 420 + e * .6 + 40 * 6 } };
}
const first = firstWords($('.wall'), ['head', 'hand', 'foot', 'eye', 'ear', 'mouth'].map(n => ({ yo: words[n].display, en: words[n].en.split(', ')[0], play: () => say(n) })));
function build() {
  L = plan(); SC = L.k * Math.min(2, devicePixelRatio || 1); cv.width = Math.ceil(L.W * SC); cv.height = Math.ceil(L.H * SC); cv.style.aspectRatio = `${L.W}/${L.H}`;
  bg = cvs(L.W, L.H, SC); reseed(12); paint(rect(0, 0, L.W, L.H), WALL, { dir: 86, bw: 20, coat: 1.4 }); handText('Parts of the body in Yorùbá', L.tx, L.title, Math.min(1.7, 1.7 * L.max / handW('Parts of the body in Yorùbá', 1.75)), T.black, 2.4); rough(bg, SC, 1);
  // the lower wall, oil-painted to the height of a child's hands as at home, the red floor, and his shadow
  const d = L.far.s * 176, r = d + L.H - L.floor + 8; room = cvs(L.W, r, SC); reseed(8); const fl = mix(T.red, T.earth, .45), y = d - 12;
  paint(rect(-4, 4, L.W + 8, y), lt(T.green, .42), { dir: 3, bw: 14 }); line([[-4, 4], [L.W / 2, 5], [L.W + 4, 4]], T.black, 2.4, { even: 1 }); paint(rect(-4, y - 12, L.W + 8, 14), T.green, { dir: 1, coat: .5 }); line([[-4, y - 12], [L.W + 4, y - 12]], T.black, 1.8, { even: 1 });
  paint(rect(-4, y, L.W + 8, r), fl, { dir: 1, bw: 8, coat: 1.4 }); line([[-4, y], [L.W + 4, y]], T.black, 2, { even: 1 }); dab(L.far.x - 2, d + 1, 54 * L.far.s, 7 * L.far.s, dk(fl, .45)); rough(room, SC, 1);
  small_ = paintBoy(L.far.s * SC); big = null; cam = { ...camera(PAGE.near) }; from = null; detail = {}; near_(PAGE.near); write(); boxes(); draw(performance.now()); first(L.tx * L.k, (L.say + 16) * L.k, L.max * L.k); document.documentElement.classList.add('painted');
  if (!big) setTimeout(() => near_('face'), 400);
}
const near_ = v => { if (!v || v === 'behind') return; big ??= paintBoy(L.near.s * SC); if (v !== 'face') detail[v] ??= new Map([...big, ...paintPart(L[v].s * SC, v)]); };
const cels = v => (v === 'mouth' || v === 'hand' ? detail[v] : v === 'face' ? big : small_);
function boxes() {
  const q = BOX[PAGE.near] ?? FAR, c = camera(PAGE.near), s = c.s * (HEADED[PAGE.near] ? HEAD : 1); $('.wall .back').hidden = !PAGE.near; $('.wall .all').hidden = $('.wall .turn').hidden = !!PAGE.near;
  for (const b of document.querySelectorAll('.wall [data-n]')) { const r = q[b.dataset.n], had = document.activeElement === b; b.hidden = !r; if (!r) { if (had) $('.wall .back:not([hidden]), .wall .turn:not([hidden])').focus({ preventScroll: true }); continue; }
    const x0 = Math.max(0, c.x + r[0] * s), x1 = Math.min(L.W, c.x + r[2] * s), y0 = Math.max(0, c.y + r[1] * s), y1 = Math.min(L.H, c.y + r[3] * s); Object.assign(b.style, { left: x0 * L.k + 'px', top: y0 * L.k + 'px', width: (x1 - x0) * L.k + 'px', height: (y1 - y0) * L.k + 'px' }); }
}
function write() {
  const was = g, w = said && part(said), t = !w ? 'Touch any part of him.' : PAGE.near === 'face' && said === 'head' ? 'head. Now touch his face.' : PAGE.near === 'hand' && said === 'hand' ? 'hand. Now touch his fingers.' : PAGE.near === 'mouth' && said === 'mouth' ? 'mouth. Now touch inside it.' : w.silent ? w.en + '. Not recorded yet.' : w.en;
  sayC = cvs(L.max + 20, 40, SC); reseed(3); handText(t, 2, 24, Math.min(1.25, L.max / handW(t, 1.12)), T.black, 2);
  wordC = null; if (w) { g.font = YO(L.z); const z = Math.min(L.z, L.z * (L.max - 10) / g.measureText(w.display).width); wordC = setWord([w.display.normalize('NFC')], z, 0, w.silent ? T.black : RED); wordC.dy = 0; } use(was);
}

// ---- how each part moves. u: seconds since the touch; a pose with nothing in it is the boy at rest.
const wave = (u, n, len) => u > len ? 0 : Math.sin(u / len * Math.PI * 2 * n) * Math.min(1, (len - u) / len * 2), hold = (u, len, r = .18) => Math.max(0, Math.min(1, u / r, (len - u) / r)), ease = t => t * t * (3 - 2 * t), to = (a, b, t) => a + (b - a) * ease(t);
const MOVES = {
  head: u => ({ hy: 5 * Math.abs(wave(u, 1.5, 1.2)), hr: 5 * wave(u, 1.5, 1.2), eye: u < 1.1 ? 'happy' : 'open', mouth: 'smile' }),
  hand: (u, l) => { const h = hold(u, 1.9, .24), s = Math.sin(u * 13) * 11 * h, m = l ? -1 : 1, x = m * to(64, 84 + s, h), y = to(104, -34, h), q = h > .5 ? 'up' : 'flat'; return l ? { fx: x, fy: y, hF: q, bend: h > .2 ? -1 : 1, mouth: 'smile', gx: -1 } : { nx: x, ny: y, hN: q, bendN: h > .2 ? 1 : -1, mouth: 'smile', gx: .8 }; },
  shoulder: u => ({ shrug: 11 * Math.abs(wave(u, 1, 1.3)), brow: 3 * hold(u, 1.2), mouth: 'press' }),
  belly: u => { const h = hold(u, 1.9, .24); return { belly: .05 * Math.abs(wave(u, 1.5, 1.8)), nx: to(64, 6 + Math.cos(u * 8) * 9, h), ny: to(104, 78 + Math.sin(u * 8) * 7, h), gy: h, mouth: 'smile', eye: h > .5 ? 'happy' : 'open' }; },
  knee: u => { const h = hold(u, 2.05, .26), pat = h > .9 ? Math.abs(Math.sin((u - .3) * 7.5)) : 0; return { knee: h, nx: to(64, 38, h), ny: to(104, 118 - 24 * pat, h), hN: 'flat', bendN: h > .4 ? -1 : -1, fx: to(-64, -80, h), fy: to(104, 74, h), hr: 4 * h, gx: .5, gy: 1, mouth: 'smile' }; }, // he lifts it in front of him and pats it
  foot: u => ({ legN: 13 * hold(u, 1.7), footN: 17 * wave(u, 4, 1.7), gy: 1, mouth: 'smile' }),
  hair: u => { const h = hold(u, 2.05, .22), s = (1 - Math.cos(Math.max(0, u - .22) * 9.4)) / 2; return { comb: h > .3 ? 1 : 0, combR: 8 - 14 * s, nx: to(116, 40 + 24 * s, h), ny: to(-60, -84 - 12 * s, h), hN: 'fist', bendN: 1, shrug: 6 * h, mop: .16 * h * s, hr: -5 * h + 3 * s * h, gx: .7, gy: -1, brow: 3 * h, mouth: 'smile' }; }, // he pulls a comb through it, and it stands up
  eye: u => ({ eye: u < .16 ? 'wide' : u < .34 ? 'shut' : u < .6 ? 'wide' : u < .78 ? 'shut' : u < 1.3 ? 'wide' : 'open', brow: 3 * hold(u, 1.3), gx: u < .6 ? -1 : .9 }),
  ear: u => ({ ear: 20 * wave(u, 4, 1.5), gx: 1, mouth: 'smile', brow: 2 * hold(u, 1.4) }),
  nose: u => ({ nose: .2 * wave(u, 4, 1.4), eye: u < 1.2 ? 'squeeze' : 'open', mouth: 'press' }),
  mouth: u => ({ mouth: ['oh', 'smile', 'oh', 'beam'][Math.min(3, u / .32 | 0)] }),
  chest: u => { const h = hold(u, 2, .24), s = Math.abs(Math.sin(u * 7)) * h; return { nx: to(64, 6 + 8 * s, h), ny: to(104, 34 - 4 * s, h), hN: h > .4 ? 'fist' : 'flat', belly: .05 * s, hy: -3 * h, mouth: 'smile' }; }, // he taps it with his fist
  navel: u => { const h = hold(u, 2.05, .26); return { bare: ease(h), nx: to(64, 52, h), ny: to(104, 66, h), fx: to(-64, -52, h), fy: to(104, 66, h), hN: 'grip', hF: 'grip', hr: -4 * h, hy: 4 * h, gy: 1, mouth: 'smile' }; }, // he lifts his shirt
  arm: (u, l) => { const h = hold(u, 2, .24), s = Math.abs(wave(u, 1.5, 2)); return l ? { fx: to(-64, -66, h), fy: to(104, -16 - 12 * s, h), hF: 'fist', bend: h > .2 ? -1 : 1, gx: -1, mouth: 'beam', nx: to(64, 70, h) } : { nx: to(64, 66, h), ny: to(104, -16 - 12 * s, h), hN: 'fist', bendN: h > .2 ? 1 : -1, gx: .9, mouth: 'beam' }; },
  thigh: u => { const h = hold(u, 2.05, .26), pat = h > .9 ? Math.abs(Math.sin((u - .3) * 7.5)) : 0; return { knee: .62 * h, nx: to(64, 32, h), ny: to(104, 112 - 20 * pat, h), hN: 'flat', bendN: -1, hr: 4 * h, gx: .5, gy: 1, mouth: 'smile' }; }, // he slaps the top of it
  toe: u => ({ legN: 40 * hold(u, 2, .24), footN: 9 * wave(u, 7, 2), gx: .4, gy: 1, mouth: 'smile', fx: to(-64, -84, hold(u, 2, .24)), fy: to(104, 60, hold(u, 2, .24)) }),
  heel: u => ({ legN: 46 * hold(u, 2, .24), footN: 6 * wave(u, 4, 2) }),
  back: u => { const h = hold(u, 2.05, .24); return { over: 1, nx: to(64, 6 + Math.cos(u * 9) * 9, h), ny: to(104, 46 + Math.sin(u * 9) * 14, h), hN: 'open', bendN: -1, hr: 5 * h }; }, // he scratches it
  body: u => { const h = hold(u, 2.05, .2); return { sway: 7 * wave(u, 2, 2.05), nx: to(64, 74, h), ny: to(104, -20, h), fx: to(-64, -74, h), fy: to(104, -20, h), hN: h > .5 ? 'up' : 'flat', hF: h > .5 ? 'up' : 'flat', bendN: h > .2 ? 1 : -1, bend: h > .2 ? -1 : 1, mouth: 'beam', eye: 'happy' }; },
  eyebrow: u => ({ brow: 9 * Math.abs(wave(u, 1.5, 1.7)), eye: 'wide', mouth: 'smile' }),
  cheek: u => ({ mouth: u < 1.6 ? 'puff' : 'smile', gx: .8, hx: 1.6 * wave(u, 4, 1.6) }),
  chin: u => { const h = hold(u, 2, .22); return { over: h > .1 ? 1 : 0, nx: to(64, -2 + Math.cos(u * 8) * 6, h), ny: to(104, 12, h), hN: 'grip', bendN: -1, hr: 5 * h, gx: .6, gy: -1, brow: 3 * h }; }, // he holds it and thinks
  lip: u => ({ mouth: u > 1.9 ? 'wide' : ['lips', 'kiss', 'lips', 'kiss', 'lips'][Math.min(4, u / .36 | 0)] }),
  tooth: u => ({ mouth: u < 1.7 ? 'teeth' : 'wide', hx: 1.2 * wave(u, 6, 1.6) }),
  tongue: u => ({ mouth: u < 1.8 ? 'tongue' : 'wide', hr: 3 * wave(u, 2, 1.7) }),
  palm: u => { const h = hold(u, 2, .2); return { nx: 84 - 3 * h, ny: -28 + 5 * Math.sin(u * 9) * h, hN: 'palm', ring: [84, -36, h] }; },
  finger: u => ({ nx: 84, ny: -28, hN: u < 1.9 && (u * 5 | 0) % 2 ? 'curl' : 'palm' }),
  nail: u => ({ nx: 84 + 2 * wave(u, 5, 1.6), ny: -28, hN: u < 1.95 ? 'nails' : 'palm' }),
  neck: u => ({ hy: -7 * hold(u, 1.7), hr: 9 * wave(u, 1.5, 1.7), hx: 5 * wave(u, 1.5, 1.7), gx: wave(u, 1.5, 1.7) })
}, LONG = 2.1;

function draw(now) {
  raf = 0; use(cv.getContext('2d')); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0);
  if (from) { const t = Math.min(1, (now - from.t0) / 520), e = ease(t), b = camera(PAGE.near); cam = { s: from.s * (b.s / from.s) ** e, x: from.x + (b.x - from.x) * e, y: from.y + (b.y - from.y) * e }; if (t === 1) { cam = { ...b }; from = null; } }
  g.imageSmoothingQuality = 'high'; const floor = cam.y + SOLE * cam.s, top = floor - L.far.s * 176; if (top < L.H) g.drawImage(room, 0, Math.round(top * SC));
  let fr = frame(PAGE.near); if (from) { const a = frame(was_), e = ease(Math.min(1, (now - from.t0) / 520)); fr = fr.map((x, i) => a[i] + (x - a[i]) * e); } const framed = fr[0] > -11;
  g.setTransform(SC, 0, 0, SC, 0, 0); let p = { ...REST, ...HOME[PAGE.near] }, sx = 1; if (turn) { const t = (now - turn.t0) / 420; if (t >= 1) turn = null; else { sx = Math.max(.06, Math.abs(1 - 2 * t)); if (t < .5) p.back = PAGE.near === 'behind' ? 0 : 1; } } if (act) { const u = calm.matches ? .5 : (now - act.t0) / 1e3; if (now - act.t0 > LONG * 1e3) act = null; else Object.assign(p, MOVES[act.n](u, act.left)); } if (now < blink && p.eye === 'open') p.eye = 'shut';
  g.save(); g.beginPath(); g.rect(...fr); g.clip();
  if (p.sway) on(cam.x, floor, p.sway, 1, 1, () => on(0, cam.y - floor, 0, cam.s, cam.s, () => drawBoy(small_, p))); else on(cam.x, cam.y, 0, cam.s * sx, cam.s, () => drawBoy(cam.s > L.far.s * 1.5 && big ? cels(PAGE.near || 'face') ?? big : small_, p));
  if (p.ring?.[2]) { const [a, b, h] = p.ring, X = cam.x + a * cam.s, Y = cam.y + b * cam.s, R = 11 * cam.s, n = Math.max(2, Math.round(30 * h)), arc = Array.from({ length: n + 1 }, (_, i) => [X + Math.cos(i / 30 * 6.4 - 1.6) * R, Y + Math.sin(i / 30 * 6.4 - 1.6) * R]); line(arc, T.black, 9, { even: 1 }); line(arc, T.yellow, 5.5, { even: 1 }); } // a ring round the palm
  g.restore(); if (framed) { reseed(5); const [x, y, w, h] = fr; line([[x, y, 1], [x + w, y, 1], [x + w, y + h, 1], [x, y + h, 1]], T.black, 5, { closed: 1, even: 1 }); }
  g.drawImage(sayC, L.tx - 2, L.say - 24, sayC.width / SC, sayC.height / SC); if (wordC) g.drawImage(wordC.c, L.tx - wordC.ox, L.word - wordC.oy, wordC.c.width / SC, wordC.c.height / SC);
  PAGE.moving = !!(act || from || turn); if (PAGE.moving || now < blink) go();
}
// for checking: one pose, drawn at once and held. PAGE.still('hand', .5)
PAGE.still = (n, u, near = false, left = false) => { near = near === true ? 'face' : near; near_(near); PAGE.near = near; from = null; cam = { ...camera(near) }; said = n; write(); boxes(); act = { n, left, t0: performance.now() - u * 1e3 }; draw(performance.now()); act = null; return cv; };
const go = () => { raf ||= requestAnimationFrame(draw); };
function view(near) { if (PAGE.near === near) return; near_(near); if (!calm.matches && (near === 'behind' || PAGE.near === 'behind')) turn = { t0: performance.now() }; was_ = PAGE.near; PAGE.near = near; from = calm.matches ? null : { ...cam, t0: performance.now() }; if (!from) cam = { ...camera(near) }; boxes(); }

// ---- saying. One sound at a time; a new touch stops the last.
const sound = {}; for (const n in words) { const a = sound[n] = new Audio(media(words[n].audio)); a.preload = 'auto'; }
let later = 0; PAGE.say = n => say(n);
const quiet = PAGE.hush = () => { for (const a of Object.values(sound)) { a.pause(); a.currentTime = 0; } };
function say(n) { quiet(); PAGE.before?.(); PAGE.said.push(n); sound[n]?.play().catch(e => { if (e.name !== 'AbortError') console.warn(e.message); }); }
function touch(n, left) {
  clearTimeout(later); say(n); said = n; act = { n, left, t0: performance.now() }; const at = PAGE.near; if (at === 'face' && n === 'shoulder' || at === 'hand' && n === 'arm') view(false); if (at === 'mouth' && n === 'nose') view('face');
  const w = part(n), s = document.createElement('span'); s.lang = 'yo'; s.textContent = w.display; write(); $('.live').replaceChildren(w.en + ': ', s); go();
  const next = !at && { head: 'face', hand: 'hand' }[n] || at === 'face' && n === 'mouth' && 'mouth'; // these three bring you closer
  if (next) later = setTimeout(() => { act = null; view(next); write(); go(); }, 1300);
}
$('.wall .back').onclick = () => { clearTimeout(later); quiet(); act = null; said = null; view(PAGE.near === 'mouth' ? 'face' : false); write(); go(); };
$('.wall .turn').onclick = () => { clearTimeout(later); quiet(); act = null; said = null; view('behind'); write(); go(); };
$('.wall .all').onclick = () => touch('body');
for (const b of document.querySelectorAll('.wall [data-n]')) b.onclick = () => touch(b.dataset.w, b.dataset.n.endsWith('2'));
for (const a of document.querySelectorAll('.answer a[data-k]')) a.onclick = e => { e.preventDefault(); say(a.dataset.k); };
(function lids() { setTimeout(() => { if (!calm.matches && !document.hidden) { blink = performance.now() + 130; go(); } lids(); }, 3200 + Math.random() * 2600); })();
build(); let wait = 0, wasW = innerWidth, wasH = innerHeight;
addEventListener('resize', () => { if (innerWidth === wasW && Math.abs(innerHeight - wasH) < 120) return; wasW = innerWidth; wasH = innerHeight; clearTimeout(wait); wait = setTimeout(build, 150); }); // a phone's address bar sliding away is not a new size
})();
