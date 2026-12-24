// The film: every picture is worked out from the time alone, so it can be stopped, dragged and played from anywhere.
// Its clock is the sound's own clock. A recording is only ever started from its beginning.
'use strict';
(async () => {
const { media } = await import('../../../engine/media.js');
const $ = s => document.querySelector(s), cv = $('#film'), fv = $('#four'), big = $('#big'), pp = $('#pp'), seek = $('#seek'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CONTENT = '../../../content/', COL = { egbon: '#a3281f', aburo: '#1f4f86' }, WIPE1 = 8.15, WIPE2 = 12.85, END = 19.4;
const SAID = [ // when a word is said, and until when it stays on the wall. who: what the arrow points at
  { k: 'egbon', t: 5.0, end: 6.5, who: [1, 'a'] }, { k: 'egbon', t: 7.0, end: WIPE1, who: [1, 'b'] }, { k: 'aburo', t: 11.0, end: WIPE2, who: [2, 'baby'] }, { k: 'aburo', t: 16.2, end: 17.75, who: [3, 'd'] }
];
const CAPTION = [[.4, 4.1, 'You are the baby in yellow.'], [4.2, 6.4, 'She was born before you.'], [6.5, 8, 'So was he.'], [8.5, 10.1, 'Then a new baby came.'], [10.2, 12.7, 'He was born after you.'], [13.2, 15.4, 'Now he is the tall one.'], [15.5, 17.7, 'He still came after you.'], [17.8, END, 'Height has nothing to do with it.']];
const STEPS = [.45, .75, 1.05, 13.75, 14.05, 14.35, 14.65, 14.95];
let W; try { const r = await fetch('words.json'); if (!r.ok) throw new Error('words.json ' + r.status); W = (await r.json()).words; } catch (e) { document.documentElement.classList.remove('js'); console.error(e.message); return; }

// ---- pictures ----------------------------------------------------------------------
let K = 1, X0 = 0, X1 = 360, bg, bg3, words = {}, frames = {}, sweeps = [], caps = {}, FK = 1, fourBg;
const u = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); }, bell = (t, a, d) => t > a && t < a + d ? Math.sin((t - a) / d * Math.PI) : 0;
const spr = (c, x, y) => g.drawImage(c, x, y, c.width / SC, c.height / SC);
const nodAt = (t, a) => t > a && t < a + .55 ? Math.sin((t - a) / .55 * Math.PI * 2) * 5 : 0;
const headTop = n => (FOOT + (WHO[n].stand.drop || 0) + ({ a: 104, b: 104, you: 122, d: 124 })[n]) * WHO[n].size;
function kid(n, x, s, p = {}, flip = 1, t = 0) {
  const z = WHO[n].size * s, off = n.charCodeAt(0) * 370; g.save(); g.translate(x, GROUND); paint([[-20, 1, 1], [-4, -3], [22, -2], [30, 1, 1], [18, 4], [-12, 4]].map(([a, b, c]) => [a * s * 2, b * s * 2, c]), mix(T.red, T.black, .55), { coat: 0 }); g.scale(z * flip, z); if (p.lean) g.rotate(p.lean * .0174533);
  drawPerson(n, { ...p, L: { plait: { a: p.swing || 0 }, cblink: (t * 1000 + off) % 3300 < 120 } }); g.restore();
}
const MUM = [286, .5]; // where she sits, and how large
function mother(t, baby, p, bp) { on(MUM[0], GROUND + 6, 0, MUM[1], MUM[1], () => on(0, -318, 0, 1, 1, () => { drawPerson('mum', { ...p, L: { plait: { a: 0 }, cblink: (t * 1000 + 900) % 3700 < 120 } }); on(-62, 104 + Math.sin(t * 2.2) * .8, -52, .8, .8, () => drawBaby(baby, bp)); CELS = WHO.mum.cels; put('hold'); })); }
const walk = (t, a, b, x0, x1) => { const q = Math.max(0, Math.min(1, (t - a) / (b - a))), on_ = q > 0 && q < 1; return { x: x0 + (x1 - x0) * q, step: on_ ? Math.sin((t - a) * 10.5) * 8 : 0, lift: on_ ? Math.abs(Math.cos((t - a) * 10.5)) * 9 : 0 }; };
const shotOf = t => t < WIPE1 ? 1 : t < WIPE2 ? 2 : 3;
function camera(t) { // centre x, centre y, nearness
  const mixc = (a, b, q) => a.map((v, i) => v + (b[i] - v) * q); if (calm) return [180, 220, 1];
  if (t < WIPE1) return mixc(mixc([180, 220, 1], [222, 262, 1.32], u(t, 1.9, 3.3)), [148, 246, 1.12], u(t, 3.9, 4.8));
  if (t < WIPE2) return mixc([180, 220, 1], [214, 252, 1.14], u(t, 9.3, 10.6)); return [180, 220, 1];
}
const FEET = { 1: { a: [62, .36], b: [142, .36] }, 2: { a: [38, .4], b: [98, .4], you: [166, .33] }, 3: { a: [46, .455], b: [120, .455], you: [194, .455], d: [290, .455] } };
const headOf = (shot, n) => n === 'baby' ? [MUM[0] - 62, GROUND - 126] : [FEET[shot][n][0], GROUND - headTop(n) * FEET[shot][n][1]];
function people(t) {
  if (t < WIPE1) {
    const inn = walk(t, .3, 1.3, -40, 62), said = [t > 4.95 && t < 6.5, t > 6.95];
    mother(t, 'babyYou', { gx: t < 4.6 ? -.2 : -1, gy: t < 4.6 ? 1 : .2, mouth: 'smile', hr: t < 4.6 ? -5 : 0 }, { eN: t > 2.5 ? 'open' : 'shut', eF: t > 2.5 ? 'open' : 'shut', gx: -1, gy: 0, mouth: t > 3.1 ? 'smile' : 'calm', hr: Math.sin(t * 2) * 1.5, blink: t % 1.9 < .1 });
    kid('b', 142, .36, { gx: -1, gy: .4, mouth: said[1] ? 'beam' : t > 3 ? 'smile' : 'calm', hr: 5 * u(t, 1.4, 2) * (1 - u(t, 4, 4.5)) + nodAt(t, 7), lift: 26 * bell(t, 7.05, .4) }, -1, t);
    kid('a', inn.x, .36, { gx: -1, gy: .4, mouth: said[0] ? 'beam' : 'calm', step: inn.step, lift: inn.lift + 26 * bell(t, 5.05, .4), swing: inn.step, hr: 6 * u(t, 1.5, 2.1) * (1 - u(t, 4, 4.5)) + nodAt(t, 5) }, -1, t);
  } else if (t < WIPE2) {
    const pt = calm ? +(t > 10.2) : u(t, 10.2, 10.7), said = t > 10.95;
    spr(frames.babyYou, 1, 72);
    mother(t, 'babyHim', { gx: t < 10 ? -.2 : -1, gy: t < 10 ? 1 : .4, mouth: 'smile', hr: -4 }, { eN: t > 9.6 ? 'wide' : 'shut', eF: t > 9.6 ? 'wide' : 'shut', gx: -1, gy: 0, mouth: said ? 'smile' : t > 9.6 && t < 10.3 ? 'oh' : 'calm', hr: Math.sin(t * 2) * 1.5, blink: t % 2.3 < .1 });
    kid('a', 38, .4, { gx: -1, mouth: 'calm' }, -1, t); kid('b', 98, .4, { gx: -1, mouth: 'smile' }, -1, t);
    kid('you', 166, .33, { gx: -1, gy: -.2, mouth: said ? 'beam' : 'smile', hr: 4 + nodAt(t, 11), lift: 20 * bell(t, 8.9, .45), swing: Math.sin(t * 3) * 3, stand: { fx: -46 - 70 * pt, fy: 108 - 60 * pt, hF: pt > .5 ? 'grip' : 'flat', bend: 1 } }, -1, t);
  } else {
    const inn = walk(t, 13.6, 15.2, 440, 290), up = u(t, 14, 14.8), fin = t > 17.75;
    spr(frames.babyYou, 1, 72); spr(frames.babyHim, 296, 62);
    kid('a', 46, .455, { gx: -1 * up, gy: -.5 * up, mouth: fin ? 'smile' : 'calm', hr: nodAt(t, 17.9) }, -1, t); kid('b', 120, .455, { gx: -1 * up, gy: -.6 * up, mouth: fin ? 'smile' : t > 14.8 ? 'oh' : 'calm', hr: nodAt(t, 18.05) }, -1, t);
    kid('d', inn.x, .455, { gx: -1, gy: t > 15 ? 1 : 0, mouth: t > 16.1 ? 'smile' : 'calm', step: inn.step, lift: inn.lift, hr: (t > 15.1 ? -5 * u(t, 15.1, 15.6) : 0) + nodAt(t, 16.2) }, 1, t);
    kid('you', 194, .455, { gx: -1, gy: -1 * up, hr: -9 * up * (1 - .5 * u(t, 17, 17.6)), mouth: t > 16.1 ? 'smile' : t > 14.5 && t < 15.4 ? 'oh' : 'calm', lift: 14 * u(t, 14.9, 15.2) * (1 - u(t, 15.9, 16.2)), stand: { nx: 46, ny: 108 } }, -1, t);
  }
}
function word(t, cam) {
  const s = SAID.find(q => t >= q.t && t < q.end); if (!s) return; const f = W[s.k], P = words[s.k], n = f.syls.length, w = P.w, x = 180 - w / 2, low = 106, T2 = f.times ?? f.syls.map((_, i) => [f.seconds * (.04 + .9 * i / n), f.seconds * (.04 + .9 * (i + 1) / n)]), dt = t - s.t;
  let edge = 0; P.W.forEach(([a, b], i) => { const [p, q] = T2[i]; if (dt > p) edge = a + (b - a) * Math.min(1, (dt - p) / Math.min(.16, q - p)); });
  g.save(); g.beginPath(); g.rect(x - 12, 0, edge + (edge >= w ? 40 : 14), 200); g.clip(); spr(P.c, x - P.ox, low - P.oy); g.restore();
  if (dt > .3) { const [hx, hy] = headOf(...s.who), px = (hx - cam[0]) * cam[2] + 180, py = (hy - cam[1]) * cam[2] + 220 - 5, sx = Math.max(x + 14, Math.min(x + w - 14, px + (px < 180 ? 20 : -20))), sy = low + 18; reseed(4); if (py - sy > 10) arrow([[sx, sy], [(sx + px) / 2 + 4, (sy + py) / 2 - 2], [px, py]], 3, COL[s.k]); }
}
function arrow(d, w, col) { const F = flat(d); line(d, col, w, { t0: .5, t1: .8 }); const e = F[F.length - 1], p = F[Math.max(0, F.length - 5)], a = Math.atan2(e[1] - p[1], e[0] - p[0]); for (const q of [2.5, -2.6]) line([[e[0] + Math.cos(a + q) * 10, e[1] + Math.sin(a + q) * 10], [e[0] + Math.cos(a + q) * 5, e[1] + Math.sin(a + q) * 5], e], col, w, { t0: .6, t1: .8 }); }
const label = (s, x, y, z, col) => { g.font = YO(z); const w = g.measureText(s).width; small(s, x - w / 2, y, z, col); };
function draw(t) {
  if (!bg) return; use(cv.getContext('2d')); const c = camera(t), sh = -X0; reseed(21); g.setTransform(SC, 0, 0, SC, 0, 0);
  g.save(); g.translate(sh, 0); g.translate(180, 220); g.scale(c[2], c[2]); g.translate(-c[0], -c[1]); spr(t < WIPE2 ? bg : bg3, X0 - 30, 0); people(t); g.restore();
  g.save(); g.translate(sh, 0);
  word(t, c);
  if (t > 17.8) { for (const [n, k] of [['a', 'egbon'], ['b', 'egbon'], ['d', 'aburo']]) { const [x, y] = headOf(3, n); label(W[k].text, x, y - 9, 25, COL[k]); } const [x, y] = headOf(3, 'you'); handText('you', x - handW('you', 1.25) / 2, y - 9, 1.25, T.black, 2.2); }
  const cap = CAPTION.find(q => t >= q[0] && t < q[1]); if (cap) spr(caps[cap[2]], 0, 398);
  g.restore();
  for (const [i, m] of [WIPE1, WIPE2].entries()) if (Math.abs(t - m) < .4) { const span = X1 - X0, k = (span + 130) / 172, w = 300 * k, mid = span / 2 + (t - m) / .4 * (span / 2 + w / 2); g.drawImage(sweeps[i], mid - w / 2 , 0, w, HIGHT); }
}
// ---- the four underneath, standing still
const FOUR = { a: 48, b: 132, you: 216, d: 306 }, FS = .47, FH = 318, touched = { n: null, at: -9e3, tall: 0 };
function drawFour() {
  if (!fourBg) return; const keepG = GROUND; use(fv.getContext('2d')); g.setTransform(SC, 0, 0, SC, 0, 0); reseed(5); spr(fourBg, 0, 0); const now = (performance.now() - touched.at) / 1000, sh = (fv.width / SC - 360) / 2; g.translate(sh, FH - 34 - keepG);
  for (const n of ['a', 'b', 'you', 'd']) { const me = touched.n === n, up = me && touched.tall ? 16 * u(now, 0, .25) * (1 - u(now, 1.5, 1.8)) : 0; kid(n, FOUR[n], FS, { mouth: me && now < 1.8 ? 'smile' : 'calm', hr: me && !calm ? nodAt(now, 0) : 0, lift: up, gx: touched.n && !me && now < 1.8 ? Math.sign(FOUR[touched.n] - FOUR[n]) : -.2 });
    const k = n === 'd' ? 'aburo' : 'egbon', y = GROUND - headTop(n) * FS - 9 - up * FS; if (n === 'you') handText('you', FOUR[n] - handW('you', 1.2) / 2, y, 1.2, T.black, 2.2); else if (up && now < 1.6) label(W.tall.text, Math.max(84, FOUR[n]), Math.min(y, GROUND - headTop('b') * FS - 14), 24, COL.egbon); else if (!(touched.tall && now < 1.6 && n !== 'd')) label(W[k].text, FOUR[n], y, 24, COL[k]); handText(String(['a', 'b', 'you', 'd'].indexOf(n) + 1), FOUR[n] - 4, GROUND + 25, 1.05, lt(T.white, .1), 2.4); }
  if (touched.n && now < 2) requestAnimationFrame(drawFour);
}

// ---- sound -------------------------------------------------------------------------------
let ctx = null, live = [], single = null; const bufs = {}, raw = {}; for (const k in W) raw[k] = fetch(media(CONTENT + W[k].audio)).then(r => { if (!r.ok) throw new Error(W[k].audio + ' ' + r.status); return r.arrayBuffer(); }); for (const p of Object.values(raw)) p.catch(e => console.error(e.message));
async function sound() { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); await Promise.all(['egbon', 'aburo'].map(load)); }
const load = k => bufs[k] ??= raw[k].then(b => ctx.decodeAudioData(b.slice(0)));
function step(at) { const n = ctx.sampleRate * .04 | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), v = ctx.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = 340; v.gain.value = .22; s.connect(f).connect(v).connect(ctx.destination); s.start(at); return s; }
const silence = () => { for (const s of live) try { s.stop(); } catch { } live = []; };
async function schedule(from) { silence(); const mine = ++run, t0 = ctx.currentTime + .06, B = {}; for (const k of ['egbon', 'aburo']) B[k] = await bufs[k]; if (mine !== run) return; base = t0 - from;
  for (const s of SAID) if (s.t >= from) { const src = ctx.createBufferSource(); src.buffer = B[s.k]; src.connect(ctx.destination); src.start(base + s.t); live.push(src); PLAN.push([s.k, s.t]); } for (const s of STEPS) if (s >= from) live.push(step(base + s)); }
async function hear(k) { // one word or sentence, whole, outside the film
  if (mode === 'on') pause(); ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (!live.length || mode !== 'on') { silence(); run++; stale = 1; } ctx.resume(); const mine = hear.n = (hear.n || 0) + 1, b = await load(k); if (mine !== hear.n) return; try { single?.stop(); } catch { } single = ctx.createBufferSource(); single.buffer = b; single.connect(ctx.destination); single.start(); FILM.heard.push(k);
}

// ---- playing. mode: quiet (running without sound before anybody has touched it), on, off
let mode = 'off', now = 0, base = 0, run = 0, stale = 1, raf = 0, wall = 0, PLAN = [];
const FILM = window.FILM = { get t() { return now; }, get mode() { return mode; }, get ctx() { return ctx; }, END, PLAN, heard: [], seek: t => go(t), ms: [] };
const icon = () => { const on_ = mode === 'on', end = now >= END - .02; pp.querySelector('path').setAttribute('d', on_ ? 'M5 3h5v18H5zM14 3h5v18h-5z' : end ? 'M12 4a8 8 0 1 0 8 8h-3a5 5 0 1 1-5-5v4l7-5.500-7-5.500z' : 'M6 3l15 9-15 9z'); pp.setAttribute('aria-label', on_ ? 'Pause' : end ? 'Play again' : 'Play'); };
function paintAt(t) { now = t; const a = performance.now(); draw(t); FILM.ms.push(performance.now() - a); if (document.activeElement !== seek || mode === 'on') seek.value = t; seek.setAttribute('aria-valuetext', `${Math.round(t)} of ${Math.round(END)} seconds`); }
function tick(ts) {
  raf = 0; if (mode === 'off') return; let t = mode === 'on' ? Math.max(now, ctx.currentTime - base - (ctx.outputLatency || 0)) : now + Math.min(.1, (ts - wall) / 1000 || 0); wall = ts;
  if (t >= END) { paintAt(END - .001); now = END; const was = mode; mode = 'off'; stale = 1; big.hidden = was === 'on'; icon(); return; } paintAt(t); raf = requestAnimationFrame(tick);
}
const roll = () => { wall = performance.now(); if (!raf) raf = requestAnimationFrame(tick); };
async function play(from) { if (starting) return; starting = 1; big.hidden = true; mode = 'off'; try { single?.stop(); } catch { } try { await sound(); if (from >= END - .05) from = 0; if (from !== now || stale) { now = from; await schedule(from); stale = 0; } mode = 'on'; roll(); } catch (e) { console.error(e.message); } starting = 0; icon(); }
let starting = 0;
function pause() { if (mode === 'on') ctx.suspend(); mode = 'off'; icon(); }
async function go(t) { const was = mode; if (was === 'on') { mode = 'off'; } run++; if (ctx) silence(); stale = 1; big.hidden = true; mode = 'off'; paintAt(Math.max(0, Math.min(END - .001, +t))); icon(); if (was === 'on') again = 1; }
let again = 0;
big.onclick = () => play(0);
pp.onclick = () => mode === 'on' ? pause() : play(mode === 'quiet' ? 0 : now);
cv.onclick = () => { if (big.hidden) pp.click(); };
seek.oninput = () => go(seek.value); seek.onchange = () => { if (again) { again = 0; play(now); } };
document.addEventListener('visibilitychange', () => { if (document.hidden && mode !== 'off') { if (mode === 'on') pause(); else { mode = 'off'; } } else if (!document.hidden && mode === 'off' && !big.hidden && !calm && now < END) { mode = 'quiet'; roll(); } });
for (const a of document.querySelectorAll('a[data-k]')) a.onclick = e => { e.preventDefault(); hear(a.dataset.k); };
for (const b of document.querySelectorAll('.four button')) b.onclick = () => { const n = b.dataset.n, k = n === 'd' ? 'aburo' : 'egbon', twice = touched.n === n && k === 'egbon' && !touched.tall; Object.assign(touched, { n, at: performance.now(), tall: twice }); hear(twice ? 'tall' : k); drawFour(); };

// ---- sizes and paint ------------------------------------------------------------------------
function build() {
  use(cv.getContext('2d'));
  const w = document.documentElement.clientWidth, h = Math.max(270, Math.min(w * HIGHT / 360, innerHeight - $('h1').offsetHeight - 64)); K = h / HIGHT; const span = Math.max(360, Math.min(620, w / K)); X0 = 180 - span / 2; X1 = 180 + span / 2;
  SC = K * Math.min(2, devicePixelRatio || 1); PX = Math.max(.7, SC * .56); const pw = Math.min(w, span * K); cv.width = Math.round(span * SC); cv.height = Math.round(HIGHT * SC); cv.style.width = pw + 'px'; cv.style.height = h + 'px'; Object.assign($('.screen').style, { width: pw + 'px', height: h + 'px', aspectRatio: 'auto' }); $('.bar').style.width = pw + 'px';
  for (const n in WHO) if (n !== 'gran') buildPerson(n); bg = room(X0 - 30, X1 + 30); bg3 = room(X0 - 30, X1 + 30, 1); for (const k of ['egbon', 'aburo']) words[k] = setWord(W[k].syls, 74, 12, COL[k]); frames = { babyYou: framed('babyYou'), babyHim: framed('babyHim') }; sweeps = [sweepOf(T.yellow), sweepOf(T.red)];
  for (const [, , s] of CAPTION) { const c = cvs(360, 36, SC); reseed(6); const z = Math.min(1.4, 1.4 * 336 / handW(s, 1.4)); handText(s, 180 - handW(s, z) / 2, 26, z, lt(T.white, .1), 2.1); caps[s] = c; }
  FK = Math.min(w / 360, 1.35 * 430 / 360); const ss = SC; SC = FK * Math.min(2, devicePixelRatio || 1); const fw = Math.min(w / FK, 620); fv.width = Math.round(fw * SC); fv.height = Math.round(FH * SC); fv.style.width = fw * FK + 'px'; fv.style.height = FH * FK + 'px'; fourSC = SC;
  fourBg = cvs(fw, FH, SC); reseed(8); paint(rect(-2, -2, fw + 4, FH - 40), WALL, { dir: 86, bw: 20, coat: 1.2 }); paint(rect(-2, FH - 50, fw + 4, 60), FLOOR, { dir: 1, bw: 8, coat: 1.2 }); line([[0, FH - 50], [fw, FH - 50]], T.black, 1.8, { even: 1 }); rough(fourBg, SC, 1); $('.four').style.width = fw * FK + 'px';
  for (const b of document.querySelectorAll('.four button')) { const n = b.dataset.n, hh = headTop(n) * FS + 36; Object.assign(b.style, { left: ((fw - 360) / 2 + FOUR[n] - 42) * FK + 'px', top: (FH - 34 - hh) * FK + 'px', width: 84 * FK + 'px', height: (hh + 30) * FK + 'px' }); }
  filmSC = ss; both();
}
let fourSC = 1, filmSC = 1; { const d0 = draw, f0 = drawFour; draw = t => { SC = filmSC; d0(t); }; drawFour = () => { SC = fourSC; f0(); }; }
const both = () => { drawFour(); draw(now); };
seek.max = END; { const pc = s => (s / END * 100).toFixed(2) + '%', p = ['#aebbb6 0']; for (const s of SAID) p.push(`#aebbb6 ${pc(s.t)}`, `${s.k === 'egbon' ? '#d9553f' : '#4f8fd6'} ${pc(s.t)} ${pc(s.t + W[s.k].seconds)}`, `#aebbb6 ${pc(s.t + W[s.k].seconds)}`); seek.style.setProperty('--track', `linear-gradient(90deg, ${p.join(', ')})`); }
let was = [0, 0], tm; addEventListener('resize', () => { const s = [document.documentElement.clientWidth, innerHeight]; if (s[0] === was[0] && Math.abs(s[1] - was[1]) < 140) return; clearTimeout(tm); tm = setTimeout(() => { was = s; build(); }, 150); });
try { const f = await document.fonts.load('96px Andika', W.egbon.text); if (!f.length) throw new Error('Andika did not load'); was = [document.documentElement.clientWidth, innerHeight]; const a = performance.now(); build(); FILM.built = Math.round(performance.now() - a); big.disabled = false; icon(); FILM.ready = 1; if (!calm && !document.hidden && mode === 'off') { mode = 'quiet'; roll(); } } catch (e) { document.documentElement.classList.remove('js'); console.error(e.stack); }
})();
