// The Little Dog, on stage: the story of story/?s=dog told inside one space, and then told back by moving its people about.
//   Telling    each recorded line whole, acted out in the space. A line not heard before is always heard to its end; the arrow waits for it. Two turns.
//   Retelling  everybody waits at the front of the stage. A line is said; the child makes it happen. First six in any order, then all thirteen in the story's order.
//   Film       the whole story straight through.
// One rule for touching: the first touch gives a thing's name, the second a whole sentence about it. ?line=8, ?retell, ?film: dev server only.
import { createShell, el, finale, memory, realTime, setPace, sfx, shuffle, audio } from '../engine/engine.js';
import * as set from './set.js';
import * as tale from './tale.js';
import * as voice from './voice.js';
import { fx } from './sound.js';
const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search), DEV = ['localhost', '127.0.0.1'].includes(location.hostname), KEY = 'yo-space-story-v1', ENGLISH = 'yo-sentences-english', { FIG, S } = set, { MOVERS, PLACES, MAKES, SHOWN, TURNS, SPEAKER, CREDIT, pair } = tale;
const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
let kept = {}; try { kept = JSON.parse(get(KEY) || '{}'); } catch {} const keep = (o) => { Object.assign(kept, o); put(KEY, JSON.stringify(kept)); };
setPace(1);
let lines = [], things = {}, mode = 'start', at = 0, page = 0, turn = null, english = get(ENGLISH) === '1', queued = false, said = null, first = false, light = () => {}, idles = 0; const heard = new Set(), won = new Set();
const G = (window.__game = { log: [], finished: false, set, tale, FIG, voice, STAT: set.STAT, get mode() { return mode; }, get at() { return at; }, get turn() { return turn; }, get line() { return lines[at]; }, get speaking() { return voice.speaking(); }, get picked() { return picked; }, get queue() { return queue; }, get part() { return part; } });
const shell = createShell({ kit: false, onStart: start, replay: () => hear(), answerable: true, onIdle: idle });
const ready = fetch('tale.json').then((r) => { if (!r.ok) throw new Error('tale.json ' + r.status); return r.json(); }).then((d) => { voice.setCut(d.cutOff); lines = d.lines; things = d.things; for (const [k, t] of Object.entries(things)) t.name = t.audio ? { id: 'name-' + k, audio: t.audio, times: [] } : null; lines.slice(0, 2).forEach((l) => voice.load(l)); });

// ---- the paper: icons, the line, the English
const svg = (d, fill = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${d}${fill}</svg>`;
const ICON = { back: svg('<path d="M19 12H5M11 5l-7 7 7 7"/>'), next: svg('<path d="M5 12h14M13 5l7 7-7 7"/>'), again: svg('<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19.3 6a9 9 0 0 1 0 12"/>'), en: svg('<path d="M4 5h16v11H11l-4 4v-4H4z"/><path d="M8 9h8M8 12h5"/>'), hand: svg('<path d="M9 12V5a1.6 1.6 0 0 1 3.2 0v5l5 1a2 2 0 0 1 1.6 2.300l-1 5A3 3 0 0 1 15 21h-3.500a3 3 0 0 1-2.300-1.100L5.200 15a1.600 1.600 0 0 1 2.400-2z"/>'), book: svg('<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v13"/>'), stop: svg('<rect x="6" y="6" width="12" height="12" fill="currentColor"/>') };
const BARS = '<span class="bars"><i></i><i></i><i></i><i></i></span>';
const label = (id, icon, word) => { const b = $(id); b.className = b.className.replace('off', ''); b.innerHTML = ICON[icon] + word; }, off = (...ids) => ids.forEach((i) => $(i).classList.add('off'));
function bar() {
  if ($('hear').classList.contains('fail')) $('hear').classList.remove('fail'); $('bar').dataset.mode = mode;   $('en').setAttribute('aria-pressed', english); label('hear', 'again', 'Again'); label('en', 'en', 'English'); $('back').disabled = false; $('next').classList.remove('beckon', 'queued');
  if (mode === 'tell') { if (at === 0 && kept.told) label('back', 'hand', 'Your turn'); else { label('back', 'back', 'Back'); $('back').disabled = at === 0; } label('next', at === lines.length - 1 ? 'hand' : 'next', at === lines.length - 1 ? 'Your turn' : 'Next'); if (turn) off('next'); }
  else if (mode === 'retell') { label('back', 'book', 'Story'); off('next'); } else if (mode === 'film') { label('back', 'stop', 'Stop'); off('next', 'hear'); }
}
const dots = (n, k) => { $('dots').innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i < k ? 'been' : i === k ? 'here' : ''}"></i>`).join(''); };
function layLine(l) {
  const p = el('p', 'sentence'); p.lang = 'yo'; const els = l.text.map((text, i) => { const b = el('button', 'sw'); b.type = 'button'; const t = el('span', 'sw-text'); t.textContent = text; b.append(t); b.addEventListener('click', () => { if (mode === 'film' || first) return; shell.touched(); if (voice.alone(l, i)) { quiet(); voice.sayWord(l, i, { onWord: light }); } else hear(); }); p.append(b, ' '); return b; });
  light = (i) => els.forEach((b, k) => b.classList.toggle('lit', k === i)); $('words').className = ''; $('words').replaceChildren(p); if (p.offsetHeight > $('line').clientHeight) $('words').className = 'tight';
}
const note = (text) => { light = () => {}; $('words').className = ''; $('words').replaceChildren(Object.assign(el('p', 'say'), { lang: 'en', textContent: text })); };
const ears = () => { light = () => {}; $('words').className = ''; $('words').innerHTML = '<div class="ear_" role="img" aria-label="Listen, then make it happen"><span>👂</span><span class="then">➜</span><span>👆</span></div>'; };
const gloss = (l) => { const h = !english || !l; $('english').textContent = l?.gloss ?? ''; $('english').hidden = h; set.resize(); };

// ---- who is speaking: a balloon on them, or the storyteller's book beside the line
let speaker = null;
function speech(who, on) { speaker = who; S.talking = on && who !== 'book' ? who : null; $('balloon').className = who && who !== 'book' ? 'on' + (on ? ' talk' : '') : ''; $('balloon').innerHTML = BARS; $('who').className = who === 'book' ? 'on' + (on ? ' talk' : '') : ''; $('who').innerHTML = ICON.book + BARS; putBalloon(); }
function putBalloon() { if (!speaker || speaker === 'book') return; const b = $('balloon'), v = $('view').getBoundingClientRect(), p = set.headOf(speaker), w = b.offsetWidth, h = b.offsetHeight, x = Math.max(6, Math.min(v.width - w - 6, p.x - v.left - w * .4)), y = Math.max(6, p.y - v.top - h - 14); b.style.transform = `translate(${x}px, ${y}px)`; b.style.setProperty('--tx', Math.max(16, Math.min(w - 16, p.x - v.left - x)) + 'px'); }
const quiet = () => { voice.hush(); speech(null); };
const sounding = async () => { const { ctx } = audio; if (ctx.state === 'running') return true; await Promise.race([ctx.resume().catch(() => {}), realTime(700)]); return ctx.state === 'running'; };
/** Says a recording whole. false if it was cut short, null if no sound came: then the Again button says so. */
async function say(l, who, { onWord, onStart } = {}) {
  const mine = {}; said = mine; const ok = (await sounding()) ? await voice.say(l, { onWord, onStart() { if (said === mine) { if ($('hear').classList.contains('fail')) { $('hear').classList.remove('fail'); label('hear', 'again', 'Again'); } speech(who, true); } onStart?.(); } }).catch((e) => { console.warn(e.message); return null; }) : null;
  if (said === mine) { speech(ok === null ? null : who, false); if (ok === null) { $('hear').classList.add('fail'); $('hear').innerHTML = ICON.again + 'No sound'; } } return ok;
}
const whoSays = (i) => SPEAKER[i] ?? 'book';

// ---- touching: a name, then a sentence
let up = null, picked = null; const nth = {};
const unlabel = () => { up = null; $('label').className = ''; };
async function name(id, aloud) {
  const t = things[id]; unlabel(); if (!t) return; up = id; $('label').className = 'on'; $('label').innerHTML = `<span>${t.display}</span>${t.name ? '' : '<span class="mute" role="img" aria-label="no sound yet">🔇</span>'}<span class="more" aria-hidden="true"><i>👆</i><b></b><b></b><b></b></span>`;
  if (t.name && aloud) { quiet(); G.log.push(['name', id]); if (await say(t.name, 'book')) memory.seen(t.id, true, { kind: 'shown' }); }
}
async function about(id) {
  const t = things[id], l = t.says[(nth[id] = (nth[id] ?? -1) + 1) % t.says.length], b = $('label'); quiet(); b.className = 'on long'; b.innerHTML = l.text.map((w) => `<span>${w}</span>`).join(' '); G.log.push(['about', id, l.id]);
  const ok = await say(l, 'book', { onWord: (i) => [...b.children].forEach((s, k) => s.classList.toggle('lit', k === i)) }); if (up === id && ok !== false) { await realTime(700); if (up === id) name(id, false); } return ok;
}
const wiggle = (id) => { if (id === 'door') { set.door(.25, 160).then(() => set.door(tale.TURNS[4] && at > 4 && at < 7 && mode === 'tell' ? 1 : 0)); } else if (id === 'under' || id === 'bed') set.lift(.25, 140).then(() => set.lift(mode === 'tell' && at > 7 && at < 11 ? 1 : 0)); else if (id === 'table') set.tlift(1).then(() => set.tlift(0)); else if (FIG[id]) set.hop(id, 1, .08); };
const NAMED = { under: 'bed' }, ALL = ['kid', 'dad', 'dog', 'old', 'neu', 'door', 'window', 'gate', 'bed', 'under', 'table'];

// ---- the telling
function open(i) {
  page++; at = i; turn = null; queued = false; picked = null; quiet(); unlabel(); set.ring([]); set.cut(); const l = lines[i]; first = !heard.has(i); if (mode === 'tell') keep({ at: i });
  tale.setLine(i, G.fresh); G.fresh = false; if (TURNS[i] && mode === 'tell' && !won.has(i)) turn = { ...TURNS[i], l, open: false, first: true, misses: 0, busy: false }; if (won.has(i) && mode === 'tell') setTimeout(() => { if (at === i && mode === 'tell' && !turn) TURNS[i].done(); }, 500);
  layLine(l); gloss(l); dots(lines.length, i); bar(); lines.slice(i + 1, i + 3).forEach((x) => voice.load(x));
}
/** The line, whole, while the stage acts it. */
async function perform({ act = true } = {}) {
  const mine = page, i = at, l = lines[i], t = turn; let begun = false; if (t) { clearTimeout(t.timer); set.ring(t.of); }
  const ok = await say(l, whoSays(i), { onWord: (k) => { if (mine === page) light(k); }, onStart() { if (mine !== page) return; begun = true; if (act) tale.act(i); if (t && !t.open) t.timer = setTimeout(() => { t.open = true; }, l.times[l.turnAt][0] * 1000 + 300); } });
  if (mine !== page) return false; if (!begun && act) tale.act(i);
  if (ok) { G.log.push(['heard', i]); heard.add(i); first = false; if (mode !== 'film') memory.seen(l.shows, true, { kind: 'shown' }); if (t) t.open = true; } else if (ok === null) first = false; // no sound: nobody is kept waiting for it
  if (mode === 'tell' && !turn && ok !== false) { if (queued) go(i + 1); else $('next').classList.add('beckon'); } return ok;
}
async function go(i) { if (i >= lines.length) { keep({ told: 1, at: 0 }); return retell(); } fx.page(); open(i); const mine = page; await realTime(420); if (mine === page) perform(); }
function next() { shell.touched(); if (mode !== 'tell' || turn) return; if (first) { queued = true; $('next').classList.add('queued'); sfx.tick(); return; } go(at + 1); } // a line not heard yet is heard out, and then the page turns by itself
async function choose(id) {
  const t = turn, mine = page; if (t.busy) return; if (!t.open) { fx.pop(); wiggle(id); return; }
  const right = id === t.right; (window.__feelLocks.decisions ??= []).push({ options: 3, by: 'sound', t: performance.now() }); if (t.first) { t.first = false; memory.seen(t.l.turn, right, { kind: 'chosen', choices: 3 }); G.log.push(['chosen', t.l.turn, right]); }
  t.busy = true; clearTimeout(t.timer); quiet(); unlabel();
  if (right) { won.add(at); turn = null; set.ring([]); sfx.step(2); t.done(); bar(); await realTime(1100); if (mine === page) perform({ act: false }); return; }
  t.misses++; wiggle(id); sfx.soft(); name(NAMED[id] ?? id, true); if (at === 4) set.shake('dad'); else set.shake('kid'); await realTime(1200); if (mine !== page || turn !== t) return; unlabel(); t.busy = false; if (t.misses > 1) t.of = [t.right]; perform({ act: false });
}

// ---- the retelling
let queue = [], part = 0, count = 0, total = 0, carried = null;
async function retell() {
  mode = 'retell'; page++; const mine = page; quiet(); unlabel(); turn = null; picked = null; set.cut(); set.ring([]); set.unlie(); part = 0; count = 0;
  const [a, b, c] = [shuffle([6, 7, 9]), shuffle([5, 10]), shuffle([3, 4])]; queue = shuffle([1, 8, a[0], a[1], b[0], c[0]]); total = queue.length; tale.set(tale.EDGE); bar(); gloss(null); dots(total, 0); note('Now you tell it. Listen, then make it happen.');
  await realTime(900); for (const id of MOVERS) { if (mine !== page) return; set.hop(id, 1, .1); await realTime(170); } await realTime(1300); if (mine === page) ask(); // everybody who can be moved hops, one after another
}
async function ask() {
  if (!queue.length) { if (part === 0) { part = 1; queue = lines.map((_, i) => i); total = queue.length; count = 0; dots(total, 0); note('Now the whole story, in order.'); const mine = page; await realTime(2300); if (mine !== page) return; } else return ending(); }
  page++; at = queue.shift(); const mine = page; turn = { i: at, retell: 1, misses: 0, first: true, open: false, busy: false, opened: null }; bar(); gloss(null); ears(); dots(total, count); lines[queue[0]] && voice.load(lines[queue[0]]); await realTime(250); if (mine === page) call();
}
async function call() { // the line is said; its words are not written until it has happened
  const t = turn, mine = page; if (!t) return; clearTimeout(t.timer); const ok = await say(lines[t.i], whoSays(t.i), { onStart() { if (turn !== t) return; t.saidAt = performance.now(); t.opened ??= shell.decision({ options: 41, by: 'meaning', targets: () => MOVERS.map((id) => set.rectOf(id)) }); t.timer = setTimeout(() => { t.open = true; }, lines[t.i].seconds * 500); } }); if (mine === page && turn === t && ok !== false) { t.open = true; shell.armIdle(9000); }
}
const targets = (id) => [...PLACES, ...MOVERS.filter((m) => m !== id)];
function lift(id) { picked = id; const f = FIG[id]; f.lifted = true; set.run(140, (k) => { f.g.position.y = .1 * k; }, { key: 'lift' }); set.ring(targets(id)); fx.pop(); }
function drop() { if (!picked) return; const f = FIG[picked]; f.lifted = false; f.g.position.y = 0; picked = null; set.ring([]); S.dirty = true; }
async function answer(a, b) {
  const t = turn, mine = page; if (!t || t.busy) return; t.busy = true; carried = null; picked = null; set.ring([]); unlabel(); shell.clearIdle();
  if (!t.open) { sfx.tick(); const e = tale.EDGE[a]; if (e) set.go(a, e.at, { ms: 260, face: e.flip }); t.busy = false; if (!voice.speaking()) call(); return; } // before the line has been said, a move can only be a guess: back it goes, and nothing is counted
  const right = MAKES[t.i].includes(pair(a, b)); G.log.push(['move', t.i, pair(a, b), right, t.first, part]); t.opened?.(right); t.opened = null; quiet();
  if (t.first) { t.first = false; t.clean = right; if (part === 0 && CREDIT[t.i]) memory.seen(CREDIT[t.i], right, { kind: 'chosen', choices: MOVERS.length }); }
  await tale.move(a, b); if (mine !== page) return;
  if (right) return happen(t, true);
  t.misses++; sfx.soft(); tale.no(a); await realTime(650); if (mine !== page) return;
  if (t.misses < 2) { tale.set(tale.EDGE); await realTime(500); if (mine !== page) return; t.busy = false; call(); return; } // it walks back, and the line is said again
  tale.set(tale.EDGE); await realTime(900); if (mine !== page) return; const [x, y] = SHOWN[t.i]; await tale.move(x, y); if (mine !== page) return; queue.splice(part ? queue.length : Math.min(queue.length, 2), 0, t.i); happen(t, false); // twice wrong: the stage shows it once, and the line comes back
}
async function happen(t, mine_) {
  const mine = page, l = lines[t.i]; turn = null; if (mine_) { sfx.step(Math.min(6, count % 7)); count++; } tale.done(t.i); layLine(l); gloss(l); dots(total, count); await realTime(250); if (mine !== page) return;
  await say(l, whoSays(t.i), { onWord: (k) => { if (mine === page) light(k); } }); if (mine !== page) return; await realTime(t.i === 1 || t.i === 12 ? 900 : 650); if (mine !== page) return; tale.set(tale.EDGE); await realTime(550); if (mine === page) ask();
}
async function ending() { page++; const mine = page; turn = null; keep({ retold: (kept.retold ?? 0) + 1 }); note('You told it. Now watch it.'); gloss(null); dots(total, total); for (const id of MOVERS) set.hop(id, 2, .14); await realTime(2200); if (mine === page) film(); }

// ---- the film
async function film() {
  mode = 'film'; G.finished = false; const t0 = performance.now(); G.film = 0; shell.clearIdle();
  for (let i = 0; i < lines.length; i++) {
    await voice.load(lines[i]).catch(() => null); if (mode !== 'film') return; open(i); const mine = page, from = performance.now(); await realTime(i ? 520 : 900); if (mine !== page) return; await perform(); if (mine !== page) return;
    if (TURNS[i]) { TURNS[i].done(); await realTime(1500); if (mine !== page) return; } await realTime(Math.max(350, tale.LEAST[i] - (performance.now() - from))); if (mine !== page) return; G.film = i + 1;
  }
  G.filmMs = performance.now() - t0; end();
}
function end() { page++; quiet(); mode = 'end'; G.finished = true; shell.clearIdle(); keep({ at: 0 }); finale('<div class="cap">The Little Dog</div>', () => { G.finished = false; mode = 'tell'; go(0); }, { best: false }); }

// ---- the hand
function touch(x, y) {
  shell.touched(); idles = 0; $('hand').getAnimations().forEach((a) => a.cancel()); if (mode === 'tell') {
    if (turn) { const id = set.pick(x, y, TURNS[at].of); if (id) return choose(id); } const id0 = set.pick(x, y, ALL); if (!id0) return sfx.tick(); const id = NAMED[id0] ?? id0; wiggle(id0); if (!things[id]) return unlabel(); fx.pop();
    if (up === id && !first) return about(id); return name(id, !first && !turn);
  }
  if (mode !== 'retell' || !turn || turn.busy) return;
  if (picked) { const p = picked, id = set.pick(x, y, [p, ...targets(p)]); if (!id) { drop(); unlabel(); return; } if (id !== p) return answer(p, id); if (voice.speaking()) return; const t = turn; return about(p).then((ok) => { if (ok && turn === t && !t.busy) call(); }); }
  const id = set.pick(x, y, [...MOVERS, 'door', 'bed', 'under', 'window']); if (!id) return sfx.tick(); if (id === 'door') return answer('door'); if (MOVERS.includes(id)) { lift(id); return name(id, !voice.speaking()); } wiggle(id); return name(NAMED[id] ?? id, !voice.speaking());
}
set.hand({
  onTouch: touch, onTurn() { shell.touched(); },
  grab: (x, y) => { if (mode !== 'retell' || !turn || turn.busy) return null; const id = set.pick(x, y, MOVERS); if (!id) return null; const r = set.rectOf(id); return x > r.x - 14 && x < r.x + r.w + 14 && y > r.y - 14 && y < r.y + r.h + 14 ? id : null; },
  onCarry(id, x, y, begin) { if (!turn || turn.busy) return; if (begin) { if (picked && picked !== id) drop(); lift(id); name(id, false); carried = id; shell.clearIdle(); } if (carried !== id) return; const [gx, gz] = set.ground(x, y + 14); FIG[id].g.position.set(gx, .06, gz); S.dirty = true; },
  onDrop(id, x, y, ok) { if (carried !== id || !turn) return; carried = null; const to = ok && set.pick(x, y, targets(id)); if (to) return answer(id, to); drop(); unlabel(); const e = tale.EDGE[id]; set.go(id, e.at, { face: e.flip }); shell.touched(); },
});
set.whenTurned(putBalloon);
function hear() { idles = 0; if (mode === 'tell') { if (!first || !voice.speaking()) { unlabel(); perform({ act: !turn && !TURNS[at] }); } } else if (mode === 'retell' && turn && !turn.busy) { drop(); unlabel(); call(); } }
/** Left alone: the line again, twice; in the first retelling a hand shows what hands do here, on somebody, going nowhere. */
function idle() { if (!['tell', 'retell'].includes(mode) || voice.speaking() || idles++ > 2) return; if (mode === 'retell') { if (turn && !turn.busy && !picked) { showHand(); call(); } } else if (turn) perform({ act: false }); else $('next').classList.add('beckon'); }
function showHand() { const v = $('view').getBoundingClientRect(), id = MOVERS[Math.random() * MOVERS.length | 0], r = set.rectOf(id), x = r.x - v.left + r.w / 2 - 14, y = r.y - v.top + r.h / 2; $('hand').animate([{ transform: `translate(${x}px, ${y + 30}px)`, opacity: 0 }, { transform: `translate(${x}px, ${y}px)`, opacity: 1, offset: .25 }, { transform: `translate(${x}px, ${y}px) scale(.85)`, opacity: 1, offset: .4 }, { transform: `translate(${x - 40}px, ${y - 60}px)`, opacity: 1, offset: .8 }, { transform: `translate(${x - 40}px, ${y - 60}px)`, opacity: 0 }], { duration: 1900 }); set.hop(id, 1, .1); }
$('next').addEventListener('click', next); $('hear').addEventListener('click', () => { fx.pop(); shell.touched(); hear(); });
$('back').addEventListener('click', () => { fx.pop(); if (mode === 'film') { mode = 'end'; end(); } else if (mode === 'retell') { mode = 'tell'; set.ring([]); go(0); } else if (at > 0) go(at - 1); else if (kept.told) retell(); });
$('en').addEventListener('click', () => { english = !english; put(ENGLISH, english ? '1' : '0'); $('en').setAttribute('aria-pressed', english); gloss(mode === 'retell' && turn ? null : lines[at]); });
addEventListener('keydown', (e) => { if (e.repeat || document.querySelector('.start-overlay, .finale')) return; if (e.key === 'a' || e.key === 'd') set.turnBy(e.key === 'a' ? -.3 : .3); else if (mode === 'tell' && e.key === 'ArrowRight') next(); else if (mode === 'tell' && e.key === 'ArrowLeft' && at) $('back').click(); });

async function start() {
  await ready; shell.unlock(); const from = DEV && Q.has('line') ? +Q.get('line') - 1 : kept.at > 0 && kept.at < lines.length ? kept.at : 0; G.started = true;
  if (DEV && Q.has('retell')) return retell(); if (DEV && Q.has('film')) return film(); mode = 'tell'; open(from); const mine = page; await realTime(300); if (mine === page) perform();
}
G.pickUp = lift; G.targets = targets; G.fresh = true;
await ready; for (const [id, w] of [['back', 'Back'], ['hear', 'Again'], ['en', 'English'], ['next', 'Next']]) label(id, { back: 'back', hear: 'again', en: 'en', next: 'next' }[id], w); dots(lines.length, 0); set.begin(); tale.setLine(kept.at > 0 && kept.at < lines.length ? kept.at : 0, true);
