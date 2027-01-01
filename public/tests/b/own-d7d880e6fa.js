// The table, the eggs, the bowl and the turkeys. Units are the layout's own; the scene is a box 360 wide and 335 high.
'use strict';
// two figures the painter's alphabet in ../brother-sister/hand.js does not have yet
HG[5] = [9.6, '8,-15! 2.2,-14.8! 1.6,-8.6! 5,-9.8 8.4,-6 6.6,-.8 3.4,.1 .8,-1.8']; HG[6] = [10, '7.4,-14.6 3.4,-11 1.2,-5 2.4,-.8 5,.1 8.2,-2.6 7.6,-7 4.8,-8.6 1.6,-5.4'];
const TABLE = 84, FEET = 300;
const CRATE = [[40, 25], [86, 25], [132, 25], [40, 59], [86, 59], [132, 59]];
const BOWL = [[242, 56], [276, 59], [310, 56], [230, 32], [269, 29], [308, 32]]; // where the first, second ... sixth egg lands: front row, then behind it
const BIRDS = [[92, 1], [268, -1]];
const sprite = (w, h, ox, oy, fn, n = 5) => { const was = g, c = cvs(w, h, SC); g.translate(ox, oy); reseed(n); fn(); rough(c, SC, .8); use(was); return { c, ox, oy }; };
const put = (s, x, y) => g.drawImage(s.c, x - s.ox, y - s.oy, s.c.width / SC, s.c.height / SC);

const egg = (i) => sprite(44, 50, 22, 25, () => {
  const c = [mix(T.earth, T.white, .5), mix(T.earth, T.white, .62), mix(T.earth, T.yellow, .3)][i % 3], c2 = i % 3 === 2 ? mix(c, T.white, .45) : c, D = '0,-19 9,-12 14,2 9,14 0,17 -9,14 -14,2 -9,-12';
  paint(D, c2, { coat: .5, bw: 3 }); inside(D, () => paint('6,-20! 24,-20! 24,24! -4,24! 7,12 10,0', dk(c2, .16), { coat: 0 })); line('-7,-6 -5,-11 -2,-14', T.white, 2.6); line(D, T.black, 1.8, { closed: 1, t0: .8, t1: .8 });
}, 40 + i);
const crateBack = () => { const c = mix(T.grey, T.earth, .35); paint(rect(14, 26, 145, 56, 1), c, { coat: .6, dir: 2, bw: 5 }); for (const [x, y] of CRATE) dab(x, y + 9, 18, 10, dk(c, .35)); line(rect(14, 26, 145, 56, 1), T.black, 2, { closed: 1, even: 1 }); };
const crateLip = (y) => { const c = mix(T.grey, T.earth, .35), D = [[13, y + 7, 1], [28, y + 11], [40, y + 14], [52, y + 11], [63, y + 5, 1], [74, y + 11], [86, y + 14], [98, y + 11], [109, y + 5, 1], [120, y + 11], [132, y + 14], [146, y + 11], [160, y + 7, 1], [160, y + 24, 1], [13, y + 24, 1]]; paint(D, lt(c, .15), { coat: .5, dir: 2, bw: 4 }); line(D, T.black, 1.8, { closed: 1, t0: .8, t1: .8 }); };
const bowlBack = () => { paint('204,62 236,54 275,52 314,54 346,62 314,71 275,73 236,71', dk(T.white, .28), { coat: .4 }); line('204,62 236,54 275,52 314,54 346,62', T.blue, 3, { even: 1 }); };
const bowlFront = () => { const D = '204,62! 240,71 275,73 310,71 346,62! 334,82 312,94! 238,94! 216,82'; paint(D, T.white, { coat: .6, dir: 4, bw: 5 }); inside(D, () => { paint('318,60! 350,60! 340,98! 300,98! 314,84', dk(T.white, .16), { coat: 0 }); for (const x of [238, 262, 287, 311]) { dab(x, 83, 4.6, 4.6, T.red); dab(x, 83, 1.8, 1.8, T.yellow); } }); line(D, T.black, 2, { closed: 1, t0: .8, t1: .8 }); line('204,62 240,71 275,73 310,71 346,62', T.blue, 3.2, { even: 1 }); };

function tableFront(floor) {
  paint(rect(24, 90, 9, floor - 66, .6), dk(T.earth, .35), { coat: .3 }); paint(rect(327, 90, 9, floor - 66, .6), dk(T.earth, .35), { coat: .3 });
  const C = [[10, TABLE + 8, 1], [350, TABLE + 8, 1], [352, 138, 1], [310, 143], [262, 137], [214, 143], [166, 137], [118, 143], [66, 137], [8, 141, 1]]; paint(C, T.blue, { dir: 88, bw: 6 });
  inside(C, () => { for (let x = 28; x < 350; x += 34) for (const [y, o] of [[106, 0], [126, 17]]) { line([[x + o - 9, y], [x + o, y - 8, 1], [x + o + 9, y], [x + o, y + 8, 1]], T.white, 2, { closed: 1, even: 1 }); dab(x + o, y, 2.4, 2.4, T.white); } });
  line(C, T.black, 2, { closed: 1, t0: .8, t1: .8 }); const B = rect(4, TABLE, 352, 9, .6); paint(B, T.earth, { dir: 1, coat: .6 }); line(B, T.black, 2, { closed: 1, even: 1 });
}
// a turkey in two pieces, so that it can lift its head: neck joint at 30,-76, feet at 0,0
const PLUM = [[mix(T.black, T.blue, .16), T.earth, T.white], [mix(T.white, T.grey, .35), T.black, T.grey]];
const turkey = (i) => { const [c, band, tip] = PLUM[i]; return { body: sprite(170, 150, 92, 138, () => {
  for (const [x, k] of [[-6, 0], [12, 1]]) { const l = dk(mix(T.red, T.earth, .5), k ? 0 : .25); line([[x, -34], [x + 2, -16], [x, -2]], l, 5, { even: 1 }); for (const q of [-9, 3, 13]) line([[x, -3], [x + q, 1]], l, 3.4, { t0: .9 }); }
  const px = -14, py = -58, A = (a, r) => [px + Math.cos(a) * r, py + Math.sin(a) * r], n = 9, a0 = 2.5, a1 = 5.05; // the fan, feather by feather
  for (let k = 0; k < n; k++) { const a = a0 + (a1 - a0) * k / (n - 1), w = .17, F = [[...A(a, 8), 1], A(a - w * .8, 44), A(a - w, 62), A(a, 71), A(a + w, 62), A(a + w * .8, 44)]; paint(F, k % 2 ? lt(c, .06) : c, { coat: .5, dir: a * 57.3, bw: 3 }); inside(F, () => { stroke([A(a - .3, 56), A(a, 58), A(a + .3, 56)], band, 5, { dry: 0 }); stroke([A(a - .3, 67), A(a, 69), A(a + .3, 67)], tip, 8, { dry: 0 }); }); line(F, i ? T.black : dk(c, .5), 1.6, { closed: 1, t0: .8, t1: .8 }); }
  const B = '-46,-52 -28,-78 4,-88 32,-84 44,-64 36,-40 12,-26 -18,-28 -38,-38'; paint(B, c, { dir: 20, bw: 6 }); line(B, T.black, 2, { closed: 1, t0: .8, t1: .8 });
  const W = '-52,-46 -34,-66 -6,-70 14,-62 12,-46 -8,-38 -32,-38'; paint(W, i ? T.grey : lt(c, .14), { dir: 10, bw: 4 }); for (const [x, y] of [[-34, -44], [-20, -42], [-6, -42]]) line([[x, y], [x + 14, y - 8], [x + 20, y - 18]], i ? T.black : T.grey, 1.8); line(W, T.black, 1.8, { closed: 1, t0: .8, t1: .8 });
}, 60 + i), head: sprite(80, 90, 30, 66, () => { // origin at the neck joint
  const N = '-12,8! -8,-14 2,-30 6,-42! 18,-40! 16,-24 14,-4 10,14!'; paint(N, c, { dir: 80, bw: 4 }); paint('0,-22! 3,-32 6,-44! 19,-42! 17,-24! 8,-20', mix(T.red, T.white, .12), { coat: .3 }); line(N, T.black, 2, { t0: .8, t1: .8 });
  const sk = mix(T.blue, T.white, .45), H = '4,-46 8,-55 18,-56 25,-49 23,-41 13,-37 6,-40'; paint(H, sk, { coat: .4 }); line(H, T.black, 1.8, { closed: 1, t0: .8, t1: .8 }); paint('23,-51! 37,-45! 24,-42!', T.yellow, { coat: 0 }); line('23,-51! 37,-45! 24,-42!', T.black, 1.6, { closed: 1 });
  line('24,-52 31,-47 32,-38 30,-33', T.red, 4.6, { t0: .8, t1: .9 }); paint('17,-39 23,-36 22,-22 17,-17 13,-26', T.red, { coat: .3 }); line('17,-39 23,-36 22,-22 17,-17 13,-26', T.black, 1.5, { closed: 1 }); dab(16, -49, 2.6, 2.6, T.white); dab(16.5, -49, 1.5, 1.6, T.black);
}, 70 + i) }; };

// everything that never moves: the wall, the floor, the painted question, the table
function backdrop(L) {
  const { W, H, sx, sy } = L, bg = cvs(W, H, SC), fl = mix(T.red, T.earth, .45); reseed(12); paint(rect(0, 0, W, H), WALL, { dir: 86, bw: 20, coat: 1.4 });
  const y = sy + L.floor; paint(rect(-4, y, W + 8, H - y + 8), fl, { dir: 1, bw: 8, coat: 1.4 }); line([[0, y], [W / 2, y + 1], [W, y]], T.black, 1.8, { even: 1 });
  handText('How do you count', L.tx, 32, 1.52, T.black, 2.5); handText('in Yorùbá?', L.tx, 65, 1.52, T.black, 2.5);
  at(sx, sy, 1, 0, () => { tableFront(L.floor); crateBack(); bowlBack(); for (const [x] of BIRDS) paint([[x - 50, FEET, 1], [x, FEET - 5], [x + 46, FEET, 1], [x, FEET + 6]], mix(T.red, T.black, .55), { coat: 0 }); });
  rough(bg, SC, 1); return bg;
}

;
// Counting: touch the eggs or the turkeys one at a time. The first is said as you touch it; the last brings a sentence that says how many.
'use strict';
(async () => {
const { media } = await import('../engine/media.js');
const $ = s => document.querySelector(s), cv = $('#c'), wall = $('.wall'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const K = await (await fetch('numbers.json')).json(), url = a => media('../../content/' + a);
await document.fonts.load('40px Andika', K.one.text);
const COL = { thing: '#1f4f86', number: '#a3281f' };
const SET = { eggs: { n: 6, one: 'egg' }, turkeys: { n: 2, one: 'turkey' } };
const WAIT = 'This number is not recorded yet.';
const LINES = { start: ['Touch the eggs one by one.', 'Or start with the turkeys.'], first: { eggs: ['One egg in the bowl.', 'Put the others in with it.'], turkeys: ['One turkey.', 'There is another one.'] },
  more: { 2: ['Two. Keep going.', 'The turkeys have a sentence with two.'], 3: ['Three. Half of them.', WAIT], 4: ['Four.', WAIT], 5: ['Five. One egg left.', WAIT] }, eggs: ['All six are in the bowl.', 'The number comes after the eggs.'], turkeys: ['That is both turkeys.', 'The number comes after the turkeys.'], end: ['Eggs and turkeys, all counted.', 'Touch any of them to start again.'] };
let L, bg, S, raf = 0, last = 0, wordC = null;
const st = { got: { eggs: [], turkeys: [] }, done: new Set(), show: null, lines: LINES.start, ended: 0, end: 0 };
const eggs = CRATE.map(([x, y]) => ({ x, y, tx: x, ty: y, at: -1 })), birds = BIRDS.map(() => ({ up: -9e9 }));
const PAGE = window.PAGE = { st, said: [], errors: [] };

// ---- sound: one voice at a time
const clip = {}; for (const k of ['one', 'eggs', 'turkeys', 'knows']) { clip[k] = new Audio(url(K[k].audio)); clip[k].preload = 'auto'; }
let turn = 0, now1 = null, ctx = null;
const hush = () => { turn++; if (now1) { clip[now1].pause(); now1 = null; } };
function say(k) { // resolves true when it was heard out, or its time has passed; false if something else was touched
  hush(); const mine = turn, a = clip[k]; now1 = k; PAGE.said.push(k); a.currentTime = 0;
  return new Promise(r => { let over = 0; const end = () => { if (over) return; over = 1; const ok = mine === turn; if (ok) now1 = null; go(); r(ok); }; a.onended = end; a.play().then(() => go(), e => { if (e.name !== 'AbortError') { PAGE.errors.push(e.message); setTimeout(end, (K[k].seconds ?? 1) * 1e3); } else end(); }); });
}
function knock() { // an egg set down in an enamel bowl
  try { ctx ??= new AudioContext(); ctx.resume(); const t = ctx.currentTime, o = ctx.createOscillator(), v = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(320, t + .05); v.gain.setValueAtTime(.16, t); v.gain.exponentialRampToValueAtTime(.001, t + .09); o.connect(v).connect(ctx.destination); o.start(t); o.stop(t + .1); } catch { }
}

// ---- counting
const yo = t => Object.assign(document.createElement('span'), { lang: 'yo', textContent: t });
function tell(lines, show) { st.lines = lines; st.show = show; wordC = null; const s = show?.say; $('.live').replaceChildren(lines.join(' ') + ' ', ...(show?.one ? [yo(K.one.text)] : s ? [yo(K[s].words.join(' ')), ' ' + K[s].gloss] : [])); boxes(); go(); }
function reset(k) { st.got[k] = []; st.done.delete(k); if (k === 'eggs') eggs.forEach((e, i) => { e.at = -1; [e.tx, e.ty] = CRATE[i]; }); }
async function touch(k, i) {
  clearTimeout(st.end); if (st.ended) { st.ended = 0; reset('eggs'); reset('turkeys'); } else if (st.done.has(k)) reset(k);
  const got = st.got[k], was = got.indexOf(i); if (k === 'turkeys') birds[i].up = performance.now();
  if (was >= 0) { if (!was) { tell(LINES.first[k], { one: 1 }); say('one'); } go(); return; } // counted already
  got.push(i); const n = got.length; if (k === 'eggs') { const e = eggs[i]; e.at = n; [e.tx, e.ty] = BOWL[n - 1]; knock(); }
  if (n === SET[k].n) { st.done.add(k); tell(LINES[k], { say: k }); if (!await say(k)) return; if (st.done.size === 2) st.end = setTimeout(finish, 1500); }
  else if (n === 1) { tell(LINES.first[k], { one: 1 }); say('one'); }
  else { hush(); tell(LINES.more[n], { n }); }
}
function finish() { st.ended = 1; tell(LINES.end, { say: 'knows' }); say('knows'); }

// ---- drawing
function plan() {
  const iw = wall.clientWidth, ih = innerHeight;
  if (iw > ih * 1.15) { const H = 400, W = Math.max(800, Math.min(1000, iw / ih * H)); return { wide: 1, W, H, k: iw / W, tx: 26, ty: 104, max: W - 440, by: 218, sx: W - 382, sy: 58, floor: 262 }; }
  let W = 360, H = Math.min(800, ih / iw * 360); if (H < 640) { H = 640; W = Math.max(360, H * iw / ih); }
  const o = (W - 360) / 2, e = H - 640; return { W, H, k: iw / W, tx: o + 15, ty: 97 + e * .06, max: 332, by: 196 + e * .22, sx: o, sy: 302 + e * .84, floor: 150 };
}
const first = firstWords(wall, [{ yo: K.one.text, en: 'one', col: COL.number, play: () => say('one') }, ...['turkeys', 'eggs'].map(k => ({ yo: K[k].words.join(' '), en: K[k].gloss, col: COL.thing, line: 1, play: () => say(k) }))]);
function layout() {
  L = plan(); SC = L.k * Math.min(2, devicePixelRatio || 1); cv.width = Math.round(L.W * SC); cv.height = Math.round(L.H * SC); wordC = null;
  bg = backdrop(L); S = { eggs: CRATE.map((_, i) => egg(i)), birds: BIRDS.map((_, i) => turkey(i)), front: sprite(360, 104, 0, 0, bowlFront), lip1: sprite(360, 104, 0, 0, () => crateLip(26)), lip2: sprite(360, 104, 0, 0, () => crateLip(60)) };
  document.documentElement.classList.add('painted'); first(L.tx * L.k, (L.ty + 36) * L.k, L.max * L.k); boxes(); go();
}
function wordArea() { // the big word, and under it the whole sentence with its English
  const s = st.show; if (!s) return null; const out = { parts: [] };
  if (s.one) out.parts.push([setWord([K.one.text], 92, 0, COL.number), 0]);
  else if (s.say && K[s.say].at) { const f = K[s.say], a = f.words[f.at.thing] + ' ', b = f.words[f.at.number]; g.font = YO(100); const z = Math.min(66, L.max * 96 / g.measureText(a + b).width); g.font = YO(z); const w = g.measureText(a).width; out.parts.push([setWord([a], z, 0, COL.thing), 0], [setWord([b], z, 0, COL.number), w]); }
  return out;
}
function sentence(k, y) {
  const f = K[k], t = now1 === k ? clip[k].currentTime : -1; g.font = YO(20); let z = 20, w = g.measureText(f.words.join(' ')).width, rows = [f.words];
  if (!f.at) { z = 25; rows = [f.words.slice(0, 5), f.words.slice(5)]; g.font = YO(z); w = Math.max(...rows.map(r => g.measureText(r.join(' ')).width)); } if (w > L.max) z *= L.max / w;
  let i = 0; for (const r of rows) { let x = L.tx; g.font = YO(z); const sp = g.measureText(' ').width; for (const wd of r) { const on = t >= 0 && t >= f.times[i][0] - .02 && t < (f.times[i + 1]?.[0] ?? f.times[i][1] + .2) - .02; x += small(wd, x, y, z, on ? COL.number : T.black) + sp; i++; } y += z * 1.5; }
  const e = Math.min(1, L.max / handW(f.gloss, 1)); handText(f.gloss.replace(/Yoruba/, 'Yorùbá'), L.tx, y - z * .1, e, T.black, 1.9);
}
const figure = (n, x, y, z, col) => handText(String(n), x - HG[n][0] * z / 2, y, z, col, 2.3);
function draw(now) {
  raf = 0; const dt = Math.min(.05, (now - last) / 1e3 || .016); last = now; let more = !!now1; use(cv.getContext('2d')); wordC ??= wordArea();
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); g.setTransform(SC, 0, 0, SC, 0, 0); reseed(21);
  st.lines.forEach((l, i) => { const z = Math.min(1.12, L.max / handW(l || ' ', 1)); if (l) handText(l, L.tx, L.ty + i * 24, z, T.black, 2); });
  const s = st.show; if (s?.n) handText(String(s.n), L.tx + 4, L.by + 14, 5.2, COL.number, 2.2); wordC?.parts.forEach(([w, x]) => put(w, L.tx + 2 + x, L.by)); if (s?.say) sentence(s.say, K[s.say].at ? L.by + 38 : L.by - 26);
  g.save(); g.translate(L.sx, L.sy);
  const move = []; for (const e of eggs) { const dx = e.tx - e.x, dy = e.ty - e.y; if (Math.hypot(dx, dy) < .6 || calm.matches) { e.x = e.tx; e.y = e.ty; } else { const u = 1 - Math.exp(-dt * 13); e.x += dx * u; e.y += dy * u; more = true; move.push(e); } }
  const one = e => { put(S.eggs[eggs.indexOf(e)], e.x, e.y - Math.min(46, Math.abs(e.tx - e.x) * .5)); }, home = (a, b) => eggs.slice(a, b).filter(e => e.at < 0 && !move.includes(e)).forEach(one), num = e => figure(e.at, e.x, e.y + 6, .92, T.black);
  home(0, 3); put(S.lip1, 0, 0); home(3, 6); put(S.lip2, 0, 0);
  const inn = eggs.filter(e => e.at > 0 && !move.includes(e)).sort((a, b) => (b.at > 3) - (a.at > 3) || a.at - b.at); inn.forEach(e => { one(e); num(e); }); put(S.front, 0, 0); move.forEach(one);
  BIRDS.forEach(([x, d], i) => { const b = birds[i], n = st.got.turkeys.indexOf(i) + 1, t = (now - b.up) / 700, u = t < 1 && !calm.matches ? Math.sin(t * Math.PI) : 0; if (t < 1) more = true; g.save(); g.translate(x, FEET); g.scale(d, 1); put(S.birds[i].body, 0, 0); g.save(); g.translate(30 + u * 3, -74 - u * 9); g.rotate(-u * .16 * (i ? .7 : 1)); put(S.birds[i].head, 0, 0); g.restore(); g.restore(); if (n) figure(n, x, FEET + 27, 1.3, T.white); });
  g.restore(); if (more) raf = requestAnimationFrame(draw);
}
const go = () => { if (!raf && bg) raf = requestAnimationFrame(draw); };

// ---- hands, keys, and what a screen reader hears
const btn = { eggs: [], turkeys: [] }, add = (n, f) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.n = n; b.append(document.createElement('span')); b.onclick = f; wall.append(b); return b; };
const wordB = add('word', () => { clearTimeout(st.end); const s = st.show; if (s?.one) say('one'); else if (s?.say) say(s.say).then(ok => ok && s.say !== 'knows' && st.done.size === 2 && !st.ended && (st.end = setTimeout(finish, 1500))); });
for (const k of ['eggs', 'turkeys']) for (let i = 0; i < SET[k].n; i++) btn[k].push(add(SET[k].one + i, () => touch(k, i)));
function boxes() {
  if (!L) return; const box = (b, x, y, w, h) => Object.assign(b.style, { left: x * L.k + 'px', top: y * L.k + 'px', width: w * L.k + 'px', height: h * L.k + 'px' });
  eggs.forEach((e, i) => { const front = i > 2, b = btn.eggs[i]; if (e.at < 0) box(b, L.sx + e.tx - 23, L.sy + (front ? 42 : -8), 46, front ? 46 : 50); else box(b, L.sx + e.tx - 17, L.sy + (e.at < 4 ? 40 : 8), 34, e.at < 4 ? 46 : 32); b.firstChild.textContent = e.at < 0 ? 'An egg in the crate' : `Egg ${e.at}, in the bowl`; });
  BIRDS.forEach(([x], i) => { const n = st.got.turkeys.indexOf(i) + 1; box(btn.turkeys[i], L.sx + x - 80, L.sy + FEET - 142, 160, 150); btn.turkeys[i].firstChild.textContent = (i ? 'A white turkey' : 'A dark turkey') + (n ? `, number ${n}` : ''); });
  const s = st.show; wordB.hidden = !(s?.one || s?.say); box(wordB, L.tx - 6, L.by - 62, L.max, s?.one ? 90 : 128); wordB.firstChild.textContent = 'Hear it again';
}
for (const a of document.querySelectorAll('.answer a[data-k]')) a.onclick = e => { e.preventDefault(); clearTimeout(st.end); say(a.dataset.k); };
let size = ''; const fit = () => { const s = wall.clientWidth + (innerWidth > innerHeight ? 'w' + innerHeight : ''); if (s !== size) { size = s; layout(); } }; addEventListener('resize', fit); fit(); PAGE.ready = 1;
})();
