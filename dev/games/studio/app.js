// Sticker Studio: sentences at the scale of the kit. Any pictured subject + ń + any recorded action, said in one breath from
// single recordings (engine/sentence.js, the frame the owner approved by ear) and shown by a sticker of the subject's picture
// acting it out in code (actor.js). 20 subjects x 19 actions = 380 sentences from 40 recordings and 20 pictures.
//
//   MAKE        the child carries an action to anybody in the compound: "ajá ń sùn" is said and comes true. Nothing is wrong.
//   UNDERSTAND  after three sentences of the child's own, three scenes play side by side and the voice says a sentence the
//               child has NEVER heard put together. The other two scenes differ from it in exactly one word (another
//               subject doing the same thing; the same subject doing something else), so both words have to be understood.
//               Only the first touch is the measurement. A wrong scene says what it is, then the question is asked again.
//   Three rounds of both, a new friend and a new action arriving each time; then the album: every sentence ever made on
//   this device, and which were understood first time. The album and the best score are kept.
//
// What it records (window.__game.results()): per trial, which scene was touched first (target, the wrong subject or the
// wrong action) and whether the sentence was new; per word and for the frame, through memory.seen.
import { setPace, path, createShell, sfx, memory, progressStrip, finale, shuffle, pick, el, confetti } from '../engine/engine.js';
import { phrase, preload, hush } from '../engine/sentence.js';
import { WHO, DOES, IS, FRAME, STOP, alike, alikeWho } from './fit.js';
import { drawActor, ACTS } from './actor.js';
import { paintCompound } from './scene.js';
import { media } from '../engine/media.js';
setPace(1); // timed by hand

const canvas = document.getElementById('c'), g = canvas.getContext('2d'), Q = new URLSearchParams(location.search);
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches || Q.has('calm');
const INK = '#2a1e16', TAU = Math.PI * 2, MINI = { mini: '#ffd166' };
const CYCLES = Number(Q.get('cycles')) || path.pickLevel([2, 3, 3]), NEED = 3, PER = 3; // rounds; sentences to make, questions to answer in each
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
const back = (k) => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
const key = (p, d) => p.id + '|' + d.id, text = (p, d) => `${p.w.display} ${byId[IS].display} ${d.w.display}`;

// ---------------------------------------------------------------- what this device remembers
const STORE = 'yo-studio-v1';
// A touch sooner than this after the action word begins cannot be an answer to it (the word itself lasts 0.3 to 0.9 s). The game still
// responds and gives its star, so nothing waits; the trial is stored as early and left out of the results and the learner model.
const EARLY = 300, counts = (t) => !t.silent && !t.early;
const blank = () => ({ made: {}, got: {}, heard: {}, words: {}, ma: {}, best: 0, sessions: 0, trials: [] });
const save = (() => { try { return { ...blank(), ...JSON.parse(localStorage.getItem(STORE) || '{}') }; } catch { return blank(); } })();
const persist = () => { try { localStorage.setItem(STORE, JSON.stringify(save)); } catch {} };

// ---------------------------------------------------------------- state
let byId = {}, cast = [], acts = [], friends = [], tray = [], phase = 'load', cycle = 0, madeNow = new Set(), turn = 0, q = null, qn = 0, stars = 0, asked = 0, strip, hand = null, sparks = [], session = [], fresh = new Set();
const S = { sentence: null, picked: null, drag: null, dim: 0, dimTo: 0, speaking: false, badge: 0 };
let L = {}, bg = null, T = 0;

const cue = { sleep: () => sfx.snore(), cry: () => sfx._tone(520, 0.5, 'triangle', 0.1, 0.55), eat: () => [0, 150, 300].forEach((t) => setTimeout(() => sfx._noise(0.09, 0.14, 1800, 500), t)), drink: () => [0, 170, 340].forEach((t) => setTimeout(() => sfx._tone(300, 0.1, 'sine', 0.14, 1.7), t)),
  swim: () => sfx.splash(), bathe: () => { sfx.splash(); sfx._noise(0.5, 0.08, 6000, 2500); }, laugh: () => [0, 90, 180, 270].forEach((t, i) => setTimeout(() => sfx._tone(620 + (i % 2) * 130, 0.08, 'triangle', 0.13), t)), dance: () => [0, 180, 360, 450].forEach((t, i) => setTimeout(() => sfx.drum(1 + (i % 2) * 0.4), t)),
  jump: () => sfx.boing(), fall: () => { sfx._tone(700, 0.35, 'sine', 0.12, 0.3); setTimeout(() => sfx.bump(), 380); }, sing: () => [0, 4, 7, 12].forEach((n, i) => setTimeout(() => sfx._tone(440 * 2 ** (n / 12), 0.2, 'triangle', 0.09), i * 120)), walk: () => [0, 200, 400].forEach((t) => setTimeout(() => sfx._tone(180, 0.06, 'sine', 0.2, 0.7), t)),
  carry: () => [0, 260].forEach((t) => setTimeout(() => sfx._tone(140, 0.08, 'sine', 0.22, 0.7), t)), sit: () => sfx._tone(260, 0.16, 'sine', 0.16, 0.6), stand: () => sfx._tone(260, 0.2, 'sine', 0.16, 1.7), play: () => [0, 330].forEach((t) => setTimeout(() => sfx._tone(150, 0.09, 'sine', 0.25, 0.6), t)),
  talk: () => [0, 110, 220, 330].forEach((t, i) => setTimeout(() => sfx._tone(380 + ((i * 7) % 4) * 60, 0.07, 'square', 0.04), t)), cook: () => sfx._noise(0.7, 0.07, 5000, 3000), fish: () => { sfx._tone(900, 0.08, 'sine', 0.1, 0.6); setTimeout(() => sfx.splash(), 250); } };

// ---------------------------------------------------------------- layout
function layout() {
  const W = innerWidth, H = innerHeight, dpr = Math.min(2, devicePixelRatio || 1), land = W > H * 1.15;
  canvas.width = W * dpr; canvas.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const gy = Math.round(land ? H * 0.42 : H * 0.46), d = Math.min((W - 16) / 3 - 8, H * (land ? 0.2 : 0.14), 104), trayTop = H - d - 30, span = trayTop - gy; // d: the biggest an action bubble gets
  const bw = Math.min(land ? W * 0.34 : W * 0.7, land ? H * 0.5 : 330), bh = bw * 0.4, by = land ? 62 : Math.max(66, H * 0.085);
  L = { W, H, land, gy, dMax: d, d, trayTop, span, board: { x: W / 2 - bw / 2, y: by, w: bw, h: bh } };
  bg = document.createElement('canvas'); bg.width = W * dpr; bg.height = H * dpr; const b = bg.getContext('2d'); b.setTransform(dpr, 0, 0, dpr, 0, 0); paintCompound(b, W, H, gy);
  place(true);
}
/** Where each friend stands: one row on a wide screen or for up to three; otherwise two rows. */
function place(now) {
  const { W, land, gy, span } = L, n = friends.length || 3, two = !land, nb = two ? Math.floor(n / 2) : 0;
  L.s = two ? Math.min(W / ((n - nb) * 1.42), span * 0.4, 130) : Math.min(W / (Math.max(3, n) + 1.6), span * 0.74, 140);
  L.d = Math.min((W - 16) / Math.max(3, tray.length) - 8, L.dMax); // bubbles are as big as the row allows
  friends.forEach((f, i) => { const backRow = i < nb, m = backRow ? nb : n - nb, j = backRow ? i : i - nb, side = two ? (backRow ? 0.07 : 0) : 0;
    f.tx = W * (side + (1 - 2 * side) * (j + 0.5) / m); f.ty = gy + span * (two ? (backRow ? 0.42 : 0.95) : 0.82); if (now) { f.x = f.tx; f.y = f.ty; } });
  friends.sort((a, b) => a.ty - b.ty || a.tx - b.tx);
}
const traySpot = (i) => [L.W / 2 + (i - (tray.length - 1) / 2) * (L.d + 8), L.H - L.dMax / 2 - 18 + (phase === 'decode' || phase === 'done' ? L.d * 1.6 : 0) * S.dim];
const centre = (f) => [f.x, f.y - L.s * 0.84];
function panels() { // the three scenes of a question
  const { W, H, land } = L, top = 66, bottom = H - 92, gap = 10;
  if (land) { const pw = (W - 32 - 2 * gap) / 3, ph = bottom - top; return [0, 1, 2].map((i) => ({ x: 16 + i * (pw + gap), y: top, w: pw, h: ph })); }
  const ph = (bottom - top - 2 * gap) / 3, pw = Math.min(W - 28, ph * 2.2); return [0, 1, 2].map((i) => ({ x: (W - pw) / 2, y: top + i * (ph + gap), w: pw, h: ph }));
}

// ---------------------------------------------------------------- saying
// The recordings are fetched. When one cannot be (offline, a missing file), the sentence keeps its beats in silence and is shown
// written beside a crossed speaker, so that an adult can read it out; nothing is synthesised, and a question asked that way is
// stored as silent and kept out of the listening results. ?silent forces this, for tests.
let mute = 0; const quiet = () => { mute++; hush(); };
async function say(words, opt = {}) {
  const mine = ++mute; if (!Q.has('silent')) try { return await phrase(words, opt); } catch {}
  hush(); await wait(30); for (const [i, w] of words.entries()) { if (mine !== mute) return false; opt.onPart?.(i, true); await wait(clamp((w.durationS ?? 0.6) * 600, 350, 900)); }
  return mine === mute;
}
const pic = (p, x, y, c) => { const i = p.img, z = p.z ?? [0, 0, 1]; if (i?.complete && i.naturalWidth) g.drawImage(i, z[0] * i.naturalWidth, z[1] * i.naturalHeight, z[2] * i.naturalWidth, z[2] * i.naturalHeight, x, y, c, c); };
/** Says who + ń + does, lighting each part on the board. True if it was heard to the end. */
async function tell(p, d, where = 'board') {
  const s = (S.sentence = { p, d, at: -1, where, t0: T }); S.speaking = true;
  const ok = await say([p.w, byId[IS], d.w], { onPart: (i, silent) => { s.at = i; s.silent = silent; if (i === 2) heard(p, d); } });
  if (S.sentence === s) { s.at = -1; S.speaking = false; } return ok;
}
function heard(p, d) { save.heard[key(p, d)] = 1; save.words[p.id] = save.words[d.id] = 1; session.push(key(p, d)); }
function spray(x, y, n = 22) { if (CALM) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 90 + Math.random() * 230; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, l: 0.6 + Math.random() * 0.4, t: 0, c: pick(['#ffd23f', '#fff', '#c9a8ff', '#7df0c8', '#ff7096']), r: 3 + Math.random() * 4 }); } }

// ---------------------------------------------------------------- MAKE
async function make(f, b) {
  if (phase !== 'make') return; const mine = ++turn, d = b.d, k = key(f.k, d); shell.touched(); S.picked = null; hand?.remove(); hand = null; tray.forEach((x) => (x.hint = false));
  f.act = d.key; f.t0 = T; f.hop = 1; const [x, y] = centre(f); spray(x, y, 26); sfx.pop(); cue[d.key]?.(); navigator.vibrate?.(14);
  if (!save.made[k]) { S.badge = 1; fresh.add(k); badge(); } save.made[k] = (save.made[k] ?? 0) + 1; madeNow.add(k); persist(); badge();
  await wait(140); if (mine !== turn) return; if (!(await tell(f.k, d)) || mine !== turn) return;
  await wait(650); if (mine !== turn) return; S.sentence = null;
  if (madeNow.size >= NEED) { phase = 'switch'; await wait(250); startAsking(); }
}
/** A touch on somebody busy: "má sùn" is said and they stop. The second frame, heard only (it is never a question). */
async function stop(f, d) {
  const mine = turn, s = (S.sentence = { ma: true, d, at: -1, where: 'board', t0: T }); S.speaking = true; save.ma[d.id] = (save.ma[d.id] ?? 0) + 1; persist();
  setTimeout(() => { if (f.act === d.key) { f.act = 'idle'; f.t0 = T; sfx.boing(); } }, 430);
  const ok = await say([byId[STOP.id], d.w], { onPart: (i, silent) => { s.at = i; s.silent = silent; } }); if (S.sentence === s) { s.at = -1; S.speaking = false; } if (!ok || mine !== turn) return;
  await wait(600); if (mine !== turn) return; if (S.sentence === s) S.sentence = null; if (phase === 'make' && madeNow.size >= NEED) { phase = 'switch'; startAsking(); }
}
/** The one lesson in how to play: a hand carries an action to somebody. Shown until the child has done it once. */
async function show() {
  if (phase !== 'make' || madeNow.size || S.drag || hand || !tray.length) return; const f = friends[0], [x, y] = traySpot(0), [fx, fy] = centre(f); hand = document.body.appendChild(el('div', 'ghost-hand', '👆')); const b = tray[0]; b.hint = true;
  Object.assign(hand.style, { transition: 'none', left: x + 'px', top: y + 'px' }); const mine = hand;
  await mine.animate([{ transform: 'translate(-50%,0) scale(1.15)' }, { transform: 'translate(-50%,0) scale(.9)', offset: 0.15 }, { transform: `translate(calc(-50% + ${fx - x}px), ${fy - y}px) scale(.9)`, offset: 0.8 }, { transform: `translate(calc(-50% + ${fx - x}px), ${fy - y}px) scale(1.15)` }], { duration: CALM ? 2600 : 1900, easing: 'ease-in-out' }).finished.catch(() => {}); mine.remove(); if (hand === mine) hand = null; b.hint = false;
}
async function arrive(k, d) { // somebody new walks in, and a new thing to do
  if (k) { const f = { k, x: L.W / 2, y: L.gy, act: 'idle', t0: T, hop: 0, in: 0 }; friends.push(f); place(false); f.x = f.tx; f.y = f.ty; sfx.boing(); await say([k.w]); await wait(250); }
  if (d) { tray.push({ d, in: 0, hint: true }); place(false); sfx.pop(); await say([d.w]); setTimeout(() => tray.forEach((b) => (b.hint = false)), 1200); }
}

// ---------------------------------------------------------------- UNDERSTAND
/** A sentence never heard on this device, from words that have been; its two foils each differ from it in one word. */
function build(last) {
  const all = friends.flatMap((f) => tray.map((b) => ({ p: f.k, d: b.d }))), novel = all.filter((c) => !save.heard[key(c.p, c.d)]), known = novel.filter((c) => save.words[c.p.id] && save.words[c.d.id]);
  const far = (l) => { const a = l.filter((c) => !last || (c.p !== last.p && c.d !== last.d)); return a.length ? a : l.filter((c) => !last || c.p !== last.p || c.d !== last.d); };
  const focus = (l) => { const a = l.filter((c) => path.focus.includes(c.p.id) || path.focus.includes(c.d.id)); return a.length ? a : l; };
  const pool = [known, novel, all].map((l) => far(focus(l))).find((l) => l.length) ?? all, t = pick(pool);
  const p2 = pick(friends.filter((f) => f.k !== t.p)).k, d2 = pick(tray.filter((b) => b.d !== t.d)).d;
  return { p: t.p, d: t.d, novel: !save.heard[key(t.p, t.d)], known: !!(save.words[t.p.id] && save.words[t.d.id]), open: false, pick: null, done: false, t0: T,
    options: shuffle([{ p: t.p, d: t.d, role: 'target' }, { p: p2, d: t.d, role: 'subject' }, { p: t.p, d: d2, role: 'verb' }]).map((o, i) => ({ ...o, in: -0.18 * i, out: false, win: 0, wob: 0 })) };
}
async function startAsking() { phase = 'decode'; document.body.classList.add('decode'); S.dimTo = 1; S.sentence = null; qn = 0; friends.forEach((f) => { f.act = 'idle'; f.t0 = T; }); sfx.whoosh(); await wait(380); next(); }
async function next() {
  if (qn >= PER) return endCycle(); const mine = ++turn; q = build(q); qn++; asked++; [0, 130, 260].forEach((t) => setTimeout(() => sfx.pop(), t)); await wait(CALM ? 200 : 520); if (mine === turn) ask();
}
/** The voice says the sentence. Nothing on the screen gives it away. A scene can be chosen once the action word has begun. */
async function ask() {
  if (!q || q.done) return; const mine = ++turn, me = q; S.speaking = true;
  await say([q.p.w, byId[IS], q.d.w], { onPart: (i, silent) => { if (silent) me.silent = true; if (i === 2) { if (!me.open) { me.open = true; me.openAt = performance.now(); } heard(me.p, me.d); } } });
  if (mine === turn) { S.speaking = false; shell.armIdle(7000); }
}
function answer(i) {
  const o = q?.options[i]; if (phase !== 'decode' || !o || o.out || q.done || o.in < 0.6) return; shell.touched();
  if (!q.open) { o.wob = 1; sfx.tap(); return; } // touched before the action word was said: it answers back, but is not an answer yet
  const first = q.pick === null; if (first) { q.pick = o.role; q.ms = Math.round(performance.now() - q.openAt); record(q); }
  if (o.role === 'target') {
    q.done = true; turn++; quiet(); S.speaking = false; o.win = 0.001; sfx.cheer(); navigator.vibrate?.(20); const r = panels()[i]; if (!CALM) confetti(r.x + r.w / 2, r.y + r.h / 2, 30);
    strip.add(first ? '⭐' : '<span class="dim">●</span>'); if (first) stars++; q.said = text(q.p, q.d); const mine = turn; setTimeout(() => mine === turn && next(), 1150);
  } else { o.out = true; o.wob = 1; sfx.soft(); sfx.bump(); contrast(o); }
}
/** The scene that was touched says what it is; then the question again. Heard one after the other, the difference is plain. */
async function contrast(o) { const mine = ++turn; quiet(); o.say = true; S.speaking = true; const ok = await say([o.p.w, byId[IS], o.d.w], { onPart: (i) => i === 2 && heard(o.p, o.d) }); o.say = false; if (!ok || mine !== turn) return; await wait(260); if (mine === turn) ask(); }
function record(t) {
  const clean = t.pick === 'target'; save.trials.push({ t: Date.now(), s: t.p.id, v: t.d.id, novel: t.novel, known: t.known, pick: t.pick, ms: t.ms, ...(t.silent ? { silent: true } : {}), ...(t.ms < EARLY ? { early: true } : {}), foils: t.options.filter((o) => o.role !== 'target').map((o) => (o.role === 'subject' ? o.p.id : o.d.id)) }); if (save.trials.length > 400) save.trials.splice(0, save.trials.length - 400);
  if (clean) { const k = key(t.p, t.d); if (!save.got[k]) fresh.add(k); save.got[k] = 1; } persist(); badge();
  // per word: touching the scene with the wrong subject is a miss on the subject (the action was understood), and the other way round
  if (t.silent || t.ms < EARLY) return; // read and not heard, or touched before the action word could have been heard: not evidence of listening
  memory.seen(t.p.id, t.pick !== 'subject'); memory.seen(t.d.id, t.pick !== 'verb'); memory.seen(FRAME, clean);
}
async function endCycle() {
  cycle++; q = null; S.dimTo = 0; document.body.classList.remove('decode'); await wait(420);
  if (cycle >= CYCLES) return end();
  phase = 'make'; madeNow = new Set(); await arrive(cast[friends.length], acts[tray.length]); shell.armIdle(7000);
}
function end() {
  phase = 'done'; save.sessions++; const best = stars > save.best; save.best = Math.max(save.best, stars); persist();
  const n = Object.keys(save.made).length, total = WHO.length * DOES.length;
  finale(`<div class="fin-stars">${'⭐'.repeat(stars)}<span class="dim">${'⭐'.repeat(asked - stars)}</span></div><canvas class="fin-album" width="400" height="380" aria-label="Album"></canvas>
    <div class="fin-row"><span>📒 <b>${n}</b><small>/${total}</small></span><span class="${best ? 'new' : ''}">🏆 <b>${save.best}</b></span></div>
    <p class="fin-note">New sentences understood first time: ${stars} of ${asked}</p>`, round, { score: stars });
  const c = document.querySelector('.fin-album'); paintAlbum(c); c.addEventListener('click', openAlbum);
  if (document.querySelector('.finale-best')) document.querySelector('.fin-row span:last-child').remove(); // the engine shows this round and the best itself, where it can
}

// ---------------------------------------------------------------- a session
function choose() {
  const count = (id, i) => Object.keys(save.made).filter((k) => k.split('|')[i] === id).length + Math.random() * 0.9, want = (name, list) => { const ids = (Q.get(name) || '').split(',').filter(Boolean); return ids.map((id) => list.find((x) => x.id === id || x.key === id)).filter(Boolean); };
  const order = (list, i) => (save.sessions || path.active ? [...list].sort((a, b) => count(a.id, i) - count(b.id, i)) : list); // a first visit meets the first of each list; later ones, whoever has the emptiest album row
  const first = (list, name) => { const f = [...want(name, list), ...list.filter((x) => path.focus.includes(x.id))]; return [...new Set([...f, ...list])]; };
  cast = []; acts = []; for (const p of first(order(WHO, 0), 'who')) if (cast.length < 2 + CYCLES && !cast.some((a) => alikeWho(a.id, p.id))) cast.push(p);
  for (const d of first(order(DOES, 1), 'does')) if (acts.length < 2 + CYCLES && !acts.some((a) => alike(a.key, d.key))) acts.push(d);
}
/** A subject's picture, fetched when first needed: a session loads five pictures, not twenty. */
function img(p) { p.img ??= Object.assign(new Image(), { crossOrigin: 'anonymous', src: p.src }); return p; }
function round() {
  choose(); cast.forEach(img); friends = []; tray = []; cycle = 0; stars = 0; asked = 0; q = null; madeNow = new Set(); fresh = new Set(); session = []; S.sentence = null; S.dim = S.dimTo = 0; turn++;
  document.body.classList.remove('decode'); preload([...cast, ...acts].map((x) => x.w).concat(byId[IS], byId[STOP.id]).filter(Boolean));
  for (const k of cast.slice(0, 3)) friends.push({ k, x: 0, y: 0, act: 'idle', t0: T, hop: 0, in: -0.2 * friends.length }); place(true);
  tray = acts.slice(0, 3).map((d, i) => ({ d, in: -0.25 * i - 0.3 })); place(true); strip = progressStrip(shell, CYCLES * PER, '⭐'); phase = 'make'; shell.unlock(); badge(); setTimeout(show, 1600);
}

// ---------------------------------------------------------------- the album: every sentence made on this device
const albumBtn = document.body.appendChild(el('button', 'album-btn', '<span aria-hidden="true">📒</span><b></b>')); albumBtn.setAttribute('aria-label', 'Album');
function badge() { albumBtn.querySelector('b').textContent = Object.keys(save.made).length; if (S.badge) { S.badge = 0; albumBtn.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 420 }); } }
function paintAlbum(c) { // a wall of 380 squares: made, and understood first time
  const x = c.getContext('2d'), cw = c.width / WHO.length, ch = c.height / DOES.length; x.clearRect(0, 0, c.width, c.height);
  WHO.forEach((p, i) => DOES.forEach((d, j) => { const k = key(p, d); x.fillStyle = save.got[k] ? '#f2b33d' : save.made[k] ? '#2a9d8f' : '#ece5d8'; x.beginPath(); x.roundRect(i * cw + 1.5, j * ch + 1.5, cw - 3, ch - 3, 4); x.fill(); if (fresh.has(k)) { x.strokeStyle = '#e4572e'; x.lineWidth = 2.5; x.stroke(); } }));
}
let albumEl = null, preview = null;
function openAlbum() {
  if (albumEl) return; quiet(); sfx.tap(); const icon = (d) => { const c = document.createElement('canvas'); c.width = c.height = 72; const x = c.getContext('2d'); x.lineCap = x.lineJoin = 'round'; drawActor(x, 36, 64, 36, MINI, d.key, 0.9); return c.toDataURL(); };
  const tr = save.trials.filter(counts), nov = tr.filter((t) => t.novel), ok = (l) => l.filter((t) => t.pick === 'target').length;
  albumEl = document.body.appendChild(el('div', 'album', `<div class="album-card"><button class="album-x" aria-label="Close">✕</button>
    <div class="album-top"><canvas class="album-stage" width="300" height="240"></canvas><div class="album-say" lang="yo"></div></div>
    <div class="album-scroll"><div class="album-grid" style="--n:${WHO.length}"><span></span>${WHO.map((p) => `<img src="${p.src}" alt="" loading="lazy">`).join('')}
    ${DOES.map((d) => `<img src="${icon(d)}" alt="">${WHO.map((p) => { const k = key(p, d); return `<button data-k="${k}" class="${save.got[k] ? 'got' : save.made[k] ? 'made' : ''}${fresh.has(k) ? ' fresh' : ''}" aria-label="${save.made[k] || save.got[k] ? text(p, d) : ''}"></button>`; }).join('')}`).join('')}</div></div>
    <details class="grown"><summary>For grown-ups</summary>
    <p>Every square is a Yorùbá sentence: somebody across the top, <b lang="yo">${byId[IS].display}</b> (is doing), and an action down the side. Green squares are sentences your child has made. Gold squares are sentences your child picked out correctly on the first try when the voice said them. Tap a coloured square to hear it again.</p>
    <p>The questions use sentences your child has not heard put together before, so a right answer means the words were understood, not remembered. With three pictures to choose from, guessing gets 1 in 3.</p>
    <p class="nums">On this device: ${Object.keys(save.made).length} of ${WHO.length * DOES.length} sentences made. New sentences asked: ${nov.length}; right first time: ${ok(nov)}. Picked the wrong person: ${nov.filter((t) => t.pick === 'subject').length}; the wrong action: ${nov.filter((t) => t.pick === 'verb').length}.</p>
    <p>The sentences are joined from single recorded words by one speaker. No computer voice is used.</p><button class="wipe">Clear this device's album</button></details></div>`));
  const stage = albumEl.querySelector('.album-stage'), cap = albumEl.querySelector('.album-say');
  const shut = () => { albumEl?.remove(); albumEl = null; preview = null; quiet(); };
  albumEl.querySelector('.album-x').addEventListener('click', shut); albumEl.addEventListener('click', (e) => { if (e.target === albumEl) shut(); });
  albumEl.querySelector('.wipe').addEventListener('click', () => { try { localStorage.removeItem(STORE); } catch {} location.reload(); });
  albumEl.querySelector('.album-grid').addEventListener('pointerdown', (e) => { const b = e.target.closest('button'); if (!b) return; const [pi, di] = b.dataset.k.split('|'), p = WHO.find((x) => x.id === pi), d = DOES.find((x) => x.id === di);
    if (!b.className) { sfx.tap(); b.animate([{ transform: 'scale(1)' }, { transform: 'scale(.7)' }, { transform: 'scale(1)' }], { duration: 200 }); return; }
    albumEl.querySelectorAll('.on').forEach((x) => x.classList.remove('on')); b.classList.add('on'); sfx.pop(); cue[d.key]?.(); preview = { p: img(p), d, t0: T, c: stage }; cap.textContent = text(p, d); preload([p.w, d.w]); say([p.w, byId[IS], d.w]); });
  const firstMade = albumEl.querySelector('.fresh, .got, .made'); if (firstMade) { const [pi, di] = firstMade.dataset.k.split('|'); preview = { p: img(WHO.find((x) => x.id === pi)), d: DOES.find((x) => x.id === di), t0: T, c: stage }; firstMade.classList.add('on'); cap.textContent = text(preview.p, preview.d); }
}
albumBtn.addEventListener('click', openAlbum);

// ---------------------------------------------------------------- drawing
function scenery(x, y, w, h) { // the little stage behind a scene: sky, wall, paving
  const gr = y + h * 0.8; g.fillStyle = '#cfeaf7'; g.fillRect(x, y, w, h); g.fillStyle = '#f3ead8'; g.fillRect(x, gr - h * 0.2, w, h * 0.2); g.fillStyle = '#1d3a8a'; g.fillRect(x, gr - h * 0.13, w, h * 0.05); g.fillStyle = '#e2c9a4'; g.fillRect(x, gr, w, h * 0.2 + 1); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(x, gr, w, 3);
}
function chip(x, y, c, on, draw) { g.save(); g.translate(x, y); const k = on ? 1.16 : 1; g.scale(k, k); if (on) { g.shadowColor = '#ffd23f'; g.shadowBlur = 18; } g.beginPath(); g.roundRect(-c / 2, -c / 2, c, c, c * 0.22); g.fillStyle = '#fff'; g.fill(); g.shadowBlur = 0; g.save(); g.clip(); draw(c); g.restore(); g.lineWidth = on ? 3.5 : 2; g.strokeStyle = on ? '#ffd23f' : 'rgba(255,255,255,.5)'; g.stroke(); g.restore(); }
function board() {
  const B = L.board, s = S.sentence, { gy } = L; if (S.dim > 0.98) return;
  g.fillStyle = '#4a4e69'; g.fillRect(B.x + B.w * 0.14, B.y + B.h - 4, 7, gy - B.y - B.h); g.fillRect(B.x + B.w * 0.86 - 7, B.y + B.h - 4, 7, gy - B.y - B.h);
  g.beginPath(); g.roundRect(B.x - 5, B.y - 5, B.w + 10, B.h + 10, 14); g.fillStyle = '#22223b'; g.fill(); const gr = g.createLinearGradient(0, B.y, 0, B.y + B.h); gr.addColorStop(0, s ? '#274690' : '#1b2a52'); gr.addColorStop(1, s ? '#1b3270' : '#152042'); g.beginPath(); g.roundRect(B.x, B.y, B.w, B.h, 10); g.fillStyle = gr; g.fill();
  const cx = B.x + B.w / 2;
  const word = (t) => (c) => { g.fillStyle = '#ffe8c2'; g.fillRect(-c, -c, c * 2, c * 2); g.fillStyle = INK; g.font = `700 ${c * (t.length > 1 ? 0.44 : 0.62)}px Andika, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, c * 0.02); };
  const doing = (d, t0) => (c) => { g.fillStyle = '#e8f7f2'; g.fillRect(-c, -c, c * 2, c * 2); drawActor(g, 0, c * 0.4, c / 2.05, MINI, d.key, T - t0, { calm: CALM }); };
  const line = (t) => { if (s.silent) t = '🔇 ' + t; g.fillStyle = '#fff'; g.font = `700 ${Math.max(15, B.h * 0.19)}px Andika, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, cx, B.y + B.h * 0.83, B.w - 16); };
  if (s?.ma) { const c = B.h * 0.5, y = B.y + B.h * 0.36; chip(cx - c * 0.6, y, c * 0.8, s.at === 0, word(byId[STOP.id].display)); chip(cx + c * 0.6, y, c, s.at === 1, doing(s.d, 0)); line(`${byId[STOP.id].display} ${s.d.w.display}`); }
  else if (s && s.where === 'board') {
    const c = B.h * 0.5, y = B.y + B.h * 0.36, dx = c * 1.3;
    chip(cx - dx, y, c, s.at === 0, (c) => pic(s.p, -c / 2, -c / 2, c));
    chip(cx, y, c * 0.62, s.at === 1, word(byId[IS].display)); chip(cx + dx, y, c, s.at === 2, doing(s.d, s.t0)); line(text(s.p, s.d));
  } else if (phase === 'make' || phase === 'switch') { // three lamps: one lights for each new sentence
    for (let i = 0; i < NEED; i++) { const on = i < madeNow.size, x = cx + (i - (NEED - 1) / 2) * B.h * 0.5, y = B.y + B.h / 2, r = B.h * 0.14 * (on ? 1 + 0.06 * Math.sin(T * 5 + i) : 1); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = on ? '#ffd23f' : 'rgba(255,255,255,.14)'; if (on) { g.shadowColor = '#ffd23f'; g.shadowBlur = 16; } g.fill(); g.shadowBlur = 0; }
  }
}
function bubble(b, x, y, d, big) {
  const k = back(b.in) * (big ? 1.3 : 1) * (b.hint ? 1 + 0.06 * Math.sin(T * 7) : 1); if (k <= 0.01) return; g.save(); g.translate(x, y); g.scale(k, k);
  g.beginPath(); g.arc(0, d * 0.05, d / 2, 0, TAU); g.fillStyle = 'rgba(0,0,0,.2)'; g.fill(); g.beginPath(); g.arc(0, 0, d / 2, 0, TAU); g.fillStyle = '#fffaf0'; g.fill();
  g.save(); g.clip(); g.fillStyle = '#e2c9a4'; g.fillRect(-d / 2, d * 0.3, d, d * 0.3); drawActor(g, 0, d * 0.36, d / 2.05, MINI, b.d.key, T + (b.d.key.length % 5) * 0.3, { calm: CALM }); g.restore();
  g.lineWidth = d * 0.065; g.strokeStyle = S.picked === b || big ? '#e4572e' : b.hint ? '#ffb703' : '#2a9d8f'; g.stroke(); g.restore();
}
function draw(dt) {
  const { W, H } = L; T += dt; g.drawImage(bg, 0, 0, W, H); S.dim += (S.dimTo - S.dim) * Math.min(1, dt * (CALM ? 30 : 7));
  board();
  for (const f of friends) { // friends, back row first
    f.in = Math.min(1, f.in + dt * (CALM ? 20 : 2.2)); f.hop = Math.max(0, (f.hop ?? 0) - dt * 3); f.x += (f.tx - f.x) * Math.min(1, dt * 8); f.y += (f.ty - f.y) * Math.min(1, dt * 8); if (f.in <= 0) continue;
    const drop = (1 - back(f.in)) * -H * 0.5, hop = Math.sin(f.hop * Math.PI) * L.s * 0.1; drawActor(g, f.x, f.y + drop - hop, L.s, f.k, f.act, T - f.t0, { calm: CALM, glow: f.aim ? 'rgba(255,210,63,.95)' : null });
  }
  for (const p of sparks) { p.t += dt; p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = clamp(1 - p.t / p.l); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); } g.globalAlpha = 1; sparks = sparks.filter((p) => p.t < p.l);
  // the tray of things to do
  tray.forEach((b, i) => { b.in = Math.min(1, b.in + dt * (CALM ? 20 : 2.6)); if (S.drag?.b === b) return; const [x, y] = traySpot(i); bubble(b, x, y, L.d); });
  const dr = S.drag; if (dr) { dr.x += (dr.tx - dr.x) * Math.min(1, dt * 28); dr.y += (dr.ty - dr.y) * Math.min(1, dt * 28); bubble(dr.b, dr.x, dr.y, L.d, true); }
  if (S.dim > 0.01) { g.fillStyle = `rgba(20,24,48,${0.74 * S.dim})`; g.fillRect(0, 0, W, H); }
  if (q && phase === 'decode') { // three scenes
    const R = panels(); q.options.forEach((o, i) => {
      o.in = Math.min(1, o.in + dt * (CALM ? 20 : 2.8)); if (o.in <= 0) return; o.wob = Math.max(0, o.wob - dt * 2.6); if (o.win) o.win = Math.min(1, o.win + dt * 2.2);
      const r = R[i], k = back(o.in) * (o.out ? 0.93 : 1) * (1 + 0.05 * Math.sin(o.win * Math.PI)) * (o.say ? 1.03 : 1), rot = CALM ? 0 : Math.sin(o.wob * 14) * 0.035 * o.wob, lost = q.done && !o.win;
      g.save(); g.translate(r.x + r.w / 2, r.y + r.h / 2); g.rotate(rot); g.scale(k, k); g.globalAlpha = o.out && !o.say ? 0.42 : lost ? 0.5 : 1;
      g.beginPath(); g.roundRect(-r.w / 2, -r.h / 2 + 5, r.w, r.h, 20); g.fillStyle = 'rgba(0,0,0,.28)'; g.fill(); g.beginPath(); g.roundRect(-r.w / 2, -r.h / 2, r.w, r.h, 20); g.fillStyle = '#fff'; g.fill();
      g.save(); g.beginPath(); g.roundRect(-r.w / 2 + 5, -r.h / 2 + 5, r.w - 10, r.h - 10, 15); g.clip(); scenery(-r.w / 2, -r.h / 2, r.w, r.h);
      const s = Math.min(r.w / 2.15, r.h / 1.95); drawActor(g, 0, r.h / 2 - r.h * 0.13, s, o.p, o.d.key, T - q.t0, { calm: CALM });
      if (o.out && !o.say) { g.fillStyle = 'rgba(120,120,130,.35)'; g.fillRect(-r.w / 2, -r.h / 2, r.w, r.h); }
      if ((o.win && q.said) || o.say) { const t = o.say ? text(o.p, o.d) : q.said, fs = Math.max(15, Math.min(22, r.h * 0.12)); g.font = `700 ${fs}px Andika, system-ui, sans-serif`; const tw = Math.min(r.w - 24, g.measureText(t).width + 22), lx = r.w > r.h * 1.4 ? -r.w / 2 + 12 + tw / 2 : 0; g.beginPath(); g.roundRect(lx - tw / 2, -r.h / 2 + 10, tw, fs * 1.7, fs * 0.85); g.fillStyle = o.say ? 'rgba(34,34,59,.88)' : '#f2b33d'; g.fill(); g.fillStyle = o.say ? '#fff' : INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, lx, -r.h / 2 + 10 + fs * 0.87, r.w - 40); } // the words, beside the sticker on a wide scene
      g.restore(); if (o.win || o.say || o.key) { g.beginPath(); g.roundRect(-r.w / 2, -r.h / 2, r.w, r.h, 20); g.lineWidth = 6; g.strokeStyle = o.win ? '#f2b33d' : o.say ? '#8d99ae' : '#3f7cd9'; g.stroke(); }
      g.restore();
    });
  }
  if (q && q.silent && phase === 'decode') { const t = '🔇 ' + text(q.p, q.d), fs = Math.min(24, W * 0.055); g.font = `700 ${fs}px Andika, system-ui, sans-serif`; const tw = Math.min(W - 110, g.measureText(t).width + 28), x = Math.max(96 + tw / 2, W / 2), y = H - 50; g.beginPath(); g.roundRect(x - tw / 2, y - fs, tw, fs * 2, fs); g.fillStyle = '#fff'; g.fill(); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y + 1, tw - 20); } // no sound: the question, written for an adult to read out
  if (preview) { const c = preview.c, x = c.getContext('2d'), sw = g; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.fillStyle = '#cfeaf7'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#e2c9a4'; x.fillRect(0, c.height * 0.8, c.width, c.height * 0.2); x.lineCap = x.lineJoin = 'round'; drawActor(x, c.width / 2, c.height * 0.87, c.height / 2.0, preview.p, preview.d.key, T - preview.t0, { calm: CALM }); void sw; }
}

// ---------------------------------------------------------------- hands: drag an action to somebody, or tap one and then the other
const LIFT = 52, near = (x, y, k = 1.05) => friends.map((f) => { const [cx, cy] = centre(f); return [Math.hypot(x - cx, y - cy), f]; }).filter(([dd]) => dd < L.s * k).sort((a, b) => a[0] - b[0])[0]?.[1] ?? null;
const bubbleAt = (x, y) => tray.findIndex((b, i) => { const [bx, by] = traySpot(i); return b.in > 0.5 && Math.hypot(x - bx, y - by) < L.d * 0.6; });
const panelAt = (x, y) => panels().findIndex((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
canvas.addEventListener('pointerdown', (e) => {
  const x = e.clientX, y = e.clientY; shell.touched();
  if (phase === 'decode') { const i = panelAt(x, y); if (i >= 0) answer(i); return; }
  if (phase !== 'make') return;
  if (S.drag) { if (S.drag.id === e.pointerId) return; S.drag.b.in = 0.6; S.drag = null; friends.forEach((f) => (f.aim = false)); } // a second finger, or a touch whose end never arrived: the newest touch wins, nothing can stay stuck
  const i = bubbleAt(x, y); if (i >= 0) { const b = tray[i], [bx, by] = traySpot(i); try { canvas.setPointerCapture(e.pointerId); } catch {} hand?.remove(); hand = null; S.drag = { b, id: e.pointerId, x: bx, y: by, tx: x, ty: y - LIFT, fx: x, fy: y, x0: x, y0: y, far: 0 }; sfx.tap(); if (!S.speaking) { turn++; say([b.d.w]); } return; }
  const f = near(x, y); if (!f) return; if (S.picked) { make(f, S.picked); return; }
  turn++; f.hop = 1; sfx.pop(); S.speaking = false; const d = f.act !== 'idle' && acts.find((a) => a.key === f.act);
  if (d && STOP.keys.includes(d.key) && byId[STOP.id]?.audio && !Q.has('noma')) { stop(f, d); return; } // somebody busy is told to stop
  S.sentence = null; if (d) { f.act = 'idle'; f.t0 = T; sfx.boing(); } say([f.k.w]); // a touch on somebody says who they are
});
canvas.addEventListener('pointermove', (e) => { const d = S.drag; if (!d || d.id !== e.pointerId) return; d.tx = d.fx = e.clientX; d.fy = e.clientY; d.ty = e.clientY - LIFT; d.far = Math.max(d.far, Math.hypot(e.clientX - d.x0, e.clientY - d.y0)); const t = d.far > 14 ? near(d.fx, d.fy, 1.3) : null; for (const f of friends) { if (f === t && !f.aim) { sfx.tap(); f.hop = Math.max(f.hop, 0.5); } f.aim = f === t; } });
for (const up of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(up, (e) => {
  const d = S.drag; if (!d || d.id !== e.pointerId) return; S.drag = null; const f = d.far > 14 && up === 'pointerup' ? near(d.fx, d.fy, 1.3) : null; friends.forEach((x) => (x.aim = false));
  if (f) { d.b.in = 0.55; make(f, d.b); return; } if (d.far <= 14) S.picked = S.picked === d.b ? null : d.b; else { d.b.in = 0.6; sfx.boing(); }
});
// keys: 1-5 pick an action (MAKE) or a scene (UNDERSTAND); Left / Right choose somebody, Space or Enter gives it
let at = 0; addEventListener('keydown', (e) => {
  if (document.querySelector('.start-overlay, .finale, .album')) { if (e.key === 'Escape') document.querySelector('.album-x')?.click(); return; } const n = Number(e.key);
  if (phase === 'decode' && q) { if (n >= 1 && n <= 3) answer(n - 1); else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { at = (at + (e.key === 'ArrowLeft' ? -1 : 1) + 3) % 3; q.options.forEach((o, i) => (o.key = i === at)); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); answer(at); } return; }
  if (phase !== 'make') return; const row = [...friends].sort((a, b) => a.x - b.x);
  if (n >= 1 && n <= tray.length) { S.picked = tray[n - 1]; sfx.tap(); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { at = (at + (e.key === 'ArrowLeft' ? -1 : 1) + row.length) % row.length; row.forEach((f, i) => (f.aim = i === at)); setTimeout(() => row.forEach((f) => (f.aim = false)), 900); } else if ((e.key === ' ' || e.key === 'Enter') && S.picked) { e.preventDefault(); make(row[at % row.length], S.picked); }
});

// ---------------------------------------------------------------- start
const shell = createShell({
  answerable: true,
  onStart: async () => {
    const raw = await (await fetch('../content/content.json')).json(); // read whole: ń is not a standalone word, and the engine keeps one of sọ / sọ̀rọ̀ at random
    for (const w of raw.words) byId[w.id] = { ...w, audio: new URL(media('../content/' + w.audio), location.href).href };
    const usable = (x) => { const w = byId[x.id]; return w && w.audio && (w.person ?? 'Femi') === 'Femi'; };
    for (const p of WHO.filter(usable)) { p.w = byId[p.id]; p.src = p.w.image && new URL(media('../content/' + p.w.image), location.href).href; } for (const d of DOES.filter(usable)) d.w = byId[d.id];
    WHO.splice(0, WHO.length, ...WHO.filter((p) => p.src)); DOES.splice(0, DOES.length, ...DOES.filter((d) => d.w));
    await document.fonts?.load('700 20px Andika').catch(() => {});
    if (Q.has('sheet') || Q.has('faces')) { WHO.forEach(img); phase = 'sheet'; return; }
    round();
  },
  replay: async () => { if (phase === 'decode' && q && !q.done) await ask(); },
  onIdle: () => { if (phase === 'decode' && q && !q.done) ask(); else if (phase === 'make' && madeNow.size >= NEED && !S.speaking && !S.drag) { phase = 'switch'; startAsking(); } else if (phase === 'make') { show(); tray.forEach((b) => (b.hint = madeNow.size > 0 && !session.some((k) => k.endsWith('|' + b.d.id)))); shell.armIdle(7000); } },
});
layout(); addEventListener('resize', layout);
/** ?sheet=<subject id>: every action at once, to look at the drawing. ?faces: where each picture's mouth and eyes were marked. */
function sheet() {
  const { W, H } = L; g.fillStyle = '#cfeaf7'; g.fillRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round';
  if (Q.has('faces')) { const cols = W > H ? 7 : 4, c = Math.min(W / cols, H / Math.ceil(WHO.length / cols)); WHO.forEach((p, i) => { const x = (i % cols) * c, y = Math.floor(i / cols) * c; g.drawImage(p.img, x + 3, y + 3, c - 6, c - 6); g.fillStyle = '#e4572e'; g.beginPath(); g.arc(x + 3 + p.m[0] * (c - 6), y + 3 + p.m[1] * (c - 6), 4, 0, TAU); g.fill(); g.fillStyle = '#3f7cd9'; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + 3 + (p.e[0] + s * p.d) * (c - 6), y + 3 + p.e[1] * (c - 6), 3.5, 0, TAU); g.fill(); } }); return; }
  const who = WHO.find((p) => p.id === Q.get('sheet')) ?? WHO[0], keys = DOES.map((d) => d.key), part = Q.get('part'), list = part ? keys.slice(+part * 10, +part * 10 + 10) : keys, cols = W > H ? 5 : part ? 2 : 4, rows = Math.ceil(list.length / cols), cw = W / cols, ch = H / rows, s = Math.min(cw / 2.15, ch / 2.1);
  list.forEach((k, i) => { const x = (i % cols) * cw, y = Math.floor(i / cols) * ch; g.save(); g.beginPath(); g.rect(x + 2, y + 2, cw - 4, ch - 4); g.clip(); scenery(x, y, cw, ch); drawActor(g, x + cw / 2, y + ch * 0.87, s, who, k, T + (Number(Q.get('at')) || 0), { calm: CALM }); g.restore(); });
}
let last = performance.now(), fps = 60; requestAnimationFrame(function frame(t) { const raw = (t - last) / 1000, dt = Math.min(0.05, Math.max(0, raw)); last = t; if (raw > 0 && raw < 1) fps += (1 / raw - fps) * 0.05; if (phase === 'sheet') { T += dt; sheet(); } else draw(dt); requestAnimationFrame(frame); });

// ---------------------------------------------------------------- for tests, and for whoever fits the learner model
/** Results on this device. frame: the S ń V frame; words: per word, asked and understood; errors by which word was wrong. */
function results() {
  const t = save.trials.filter(counts), sum = (l) => ({ asked: l.length, firstTry: l.filter((x) => x.pick === 'target').length, wrongSubject: l.filter((x) => x.pick === 'subject').length, wrongVerb: l.filter((x) => x.pick === 'verb').length, medianMs: l.length ? [...l].sort((a, b) => a.ms - b.ms)[Math.floor(l.length / 2)].ms : null });
  const words = {}; for (const x of t) { const s = (words[x.s] ??= { role: 'subject', asked: 0, understood: 0 }), v = (words[x.v] ??= { role: 'verb', asked: 0, understood: 0 }); s.asked++; v.asked++; if (x.pick !== 'subject') s.understood++; if (x.pick !== 'verb') v.understood++; }
  const m = memory.read(); return { frame: { id: FRAME, all: sum(t), novel: sum(t.filter((x) => x.novel)), novelKnownWords: sum(t.filter((x) => x.novel && x.known)), chance: 1 / 3, memory: m[FRAME] ?? null }, words, trials: save.trials, excluded: { silent: save.trials.filter((x) => x.silent).length, early: save.trials.filter((x) => x.early && !x.silent).length }, album: { made: Object.keys(save.made).length, understood: Object.keys(save.got).length, of: WHO.length * DOES.length }, stopped: { frame: STOP.frame, heard: save.ma }, best: save.best, sessions: save.sessions };
}
window.__game = { get fps() { return Math.round(fps); }, get phase() { return phase; }, get cycle() { return cycle; }, get stars() { return stars; }, get asked() { return asked; }, get made() { return [...madeNow]; }, get speaking() { return S.speaking; }, get sentence() { const s = S.sentence; return s && (s.ma ? `${byId[STOP.id].display} ${s.d.w.display}` : text(s.p, s.d)); },
  get friends() { return friends.map((f) => ({ id: f.k.id, act: f.act, in: f.in, at: centre(f) })); }, get tray() { return tray.map((b, i) => ({ id: b.d.id, key: b.d.key, in: b.in, at: traySpot(i) })); },
  get q() { return q && { who: q.p.id, does: q.d.id, text: text(q.p, q.d), novel: q.novel, known: q.known, open: q.open, done: q.done, pick: q.pick, options: q.options.map((o, i) => { const r = panels()[i]; return { role: o.role, who: o.p.id, does: o.d.id, out: o.out, in: o.in, at: [r.x + r.w / 2, r.y + r.h / 2] }; }) }; },
  results, save, pools: { who: WHO, does: DOES, acts: Object.keys(ACTS) }, openAlbum };
