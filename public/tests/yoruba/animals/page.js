// Four animals at a yard wall. Touch one: it moves, and its name is painted on the wall as it is said. Touch it again: its sentence, where there is one.
'use strict';
let SC = 1; // device pixels to a unit
const cvs = (w, h, s) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); use(c.getContext('2d', { willReadFrequently: true })); g.setTransform(s, 0, 0, s, 0, 0); return c; };
(async () => {
const { media } = await import('../../engine/media.js');
const $ = (s) => document.querySelector(s), cv = $('#c'), live = $('.live'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const COL = { dog: '#a3281f', hen: '#1f4f86', cow: '#23523a', tortoise: '#7a3f1d' };
const [data] = await Promise.all([fetch('animals.json').then((r) => { if (!r.ok) throw new Error('animals.json ' + r.status); return r.json(); }), document.fonts.load('40px Andika')]);
const BY = Object.fromEntries(data.animals.map((a) => [a.k, a])), btn = Object.fromEntries(data.animals.map((a) => [a.k, $(`[data-n=${a.k}]`)]));
const BOX = [-30, -24, 300, 392]; // the space an animal is painted in, round its own 0..232 by 336
let L, bg, cels = {}, sign = null, job = 0, raf = 0;
const who = Object.fromEntries(data.animals.map((a) => [a.k, { frame: 'rest', y: 0, vy: 0, seq: null }])), state = { k: null, part: null, sound: null };

// ---- where things are. Units are the layout's own: 360 wide on a phone
function plan() {
  const iw = document.documentElement.clientWidth, ih = innerHeight;
  if (iw > ih * 1.15) { const H = 400, W = Math.max(800, Math.min(1000, iw / ih * H)), s = .6, x = W / 2 - 372, gap = 196; return { wide: 1, W, H, k: iw / W, s, top: 236, low: 236, spot: { dog: [x + 2, 236], tortoise: [x + gap - 6, 236], hen: [x + gap * 2, 236], cow: [x + gap * 3, 236] }, head: [24, 32, 1.5], hint: [25, 62, 1.12], word: [x + 10, 370, 72, 13, W - 200], gloss: [x + 11, 364, 1.5, W - 80] }; }
  let W = 360, H = Math.min(800, ih / iw * 360); if (H < 640) { H = 640; W = Math.max(360, H * iw / ih); }
  const e = H - 640, o = (W - 360) / 2, s = .6 + e * .0006, top = 268 + e * .42, low = 446 + e * .72, z = 76 + e * .16;
  return { W, H, k: iw / W, s, top, low, spot: { dog: [o + 18, top], cow: [o + 186, top], tortoise: [o + 22, low], hen: [o + 190, low] }, head: [o + 16, 34, 1.7], hint: [o + 17, 62 + e * .02, 1.15], word: [o + 20, low + z * 1.1 + 37, z, 12, 320], gloss: [o + 21, H - 15, 1.25, 318] };
}
// ---- the yard: a neighbour's house, the street wall with its row of air blocks, and on a phone a second, lower wall in front
function yard() {
  const { W, H, top, low, wide } = L, R = (x, y, w, h, c, o = {}) => paint(rect(x, y, w, h, o.k ?? 0), c, o), c = cvs(W, H, SC); reseed(21);
  const sky = lt(mix(T.blue, T.grey, .72), .42), cream = mix(lt(T.yellow, .5), T.white, .25), mint = mix(mix(T.green, T.blue, .45), T.white, .62), trim = lt(T.white, .3);
  R(0, 0, W, top + 6, sky, { dir: 3, bw: 20 });
  for (const [x, y, w] of wide ? [[.4, 40, 60], [.62, 92, 44]] : [[.78, 86, 46], [.4, 122, 54]]) paint([[W * x - w, y], [W * x - w * .3, y - 9], [W * x + w * .5, y - 7], [W * x + w, y + 3], [W * x, y + 6]], lt(sky, .5), { coat: .5, dir: 2 });
  // the house next door, and its tank on a stand
  const hx = wide ? W * .36 : W * .33, hw = wide ? 250 : 170, hy = top - (wide ? 104 : 92), pink = mix(mix(T.red, T.yellow, .3), T.white, .55), roof = mix(T.red, T.earth, .3), O = (d, w = 2) => line(d, T.black, w, { closed: 1, t0: .7, t1: .7 });
  const wallD = [[hx, hy, 1], [hx + hw, hy, 1], [hx + hw, top + 5, 1], [hx, top + 5, 1]], roofD = [[hx - 14, hy + 3, 1], [hx + 22, hy - 34, 1], [hx + hw - 22, hy - 34, 1], [hx + hw + 14, hy + 3, 1]]; paint(wallD, pink); O(wallD); paint(roofD, roof, { dir: 80, bw: 6 }); inside(roofD, () => { for (let x = hx - 10; x < hx + hw + 14; x += 11) line([[x, hy + 3], [x + (hx + hw / 2 - x) * .12, hy - 34]], dk(roof, .3), 1.4); }); O(roofD);
  for (let x = hx + 18; x < hx + hw - 30; x += 50) { const q = rect(x, hy + 20, 28, 34); paint(q, mix(T.blue, T.black, .15), { coat: .4 }); O(q, 1.8); line([[x + 14, hy + 20], [x + 14, hy + 54]], trim, 2.4, { even: 1 }); line([[x, hy + 36], [x + 28, hy + 36]], trim, 2.4, { even: 1 }); }
  // a pawpaw tree on the other side
  const px = wide ? W / 2 + 196 : W * .15, py = top - (wide ? 158 : 136 + (H - 640) * .25); stroke([[px + 3, top + 6], [px, py + 40], [px + 2, py]], mix(T.earth, T.grey, .4), 11, { dry: .05 }); for (const [r, l] of [[-160, 46], [-125, 44], [-88, 38], [-52, 46], [-18, 50], [16, 44], [162, 42]]) { leaf(px + 2, py, l + 2, 12, r, T.black); leaf(px + 2, py, l, 10, r, mix(LEAF, T.green, r % 3 ? .2 : .6)); }
  const course = (y, col, face, to) => { R(-4, y, W + 8, to - y + 6, face, { dir: 86, bw: 20, coat: 1.2 }); R(-4, y, W + 8, 13, col, { dir: 1, bw: 5 }); line([[0, y], [W / 2, y + .6], [W, y]], T.black, 2.4, { even: 1 }); line([[0, y + 13], [W / 2, y + 13.6], [W, y + 13]], T.black, 1.8, { even: 1 }); };
  const blocks = (y, z) => { const n = Math.floor((W - 24) / (z + 5)), x0 = (W - n * (z + 5) + 5) / 2; for (let i = 0; i < n; i++) { const x = x0 + i * (z + 5), q = rect(x, y, z, z), m = z / 2, d = [[x + m, y + 4, 1], [x + z - 4, y + m, 1], [x + m, y + z - 4, 1], [x + 4, y + m, 1]]; paint(q, trim, { coat: .3 }); paint(d, mix(T.blue, T.black, .2), { coat: .3 }); O(q, 1.5); O(d, 1.3); } };
  if (wide) { course(top, trim, cream, H); }
  else { course(top, trim, mint, low + 6); blocks(top + 26, 27); if (low - top > 236) blocks(top + 60, 27); course(low, mix(T.red, T.earth, .45), cream, H); }
  handText('Animals in Yorùbá', L.head[0], L.head[1], L.head[2], T.black, 2.5); rough(c, SC, 1); return c;
}
function animal(k, f) { const S = SC * L.s; const c = cvs(BOX[2], BOX[3], S); g.translate(-BOX[0], -BOX[1]); reseed(60); ANIMAL[k].paint(ANIMAL[k].f[f]); rough(c, S, 1.1); return c; }
const cel = (k, f) => (cels[k + f] ??= animal(k, f));

// ---- the writing on the wall
const fit = (s, z, w) => Math.min(z, z * w / handW(s, z));
function hint(s) { const c = cvs(300, 36, SC); g.translate(4, 24); reseed(4); handText(s, 0, 0, fit(s, L.hint[2], 290), T.black, 2.1); return { c, x: L.hint[0] - 4, y: L.hint[1] - 24 }; }
function english(s, x = L.gloss[0], y = L.gloss[1]) { const [, , z, w] = L.gloss, c = cvs(w + 12, 60, SC); g.translate(4, 40); reseed(4); handText(s, 0, 0, fit(s, z, w), T.black, 2.1); rough(c, SC, .8); return { c, x: x - 4, y: y - 40 }; }
function paintName(a) { const [x, y, z0, gap, room] = L.word; g = cv.getContext('2d'); let z = z0; const w = widths(a.syls, z).at(-1)[1]; z = Math.min(z, z * (room - 24) / w); const s = setWord(a.syls, z, gap, COL[a.k]); return [{ c: s.c, x: x - s.ox, y: y - s.oy }, L.wide ? english(a.en, x + s.w + 34, y - 10) : english(a.en)]; }
function paintSentence(a) {
  const [x, , , , room] = L.word, c = cvs(room + 16, 130, SC), ws = a.sentence.text.split(' '), col = COL[a.k]; let z = L.wide ? 38 : 36, rows; const wide = (t) => (g.font = YO(z), g.measureText(t).width);
  if (wide(a.sentence.text) <= room) rows = [a.sentence.text]; else { let best = 1e9; for (let i = 1; i < ws.length; i++) { const r = [ws.slice(0, i).join(' '), ws.slice(i).join(' ')], m = Math.max(...r.map(wide)); if (m < best) { best = m; rows = r; } } if (best > room) z *= room / best; }
  rows.forEach((t, i) => small(t, 4, 48 + i * z * 1.45, z, col)); rough(c, SC, .7); const mid = L.low + 13 + (L.H - L.low - 13) * (L.wide ? .38 : .42), h = 48 + (rows.length - 1) * z * 1.45; return [{ c, x: x - 4, y: mid - h / 2 - 12 }, english(a.sentence.gloss)];
}
const HINT = { start: 'Touch one of them.', more: 'Touch it again.', next: 'Touch another one.' };
let hintNow = 'start', hintC = null;
function write() { const a = BY[state.k]; sign = !a ? [] : state.part === 'says' ? paintSentence(a) : paintName(a); hintC = hint(HINT[hintNow]); draw(); }

// ---- sound: the kit's own recordings, by the address the build put in animals.json
const sounds = {}, clip = (url) => (sounds[url] ??= Object.assign(new Audio(media(url)), { preload: 'auto' }));
function play(url) { state.sound?.pause(); const s = state.sound = clip(url); s.currentTime = 0; return new Promise((done) => { s.onended = () => done(true); s.onpause = () => { if (!s.ended) done(false); }; s.onerror = () => done(false); s.play().catch((e) => { if (e.name !== 'AbortError') console.warn('sound: ' + e.message); done(false); }); }); }

// ---- acting
function act(k, seq) { const w = who[k]; w.seq = { list: seq, i: -1, until: 0 }; go(); }
function step(now) {
  let busy = false;
  for (const k in who) { const w = who[k], q = w.seq; if (!q) continue; busy = true; if (now < q.until) { const [, ms, hop] = q.list[q.i], u = 1 - (q.until - now) / ms; w.y = calm.matches ? 0 : hop * Math.sin(Math.PI * u); continue; } w.y = 0; if (++q.i >= q.list.length) { w.seq = null; w.frame = 'rest'; continue; } w.frame = q.list[q.i][0]; q.until = now + q.list[q.i][1]; }
  draw(); raf = busy ? requestAnimationFrame(step) : 0;
}
const go = () => { if (!raf) raf = requestAnimationFrame(step); };
function draw() {
  const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(SC, 0, 0, SC, 0, 0); const put = (o) => o && c.drawImage(o.c, o.x, o.y, o.c.width / SC, o.c.height / SC);
  put(hintC); for (const k in who) { const [x, y] = L.spot[k], p = cel(k, who[k].frame), s = L.s; c.drawImage(p, x + BOX[0] * s, y + (BOX[1] - 336) * s - who[k].y, p.width / SC, p.height / SC); } sign.forEach(put);
}
async function touch(k, part) {
  const a = BY[k]; part ??= a.sentence && state.k === k && state.part === 'name' ? 'says' : 'name'; if (part === 'says' && !a.sentence) part = 'name';
  if (state.k && state.k !== k) { who[state.k].seq = null; who[state.k].frame = 'rest'; who[state.k].y = 0; }
  state.k = k; state.part = part; const mine = ++job, o = part === 'says' ? a.sentence : a; if (part === 'says') clip(o.url);
  hintNow = part === 'name' && a.sentence ? 'more' : 'next'; const heard = play(o.url); act(k, ANIMAL[k][part]); write();
  live.replaceChildren(Object.assign(document.createElement('span'), { lang: 'yo', textContent: o.text }), ' ' + (part === 'says' ? o.gloss : a.en)); if (a.sentence) clip(a.sentence.url);
  await heard; if (mine === job) idle();
}
let rest = 0; function idle() { clearTimeout(rest); if (calm.matches) return; rest = setTimeout(() => { const ks = Object.keys(who).filter((k) => !who[k].seq); if (!document.hidden && ks.length) { const k = ks[Math.floor(Math.random() * ks.length)]; act(k, ANIMAL[k].idle); } idle(); }, 3800); }

const first = firstWords($('.wall'), data.animals.map((a) => ({ yo: a.text, en: a.en, col: COL[a.k], play: () => { job++; play(a.url); } })));
function build() {
  L = plan(); SC = L.k * Math.min(2, devicePixelRatio || 1); cv.width = Math.round(L.W * SC); cv.height = Math.round(L.H * SC); cv.style.height = L.H * L.k + 'px'; cels = {}; bg = yard(); write();
  for (const k in btn) { const [x, y] = L.spot[k], s = L.s, b = btn[k], h = { dog: 250, hen: 262, cow: 330, tortoise: 200 }[k]; b.hidden = false; Object.assign(b.style, { left: x * L.k + 'px', top: (y - h * s) * L.k + 'px', width: 236 * s * L.k + 'px', height: (h + 16) * s * L.k + 'px' }); }
  first(L.word[0] * L.k, (L.low + 28) * L.k, (L.wide ? L.W - 2 * L.word[0] : 330) * L.k); document.documentElement.classList.add('painted');
  const todo = data.animals.flatMap((a) => Object.keys(ANIMAL[a.k].f).map((f) => [a.k, f])), run = L; (function next() { if (run !== L || !todo.length) return; cel(...todo.shift()); setTimeout(next, 12); })();
}
build(); idle(); for (const a of data.animals) { clip(a.url); btn[a.k].onclick = () => touch(a.k); }
for (const e of document.querySelectorAll('.answer a[lang=yo]')) e.onclick = (ev) => { ev.preventDefault(); const [k, says] = (e.dataset.k || '').split('-'); if (k) touch(k, says ? 'says' : 'name'); else { job++; play(e.getAttribute('href')); } };
let was = [innerWidth, innerHeight], tm; addEventListener('resize', () => { if (innerWidth === was[0] && Math.abs(innerHeight - was[1]) < 140) return; clearTimeout(tm); tm = setTimeout(() => { was = [innerWidth, innerHeight]; build(); }, 150); });
window.__wall = { state, who, sounds };
})().catch((e) => console.error(e.message));
