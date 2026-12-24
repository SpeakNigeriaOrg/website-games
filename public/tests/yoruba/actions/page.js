// Eight action words on a sitting-room wall. Touch one: it is heard and the boy does it. Touch it again: a whole sentence with that word.
'use strict';
(async () => {
const { media } = await import('../../engine/media.js');
const $ = s => document.querySelector(s), cv = $('#c'), calm = matchMedia('(prefers-reduced-motion: reduce)'), RED = '#a3281f', INKY = mix(T.blue, T.black, .35);
const { words, extra } = await (await fetch('actions.json')).json(), N = Object.keys(words); await document.fonts.load('20px Andika', N.map(n => words[n].display + (words[n].sentence?.display ?? '')).join(''));
const PAGE = window.PAGE = { said: [], moving: false };
let L, bg, chair, boy, tags, sayC, said = null, full = false, act = null, from = null, cur = null, state = 'up', blink = 0, raf = 0;

function plan() { // rx: where the room's 0 stands on the picture
  const iw = cv.parentNode.clientWidth, ih = innerHeight, H1 = 'Come, go, sit and eat in Yorùbá';
  if (iw > ih * 1.15) { const H = 440, W = Math.max(760, iw / ih * H), x = W * .04, w = Math.min(400, W - 416), q = w / 400; return { W, H, k: iw / W, rx: W - 372 - (W - 372 - x - w) * .4, tx: x, ty: 60, tz: Math.min(1.5, .93 * w / handW(H1, 1)), H1, gx: x - 10, gy: 104, cw: w / 4, ch: 92, z: 34 * q, sy: 332, sw: w }; }
  let W = 360, H = Math.min(800, ih / iw * 360); if (H < 640) { H = 640; W = Math.max(360, H * iw / ih); } const e = H - 640, o = W / 2 - 180;
  return { W, H, k: iw / W, rx: o, tx: o + 14, ty: 34 + e * .06, tz: Math.min(1.5, 332 / handW(H1, 1)), H1, gx: o + 8, gy: 48 + e * .12, cw: 86, ch: 60 + e * .1, z: 27, sy: 198 + e * .42, sw: 332 };
}
function build() {
  L = plan(); SC = L.k * Math.min(2, devicePixelRatio || 1); cv.width = Math.ceil(L.W * SC); cv.height = Math.ceil(L.H * SC); cv.style.aspectRatio = `${L.W}/${L.H}`;
  bg = paintRoom(-L.rx, L.W - L.rx, L.H, SC); reseed(5); if (L.rx > 300) { use(bg.getContext('2d')); g.setTransform(SC, 0, 0, SC, 0, 0); paint(rect(-4, -4, L.rx, L.H + 8), lt(WALL, .3), { dir: 86, bw: 14, coat: .6 }); line([[L.rx - 4, -4], [L.rx - 4, L.H + 4]], T.black, 2.4, { even: 1 }); } // held sideways, the words stand on a nearer wall
  g.setTransform(SC, 0, 0, SC, 0, 0); handText(L.H1, L.tx, L.ty, L.tz, T.black, 2.3);
  N.forEach((n, i) => { const [x, y] = cell(i), en = words[n].en; handText(en, x + 6, y + L.ch - 6, L.z * .033, T.black, 2); });
  chair = paintChair(SC * .8); boy = paintBoy(SC * .74); tags = {}; for (const n of N) tags[n] = [INKY, RED].map(c => setWord([words[n].display.normalize('NFC')], L.z, 0, c));
  for (const [i, n] of N.entries()) { const [x, y] = cell(i); Object.assign($(`.wall [data-n=${n}]`).style, { left: x * L.k + 'px', top: y * L.k + 'px', width: L.cw * L.k + 'px', height: L.ch * L.k + 'px' }); }
  write(); draw(performance.now()); document.documentElement.classList.add('painted');
}
const cell = i => [L.gx + (i % 4) * L.cw, L.gy + (i / 4 | 0) * L.ch];
const HINT = { go: 'He has gone. Call him back.', run: 'Round the room he goes.' };
function write() {
  const was = g, w = said && words[said]; sayC = cvs(L.sw + 24, 64, SC); reseed(3); const put1 = (t, y, z) => handText(t, 2, y, Math.min(z, L.sw / handW(t, 1)), T.black, 2);
  if (full) { const s = w.sentence.display; g.font = YO(20); const z = Math.min(21, 20 * (L.sw - 4) / g.measureText(s).width); small(s, 2, 24, z, RED); put1(w.sentence.en, 50, 1); }
  else put1(!w ? 'Touch a word and he does it.' : HINT[said] ?? 'Touch it again for a sentence.', 24, 1.08);
  use(was);
}

// ---- what he does. u: seconds since the touch. X, Y: his neck in the room; S: his size.
const cl = t => Math.max(0, Math.min(1, t)), ease = t => t * t * (3 - 2 * t), to = (a, b, t) => a + (b - a) * ease(cl(t)), hold = (u, a, b, r = .22) => cl(Math.min((u - a) / r, (b - u) / r));
const stand = (X, d) => { const S = .46 + .28 * d; return { X, S, Y: L.H - 140 + 96 * d - SOLE * S, d }; };
const step = (ph, q = 1) => { const s = Math.sin(ph), up = Math.max(0, s), dn = Math.max(0, -s); return { fN: 1 - .5 * up * q, sN: 1 - .42 * up * q, fF: 1 - .5 * dn * q, sF: 1 - .42 * dn * q, dy: -8 * q * Math.abs(s) }; };
const pump = s => ({ nx: 46, ny: 60 - 26 * s, fx: -46, fy: 60 + 26 * s, bend: 1, bendN: -1, hN: 'fist', hF: 'fist' });
const HOME = 172, seat = () => ({ ...stand(118, .66), dy: 73, fN: .3, fF: .3, aN: 16, aF: 16, bN: 2, bF: 2, nx: 34, ny: 128, fx: -34, fy: 128 });
const ACTS = {
  come: [2.3, u => { const t = u / 1.8, w = u < 1.8; return { ...stand(to(300, HOME, t * 1.1), to(-.05, 1, t)), ...(w ? step(u * 9.5, .75) : {}), ...(w ? { nx: 60, ny: 96 - 14 * Math.sin(u * 9.5), fx: -60, fy: 96 + 14 * Math.sin(u * 9.5) } : {}), hr: 2 * Math.sin(u * 9.5) * +w, mouth: u > 1.5 ? 'beam' : 'smile', eye: u > 1.8 ? 'happy' : 'open', gx: 0 }; }],
  go: [2.5, u => { const t = (u - .25) / 1.7, w = u > .25; return { ...stand(to(HOME, 294, t * 1.15) + to(0, 95, (u - 1.75) / .7), to(1, -.05, t)), back: u > .2, ...(w ? step(u * 9.5, .75) : {}), hr: 2 * Math.sin(u * 9.5), nx: 74 + 12 * Math.sin(u * 12), ny: -30, bendN: 1, hN: 'open', fy: 98 + 8 * Math.sin(u * 9.5), mouth: 'smile' }; }],
  sit: [3.4, u => ({ ...seat(), bN: 2 + 16 * Math.sin(u * 5) * hold(u, .6, 3.2), bF: 2 - 16 * Math.sin(u * 5) * hold(u, .6, 3.2), hr: 3 * hold(u, .6, 3), mouth: 'smile', eye: hold(u, 1.4, 3) > .5 ? 'happy' : 'open', gx: 0 })],
  stand: [2.2, u => { const h = hold(u, .55, 1.7, .25); return { ...stand(HOME, 1), dy: -7 * h, nx: to(64, 66, h), ny: to(104, -62, h), fx: to(-64, -66, h), fy: to(104, -62, h), bendN: -1, hN: h > .5 ? 'fist' : 'flat', hF: h > .5 ? 'fist' : 'flat', hy: -3 * h, mouth: h > .3 ? 'beam' : 'smile', eye: h > .5 ? 'happy' : 'open' }; }],
  eat: [5, u => { const v = cl((u - .4) / 4.2) * 3, i = v % 1, b = hold(i, .22, .72, .2) * (v < 3), at = i > .4 && i < .56 && v < 3, chew = (i >= .56 || i < .2) && u > 1 && v < 3; return { ...seat(), bowl: 1, fx: -28, fy: 98, hF: 'grip', nx: to(26, 18, b), ny: to(82, -4, b), hN: 'grip', hr: 3 * b, hy: 3 * b, mouth: at ? 'oh' : chew ? (Math.sin(u * 16) > 0 ? 'press' : 'smile') : v >= 3 ? 'beam' : 'smile', eye: chew || v >= 3 ? 'happy' : 'open', gy: 1 - b, gx: 0 }; }],
  full: [2.6, u => { const h = hold(u, .2, 2.3); return { ...seat(), belly: .05 * h * Math.abs(Math.sin(u * 5)), nx: to(34, 8 + 9 * Math.cos(u * 8), h), ny: to(128, 80 + 7 * Math.sin(u * 8), h), mouth: 'beam', eye: 'happy', hr: -4 * h }; }],
  sleep: [6.5, u => ({ X: 96, Y: L.H - 56, S: .7, d: 1, rot: -90, dy: 0, cover: ease(cl((u - .5) / .6)), nx: 30, ny: 112, fx: -30, fy: 112, hr: to(0, 5, u / .8), hy: 1.6 * Math.sin(u * 2), belly: .02 * Math.sin(u * 2), eye: u < .5 ? 'half' : 'shut', mouth: u > .7 ? 'calm' : 'oh' })],
  run: [3.5, u => { const t = cl(u / 3) * 2, f = t * 6.2832, w = u < 3; return { ...stand(HOME + 18 * hold(u, 0, 3) + 72 * Math.sin(f), .65 + .35 * Math.cos(f)), back: w && Math.sin(f) > 0, ...(w ? { ...step(u * 19, 1), ...pump(Math.sin(u * 19)), rot: 5 * Math.cos(f) } : {}), mouth: 'beam', eye: w ? 'open' : 'happy', gx: 0 }; }],
  dance: [4, u => { const w = u < 3.6, h = hold(u, 0, 3.7), s = Math.sin(u * 7) * h, c = Math.cos(u * 7) * h; return { ...stand(HOME + 16 * s, 1), rot: 6 * s, dy: 9 * Math.abs(c), fN: 1 - .28 * Math.max(0, s) - .05 * h, fF: 1 - .28 * Math.max(0, -s) - .05 * h, aN: 7 * h, aF: 7 * h, nx: to(64, 62, h), ny: 104 - h * (74 + 46 * s), fx: to(-64, -62, h), fy: 104 - h * (74 - 46 * s), bendN: h > .4 ? -1 : -1, hN: w ? 'open' : 'flat', hF: w ? 'open' : 'flat', hr: -9 * s, mouth: 'beam', eye: s > 0 ? 'happy' : 'open' }; }]
};
const LAST = { come: 'up', go: 'out', sit: 'down', stand: 'up', eat: 'down', full: 'down', sleep: 'down', run: 'up', dance: 'up' };
const pose = (n, u) => ({ ...REST, ...(n ? ACTS[n][1](Math.min(u, ACTS[n][0])) : stand(HOME, 1)) });
const between = (a, b, t) => { const o = { ...b }; for (const k in b) if (typeof b[k] === 'number' && typeof a[k] === 'number' && !/^(bowl|back)$/.test(k)) o[k] = a[k] + (b[k] - a[k]) * t; return o; };

function draw(now) {
  raf = 0; let p = pose(null, 0);
  if (act) { const u = act.held ?? (calm.matches ? CALM[act.n] ?? ACTS[act.n][0] : (now - act.t0) / 1e3), run = act.held === undefined && !calm.matches && u < ACTS[act.n][0]; p = pose(act.n, u); if (from && u < .5 && !calm.matches && act.held === undefined) p = between(from, p, ease(u / .5)); PAGE.moving = run; }
  cur = p; if (now < blink && p.eye === 'open') p = { ...p, eye: 'shut' };
  use(cv.getContext('2d')); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(bg, 0, 0);
  g.setTransform(SC, 0, 0, SC, 0, 0); N.forEach((n, i) => { const [x, y] = cell(i), t = tags[n][said === n ? 1 : 0]; g.drawImage(t.c, x + 6 - t.ox, y + L.ch * .5 - t.oy, t.c.width / SC, t.c.height / SC); if (said === n) line([[x + 6, y + L.ch * .5 + 9.5], [x + 8 + t.w, y + L.ch * .5 + 8.5]], RED, 1.6, { even: 1 }); });
  g.drawImage(sayC, L.tx - 2, L.sy - 24, sayC.width / SC, sayC.height / SC);
  g.translate(L.rx, 0); const sofa = () => g.drawImage(chair, 118 - 60, L.H - 86 - 132, 120, 140), far = p.d < .52, one = () => {
    if (p.X > 372 || (p.d < .03 && p.X > 352)) return; g.save(); if (p.d < .2) { const [l, r, h] = DOOR, fl = L.H - FLOOR; g.beginPath(); g.rect(l, fl - h, r - l, h); g.rect(-900, fl, 900 + r + (p.d < .08 ? 0 : 900), 200); g.clip(); }
    if (!p.rot || Math.abs(p.rot) < 30) { g.globalAlpha = .28; dab(p.X - 2 * p.S, p.Y + (SOLE + 1) * p.S, 52 * p.S, 7 * p.S, T.black); g.globalAlpha = 1; }
    on(p.X, p.Y + p.dy * p.S, p.rot, p.S, p.S, () => drawBoy(boy, p)); g.restore(); };
  reseed(9); if (far) { one(); sofa(); } else { sofa(); one(); }
  if (PAGE.moving || now < blink) go();
}
const CALM = { come: 2.3, go: .9, sit: 1.8, stand: 1.1, eat: 2.4, full: 1.2, sleep: 3, run: .24, dance: .2 }; // with reduced motion, one drawing that shows the act
const go = () => { raf ||= requestAnimationFrame(draw); };
PAGE.still = (n, u, sentence = false) => { said = n === 'full' ? 'eat' : n; full = sentence && !!words[said].sentence; write(); from = null; act = { n, held: u, t0: 0 }; PAGE.moving = false; draw(performance.now()); };

// ---- saying. One sound at a time; a new touch stops the last.
const sound = {}; const load = (k, a) => { sound[k] = new Audio(media(a)); sound[k].preload = 'auto'; }; for (const n of N) { load(n, words[n].audio); if (words[n].sentence) load(n + '+', words[n].sentence.audio); } for (const k in extra) load(k + '+', extra[k].audio);
function say(k) { for (const a of Object.values(sound)) { a.pause(); a.currentTime = 0; } PAGE.said.push(k); sound[k].play().catch(e => { if (e.name !== 'AbortError') console.warn(e.message); }); }
function touch(n) {
  const w = words[n]; full = said === n && !full && !!w.sentence; said = n; say(n + (full ? '+' : ''));
  const a = n === 'eat' && full ? 'full' : n; from = n === 'come' || state === 'out' ? null : cur; if (n === 'stand' && state !== 'down') from = { ...REST, ...seat() }; // getting up starts from the chair
  act = { n: a, t0: performance.now() }; state = LAST[a]; PAGE.moving = !calm.matches; write();
  const s = document.createElement('span'); s.lang = 'yo'; s.textContent = full ? w.sentence.display : w.display; $('.live').replaceChildren(s, ' ' + (full ? w.sentence.en : w.en)); go();
}
for (const b of document.querySelectorAll('.wall [data-n]')) b.onclick = () => touch(b.dataset.n);
for (const a of document.querySelectorAll('.answer a[data-k]')) a.onclick = e => { e.preventDefault(); say(a.dataset.k); };
(function lids() { setTimeout(() => { if (!calm.matches && !document.hidden) { blink = performance.now() + 130; go(); } lids(); }, 3200 + Math.random() * 2600); })();
build(); let wait = 0, wasW = innerWidth, wasH = innerHeight;
addEventListener('resize', () => { if (innerWidth === wasW && Math.abs(innerHeight - wasH) < 120) return; wasW = innerWidth; wasH = innerHeight; clearTimeout(wait); wait = setTimeout(build, 150); }); // a phone's address bar sliding away is not a new size
})();
