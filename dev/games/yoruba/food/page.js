// Food is a thing, eating is something you do. Red sign: every dish is ringed. Blue sign: the boy eats one.
'use strict';
(() => {
const $ = s => document.querySelector(s), cv = $('#c'), calm = matchMedia('(prefers-reduced-motion: reduce)'), COL = { ounje: '#a3281f', jeun: '#1f4f86' };
// Every line of English on the wall. {name} is a form from food.json: no Yorùbá is typed here.
const LINES = {
  start: ['{ounje}: food.', 'Touch some of it.'],
  rice: ['{rice}: rice.', 'Tomatoes made it red.'], iyan: ['{iyan}: pounded yam.', 'It comes with soup.'], amala: ['{amala}: made from yam flour.', 'It is meant to be brown.'],
  beans: ['{beans}: beans.', 'Get a spoon.'], yam: ['{yam}: yam.', 'Boiled, in thick slices.'], plantain: ['{plantain}: plantain.', 'Sliced and fried.'],
  ounje: ['{ounje}: food.', 'The red rings show all of it.'], jeun: ['{jeun}: eat.', 'He is doing it now.'], more: ['{jeun}: eat.', 'He finished it all. More came.'],
  hungry: ['I am hungry.', 'Touch the blue sign for him.'], again: ['I am hungry.', 'Yes, again.'], wantEat: ['I want to eat.', 'No food named, so {jeun}.'], wantFood: ['I want to eat food.', 'Blue is eat. Red is food.'],
  wantYam: ['I want to eat yam.', 'Blue is eat, then which food.'], wantIyan: ['I want to eat pounded yam', 'and egusi soup.'], eaten: ['I have eaten.', 'The plate says so too.']
};
let L, bg, tbl, SIGN, F, raf = 0, sayC = null, spr = {}, clock = [], turn = 0;
const st = { word: 'ounje', lines: LINES.start, dish: null, left: Object.fromEntries(DISHES.map(d => [d, 3])), met: new Set(), rings: null, bite: null, full: 0, asks: 0, fed: 0, mouth: 'glum', gx: -.3, blink: 0, nod: -9e3 };
const PAGE = window.PAGE = { st, LINES, said: [] };
const later = (ms, f) => clock.push(setTimeout(f, ms)), quiet = () => { clock.forEach(clearTimeout); clock = []; };

const KIT_ID = { ounje: 'ounje_food', jeun: 'jeun_eat', rice: 'iresi_rice', iyan: 'iyan_pounded_yam', yam: 'isu_yam', beans: 'ewa_beans', hungry: 'ebi_hunger' }; // for engine/trail.js, when a word trail opened this page
// ---- sound: one player, so a touch unlocks it for everything after; whole recordings only
const player = new Audio(); player.preload = 'auto';
function say(k, then) {
  const mine = ++turn, f = F[k]; PAGE.said.push(k); if (KIT_ID[k]) dispatchEvent(new CustomEvent('trail:met', { detail: { id: KIT_ID[k], right: true, kind: 'shown' } })); let over = false; const end = () => { if (over || mine !== turn) return; over = true; then?.(); };
  player.src = f.url; player.onended = end; player.play().catch(e => { if (e.name !== 'AbortError') console.warn('no sound: ' + k); }); later(f.dur * 1e3 + 900, end);
}

// ---- the two lines of English
const parts = s => s.split(/(\{\w+\})/).filter(Boolean).map(p => p[0] === '{' ? { k: p.slice(1, -1) } : { t: p });
const yo = t => Object.assign(document.createElement('span'), { lang: 'yo', textContent: t });
function write(l) { st.lines = l; const s = F[st.word]; $('.live').replaceChildren(...(s.sentence ? [yo(s.text), ' '] : []), ...l.flatMap(x => [...parts(x).map(p => p.t ?? yo(F[p.k].text)), ' '])); lines(); go(); }
function lines() {
  const was = g, [, , z0, lh, max] = L.say, adv = (t, z) => [...t].reduce((q, c) => q + (c === ' ' ? 5.4 : (HG[c]?.[0] ?? 0) + 1.5), 0) * z; sayC = cvs(max + 24, lh * 2 + 24, SC); reseed(3);
  st.lines.forEach((s, i) => { const P = parts(s), size = z => { g.font = YO(19 * z); return P.reduce((w, p) => w + (p.t ? adv(p.t, z) : g.measureText(F[p.k].text).width + 2), 0); }, z = Math.min(z0, z0 * max / size(z0)), y = 21 + i * lh; let x = 2;
    for (const p of P) if (p.t) { handText(p.t.trimStart(), x + (p.t.length - p.t.trimStart().length) * 5.4 * z, y, z, T.black, 2); x += adv(p.t, z); } else x += small(F[p.k].text, x, y, 19 * z, COL[p.k] || COL.ounje) + 2; });
  use(was);
}

// ---- touching
const show = (k, l) => { st.word = k; write(l || LINES[k]); };
function dish(d) { quiet(); st.bite = st.rings = null; st.dish = d; st.met.add(d); st.gx = Math.max(-1, Math.min(1, (at_(d)[0] - L.boy[0]) / 90)); mood(); show(d); say(d); }
const mood = () => { st.mouth = st.full ? 'smile' : 'glum'; };
function food() { quiet(); if (DISHES.every(d => !st.left[d])) for (const d of DISHES) st.left[d] = 3; st.bite = null; mood(); st.rings = performance.now(); show('ounje', LINES.ounje); say('ounje'); }
function eat() {
  quiet(); st.rings = null; let l = LINES.jeun; if (DISHES.every(d => !st.left[d])) { for (const d of DISHES) st.left[d] = 3; l = LINES.more; }
  if (!st.dish || !st.left[st.dish]) st.dish = DISHES.find(d => st.left[d]); show('jeun', l); say('jeun'); st.fed++; bite();
}
function bite() { // a mouthful leaves the plate, reaches him, is chewed; when the plate is empty he says so
  const d = st.dish, ms = calm.matches ? 60 : 620; st.left[d]--; st.bite = { d, t0: performance.now(), ms }; st.gx = -.3; st.mouth = 'oh'; go();
  later(ms, () => { st.bite = null; st.mouth = 'puff'; st.nod = performance.now(); go(); });
  later(ms + 520, () => { if (st.left[d]) return bite(); st.full = 1; st.asks = 0; st.mouth = 'smile'; go(); later(500, () => { st.full = 2; speak('eaten'); }); });
}
function speak(k, l) { st.rings = st.bite = null; st.nod = performance.now(); show(k, l); st.mouth = 'oh'; say(k, () => { mood(); go(); }); }
function boy() {
  quiet(); if (st.full === 1) { st.full = 2; return speak('eaten'); } if (st.full === 2) { st.full = 0; st.asks = 0; }
  const n = st.asks++; if (!n) return speak('hungry', st.fed ? LINES.again : LINES.hungry);
  const named = { yam: 'wantYam', iyan: 'wantIyan' }[st.dish]; speak(named && n % 2 ? named : n % 2 ? 'wantEat' : 'wantFood');
}

// ---- drawing
const at_ = d => { const i = DISHES.indexOf(d); return [L.cols[i % 3], L.rows[i / 3 | 0]]; };
const big = () => { const k = st.word; if (spr[k]) return spr[k]; const [, , max, z0] = L.word, c = COL[k] || COL.ounje, rows = F[k].text.split(' '); let z = z0; g.font = YO(z); z = Math.min(z0, z0 * max / Math.max(...rows.map(r => g.measureText(r).width)) * .97); if (rows.length > 1) z = Math.min(z, z0 * .66); return spr[k] = rows.map(r => setWord([r], z, 0, c)); };
const food_ = d => { const n = st.left[d], k = d + n; if (spr[k]) return spr[k]; const was = g, c = cvs(124, 84, SC * L.ds); g.translate(62, 44); reseed(90 + DISHES.indexOf(d)); FOOD[d](n); rough(c, SC * L.ds, .7); use(was); return spr[k] = c; };
function sentence() { // what he says, with the eating in blue and the food in red wherever they turn up
  const f = F[st.word], [x0, y0, max, , z] = L.word, sp = z * .3, rows = [[]]; g.font = YO(z); let w = 0; f.text.split(' ').forEach((t, i) => { const m = g.measureText(t).width; if (w && w + m > max) { rows.push([]); w = 0; } rows.at(-1).push([t, w, f.marks[i]]); w += m + sp; });
  const lh = z * 1.5, top = L.wide ? 196 : y0 + 6 - (rows.length - 1) * lh; rows.forEach((r, i) => r.forEach(([t, x, m]) => small(t, x0 + x, top + i * lh, z, COL[m] || T.black)));
  const q = L.wide ? 0 : rows.length - 1, last = rows[q].at(-1), y = top + q * lh, x = x0 + last[1] + g.measureText(last[0]).width + 8, X = L.boy[0] - 48 * L.boy[2], Y = L.boy[1] - 10 * L.boy[2]; if (X - x > 8) line([[x, y - 5], [(x + X) / 2, (y + Y) / 2 + 5], [X, Y]], T.black, 2.4);
}
function draw(now) {
  raf = 0; let more = false; use(cv.getContext('2d')); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); g.setTransform(SC, 0, 0, SC, 0, 0); reseed(21);
  const full = c => g.drawImage(c, 0, 0, c.width / SC, c.height / SC); g.drawImage(sayC, L.say[0] - 2, L.say[1] - 21, sayC.width / SC, sayC.height / SC);
  if (F[st.word].sentence) sentence(); else { const W = big(); W.forEach((w, i) => g.drawImage(w.c, L.word[0] - w.ox, L.word[1] + (L.wide && W.length > 1 ? 34 : 0) - w.oy - (W.length - 1 - i) * w.z * 1.22, w.c.width / SC, w.c.height / SC)); }
  const [bx, by, s] = L.boy, t = now - st.nod, hr = t < 560 && !calm.matches ? (more = true, [5, -3, 2, 0][Math.min(3, t / 140 | 0)]) : 0;
  g.save(); g.translate(bx, by + FOOT * s); g.scale(s, s); drawPerson('b', { gx: st.gx, mouth: st.mouth, hr, lift: 0, sit: 0, eN: 'open', L: { plait: { a: 0 }, cblink: st.blink } }); g.restore();
  full(tbl); for (const n in SIGN) { const [x, y, w, h, z] = SIGN[n]; g.font = YO(z); const m = g.measureText(F[n].text).width; small(F[n].text, x + (w - m) / 2, y + h * .5 + z * .24, z, COL[n]); if (st.word === n) line(rect(x + 4, y + 4, w - 8, h - 8), COL[n], 2.4, { closed: 1, even: 1 }); }
  DISHES.forEach((d, i) => { const [x, y] = at_(d), c = food_(d), k = L.ds; g.drawImage(c, x - 62 * k, y - 44 * k, 124 * k, 84 * k);
    const u = st.rings !== null && !st.left[d] ? 0 : st.rings === null ? st.word === d ? 1 : 0 : calm.matches ? 1 : Math.min(1, (now - st.rings - i * 90) / 260); if (st.rings !== null && u < 1) more = true;
    if (u > 0) { const P = Array.from({ length: 26 }, (_, j) => { const a = -2 + j / 24 * 6.4 * u; return [x + Math.cos(a) * 57 * k, y + 1 + Math.sin(a) * 37 * k]; }); line(P, st.rings !== null ? lt(T.red, .22) : T.white, 4, { even: 1 }); }
    if (st.met.has(d)) { let z = L.wide ? 17 : 18; g.font = YO(z); const m = g.measureText(F[d].text).width; if (m > 112) z *= 112 / m; g.font = YO(z); small(F[d].text, x - g.measureText(F[d].text).width / 2, y + L.tag + 9, z, T.white); } });
  if (st.bite && !calm.matches) { const b = st.bite, u = Math.min(1, (now - b.t0) / b.ms), q = u * u * (3 - 2 * u), [x, y] = at_(b.d), X = bx - 11 * s, Y = by - 12 * s; const [kind, c] = BITES[b.d]; at(x + (X - x) * q, y - 8 + (Y - y + 8) * q - Math.sin(u * 3.14) * 26, 1.1, 0, () => BITE[kind](c)); if (u < 1) more = true; }
  if (more) go();
}
const go = () => { if (!raf && bg) raf = requestAnimationFrame(draw); };

// ---- building
const btn = {}; for (const b of document.querySelectorAll('.wall [data-n]')) btn[b.dataset.n] = b;
for (const d of DISHES) btn[d].onclick = () => dish(d); btn.boy.onclick = boy; btn.ounje.onclick = food; btn.jeun.onclick = eat;
for (const a of document.querySelectorAll('.answer a[data-k]')) a.onclick = e => { e.preventDefault(); quiet(); st.bite = null; mood(); go(); say(a.dataset.k); };
const size = () => [document.documentElement.clientWidth, innerHeight - (document.querySelector('.trail-top')?.offsetHeight ?? 0)]; // the strip of a word trail, when one opened this page
function build() {
  L = plan(...size()); SC = Math.min(2, devicePixelRatio || 1) * L.k; PX = SC * L.boy[2] * 1.05; cv.width = Math.round(L.W * SC); cv.height = Math.round(L.H * SC); cv.style.height = L.H * L.k + 'px'; spr = {};
  const w = L.wide ? 180 : 156, h = L.H - L.F - 16, y = L.F + 7, m = L.wide ? L.tx + L.tw / 2 : L.W / 2, z = L.sign * .8; SIGN = { ounje: [m - w - 10, y, w, h, z], jeun: [m + 10, y, w, h, z] };
  bg = wall(L); tbl = table(L, SIGN); buildPerson('b'); lines();
  const put_ = (b, x, y, w, h) => Object.assign(b.style, { left: x * L.k + 'px', top: y * L.k + 'px', width: w * L.k + 'px', height: h * L.k + 'px' }), cw = L.cols[1] - L.cols[0], ch = L.rows[1] - L.rows[0];
  for (const d of DISHES) { const [x, y] = at_(d); put_(btn[d], x - cw / 2 + 2, y - 40 * L.ds, cw - 4, Math.min(ch, 98 * L.ds) - 2); } for (const n in SIGN) { const [x, y, w, h] = SIGN[n]; put_(btn[n], x - 6, y - 4, w + 12, h + 10); } const [bx, by, s] = L.boy; put_(btn.boy, bx - 60, by - 122 * s, 120, L.T - by + 122 * s);
  cancelAnimationFrame(raf); draw(performance.now());
}
let was = size(), tm; addEventListener('resize', () => { if (!bg) return; const s = size(); if (s[0] === was[0] && Math.abs(s[1] - was[1]) < 140) return; clearTimeout(tm); tm = setTimeout(() => { was = size(); build(); }, 150); });
setInterval(() => { if (!bg || document.hidden || calm.matches || raf) return; st.blink = 1; go(); setTimeout(() => { st.blink = 0; go(); }, 130); }, 3700);
Promise.all([fetch('food.json').then(r => { if (!r.ok) throw new Error('food.json ' + r.status); return r.json(); }), document.fonts.load('96px Andika', $('[data-k=ounje]').textContent), import('../../engine/media.js')]).then(([f, a, { media }]) => { if (!a.length) throw new Error('Andika did not load'); for (const s of Object.values(f)) if (s.url) s.url = media(s.url); F = PAGE.F = f; build(); document.documentElement.classList.add('painted'); PAGE.ready = 1; for (const k in F) fetch(F[k].url).catch(() => { }); }).catch(e => { document.documentElement.classList.remove('js'); console.error(e.message); });
})();
