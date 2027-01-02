// Up, Goat! A word is said, and its syllables are the way up. Steps that are not in the word crack underfoot; the water is rising.
// Rules and jumping: world.js. Words: words.js. Painting: scene.js. Sound: sound.js. Players that are not people: bots.js.
import { createShell, path, sfx, first as showMe } from '../engine/engine.js';
import { pool as makePool, planner, plain, bare, apart } from './words.js';
import { World, STEP, side } from './world.js';
import { Bot } from './bots.js';
import { makeScene } from './scene.js';
import * as sound from './sound.js';
import { media } from '../engine/media.js';

const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search), DEV = ['localhost', '127.0.0.1'].includes(location.hostname), KIT = new URL('../content/', import.meta.url).href;
const SAVE = 'yo-climb-v1', kept = (() => { try { return JSON.parse(localStorage.getItem(SAVE)) ?? {}; } catch { return {}; } })(), keep = () => { try { localStorage.setItem(SAVE, JSON.stringify(kept)); } catch { /* private window */ } };
if (Q.has('new')) for (const k of Object.keys(kept)) delete kept[k]; // ?new: somebody who has never been here. Their second climb is a second climb
let kit = []; const yo = (t) => `<span lang="yo">${t}</span>`, marks = (t) => `<span class="mk" lang="yo"><span>${t}</span><span aria-hidden="true">${plain(t)}</span></span>`; // the marks in red
const rand = Q.has('seed') ? ((s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; })(+Q.get('seed')) : Math.random;
const scene = makeScene($('c')); let pool = null, w = null, demo = null, at = 'start', heard = [], told = new Set(), tipFor = 0, lesson = false, hover = null, finger = null, stood = 0, nearFor = 0, shown = null;

const ready = (async () => {
  const get = (f) => fetch(KIT + f).then((r) => r.json()), [c, parts, inv] = await Promise.all([get('content.json'), get('parts.json'), get('syllables.json')]); kit = c.words;
  for (const q of c.words) { if (q.audio) q.audio = media(KIT + q.audio); if (q.image) q.image = media(KIT + q.image); for (const s of q.syllables) s.audio &&= media(KIT + s.audio); } for (const s of inv.syllables) s.canonical.audio = media(KIT + s.canonical.audio);
  pool = makePool(c, parts, inv);
})();
/** For a tester with no ears: what a good ear would get. sounds: one id for each syllable heard, in order. The same syllable always has the same id, in a word or on a step,
 * and two that differ by a tone or a dot have different ones. The ids say nothing about the spelling. at: how far across the screen the step is, when a step spoke. */
const ids = new Map(), ear = (t) => { if (!ids.has(t)) { let h = 0x811c9dc5; for (const c of 'climb' + t) h = Math.imul(h ^ c.codePointAt(0), 0x01000193); h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); ids.set(t, 's' + ((h ^ (h >>> 13)) >>> 0).toString(36).slice(-4)); } return ids.get(t); };
const note = (as, url, texts, p) => { if (DEV) heard.push({ t: +(w?.t ?? 0).toFixed(2), as, sounds: texts.map(ear), ...(p ? { at: Math.round(scene.X(p.x)) } : {}), file: url?.split('/').pop() }); };

// ---- the device in hand: a finger, or a laptop's keys and pointer. Told at the start, and again as soon as the other one is used
let laptop = matchMedia('(hover: hover) and (pointer: fine)').matches; const KEY = { '-1': '←', 0: '↑', 1: '→' }, cap = (k) => `<kbd>${k}</kbd>`;
const how = () => (laptop ? `<p class="how">${cap('←')} ${cap('↑')} ${cap('→')} jump to the left, middle or right step in the next row up. Or click that step.</p><p class="how">${cap('↓')} says the word again.</p>` : '<p class="how">Tap a step in the next row up to jump to it.</p>') + '<p class="how">The water waits while you listen and think.</p>';
const firstTip = () => { const p = w.rows[1].plats[0]; return laptop ? `Press ${cap(KEY[side(p)])}, or click the step.` : 'Tap the step to jump to it.'; };

// ---- the word being climbed: its picture, its English, and a box for each syllable, filled as the goat lands on it
function show(q) {
  $('bloom').querySelectorAll('.bloom').forEach((e) => e.remove()); shown = q; const b = $('word'), W = q.word; b.hidden = false; b.querySelector('img').src = W.image; b.querySelector('small').textContent = W.gloss; b.setAttribute('aria-label', `${W.gloss}. Hear it again`); b.classList.toggle('fresh', !!q.fresh);
  b.querySelector('.slots').innerHTML = W.pieces.map((t, i) => `<i class="${q.give === 'written' || (q.give === 'part' && i === 0) ? '' : 'off'}"><span>${marks(t)}</span></i>`).join(''); b.classList.toggle('long', W.pieces.length > 3); b.classList.remove('come'); void b.offsetWidth; b.classList.add('come');
}
const slots = (q) => { if (shown === q) $('word').querySelectorAll('i').forEach((e, i) => { e.classList.toggle('have', q.have[i]); if (q.have[i]) e.classList.remove('off'); }); };
function speak(q, kind, as) { const g = w; sound.say(q.word.audio, kind, { start: q.word.start, alive: () => g === w && at === 'play' && g.cur === q, onStart: () => { if (shown !== q) show(q); note(as, q.word.audio, q.word.pieces); $('word').classList.add('talking'); stood = Math.min(stood, 0); }, onEnd: () => $('word').classList.remove('talking') }); }
$('word').onpointerdown = (e) => { e.preventDefault(); if (at === 'play' && shown === w.cur) speak(w.cur, 'asked', 'word again'); };

// ---- what a friend beside you would say, once each
const tip = (html, secs = 4) => { if (html && nearFor > 0) { held = [html, secs]; return; } held = null; $('tip').classList.toggle('on', !!html); if (html) { $('tip').innerHTML = `<span>${html}</span>`; tipFor = secs; } };
let sharp = Q.has('sharp'); // the listening exercise: steps with the same letters, a dot or a tone apart
let held = null; const nearOff = () => { nearFor = 0; $('near').classList.remove('on'); if (held) tip(...held); }; // one message at a time
const once = (id, html, secs) => { if (told.has(id)) return false; told.add(id); kept.told = [...told]; keep(); tip(html, secs); return true; };

// ---- show me first: a ring round the next right step of a word that is new. It comes back later in the climb without one (words.js, again)
const ringed = (q) => () => { const r = at === 'play' && w.cur === q && shown === q && q.rows.find((o) => !q.have[o.i]), p = r && r.plats.find((o) => o.ok); if (!p) return null; const s = scene.L.s, b = { x: scene.X(p.x - p.w / 2), y: scene.Y(p.y) - 6, w: p.w * s, h: 52 * s }; return b.y > 60 && b.y < innerHeight - 20 ? b : null; };
const on = {
  word(q) {
    q.ringed = showMe.ask(q.word.id, ringed(q));
    speak(q, 'word', 'word'); for (const r of q.rows) for (const p of r.plats) sound.load(clip(p)); const n = w.words[w.k + 1]; if (n) { sound.load(n.word.audio); new Image().src = n.word.image; }
    if (!lesson) return; if (q.give === 'part') once('part', 'Listen for the rest of it.', 6); if (q.give === 'ear') once('ear', 'Just your ears now. Stand still, and the steps say themselves.', 6);
  },
  jump(g, wet) { telling = null; if (wet) tip(''); sound.jump(w.flow); scene.squash(1.3); scene.dust(g.x, g.y, 4); if (wet) { sound.splash(); scene.drops(g.x, g.y, 9); } },
  land(p, hard) { if (lesson && !w.begun && p.y >= 200) { w.begun = true; w.begin(); } scene.squash(1 - .34 * hard); scene.dust(p.x + (w.g.x - p.x), p.y, 4 + Math.round(6 * hard)); sound.hoof(hard); if (lesson && w.words[0] && !w.words[0].done && p.row.kind === 'empty' && p.y === 300) first(); const q = w.cur; if (lesson && q.n === 1 && !q.done && p.y === q.from - 100) tip(`${yo(q.word.display)}, ${q.word.gloss}: ${q.word.pieces.map(yo).join(', then ')}.`, 5); },
  right(p, q) { if (nearFor > 0) nearFor = Math.min(nearFor, .5); sound.right(w.flow + 1); slots(q); if (!p.row.last) said(p, 'step'); scene.chips(p.x, p.y, 5, ['#ffd35c', '#f6f0e0']); if (lesson && q.n === 0) first(); },
  wrong(p, q) {
    if (q.ringed) { showMe.end(false); showMe.ask(q.word.id, ringed(q)); }
    sound.crack(); scene.shake(.5); scene.chips(p.x, p.y - 20, 10, ['#b1714c', '#e9dcc0', '#8a5636']); close(p, q);
  },
  tumble() { scene.squash(.8); }, nothing() { scene.squash(.85); }, // a key for a place with no step in it
  finish(q, clean, rows, fly) { if (q.ringed) { showMe.end(); w.next.again(q.word, q.n); } slots(q); sound.drum(rows); scene.shake(.35); scene.chips(w.g.x, w.g.y, 14, ['#ffd35c', '#f6f0e0', '#a33a2a', '#27609c'], 330); note('finished word', q.word.audio, q.word.pieces); sound.say(q.word.audio, 'built', { start: q.word.start }); bloom(q); tip(''); $('word').hidden = true; nearOff(); tip(''); const n = w.streak; if (fly) { flash(`${n} in a row! Fly!`); sfx.best(); scene.party(w.g.x, w.g.y); } else if (q.breath) flash('A breath back!'); else if (n === 2) flash('2 in a row! A higher throw!'); else if (n === 3 || n === 4) flash(`${n} in a row!`); },
  drum() { sound.drum(2); }, launch() { scene.squash(1.42); scene.dust(w.g.x, w.g.y, 12); },
  lost() { showMe.end(false); $('word').hidden = true; }, water() { sound.water(); },
  splash() { sound.splash(); scene.drops(w.g.x, w.water, 14); if (nearFor <= 0) once('wet', 'Quick, jump out!', 4); },
  over() { at = 'under'; showMe.end(false); sound.hush(); sound.under(); scene.drops(w.g.x, w.water, 20); tip(''); const g = w; setTimeout(() => { if (g === w) finish(g); }, 1300); },
};
/** What a step says. The right one plays the syllable as it was said in this very word, slowly; the others, the kit's clearest clip of that syllable. The same speaker throughout. */
const clip = (p) => (p.ok ? p.row.q.word.clips[p.row.i] : pool.sounds.get(p.text));
function said(p, as, kind = 'step', more = {}) { const url = clip(p); sound.say(url, kind, { ...more, onStart: () => { note(as, url, [p.text], p); p.lit = as === 'step above' || as === 'the right step' ? 1 : 0; more.onStart?.(); }, onEnd: () => { p.lit = 0; more.onEnd?.(); } }); }
/** Stand still under a fork, and its steps say themselves, left to right, and then the word is said again: so a word nobody has taught you can still be worked out by ear.
 * Whoever knows the way has jumped before it begins. */
let telling = null;
function tell(r) {
  const g = w, here = g.g.on, wet = g.wet, me = (telling = {}), on_ = () => telling === me && g === w && at === 'play' && g.g.on === here && g.wet === wet && !g.g.spring, list = r.plats.filter((p) => p.state === 'solid' && !p.off).sort((a, b) => a.x - b.x); if (list.length < 2) { telling = null; return; }
  const go = (i) => { if (!on_()) { if (telling === me) telling = null; return; } if (i < list.length) said(list[i], 'step above', 'step', { onEnd: () => setTimeout(() => go(i + 1), 110) }); else { r.spoken = true; speak(r.q, 'word', 'word again'); stood = -2.2; telling = null; } }; go(0);
}
/** Not that one: what you chose and what it is, side by side, both said, and what sets them apart. The climb goes on underneath. */
function close(p, q) {
  const r = p.row, want = r.plats.find((o) => o.ok), twin = bare(want.text) === bare(p.text), d = $('near'), g = w; let head = twin ? 'Close!' : 'Not that one!'; if (twin && !told.has('twin')) { told.add('twin'); head = 'Same letters, but an accent or a dot changes the sound.'; } else if (!told.has('wrong')) { told.add('wrong'); head = 'Not that one! Jump across, quick.'; } else if (!twin) head = ''; kept.told = [...told]; keep(); nearFor = 0; tip('');
  d.innerHTML = `${head ? `<p>${head}</p>` : ''}<div><span class="no"><small>you</small>${marks(p.text)}<small>${twin ? apart(p.text, want.text) : ''}</small></span><span class="yes"><small>it's</small>${marks(want.text)}<small>${twin ? apart(want.text, p.text) : ''}</small></span></div>`; d.classList.add('on'); nearFor = 2.8;
  const [no, yes] = d.querySelectorAll('div > span'), alive = () => g === w && at === 'play' && g.cur === q, lit = (e) => ({ alive, onStart: () => e.classList.add('lit'), onEnd: () => e.classList.remove('lit') }); said(p, 'your step', 'near', lit(no)); said(want, 'the right step', 'near', lit(yes)); speak(q, 'word', 'word again');
}
function first() { const q = w.words[0], t = q.word.pieces; tip(q.i ? `Now ${yo(t[q.i])}. The next ${showMe.showing ? 'one with a ring' : 'gold one'}.` : `${yo(q.word.display)} means ${q.word.gloss}. Jump on ${yo(t[0])}, then ${yo(t[1])}.`, 99); }
/** A finished word goes up into the bar at the top, where it covers nothing, until the next one is said. */
function bloom(q) { const d = document.createElement('div'), i = q.word.within; $('bloom').querySelectorAll('.bloom').forEach((e) => e.remove()); d.className = 'bloom'; d.innerHTML = `<img src="${q.word.image}" alt=""><span><b>${marks(q.word.display)}</b><small>${q.word.gloss}</small>${i ? `<small class="in">${yo(i.display)}, ${i.gloss}, is in it</small>` : ''}</span>`; $('bloom').append(d); }
function flash(text) { const d = document.createElement('div'); d.className = 'flash'; d.textContent = text; $('bloom').append(d); setTimeout(() => d.remove(), 1500); }

// ---- the hand: touch anywhere, and the goat jumps to that side
const px = (e) => scene.toX(e.clientX), py = (e) => scene.cam + (scene.L.H - e.clientY) / scene.L.s;
addEventListener('pointerdown', (e) => { if (at !== 'play' || e.target.closest('button, a')) return; e.preventDefault(); device(e.pointerType !== 'touch'); finger = e.pointerId; lat.touch(); w.press(px(e), py(e)); });
addEventListener('pointermove', (e) => { if (at === 'play' && e.pointerId === finger) w.aim(px(e)); });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => { if (e.pointerId === finger) { finger = null; w?.lift(); } });
let key = null; addEventListener('keydown', (e) => {
  if (at !== 'play' || e.ctrlKey || e.metaKey || e.altKey) return; const c = e.code, d = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: 0, Space: 0, KeyW: 0 }[c]; if (d === undefined) { if (['ArrowDown', 'KeyS', 'KeyR'].includes(c)) { e.preventDefault(); if (!e.repeat && shown === w.cur) speak(w.cur, 'asked', 'word again'); } return; }
  e.preventDefault(); if (e.repeat) return; device(true); keyed++; hover = null; key = c; lat.touch(); w.key(d);
});
let keyed = 0; const device = (is) => { if (laptop === is) return; laptop = is; if (lesson && w.jumps < 1) tip(firstTip(), 99); };
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && at === 'play') hover = scene.toX(e.clientX); });
addEventListener('keyup', (e) => { if (e.code === key) { key = null; w?.lift(); } });
// touch to picture, measured on the page itself: from the event to the end of the first frame drawn with the goat off the ground
const lat = { all: [], t: 0, touch() { lat.t = performance.now(); lat.y = w.g.y; }, drawn() { if (lat.t && w && w.g.y !== lat.y) { lat.all.push(performance.now() - lat.t); lat.t = 0; } } };

function wave() { // where to touch, until the first two jumps have been made
  const h = $('hand'), show = lesson && !laptop && at === 'play' && w.jumps < 3 && w.g.on && !w.g.spring && w.t > .6 && (w.jumps < 2 || stood > 2.5); h.classList.toggle('on', !!show); if (!show) return; const r = w.rows.find((q) => q.y > w.g.y + 40), p = r?.plats.find((q) => q.ok !== false); if (p?.ok && showMe.showing) h.classList.remove('on'); else if (p) h.style.transform = `translate(${scene.X(p.x) - 27}px, ${scene.Y(p.y) + 4 + Math.abs(Math.sin(w.t * 4)) * 16}px)`; // its fingertip taps the step itself
}
function start() {
  demo = null; sound.hush(); $('card').className = ''; $('card').innerHTML = ''; held = null; nearOff(); telling = null; $('bloom').innerHTML = ''; heard = []; finger = null; shown = null; stood = 0; told = new Set(kept.told); lesson = !sharp && !(kept.best >= 25); at = document.body.dataset.at = 'play'; $('hud').hidden = false; $('word').hidden = true;
  const kin = new Set(path.topic ? path.kin(kit, []) : []), mine = { ...pool, words: pool.words.filter((q) => kin.has(q.id) || path.focus.includes(q.id)) }, plan = planner(mine.words.length >= 5 ? mine : pool, { // a topic is climbed with its own kind of word and no other
     rand, lesson, met: kept.met ?? {}, first: path.focus, ease: +(Q.get('ease') ?? 0), sharp }), from = +(Q.get('from') ?? (sharp || lesson || Q.has('ease') ? 0 : kept.best >= 600 ? 28 : kept.best >= 400 ? 18 : kept.best >= 200 ? 8 : kept.best >= 100 ? 3 : 0)), next = (n) => plan(n + from); next.missed = (q, n) => plan.missed(q, n); next.again = plan.again; next.done = plan.done;
  w = new World({ next, on, rand, lesson, skill: kept.skill }); scene.reset(w); $('high').textContent = '0 m'; $('best').textContent = kept.best ? `highest ${kept.best} m` : ''; keyed = 0; tip(lesson ? firstTip() : '', 99); 
}
const tile = (q) => `<button class="tile" data-id="${q.id}"><img src="${q.image}" alt=""><b lang="yo">${q.display}</b><small>${q.gloss}</small></button>`;
function finish(g) {
  const h = Math.round(g.top / 100), was = kept.best ?? 0; kept.best = Math.max(kept.best ?? 0, h); const met = (kept.met ??= {}), _ = (kept.skill = g.skill), fresh = new Set(g.built.filter((q) => q.fresh).map((q) => q.word.id)); for (const q of g.built) if (!q.ringed) met[q.word.id] = (met[q.word.id] ?? 0) + 1; keep(); at = document.body.dataset.at = 'end'; $('hud').hidden = $('word').hidden = true; held = null; nearOff(); h > was && was ? sfx.best() : sfx.cheer();
  const left = g.cur && !g.cur.done && shown === g.cur && !g.built.some((q) => q.word === g.cur.word) ? g.cur.word : null, uniq = [...new Map(g.built.map((q) => [q.word.id, q.word])).values()].sort((a, b) => fresh.has(b.id) - fresh.has(a.id));
  $('card').innerHTML = `<section><p class="n">${h < 5 ? 'The water was quick this time.' : `${h} m up!`}</p>${was ? `<p>${h > was ? `Your highest yet. It was ${was} m.` : h === was ? 'The same as your highest.' : `Your highest is ${was} m.`}</p>` : ''}<button id="again">Climb again</button>${path.active && !sharp ? '' : `<button id="other">${sharp ? 'The ordinary climb' : 'Listen for the tone: steps with the same letters'}</button>`}${uniq.length ? `<p>${uniq.length === 1 ? 'The word' : `The ${uniq.length} words`} you climbed. Touch one to hear it.</p><div class="tiles${uniq.length > 6 ? ' many' : ''}">${uniq.map(tile).join('')}</div>` : ''}${left ? `<p>And the one you were on:</p><div class="tiles one">${tile(left)}</div>` : ''}</section>`;
  $('card').className = 'on end'; $('again').onclick = start; if ($('other')) $('other').onclick = () => { sharp = !sharp; start(); }; setTimeout(() => { $('card').classList.add('ready'); $('again')?.focus({ preventScroll: true }); }, 900); // a tap still meant for the goat finds nothing to press
  $('card').querySelectorAll('.tile').forEach((b) => { b.onclick = () => { const q = [...uniq, left].find((y) => y?.id === b.dataset.id); sound.say(q.audio, 'asked', { start: q.start, onStart: () => { note('tile', q.audio, q.pieces); b.classList.add('lit'); }, onEnd: () => b.classList.remove('lit') }); }; });
}
/** Before the first touch the tower plays itself, silently, so what the game is can be seen. */
function attract() { const d = (demo = new World({ next: planner(pool, { rand: Math.random, lesson: true }), lesson: true })); d.bot = new Bot('ear', Math.random, .25); d.words[0].told = 0; d.on.word = (q) => { q.told = d.t + .8; }; scene.reset(d); }

let acc = 0, last = 0, still = Q.has('still') ? 1 : 0, ms = [];
function frame(now) {
  requestAnimationFrame(frame); const real = now - last, dt = Math.min(.05, real / 1000); last = now; if (document.hidden) return; if (still && now > still && at === 'play') { lat.t = 0; return; } // ?still: time only passes while __game.go(ms) says so
  const t0 = performance.now(), g = at === 'start' ? demo : w; if (!g) return;
  if (!g.ended) { acc += dt; while (acc >= STEP) { acc -= STEP; if (g === demo) { g.bot.play(g, { press: (x) => g.press(x), lift: () => g.lift() }); } g.step(STEP); if (g.ended) break; } if (g === w && !lesson && !w.begun && w.t > .4) { w.begun = true; w.begin(); } if (g === demo && (g.ended || g.top > 4500)) attract(); } else if (at === 'under') { g.water += 60 * dt; g.g.y = g.g.py = g.g.y - 70 * dt; }
  if (at === 'play') { const h = `${Math.round(w.top / 100)} m`; if ($('high').textContent !== h) { $('high').textContent = h; if (kept.best && w.top / 100 > kept.best && !w.record) { w.record = true; flash('Your highest yet!'); sfx.best(); } } if (w.rise && !told.has('water') && w.k > 0 && tipFor <= 0 && w.t - w.g.landed > .3 && w.g.on) once('water', "The water's rising. Up you go!", 4); if (tipFor > 0 && (tipFor -= dt) <= 0) tip(''); wave();
    if (nearFor > 0 && (nearFor -= dt) <= 0) nearOff(); stood = (w.g.on || w.wet) && !w.g.spring && !sound.busy() ? stood + dt : Math.min(stood, 0); if (stood > (w.cur.fresh || w.cur.wrong ? .2 : .4) && !telling && shown === w.cur && w.g.on?.state !== 'crack' && !(lesson && w.k === 0)) { const r = w.ahead_(); if (r?.q === w.cur) tell(r); else if (stood > 4) { stood = 0; speak(w.cur, 'word', 'word again'); } }
    if (Math.floor(w.breath) !== w.puff) { if (w.wet) sound.bubble(w.breath); w.puff = Math.floor(w.breath); } if (told.size === 0 && w.jumps === 3) tip(''); }
  scene.warm(g.rows); scene.draw(g, dt, acc / STEP, { keys: g === w && laptop && keyed < 12 && (lesson ? w.k < 4 : w.k < 1), hover: g === w && laptop ? hover : null, best: at === 'start' ? 0 : kept.best ?? 0, glow: g === demo || (lesson && w?.k === 0 && !showMe.showing) }); lat.drawn();
  if (DEV) { ms.push([real, performance.now() - t0]); if (ms.length > 3000) ms.shift(); }
}
document.body.dataset.at = 'start'; $('card').innerHTML = '<h1>Up, Goat!</h1><p>A voice says a Yorùbá word. Jump from sound to sound up the tower, and stay ahead of the water.</p>' + how() + (sharp ? '<p class="how"><b>Listening for tone:</b> here the steps beside each other have the same letters, and only a dot or the height of the voice tells them apart.</p>' : ''); $('card').className = 'on first';
const painted = (async () => { await Promise.all([document.fonts.load('700 30px Andika'), document.fonts.load('500 15px Andika')]); scene.layout(); scene.prepare(); addEventListener('resize', () => { scene.layout(); scene.prepare(); }); await ready; if (at === 'start') attract(); requestAnimationFrame(frame); })();
createShell({ kit: false, first: true, onStart: async () => { await Promise.all([ready, painted]); start(); }, replay() {} });
if (DEV) window.__game = { get world() { return w; }, get at() { return at; }, get pool() { return pool; }, get heard() { return heard; }, get ms() { return ms; }, get latency() { return lat.all; }, scene, start, x: (u) => scene.X(u), go(n) { still = performance.now() + n; return new Promise((r) => setTimeout(r, n + 30)); } };
