// Chicks, Come Home! Each hen in the henhouse has a word, and a sign with what it means. A chick runs in and says its word: touch its mother. First two hens, then three, then four;
// then the hens change places; and at the end it is going to rain, and four chicks come at once. A wrong hen says her own word, and then the chick says its word again.
//   ?words=12   the words of week 12 of the live classes (without it: week 3)     ?path=…&week=…  opened from the page of weekly games
import { createShell, sfx, finale, path, setPace, shuffle, reducedMotion } from '../engine/engine.js';
import { media } from '../engine/media.js';
import { say, hush, tape } from '../engine/clip.js';
import { bush } from '../artkit/props.js';
import { use, reseed, rr, R, line, paint, dk, INK2 } from '../artkit/core.js';
import { animalActor, bounds, paintFrame } from '../artkit/puppet.js';
import { brood, queue } from './rules.js';
setPace(1);

const Q = new URLSearchParams(location.search), $ = (id) => document.getElementById(id), cv = $('c'), x = cv.getContext('2d'), calm = reducedMotion(), ROOT = new URL('../', import.meta.url).href, TAU = Math.PI * 2, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const at = (f) => media(new URL(f, ROOT).href), nice = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), tip = (t) => { $('tip').textContent = t; $('tip').style.opacity = t ? 1 : 0; };

// ---- the yard, painted once for each size of screen
let W = 0, H = 0, k = 1, L = {}, scene = null;
function layout() {
  W = innerWidth; H = innerHeight; k = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * k); cv.height = Math.round(H * k); const low = H < 430, cols = low || W > H * 1.05 ? 4 : 2, rows = 4 / cols, top = low ? 56 : Math.max(150, H * .19), foot = low ? 78 : Math.min(170, H * .2), wide = Math.min(W - 20, cols * 250), g = 8, bw = (wide - g * (cols - 1)) / cols, bh = Math.min(290, (H - top - foot - g * (rows - 1)) / rows);
  const x0 = (W - wide) / 2, y0 = top + (H - top - foot - bh * rows - g * (rows - 1)) * .7, sign = Math.max(52, Math.min(76, bh * .3)); L = { low, foot, ground: H - foot, x0, y0, bw, bh, wide, sign, high: bh * rows + g * (rows - 1), box: (i) => [x0 + (i % cols) * (bw + g), y0 + Math.floor(i / cols) * (bh + g)] };
  scene = yard(); hens.forEach(seat); $('signs').style.setProperty('--s', sign + 'px');
}
function yard() {
  const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const b = c.getContext('2d'); b.scale(k, k); use(b); reseed(31); const gy = L.ground, s = b.createLinearGradient(0, 0, 0, gy); s.addColorStop(0, '#8fc9e4'); s.addColorStop(1, '#fbe9c0'); b.fillStyle = s; b.fillRect(0, 0, W, H);
  for (let i = 0, X = -10; X < W + 70; i++, X += 96) bush(X, gy - 8, 74 + (i % 3) * 14, 62 + (i % 2) * 26, i % 2 ? '#4f8a4c' : '#3f7a4a', { hi: '#8fb857' });
  R(-10, gy - 6, W + 20, H - gy + 20, '#c98a55', { dir: 1, bw: 16, coat: .6, k: 0 }); for (let i = 0; i < W / 9; i++) { const X = rr(0, W), y = gy + rr(4, H - gy); line([[X, y], [X + rr(-4, 4), y - rr(5, 13)]], i % 3 ? '#8a9a45' : '#a8763f', 2.2, { even: 1 }); }
  const { x0, y0, wide, high, bw, bh } = L, wood = '#a9683c', X = x0 - 9, w = wide + 18, r = L.low ? 26 : 44; for (const q of [X + 16, X + w - 30]) R(q, y0 + high, 14, Math.max(4, gy - y0 - high + 14), dk(wood, .25), { k: 0 });
  R(X, y0 - 8, w, high + 18, wood, { dir: 88, bw: 14, coat: .7, k: 0 }); for (let i = 0; i < 4; i++) { const [a, d] = L.box(i); R(a, d, bw, bh, '#5b3524', { dir: 1, bw: 12, coat: .5, k: 0 }); const g = b.createLinearGradient(0, d, 0, d + bh * .5); g.addColorStop(0, '#2a150dcc'); g.addColorStop(1, '#2a150d00'); b.fillStyle = g; b.fillRect(a, d, bw, bh * .5);
    const f = d + bh - L.sign - 4; for (let j = 0; j < bw / 2.6; j++) { const q = a + rr(6, bw - 6); line([[q, f + rr(-3, 10)], [q + rr(-17, 17), f + rr(-15, 4)]], ['#e9bf5c', '#d19d3b', '#f4d684'][j % 3], 2.6, { even: 1 }); } R(a, d + bh - 6, bw, 6, dk(wood, .3), { k: 0 }); }
  paint([[X - 16, y0 - 6, 1], [X + 14, y0 - r - 6, 1], [X + w - 14, y0 - r - 6, 1], [X + w + 16, y0 - 6, 1]], '#b5432f', { dir: 86, bw: 12, coat: .6 }); for (let i = 1; i < Math.round(w / 34); i++) { const u = i / Math.round(w / 34); line([[X + 14 + (w - 28) * u, y0 - r - 6], [X - 16 + (w + 32) * u, y0 - 6]], '#7e2a20', 2, { even: 1 }); } line([[X - 16, y0 - 6], [X + w + 16, y0 - 6]], INK2, 2.4, { even: 1 });
  return c;
}

// ---- hens and chicks
let hens = [], chicks = [], clock = 0, last = 0, dusk = 0, duskTo = 0, rain = 0; const REST = bounds(animalActor('hen').items()), HW = REST[2] - REST[0], HH = REST[3] - REST[1];
/** Her place, and her sign's */
function seat(h) { const [a, d] = L.box(h.box); h.s = Math.min((L.bw - 14) / HW, (L.bh - L.sign - 14) / HH, .85); h.to = [a + L.bw / 2, d + L.bh - L.sign - 2]; if (!h.at) h.at = [...h.to]; Object.assign(h.el.style, { left: a + 'px', top: d + 'px', width: L.bw + 'px', height: L.bh + 'px' }); h.r = Math.max(11, Math.min(18, L.bw * .085)); }
function hen(o, i) {
  const el = document.createElement('button'); el.type = 'button'; el.className = 'nest'; el.innerHTML = `<span class="sign"><img src="${at(o.image)}" alt=""><span><b lang="yo">${nice(o.yo)}</b><span>${nice(o.en)}</span></span></span>`; el.setAttribute('aria-label', `The hen with the sign: ${o.en}`); el.hidden = true; $('signs').append(el);
  const h = { o, el, box: i, a: animalActor('hen'), brood: 0, here: false }; el.onclick = () => touch(h); hens.push(h); seat(h); return h;
}
const chick = (h, i, n) => { const c = { h, x: -30, y: 0, i, n, ph: Math.random() * 9, glow: 0, r: L.low ? 21 : 27, flip: 1, hop: 0 }; chicks.push(c); return c; };
const spot = (c) => [W / 2 + (c.n > 1 ? c.r * 1.7 : 0) - c.i * c.r * 2.3, L.ground + L.foot * .56];
function drawChick(X, y, r, o = {}) {
  x.save(); x.translate(X, y); x.scale((o.flip ?? 1) * r / 20, r / 20); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = '#4a2c1d'; const step = o.run ? Math.sin(clock / 45) * 5 : 0;
  x.strokeStyle = '#d9792b'; x.lineWidth = 3; for (const d of [-1, 1]) { x.beginPath(); x.moveTo(d * 5, 14); x.lineTo(d * 5 + step * d, 23); x.lineTo(d * 5 + step * d + 5, 23); x.stroke(); }
  x.strokeStyle = '#8a5a1c'; x.lineWidth = 2; x.fillStyle = '#ffd84a'; x.beginPath(); x.moveTo(-17, -1); x.lineTo(-24, -7); x.lineTo(-19, 6); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.ellipse(-2, 4, 17, 13.5, 0, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.arc(8, -10, 11.5, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.ellipse(2, 0, 9, 7, 0, 0, TAU); x.fill();
  x.fillStyle = '#ffe98f'; x.beginPath(); x.ellipse(-6, -2, 8, 4, -.2, 0, TAU); x.fill(); x.fillStyle = '#f2b92e'; x.beginPath(); x.ellipse(-5, 5, 8.5, 6, .25 - (o.open ? .5 : 0), 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.moveTo(6, -21); x.lineTo(4, -27); x.moveTo(9, -21.500); x.lineTo(11, -27); x.stroke();
  x.fillStyle = '#e8772a'; const m = o.open ? 4 : 1; x.beginPath(); x.moveTo(18, -13); x.lineTo(27, -10 - m); x.lineTo(18, -9); x.closePath(); x.fill(); x.beginPath(); x.moveTo(18, -9); x.lineTo(25, -8 + m); x.lineTo(17, -5); x.closePath(); x.fill(); x.fillStyle = '#20140d'; x.beginPath(); x.arc(11, -12, 2.6, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(11.900, -13, 1, 0, TAU); x.fill(); x.restore();
}
function rings(X, y, r, g) { x.strokeStyle = '#7a3d12'; x.lineWidth = 3; for (const n of [0, 1, 2]) { x.globalAlpha = g * (.9 - n * .25); x.beginPath(); x.arc(X, y, r + n * 9 + (clock / 40 % 8), -.6, .6); x.stroke(); } x.globalAlpha = 1; }
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(50, t - last || 16); last = t; clock += dt; if (!scene) return; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(scene, 0, 0); x.setTransform(k, 0, 0, k, 0, 0); dusk += (duskTo - dusk) * (1 - Math.exp(-dt / 700));
  for (const h of hens) { if (!h.here) continue; for (const n of [0, 1]) h.at[n] += (h.to[n] - h.at[n]) * (calm ? 1 : 1 - Math.exp(-dt / 190)); h.a.step(calm ? 60000 : dt, clock); x.save(); x.translate(h.at[0] - (REST[0] + REST[2]) / 2 * h.s, h.at[1] - REST[3] * h.s); x.scale(h.s, h.s); paintFrame(x, h.a.items(), Math.min(3, Math.ceil(k * h.s * 5) / 5)); x.restore();
    for (let i = 0; i < h.brood; i++) { const n = Math.min(h.brood, 5), u = n < 2 ? .5 : (i % 5) / (n - 1); drawChick(h.at[0] + (u - .5) * (L.bw - h.r * 3.4), h.at[1] - h.r * .9 - (calm ? 0 : Math.max(0, Math.sin(clock / 260 + i * 2)) * 2), h.r, { flip: i % 2 ? -1 : 1 }); } }
  if (dusk > .01) { x.fillStyle = `rgba(38,48,84,${dusk * .32})`; x.fillRect(0, 0, W, H); }
  for (const c of chicks) { const [X, y] = c.goal ?? spot(c), dx = X - c.x, dy = y - c.y, far = Math.hypot(dx, dy), v = Math.min(far, dt * (c.goal ? .62 : .42) * Math.max(1, W / 700)); if (calm) { c.x = X; c.y = y; } else if (far > .5) { c.x += dx / far * v; c.y += dy / far * v; if (Math.abs(dx) > 3) c.flip = dx > 0 ? 1 : -1; } c.run = far > 2; if (!c.run) c.flip = 1; if (c.goal && far < 4) c.in = true; const up = c.run && !calm ? Math.abs(Math.sin(clock / 90)) * 6 : c.talks && !calm ? Math.abs(Math.sin(clock / 70)) * 3 : 0;
    x.fillStyle = '#00000022'; x.beginPath(); x.ellipse(c.x, c.y + c.r * 1.15, c.r, c.r * .24, 0, 0, TAU); x.fill(); drawChick(c.x, c.y - up, c.r, { flip: c.flip, run: c.run && !calm, open: c.talks }); if (c.talks) rings(c.x + c.r * 1.3, c.y - c.r * .5, c.r * .7, 1); }
  if (rain) { x.strokeStyle = '#e6f2ff'; x.lineWidth = 2; x.globalAlpha = .55; x.beginPath(); for (let i = 0; i < 90; i++) { const X = (i * 97.300 + clock * .06) % (W + 40) - 20, y = (i * 61.700 + clock * (calm ? 0 : .75)) % (H + 40) - 20; x.moveTo(X, y); x.lineTo(X - 4, y + 17); } x.stroke(); x.globalAlpha = 1; }
}

// ---- the afternoon
let DECK = [], stage = 'load', now = null, done = null, first = true, right = 0, all = 0, turn = 0; const G = (window.__game = { get stage() { return stage; }, get hens() { return hens.filter((h) => h.here).map((h) => ({ x: h.to[0], y: h.to[1] - 30, ok: h === now?.h, yo: h.o.yo, brood: h.brood })); }, get right() { return `${right}/${all}`; }, get words() { return DECK; } });
const may = (on) => hens.forEach((h) => h.el.classList.toggle('may', on && h.here));
const calls = (h) => say(h.o, (ms) => h.a.act('ask', null, Math.max(300, ms)));
async function peeps(c) { const heard = await say(c.h.o, () => { c.talks = true; }); c.talks = false; return heard; }
const settle = async (test, ms = 4000) => { const t0 = performance.now(); while (!test() && performance.now() - t0 < ms) await wait(40); };
/** A new hen moves in and says her word; her sign says what it means. */
async function meet(h) { h.here = true; stage = 'meet'; tip(hens.indexOf(h) ? 'Another hen! Listen to her word.' : 'Every hen has a word. Listen!'); h.el.hidden = false; h.el.classList.add('told'); sfx.whoosh(); h.a.act('pop'); await wait(650); await calls(h); await wait(450); await calls(h); await wait(700); h.el.classList.remove('told'); }
/** The chick at the front says its word until somebody has touched its mother. */
async function bring(c, words) {
  now = c; first = true; const id = ++turn; stage = 'come'; tip(words); sfx.tap(); await settle(() => !c.run && c.x > 0); await wait(120); let missed = 0; const home = new Promise((r) => { done = r; }); stage = 'choose'; may(true); $('again').hidden = false; peeps(c);
  touch = async (h) => { if (stage !== 'choose' || id !== turn) return; if (h === c.h) { stage = 'home'; may(false); $('again').hidden = true; h.el.classList.remove('hint'); hush(); c.talks = false; done(); return; }
    stage = 'wrong'; first = false; missed++; hush(); sfx.soft(); tip('She has another word. Listen.'); h.a.act('no:0'); await wait(420); h.el.classList.add('told'); await calls(h); await wait(350); h.el.classList.remove('told'); if (id !== turn) return; tip('And the chick says:'); await peeps(c); if (id !== turn) return; tip('Whose chick is it?'); if (missed > 1) { c.h.el.classList.add('hint'); c.h.a.act('perk'); } stage = 'choose'; };
  let quiet = performance.now(); again = () => { quiet = performance.now(); if (stage === 'choose') peeps(c); }; const nag = setInterval(() => { if (stage !== 'choose') quiet = performance.now(); else if (performance.now() - quiet > 5500) { quiet = performance.now(); peeps(c); } }, 300);
  await home; clearInterval(nag); all++; if (first) right++; const h = c.h; sfx.pop(); tip(''); c.goal = [h.to[0], h.to[1] - 12]; h.el.classList.add('told'); await settle(() => c.in, 2500); chicks = chicks.filter((q) => q !== c); h.brood++; h.a.act('joy'); sfx.cheer(); bar(); await wait(260); await say(h.o); await wait(420); h.el.classList.remove('told'); now = null;
}
let touch = () => {}, again = () => {}; const TOTAL = 13; let came = 0; const bar = () => { came++; draw(); }, draw = () => { shell.progressEl.innerHTML = `<b style="font:700 22px Andika,system-ui;background:#fff8ec;color:#2b2118;border-radius:16px;padding:2px 14px">🐥 ${came} / ${TOTAL}</b>`; shell.progressEl.setAttribute('aria-label', `${came} of ${TOTAL} chicks are home`); };
async function some(list, words) { for (const [i, q] of list.entries()) await bring(chick(hens[q], 0, 1), i ? '' : words); }
async function afternoon() {
  hens.forEach((h) => h.el.remove()); hens = []; chicks = []; rain = duskTo = dusk = 0; right = all = came = 0; draw(); $('again').hidden = true; shuffle([...DECK]).forEach(hen); await wait(300);
  await meet(hens[0]); await meet(hens[1]); await some(queue(2, 3, 1), 'Here is a chick. Touch its mother!');
  await meet(hens[2]); await some(queue(3, 3, 2), 'Whose chick is it?'); await meet(hens[3]); await some(queue(4, 3, 3), 'Whose chick is it?');
  stage = 'swap'; tip('Oh! The hens are changing places.'); const p = [1, 3, 0, 2]; hens.forEach((h) => { h.box = p[h.box]; h.a.act('pop'); seat(h); }); sfx.whoosh(); await wait(1500);
  duskTo = 1; sfx.drum(.6); const q = shuffle([0, 1, 2, 3]), line = q.map((h, i) => chick(hens[h], i, 4)); line.forEach((c) => { c.y = L.ground + L.foot * .56; c.x = -30 - c.i * 60; });
  for (const [i, c] of line.entries()) { await bring(c, i ? '' : 'It is going to rain! Quick, bring them all in!'); line.forEach((o) => { o.i = Math.max(0, o.i - 1); }); }
  stage = 'rain'; tip('Everybody is home, and everybody is dry.'); rain = 1; sfx._noise(2.4, .16, 5000, 1800); for (const h of hens) { h.a.act('joy'); await wait(160); } await wait(1900); stage = 'end'; tip('');
  const f = finale(`<p class="soon">${path.active && +Q.get('words') > +path.week && DECK.every((o) => o.own) ? 'You will hear these words in your next classes.' : 'The words of the four hens'}</p><div class="brood">${hens.map((h, i) => `<button type="button" data-i="${i}"><img src="${at(h.o.image)}" alt=""><span lang="yo">${nice(h.o.yo)}</span><small>${nice(h.o.en)}</small></button>`).join('')}</div>`, afternoon, { best: false }); f.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => say(hens[+b.dataset.i].o); });
}

const shell = createShell({ kit: false, onStart: async () => { await ready; afternoon(); } }); document.querySelector('.replay-btn')?.remove(); document.querySelector('.ear')?.remove();
const ready = fetch('../weekly/words.json').then((r) => r.json()).then((d) => { DECK = brood(d.weeks, Math.min(46, Math.max(1, +Q.get('words') || 3)), Q.get('take') ?? new Date().toDateString()); DECK.forEach((o) => { tape(o.audio).catch(() => {}); new Image().src = at(o.image); }); stage = 'ready'; });
$('again').onclick = () => again(); cv.addEventListener('pointerdown', (e) => { if (now && Math.hypot(e.clientX - now.x, e.clientY - now.y) < 60) again(); });
addEventListener('resize', layout); layout(); requestAnimationFrame(frame);
