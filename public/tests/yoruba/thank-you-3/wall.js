// The first wall, copied from ../thank-you/page.js, which explains it. What is different: the friend wears green, because the boy in the red shirt is the reader on this page; on a
// phone the two lines of the answer stand above the people, where the mattress no longer covers them; on a wide screen everybody fits inside the wall, where the original cuts off the woman on the right; and ẹ ṣé is the one cut from a recorded sentence.
'use strict';
(async () => {
const { media } = await import('../../engine/media.js');
const DATA = await (await fetch('words.json')).json(), D = DATA.words, KIT = '../../content/';
const cv = document.getElementById('c'), wallEl = document.querySelector('.wall'), sayEl = document.querySelector('.live'), vw = () => document.documentElement.clientWidth, $ = (n, f) => { const b = document.createElement('button'); b.dataset.n = n; b.type = 'button'; f(b); wallEl.append(b); return b; };
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- what the page knows ------------------------------------------------------
// Three heights: 2 high, 1 middle, 0 low. The respectful form is cut from a recorded sentence.
const O = D.o.display, E = D.e.display, ONE = D.one.display, ELDER = D.elder.display, SE = DATA.pieces.se2.text, SE1 = DATA.pieces.se1.text, CLIP = { [ONE]: D.one.audio };
for (const [k, p] of Object.entries(DATA.pieces)) CLIP[k.replace(/^e/, E).replace(/^o/, O)] = p.audio;
// the pitch of that recording of o ṣé, in semitones round the speaker's middle: [seconds, height]
const VOICE = [[.14, .1], [.16, .2], [.18, .4], [.2, .5], [.22, .4], [.24, .3], [.26, .2], [.28, .3], 0, [.4, 3], [.42, 2.8], [.44, 2.4], [.46, 2.4], [.48, 2.5], [.5, 2.3], [.52, 2], [.54, 1.9], [.56, 1.7]];
const WHO = {
  friend: { v: O, you: 'you', t: ['Your friend kept you half his orange.', `One person, your age or younger: ${O}.`], alt: 'Your friend, holding out half an orange' },
  gran: { v: E, you: 'you, Ma', t: ['Grandma gave you her own meat.', `One person, but she is your elder: ${E}.`], alt: 'Your grandmother, holding out her plate' },
  many: { v: E, you: 'all of you', t: ['They are carrying your mattress.', `More than one person: ${E} again.`], alt: 'Two neighbours and a girl, carrying your mattress' }
};
const st = { who: null, a: 1, b: 2, ax: 0, bx: 0, ay: 0, by: 0, pulled: 0, slid: 0, wipe: 1, nod: 0, trail: -1, off: 0 };

// ---- sound: the recordings, and a hummed tune for whatever the reader has built ----
const el = {}; let playing = null, ac = null, turn = 0;
// ẹ ṣé is always said whole: cut from a recorded sentence, asked for at once and waited for if a touch comes first
let elder = null; const askElder = () => elder ??= import('../thank-you-2/sound.js').then((m) => m.sound(DATA.ese, DATA.say[DATA.ese])).then((a) => el[ELDER] = a).catch(() => { elder = null; }); askElder();
function sayElder() { hush(); if (el[ELDER]) return clip(ELDER); const mine = turn; askElder().then(a => { if (a && mine === turn) clip(ELDER); }); }
function clip(k) { hush(); if (!CLIP[k] && !el[k]) return null; const a = el[k] || (el[k] = new Audio(media(KIT + CLIP[k]))); a.currentTime = 0; playing = a; a.play().catch(() => { if (playing === a) { playing = null; go(); } }); return a; }
let hums = [];
function hush() { turn++; if (playing) playing.pause(); playing = null; hums.forEach(h => { try { h.stop(); } catch { } }); hums = []; }
function hum(levels) {
  hush(); try { ac = ac || new (window.AudioContext || webkitAudioContext)(); ac.resume(); } catch { return; }
  const o = ac.createOscillator(), f = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime + .02; o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 620; o.connect(f).connect(v).connect(ac.destination);
  v.gain.setValueAtTime(0, t); levels.forEach((l, i) => { const s = t + i * .3; o.frequency.setValueAtTime(233 * 2 ** ((l - 1) * 4 / 12), s); v.gain.linearRampToValueAtTime(.2, s + .04); v.gain.setValueAtTime(.2, s + .23); v.gain.linearRampToValueAtTime(.02, s + .29); }); const e = t + levels.length * .3; v.gain.linearRampToValueAtTime(0, e); o.start(t); o.stop(e + .05); hums.push(o);
}

// ---- layout, in the units the wall was planned in ------------------------------
let L, SC, bg, spr = {}, pc = {}, sayC, raf = 0;
function plan() {
  const iw = vw(), ih = innerHeight, wide = iw > ih * 1.15;
  if (wide) { const H = 400, W = Math.max(800, Math.min(1000, iw / ih * H)), s = .31 + (W - 800) * .00035, many = W - 375 * s, gran = many - 362 * s; /* everybody fits inside the wall */ return { wide, W, H, k: iw / W, z: .64, line: [298, 261, 224], x0: 56, x1: 432, head: [24, 36, 1.62, 34], say: [25, 106, 1.13, 21], foot: 374, dado: 326, s, px: { friend: gran - 255 * s, gran, many } }; }
  const W = 360, H = Math.max(628, Math.min(790, ih / iw * W)), e = H - 628;
  return { wide, W, H, k: iw / W, z: .74, line: [0, 1, 2].map(i => 316 + e * .5 - i * (40 + e * .07)), x0: 56, x1: 350, head: [14, 32, 1.6, 33 + e * .02], say: [15, 97 + e * .08, 1.13, 22 + e * .02], foot: H - 26, dado: H - 104, s: .238 + e * .00045, px: { friend: 50, gran: 152, many: 274 } };
}
const cvs = (w, h, s) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); use(c.getContext('2d', { willReadFrequently: true })); g.setTransform(s, 0, 0, s, 0, 0); return c; };
const BOX = { friend: [-170, 110, 520], gran: [-270, 140, 740], many: [-370, 370, 900] }, flip = n => n === 'many' || L.wide ? 1 : -1; // on an upright phone the gifts are held to the right, lying down to the left

function wall() {
  const { W, H, foot, dado } = L; bg = cvs(W, H, SC); reseed(12);
  const w = mix(lt(T.yellow, .3), T.earth, .05), R = (x, y, a, b, c, o) => paint(rect(x, y, a, b, 0), c, o);
  R(0, 0, W, H, w, { dir: 86, bw: 20, coat: 1.5 });
  for (let i = 0; i < 10; i++) { const x = rr(0, W), y = rr(130, dado - 60), a = rr(16, 50), b = rr(6, 20); paint([[x - a, y], [x - a * .3, y - b], [x + a * .7, y - b * .7], [x + a, y + b * .3], [x, y + b]], mix(w, i % 2 ? T.yellow : T.earth, .13), { coat: .6, dir: 84 }); }
  for (let i = 0; i < W / 26; i++) { const x = rr(0, W); stroke([[x, -4], [x + 1, rr(6, 14)], [x, rr(14, 40)]], mix(T.earth, w, .5), rr(2, 6), { dry: .9 }); }
  R(-4, dado, W + 8, foot - dado + 6, dk(T.green, .28), { dir: 2, bw: 12, coat: 1.4 }); for (let i = 0; i < W / 7; i++) { const x = rr(0, W); stroke([[x, foot], [x + rr(-2, 2), foot - rr(3, 8)], [x + rr(-3, 3), foot - rr(8, 24)]], mix(T.earth, dk(T.green, .28), rr(.45, .75)), rr(2, 6), { dry: 1 }); }
  R(-4, foot - 6, W + 8, H - foot + 12, T.earth, { dir: 1, bw: 8, coat: 1.5 }); line([[0, foot - 6], [W / 2, foot - 4], [W, foot - 6]], T.black, 1.8, { even: 1 }); for (let i = 0; i < W / 9; i++) dab(rr(0, W), rr(foot + 2, H), rr(.8, 2.2), rr(.5, 1.2), i % 3 ? dk(T.earth, .4) : lt(T.earth, .4));
  // three chalked guide lines, snapped with a blue string the way a sign is set out, each with the mark that belongs to it
  const x0 = L.wide ? 24 : 12, x1 = L.x1 + 4, ch = mix(T.blue, w, .3);
  L.line.forEach((y, i) => { for (let k = 0; k < 3; k++) line([[x0 + rr(0, 3), y + 1.5 + rr(-.5, .5)], [(x0 + x1) / 2, y + 1.5 + rr(-.8, .8)], [x1 - rr(0, 6), y + 1.5 + rr(-.5, .5)]], ch, k ? .5 : 1.3, { t0: .8, t1: .8 }); for (let k = 0; k < 40; k++) dab(rr(x0, x1), y + rr(-1.5, 5), .5, .4, ch); });
  const m = (y, d) => line(d.map(([x, v]) => [x0 + 11 + x, y - 13 + v]), T.red, 5, { t0: .9, t1: .4 }); m(L.line[2], [[-6, 6], [0, 0], [6, -7]]); m(L.line[0], [[6, 7], [0, 0], [-6, -6]]);
  const [hx, hy, hz, hl] = L.head; handText('How do you say', hx, hy, hz, T.black, 2.5); handText('thank you in Yorùbá?', hx, hy + hl, hz, T.black, 2.5);
  rough(bg, SC, 1);
}
function folk() {
  for (const n in P) { const [l, r, t] = BOX[n], c = cvs((r - l) * L.s, (t + 30) * L.s, SC); g.scale(L.s, L.s); if (flip(n) < 0) { g.translate(r, t); g.scale(-1, 1); } else g.translate(-l, t); reseed(n.length * 7 + 5);
    paint('-90,-6 -20,-12 70,-8 110,4 40,16 -70,12', dk(T.earth, .45), { dir: 2 }); if (n === 'many') paint('-230,-4 -120,-12 40,-8 260,-6 270,8 40,16 -220,10', dk(T.earth, .45), { dir: 2 });
    (n === 'friend' ? inGreen : (f) => f())(P[n]); rough(c, SC, .8); spr[n] = { c, x: flip(n) < 0 ? r * L.s : -l * L.s, y: t * L.s, r: flip(n) < 0 ? -l * L.s : r * L.s }; }
}
const inGreen = (f) => { const w = wear; wear = (d, c, ...a) => w(d, c === '#8e2f2a' ? '#3f7d4e' : c, ...a); try { f(); } finally { wear = w; } };
const BLUE = '#1f4f86';
function piece(s) { // the letters are painted on card so a hand can move them; marks change with the line they stand on
  if (pc[s]) return pc[s]; const was = g, z = L.z, w = wordW(s) * z, c = cvs(w + 24, 142 * z + 46 * z + 8, SC), se = s[0] === 'S'; g.translate(6, 142 * z); g.scale(z, z); reseed(5);
  word(s, { face: se ? '#a3281f' : BLUE, shade: se ? T.black : T.black, throw: [6, 6], hi: lt(se ? T.red : T.blue, .3) }); rough(c, SC, .9); use(was); return pc[s] = { c, w, ox: 6, oy: 142 * z };
}
const aKey = () => (WHO[st.who].v === O ? 'O' : 'E.') + ['\\', '', '/'][st.a], bKey = () => 'S.E' + ['', '', '/'][st.b];
const aW = () => 78 * L.z, bW = () => wordW('S.E/') * L.z, gap = () => st.bx - st.ax - aW();
const right = () => st.a === 1 && st.b === 2, apart = () => gap() > 40;

function words() {
  if (!st.who) return ['That depends on who did it for you.', 'Touch one of them.'];
  if (st.b === 1) return [`Down there it is only ${SE1}, to do.`, 'Nobody has been thanked.'];
  if (st.a !== 1) return ['That is some other tune.', 'With no mark, ' + WHO[st.who].v + ' keeps to the middle.'];
  if (st.slid && st.fixed) return ['The mark leans up. So does the voice.', WHO[st.who].v + ' has none and keeps to the middle.'];
  if (apart()) return ['That is all it says: you did well.', st.slid ? 'Push the two together again.' : `Slide ${SE} down a line.`];
  return WHO[st.who].t;
}
let said = '';
function write() { const was = g, t = words(); if (t.join() === said) return; said = t.join(); sayEl.textContent = (st.who && right() ? WHO[st.who].v + ' ' + SE + '. ' : '') + t.join(' '); const [, , z, l] = L.say; sayC = cvs(L.wide ? 440 : 356, l * 2 + 16, SC); reseed(3); t.forEach((s, i) => handText(s, 2, 18 + i * l, Math.min(z, z * (L.wide ? 408 : 330) / handW(s, z)), T.black, 2)); use(was); }

// ---- the drawing that changes ---------------------------------------------------
function arrow(d, w = 3) { const F = flat(d); line(d, T.black, w, { t0: .5, t1: .8 }); const e = F[F.length - 1], p = F[Math.max(0, F.length - 5)], a = Math.atan2(e[1] - p[1], e[0] - p[0]); for (const q of [2.5, -2.6]) line([[e[0] + Math.cos(a + q) * 10, e[1] + Math.sin(a + q) * 10], [e[0] + Math.cos(a + q) * 4, e[1] + Math.sin(a + q) * 5], [e[0], e[1]]], T.black, w, { t0: .6, t1: .8 }); }
function red(d, ends) { const F = flat(d); stroke(d, T.red, 5, { dry: .1 }); for (const [e, p] of ends > 1 ? [[F[0], F[2]], [F[F.length - 1], F[F.length - 3]]] : [[F[F.length - 1], F[F.length - 3]]]) { const a = Math.atan2(e[1] - p[1], e[0] - p[0]), c = Math.cos(a), s = Math.sin(a); paint([[e[0] + c * 9, e[1] + s * 9, 1], [e[0] - s * 7, e[1] + c * 7, 1], [e[0] + s * 7, e[1] - c * 7, 1]], T.red, { coat: 0 }); } }
const TO = { friend: [[4, -505], [122, -470]], gran: [[14, -738], [150, -486]], many: [[-215, -700], [120, -880]], wideMany: [[0, 0], [-300, -812]] };
const spot = (n, i) => [L.px[n === 'wideMany' ? 'many' : n] + TO[n][i][0] * L.s * (/any/.test(n) ? 1 : -flip(n)), L.foot + TO[n][i][1] * L.s];
function draw(now = 0) {
  raf = 0; use(cv.getContext('2d')); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); g.setTransform(SC, 0, 0, SC, 0, 0); reseed(21); let more = false;
  const put = (p, x, y) => g.drawImage(p.c, x, y, p.c.width / SC, p.c.height / SC);
  if (st.who && right() && apart()) arrows(true);
  for (const n of ['many', 'gran', 'friend']) { const p = spr[n], t = now - st.nod, on = n === st.who && t < 560 && !still; g.save(); g.translate(L.px[n], L.foot); if (on) { more = true; g.rotate([.03, -.018, .012, 0][Math.min(3, t / 140 | 0)] * (n === 'gran' ? 1 : -1)); } put(p, -p.x, -p.y); g.restore(); }
  g.drawImage(sayC, L.say[0] - 2, L.say[1] - 18, sayC.width / SC, sayC.height / SC);
  const ease = (v, t) => Math.abs(v - t) < .4 ? t : (more = true, v + (t - v) * (still ? 1 : .34));
  if (!drag) { st.ay = ease(st.ay, L.line[st.a]); st.by = ease(st.by, L.line[st.b]); }
  const pb = piece(bKey());
  if (!st.who) at(L.x0 + 12, L.line[1], L.z, 0, () => { // not decided yet: the two it could be, chalked in small and unpainted
    const c = mix(T.blue, T.yellow, .12), k = (d, w) => { line(d, c, w, { closed: 1, t0: .8, t1: .7 }); at(rr(-1.5, 1.5), rr(-1.5, 1.5), 1, 0, () => line(d, c, w * .5, { closed: 1, t0: .5, t1: .5 })); };
    at(-14, 0, .56, 0, () => { k(GL.O[1], 4.4); k(GL.O[2], 3.8); }); at(42, 0, .56, 0, () => { k(GL.E[1], 4.4); k('25,28 29,19 38,15 47,19 50,28 45,37 37,40 28,37', 4); }); });
  else { // the voice: one loaded brush along the lines the letters stand on, climbing between them
    const x = st.ax - 9, X = st.ax + aW() * .8, Y = Math.max(X + 12, st.bx + 14), e = st.bx + bW() + 10, y = st.ay + 4, h = st.by + 4, F = [[x, y + 1], [(x + X) / 2, y - 1]]; for (let i = 0; i <= 8; i++) { const u = i / 8; F.push([X + (Y - X) * u, y + (h - y) * u * u * (3 - 2 * u)]); } F.push([(Y + e) / 2, h - 1], [e, h + 1]); stroke(F, mix(T.green, T.yellow, .18), 9, { dry: .14, hair: .9 });
    const p = piece(aKey()), w = Math.min(1, st.wipe); if (w < 1) { more = true; st.wipe += .09; } g.save(); if (drag && drag.a) { g.translate(st.ax, st.ay); g.rotate(-.035); g.translate(-st.ax, -st.ay); } g.beginPath(); g.rect(st.ax - 8, 0, (aW() + 20) * w, L.H); g.clip(); put(p, st.ax - p.ox, st.ay - p.oy); g.restore();
  }
  g.save(); if (drag && !drag.a) { g.translate(st.bx, st.by); g.rotate(.025); g.translate(-st.bx, -st.by); } put(pb, st.bx - pb.ox, st.by - pb.oy); g.restore();
  if (st.trail >= 0) { // the recorded voice, inked over the letters as it is heard
    const a = playing && playing === el[ONE] ? playing.currentTime : 9; if (a < .62) more = true; let q = []; const sx = [st.ax + 4, st.bx + 4], sw = [aW() - 8, bW() - 14], u = (L.line[1] - L.line[2]) / 3, seg = (P, i) => { if (P.length > 1) line(P.map(([t, h]) => [sx[i] + (t - (i ? .4 : .14)) / (i ? .16 : .14) * sw[i], L.line[1] + 4 - h * u]), T.white, 4, { t0: .6, t1: .4 }); };
    let i = 0; for (const v of VOICE) { if (!v) { seg(q, 0); q = []; i = 1; } else if (v[0] <= a) q.push(v); } seg(q, i); if (a > .62) { const x = st.bx + bW() - 8, y = L.line[1] - 1.7 * u + 4; line([[x, y], [x + 7, y + 3], [x + 14, y + 12]], T.black, 1.8); handText("the voice", Math.min(x - 24, L.x1 - 84), y + 28, .86, T.black, 1.8); }
  }
  if (st.who && right() && apart()) arrows();
  else if (st.who && !st.pulled && !drag && st.wipe >= 1) { const x = st.bx + bW() + 8, y = L.line[2] - 30; red([[x, y], [x + 12, y - 1], [x + 24, y]], 1); handText('pull', x - 1, y - 12, .95, T.black, 2); }
  if (st.who && apart() && !st.slid && !drag) { const x = st.bx - 14, y = L.line[2] - 34; red([[x, y], [x + 1, y + 13], [x, y + 26]], 1); }
  if (more) raf = requestAnimationFrame(draw);
}
function arrows(under) {
  const w = WHO[st.who], n = st.who, [tx, ty] = spot(n, 0), [ux, uy] = spot(L.wide && n === 'many' ? 'wideMany' : n, 1), y0 = st.ay + 40 * L.z + 16, ax = st.ax + aW() * .5, bx = st.bx + bW() * .3, yb = st.by + 40 * L.z + 16;
  if (L.wide) { const y = L.line[0] + 14, e = L.px[n] + [-26, -44, -83][['friend', 'gran', 'many'].indexOf(n)] * L.s / .4, x = st.bx + bW() + 8, t = st.by - 50; // one runs along the wall behind whoever is in the way, the other goes over their heads
    if (under) { arrow([[ax, st.ay + 36 * L.z + 4], [ax + 8, y - 4], [ax + 60, y], [(ax + e) / 2, y + 2], [e, y]]); handText(w.you, ax + 24, y - 7, 1.15, T.black, 2); }
    else { arrow(n === 'many' ? [[x, t], [(x + ux) / 2, (t + uy) / 2 - 12], [ux - 6, uy + 4]] : [[x, t], [(x + ux) / 2, Math.min(t, uy) - 22], [ux - 8, uy - 24], [ux, uy - 6]]); handText('did well', x + (n === 'many' ? -14 : 2), n === 'many' ? t - 66 : t - 32, 1.15, T.black, 2); } return; }
  if (under) return;
  const mid = L.foot - 858 * L.s - 16, ml = L.px.many - 300 * L.s; // just above the mattress; its left end
  const you = (x, y) => handText(w.you, x, y, 1.15, T.black, 2), did = (x, y) => handText('did well', x, y, 1.15, T.black, 2);
  if (n === 'friend') { arrow([[ax - 6, y0], [ax - 18, (y0 + ty) / 2], [tx, ty - 6]]); you(ax + 2, y0 + 26); arrow([[bx, yb], [bx - 8, mid - 18], [bx - 50, mid], [ux + 50, mid + 26], [ux + 8, uy - 8]]); did(bx + 8, yb + 24); }
  else if (n === 'gran') { arrow([[ax + 4, y0], [ax + 14, y0 + 30], [tx - 26, ty - 34], [tx - 4, ty - 4]]); you(ax + 26, y0 + 20); arrow([[bx, yb], [bx - 14, mid - 24], [ml + 30, mid - 6], [ml - 7, mid + 34], [ml - 6, uy - 40], [ux - 8, uy - 10]]); did(bx + 8, yb + 24); }
  else { arrow([[ax + 4, y0], [ax + 14, y0 + 40], [(ax + tx) / 2, ty - 18], [tx - 12, ty]]); you(ax + 26, y0 + 20); arrow([[bx, yb], [bx - 4, (yb + uy) / 2], [ux - 34, uy - 8]]); did(bx + 8, yb + 24); }
}
const go = () => { if (!raf) raf = requestAnimationFrame(draw); };

// ---- hands ----------------------------------------------------------------------
const say = () => { // the whole word: recorded for a friend; for elders the recorded cut
  if (st.who === 'friend') { const a = clip(ONE); st.trail = 1; if (a) a.onseeked = go; } else { st.trail = -1; sayElder(); } };
function home() { st.ax = L.x0 + 12; st.bx = st.ax + aW() + 22; }
function pick(n) { st.who = n; st.a = 1; st.b = 2; home(); st.ay = L.line[1]; st.by = L.line[2]; st.wipe = still ? 1 : 0; st.nod = performance.now(); st.trail = -1; st.fixed = 0; say(); hitboxes(); write(); go(); for (const k in WHO) bp[k].setAttribute('aria-pressed', k === n); }
let drag = null;
const bp = {}; for (const n of ['friend', 'gran', 'many']) bp[n] = $(n, b => { b.setAttribute('aria-label', WHO[n].alt); b.setAttribute('aria-pressed', 'false'); b.onclick = () => pick(n); });
const settle = (was, wasA, wasB, a) => {
  const nowApart = apart(); if (nowApart) st.pulled = 1; if (st.b === 1) st.slid = 1; if (st.a !== wasA || st.b !== wasB) { st.fixed = right() ? 1 : 0; st.trail = -1; if (st.b === 1 && wasB !== 1 && st.a === 1) clip('se1'); else if (right()) say(); else hum([st.a, st.b]); }
  else if (was && !nowApart) { home(); st.fixed = 0; if (right()) say(); } else if (nowApart && !was) { st.trail = -1; clip(a ? WHO[st.who].v + st.a : 'se' + st.b); }
  hitboxes(); write(); go(); };
const tap = a => { if (!st.who && a) return; if (st.who && right() && !apart()) say(); else { st.trail = -1; clip(a ? WHO[st.who].v + st.a : 'se' + st.b); } go(); };
const bx = {}; for (const a of [true, false]) bx[a] = $('piece', b => {
  b.onpointerdown = e => { if (a && !st.who) return; try { b.setPointerCapture(e.pointerId); } catch { } drag = { a, x: e.clientX, y: e.clientY, x0: a ? st.ax : st.bx, y0: a ? st.ay : st.by, moved: 0, was: apart(), wa: st.a, wb: st.b }; };
  b.onpointermove = e => { if (!drag || drag.a !== a) return; const k = vw() / L.W, dx = (e.clientX - drag.x) / k, dy = (e.clientY - drag.y) / k; if (!drag.moved && Math.hypot(dx, dy) < 6) return; if (!st.who) return; drag.moved = 1; st.trail = -1;
    const lo = a ? L.x0 - 14 : st.ax + aW() + 14, hi = a ? st.bx - aW() - 14 : L.x1 - bW() - 4; const x = Math.max(lo, Math.min(hi, drag.x0 + dx)), y = Math.max(L.line[2] - 6, Math.min(L.line[a ? 0 : 1] + 6, drag.y0 + dy)); let v = 0; L.line.forEach((l, i) => { if (Math.abs(l - y) < Math.abs(L.line[v] - y)) v = i; });
    if (a) { st.ax = x; st.ay = y; st.a = v; } else { st.bx = x; st.by = y; st.b = v; } write(); go(); };
  const end = () => { if (!drag || drag.a !== a) return; const d = drag; drag = null; if (!d.moved) tap(a); else settle(d.was, d.wa, d.wb, a); }; b.onpointerup = end; b.onpointercancel = end;
  b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); return tap(a); } if (!st.who || !/^Arrow/.test(e.key)) return; e.preventDefault(); const was = apart(), wa = st.a, wb = st.b;
    if (e.key === 'ArrowUp') a ? st.a = Math.min(2, st.a + 1) : st.b = 2; else if (e.key === 'ArrowDown') a ? st.a = Math.max(0, st.a - 1) : st.b = 1; else if ((e.key === 'ArrowRight') === !a) { st.ax = L.x0 - 10; st.bx = L.x1 - bW() - 6; } else home(); settle(was, wa, wb, a); };
});
function hitboxes() {
  const k = vw() / L.W, set = (b, x, y, w, h) => Object.assign(b.style, { left: x * k + 'px', top: y * k + 'px', width: w * k + 'px', height: h * k + 'px' });
  for (const n in bp) { const p = spr[n], c = n === 'many' ? 130 * L.s : 4; set(bp[n], L.px[n] - p.x + c, L.foot - p.y, p.x + p.r - c - 4, p.y + 14); }
  set(bx[true], st.ax - 10, L.line[st.a] - 100 * L.z, aW() + 20, 150 * L.z); set(bx[false], st.bx - 10, L.line[st.b] - 134 * L.z, bW() + 20, 180 * L.z); bx[true].hidden = !st.who;
  bx[true].setAttribute('aria-label', (st.who ? WHO[st.who].v : '') + ', the first piece. Arrow keys move it.'); bx[false].setAttribute('aria-label', SE + ', the second piece. Arrow keys move it.');
}
const first = firstWords(wallEl, [{ yo: ONE, en: 'to a friend', play: () => { clip(ONE); go(); } }, { yo: ELDER, en: 'to an elder, or a group', col: BLUE, play: () => { sayElder(); go(); } }]);
function build() {
  L = plan(); SC = Math.min(2, devicePixelRatio || 1) * L.k; cv.width = Math.round(L.W * SC); cv.height = Math.round(L.H * SC); pc = {}; said = ''; INK = () => T.black;
  wall(); folk(); home(); st.ay = L.line[st.a]; st.by = L.line[st.b]; write(); hitboxes(); draw(); L.wide ? first(262 * L.k, 134 * L.k, 180 * L.k) : first(L.say[0] * L.k, (L.line[0] - 3) * L.k, 340 * L.k);
}
let tm, iw = vw(); addEventListener('resize', () => { if (vw() === iw) return; clearTimeout(tm); tm = setTimeout(() => { iw = vw(); build(); }, 150); });
// ---- the written answer below the wall: a touch plays the word where it stands
for (const a of document.querySelectorAll('.start a[data-k]')) {
  const k = a.dataset.k; if (k === 'elder') { const b = Object.assign(document.createElement('button'), { type: 'button', lang: 'yo', textContent: a.textContent }); a.replaceWith(b); b.onclick = () => { st.trail = -1; sayElder(); go(); }; continue; }
  CLIP['text ' + k] = D[k].audio; a.onclick = e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); st.trail = -1; clip('text ' + k); go(); };
}
build(); document.documentElement.classList.add('painted'); if (vw() !== iw) { iw = vw(); build(); }
window.PAGE = { st, el, pick, get L() { return L; } }; window.DONE = Math.round(performance.now());
})().catch(e => { document.documentElement.classList.remove('js'); console.error(e); });
