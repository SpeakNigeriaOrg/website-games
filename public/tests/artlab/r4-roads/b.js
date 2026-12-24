// Sketch B. Tone roads. Mode: explore first (nothing is wrong), then practise.
// At every syllable the road parts by height: a flyover for a high tone, the level road for a mid one, an underpass for a low
// one. Low is on the left and high on the right, as on a keyboard, so the hand has one job: steer.
//   Toy    the keke hums, and its hum rises and sinks with the road. Three partings make a tune, and the tune is sung back.
//   Words  a word is said; drive its tune. The right height gives that syllable from the recording. Another height gives the
//          pitch that was driven, the word is said again, and the parting comes round once more.
import { Build, box, face, gl, rn, rg, pick, reseedK, umbrella } from './bkit.js';
import { open, boards, load, words, say, interface_, run, hand, log, Q, sfx, person, board, shade, wait, audio, voice, put, geo, solid, vehicle, look, clamp, mixN, smooth, ease, road, cam, tall, onScreen, scene as world3 } from './core.js';
import { row, tar, con, EARTH } from './world.js';
dropCells('heads', 'dish', 'sand', 'tyrehole', 'tyre', 'crack', 'bills', 'sackman', 'sweeper', 'washer', 'braid', 'drip');

const LINK = 21, SPLIT = 40, LEN = LINK + SPLIT, H = 4.7, LV = { low: -1, mid: 0, high: 1 }, NAME = ['low', 'mid', 'high'], OFF = [-4.1, 0, 4.1], HW = 1.78, ALL = 5.88, N = 4;
const hump = f => f <= 0 || f >= SPLIT ? 0 : f < 15 ? smooth(f / 15) : f > 25 ? smooth((SPLIT - f) / 15) : 1, rise = (lv, f) => LV[lv] * H * hump(f);
const wide = f => f < 9 ? mixN(ALL, 2.6, smooth(f / 8)) : mixN(2.6, ALL, smooth((f - 9) / 11)); // the road between partings
const COL = { low: T.blue, mid: T.white, high: T.yellow };
// ---- one stretch: a link, then the three roads. z runs from 0 to -LEN. Everything has depth here, so layers sit a finger apart
function stretch() {
  reseedK(41); const b = new Build(), up = new Build(), Y = { earth: 0, tar: .014, dry: .026, line: .036 }, st = 3, q = (x0, x1, f0, f1, y0, y1, col, cell = 'solid') => b.q([x0, y0, -f0], [x1, y0, -f0], [x1, y1, -f1], [x0, y1, -f1], cell, col);
  const strip = (x0, x1, f0, f1, y, col) => { for (let f = f0; f < f1 - .01; f += st) { const g = Math.min(f1, f + st), v = (k, x) => typeof x === 'function' ? x(k) : x; b.q([v(f, x0), y, -f], [v(f, x1), y, -f], [v(g, x1), y, -g], [v(g, x0), y, -g], 'solid', col); } };
  const mark = (x, f, l, w, col, y, cell = 'dry') => b.q([x - w / 2, y(f), -f], [x + w / 2, y(f), -f], [x + w / 2, y(f + l), -f - l], [x - w / 2, y(f + l), -f - l], cell, col, { rot: 1 });
  strip(-60, -ALL - .06, 0, LEN, 0, EARTH); strip(-ALL - .06, 60, 0, LINK, 0, EARTH); strip(-2.36, 60, LINK, LEN, 0, EARTH); // a gap is left for the underpass
  strip(f => -wide(f), wide, 0, LINK, Y.tar, tar);
  for (let i = 0; i < 26; i++) { const f = rg(0, LINK - 3); mark(rg(-.85, .85) * wide(f + 1), f, rg(1.5, 3), rg(.3, .8), pick([lt(tar, .12), dk(tar, .12), mix(tar, EARTH, .2)]), () => Y.dry); } for (let i = 0; i < 60; i++) mark(rg(6.4, 9) * (i % 2 ? 1 : -1), rg(0, LEN - 3), rg(1.5, 3), rg(.3, .8), pick([lt(EARTH, .2), dk(EARTH, .1)]), () => .012);
  for (const s of [-1, 1]) for (let f = 0; f < LINK; f += 1.5) b.q([s * wide(f), .04, -f], [s * (wide(f) + .25), .04, -f], [s * (wide(f + 1.5) + .25), .04, -f - 1.5], [s * wide(f + 1.5), .04, -f - 1.5], 'solid', con);
  for (const [i, k] of NAME.entries()) { const o = OFF[i], y = f => rise(k, f - LINK); // a deck that climbs, stays or sinks
    for (let f = LINK; f < LEN - .01; f += 2) b.q([o - HW, y(f) + Y.tar, -f], [o + HW, y(f) + Y.tar, -f], [o + HW, y(f + 2) + Y.tar, -f - 2], [o - HW, y(f + 2) + Y.tar, -f - 2], 'solid', k === 'high' ? lt(tar, .12) : k === 'low' ? dk(tar, .12) : tar);
    for (let i2 = 0; i2 < 22; i2++) mark(o + rg(-1.4, 1.4), LINK + rg(0, SPLIT - 3), rg(1.2, 2.4), rg(.3, .7), pick([lt(tar, .16), dk(tar, .1)]), f => y(f) + Y.dry + .012); for (let f = LINK + 1; f < LEN - 2; f += 3) mark(o, f, 1.4, .16, k === 'mid' ? lt(tar, .5) : lt(COL[k], .15), f2 => y(f2) + Y.line + .015, 'brush');
    for (let f = LINK - 9; f < LINK; f += 2) mark(o * smooth((f - LINK + 13) / 13), f, 1.1, .2, lt(COL[k], .1), () => Y.line, 'brush'); }
  // the low road's walls, and a bridge of people over the deep part
  const lw = lt(mix(T.blue, T.grey, .35), .35); for (const [x, s] of [[OFF[0] - HW, 1], [OFF[0] + HW, -1]]) for (let f = LINK; f < LEN - .01; f += 2) { const a = rise('low', f - LINK), c = rise('low', f + 2 - LINK); if (a > -.02 && c > -.02) continue; const w = (y0, y1, y2, y3, col, d = 0, cell = 'solid') => b.q([x + s * d, y0, -f], [x + s * d, y1, -f - 2], [x + s * d, y2, -f - 2], [x + s * d, y3, -f], cell, col, { t: s > 0 ? 0 : .3 }); w(a, c, 0, 0, lw, 0, 'plaster'); w(Math.max(a, -.55), Math.max(c, -.55), 0, 0, T.blue, .015); w(Math.max(a, -.62), Math.max(c, -.62), Math.max(c, -.55), Math.max(a, -.55), T.black, .02); }
  for (const x of [OFF[0] - HW - .1, OFF[0] + HW + .1]) for (let f = LINK + 1; f < LEN - 2; f += 2) { b.q([x - .1, .3, -f], [x + .1, .3, -f], [x + .1, .3, -f - 2], [x - .1, .3, -f - 2], 'solid', lt(T.blue, .3)); for (const s of [-1, 1]) b.q([x + s * .1, 0, -f], [x + s * .1, 0, -f - 2], [x + s * .1, .3, -f - 2], [x + s * .1, .3, -f], 'solid', T.blue, { t: s < 0 ? .25 : 0 }); }
  { const x0 = OFF[0] - HW - .2, x1 = OFF[0] + HW + .2, f0 = LINK + 17, f1 = f0 + 6; b.q([x0, .06, -f0], [x1, .06, -f0], [x1, .06, -f1], [x0, .06, -f1], 'solid', con); b.q([x0, -.5, -f0], [x1, -.5, -f0], [x1, -.5, -f1], [x0, -.5, -f1], 'solid', dk(T.blue, .6)); for (const f of [f0, f1]) { const F = face(b, x0, 0, -f, 'z'); F.wall(0, -.55, x1 - x0, .65, T.blue, { t: 0 }); F.ln(0, -.55, x1 - x0, -.55, .07); F.ln(0, .1, x1 - x0, .1, .05); F.put('rail', 0, .1, (x1 - x0) / 2, .8, { t: 0 }); F.put('rail', (x1 - x0) / 2, .1, (x1 - x0) / 2, .8, { t: 0 }); } }
  // the high road: deck edge, parapets, legs
  const o = OFF[2]; for (let f = LINK; f < LEN - .01; f += 2) { const a = rise('high', f - LINK), c = rise('high', f + 2 - LINK); for (const s of [-1, 1]) { const x = o + s * HW, wl = (d, y0, y1, col, t) => b.q([x + d, a + y0, -f], [x + d, c + y0, -f - 2], [x + d, c + y1, -f - 2], [x + d, a + y1, -f], 'solid', col, { t }); if (a + c > .1) { wl(s * .14, -.45, .62, T.yellow, s < 0 ? .22 : .05); wl(0, 0, .62, lt(T.yellow, .25), s < 0 ? .02 : .2); wl(s * .15, -.45, -.37, T.black, 0); wl(s * .15, .1, .17, T.red, 0); b.q([x, a + .62, -f], [x + s * .14, a + .62, -f], [x + s * .14, c + .62, -f - 2], [x, c + .62, -f - 2], 'solid', lt(T.yellow, .5)); const lo = Math.max(0, a - .45), lo2 = Math.max(0, c - .45); if (a < 2.1 || c < 2.1) b.q([x + s * .1, 0, -f], [x + s * .1, 0, -f - 2], [x + s * .1, lo2, -f - 2], [x + s * .1, lo, -f], 'plaster', lt(con, .3), { t: s < 0 ? .16 : 0 }); } } if (a + c > .5) b.q([o - HW, a - .45, -f], [o + HW, a - .45, -f], [o + HW, c - .45, -f - 2], [o - HW, c - .45, -f - 2], 'solid', dk(con, .5)); }
  for (const f of [11, 16, 21, 26, 30]) { const y = rise('high', f) - .45; box(b, o - 1.0, o + 1.0, 0, y, -LINK - f - .4, -LINK - f + .4, lt(con, .35), { all: 1, line: .05 }); box(b, o - 1.5, o + 1.5, y - .4, y, -LINK - f - .5, -LINK - f + .5, lt(con, .2), { all: 1, line: .05 }); }
  // over each mouth, the shape of its road
  for (const [i, k] of NAME.entries()) { const F = face(up, OFF[i] - 1.6, 0, -LINK - .5, 'z'), Y0 = 3.5, s = LV[k], c = k === 'mid' ? T.grey : COL[k]; for (const u of [-.12, 3.12]) F.put('solid', u, 0, .2, Y0 + 2.3, { tint: dk(T.earth, .5), t: 0, d: 0 }); F.put('solid', -.12, Y0 - .12, 3.44, 2.44, { tint: T.black, t: 0, d: .03 }); F.put('plaster', 0, Y0, 3.2, 2.2, { tint: c, t: 0, d: .05 }); const m = Y0 + 1.1, r = s * .62; for (const [w, col, d] of [[.62, T.black, .07], [.4, T.white, .09]]) F.b.q(F.at(.5 - (w - .4) / 2, m - r - w / 2, d), F.at(2.7 + (w - .4) / 2, m + r - w / 2, d), F.at(2.7 + (w - .4) / 2, m + r + w / 2, d), F.at(.5 - (w - .4) / 2, m - r + w / 2, d), 'solid', col); }
  return [b, up];
}
// ---- the hum: one held note that goes where the road goes. Middle is the level road
let osc, o2, og, lp; const BASE = 196, SEMI = 5; const hz = y => BASE * 2 ** (y / H * SEMI / 12);
function hum(y, on) { const x = audio.ctx; if (!osc) { osc = x.createOscillator(); o2 = x.createOscillator(); og = x.createGain(); lp = x.createBiquadFilter(); const g2 = x.createGain(); osc.type = 'triangle'; o2.type = 'sine'; g2.gain.value = .35; lp.type = 'lowpass'; lp.frequency.value = 1400; og.gain.value = 0; osc.connect(og); o2.connect(g2).connect(og); og.connect(lp).connect(audio.bus.sfx); osc.start(); o2.start(); } const t = x.currentTime; osc.frequency.setTargetAtTime(hz(y), t, .03); o2.frequency.setTargetAtTime(hz(y) * 2, t, .03); og.gain.setTargetAtTime(on ? .3 : 0, t, on ? .05 : .09); }
function note(lv, at, len = .36) { const x = audio.ctx, o = x.createOscillator(), p = x.createOscillator(), g = x.createGain(), g2 = x.createGain(), f = hz(LV[lv] * H), t = x.currentTime + at; o.type = 'triangle'; p.type = 'sine'; g2.gain.value = .4; o.frequency.value = f; p.frequency.value = f * 2; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.42, t + .03); g.gain.setValueAtTime(.42, t + len * .7); g.gain.exponentialRampToValueAtTime(.001, t + len + .1); o.connect(g); p.connect(g2).connect(g); g.connect(audio.bus.sfx); for (const n of [o, p]) { n.start(t); n.stop(t + len + .15); } }
// ---- the tune so far, drawn at the top as it was driven
const cv = document.getElementById('tune'), g2 = cv.getContext('2d'); cv.width = 352; cv.height = 192; let bounce = [];
function drawTune(list, n) { g2.setTransform(2, 0, 0, 2, 0, 0); g2.clearRect(0, 0, 176, 96); const X = i => 88 + (i - (n - 1) / 2) * 50, Yy = k => 48 - LV[k] * 28, now = performance.now(); g2.lineWidth = 7; g2.strokeStyle = '#211c1b'; g2.lineCap = g2.lineJoin = 'round'; g2.beginPath(); list.forEach((k, i) => i ? g2.lineTo(X(i), Yy(k)) : g2.moveTo(X(i), Yy(k))); g2.stroke(); for (let i = 0; i < n; i++) { const k = list[i], s = 1 + .5 * Math.max(0, 1 - Math.abs(now - (bounce[i] || 0)) / 200); g2.beginPath(); g2.arc(X(i), k ? Yy(k) : 48, (k ? 13 : 6) * s, 0, 7); g2.fillStyle = k ? COL[k] : '#ece4d0'; g2.lineWidth = 4; g2.fill(); g2.stroke(); } }

// ---- the ride
const LIST = ['keke_bicycle', 'aja_dog', 'oka_grain', 'egbon_older_sibling', 'erin_elephant', 'alejo_guest', 'kekere_small', 'jokoo_sit', 'yara_room', 'idana_cooking'];
const S = { s: 4, x: 0, vx: 0, y: 0, vy: 0, v: 0, vT: 0, lane: null, block: 0, t: 0, cy: 0, pitch: 0, dist: 0, hop: 0 }; let go = 0;
const G = { mode: Q.has('words') ? 'word' : 'toy', route: [], rounds: 0, w: null, k: -1, i: 0, miss: 0, first: 1, done: 0, played: 0, ok: null };
const tones = w => w.tone.perSyllable.map(s => s.written), card = document.getElementById('card');
function nextWord() { G.k = (G.k + 1) % LIST.length; G.w = words[LIST[G.k]]; G.i = 0; G.miss = 0; G.first = G.k ? 1 : 0; G.route = []; card.style.display = 'block'; card.style.backgroundImage = `url(${G.w.image})`; audio.preload([G.w.url, ...G.w.syllables.map(s => s.url)]); }
const guide = () => G.mode === 'word' && (G.k === 0 || G.miss >= 2) ? tones(G.w)[G.i] : null; // the first word is shown, and so is a third try
function singBack() { const r = [...G.route]; r.forEach((k, i) => { note(k, .12 + i * .46); bounce[i] = performance.now() + 120 + i * 460 + 100; }); log('sung back', { route: r }); setTimeout(() => { if (G.mode === 'toy' && G.route.length === 0) G.shown = null; }, 2300); }
function commit() {
  let i = 0; OFF.forEach((o, j) => { if (Math.abs(o - S.x) < Math.abs(OFF[i] - S.x)) i = j; }); S.lane = i; S.vT = 13.5; S.x -= OFF[i]; hand.u *= .25; const k = NAME[i]; G.played = 0; if (k === 'low') sfx.whoosh(); else if (k === 'high') sfx._noise(.3, .12, 600, 2600);
  if (G.mode === 'toy') { G.route.push(k); G.shown = [...G.route]; log('commit', { got: k, n: 3, mode: 'toy' }); } else { const want = tones(G.w)[G.i]; G.ok = k === want; log('commit', { got: k, want, right: G.ok, n: 3, tries: G.miss, mode: 'word', word: G.w.id, guided: !!guide(), sight: S.sight }); if (!G.ok) { G.wrong = k; G.miss++; } } S.sight = null;
}
async function crest() { // the top of the flyover, the bottom of the underpass: where the syllable is
  G.played = 1; if (G.mode === 'toy') return; if (G.ok) { const s = G.w.syllables[G.i]; G.route.push(NAME[S.lane]); bounce[G.route.length - 1] = performance.now() + 60; const w = G.w, last = G.i === w.syllables.length - 1; if (await say(s.url, 'syllable') && last) { S.hop = 1; sfx.pop(); say(w.url, 'whole word'); w.syllables.forEach((_, i) => { bounce[i] = performance.now() + 120 + i * 220; }); } }
}
function leave() { // the roads join again
  const i = S.lane; S.x += OFF[i]; hand.u = clamp(S.x / (ALL - .85), -1, 1) * .45; S.lane = null; S.s -= LEN; S.block++;
  if (G.mode === 'toy') { if (G.route.length === 3) { singBack(); G.route = []; if (++G.rounds >= 2 && !Q.has('toy')) setTimeout(() => { G.mode = 'word'; nextWord(); say(G.w.url, 'word'); }, 1700); } return; }
  if (G.ok) { G.i++; G.miss = 0; if (G.i >= G.w.syllables.length) { G.done++; nextWord(); say(G.w.url, 'word'); S.vT = 10.5; return; } } say(G.w.url, G.ok ? 'word, next syllable' : 'word again after a miss');
}
function step(dt) {
  S.t += dt; const f = S.s - LINK, sl = S.lane === null ? 0 : (rise(NAME[S.lane], f + .5) - rise(NAME[S.lane], f - .5)); S.v += clamp(S.vT - S.v - sl * 9, -14 * dt, 12 * dt); S.s += S.v * dt; S.dist += S.v * dt; // heavy uphill, quick down
  if (S.lane === null && S.s >= LINK) commit(); if (S.lane !== null && !G.played && S.s >= LINK + 12) crest(); if (S.s >= LEN) leave();
  const hw = S.lane === null ? wide(S.s) - .85 : HW - .8, to = hand.u * hw, dx = (to - S.x) * ease(6.4, dt); S.x = clamp(S.x + dx, -hw, hw); S.vx = mixN(S.vx, dt ? dx / dt : 0, .4);
  const y = S.lane === null ? 0 : rise(NAME[S.lane], S.s - LINK), vr = sl * S.v; S.vy += ((y - S.y) * 210 - (S.vy - vr) * 13) * dt; S.y += S.vy * dt; if (S.y < y - .02) { S.y = mixN(S.y, y, .5); } // springs: it floats a little over the crest and settles at the bottom
  S.cy += (S.y - S.cy) * ease(7, dt); S.pitch += (Math.atan(sl) - S.pitch) * ease(9, dt); S.hop = Math.max(0, S.hop - dt * 2);
  const humming = go && S.lane !== null && S.s < LEN - 7 && (G.mode === 'toy' || !G.ok || !G.played); hum(y, humming && !(G.mode === 'word' && voice.on)); road(S.v, clamp(-y / H));
  const h = S.lane === null ? LINK - S.s : LEN - S.s + LINK; if (S.sight == null && (S.lane === null || S.s > LEN - 26)) { const zz = -LINK - .5 + S.s - (S.lane === null ? 0 : LEN), p = OFF.map(o => onScreen(o, 4.9, zz, 3.2)); if (p.every(q => q && q.w > 40 && q.x > 10 && q.x < innerWidth - 10)) S.sight = +(h / Math.max(1, S.v)).toFixed(2); }
}
let blocks = [], rows = [], me; const KIDS = [['boy', -5.4, LINK + 19], ['student', -3.4, LINK + 21], ['mum', -7.2, 14], ['father', 7.4, 20], ['trader', -7.5, 34], ['agbada', 7.6, 6], ['pairback', -7.1, 52], ['tray', 7.9, 57]];
function draw(dt) {
  const off = OFF[S.lane ?? 1] * (S.lane === null ? 0 : 1), X = off + S.x, s = S.s; look(X * (S.lane === null ? .8 : 1) - (S.lane === null ? 0 : S.x * .4), S.cy, 0, 0, { back: S.v * .05 + (S.lane === null ? 1.6 * smooth((s - 6) / 14) : 0), pitch: S.pitch * (S.pitch > 0 ? .24 : .5), yaw: -S.vx * .006, up: S.cy < -1 ? -.35 : S.cy > 1 ? .35 : 0 });
  { const bk = cam.position.z, g = S.lane === null ? 0 : rise(NAME[S.lane], s - LINK - bk), low = g + 1.7; if (cam.position.y < low) { cam.position.y = low; cam.updateMatrixWorld(); } } // going down, the road behind us is still high: keep the eye above it
  blocks.forEach((m, i) => { let z = i * LEN + s - 0; let r = i * LEN - s; while (r < -LEN - 10) r += LEN * N; while (r > LEN * (N - 1) - 10) r -= LEN * N; for (const q of m) q.position.z = -r; const mine = S.lane !== null && r < 1 && r > -LEN; m[1].position.y = mine ? Math.min(30, (S.over = (S.over || 0) + (S.s - LINK) * .055 * dt * 60)) : 0; }); if (S.lane === null) S.over = 0; rows.forEach(({ m, i }) => { const L = 26 * 6, p = S.block * LEN + s; let r = (i * 26 - p) % L; if (r < -36) r += L; m.position.z = -r; });
  me.position.set(X, S.y + Math.abs(Math.sin(S.hop * 6)) * S.hop * .35 + Math.abs(Math.sin(S.dist * 1.9)) * .012, 0); me.rotation.set(S.pitch, -S.vx * .05, S.vx * .014); const gy = S.lane === null ? 0 : rise(NAME[S.lane], S.s - LINK); if (Math.abs(S.pitch) < .1) shade(X + .1, gy + .07, 0, 2, 3.2); else for (const d of [1.3, .65, 0, -.65, -1.3]) shade(X + .1, (S.lane === null ? 0 : rise(NAME[S.lane], S.s - LINK - d)) + .12, d, 2, 1.7);
  for (let b = 0; b < 2; b++) for (const [i, [cell, x, f]] of KIDS.entries()) { const r = f - s + b * LEN; if (r > -5 && r < 70) person({ cell, ph: i, walk: i > 1 && i % 2, hop: i < 2 && r < 26 ? Math.abs(Math.sin(S.t * 7 + i)) * .2 : 0 }, x, i < 2 ? .08 : 0, -r, 0, S.t); }
  const g = guide(); if (g && S.lane === null) { const i = NAME.indexOf(g), r = LINK - s + 2.4; person({ cell: 'boy', hop: Math.abs(Math.sin(S.t * 6)) * .5 }, OFF[i] + (i ? 1.2 : -1.2), .02, -r + 3, 0, S.t); board('star', OFF[i], 5.95 + Math.sin(S.t * 6) * .12, -r + 2.2, { w: 1.1, yaw: 0, rot: S.t }); }
  drawTune(G.mode === 'toy' ? (G.shown || G.route) : G.route, G.mode === 'toy' ? 3 : G.w?.syllables.length || 2);
}
animalCells(); dropCells('dog', 'dogZ', 'chicken', 'chickenZ', 'cow', 'cowZ', 'rabbit', 'rabbitZ', 'water', 'basin', 'bucket', 'moon', 'mat', 'puff', 'dun');
open(); boards(solid); const gb = stretch().map(b => geo(b)); for (let i = 0; i < N; i++) blocks.push(gb.map(q => put(q, solid))); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const m = put(geo(row(i, s)), solid); m.position.x = s * 3.5; rows.push({ m, i }); } me = put(geo(vehicle('keke', false)), solid);
await load(); LIST.forEach(id => { if (words[id].syllables.length !== tones(words[id]).length) throw Error(id); });
interface_({ onStart() { go = 1; S.vT = 13; if (G.mode === 'word') { nextWord(); say(G.w.url, 'word'); } }, replay() { if (G.mode === 'word') say(G.w.url, 'replay'); else if (G.shown) G.shown.forEach((k, i) => note(k, i * .4)); } });
Object.assign(window, { GAME: { S, G, get want() { return S.lane !== null ? null : { i: G.mode === 'toy' ? (S.block * 2 + (S.block / 3 | 0)) % 3 : NAME.indexOf(tones(G.w)[G.i]), n: 3, to: LINK - S.s, id: S.block }; }, get done() { return G.done; } } });
run(dt => { if (go) step(dt); }, draw);
