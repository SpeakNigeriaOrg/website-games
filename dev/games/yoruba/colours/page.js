// Colours: a chalked zebra and four tins. Three of the tins say the same word.
'use strict';
(async () => {
const { media } = await import('../../engine/media.js');
const $ = (s) => document.querySelector(s), cv = $('#c'), live = $('.live'), calm = matchMedia('(prefers-reduced-motion: reduce)'), btn = {};
for (const b of document.querySelectorAll('.wall [data-n]')) btn[b.dataset.n] = b;
const DATA = await fetch('words.json').then((r) => { if (!r.ok) throw new Error('words.json ' + r.status); return r.json(); }), F = DATA.forms;
const st = { tin: null, was: null, used: new Set(), sweep: 1, t0: 0, lit: -1, lines: LINES.start };
const page = window.__page = { said: [], st };

// ---- sound: the one recording, whole, or one word's stretch of it where the kit's timing lets a word be played alone ----
const ctx = new (window.AudioContext || window.webkitAudioContext)(); let buf = null, now = null, turn = 0;
const load = () => (buf ??= fetch(media('../../content/' + DATA.audio)).then((r) => { if (!r.ok) throw new Error('sound ' + r.status); return r.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b)).catch((e) => { buf = null; throw e; }));
function hush() { turn++; if (now) { now.src.onended = null; now.gain.gain.setTargetAtTime(0, ctx.currentTime, .008); now.src.stop(ctx.currentTime + .05); now = null; } st.lit = -1; }
async function say(k) {
  hush(); const mine = turn; page.said.push(k); const resumed = ctx.resume(), b = await load(); await resumed; if (mine !== turn) return;
  const i = DATA.at[k], whole = i === undefined, a = whole ? 0 : Math.max(0, DATA.times[i][0] - .01), end = whole ? b.duration : Math.min(b.duration, DATA.times[i][1] + .02), t = ctx.currentTime + .01, src = ctx.createBufferSource(), gain = ctx.createGain();
  src.buffer = b; src.connect(gain).connect(ctx.destination); if (!whole) { gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(1, t + .012); gain.gain.setValueAtTime(1, t + end - a - .035); gain.gain.linearRampToValueAtTime(0, t + end - a); }
  now = { src, gain, t, a, i }; src.onended = () => { now = null; st.lit = -1; go(); }; src.start(t, a, end - a); go();
}
const hear = (k) => say(k).catch((e) => console.error(e.message));

// ---- the wall: units are the layout's own, 360 wide on a phone ----
const WALL = mix(lt(T.yellow, .5), T.white, .25), FLOOR = mix(T.red, T.earth, .45);
let L, SC = 1, bg, coats = {}, big = {}, tins = [], raf = 0;
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * SC); c.height = Math.ceil(h * SC); use(c.getContext('2d', { willReadFrequently: true })); g.setTransform(SC, 0, 0, SC, 0, 0); return c; };
function plan(iw, ih) {
  if (iw > ih * 1.15) { const H = 400, W = Math.max(800, Math.min(1000, iw / ih * H)); return { W, H, k: iw / W, x: 30, w: 400, title: 40, say: [88, 113], word: 200, z: 68, sent: 250, foot: 346, zeb: [W - 350, 346, 1.08], tins: [64, 160, 256, 352], ty: 366 }; }
  let W = 360, H = Math.min(800, ih / iw * 360); if (H < 640) { H = 640; W = H * iw / ih; }
  const e = H - 640, o = (W - 360) / 2, foot = H - 146; return { W, H, k: iw / W, x: o + 16, w: 330, title: 40, say: [80 + e * .1, 105 + e * .1], word: 176 + e * .3, z: 58, sent: 218 + e * .42, foot, zeb: [o + 36, foot, 1.02 + e * .0004], tins: [52, 137, 222, 307].map((x) => x + o), ty: H - 40 };
}
/** make something off to one side and come back to the canvas that was being painted */
const aside = (fn) => { const back = g, c = fn(); use(back); return c; };
const YO = (z) => `${z}px Andika`;
function yo(s, x, y, z, col) { g.font = YO(z); g.fillStyle = g.strokeStyle = col; g.lineWidth = z * .055; g.lineJoin = 'round'; g.fillText(s, x, y); g.strokeText(s, x, y); return g.measureText(s).width; }
function bigWord(s, col) { // flat face, black shade, bristle tracks, as on the wall next door
  const z = L.z; use(cv.getContext('2d')); g.font = YO(z); const w = g.measureText(s).width, h = z * 1.75, c = cvs(w + 16, h), y = z * 1.2; reseed(5);
  for (let i = 8; i >= 1; i--) yo(s, 5 + z * .06 * i / 8, y + z * .06 * i / 8, z, col === T.black ? T.earth : T.black);
  const f = cvs(w + 16, h); yo(s, 5, y, z, col); g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < w / 5; i++) tuft(rr(-10, w), rr(0, h), rr(20, 60), z * .1, rnd() < .5 ? lt(col, .13) : dk(col, .11));
  use(c.getContext('2d')); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(f, 0, 0); rough(c, SC, .8); return { c, w, y };
}
const ZW = 300, ZH = 232, ZX = 14, ZY = 20; // the zebra's cut-out: 14 to spare on the left, 20 above
const coat = (n) => (coats[n] ??= aside(() => { const s = L.zeb[2], c = cvs(ZW * s, ZH * s); g.scale(s, s); g.translate(ZX, ZY); reseed(31); n === 'body' ? zebraBody() : zebraStripes(n === 'chalk' ? null : TINS[n].col); rough(c, SC, .8); return c; }));
const tinPic = (i, on) => ((tins[i] ??= {})[on] ??= aside(() => { const c = cvs(76, 116); g.translate(36, 108); reseed(40 + i); tin(TINS[i].col, on); rough(c, SC, .8); return c; }));
function wall() {
  bg = cvs(L.W, L.H); reseed(12); paint(rect(0, 0, L.W, L.H), WALL, { dir: 86, bw: 20, coat: 1.4 });
  const y = L.foot - 12; paint(rect(-4, y, L.W + 8, L.H - y + 8), FLOOR, { dir: 1, bw: 8, coat: 1.4 }); line([[0, y], [L.W / 2, y + 1], [L.W, y]], T.black, 1.8, { even: 1 });
  handText('Colours in Yorùbá', L.x, L.title, Math.min(1.75, 1.75 * L.w / handW('Colours in Yorùbá', 1.75)), T.black, 2.5); rough(bg, SC, 1);
}
/** a line of English with the kit's forms set into it in Andika; `z` shrinks until it fits */
function say2(s, x, y) {
  const parts = s.split(/(\{\w+\})/).filter(Boolean), W = (z) => parts.reduce((w, p) => { const m = p.match(/^\{(\w+)\}$/); if (m) { g.font = YO(20 * z); return w + g.measureText(F[m[1]]).width + 2; } return w + handW(p, z) + 4 * z * (p.endsWith(' ') ? 0 : 0); }, 0);
  const z = Math.min(1.08, 1.08 * L.w / W(1.08)); let at = x;
  for (const p of parts) { const m = p.match(/^\{(\w+)\}$/); if (m) at += yo(F[m[1]], at, y, 20 * z, T.red) + 2 * z; else { const lead = p.match(/^ */)[0].length, body = p.trim(); at += lead * 6 * z; if (body) { handText(body, at, y, z, T.black, 1.9); at += handW(body, z) + 1.5 * z; } if (body && p.endsWith(' ')) at += 6.5 * z; } }
}
function draw() {
  raf = 0; const t = performance.now(); st.sweep = calm.matches ? 1 : Math.min(1, (t - st.t0) / 480);
  if (now) { const s = now.a + ctx.currentTime - now.t - (ctx.outputLatency || 0); if (now.i !== undefined) st.lit = now.i; else { st.lit = -1; DATA.times.forEach((q, i) => { if (s >= q[0] - .03) st.lit = i; }); } }
  use(cv.getContext('2d')); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0);
  const px = (c, x, y) => { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, Math.round(x * SC), Math.round(y * SC)); g.setTransform(SC, 0, 0, SC, 0, 0); };
  g.setTransform(SC, 0, 0, SC, 0, 0); reseed(21); st.lines.forEach((s, i) => say2(s, L.x, L.say[i]));
  // the two words; the dark one wears whatever paint the stripes do
  const dark = st.tin !== null && TINS[st.tin].word === 'dark' ? st.tin : st.dark ?? 0, words = { dark: (big[dark] ??= aside(() => bigWord(F.dark, TINS[dark].col))), white: (big.w ??= aside(() => bigWord(F.white, T.white))) }; let x = L.x - 4;
  for (const k of ['dark', 'white']) { const b = words[k], said = st.lit === DATA.at[k], shown = k === 'dark' ? st.dark !== undefined : st.used.has(3) || st.whole; b.x = x; if (shown) px(b.c, x, L.word - b.y - (said ? 5 : 0)); if (said) stroke([[x + 4, L.word + 13], [x + b.w / 2, L.word + 11], [x + b.w + 4, L.word + 13]], T.red, 4, { dry: .1 }); x += b.w + L.z * .36; }
  page.wordsAt = words;
  if (st.whole) { let z = 20; g.font = YO(z); z *= Math.min(1, L.w / g.measureText(DATA.text.join(' ')).width); let a = L.x; DATA.text.forEach((s, i) => { a += yo(s, a, L.sent, z, i === st.lit ? T.red : T.black); g.font = YO(z); a += g.measureText(' ').width; }); }
  // the zebra, and a new coat going on from its tail to its nose
  const [zx, zy, s] = L.zeb, left = zx - ZX * s, top = zy - 206 * s - ZY * s, name = (n) => (n === null ? 'chalk' : n); px(coat('body'), left, top);
  const lay = (n, a, b) => { if (b <= a) return; const c = coat(name(n)); g.setTransform(1, 0, 0, 1, 0, 0); const X = Math.round(left * SC), Y = Math.round(top * SC), sx = Math.round(c.width * a), sw = Math.round(c.width * b) - sx; if (sw > 0) g.drawImage(c, sx, 0, sw, c.height, X + sx, Y, sw, c.height); g.setTransform(SC, 0, 0, SC, 0, 0); };
  lay(st.tin, 0, st.sweep); lay(st.was, st.sweep, 1);
  TINS.forEach((q, i) => { const tx = L.tins[i]; px(tinPic(i, st.tin === i), tx - 36, L.ty - 108); const z = Math.min(.78, 78 / handW(q.name, 1)); reseed(60 + i); handText(q.name, tx - handW(q.name, z) / 2, L.ty + 24, z, T.white, 2.1); });
  if (st.sweep < 1 || now) go();
}
const go = () => { if (!raf && bg) raf = requestAnimationFrame(draw); };
const write = (l) => { st.lines = l; live.textContent = l.join(' ').replace(/\{(\w+)\}/g, (_, k) => F[k]); };

// ---- hands ----
function coatWith(i) { if (st.tin !== i) { st.was = st.tin; st.tin = i; st.t0 = performance.now(); } st.used.add(i); if (TINS[i].word === 'dark') st.dark = i; }
function dip(i) {
  const darks = () => [0, 1, 2].filter((n) => st.used.has(n)).length, before = darks(), fresh = !st.used.has(i); coatWith(i); const n = darks();
  write(i === 3 ? LINES.white : n === 3 && (fresh || st.done) ? LINES.all : before === 0 || (n === 1 && !fresh) ? LINES.first[i] : LINES.again[i]); if (n === 3) st.done = true;
  hear(TINS[i].word); boxes(); go();
}
function whole() { if (st.tin === null || st.tin === 3) coatWith(0); st.whole = true; write(st.tin ? LINES.zebraIn(TINS[st.tin].name) : LINES.zebra); hear('sentence'); boxes(); go(); }
TINS.forEach((_, i) => { btn['t' + i].onclick = () => dip(i); });
btn.zebra.onclick = whole; btn.dark.onclick = () => { write(LINES.hearDark); hear('dark'); go(); }; btn.white.onclick = () => { write(LINES.hearWhite); hear('white'); go(); };
for (const a of document.querySelectorAll('.answer a[data-k]')) a.onclick = (e) => { e.preventDefault(); hear(a.dataset.k); };
function boxes() {
  const put = (b, x, y, w, h) => Object.assign(b.style, { left: x * L.k + 'px', top: y * L.k + 'px', width: w * L.k + 'px', height: h * L.k + 'px' }), [zx, zy, s] = L.zeb; put(btn.zebra, zx - 8, zy - 220 * s, 284 * s, 222 * s);
  TINS.forEach((_, i) => put(btn['t' + i], L.tins[i] - 41, L.ty - 76, 82, 108)); g.font = YO(L.z); const d = g.measureText(F.dark).width, w = g.measureText(F.white).width; put(btn.dark, L.x - 4, L.word - L.z * .95, d + 10, L.z * 1.2); put(btn.white, L.x + d + L.z * .36 - 4, L.word - L.z * .95, w + 10, L.z * 1.2);
  btn.dark.hidden = st.dark === undefined; btn.white.hidden = !st.used.has(3) && !st.whole;
}
const size = () => [document.documentElement.clientWidth, innerHeight];
const first = firstWords($('.wall'), [{ yo: F.dark, en: 'black, deep green, deep blue', col: '#211c1b', play: () => hear('dark') }, { yo: F.white, en: 'white', col: '#211c1b', play: () => hear('white') }]);
function build() { L = plan(...size()); SC = Math.min(2, devicePixelRatio || 1) * L.k; cv.width = Math.round(L.W * SC); cv.height = Math.round(L.H * SC); cv.style.height = L.H * L.k + 'px'; coats = {}; big = {}; tins = []; wall(); cancelAnimationFrame(raf); raf = 0; use(cv.getContext('2d')); boxes(); first(L.x * L.k, (L.say[1] + 16) * L.k, L.w * L.k); draw(); setTimeout(() => { for (let i = 0; i < 4; i++) { coat(i); tinPic(i, true); } }, 60); }
let was = size(), tm; addEventListener('resize', () => { const s = size(); if (s[0] === was[0] && Math.abs(s[1] - was[1]) < 140) return; clearTimeout(tm); tm = setTimeout(() => { was = size(); build(); }, 150); });
const fonts = await document.fonts.load('60px Andika', DATA.text.join(' ')); if (!fonts.length) throw new Error('Andika did not load');
build(); document.documentElement.classList.add('painted'); load().catch((e) => console.error(e.message));
})().catch((e) => { document.documentElement.classList.remove('js'); console.error(e.message); });
