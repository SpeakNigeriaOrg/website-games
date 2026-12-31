// Catch the Fireflies: a voice says a word; then fireflies take turns to sing, each its own word, and all of them look the same. Touch the one that sang the word.
// Three of them fill the jar with light, and the light shows what the word means. Now and then one firefly flies across the yard singing a whole sentence, and you touch
// when the word goes by. It is for words nobody has taught yet: the ear is all it asks. Every voice is a recording (weekly/words.json); nothing is joined together.
//   ?words=12   the words of week 12 of the live classes (without it: week 3)     ?path=…&week=…  opened from the page of weekly games
import { createShell, sfx, audio, finale, path, setPace, shuffle, reducedMotion } from '../engine/engine.js';
import { media } from '../engine/media.js';
import { bush, roofline } from '../artkit/props.js';
import { T, use, reseed, rr, R, line, paint, dab, mix, dk, INK2 } from '../artkit/core.js';
import { actor, animalActor, bounds, paintFrame } from '../artkit/puppet.js';
import { plan, unlike } from './rules.js';
setPace(1);

const Q = new URLSearchParams(location.search), $ = (id) => document.getElementById(id), cv = $('c'), x = cv.getContext('2d'), calm = reducedMotion(), ROOT = new URL('../', import.meta.url).href, TAU = Math.PI * 2;
const at = (f) => media(new URL(f, ROOT).href), wait = (ms) => new Promise((r) => setTimeout(r, ms)), rnd = Math.random, tip = (t) => { $('tip').textContent = t; $('tip').style.opacity = t ? 1 : 0; };
const nice = (t) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

// ---- voices: a whole recording, or the stretch of one where the word stands
const tapes = new Map(), tape = (f) => { if (!tapes.has(f)) tapes.set(f, fetch(at('content/' + f)).then((r) => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.arrayBuffer(); }).then((b) => audio.ctx.decodeAudioData(b))); return tapes.get(f); };
let now = null; const hush = () => { if (now) { const n = now; now = null; try { n.src.onended = null; n.src.stop(); } catch { /* it had ended */ } n.done(false); } };
/** Says it; true when it was heard to the end. on(ms): called as the sound begins, with its length. */
async function say(o, on) {
  hush(); const b = await tape(o.audio).catch(() => null); if (!b) { on?.(500); await wait(500); return true; } const from = Math.max(0, (o.from ?? 0) - .03), len = Math.min(b.duration, o.to ? o.to + .05 : b.duration) - from, c = audio.ctx, t = c.currentTime;
  return new Promise((done) => { const src = c.createBufferSource(), g = c.createGain(); src.buffer = b; src.connect(g).connect(audio.bus.speech); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .015); g.gain.setValueAtTime(1, t + Math.max(.02, len - .03)); g.gain.linearRampToValueAtTime(0, t + len);
    now = { src, done }; src.onended = () => { if (now?.src === src) now = null; done(true); }; audio.began(); src.start(t, from, len); on?.(len * 1000); });
}

// ---- the yard: painted twice, by night and by lamplight; the light of the jar lets the second show through the first
const veil = document.createElement('canvas'); let veiled = -9, W = 0, H = 0, k = 1, night = null, lit = null, L = {}; const girl = actor('beads', { pose: 'stand' }), goat = animalActor('goat', {});
function sheet() { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const b = c.getContext('2d'); b.scale(k, k); return [c, b]; }
function yard(lamp) {
  const [c, b] = sheet(); use(b); reseed(23); const gy = L.ground, wt = gy - Math.min(H * .2, 170), g = b.createLinearGradient(0, 0, 0, wt), S = lamp ? ['#33417f', '#6a5596', '#d98a6a'] : ['#0f1233', '#1f2256', '#3a3270']; S.forEach((q, i) => g.addColorStop(i / 2, q)); b.fillStyle = g; b.fillRect(0, 0, W, H);
  for (let i = 0; i < 80; i++) { b.fillStyle = `rgba(255,244,214,${rr(.25, .9)})`; b.beginPath(); b.arc(rr(0, W), rr(0, wt * .9), rr(.6, 1.7), 0, TAU); b.fill(); }
  const mx = W * .86, my = H < 430 ? 60 : Math.max(168, H * .2); b.fillStyle = '#fff3cf'; b.beginPath(); b.arc(mx, my, 27, 0, TAU); b.fill(); b.fillStyle = lamp ? '#4b4a8a' : '#181b46'; b.beginPath(); b.arc(mx - 11, my - 6, 23, 0, TAU); b.fill();
  const q = (a) => lamp ? a : mix(a, '#1a1d4a', .72);
  for (let i = 0, X = -20; X < W + 60; i++, X += 118) { bush(X + 64, wt + 8, 104 + (i % 3) * 16, 78 + (i % 2) * 22, q('#2f6340'), { hi: q('#5c9150') }); }
  R(-10, wt, W + 20, gy - wt, q('#d99a56'), { dir: 88, bw: 12, coat: .7, k: 0 }); R(-10, gy - 20, W + 20, 22, q('#8d4a35'), { coat: .4, k: 0 }); R(-10, wt - 6, W + 20, 11, q('#f0c27c'), { dir: 1, coat: .3, k: 0 });
  for (let X = 30; X < W; X += 82) { const cy = wt + (gy - wt) * .42; line([[X, cy - 14, 1], [X + 14, cy, 1], [X, cy + 14, 1], [X - 14, cy, 1]], q('#a4532f'), 3, { closed: 1, even: 1 }); }
  R(-10, gy, W + 20, H - gy + 10, q('#a86a45'), { dir: 1, bw: 14, coat: .7, k: 0 }); line([[-10, gy], [W + 10, gy]], INK2, 1.8, { even: 1 });
  for (let i = 0; i < W / 7; i++) { const X = rr(0, W), y = gy + rr(2, H - gy); line([[X, y], [X + rr(-4, 4), y - rr(7, 17)]], q(i % 3 ? '#4f8a4c' : '#7da653'), 2.4, { even: 1 }); }
  const f = (a, X, y, s) => { b.save(); b.translate(X, y); b.scale(s, s); if (!lamp) b.filter = 'brightness(.42) saturate(.6) hue-rotate(20deg)'; paintFrame(b, a.items(), 2); b.restore(); };
  f(girl, L.jar[0] + L.r * 2.7, H - 26, L.fig); if (W > 700) { const q = bounds(goat.items()), s = L.fig * .95; f(goat, L.jar[0] - L.r * 5 - (q[0] + q[2]) / 2 * s, H - 24 - q[3] * s, s); } return c;
}
function layout() { W = innerWidth; H = innerHeight; k = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * k); cv.height = Math.round(H * k); const r = Math.max(30, Math.min(46, Math.min(W, H) * .11)); L = { r, ground: H - Math.min(170, H * .27), fig: Math.min(.62, H / 1100), jar: [W / 2, H - r * 1.7 - 12] }; L.sky = { x0: 46, x1: W - 46, y0: Math.min(150, H * .26), y1: Math.max(H * .5, L.ground - 70) }; veiled = -9; night = yard(false); lit = yard(true); }

// ---- what flies
let flies = [], inJar = [], glow = 0, glowTo = 0, clock = 0, last = 0, comet = null, stars = []; const bits = [];
const home = (i, n) => { const s = L.sky, cols = W > 700 ? n : Math.min(n, 2), row = Math.floor(i / cols), rows = Math.ceil(n / cols), inRow = Math.min(cols, n - row * cols); return [s.x0 + (s.x1 - s.x0) * ((i % cols) + .5) / inRow, s.y0 + (s.y1 - s.y0) * (row + .5) / rows]; };
function fly(o) { const [hx, hy] = home(o.i, o.n), e = Math.floor(rnd() * 4), a = { ...o, hx, hy, px: e % 2 ? -40 : W + 40, py: rnd() * H * .5, ph: rnd() * 9, glow: 0, sang: false, away: 0, r: 15 }; flies.push(a); return a; }
function light(X, y, r, c, a) { const g = x.createRadialGradient(X, y, r * .1, X, y, r); g.addColorStop(0, c); g.addColorStop(1, c + '00'); x.globalAlpha = a; x.fillStyle = g; x.fillRect(X - r, y - r, r * 2, r * 2); x.globalAlpha = 1; }
function bug(X, y, g, ph, s = 1) { light(X, y + 5, (26 + g * 62) * s, '#ffe67a', .3 + g * .65); x.save(); x.translate(X, y); x.scale(s, s); const f = calm ? .5 : Math.sin(clock / 28 + ph); x.fillStyle = 'rgba(214,232,255,.72)'; for (const d of [-1, 1]) { x.save(); x.rotate(d * (.7 + f * .35)); x.beginPath(); x.ellipse(d * 10, -7, 12, 5.5, d * -.5, 0, TAU); x.fill(); x.restore(); }
  x.fillStyle = '#4a2c1d'; x.beginPath(); x.ellipse(0, -5, 7.5, 9, 0, 0, TAU); x.fill(); x.fillStyle = g > .3 ? '#fff6b8' : '#f0c63c'; x.beginPath(); x.ellipse(0, 8, 8, 10.5, 0, 0, TAU); x.fill(); x.fillStyle = '#fff'; for (const d of [-3, 3]) { x.beginPath(); x.arc(d, -8, 2.5, 0, TAU); x.fill(); } x.fillStyle = '#1b120c'; for (const d of [-3, 3]) { x.beginPath(); x.arc(d, -7.6, 1.2, 0, TAU); x.fill(); } x.restore(); }
function jar() { const [X, y] = L.jar, r = L.r, h = r * 1.35; x.save(); x.translate(X, y); x.fillStyle = 'rgba(190,220,255,.2)'; x.strokeStyle = '#e9f2ff'; x.lineWidth = 3; const p = new Path2D(); p.moveTo(-r * .62, -h); p.lineTo(r * .62, -h); p.quadraticCurveTo(r * 1.1, -h * .8, r, h * .7); p.quadraticCurveTo(r * .9, h, r * .5, h); p.lineTo(-r * .5, h); p.quadraticCurveTo(-r * .9, h, -r, h * .7); p.quadraticCurveTo(-r * 1.1, -h * .8, -r * .62, -h); p.closePath(); x.fill(p);
  inJar.forEach((q, i) => { const a = clock / 900 + i * 2.1; bug(Math.cos(a) * r * .42, h * .1 + Math.sin(a * 1.3) * h * .42, .55 + .3 * Math.sin(clock / 300 + i), i, .62); }); x.stroke(p); x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.ellipse(-r * .58, 0, 4, h * .45, .06, 0, TAU); x.fill(); x.fillStyle = '#b5532f'; x.strokeStyle = INK2; x.lineWidth = 2; x.beginPath(); x.roundRect(-r * .72, -h - 13, r * 1.44, 15, 5); x.fill(); x.stroke(); x.restore(); }
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(50, t - last || 16); last = t; clock += dt; if (!night) return; glow += (glowTo - glow) * (1 - Math.exp(-dt / 260)); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(night, 0, 0);
  const [jx, jy] = L.jar, reach = L.r * 2.2 + glow * Math.hypot(W, H), sing = flies.find((f) => f.glow > .4);
  x.setTransform(k, 0, 0, k, 0, 0); if (glow > .01 || inJar.length) { if (glow > .97) x.drawImage(lit, 0, 0, W, H); else { if (Math.abs(reach - veiled) > 3) { veiled = reach; const v = veil.getContext('2d'), g = v.createRadialGradient(jx, jy, reach * .15, jx, jy, reach); veil.width = Math.round(W); veil.height = Math.round(H); g.addColorStop(0, '#000'); g.addColorStop(.55, '#000a'); g.addColorStop(1, '#0000'); v.fillStyle = g; v.fillRect(0, 0, W, H); v.globalCompositeOperation = 'source-in'; v.drawImage(lit, 0, 0, W, H); } x.globalAlpha = Math.min(1, .45 + glow * 1.4); x.drawImage(veil, 0, 0, W, H); x.globalAlpha = 1; } light(jx, jy, reach * .9, '#ffd876', .16 + glow * .1); }
  if (comet) { x.strokeStyle = '#ffe9a0'; x.lineWidth = 5; x.lineCap = 'round'; const pt = (u) => [L.sky.x0 + (L.sky.x1 - L.sky.x0) * u, comet.y + Math.sin(u * 9) * 26]; x.globalAlpha = .35; x.beginPath(); for (let u = 0; u <= comet.u; u += .02) x.lineTo(...pt(u)); x.stroke(); x.globalAlpha = 1; if (comet.show) { x.strokeStyle = '#ffb02e'; x.lineWidth = 13; x.beginPath(); for (let u = comet.a; u <= Math.min(comet.b, comet.u); u += .01) x.lineTo(...pt(u)); x.stroke(); }
    if (comet.on) comet.u = Math.min(1, (performance.now() - comet.t0) / comet.ms); bug(...pt(comet.u), comet.on ? 1 : .2, 1, 1.35); for (const s of stars) { const [X, y] = pt(s.u); x.fillStyle = s.ok ? '#fff6b8' : '#8fa6d8'; x.font = '700 40px system-ui'; x.textAlign = 'center'; x.fillText('★', X, y - 24); } }
  for (const f of flies) { if (f.away) { f.away += dt; f.px += f.vx * dt; f.py -= dt * .35; } else if (f.to) { f.px += (f.to[0] - f.px) * .13; f.py += (f.to[1] - f.py) * .13; if (Math.hypot(f.px - f.to[0], f.py - f.to[1]) < 9) { f.gone = true; inJar.push(1); sfx.step(inJar.length + 1); } } else { const w = calm ? 0 : 1, wx = f.hx + Math.sin(clock / 1300 + f.ph) * 20 * w, wy = f.hy + Math.cos(clock / 1010 + f.ph) * 16 * w; f.px += (wx - f.px) * .06; f.py += (wy - f.py) * .06; }
    f.glow += ((f === singer ? 1 : 0) - f.glow) * (1 - Math.exp(-dt / 70)); bug(f.px, f.py, f.glow, f.ph, 1.5); if (f.glow > .3) { x.strokeStyle = '#fff3c4'; x.lineWidth = 2.5; for (const d of [-1, 1]) for (const n of [0, 1]) { x.globalAlpha = f.glow * (.8 - n * .3); x.beginPath(); x.arc(f.px, f.py, 40 + n * 11 + (clock / 40 % 8), d > 0 ? -.5 : Math.PI - .5, d > 0 ? .5 : Math.PI + .5); x.stroke(); } x.globalAlpha = 1; } }
  flies = flies.filter((f) => !f.gone && f.away < 1600); for (const b of bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += dt * .0004; x.globalAlpha = Math.max(0, 1 - b.t / 800); x.fillStyle = '#ffe67a'; x.beginPath(); x.arc(b.x, b.y, 3, 0, TAU); x.fill(); } x.globalAlpha = 1; while (bits[0]?.t > 800) bits.shift();
  jar();
}
const spark = (X, y, n = 14) => { for (let i = 0; i < n; i++) { const a = rnd() * TAU, v = .05 + rnd() * .16; bits.push({ x: X, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0 }); } };

// ---- the evening
let singer = null, round = 0, set = null, target = null, touch = () => {}, SETS = [], POOL = [], missed = 0, tries = 0, stage = 'load'; const G = (window.__game = { get stage() { return stage; }, get flies() { return flies.filter((f) => !f.away && !f.to).map((f) => ({ x: f.px, y: f.py, ok: f.ok, sang: f.sang })); }, get comet() { return comet; }, get words() { return SETS; }, get right() { return tries - missed; } });
const live = () => flies.filter((f) => !f.away && !f.to);
async function word(o, on) { stage = 'word'; $('again').hidden = false; await say(o, on); }
/** One set of fireflies: they sing in turn until the right one is caught. */
async function catchOne(o, n, near) {
  const id = ++round, others = shuffle(POOL.filter((w) => w.who === o.who && !!w.cut === !!o.cut && unlike(w, o))).sort((a, b) => near ? b.like(o) - a.like(o) : a.like(o) - b.like(o)).slice(0, Math.max(6, n * 2)), pick = shuffle(others).slice(0, n - 1), all = shuffle([o, ...pick]); all.forEach((w) => tape(w.audio)); flies = flies.filter((f) => f.to || f.away);
  all.forEach((w, i) => fly({ w, i, n: all.length, ok: w === o })); stage = 'catch'; let done; const caught = new Promise((r) => { done = r; }), first = { ok: true }; let hold = false;
  touch = (X, y) => { const f = live().sort((a, b) => Math.hypot(a.px - X, a.py - y) - Math.hypot(b.px - X, b.py - y))[0]; if (!f || Math.hypot(f.px - X, f.py - y) > 86) return; if (!f.sang && f !== singer) { f.py -= 14; sfx.tick(); return; } // not one that has yet to sing: that could only be luck
    if (f.ok) { touch = () => {}; singer = null; hush(); f.to = L.jar; spark(f.px, f.py); sfx.pop(); for (const q of live()) { q.away = 1; q.vx = q.px < W / 2 ? -.2 : .2; } done(first.ok); }
    else { first.ok = false; f.away = 1; f.vx = f.px < W / 2 ? -.3 : .3; sfx.soft(); hold = true; hush(); if (singer === f) singer = null; tip('Not that one. Listen again.'); setTimeout(async () => { if (id !== round) return; await word(o); await wait(350); hold = false; if (id === round) stage = 'catch'; }, 260); } };
  (async () => { await wait(620); let turn = 0; while (id === round && live().some((f) => f.ok)) { if (hold) { await wait(80); continue; } const f = live()[turn++ % live().length]; const heard = await say(f.w, () => { singer = f; f.sang = true; }); if (singer === f) singer = null; if (!heard && !hold) continue; await wait(near ? 330 : 430); if (turn && turn % (live().length * 2) === 0 && id === round && !hold && live().some((q) => q.ok)) { tip('This is the word.'); await word(o); stage = 'catch'; await wait(500); tip('Which one sang it?'); } } })();
  replay = async () => { if (hold) return; hold = true; singer = null; await word(o); await wait(300); hold = false; stage = 'catch'; };
  const ok = await caught; round++; tries++; if (!ok) missed++; return ok;
}
let replay = () => {};
/** A sentence flies past, and the word is somewhere in it. */
async function listen(o, line) {
  stage = 'line'; $('again').hidden = false; flies = []; const y = (L.sky.y0 + L.sky.y1) / 2; await tape(line.audio); let got = false, go = 0;
  comet = { u: 0, on: false, y, a: line.from / line.s, b: line.to / line.s, show: false }; stars = []; tip('Now a whole sentence. Touch when the word flies by!'); replay = () => {}; await wait(1500); await word(o); stage = 'line'; await wait(700);
  while (!got && go < 3) { stars = []; comet.show = go === 2; Object.assign(comet, { u: 0, t0: performance.now(), on: true }); let pressed = null; touch = () => { if (pressed !== null || !comet.on) return; const s = (performance.now() - comet.t0) / 1000; pressed = s; const ok = s >= line.from - .05 && s <= line.to + .85; stars.push({ u: Math.min(1, s / line.s), ok }); if (ok) { got = true; sfx.cheer(); } else sfx.soft(); };
    await say(line, (ms) => { comet.ms = ms; comet.t0 = performance.now(); }); comet.on = false; await wait(450); touch = () => {}; if (!got) { go++; if (go < 3) { tip(pressed === null ? 'It was in there. Once more!' : 'Nearly! Once more.'); await word(o); stage = 'line'; await wait(500); } } }
  tries++; if (!got) missed++; comet.show = true; await wait(got ? 500 : 200); comet = null; stars = []; tip(''); const mark = nice(line.yo).split(/\s+/), words = o.yo.normalize('NFC').toLowerCase().split(' '), plain = (t) => t.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}-]/gu, ''), i = mark.findIndex((_, j) => words.every((w, n) => plain(mark[j + n] ?? '') === plain(w))); if (i >= 0) { mark[i] = '<mark>' + mark[i]; mark[i + words.length - 1] += '</mark>'; }
  await card(`<b class="long" lang="yo">${mark.join(' ')}</b><span>${nice(line.en)}</span>`, line);
}
/** What it means, in the light of the jar. */
async function card(html, voice) { stage = 'card'; $('again').hidden = true; const c = $('card'); c.innerHTML = `<button type="button">${html}</button>`; c.hidden = false; const b = c.firstChild; let gone; const over = new Promise((r) => { gone = r; }), t0 = performance.now(); c.onclick = () => { if (performance.now() - t0 > 700) gone(); }; b.focus({ preventScroll: true }); (async () => { await wait(300); await say(voice); await wait(1500); gone(); })(); await over; hush(); c.hidden = true; c.onclick = null; }
const picture = (o) => (o.image ? `<img src="${at(o.image)}" alt="">` : '');

async function evening() {
  missed = tries = 0; flies = []; inJar = []; glowTo = 0; let lines = 0; const total = SETS.length; bar(0, total);
  for (const [i, o] of SETS.entries()) { target = o; inJar = []; glowTo = 0; tip(i ? 'A new word. Listen!' : 'Listen to this word.'); touch = () => {}; await wait(i ? 500 : 300); big(o); await word(o); await wait(420); await word(o); await wait(350); big(null); tip(i ? '' : 'Which firefly sings it? Wait for its song, then touch it.');
    const times = i < 1 ? 3 : 2; for (let j = 0; j < times; j++) { await catchOne(o, i < 1 ? 2 + Math.min(j, 1) : i < 3 ? 3 : 4, i > 1 && j > 0); tip(''); glowTo = .12 * (j + 1); await wait(420); }
    glowTo = 1; sfx.cheer(); $('again').hidden = true; await wait(420); await card(`${picture(o)}<b lang="yo">${nice(o.yo)}</b><span>${nice(o.en)}</span>`, o);
    if (o.lines?.length && lines < 2 && i) { lines++; glowTo = .15; await listen(o, o.lines[Math.floor(rnd() * Math.min(2, o.lines.length))]); } bar(i + 1, total); }
  stage = 'end'; $('again').hidden = true; tip(''); const f = finale(`<p class="soon">${path.active ? 'You will meet these words in your next classes.' : 'The words of tonight'}</p><div class="night">${SETS.map((o, i) => `<button type="button" data-i="${i}">${picture(o)}<span lang="yo">${nice(o.yo)}</span><small>${nice(o.en)}</small></button>`).join('')}</div>`, evening, { best: false });
  f.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => say(SETS[+b.dataset.i]); });
}
/** The word to catch, shown as a firefly in the middle while it is said. */
function big(o) { flies = flies.filter((f) => f.to || f.away); singer = null; if (o) { const f = fly({ w: o, i: 0, n: 1, ok: true }); f.px = W / 2; f.py = f.hy - 40; singer = f; } else for (const f of flies) { f.away = 1; f.vx = .15; } }
const bar = (n, of) => { shell.progressEl.innerHTML = ''; for (let i = 0; i < of; i++) { const s = document.createElement('i'); s.style.cssText = `display:inline-block;width:20px;height:20px;border-radius:50%;margin:0 3px;background:${i < n ? '#ffd23f' : '#ffffff55'};${i < n ? 'box-shadow:0 0 12px #ffd23f' : ''}`; shell.progressEl.append(s); } shell.progressEl.setAttribute('aria-label', `${n} of ${of} words`); };

const shell = createShell({ kit: false, onStart: async () => { await ready; evening(); } }); document.querySelector('.replay-btn')?.remove(); document.querySelector('.ear')?.remove(); $('again').hidden = true;
const ready = fetch('../weekly/words.json').then((r) => r.json()).then((d) => { const p = plan(d.weeks, Math.min(46, Math.max(1, +Q.get('words') || 3)), Q.get('take') ?? new Date().toDateString()); SETS = p.sets; POOL = p.pool; SETS.forEach((o) => { tape(o.audio).catch(() => {}); if (o.image) new Image().src = at(o.image); }); stage = 'ready'; });
cv.addEventListener('pointerdown', (e) => { e.preventDefault(); touch(e.clientX, e.clientY); }); $('again').onclick = () => replay();
addEventListener('keydown', (e) => { if (/^[1-4]$/.test(e.key)) { const f = live().sort((a, b) => a.hy - b.hy || a.hx - b.hx)[+e.key - 1]; if (f) touch(f.px, f.py); } else if (e.key === ' ' && comet) { e.preventDefault(); touch(0, 0); } });
addEventListener('resize', () => { layout(); flies.forEach((f) => { [f.hx, f.hy] = home(f.i, f.n); }); }); layout(); requestAnimationFrame(frame);
