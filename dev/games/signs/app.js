// What the Sign Says: words stand in a yard as wooden signs. Push them together into a sentence, and it comes true. The rules are in rules.js, the yards in yards.js.
//   ?yard=3   begin there      &one   only that yard      ?first=1   show me first: a yard with a new kind of sentence is played step by step with a guide, and the next one without it
//   (&one: the same yard twice, first with the guide and then without). A word has its picture on the sign in the first yard where it stands. “Show me” brings the guide at any time.
import { createShell, sfx, finale, progressStrip, confetti, reducedMotion, first, audio, setPace } from '../engine/engine.js';
import { media } from '../engine/media.js';
import { T, use, reseed, rr, R, line, mix, dk, lt, INK2 } from '../artkit/core.js';
import { bush, okadaFrame } from '../artkit/props.js';
import { paintFrame } from '../artkit/puppet.js';
import { STRIPS } from '../slides/art/meta.js';
import { open, step, walk, copy, asleep, hungry, region, solve, same, near, DIRS } from './rules.js';
import { YARDS, LINES, MEANS } from './yards.js';
setPace(1);
const $ = (id) => document.getElementById(id), art = (n) => media(new URL(`../slides/art/${n}.webp`, import.meta.url).href), wait = (ms) => new Promise((r) => setTimeout(r, ms)), calm = reducedMotion(), px = Math.min(2, devicePixelRatio || 1);
const SHEET = { ajaD: 'dog', ewure: 'goat', ologbo: 'cat' }, PIC = { ajá: 'dog', 'ewúrẹ́': 'goat', 'ológbò': 'cat', 'sùn': 'one-sleep-child', 'sáré': 'one-run-child', 'jẹun': 'one-eat-child', 'lórí igi': 'pos-on', 'lábẹ́ igi': 'pos-under', 'lórí tábìlì': 'pos-on', 'lábẹ́ tábìlì': 'pos-under', ebi: 'one-hungry-child' }, KIND = { ajá: 'n', 'ewúrẹ́': 'n', 'ológbò': 'n', ebi: 'n', 'sùn': 'v', 'sáré': 'v', 'jẹun': 'v', pa: 'v', 'wà': 'v' };
const sets = await fetch('../units/sets.json').then((r) => r.json()), heard = new Map(Object.values(sets).flatMap((s) => [...s.lines, ...s.frames]).filter((l) => l.audio).map((l) => [l.yo, l.audio]));
const ONE = new URLSearchParams(location.search).has('one'); let n = Math.max(0, Math.min(YARDS.length - 1, (+new URLSearchParams(location.search).get('yard') || 1) - 1)), S = null, past = [], C = 50, els = null, busy = false, strip = null, phase = 'start', queue = []; const made = new Map(), met = new Set(); let shownHere = new Set(), pushed = 0, guided = false, alone = false, way = null; /* guided: the guide is showing; alone: the second time through the same yard */

// ---- painting
const paintOn = (c, w, h, seed, fn) => { c.width = Math.round(w * px); c.height = Math.round(h * px); const g = c.getContext('2d'); g.scale(px, px); use(g); reseed(seed); fn(g); return c; };
{ const c = document.createElement('canvas'); c.width = c.height = 4; paintFrame(c.getContext('2d'), okadaFrame({ rider: 'father', passenger: 'beads', colour: 'red', facing: 'right' }), 1); } // the paper's grain takes its scale from the first puppet part painted
function land(B) {
  const y = YARDS[n], c = $('land'); c.style.width = innerWidth + 'px'; c.style.height = innerHeight + 'px'; paintOn(c, innerWidth, innerHeight, 11 + n, () => {
    R(-20, -20, innerWidth + 40, innerHeight + 40, '#8fa867', { dir: 1, bw: 26, coat: .7, k: 0 }); R(B.x - 5, B.y - 5, C * S.W + 10, C * S.H + 10, '#d99c6a', { dir: 1, bw: 20, coat: .7, k: 0 });
    for (let i = 0; i < 26; i++) { const X = B.x + rr(6, C * S.W - 6), Y = B.y + rr(6, C * S.H - 6); line([[X, Y], [X + rr(6, 16), Y + rr(-2, 2)]], '#c07f4e', 2, { even: 1 }); }
    const wall = (x, y2) => x >= 0 && y2 >= 0 && x < S.W && y2 < S.H && S.wall.has(y2 * S.W + x);
    for (let Y = 0; Y < S.H; Y++) for (let X = 0; X < S.W; X++) { if (!wall(X, Y)) continue; const a = B.x + X * C, b = B.y + Y * C; R(a - .5, b, C + 1, C, '#c9764a', { dir: 1, bw: 9, coat: .5, k: 0 }); R(a - .5, b, C + 1, C * .2, mix('#c9764a', T.white, .28), { dir: 1, bw: 7, coat: .4, k: 0 }); }
    for (let Y = 0; Y < S.H; Y++) for (let X = 0; X < S.W; X++) { if (!wall(X, Y)) continue; const a = B.x + X * C, b = B.y + Y * C; if (!wall(X, Y + 1)) line([[a, b + C], [a + C, b + C]], INK2, 3, { even: 1 }); if (!wall(X - 1, Y)) line([[a, b], [a, b + C]], INK2, 3, { even: 1 }); if (!wall(X + 1, Y)) line([[a + C, b], [a + C, b + C]], INK2, 3, { even: 1 }); if (!wall(X, Y - 1)) line([[a, b], [a + C, b]], INK2, 3, { even: 1 }); }
    const gx = B.x + S.gate % S.W * C, gy = B.y + Math.floor(S.gate / S.W) * C; R(gx, gy, C, C, '#f3d58a', { dir: 3, bw: 8, coat: .3, k: 0 });
    line([[B.x - 5, B.y + C * S.H + 5], [B.x + C * S.W + 5, B.y + C * S.H + 5]], INK2, 3, { even: 1 }); for (const X of [B.x - 5, B.x + C * S.W + 5]) line([[X, B.y - 5], [X, B.y + C * S.H + 5]], INK2, 3, { even: 1 }); line([[B.x - 5, B.y - 5], [B.x + C * S.W + 5, B.y - 5]], INK2, 3, { even: 1 });
    for (let X = 30; X < innerWidth + 40; X += 120) { bush(X, innerHeight + 4, 40, 26, '#4c7f45'); }
  });
}
function boardPic() { return paintOn(document.createElement('canvas'), C, C, 5, () => { const w = C * .96, x = C * .02, h = C * .64; R(C * .45, C * .7, C * .1, C * .26, '#7a5636', { coat: .3, k: 0 }); R(x, C * .08, w, h, '#f0d6a0', { dir: 1, bw: 7, coat: .5, k: .4 }); line([[x, C * .08, 1], [x + w, C * .08, 1], [x + w, C * .08 + h, 1], [x, C * .08 + h, 1]], INK2, 2.4, { closed: 1, even: 1 }); }); }

// ---- the yard on the page
const ruler = document.createElement('canvas').getContext('2d'); await document.fonts.load('700 100px Andika', 'ẹ́').catch(() => {}); /** how wide a word is when its letters are 1 high */ const wide1 = (t) => { ruler.font = '700 100px Andika, system-ui, sans-serif'; return ruler.measureText(t).width / 100; };
const put = (e, c, z = 0) => { const y = Math.floor(c / S.W); e.style.transform = `translate(${c % S.W * C}px, ${y * C}px)`; e.style.zIndex = y * 10 + 10 + z; }, node = (cls, ...kids) => { const e = document.createElement('div'); e.className = 'it ' + cls; e.style.width = e.style.height = C + 'px'; e.append(...kids); $('board').append(e); return e; }, img = (name) => Object.assign(new Image(), { src: art(name), alt: '' });
function build() {
  const W = innerWidth, H = innerHeight, low1 = H < 500 && W > H, wide = W > H, top = low1 ? 10 : wide ? 144 : 168, low = wide ? 8 : 122, side = wide ? 178 : 8; C = Math.floor(Math.min((W - side * 2) / S.W, (H - top - low) / S.H, 92)); const B = { x: Math.round((W - C * S.W) / 2), y: Math.round(top + Math.max(0, (H - top - low - C * S.H) / 2)) };
  Object.assign($('board').style, { left: B.x + 'px', top: B.y + 'px', width: C * S.W + 'px', height: C * S.H + 'px' }); $('board').replaceChildren(); land(B);
  const line1 = low1 ? { left: '8px', width: B.x - 20 + 'px', top: '74px', height: '116px' } : { left: '8px', width: W - 16 + 'px', top: (wide ? 66 : 62) + 'px', height: (wide ? 72 : 100) + 'px' }; Object.assign($('says').style, line1); Object.assign($('hint').style, line1); document.body.classList.toggle('low', low1);
  Object.assign($('pad').style, wide ? { right: '8px', bottom: '14px' } : { right: '10px', bottom: 'calc(env(safe-area-inset-bottom) + 8px)' }); Object.assign($('tools').style, wide ? { left: '8px', bottom: '14px', flexDirection: 'column' } : { left: '10px', bottom: 'calc(env(safe-area-inset-bottom) + 8px)', flexDirection: 'column' });
  const pic = boardPic(), showing = (w) => first.on && PIC[w] && (!met.has(w) || shownHere.has(w)); els = { signs: [], animals: [], food: new Map() };
  for (const s of S.signs) { const c = document.createElement('canvas'), b = document.createElement('b'); c.width = pic.width; c.height = pic.height; c.getContext('2d').drawImage(pic, 0, 0); b.lang = 'yo'; b.textContent = s.w.replace(' ', '\n'); b.style.fontSize = Math.min(C * (s.w.includes(' ') ? .29 : .44), C * .84 / Math.max(...s.w.split(' ').map(wide1))) + 'px'; const e = node('sign ' + (KIND[s.w] ?? 'p') + (s.w.includes(' ') ? ' two' : ''), c, b); if (showing(s.w)) { shownHere.add(s.w); e.append(img(PIC[s.w])); } els.signs.push(e); }
  for (const s of S.signs) met.add(s.w);
  for (const a of S.animals) { const z = document.createElement('i'); z.textContent = 'z'; els.animals.push(node('beast', img(SHEET[a.id]), z)); }
  if (S.tree !== null) put(node('tree', img('tree')), S.tree, -2); if (S.table !== null) put(node('table', img('table')), S.table, -2); for (const f of S.food) { const e = node('food', img('iyanplate')); put(e, f); els.food.set(f, e); }
  put(node('out', Object.assign(document.createElement('span'), { textContent: 'way out' })), S.gate, -5); els.spot = node('spot'); els.arrow = node('arrow', Object.assign(document.createElement('span'), { textContent: '➜' }));
  const i = document.createElement('i'), h = C * 1.28; Object.assign(i.style, { width: h * 1.64 + 'px', height: h * 1.36 + 'px', left: (C - h * 1.64) / 2 + 'px', backgroundImage: `url("${art('walk-child')}")` }); i.style.bottom = C * .06 - h * .04 + 'px'; els.me = node('me', i); els.me.style.setProperty('--food', `url("${art('iyanplate')}")`); draw();
}
function draw() {
  const lit = new Set(S.on.flatMap((l) => l.signs.length ? cells(l) : [])); S.signs.forEach((s, k) => { put(els.signs[k], s.at); els.signs[k].classList.toggle('lit', lit.has(s.at)); });
  S.animals.forEach((a, k) => { const e = els.animals[k], is = (d) => S.on.some((l) => l.who === a.id && l.does === d); put(e, a.at, a.place ? 3 : 0); if (a.place?.includes('lórí')) e.style.transform += ` translate(0, ${-C * (a.place.endsWith('igi') ? .62 : .42)}px)`; e.classList.toggle('sleep', is('sùn')); e.classList.toggle('run', is('sáré')); e.classList.toggle('eat', is('jẹun')); e.classList.toggle('flip', a.dir > 0 && is('sáré')); });
  for (const [f, e] of els.food) e.classList.toggle('gone', !S.food.includes(f)); put(els.me, S.p, 5); els.me.firstChild.style.transform = S.face === 'right' ? 'scaleX(-1)' : ''; els.me.classList.toggle('hungry', hungry(S)); $('undo').disabled = $('again').disabled = !past.length; guide();
}
const cells = (l) => { const at = new Map(S.signs.map((s) => [s.at, s.w])); for (const s of S.signs) if (s.w === l.signs[0] && l.signs.every((w, i) => at.get(s.at + i) === w)) return l.signs.map((_, i) => s.at + i); return []; };
let sayT = 0; function say(l, ms = 4200) { const d = document.createElement('div'); d.append(Object.assign(document.createElement('b'), { lang: 'yo', textContent: l.yo }), document.createElement('br'), Object.assign(document.createElement('span'), { textContent: l.en })); $('says').replaceChildren(d); $('says').classList.add('on'); $('hint').classList.add('off'); clearTimeout(sayT); sayT = setTimeout(() => { $('says').classList.remove('on'); $('hint').classList.remove('off'); }, ms); }
const again = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); setTimeout(() => e.classList.remove(c), 400); };

// ---- the guide: the sentence to make, a ring where to stand, and an arrow for the push. It works from wherever the signs are now
const ARROW = { up: -90, down: 90, left: 180, right: 0 }, WORD = { up: '▲', down: '▼', left: '◀', right: '▶' };
/** The pushes that lead out from here. The way found before is kept as long as the player is on it */
function findWay() {
  const k = same(S); if (way?.at.has(k)) return way.at.get(k); const y = YARDS[n], keep = (path) => { const at = new Map(); let s = S; path.forEach((m, i) => { at.set(same(s), path.slice(i)); s = step({ ...s, p: m.p }, m.d, LINES)?.S ?? s; }); at.set(same(s), []); way = { at }; return path; };
  if (y.plan && !past.length) { const w = y.plan.split(' '); return keep(w.flatMap((c, i) => { if (i % 2) return []; const [a, b] = c.split(',').map(Number); return [{ p: b * S.W + a, d: w[i + 1] }]; })); }
  const r = solve(S, LINES, 6000); return r.path ? keep(r.path) : null;
}
/** The sentence that the next pushes make */
function aim(path) { let s = S; for (const m of path) { const r = step({ ...s, p: m.p }, m.d, LINES); if (!r) return null; const t = r.did.find((d) => d[0] === 'true'); if (t) return t[1]; s = r.S; } return null; }
function guide() {
  const H = $('hint'); for (const b of $('pad').children) b.classList.remove('next'); $('undo').classList.remove('next'); $('again').classList.remove('next'); els.spot.classList.remove('on'); els.arrow.classList.remove('on'); $('show').disabled = guided; if (!guided || phase !== 'play') return;
  const tell = (l, t) => { H.replaceChildren(); const d = document.createElement('div'); d.className = 'lead'; if (l) d.append(Object.assign(document.createElement('b'), { lang: 'yo', textContent: l.yo }), Object.assign(document.createElement('span'), { textContent: `“${l.en}”` })); d.append(Object.assign(document.createElement('em'), { textContent: t })); H.append(d); }, press = (d) => $('pad').querySelector(`[data-d=${d}]`).classList.add('next');
  if (region({ ...S }).won) { tell(null, 'The way is free. Walk out!'); put(els.spot, S.gate); els.spot.classList.add('on'); const w = walk(S, S.gate); if (w?.length) press(w[0]); return; }
  const path = findWay(); if (!path?.length) { const b = past.length > 1 && YARDS[n].plan ? 'again' : 'undo'; tell(null, b === 'undo' ? 'There is no way out from here. Press Take back.' : 'Press Start over, and follow the arrows from there.'); $(b).classList.add('next'); return; }
  const { p, d } = path[0], to = near(S, p, DIRS[d]), here = S.p === p, eat = S.food.includes(to), w = here ? [d] : walk(S, p); put(els.spot, p); els.spot.classList.toggle('on', !here); put(els.arrow, to, 300); els.arrow.firstChild.style.transform = `rotate(${ARROW[d]}deg)`; els.arrow.classList.add('on'); els.arrow.dataset.d = d; if (w?.length) press(w[0]);
  tell(eat ? null : aim(path), eat ? (here ? `You are hungry, so eat it: ${WORD[d]}` : 'You are hungry now. Go to the yam.') : here ? `Push the sign: ${WORD[d]}` : 'Make this sentence. Touch the ring to walk there.');
}

// ---- a step
let frame = 0; async function go(dir) {
  if (phase !== 'play' || busy) return; unmean(); const r = step(S, dir, LINES); if (!r) { S.face = dir; draw(); return; }
  if (r.no) { S.face = dir; draw(); again(els.me, 'no'); sfx.bump(); const [what, id] = r.did[0]; if (what === 'bump') again(els.animals[S.animals.findIndex((a) => a.id === id)], 'no'); if (what === 'stuck') { stuck++; if (stuck > 1) $('undo').classList.add('call'); } return; }
  busy = true; past.push(S); S = r.S; stuck = 0; $('undo').classList.remove('call'); frame = (frame + 1) % 4; els.me.firstChild.style.backgroundPosition = frame * 100 / 3 + '% 0'; draw(); const did = (w) => r.did.find((d) => d[0] === w);
  if (did('push')) { pushed++; sfx.tap(); } else sfx.tick?.(); if (did('ate')) { sfx.pop?.(); again(els.me, 'no'); }
  const news = r.did.filter((d) => d[0] === 'true'); for (const [, l] of news) { made.set(l.yo, l); for (const c of cells(l)) again(els.signs[S.signs.findIndex((s) => s.at === c)], 'pop'); sfx.step(3 + made.size % 4); say(l); if (YARDS[n].heard && heard.has(l.yo)) audio.play(media(new URL('../' + heard.get(l.yo), import.meta.url).href)); }
  for (const d of r.did) if (d[0] === 'eats' && !calm) { const k = S.animals.findIndex((a) => a.id === d[1]), e = els.animals[k]; for (const c of d[2]) { put(e, c); await wait(110); } }
  await wait(calm ? 0 : 95); busy = false; if (did('won')) return won(); if (queue.length) go(queue.shift());
}
let stuck = 0; async function won() { phase = 'won'; sfx.win?.(); const b = els.me.getBoundingClientRect(); confetti(b.left + b.width / 2, b.top, 30); strip.add('🚪'); await wait(1200); if (ONE && !alone && first.on) { alone = true; return load(); } n++; if (n >= YARDS.length || ONE) return end(); load(); }
function load() { const y = YARDS[n]; y.heard ??= LINES.filter((l) => l.signs.every((w) => Object.values(y.signs).includes(w))).every((l) => heard.has(l.yo)); S = open(y, LINES); past = []; queue = []; stuck = 0; shownHere = new Set(); phase = 'play'; $('says').classList.remove('on'); clearTimeout(sayT); $('hint').classList.remove('off'); $('hint').textContent = alone ? 'The same yard again. Now do it without help.' : y.hint; way = null; guided = first.on && !alone && !!(y.guide || ONE); build(); for (const l of S.on) made.set(l.yo, l); }
function end() { phase = 'end'; const all = [...made.values()]; finale(`<p class="sum">You made <b>${all.length}</b> ${all.length === 1 ? "sentence" : "sentences"} come true.</p><ul class="made">${all.map((l) => `<li><b lang="yo">${l.yo}</b><span>${l.en}</span></li>`).join('')}</ul>`, () => { n = ONE ? n - 1 : 0; alone = false; made.clear(); met.clear(); round(); }, { best: false }); }
function round() { strip = progressStrip(shell, ONE ? (first.on ? 2 : 1) : YARDS.length, '🚪'); if (!ONE) for (let i = 0; i < n; i++) strip.add('🚪'); load(); }
const back = () => { if (!past.length || busy || phase !== 'play') return; S = past.pop(); $('undo').classList.remove('call'); sfx.tap(); if (els.food.size) for (const f of S.food) els.food.get(f)?.classList.remove('gone'); draw(); };
const shell = createShell({ first: true, kit: false, onStart: () => { document.querySelector('.how-card')?.remove(); round(); shell.unlock(); }, replay: () => {}, answerable: true, onIdle: () => {} });
document.body.append(Object.assign(document.createElement('div'), { className: 'how-card', innerHTML: '<h1>What the Sign Says</h1><p>Push the signs together to make a sentence, and it comes true. Find your way out!</p>' }));

// ---- the hand: swipe to walk and push, touch a place to walk there, touch a sign for its meaning
let mean = null; function unmean() { mean?.remove(); mean = null; } function meaning(k) { unmean(); const b = els.signs[k].getBoundingClientRect(), w = S.signs[k].w; mean = Object.assign(document.createElement('div'), { id: 'means', textContent: MEANS[w] }); mean.style.left = Math.min(innerWidth - 80, Math.max(80, b.left + b.width / 2)) + 'px'; mean.style.top = b.top - 2 + 'px'; document.body.append(mean); setTimeout(unmean, 2600); }
let hand = null; const field = (e) => phase === 'play' && !e.target.closest?.('button, .finale, .start-overlay');
addEventListener('pointerdown', (e) => { if (field(e)) hand = { x: e.clientX, y: e.clientY, moved: false, id: e.pointerId }; });
addEventListener('pointermove', (e) => { if (!hand || e.pointerId !== hand.id) return; const dx = e.clientX - hand.x, dy = e.clientY - hand.y, far = Math.max(Math.abs(dx), Math.abs(dy)); if (far < (hand.moved ? C * .85 : 24)) return; hand.moved = true; hand.x = e.clientX; hand.y = e.clientY; const d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; if (busy) queue = [d]; else go(d); });
addEventListener('pointerup', (e) => { const h = hand; hand = null; if (!h || h.moved) return; const b = $('board').getBoundingClientRect(), x = Math.floor((e.clientX - b.left) / C), y = Math.floor((e.clientY - b.top) / C); if (x < 0 || y < 0 || x >= S.W || y >= S.H) return; const c = y * S.W + x, k = S.signs.findIndex((s) => s.at === c); if (k >= 0) return meaning(k); const w = walk(S, c); if (w?.length) { queue = w.slice(1); go(w[0]); } else if ([1, S.W].includes(Math.abs(c - S.p))) go(c === S.p - 1 ? 'left' : c === S.p + 1 ? 'right' : c < S.p ? 'up' : 'down'); });
addEventListener('pointercancel', () => { hand = null; });
for (const b of $('pad').children) { let t = 0; const stop = () => clearInterval(t); b.addEventListener('pointerdown', (e) => { e.preventDefault(); queue = []; go(b.dataset.d); stop(); t = setInterval(() => go(b.dataset.d), 210); }); for (const k of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(k, stop); b.addEventListener('click', (e) => { if (!e.detail) go(b.dataset.d); }); }
$('show').onclick = () => { if (phase !== 'play' || busy) return; guided = true; $('says').classList.remove('on'); $('hint').classList.remove('off'); draw(); }; $('undo').onclick = back; $('again').onclick = () => { if (!past.length || busy) return; past = [past[0]]; back(); past = []; draw(); };
addEventListener('keydown', (e) => { const d = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right' }[e.code]; if (d && phase === 'play') { e.preventDefault(); queue = []; go(d); } else if (e.code === 'KeyZ' || e.code === 'Backspace') { e.preventDefault(); back(); } });
addEventListener('resize', () => { if (S && phase === 'play') build(); });
window.__game = { get S() { return S; }, get n() { return n; }, get phase() { return phase; }, get busy() { return busy; }, get guided() { return guided; }, next: () => { if (region({ ...S }).won) return { p: S.gate }; return findWay()?.[0] ?? null; }, get made() { return [...made.keys()]; }, go, back, walk: (c) => walk(S, c), YARDS, LINES };
