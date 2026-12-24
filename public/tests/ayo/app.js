// A sowing game for two (../README.md; rules in rules.js, picture in paint.js). Mode: "use" -- the language is how the seeds are
// counted, never a question, so nothing here is ever recorded as known.
// ?players=1|2 skips the choice, ?seed=7 makes the computer repeatable, ?first=1 lets the other side begin.
import { createShell, audio, onTap, finale, el, memory, realTime, reducedMotion } from '../engine/engine.js';
import { recordingOf } from '../engine/recording.js';
import { start, legal, move, choose, seeded, owner } from './rules.js';
import { numberIds } from './numbers.js';
import { layout, still, seedSprites, ring, TIN } from './paint.js';

const $ = (id) => document.getElementById(id), params = new URLSearchParams(location.search);
const random = params.has('seed') ? seeded(+params.get('seed')) : Math.random;
const FALL = 175, QUICK = 60; // ms for a seed to fall, which is also the time from one to the next; the same once the child has tapped to hurry
const shell = createShell({ kit: false, buffer: false, lockBudget: 20000, onStart: begin, onIdle: () => { nudge = performance.now(); wake(); } });

// ---------------------------------------------------------------- numbers
const spoken = new Map(); // n -> { id, display, url }
const ready = fetch(new URL('../content/content.json', import.meta.url)).then((r) => r.json()).then(async (kit) => {
  for (const [n, id] of numberIds(kit.words)) { const r = await recordingOf(id, 'hear'); if (r && !r.standIn) spoken.set(n, r); }
  await audio.preload([...spoken.values()].map((r) => r.url));
}).catch((e) => console.error(e));
const heard = new Set();
let onCard = null;
function card(n, text = '') { const w = n ? spoken.get(n) : null; onCard = w ?? null; $('card').classList.toggle('count', !!n); $('num').textContent = n || ''; $('say').textContent = w ? w.display : text; $('say').lang = w ? 'yo' : 'en'; $('say').hidden = !$('say').textContent; }
/** Show n, and say it if it has been recorded. Resolves when the word is over: the next number must not appear under this one's name. */
async function count(n) { card(n); LOG.shown.push(n); const w = spoken.get(n); if (!w || fast) return; heard.add(w.id); LOG.said.push(n); await audio.play(w.url); }

// ---------------------------------------------------------------- sounds: a seed on wood, each a little different
function tok(up = 0, vol = .3) {
  const { ctx, bus } = audio, t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), f = (430 + Math.random() * 50) * 2 ** (Math.min(up, 14) / 24);
  o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .55, t + .05); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .075); o.connect(g).connect(bus.sfx); o.start(t); o.stop(t + .08);
  const n = ctx.createBufferSource(), b = ctx.createBuffer(1, ctx.sampleRate * .02, ctx.sampleRate), d = b.getChannelData(0), h = ctx.createBiquadFilter(), k = ctx.createGain(); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  h.type = 'bandpass'; h.frequency.value = 2300; h.Q.value = 1.4; k.gain.value = vol * .9; n.buffer = b; n.connect(h).connect(k).connect(bus.sfx); n.start(t);
}
const scoop = () => { for (let i = 0; i < 3; i++) setTimeout(() => tok(i * 2, .1), i * 38); };

// ---------------------------------------------------------------- picture
let L, sprites, state = start(), two = false, busy = false, fast = false, chosen = null, nudge = 0, frame = 0, round = 0;
const LOG = { moves: [], shown: [], said: [] };
const seeds = Array.from({ length: 48 }, (_, i) => ({ i, at: Math.floor(i / 4), slot: i % 4, x: 0, y: 0, z: 0, from: null }));
const piles = Array.from({ length: 14 }, () => []); // houses 0-11, then the two trays
const still2d = $('still').getContext('2d'), g2 = $('moving').getContext('2d');

function spot(place, slot) {
  if (place > 11) { // a tray: rows of seeds, filling from its near end
    const t = L.trays[place - 12], r = L.seed, cols = Math.max(2, Math.floor((t.w - 22) / (r * 2))), rows = Math.max(1, Math.floor((t.h - 30) / (r * 1.95))), k = slot % (cols * rows), over = Math.floor(slot / (cols * rows)), gap = (t.w - 22 - r * 2) / (cols - 1);
    return { x: t.x + 11 + r + (k % cols) * gap + (over ? r * .5 : 0) + Math.sin(slot * 5) * 1.5, y: t.y + t.h - 16 - r - Math.floor(k / cols) * r * 1.95 - over * 4 + Math.cos(slot * 3) * 1.5 };
  }
  const c = L.houses[place], ring1 = 9, over = Math.floor(slot / ring1), k = slot % ring1, a = k * 2.39996 + place * 1.3 + over * .9, d = L.seed * 1.2 * Math.sqrt(k + (over ? .7 : .35)), sx = Math.min(1.35, L.rx / L.ry), sy = Math.min(1.35, L.ry / L.rx);
  return { x: c.cx + Math.cos(a) * d * Math.max(1, sx), y: c.cy + Math.sin(a) * d * Math.max(1, sy) - over * 5 };
}
const ease = (t) => 1 - (1 - t) ** 2;
function go(s, to, { ms = FALL, arc = 0, z = 0, bounce = 0, wait = 0 } = {}) {
  if (reducedMotion()) { ms = 1; arc = bounce = 0; }
  s.from = { x: s.x, y: s.y, z: s.z, t: performance.now() + wait }; s.to = { ...to, z }; s.ms = ms; s.arc = arc; s.bounce = bounce; wake();
}
function settle(place, but) { piles[place].forEach((s, k) => { s.at = place; s.slot = k; if (s !== but) { const p = spot(place, k); if (Math.hypot(p.x - (s.to?.x ?? s.x), p.y - (s.to?.y ?? s.y)) > .5) go(s, p, { ms: 160 }); } }); }
function wake() { frame ||= requestAnimationFrame(draw); }
function draw(now) {
  frame = 0; now = performance.now(); g2.clearRect(0, 0, L.W, L.H); let moving = false;
  const mine = !busy && !document.querySelector('.panel') && round && !state.over && human(state.turn), pulse = now - nudge < 1500 && !reducedMotion() ? 3 * Math.abs(Math.sin((now - nudge) / 240)) : 0;
  if (mine) for (const h of legal(state)) ring(g2, L.houses[h], L, TIN.yellow, 4 + pulse, pulse / 2);
  if (pulse) moving = true;
  if (chosen !== null) ring(g2, L.houses[chosen], L, TIN.white, 6);
  for (const s of seeds) if (s.from) {
    const t = (now - s.from.t) / s.ms;
    if (t < 0) { moving = true; continue; }
    if (t < 1) { const e = s.arc ? t : ease(t); s.x = s.from.x + (s.to.x - s.from.x) * e; s.y = s.from.y + (s.to.y - s.from.y) * e; s.z = s.from.z + (s.to.z - s.from.z) * (s.bounce ? t * t : e) + s.arc * Math.sin(Math.PI * t); moving = true; continue; }
    s.x = s.to.x; s.y = s.to.y; const b = (now - s.from.t - s.ms) / 150;
    if (s.bounce && b < 1) { s.z = s.to.z + s.bounce * Math.sin(Math.PI * b); moving = true; } else { s.z = s.to.z; s.from = null; }
  }
  const order = [...seeds].sort((a, b) => (a.z > 12) - (b.z > 12) || a.slot - b.slot), r = L.seed;
  for (const s of order) { g2.fillStyle = 'rgba(33,20,14,.55)'; g2.beginPath(); g2.ellipse(s.x + 1 + s.z * .16, s.y + r * .3 + s.z * .12, r * 1.02, r * .86, 0, 0, 7); g2.fill(); }
  for (const s of order) { const p = sprites[s.i % 6], k = 1 + s.z * .004, q = p.s * k; g2.drawImage(p.c, s.x - q / 2, s.y - s.z - q / 2, q, q); }
  // how many are in each house: a numeral in the corner between houses, always the right way up
  g2.font = '700 17px Andika'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.lineJoin = 'round';
  L.houses.forEach((c, h) => { const n = piles[h].length, x = c.x + (L.tall ? (h < 6 ? c.w - 11 : 11) : 13), y = c.y + (L.tall || h > 5 ? 13 : c.h - 12); g2.fillStyle = TIN.white; g2.strokeStyle = TIN.black; g2.lineWidth = 2.5; g2.beginPath(); g2.arc(x, y, 12.5, 0, 7); g2.fill(); g2.stroke(); g2.fillStyle = TIN.black; g2.fillText(n, x, y + 1); });
  if (moving) wake();
}
const buttons = Array.from({ length: 12 }, (_, h) => { const b = el('button', 'house'); $('houses').append(b); onTap(b, () => tapped(h), { feedback: false }); return b; });
function place(e, x, y, w, h) { Object.assign(e.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); }
function resize() {
  const W = innerWidth, H = innerHeight, dpr = Math.min(2, devicePixelRatio || 1); L = layout(W, H);
  for (const c of [still2d, g2]) { c.canvas.width = W * dpr; c.canvas.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); }
  still(still2d, L); sprites = seedSprites(L.seed, dpr);
  L.houses.forEach((c, h) => place(buttons[h], c.x, c.y, c.w, c.h));
  const side = 76, hs = 60; // clear of home and "how to play"
  if (L.tall) { place($('card'), side, 8, W - 2 * side, hs); place($('plate1'), 8, 76, W / 2 - 14, 38); place($('plate0'), W / 2 + 6, 76, W / 2 - 14, 38); }
  else { const cw = Math.min(250, W * .29), pw = Math.min(210, (W - 2 * side - cw - 24) / 2); place($('card'), (W - cw) / 2, 8, cw, hs); place($('plate1'), (W - cw) / 2 - 12 - pw, 15, pw, 46); place($('plate0'), (W + cw) / 2 + 12, 15, pw, 46); }
  for (const s of seeds) { s.from = null; s.z = 0; }
  piles.forEach((p, i) => p.forEach((s, k) => { Object.assign(s, spot(i, k)); s.to = { x: s.x, y: s.y, z: 0 }; }));
  wake();
}
function lay() { piles.forEach((p) => (p.length = 0)); seeds.forEach((s, i) => piles[Math.floor(i / 4)].push(s)); piles.forEach((_, h) => { if (h < 12) settle(h); }); }

// ---------------------------------------------------------------- play
const human = (p) => two || p === 0, name = (p) => (two ? ['Red', 'Blue'][p] : ['You', 'Computer'][p]);
function plates() { for (const p of [0, 1]) { const e = $('plate' + p); e.classList.toggle('on', !state.over && !!round && state.turn === p); e.querySelector('span').textContent = name(p); e.querySelector('b').textContent = piles[12 + p].length; } }
/** Wait, but not once the child is hurrying. */
async function beat(ms) { const end = performance.now() + ms; while (!fast && performance.now() < end) await realTime(Math.min(30, Math.max(1, end - performance.now()))); }
let decided = null;
function tapped(h) {
  if (busy || state.over || !round) return; // while seeds are being sown any touch hurries them: see below
  if (!human(state.turn)) return;
  if (!legal(state).includes(h)) { tok(-8, .12); nudge = performance.now(); wake(); return; }
  decided?.(true); play(h);
}
addEventListener('pointerdown', (e) => { if (busy && round && !e.target.closest('.panel, .home-btn, #help, .finale') && !fast) { fast = true; audio.stop(); } }, true);

function turn() {
  busy = false; fast = false; chosen = null; plates();
  const ok = human(state.turn) ? legal(state) : [];
  buttons.forEach((b, h) => { const n = state.board[h]; b.toggleAttribute('data-choice', ok.includes(h)); b.tabIndex = ok.includes(h) ? 0 : -1; b.setAttribute('aria-label', `${name(owner(h))}, house ${h % 6 + 1}, ${n} seed${n === 1 ? '' : 's'}`); });
  card(0, two ? `${name(state.turn)} to play` : human(state.turn) ? 'Your turn' : 'Computer’s turn');
  if (ok.length) { shell.unlock(); decided = shell.decision({ options: ok.length, by: 'none' }); wake(); } else computer();
}
async function computer() {
  const mine = round; busy = true; shell.lock(); await beat(450);
  if (mine !== round) return;
  const h = choose(state, random); chosen = h; wake(); await beat(420); if (mine === round) play(h);
}
async function play(h) {
  const mine = round, p = state.turn, r = move(state, h), hand = piles[h].splice(0); busy = true; shell.lock(); chosen = h; LOG.moves.push(h);
  const gone = () => mine !== round;
  hand.forEach((s, k) => { s.slot = k; go(s, { x: s.x, y: s.y }, { ms: 130, z: 30 }); }); scoop(); await beat(170);
  for (let i = 0; i < r.sown.length; i++) {
    if (gone()) return;
    const house = r.sown[i], s = hand.shift(), c = L.houses[house], ms = fast ? QUICK : FALL;
    piles[house].push(s); settle(house, s); go(s, spot(house, piles[house].length - 1), { ms, bounce: 7, arc: 10 });
    hand.forEach((q, k) => { q.slot = k; const a = k * 2.4, d = L.seed * .9 * Math.sqrt(k); go(q, { x: c.cx + Math.cos(a) * d, y: c.cy + Math.sin(a) * d }, { ms, z: 34 }); });
    await realTime(ms); if (gone()) return;
    tok(i); await count(i + 1);
  }
  chosen = null; wake(); await beat(r.taken.length ? 380 : 260);
  for (const { house, n } of r.taken) {
    chosen = house; wake(); await beat(200);
    for (let k = 0; k < n; k++) {
      if (gone()) return;
      const s = piles[house].pop(), to = 12 + p, ms = fast ? 90 : 260; piles[to].push(s); s.slot = 100 + piles[to].length; go(s, spot(to, piles[to].length - 1), { ms, arc: 46, bounce: 5 });
      await realTime(ms); if (gone()) return; tok(piles[to].length % 12, .32); plates(); await count(piles[to].length); await beat(90); // the count goes on from what is already in the tray
    }
    chosen = null;
  }
  if (gone()) return;
  state = r.state;
  if (state.over) return end(mine);
  turn();
}
async function end(mine) {
  chosen = null; decided = null; buttons.forEach((b) => b.removeAttribute('data-choice'));
  if (state.over.swept) {
    card(0, state.over.why === 'cannot move' ? `${name(state.turn)} cannot move` : 'No more to take'); await beat(1100);
    for (let h = 0; h < 12; h++) while (piles[h].length) { if (mine !== round) return; const s = piles[h].pop(), to = 12 + owner(h); piles[to].push(s); s.slot = 100 + piles[to].length; go(s, spot(to, piles[to].length - 1), { ms: 240, arc: 40, bounce: 4 }); tok(piles[to].length % 12, .2); plates(); await realTime(QUICK); }
  }
  plates(); await beat(700); if (mine !== round) return;
  for (const id of heard) memory.seen(id, true, { kind: 'shown' });
  const w = state.over.winner, text = w === null ? 'A draw' : two ? `${name(w)} wins` : w === 0 ? 'You win' : 'The computer wins';
  card(0, text);
  finale(`<div class="result"><span>${text}</span><div><b class="r1">${state.store[1]}</b><b class="r0">${state.store[0]}</b></div></div>`, deal, two ? { best: false } : { score: state.store[0] });
}
let firstNext = +params.get('first') === 1 ? 1 : 0;
/** A new game: every seed goes back to its house. Who begins alternates. */
async function deal() { round++; const mine = round; busy = true; state = start(firstNext); firstNext = 1 - firstNext; chosen = null; LOG.moves = []; LOG.shown = []; LOG.said = []; lay(); plates(); scoop(); await realTime(420); await ready; if (mine === round) turn(); }

// ---------------------------------------------------------------- panels
function panel(html) { const p = document.body.appendChild(el('div', 'panel', `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`)); wake(); return p; }
function begin() {
  const n = +params.get('players'); if (n === 1 || n === 2) { two = n === 2; deal(); return; }
  const p = panel('<div class="row"><button class="one" data-choice>Play the computer</button><button class="two" data-choice>Two players</button></div>');
  shell.unlock(); shell.clearIdle();
  for (const b of p.querySelectorAll('button')) b.addEventListener('click', () => { two = b.classList.contains('two'); p.remove(); deal(); });
}
$('help').addEventListener('click', () => {
  if (document.querySelector('.rules')) return;
  const p = panel(`<h1>How to play</h1><ol><li>Tap a house on your side: its seeds are sown one by one into the next houses, anticlockwise.</li>
<li>If the last seed makes two or three in the other player’s house, you take them, and any twos or threes just before it.</li>
<li>First to 25 seeds wins. If someone cannot move, seeds left go to the side they lie on, and the most wins.</li></ol><button class="plain">OK</button>`);
  p.classList.add('rules'); const shut = () => { p.remove(); wake(); }; p.querySelector('button').addEventListener('click', shut); p.addEventListener('click', (e) => { if (e.target === p) shut(); }); p.querySelector('button').focus();
});
$('card').addEventListener('click', () => { if (!busy && onCard) audio.play(onCard.url); });

resize(); lay(); resize(); plates(); card(0, 'Sow and take'); addEventListener('resize', resize); document.fonts?.load('700 17px Andika').then(wake);
window.__game = { get state() { return state; }, get busy() { return busy; }, get turn() { return state.turn; }, get legal() { return legal(state); }, get two() { return two; }, piles, LOG, spoken, choose: (r) => choose(state, r), seeded,
  tap: (h) => buttons[h].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' })), get layout() { return L; } };
