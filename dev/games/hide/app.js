// Where’s the Puppy?: on, under and in, for about 3 to 6. Three parts, one round of about two minutes:
//   1 the toy      drag the puppy anywhere, or touch a place: it falls asleep on the table, peeps out from under it, dives into the basket, and the word is heard. Nothing can be wrong
//   2 put it there     a place is said; put the puppy there. Two places at first, then three
//   3 find it      a curtain falls, the puppy hides, and the voice says where. Every place has the same cloth on it
// The furniture changes all the time (table and basket, bed and box, chair and pot), so that “under” is never the name of a table. What is asked is drawn afresh each time (order.js), the puppy
// waits in the same pose whatever it is, and behind the curtain it is simply not in the picture: only the recording tells.
//   ?level=1..3 or ?ease=1   level 1 and ease stay with two places      ?first=1   show me first (engine.js)
import { loadContent, createShell, audio, sfx, Queue, memory, progressStrip, confetti, finale, shuffle, pick, path, setPace, first, onTap, reducedMotion } from '../engine/engine.js';
import { media } from '../engine/media.js';
import { PLACES, ALLOW, DOG, ENDING, canUse } from './fit.js';
import { answers, offer } from './order.js';
import { makeStage, SETS } from './stage.js';
setPace(1);
const $ = (id) => document.getElementById(id), cv = $('c'), stage = makeStage(cv), { A, F, pup } = stage, calm = reducedMotion(), wait = (ms) => new Promise((r) => setTimeout(r, ms)), now = () => performance.now(), query = new URLSearchParams(location.search), side = () => pick([1, -1]);
const LEVEL = query.get('ease') === '1' ? 1 : path.active || query.has('level') ? path.level : 2, ALL = ['on', 'under', 'in'];
/** n: how many turns; all: the turn in which the third word joins; three: the turn from which three places are offered. */
const PUT = [{ n: 5, all: 2, three: 99 }, { n: 6, all: 2, three: 3 }, { n: 6, all: 0, three: 2 }][LEVEL - 1], FIND = [{ n: 4, all: 0, three: 99 }, { n: 5, all: 0, three: 2 }, { n: 5, all: 0, three: 1 }][LEVEL - 1];
/** Seconds until each word has been said; the recordings go on a little longer, with nothing in them. */
const SPOKEN = { on: 0.9, under: 1, in: 1.15 };
let W = {}, dog = null, phase = 'start', strip = null, queue = null, turn = null, met = new Set(), made = 0, sets = [0], pics = {}, serial = 0, last = null, log = [], round = 0, turns = 0, ending = [], order = [], idles = 0;
const label = (w, en, long) => { $('name').replaceChildren(Object.assign(document.createElement('b'), { lang: 'yo', textContent: w }), Object.assign(document.createElement('span'), { textContent: en })); $('name').className = 'on' + (long ? ' long' : ''); }, unname = () => $('name').classList.remove('on');
const say = (w) => { audio.stop(); log.push(w); return audio.play((W[w] ?? dog).audio); }, spoken = (w) => { say(w); label(W[w].display, PLACES.find((p) => p.at === w).en); return wait(SPOKEN[w] * 1000); };
// soft noises without a pitch, so that they never bend a word's tune
stage.S.onLand = (w) => { if (phase !== 'start') sfx._noise(w === 'in' ? 0.22 : 0.12, 0.14, w === 'in' ? 1800 : 600, 120); };

// ---- where things go
const LOW = () => innerHeight <= 480, WIDE = () => innerWidth > innerHeight;
const region = () => (LOW() ? { x: 170, y: 60, w: innerWidth - 270, h: innerHeight - 88 } : { x: WIDE() ? 60 : 0, y: 60, w: innerWidth - (WIDE() ? 120 : 0), h: innerHeight - 60 - (WIDE() ? 30 : 110) });
function layout(snap) { stage.region(region(), snap); placeSpots(); }
function placeSpots() { if (!turn) return; const d = Math.max(60, Math.min(170, stage.px() * 0.56)); for (const s of turn.spots) { const [x, y] = stage.spot(stage.at(s.w).mid); Object.assign(s.el.style, { left: x + 'px', top: y + 'px', width: d + 'px', height: d + 'px' }); } }
addEventListener('resize', () => { stage.fit(); layout(true); });
/** The nearest place to a point, if the point is near one. */
function nearest(x, y, reach = 0.46) { let best = null, least = reach * stage.px(); for (const w of ALL) { const [a, b] = stage.spot(stage.at(w).mid), q = Math.hypot(x - a, y - b); if (q < least) { least = q; best = w; } } return best; }

// ---- part 1: the toy
let hintAt = 0, hints = 0, readyAt = 0, seenSets = 1, movedAt = 0;
function toy() { phase = 'toy'; round++; turn = null; met = new Set(); made = 0; seenSets = 1; sets = shuffle([0, 1, 2]); pup.root.visible = true; stage.cover([]); stage.furnish(sets[0], side()); stage.put(null, 'stand'); stage.paws(ALL); layout(true); strip = progressStrip(shell, 3); shell.unlock(); hintAt = now() + 900; hints = 0; readyAt = 0; ring6(0); loopToy(round); }
const ring6 = (u) => { $('go').querySelector('circle').style.strokeDashoffset = 289 * (1 - u); };
const meet = (w) => { if (met.has(w)) return; met.add(w); strip.add(`<img src="${pics[w]}" alt="">`); memory.seen(W[w].id, true, { kind: 'shown' }); };
async function play(w) { // in the toy: there it goes, and the word with it
  const me = ++serial; quiet(); made++; readyAt = 0; hints = 0; hintAt = now() + 5000; movedAt = now(); last = w; meet(w); $('go').classList.toggle('on', made >= 2); stage.hop(w, true); spoken(w); await wait(2600); if (me === serial && phase === 'toy') unname();
}
async function loopToy(me) {
  while (me === round && phase === 'toy') {
    await wait(80); if (me !== round || phase !== 'toy') return; const rest = !touch && now() - movedAt > 2600;
    if (rest && met.size === 3 && made >= 3 * seenSets && seenSets < 3 && A.place) { seenSets++; stage.furnish(sets[seenSets - 1], side()); stage.hop(null).then(() => { if (phase === 'toy') pup.pose('stand'); }); sfx._noise(0.15, 0.12, 700, 150); movedAt = now(); hintAt = now() + 3500; continue; }
    if (met.size === 3 && seenSets >= 2 && made >= 5 && rest) { readyAt ||= now(); const u = (now() - readyAt) / 6000; ring6(Math.min(1, u)); if (u >= 1) return goOn(); } else { readyAt = 0; ring6(0); if (now() > hintAt && hints < 6 && rest) { hints++; await hint(ALL.find((w) => !met.has(w)) ?? pick(ALL)); hintAt = now() + 2400; } }
  }
}
$('go').addEventListener('click', () => { if (phase === 'toy') { sfx.tap(); goOn(); } });
/** On to the asking. Nobody is asked a word they have not met: the puppy shows the missing ones first. */
async function goOn() {
  phase = 'bridge'; round++; serial++; touch = null; quiet(); unname(); stage.paws([]); $('go').classList.remove('on'); shell.lock(); for (const w of ALL) if (!met.has(w)) { stage.hop(w, true); meet(w); await spoken(w); }
  phase = 'put'; order = answers(shuffle(['on', 'under']).concat('in'), [PUT, FIND]); start2(PUT); nextPut();
}

// ---- the finger: on the puppy it carries it, anywhere else it points
let touch = null;
cv.addEventListener('pointerdown', (e) => {
  e.preventDefault(); if (touch || !['toy', 'put'].includes(phase) || phase === 'put' && (shell.locked || !turn || turn.over)) { if (phase === 'find' && turn && !shell.locked) shell.doReplay(); return; }
  quiet(); const [x, y] = stage.puppyAt(), on = Math.hypot(e.clientX - x, e.clientY - y) < Math.max(46, 0.33 * stage.px()); try { cv.setPointerCapture(e.pointerId); } catch { /* a made-up pointer */ } touch = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, on, moved: false }; if (on) { pup.sv -= 2.4; sfx._noise(0.04, 0.06, 1200, 500); }
});
cv.addEventListener('pointermove', (e) => { const t = touch; if (!t || e.pointerId !== t.id) return; t.x = e.clientX; t.y = e.clientY; if (!t.moved && Math.hypot(t.x - t.x0, t.y - t.y0) > 9) { t.moved = true; if (t.on) unname(); } if (t.on && t.moved) stage.near(nearest(t.x, t.y)); });
function lift(e) {
  const t = touch; if (!t || e.pointerId !== t.id) return; touch = null; stage.near(null); const w = nearest(t.x, t.y);
  if (t.on && !t.moved) return void (phase === 'toy' ? pat() : shell.doReplay()); if (!t.on && t.moved && Math.hypot(t.x - t.x0, t.y - t.y0) > 30) return;
  if (phase === 'toy') { if (w) play(w); else if (t.on) { stage.hop(null).then(() => { if (phase === 'toy') pup.pose('stand'); }); hintAt = now() + 2500; } return; }
  if (w && turn?.spots.some((s) => s.w === w)) choose(w); else if (t.on) stage.hop(null);
}
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
/** A pat on the head: it is glad, and its own name is heard. */
function pat() { const me = ++serial, was = pup.name; pup.sv += 3; pup.pose('joy'); movedAt = now(); if (dog) { say('dog'); label(dog.display, 'dog'); } wait(1000).then(() => { if (me === serial && phase === 'toy') { unname(); if (pup.name === 'joy' && !touch) pup.pose(A.place ? (was === 'joy' ? stage.at(A.place).pose : was) : 'stand'); } }); }
addEventListener('keydown', (e) => { if (phase !== 'toy' || e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('button')) return; const w = { ArrowUp: 'on', ArrowDown: 'under', ArrowLeft: 'in', ArrowRight: 'in' }[e.code]; if (w) { e.preventDefault(); play(w); } else if (e.key === 'Enter') goOn(); });

// ---- a hand that carries the puppy's shadow to a place nobody has tried yet
let shown = null; const quiet = () => { shown?.cancel(); shown = null; };
async function hint(w) { const a = stage.puppyAt(), b = stage.spot(stage.at(w).mid), T = (q, s) => `translate(${q[0] - 26}px, ${q[1] - 8}px) scale(${s})`; shown = $('hand').animate([{ transform: T(a, 1.3), opacity: 0 }, { transform: T(a, 0.9), opacity: 1, offset: 0.2 }, { transform: T(a, 0.9), opacity: 1, offset: 0.3 }, { transform: T(b, 0.9), opacity: 1, offset: 0.75 }, { transform: T(b, 1.3), opacity: 0 }], { duration: 1900, easing: 'ease-in-out' }); await shown.finished.catch(() => {}); }

// ---- parts 2 and 3: a question
function start2(plan) { queue = new Queue(order.shift().map((w) => ({ id: W[w].id, w })), queue ? { owed: queue.owed } : {}); strip = progressStrip(shell, plan.n); turns = 0; }
function deal(w, plan) {
  const from = turns <= plan.all && w !== 'in' ? ['on', 'under'] : ALL, list = offer(from, w, turns > plan.three ? 3 : 2); $('spots').replaceChildren(); turn = { w, over: false, misses: 0, spots: list.map((q, i) => { const el = document.createElement('button'); el.type = 'button'; el.className = 'spot'; el.dataset.choice = ''; el.setAttribute('aria-label', `Place ${i + 1}`); onTap(el, () => choose(q)); return { w: q, el }; }) }; $('spots').append(...turn.spots.map((s) => s.el)); placeSpots(); return list;
}
const spotOf = (w) => turn?.spots.find((s) => s.w === w)?.el ?? null;
function ask() {
  const t = turn; if (!t) return; if (first.ask(W[t.w].id, () => (turn === t && !t.over ? spotOf(t.w) : null))) queue.shown(); shell.question(); t.answer = shell.decision({ options: t.spots.length, by: 'meaning' }); return shell.prompt(() => say(t.w), { answerable: true });
}
/** The place that was chosen. In part 2 the puppy goes there; in part 3 the cloth comes off. */
async function choose(w) {
  const t = turn; if (!t || t.over || shell.locked) return; if (!shell.heard()) queue.lucky(); const ok = w === t.w; shell.lock(); t.answer(ok); first.end(ok); t.over = true; stage.paws([]); spotOf(t.w).classList.remove('hint');
  if (phase === 'put') stage.hop(w, true); else { stage.lift(w); sfx._noise(0.14, 0.14, 900, 2600); if (ok) { stage.put(w, { on: 'joy', under: 'peek', in: 'pop' }[w]); pup.root.visible = true; pup.sv += 4.5; } }
  if (ok) { const [x, y] = stage.spot(stage.at(w).mid); confetti(x, y, 10); if (queue.done()) strip.add(); queue.remember(W[w].id, { kind: 'chosen', choices: t.spots.length }); await spoken(w); if (turn !== t) return; unname(); return phase === 'put' ? nextPut() : nextFind(); }
  queue.miss(); t.misses++; await spoken(w); if (turn !== t) return; unname();
  if (phase === 'put') { pup.pose('puzzled'); await wait(380); stage.hop(null); stage.paws(t.spots.map((s) => s.w)); } else { stage.lift(w, true); await wait(160); }
  if (turn !== t) return; t.over = false; if (t.misses >= 2) spotOf(t.w).classList.add('hint'); ask();
}
function nextPut() {
  const it = queue.next(); if (!it || queue.finished) { phase = 'find'; start2(FIND); return nextFind(); } turns++; if (turns === 1 || turns % 2) stage.furnish((F.set + 1) % SETS.length, side()); stage.hop(null); stage.paws(deal(it.w, PUT)); ask();
}
async function nextFind() {
  const it = queue.next(); if (!it || queue.finished) return pictures(); turns++; turn = null; $('spots').replaceChildren(); $('curtain').classList.add('down'); sfx._noise(0.2, 0.1, 500, 1500); await wait(280);
  stage.furnish((F.set + pick([1, 2])) % SETS.length, side()); F.k = 1; pup.root.visible = false; stage.put(null); const list = deal(it.w, FIND); stage.cover(list); await wait(140); $('curtain').classList.remove('down'); ask();
}

// ---- the end: two pictures, each with its whole sentence as it was recorded
async function pictures() {
  phase = 'pictures'; document.body.classList.add('pictures'); turn = null; $('spots').replaceChildren(); strip = null; shell.progressEl.replaceChildren(); let skip = null; const on = () => skip?.(); addEventListener('pointerdown', on, true);
  for (const e of ending) { $('curtain').classList.add('down'); await wait(280); scene(e.show); await wait(120); $('curtain').classList.remove('down'); await wait(260); label(e.display, e.gloss, true); log.push(e.show + '!'); audio.stop(); await Promise.race([audio.play(e.audio).then(() => wait(500)), new Promise((r) => { skip = r; })]); audio.stop(); unname(); }
  removeEventListener('pointerdown', on, true); end();
}
function scene(what) { stage.cover([]); stage.furnish(what === 'ball' ? 2 : 0, 1); F.k = 1; F.gp.visible = false; F.gb.position.x = 0; stage.ball.visible = what === 'ball'; stage.ball.position.set(0, 0, 0.1); pup.root.visible = what !== 'ball'; stage.put('under', 'peek'); A.p = [0, 0, F.big.front - 0.16]; }
function start() { stage.ball.visible = false; queue = null; toy(); }
function end() {
  phase = 'end'; document.body.classList.remove('pictures'); turn = null; unname(); pup.root.visible = true; const f = finale(`<div class="tiles">${ALL.map((w) => `<button type="button" data-w="${w}"><img src="${pics[w]}" alt=""><span lang="yo">${W[w].display}</span><small>${PLACES.find((p) => p.at === w).en}</small></button>`).join('')}</div>`, start, { best: false }); f.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => say(b.dataset.w); });
}
/** The two sentences, from the recorded examples; one that may not be used is left out with its picture. */
async function loadEnding() { try { const d = await (await fetch(new URL('../content/examples.json', import.meta.url))).json(), all = Array.isArray(d) ? d : d.examples ?? Object.values(d); ending = ENDING.map((e) => ({ ...all.find((x) => x.id === e.id), show: e.show })).filter((x) => x.audio && x.releaseOk && !x.captureFault && !x.checks?.length).map((x) => ({ ...x, audio: media(new URL('../content/' + x.audio, import.meta.url).href) })); audio.preload(ending.map((e) => e.audio)); } catch { ending = []; } }
const shell = createShell({
  first: true, answerable: true, lockBudget: 2000,
  onStart: async () => { document.querySelector('.how-card')?.remove(); const c = await loadContent({ voices: 'any', allow: ALLOW }); W = Object.fromEntries(PLACES.filter((p) => canUse(c.byId[p.id])).map((p) => [p.at, c.byId[p.id]])); dog = c.byId[DOG] ?? null; loadEnding(); await Promise.race([audio.preload([...Object.values(W), dog].map((w) => w?.audio)), wait(2500)]); start(); },
  replay: async () => { if (phase === 'toy') { if (last) await spoken(last); } else if (turn && !turn.over) await say(turn.w); },
  onIdle: () => { if (['put', 'find'].includes(phase) && turn && !turn.over && idles++ < 2) shell.doReplay(); },
});
addEventListener('pointerdown', () => { idles = 0; }, true); document.addEventListener('visibilitychange', () => { if (document.hidden) audio.stop(); });
document.body.append(Object.assign(document.createElement('div'), { className: 'how-card', innerHTML: '<h1>Where’s the Puppy?</h1><p>Put the puppy on things, under things and in things, and hear the word. Then it hides, and you find it.</p>' }));

stage.fit(); stage.furnish(0, 1); F.k = 1; layout(true); for (const w of ALL) { stage.put(w, w === 'in' ? 'pop' : undefined); for (let i = 0; i < 60; i++) pup.update(0.05, true); stage.draw(0.001, 0); const m = stage.at(w).mid; pics[w] = stage.snap([m[0], w === 'under' ? 0.42 : w === 'on' ? 0.62 : 0.42, m[2]], w === 'in' ? 1.25 : 1.4); } stage.put(null, 'stand');
let then = 0; function frame(t) { requestAnimationFrame(frame); const real = (t - then) / 1000 || 0.016, dt = Math.min(0.05, real); then = t; stage.S.pace(real); if (touch?.on && touch.moved) stage.hold(touch.x, touch.y); stage.draw(dt, t / 1000); placeSpots(); } requestAnimationFrame(frame);
window.__game = { get phase() { return phase; }, get turn() { return turn; }, get met() { return [...met]; }, get made() { return made; }, get log() { return log; }, get touch() { return touch; }, get words() { return W; }, get clean() { return queue?.clean; }, pics, stage, goOn, A, F, pup };
