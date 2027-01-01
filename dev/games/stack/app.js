// Stack the Cloth. A voice says a word; its pieces fall as folded cloths; side by side, in order, they make the word and go. The pile must not reach the top.
// Rules: rules.js. Words: words.js. Painting: scene.js. Sound: sound.js. Players that are not people: bots.js.
import { createShell, sfx, first as showMe } from '../engine/engine.js';
import { pool as makePool, plain, apart } from './words.js';
import { Stall, startLevel, DAY_WORDS } from './rules.js';
import { choose } from './bots.js';
import { makeScene } from './scene.js';
import * as sound from './sound.js';
import { media } from '../engine/media.js';

const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search), DEV = ['localhost', '127.0.0.1'].includes(location.hostname), KIT = new URL('../content/', import.meta.url).href;
const SAVE = 'yo-stack-v3', kept = (() => { try { return JSON.parse(localStorage.getItem(SAVE)) ?? {}; } catch { return {}; } })(), keep = () => { try { localStorage.setItem(SAVE, JSON.stringify(kept)); } catch { /* private window */ } };
let mouse = matchMedia('(hover: hover) and (pointer: fine)').matches; // the device in hand: a pointer, or a finger
const yo = (t) => `<span lang="yo">${t}</span>`, marks = (t) => `<span class="mk" lang="yo"><span>${t}</span><span aria-hidden="true">${plain(t)}</span></span>`, // the marks in red
  MUTE = '<svg class="mute" viewBox="0 0 14 10" role="img" aria-label="not recorded yet"><path d="M0 3h2.600L6 .4v9.200L2.600 7H0z"/><path d="M8 3l4 4M12 3l-4 4" fill="none" stroke="#c0301c" stroke-width="1.700" stroke-linecap="round"/></svg>', imgs = new Map();
const rand = Q.has('seed') ? ((s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; })(+Q.get('seed')) : Math.random;
const image = (src) => { if (!src) return null; if (!imgs.has(src)) imgs.set(src, Object.assign(new Image(), { crossOrigin: 'anonymous', src })); const i = imgs.get(src); return i.complete && i.naturalWidth ? i : null; };
const scene = makeScene($('c'), { picture: (part) => image(part.image) });
let pool = null, game = null, demo = null, at = 'start', finger = null, heard = [], told = new Set(), tipFor = 0, twins = {};

const ready = (async () => {
  const get = (f) => fetch(KIT + f).then((r) => r.json()), [c, parts, inv] = await Promise.all([get('content.json'), get('parts.json'), get('syllables.json')]);
  for (const w of c.words) { if (w.audio) w.audio = media(KIT + w.audio); if (w.image) w.image = media(KIT + w.image); for (const s of w.syllables) s.audio &&= media(KIT + s.audio); } // the whole kit, not loadContent()'s choice of it: that leaves out a different one of two words with one meaning each time, and the parts of words must all be here
  for (const s of inv.syllables) s.canonical.audio = media(KIT + s.canonical.audio); pool = makePool(c, parts, inv);
})();

// ---- the wanted words. A card keeps its place: when a word is finished the next one comes where it was.
const EAR = '<svg class="ear2" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9z"/><path class="w" d="M15.5 9a4.5 4.5 0 0 1 0 6"/><path class="w" d="M18.5 6.5a8 8 0 0 1 0 11"/></svg>';
function orderCard(o) {
  const b = document.createElement('button'), w = o.word; b.className = 'order' + (o.big ? ' big' : '') + (w.pieces.length > 3 ? ' long' : '') + (w.image ? '' : ' plainly') + (game.hush(o) ? ' quiet' : ''); b.innerHTML = `<b class="x2">×2</b><u class="fuse"></u>${w.image ? `<img src="${w.image}" alt="">` : ''}${EAR}<small>${w.gloss}</small><span class="slots" lang="yo">${w.pieces.map((t) => `<i class="off"><span>${marks(t)}</span></i>`).join('')}</span>`; b.setAttribute('aria-label', `${w.gloss}. Hear it again`);
  b.onclick = () => { asked = true; if (at === 'play') speak(o, 'asked'); }; o.el = b; const seat = $('orders').querySelector('.seat'); if (seat) seat.replaceWith(b); else $('orders').append(b); tidy();
}
const tidy = () => { $('orders').className = 'n' + $('orders').children.length; place(); fitSlots(); for (const s of $('orders').querySelectorAll('small')) { let q = s.parentElement.matches('.plainly') ? 23 : 15; do s.style.setProperty('font-size', `${q}px`, 'important'); while (s.scrollWidth > s.clientWidth && --q > 10); } };
const fitSlots = () => { for (const s of $('orders').querySelectorAll('.slots')) { s.style.zoom = 1; const room = s.parentElement.clientWidth - 12 - (scene.L.wide && s.parentElement.querySelector('img') ? 84 : 0), r = room / s.offsetWidth; if (r < 1) s.style.zoom = r; } }; // a long word's boxes shrink to stay on their card
function speak(o, kind) { const g = game; sound.say(o.word.audio, kind, { start: o.word.start, alive: () => !!g?.orders.includes(o), onStart: () => { note(kind === 'asked' ? 'word again' : 'word', { picture: o.word.gloss, sounds_like: rough(o.word.display), beats: beats(o.word) }); g?.said(o); o.el?.classList.add('talking'); }, onEnd: () => o.el?.classList.remove('talking') }); }
// What a tester without ears is told: about what a beginner's ear gets. The letters run together, no tones, no dots, no cuts; how many beats; the picture it came from.
const rough = (t) => plain(t).replace(/\u0131/g, 'i').replace(/[\s-]/g, '').toLowerCase(), beats = (w) => (w.big ? w.beats : w.pieces.length);
const note = (as, what) => { if (DEV) heard.push({ t: +(game?.t ?? 0).toFixed(1), as, ...what }); };
function slots() { for (const o of game.orders) o.el?.querySelectorAll('i').forEach((i, n) => { i.classList.toggle('have', !!o.have[n]); i.classList.toggle('off', !(o.seen[n] || o.have[n])); });
  for (const o of game.orders) { const of = game.hush(o), f = game.left(o); if (o.el && o.lit !== f) { o.lit = f; o.el.style.setProperty('--left', f); o.el.style.setProperty('--of', of || 1); o.el.classList.toggle('quiet', f > 0 && of > 0); } } }

// ---- what a friend beside you would say, once each
const tip = (html, secs = 4) => { $('tip').classList.toggle('on', !!html); if (html) { $('tip').innerHTML = `<span>${html}</span>`; tipFor = secs;
  place(); const t = $('tip').firstChild, L = scene.L, room = beside() ? L.H / L.ui - 176 : L.wide ? L.H / L.ui - 80 - [...$('orders').children].reduce((h, c) => h + c.offsetHeight + 6, 0) : L.H - L.floor - 32; let q = L.wide ? 16 : 20; do t.style.fontSize = `${q}px`; while (t.offsetHeight > room && --q > 12); } };
const once = (id, html, secs) => { if (told.has(id) || (game.top > 3 && id !== 'twin')) return false; // nothing new is explained to somebody fighting for room
  told.add(id); kept.told = [...told]; keep(); tip(html, secs); game.breathe(Math.min(4, .8 + $('tip').textContent.length / 20)); return true; /* and the stall waits while it is read */ };
function guide(a) { // as a piece appears
  const n = game.built.length, o = game.orders[0], known = game.orders.some((q) => q.word.pieces.includes(a.text));
  if (game.lesson && n === 0) { if (showMe.showing) tip(`${game.landed ? '' : `${yo(o.word.display)} means ${o.word.gloss.split(',')[0]}. `}${mouse ? `Move ${yo(a.text)} into the ring, then click.` : `Slide ${yo(a.text)} into the ring, then let go.`}`, 99); else if (game.landed === 0) { tip(`${yo(o.word.display)} means ${o.word.gloss.split(',')[0]}. ${mouse ? `Move ${yo(a.text)} where you like, then click.` : `Slide ${yo(a.text)} where you like, then let go.`}`, 99); if (!mouse) wave(); } else if (help()?.length) tip(`Now put ${yo(a.text)} right beside it.`, 99); else { const w = o.word.pieces; tip(`${yo(w[1])} goes on the right of ${yo(w[0])}. Leave it some room.`, 99); } return; }
  const big = a.part && game.orders.find((q) => q.big && q.word.pieces.includes(a.text)); if (big) { const [p, q] = big.word.parts; once('big', `${yo(p.text)} means ${p.gloss.split(',')[0]}, ${yo(q.text)} means ${q.gloss.split(',')[0]}. Put them side by side.`, 9); return; }
  if (a.part && !a.part.audio && once('mute', `${MUTE} ${yo(a.text)} isn't recorded yet, so it comes without its voice.`, 5)) return;
  if (told.has('ear') && game.orders.some((q) => q.said !== null && game.left(q) > 0 && game.left(q) < game.hush(q)) && once('bar', 'Every cloth you put down takes one bit off the gold bar.', 6)) return;
  if (!known) once('stray', `${yo(a.text)} isn't in ${game.orders.length > 1 ? 'these words' : 'this word'}. Put it out of the way.`, 6);
}
function wave() { const h = $('hand'); h.classList.add('on'); const { x0, w, floor, ch } = scene.L, y = floor - ch * 2.4; h.getAnimations().forEach((a) => a.cancel()); h.animate([.5, .2, .75, .5].map((u) => ({ transform: `translate(${x0 + w * u - 26}px, ${y}px)` })), { duration: 3200, iterations: Infinity, easing: 'ease-in-out' }); }
const help = () => { const a = game?.active; if (!a || showMe.showing || at !== 'play' || !game.lesson || game.built.length > 1) return null; return game.orders.flatMap((o) => (o.open ?? []).filter((c) => c.now && o.word.pieces[c.i] === a.text)); };

// ---- show me first: a ring round the place for this piece, while its word is new. The word is wanted again two words later, with no ring
let ringing = null; const sole = (o) => (q) => q === o;
function show(a) {
  const g = game, mine = g.orders.filter((o) => o.big === !!a.part && o.word.pieces.some((t, i) => t === a.text && !o.have[i])).sort((p, q) => q.have.filter(Boolean).length - p.have.filter(Boolean).length), o = mine[0]; ringing = null; g.ringed = false; if (!o) { showMe.end(false); return; }
  const x = choose(g, a, sole(o), () => 0, -1); if (!showMe.ask(o.word.id, () => (at === 'play' && g === game && g.active === a ? { x: scene.X(x), y: scene.Y(g.floor({ x, w: a.w })), w: a.w * scene.L.cw, h: scene.L.ch } : null))) return;
  ringing = o; g.ringed = true; o.ringed = true; o.word.pieces.forEach((_, i) => g.show(o, i)); // its letters too, so it does not count as caught by ear
}

// ---- what happens on the stall
const on = {
  order(o) { orderCard(o); for (const p of o.word.parts ?? []) image(p.image); sound.load(o.word.audio); setTimeout(() => { if (game?.orders.includes(o)) speak(o, 'order'); }, game?.built.length ? (o.big ? 900 : 500) : 250); setTimeout(() => game?.said(o), 4000); },
  spawn(a) {
    scene.spawn(a); show(a); const url = a.part ? a.part.audio : pool.sounds.get(a.text); if (!url) note('piece', { silent: 'not recorded yet' }); if (url) sound.say(url, 'piece', { start: a.part?.start ?? 0, alive: () => game?.active === a, onStart: () => note('piece', { sounds_like: rough(a.text) }) });
    if (finger && !finger.dead) steer(finger.x); guide(a);
  },
  land(a) { byHand = !!a.dropped; landedAt = performance.now(); scene.land(a); $('hand').classList.remove('on'); },
  /** The right letters, another tune or no dot: both are said, one after the other, and what differs is shown. The stall waits. */
  near({ want, text, piece }) {
    const g = game, id = [want, text].sort().join(), first = !twins[id]; twins[id] = 1; g.wait = first ? 2.5 : 1.7; const d = document.createElement('div'), L = local(); d.className = 'near'; d.style.animationDuration = `${first ? 2.7 : 1.9}s`;
    d.innerHTML = `<p>Close!</p><div><span class="no">${marks(text)}<small>${apart(text, want)}</small></span><span class="yes">${marks(want)}<small>${apart(want, text)}</small></span></div>`; const [no, yes] = d.querySelectorAll('div > span');
    setTimeout(() => { if (game !== g || at !== 'play') return; $('bloom').append(d); const hw = d.offsetWidth / 2 + 6, py = scene.Y(piece.y) / L.ui, up = py - d.offsetHeight / 2 - 10; d.style.left = `${Math.max(hw, Math.min(L.W - hw, scene.X(piece.x) / L.ui + L.cw / 2))}px`; d.style.top = `${up > L.y0 + d.offsetHeight / 2 ? up : py + L.ch + d.offsetHeight / 2 + 10}px`; setTimeout(() => d.remove(), first ? 2700 : 1900);
      for (const [t, el, as] of [[text, no, 'you put'], [want, yes, 'the word has']]) sound.say(pool.sounds.get(t), 'built', { onStart: () => { note(as, { sounds_like: rough(t), tone: apart(t, t === text ? want : text) }); el.classList.add('lit'); }, onEnd: () => el.classList.remove('lit') }); }, 160);
    if (once('twin', 'Same letters, same cloth. The red marks make it another sound.', 7)) g.wait = 3.2;
  },
  sew(ps) { const n = Math.max(...game.orders.map((o) => o.have.filter(Boolean).length)); setTimeout(() => sound.sew(n), 110); },
  reveal() { slots(); },
  roll() { sfx.bump(); once('roll', 'No room there, so it rolled to the nearest gap.', 5); },
  rise(row) { scene.rise(row); sound.rise(); once('rise', 'New cloth comes in from below while your pile is low.', 6); },
  clear(c) {
    const met = c.hits.find((h) => h.o === ringing); if (met) { showMe.end(); game.back.push({ word: met.o.word, at: game.built.length + 2 }); } ringing = null;
    const g = game, first = c.hits[0], big = c.hits.find((h) => h.o.big); const wait = scene.clear(c), n = g.built.length; tip('');
    for (const h of c.hits) { const el = h.o.el; if (el) { const seat = document.createElement('div'); seat.className = 'seat'; el.replaceWith(seat); h.o.el = null; } }
    setTimeout(() => { if (game !== g) return; sound.flourish(Math.floor(n / 5) + c.chain, !!big || c.hits.some((h) => h.ear)); if (big) scene.bump(); c.hits.forEach((h) => { bloom(h); sound.say(h.o.word.audio, 'built', { start: h.o.word.start, onStart: () => note('built', { ...(h.ear ? { counts_double: h.known ? 'from memory' : 'by ear' } : {}), picture: h.o.word.gloss, sounds_like: rough(h.o.word.display) }) }); }); $('count').firstChild.textContent = g.score; if (c.swept.length > 3) flash(`${c.swept.length} cloths swept away!`, c.swept.length > 6); if (!g.pieces.length && n > 4) flash('All clear!'); $('count').classList.remove('pop'); void $('count').offsetWidth; $('count').classList.add('pop'); }, wait * 1000);
    if (big) g.wait = 2.9; if (c.swept.length && first) if (once('swept', 'A finished word takes all it touches. Pile the spare ones on!', 6)) g.wait = Math.max(g.wait, 1.8);
    if (big && n > 4) setTimeout(() => once('rows', 'Two words in one! They clear whole rows.', 5), 3300);
    if (g.lesson && n === 4) setTimeout(() => once('ear', 'Now listen. Finish a word before its gold bar runs out and it counts double.', 8), 3000);
    if (n > 5 && told.has('ear') && !asked) setTimeout(() => once('again', 'Touch a picture to hear its word again.', 5), 1500);
  },
  level(l, quicker) { if (!quicker) return; sound.later(); const s = $('count').querySelector('small'); s.textContent = 'faster!'; s.className = 'fast'; setTimeout(() => { s.textContent = 'points'; s.className = ''; }, 2200); },
  close() { at = 'fell'; showMe.end(false); const g = game; finger = null; $('bloom').innerHTML = ''; sound.hush(); tip('Closing time!', 9); scene.close(g.pieces); g.pieces = []; sound.flourish(5, true); setTimeout(() => { if (game === g) finish(g); }, 1900); },
  over(a) { at = 'fell'; showMe.end(false); const g = game; finger = null; scene.lost = a; $('bloom').innerHTML = ''; sound.hush(); tip('The pile reached the top.', 9); setTimeout(() => { if (game !== g) return; scene.topple(g.pieces); g.pieces = []; sound.topple(); }, 900); setTimeout(() => { if (game === g) finish(g); }, 2300); },
};
scene.onThud = (p, hard) => { if (at === 'play') sound.thud(p.text, hard); };
/** A few words under the shelf, where nothing falls: what a clear was worth. */
function flash(text, loud) { const d = document.createElement('div'), L = local(); d.className = 'flash' + (loud ? ' loud' : ''); d.textContent = text; const n = $('bloom').querySelectorAll('.flash').length; if ($('tip').classList.contains('on')) return; if (beside()) d.style.whiteSpace = 'normal'; if (beside()) d.style.width = `${L.W - L.x0 - L.w - 30}px`; d.style.left = `${beside() ? (L.W + L.x0 + L.w + 14) / 2 : L.wide ? (L.x0 - 18) / 2 : L.x0 + L.w / 2}px`; d.style.top = `${beside() ? 210 + n * 60 : L.wide ? L.H - 30 - n * 28 : L.floor + 42 + n * 34}px`; $('bloom').append(d); setTimeout(() => d.remove(), 1700); }
/** The layout in the units of #bloom and #tip, which are enlarged on a big screen. */
const local = () => { const L = scene.L, u = L.ui, q = { ...L }; for (const n of ['W', 'H', 'x0', 'y0', 'w', 'h', 'cw', 'ch', 'floor']) q[n] = L[n] / u; return q; };
function bloom({ o, ps, ear, known, points }) {
  const w = o.word, d = document.createElement('div'), L = local(), end = ps.at(-1); let cx = scene.X((ps[0].x + end.x + end.w) / 2) / L.ui, cy = scene.Y(ps[0].y) / L.ui; d.className = 'bloom' + (o.big ? ' big' : '');
  d.innerHTML = `<i class="by${ear ? '' : ' few'}">${ear ? `${known ? 'From memory' : 'By ear'} ×2: ` : ''}+${points}</i>` + (o.big ? `<div class="sum">${w.parts.map((p) => `<div>${p.image ? `<img src="${p.image}" alt="">` : ''}<b>${marks(p.text)}</b><small>${p.gloss}${p.audio ? '' : MUTE}</small></div>`).join('<em>+</em>')}</div>` : '') + `${w.image ? `<img src="${w.image}" alt="">` : ''}<b>${marks(w.display)}</b><small>${w.gloss}</small>`;
  $('bloom').append(d); const hw = d.offsetWidth / 2 + 6, hh = d.offsetHeight / 2 + 6; cx = o.big ? L.x0 + L.w / 2 : Math.max(hw, Math.min(L.W - hw, cx)); cy = Math.max(hh, Math.min(L.H - hh, o.big ? L.y0 + L.h * .5 : cy)); d.style.left = cx + 'px'; d.style.top = cy + 'px'; setTimeout(() => d.remove(), o.big ? 3100 : 1250);
}
let nextUp = null;
function drawNext() { const n = (nextUp = game.queue[0]), c = $('next').querySelector('canvas'); if (!n) return; const url = n.part ? n.part.audio : pool.sounds.get(n.text); if (url) sound.load(url); const s = scene.cloth(n); c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); const room = (scene.L.W - scene.L.x0 - scene.L.w) / scene.L.ui - 30, q = scene.L.wide ? Math.min(40, room * s.height / s.width) : 52; c.style.height = `${q}px`; c.style.width = `${q * s.width / s.height}px`; }

// ---- the hand. Wherever the finger is, the piece is over that column; letting go drops it. A mouse or trackpad needs no button held: the piece follows the pointer and a click drops it. A tap is the same thing, quickly.
// A tap belongs to one piece. If the last one settled by itself, a tap in the next moment was meant for it: it does nothing at all to the new one, which has not been read yet.
// After a piece sent down by hand the next tap is for the next piece, however soon. A piece sent down is out of reach.
let byHand = true, landedAt = 0, asked = false; const col = (px) => scene.col(px);
function steer(px) { if (game?.steer(col(px))) sound.slide(); }
addEventListener('pointerdown', (e) => { if (at !== 'play' || e.target.closest('button, a') || finger) return; e.preventDefault(); const a = game.active, bounce = performance.now() - landedAt < 90 && byHand, dead = bounce || (!byHand && game.top < 5 && (!a || game.t - a.born < .25)); mouse = e.pointerType === 'mouse'; finger = { id: e.pointerId, x: e.clientX, piece: a, dead }; $('hand').classList.remove('on'); if (dead) sfx.tick(); else steer(e.clientX); });
addEventListener('pointermove', (e) => { if (!finger && e.pointerType === 'mouse' && at === 'play' && !e.target.closest?.('button, a')) { mouse = true; if (e.movementX || e.movementY) steer(e.clientX); return; } if (finger?.id !== e.pointerId) return; finger.x = e.clientX; if (finger.dead && game?.active && game.t - game.active.born > .6) finger.dead = false; if (!finger.dead) steer(e.clientX); });
addEventListener('pointerup', (e) => { if (finger?.id !== e.pointerId) return; const f = finger, a = game?.active; finger = null; if (at !== 'play' || !a || f.dead) return; if (f.piece === a || game.t - a.born >= .35) { steer(e.clientX); game.drop(); } });
addEventListener('pointercancel', (e) => { if (finger?.id === e.pointerId) finger = null; });
addEventListener('keydown', (e) => {
  if (at !== 'play' || !game) return; const a = game.active, k = e.code; if (/^(Arrow|Space|Digit[1-3])/.test(k)) e.preventDefault(); const mid = a && a.x + (a.w - 1) / 2;
  if (k === 'ArrowLeft' && a) game.steer(mid - 1) && sound.slide(); else if (k === 'ArrowRight' && a) game.steer(mid + 1) && sound.slide(); else if ((k === 'ArrowDown' || k === 'Space') && a && !e.repeat) game.drop(); else if (/^Digit[1-3]$/.test(k)) { const el = $('orders').children[+k.at(-1) - 1], o = game.orders.find((q) => q.el === el); if (o && el) { asked = true; speak(o, 'asked'); } }
});

// ---- a day
function start() {
  demo = null; sound.hush(); scene.reset(); $('card').className = ''; $('card').innerHTML = ''; $('orders').innerHTML = ''; $('bloom').innerHTML = ''; twins = {}; $('hud').hidden = $('orders').hidden = false; $('count').firstChild.textContent = 0; heard = []; finger = null; told = new Set(Q.has('new') ? [] : kept.told); at = document.body.dataset.at = 'play';
  const lesson = Q.has('new') || (!kept.learned && !Q.has('day')); day = Q.has('day') ? +Q.get('day') : lesson ? 1 : Math.max(1, wantDay ?? kept.day ?? 1); wantDay = null; $('sun').hidden = false; game = new Stall({ pool, on, rand, lesson, made: Q.has('new') ? {} : kept.made ?? {}, need: lesson ? 4 : Math.max(1.2, Math.min(6, (kept.need ?? 3) * 1.15)), level: Q.has('level') ? +Q.get('level') : startLevel(day) }); game.wait = 1.5; game.begin(); slots(); tip(''); if (!lesson) flash(`Day ${day}`, true);
}
let day = 1, wantDay = null;
function finish(g) {
  const n = g.score, m = g.built.length, was = kept.best ?? 0, swept = kept.sweep ?? 0, made = (kept.made ??= {}); kept.best = Math.max(was, n); kept.sweep = Math.max(swept, g.sweep); kept.need = g.need; if (g.built.length > 5) kept.learned = 1; const won = g.closed && m >= DAY_WORDS; if (won) kept.day = Math.max(kept.day ?? 1, day + 1); for (const w of g.built) made[w.id] = (made[w.id] ?? 0) + 1; const found = pool.bigs.filter((b) => made[b.id]).length; keep(); at = document.body.dataset.at = 'end'; tip(''); $('hud').hidden = $('orders').hidden = true; $('sun').hidden = true; g.closed ? sfx.win() : n > was && was ? sfx.best() : sfx.cheer();
  const uniq = [...new Map(g.built.map((w) => [w.id, w])).values()].sort((a, b) => !!b.big - !!a.big);
  $('card').innerHTML = `<section>${g.closed ? `<p class="win">Closing time!</p><p>${won ? 'You kept the stall all day.' : `Make ${DAY_WORDS} words in a day to go on to the next.`}</p>` : '<p>The pile reached the top.</p>'}<p class="n">${n === 1 ? '1 point' : `${n} points`}</p><p>${m === 1 ? '1 word' : `${m} words`}${g.ears ? `, ${g.ears} by ear or memory` : ''}.</p>${was ? `<p>${n > was ? `Your best yet! It was ${was}.` : `Best: ${was}.`}</p>` : ''}${g.sweep > 3 ? `<p>Biggest sweep: ${g.sweep} cloths${swept > g.sweep ? ` (best: ${swept})` : ''}.</p>` : ''}${found ? `<p>Words made of two words: ${found} of ${pool.bigs.length}.</p>` : ''}<div class="go"><button id="again">${won ? `Day ${day + 1}` : 'Again'}</button>${won || day > 1 ? `<button id="other">${won ? `Day ${day} again` : `Day ${day - 1}, easier`}</button>` : ''}</div>${n ? `<p>Touch a word to hear it.</p><div class="tiles">${uniq.map((w) => `<button class="tile${w.big ? ' wide' : ''}" data-id="${w.id}">${w.image ? `<img src="${w.image}" alt="">` : '<i></i>'}<span><b lang="yo">${w.display}</b><small>${w.gloss}</small>${w.big ? `<small>${w.parts.map((p) => `${yo(p.text)} ${p.gloss}`).join(' + ')}</small>` : ''}</span></button>`).join('')}</div>` : ''}</section>`;
  place(); $('card').className = 'on end'; $('again').onclick = () => { wantDay = won ? day + 1 : day; start(); }; if ($('other')) $('other').onclick = () => { wantDay = won ? day : day - 1; start(); }; arm(1400); $('card').querySelectorAll('.tile').forEach((b) => { b.onclick = () => { const w = uniq.find((q) => q.id === b.dataset.id); sound.say(w.audio, 'asked', { start: w.start, onStart: () => b.classList.add('lit'), onEnd: () => b.classList.remove('lit') }); }; });
}
/** The results can be pressed once every finger has been still for a moment: somebody still tapping away at the stall goes on seeing them. */
let armed = 0; const down = new Set();
function arm(ms) { clearTimeout(armed); armed = setTimeout(() => { if (at !== 'end') return; if (down.size) return arm(300); $('card').classList.add('ready'); $('again')?.focus({ preventScroll: true }); }, ms); }
addEventListener('pointerdown', (e) => { down.add(e.pointerId); if (at === 'end' && !$('card').classList.contains('ready')) arm(1000); }, true);
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => down.delete(e.pointerId), true);

/** Before the first tap the stall plays itself, silently, so what the game is can be seen. */
function attract() { let g; g = demo = new Stall({ pool, rand: Math.random, lesson: false, long: Infinity, on: { spawn: (a) => { scene.spawn(a); a.go = g.t + .7; }, land: (a) => scene.land(a), clear: (c) => { scene.clear(c); g.wait = .9; }, over: () => { scene.topple(g.pieces); g.pieces = []; setTimeout(() => { if (demo === g) attract(); }, 1500); } } }); g.begin(); }

/** Wide, with three cards, there is no room under them: words from a friend go under the next piece instead. */
const beside = () => scene.L.wide && $('orders').children.length > 2;
function place() {
  const L = local(), o = $('orders').style, t = $('tip').style, sun = $('sun').style; for (const id of ['orders', 'tip', 'hud', 'bloom', 'sun']) $(id).style.zoom = L.ui; $('card').style.zoom = at === 'start' ? L.ui : Math.min(1.25, L.ui); $('card').style.left = at === 'start' && L.wide ? `${L.x0 + L.w / 2 - Math.min(460, L.w - 20) / 2}px` : ''; Object.assign($('card').style, at === 'start' && L.wide ? { margin: '0', right: 'auto', boxSizing: 'border-box', width: `${Math.min(460, L.w - 20)}px` } : { margin: '', right: '', boxSizing: '', width: '' }); sun.left = '80px'; sun.width = `${(L.wide ? L.x0 - 22 : L.W - 208) - 80}px`; if (L.wide) { o.left = '8px'; o.top = '70px'; o.bottom = '8px'; o.width = `${L.x0 - 34}px`; o.height = 'auto'; $('orders').style.setProperty('gap', '6px'); t.left = '8px'; t.width = `${L.x0 - 34}px`; t.top = ''; t.bottom = '8px'; if (beside()) { t.left = `${L.x0 + L.w + 20}px`; t.width = `${L.W - L.x0 - L.w - 26}px`; t.top = '168px'; t.bottom = ''; } }
  else { o.left = o.right = '8px'; o.width = ''; o.bottom = ''; o.top = '71px'; o.height = `${L.y0 - 71 - 8}px`; t.left = '14px'; t.width = `${L.W - 28}px`; t.bottom = ''; t.top = `${L.floor + 26}px`; }
}
let ms = [], last = 0, still = Q.has('still') ? 1 : 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; if (document.hidden) return; if (still && now > still && at === 'play') return; // ?still: the stall only moves while __game.go(ms) says so
  const t0 = performance.now(), g = at === 'start' ? demo : game;
  if (g && !g.over) { if (g === demo) { for (const o of g.orders) g.said(o); const a = g.active; if (a && g.t > a.go) { if (a.to == null) { a.to = choose(g, a, () => true); a.go = g.t + .35; g.steer(a.to + (a.w - 1) / 2); } else g.drop(); } } const n = g.landed; g.step(dt); if (g === game) { const s = game.clock / game.long; $('sun').style.setProperty('--at', s.toFixed(3)); scene.setDay(Math.min(5, Math.floor(s * 6.4))); if (s > .88 && !g.dusk) { g.dusk = true; if (!$('tip').classList.contains('on')) tip('The stall closes soon.', 4); } slots(); if (g.queue[0] !== nextUp) drawNext(); } }
  scene.draw(g, dt, help()); if ($('tip').classList.contains('on') && (tipFor -= dt) <= 0) tip('');
  if (DEV) { ms.push([now, performance.now() - t0]); if (ms.length > 1200) ms.shift(); }
}
document.body.dataset.at = 'start'; $('card').innerHTML = '<h1>Stack the Cloth</h1><p>Every cloth is a piece of a Yorùbá word. Put words together, and don\'t let the pile reach the top before closing time.</p>' + (mouse ? '<p class="how"><b>Move</b> the pointer, <b>click</b> to drop.<br>Or <kbd>←</kbd> <kbd>→</kbd> and <kbd>space</kbd>.</p>' : '<p class="how"><b>Slide</b> to choose a place, <b>let go</b> to drop.</p>'); $('card').className = 'on first';
const painted = (async () => { await Promise.all([document.fonts.load('700 30px Andika'), document.fonts.load('500 15px Andika')]); scene.layout(); scene.prepare(); place(); addEventListener('resize', () => { scene.layout(); place(); fitSlots(); if (game) drawNext(); }); await ready; if (at === 'start') attract(); requestAnimationFrame(frame); })();
createShell({ kit: false, first: true, onStart: async () => { await Promise.all([ready, painted]); start(); }, replay() {} });
document.querySelector('.start-btn')?.focus({ preventScroll: true });
if (DEV) window.__game = { get day() { return day; }, get game() { return game; }, get at() { return at; }, get pool() { return pool; }, get heard() { return heard; }, get ms() { return ms; }, scene, start, x: (c) => scene.X(c) + scene.L.cw / 2, go(n) { still = performance.now() + n; return new Promise((r) => setTimeout(r, n + 30)); } };
