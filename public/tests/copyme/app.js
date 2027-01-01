// Copy Me: a child in a yard who is yours to play with, for about 3 to 6. Three parts, one round of two to three minutes:
//   1 the toy     swipe, hold, tap or tickle the child: it jumps, runs, sleeps, laughs at once, and the word is heard. Nothing can be wrong
//   2 the child asks     a word is heard; touch the small figure who is doing it. Two figures at first, then three. Only words met in part 1
//   3 a little dance     two words, later three, said one after the other; touch them in that order, and the child does them in a row
// In parts 2 and 3 the child stands the same way whatever is asked, its mouth stays shut, and a new word comes in as the wrong answer as often as the right one: only the recording tells.
//   ?focus=…   which actions (fit.js)      ?level=1..3   how many figures and how long the row      ?first=1   show me first (engine.js)
import { loadContent, createShell, audio, sfx, Queue, memory, progressStrip, confetti, finale, shuffle, pick, path, setPace, first, onTap, reducedMotion } from '../engine/engine.js';
import { inRound, canUse, apart } from './fit.js';
import { MOVES } from './clips.js';
import { makeStage } from './stage.js';
setPace(1);
const $ = (id) => document.getElementById(id), cv = $('c'), stage = makeStage(cv), { B } = stage, calm = reducedMotion(), wait = (ms) => new Promise((r) => setTimeout(r, ms)), now = () => performance.now(), query = new URLSearchParams(location.search);
const LEVEL = path.active || query.has('level') ? path.level : 2, ASKED = [4, 5, 6][LEVEL - 1], THREE = [99, 3, 2][LEVEL - 1], ROWS = [[2, 2], [2, 2, 3], [2, 3, 3]][LEVEL - 1], ENOUGH = 12;
let content = null, words = [], phase = 'start', strip = null, queue = null, turn = null, asked = [], met = new Set(), made = 0, pics = {}, serial = 0, last = null, log = [];
const en = (w) => w.gloss.split(/[,;(]/)[0].trim().replace(/^To /, 'to ');
const name = (w) => { $('name').replaceChildren(Object.assign(document.createElement('b'), { lang: 'yo', textContent: w.display }), Object.assign(document.createElement('span'), { textContent: en(w) })); $('name').classList.add('on'); }, unname = () => $('name').classList.remove('on');
const say = (w) => { log.push(w.id); return audio.play(w.audio); };

// ---- soft noises without a pitch, so that they never bend a word's tune
B.on = (what) => { if (phase === 'start') return; if (what === 'land') sfx._noise(0.16, 0.2, 500, 90); else if (what === 'step') sfx._noise(0.05, 0.05, 900, 300); else if (what === 'clap') sfx._noise(0.05, 0.12, 5000, 1500); };

/** The child does it, now: whatever was going on stops. Resolves true when it is over, false when something else came in between. */
async function perform(w, { dir = pick([1, -1]), least = 0, quick = false, label = true } = {}) {
  const me = ++serial, m = MOVES[w.act]; audio.stop(); stage.act(w.act, { dir, lap: w.act === 'run' && !quick }); last = w; if (label) name(w);
  await Promise.all([say(w), wait(Math.max(least, (quick ? Math.min(1, m.len) : m.len) * 1000))]); if (me !== serial) return false;
  while (me === serial && (B.lap || B.stay)) await wait(40); if (me !== serial) return false; if (w.act !== 'sleep' || !B.stay) { stage.act(phase === 'toy' ? 'idle' : 'ask'); unname(); } return true;
}

// ---- where things go
const LOW = () => innerHeight <= 480, WIDE = () => innerWidth > innerHeight;
function region() { // the big child's part of the screen
  const W = innerWidth, H = innerHeight, top = 62; if (!turn || turn.clear) return { x: 0, y: top, w: W, h: H - top - (LOW() ? 20 : WIDE() ? 60 : 206) }; // the word has the rest: under the child, or on a wide screen beside it
  const c = cardBox(turn.cards.length); return WIDE() ? { x: 0, y: top, w: c.x - 10, h: H - top - (LOW() ? 20 : 104) } : { x: 0, y: top + (turn.seq ? 56 : 0), w: W, h: c.y - top - 12 - (turn.seq ? 56 : 0) };
}
function cardBox(n) { const W = innerWidth, H = innerHeight, gap = 12; if (WIDE()) { const w = Math.min(230, (W * 0.64 - 14 - gap * (n - 1)) / n), h = Math.min(w * 1.5, H - 62 - 64), x = W - 18 - n * w - gap * (n - 1); return { w, h, gap, x, y: 62 + (H - 62 - 54 - h) / 2 }; } const w = Math.min(230, (W - 24 - gap * (n - 1)) / n), h = Math.min(w * 1.55, H * 0.36); return { w, h, gap, x: (W - n * w - gap * (n - 1)) / 2, y: H - 122 - h }; }
function layout(snap) {
  stage.region(region(), snap); if (!turn) return; const c = cardBox(turn.cards.length); turn.cards.forEach((q, i) => Object.assign(q.el.style, { left: c.x + i * (c.w + c.gap) + 'px', top: c.y + 'px', width: c.w + 'px', height: c.h + 'px' }));
  const r = region(); $('row').style.left = r.x + r.w / 2 + 'px'; $('row').style.top = (WIDE() ? 66 : 64) + 'px';
}
addEventListener('resize', () => { stage.fit(); layout(true); });

// ---- part 1: the toy
function toy() {
  phase = 'toy'; order = memory.order(words); turn = null; met = new Set(); made = 0; layout(); stage.act('idle'); strip = progressStrip(shell, words.length); shell.unlock(); hintAt = now() + 900; offer(false); loopToy(++round);
}
let order = [], round = 0, hintAt = 0, hints = 0, readyAt = 0, holdOff = 0, extra = 0;
function play(w, o) {
  if (phase !== 'toy' || !w) return; quiet(); made++; readyAt = 0; if (!met.has(w.id)) { met.add(w.id); strip.add(`<img src="${pics[w.act]}" alt="">`); memory.seen(w.id, true, { kind: 'shown' }); }
  $('go').classList.toggle('on', met.size >= 2); $('stay').classList.remove('on'); hintAt = now() + 5200; hints = 0; return perform(w, o);
}
const enough = () => met.size >= Math.min(ASKED, words.length) && made >= ENOUGH + extra || (met.size === words.length && made >= words.length + 2 + extra);
function offer(u) { $('go').querySelector('circle').style.strokeDashoffset = 289 * (1 - (u || 0)); }
async function loopToy(me) { // moves on by itself: when enough has been made to happen and the hand rests, the ring round the green button fills in six seconds
  while (me === round && phase === 'toy') {
    await wait(80); const idle = B.act === 'idle' && !touch; if (me !== round || phase !== 'toy') return;
    if (enough() && idle) { readyAt ||= now(); $('stay').classList.add('on'); const u = (now() - readyAt) / 6000; offer(u); if (u >= 1) return goOn(); } else { if (!enough() || !idle) readyAt = 0; offer(enough() ? 0.05 : 0); if (made > ENOUGH * 2.5 + extra && idle) return goOn(); }
    if (idle && !enough() && now() > hintAt && hints < 6) { hints++; const w = [...words.filter((w) => path.focus.includes(w.id)), ...words].find((q) => !met.has(q.id)) ?? pick(words); await hint(w); hintAt = now() + 2600; }
  }
}
$('stay').addEventListener('click', () => { extra = made + 8 - ENOUGH; readyAt = 0; hints = 0; hintAt = now() + 1500; $('stay').classList.remove('on'); offer(0); sfx.tap(); }); $('go').addEventListener('click', () => { if (phase === 'toy') { sfx.tap(); goOn(); } });
/** On to the asking. Nobody is asked a word they have not met: the child shows the missing ones first. */
async function goOn() {
  phase = 'bridge'; round++; serial++; B.stay = false; touch = null; B.pull = 0; B.look = [0, 0]; quiet(); audio.stop(); unname(); for (const id of ['go', 'stay']) $(id).classList.remove('on'); shell.lock(); stage.act('idle');
  const f = (w) => path.focus.includes(w.id), mem = order; asked = [...mem.filter((w) => f(w) && met.has(w.id)), ...mem.filter((w) => f(w) && !met.has(w.id)), ...mem.filter((w) => !f(w) && met.has(w.id)), ...mem.filter((w) => !f(w) && !met.has(w.id))].slice(0, ASKED);
  for (const w of asked.filter((w) => !met.has(w.id))) { met.add(w.id); strip.add(`<img src="${pics[w.act]}" alt="">`); memory.seen(w.id, true, { kind: 'shown' }); await wait(250); await perform(w, { quick: true }); }
  askPart();
}

// ---- the hand on the child. Every touch is answered on the way down; which action it is, is known as soon as the finger has moved far enough, or lifts
let touch = null; const byHand = (by) => words.find((w) => w.by === by), NEAR = () => 0.5 * stage.px();
cv.addEventListener('pointerdown', (e) => {
  e.preventDefault(); if (phase === 'ask' && turn && !turn.over) { const r = region(); if (e.clientX < r.x + r.w && e.clientY < r.y + r.h && !shell.locked) { stage.poke(); shell.doReplay(); } return; } if (phase !== 'toy' || touch) return;
  quiet(); try { cv.setPointerCapture(e.pointerId); } catch { /* a made-up pointer */ } stage.poke(); sfx._noise(0.04, 0.06, 1200, 500); const t = (touch = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t: now(), zone: zone(e.clientX, e.clientY), seg: e.clientX, segY: e.clientY, dir: 0, turns: 0, fired: 0, held: false }); lookAt(e);
  t.timer = setTimeout(() => setTimeout(() => { if (touch === t && !t.fired && !t.turns && Math.hypot(t.x - t.x0, t.y - t.y0) < 16) { t.fired = now(); t.held = B.stay = true; play(byHand('hold')); } }, 30), 470); // the second wait lets movements that are still in the queue be counted first
});
cv.addEventListener('pointermove', (e) => {
  const t = touch; if (!t || e.pointerId !== t.id) return; t.x = e.clientX; t.y = e.clientY; lookAt(e); const dx = t.x - t.x0, dy = t.y - t.y0, far = Math.min(34, innerHeight * 0.07); if (!t.fired) B.pull = Math.max(-0.16, Math.min(0.16, -dy / 260));
  const s = t.x - t.seg; if (Math.abs(s) > 9) { const d = Math.sign(s); if (t.dir && d !== t.dir) t.turns++; t.dir = d; t.seg = t.x; } // tickling: to and fro
  if (t.held) { if (Math.hypot(dx, dy) < 30 && t.turns < 2) return; t.held = B.stay = false; t.fired = 0; } // a slow finger that set off after all
  if (t.turns >= 2 && !t.tickled && t.zone !== 'ground') { t.tickled = true; t.fired = now(); B.pull = 0; return void play(byHand('belly')); }
  if (t.fired) { if (now() - t.fired > 800 && !t.tickled) Object.assign(t, { x0: t.x, y0: t.y, fired: 0, turns: 0, t: now() }); return; }
  if (Math.abs(dy) > far && Math.abs(dy) > Math.abs(dx) * 1.1) { t.fired = now(); B.pull = 0; play(byHand(dy < 0 ? 'up' : 'down')); } else if (Math.abs(dx) > (t.zone === 'ground' ? far : far * 1.9) && Math.abs(dx) > Math.abs(dy)) { t.fired = now(); B.pull = 0; play(byHand('side'), { dir: Math.sign(dx) }); }
});
function lift(e) {
  const t = touch; if (!t || e.pointerId !== t.id) return; touch = null; clearTimeout(t.timer); B.pull = 0; if (t.held) { setTimeout(() => { B.stay = false; }, 500); return; } if (t.fired || e.type === 'pointercancel') return;
  const dx = t.x - t.x0, dy = t.y - t.y0; if (Math.hypot(dx, dy) > 20) return void (Math.abs(dx) > Math.abs(dy) ? play(byHand('side'), { dir: Math.sign(dx) }) : play(byHand(dy < 0 ? 'up' : 'down')));
  if (t.zone === 'ground') play(byHand('side'), { dir: t.x0 > stage.spot(B.x, 0.7, 0)[0] ? 1 : -1 }); else play(byHand(t.zone));
}
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
/** What the finger is on: the nearest part of the child, or the ground. */
function zone(x, y) { const p = stage.parts(), d = { head: 1, belly: 1, hands: 0.8, feet: 0.9 }, at = { head: [p.head], belly: [p.belly], hands: [p.handL, p.handR], feet: [p.feet] }; let best = 'ground', least = NEAR(); for (const k in at) for (const [a, b] of at[k]) { const q = Math.hypot(x - a, y - b) * d[k]; if (q < least) { least = q; best = k; } } return best; }
const lookAt = (e) => { const [hx, hy] = stage.parts().head; B.look = [Math.max(-0.6, Math.min(0.6, (e.clientX - hx) / 260)), Math.max(-0.25, Math.min(0.35, (e.clientY - hy) / 500))]; };
addEventListener('keydown', (e) => { if (phase !== 'toy' || e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('button')) return; const by = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'side', ArrowRight: 'side', KeyZ: 'hold', KeyC: 'hands', KeyL: 'belly', KeyD: 'feet', KeyM: 'head' }[e.code]; if (by) { e.preventDefault(); play(byHand(by), { dir: e.code === 'ArrowLeft' ? -1 : 1 }); } else if (e.key === 'Enter') goOn(); });

// ---- a hand that shows a gesture nobody has tried yet
let shown = null; const quiet = () => { shown?.cancel(); shown = null; };
async function hint(w) {
  const p = stage.parts(), b = p.belly, h = Math.min(90, stage.px() * 0.5), at = { up: [[b[0], b[1] + h * 0.6], [b[0], b[1] - h * 0.9]], down: [[b[0], b[1] - h * 0.7], [b[0], b[1] + h * 0.8]], side: [[b[0] - h * 0.9, b[1]], [b[0] + h, b[1]]], belly: [[b[0] - 20, b[1]], [b[0] + 20, b[1]], [b[0] - 20, b[1]], [b[0] + 20, b[1]], [b[0] - 20, b[1]]] }[w.by], on = { hold: p.belly, hands: p.handL, feet: p.feet, head: p.head }[w.by];
  const T = (q, s = 1) => `translate(${q[0] - 26}px, ${q[1] - 8}px) scale(${s})`, fr = at ? [{ transform: T(at[0], 1.2), opacity: 0 }, ...at.map((q, i) => ({ transform: T(q, 0.9), opacity: 1, offset: 0.25 + 0.55 * i / (at.length - 1) })), { transform: T(at.at(-1), 1.2), opacity: 0 }] : w.by === 'hold' ? [{ transform: T(on, 1.3), opacity: 0 }, { transform: T(on, 0.8), opacity: 1, offset: 0.2 }, { transform: T(on, 0.8), opacity: 1, offset: 0.85 }, { transform: T(on, 1.3), opacity: 0 }] : [{ transform: T(on, 1.3), opacity: 0 }, { transform: T(on, 1.25), opacity: 1, offset: 0.25 }, { transform: T(on, 0.8), opacity: 1, offset: 0.4 }, { transform: T(on, 1.25), opacity: 1, offset: 0.55 }, { transform: T(on, 0.8), opacity: 1, offset: 0.7 }, { transform: T(on, 1.3), opacity: 0 }];
  shown = $('hand').animate(fr, { duration: calm ? 2600 : 1700, easing: 'ease-in-out' }); await shown.finished.catch(() => {});
}

// ---- parts 2 and 3: figures on cards
function deal(list, seq = null) { // list: the words on the cards, left to right
  undeal(); turn = { cards: [], seq, done: 0, over: false, clear: false, misses: 0, lucky: false, firstTry: new Map() };
  list.forEach((w, i) => { const el = document.createElement('button'); el.type = 'button'; el.className = 'card away'; el.dataset.choice = ''; el.setAttribute('aria-label', `Figure ${i + 1}`); $('cards').append(el); el.style.translate = `0 ${innerHeight}px`; turn.cards.push({ w, el, off: innerHeight }); stage.setFig(i, w.act, el, Math.random() * MOVES[w.act].clip.d); onTap(el, () => choose(i)); });
  layout(); void $('cards').offsetWidth; for (const c of turn.cards) c.el.classList.remove('away'); return turn;
}
function undeal() { $('cards').replaceChildren(); [0, 1, 2].forEach((i) => stage.setFig(i, null)); $('row').classList.remove('on'); }
/** The cards come up and go down here, in the same frame as the figures inside them are drawn: left to the style sheet, frame and figure drift apart. */
const slide = (dt) => { if (!turn) return; turn.cards.forEach((c, i) => { const to = turn.clear ? innerHeight * 0.75 : 0; if (c.off === to) return; c.off += (to - c.off) * (calm ? 1 : 1 - Math.exp(-dt * (16 - i * 2.5))); if (Math.abs(c.off - to) < 0.5) c.off = to; c.el.style.translate = `0 ${c.off}px`; }); };
const cards = (on) => { turn.clear = !on; for (const c of turn.cards) c.el.classList.toggle('away', !on); layout(); };
const want = () => (turn.seq ? turn.seq[turn.done] : turn.w), cardOf = (w) => turn?.cards.find((c) => c.w === w)?.el ?? null;

/** Say what is asked. The same pose, the same shut mouth, whatever it is. */
async function ask(again = false) {
  const t = turn; if (!t || t.over) return; stage.act('ask'); if (!again) { shell.question(); t.answer = shell.decision({ options: t.cards.length, by: t.seq ? 'order' : 'meaning' }); } t.heardAll = !t.seq;
  await shell.prompt(async (live) => { const list = t.seq ? t.seq.slice(t.done) : [t.w]; for (let i = 0; i < list.length; i++) { if (i) await wait(480); if (!live() || turn !== t) return; stage.poke(); await say(list[i]); } if (live()) t.heardAll = true; }, { answerable: true, again });
}
function ring() { const w = want(), showing = first.ask(w.id, () => (turn && !turn.over && !turn.clear ? cardOf(w) : null)); if (showing) queue.shown(); }
async function askPart() {
  phase = 'ask'; B.home = 0; if (Math.abs(B.x) > 0.01) B.x = 0; queue = new Queue(plan(asked), { key: (it) => it.w.id }); strip = progressStrip(shell, queue.pending.length); inPlay = []; turns = 0; await wait(150); nextAsk();
}
/** The order of the questions. Two words first, in an order nobody can guess from the turn before; then one more at a time, the new one is the wrong answer as often
 * as the right one, and “not the one from just now” is no help either (simulated: both guesses are right half the time). */
function plan(list) {
  const [a, b, ...more] = [...list]; const s = pick([[a, a, b], [a, b, b]]).map((w) => ({ w, old: a === w ? b : a })); const have = [a, b];
  for (const n of more) { const old = pick(have.filter((w) => !apart(w.id, n.id)).concat(have.every((w) => apart(w.id, n.id)) ? have : [])); if (Math.random() < 0.5) { s.push({ w: old, old: n }); const other = have.filter((w) => w !== old); s.push({ w: n, old: pick(other.filter((w) => !apart(w.id, n.id)).concat(other.every((w) => apart(w.id, n.id)) ? other : [])) }); } else s.push({ w: n, old }); have.push(n); } return s;
}
let inPlay = [], turns = 0, before = null;
async function nextAsk() {
  const it = queue.next(); if (!it || queue.finished) return rowPart(); turns++; for (const w of [it.w, it.old]) if (!inPlay.includes(w)) inPlay.push(w);
  const opts = [it.w, it.old]; if (turns > THREE && inPlay.length > 2) { const rest = shuffle(inPlay.filter((w) => !opts.includes(w) && w !== before)); const third = rest.find((w) => !opts.some((o) => apart(o.id, w.id))) ?? rest[0]; if (third) opts.push(third); }
  before = it.w; deal(shuffle(opts)).w = it.w; stage.act('ask'); await wait(calm ? 60 : 200); ring(); ask();
}
async function choose(i) {
  const t = turn; if (!t || t.over || shell.locked) return; const c = t.cards[i], w = want(), ok = c.w === w, k = t.done; if (!shell.heard(k + 1)) { queue.lucky(); t.lucky = true; }
  shell.lock(); if (k === (t.seq?.length ?? 1) - 1 || !ok) t.answer(ok); first.end(ok); if (!t.firstTry.has(k)) t.firstTry.set(k, ok); for (const q of t.cards) q.el.classList.remove('hint'); stage.figs[i].a.rig.speed = 1;
  if (t.seq) return rowStep(t, c, ok);
  t.over = ok; await wait(90); cards(false);
  if (ok) { sfx.step(queue.clean); await perform(c.w); confetti(innerWidth / 2, innerHeight * 0.3, 14); if (queue.done()) strip.add(); queue.remember(w.id, { kind: 'chosen', choices: t.cards.length }); await wait(160); if (turn === t) { turn = null; undeal(); nextAsk(); } } else await wrong(t, c, w);
}
/** What was chosen is done, and its word is said: then the question again. After two the figure itself is pointed out. */
async function wrong(t, c, w) { queue.miss(); t.misses++; await perform(c.w); await wait(200); if (turn !== t) return; cards(true); if (t.misses >= 2) cardOf(w).classList.add('hint'); await wait(250); ring(); ask(); }

// ---- part 3: a row of words, made to happen in order
function rowPart() {
  undeal(); turn = null; const rows = [], keys = new Set(); let prev = null; for (const n of ROWS) for (let k = 0; k < 20; k++) { const r = shuffle(asked).slice(0, Math.min(n, asked.length)), key = r.map((w) => w.id).join('+'); if (!keys.has(key) && r[0] !== prev || k === 19) { keys.add(key); prev = r[0]; rows.push(r); break; } }
  queue = new Queue(rows.map((seq) => ({ id: seq.map((w) => w.id).join('+'), seq })), { owed: queue.owed }); strip = progressStrip(shell, rows.length); nextRow();
}
async function nextRow() {
  const it = queue.next(); if (!it || queue.finished) return end(); const n = Math.min(3, asked.length), list = [...it.seq]; for (const w of shuffle(asked)) if (list.length < n && !list.includes(w)) list.push(w);
  deal(shuffle(list), it.seq); $('row').replaceChildren(...it.seq.map(() => document.createElement('i'))); $('row').classList.add('on'); stage.act('ask'); await wait(calm ? 60 : 250); ring(); ask();
}
async function rowStep(t, c, ok) {
  if (!ok) { t.over = false; cards(false); return wrong(t, c, want()); }
  const all = t.heardAll; $('row').children[t.done].className = 'full'; $('row').children[t.done].innerHTML = `<img src="${pics[c.w.act]}" alt="">`; t.done++; sfx.step(t.done);
  if (t.done < t.seq.length) { // the child does it where it stands, and the next can be touched at once; what was cut off is said again
    stage.act(c.w.act, { dir: 1 }); const me = ++serial; if (all) { shell.unlock(); setTimeout(() => { if (me === serial && turn === t && !t.over && B.act === c.w.act) stage.act('ask'); }, 900); } else { await wait(700); ring(); ask(true); } return;
  }
  t.over = true; await wait(120); cards(false); for (const w of t.seq) { await perform(w, { quick: w.act !== 'run' }); } confetti(innerWidth / 2, innerHeight * 0.3, 22); if (queue.done()) strip.add();
  t.seq.forEach((w, i) => { if (!t.lucky) memory.seen(w.id, t.firstTry.get(i) !== false, { kind: 'chosen', choices: t.cards.length }); }); await wait(250); if (turn === t) { turn = null; undeal(); nextRow(); }
}

// ---- the round
function start() { extra = 0; B.x = 0; toy(); }
function end() {
  phase = 'end'; turn = null; undeal(); unname(); layout(); stage.act('dance'); const f = finale(`<div class="tiles">${asked.map((w, i) => `<button type="button" data-i="${i}"><img src="${pics[w.act]}" alt=""><span lang="yo">${w.display}</span><small>${en(w)}</small></button>`).join('')}</div>`, start, { best: false }); f.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { const w = asked[+b.dataset.i]; audio.stop(); say(w); stage.act(w.act); }; });
}
let idles = 0; const shell = createShell({
  first: true, answerable: true, lockBudget: 3200,
  onStart: async () => { document.querySelector('.how-card')?.remove(); content = await loadContent({ voices: 'any' }); const ok = content.words.filter(canUse); words = inRound(ok, path.focus).map((v) => Object.assign(content.byId[v.id], { act: v.act, by: v.by })); await Promise.race([audio.preload(words.map((w) => w.audio)), wait(2500)]); start(); },
  replay: async () => { if (phase === 'toy') { if (last) await perform(last); } else if (turn && !turn.over) { const t = turn; stage.act('ask'); const list = t.seq ? t.seq.slice(t.done) : [t.w]; for (let i = 0; i < list.length; i++) { if (i) await wait(480); if (turn !== t || shell.locked) return; stage.poke(); await say(list[i]); } if (turn === t) t.heardAll = true; } },
  onIdle: () => { if (phase === 'ask' && turn && !turn.over && !turn.clear && idles++ < 2) shell.doReplay(); },
});
addEventListener('pointerdown', () => { idles = 0; }, true);
document.body.append(Object.assign(document.createElement('div'), { className: 'how-card', innerHTML: '<h1>Copy Me</h1><p>Touch, swipe and tickle the child, and hear the word. Then the child asks you.</p>' }));
document.addEventListener('visibilitychange', () => { if (document.hidden) audio.stop(); });

stage.fit(); layout(true); pics = stage.stills(['jump', 'run', 'sit', 'sleep', 'clap', 'laugh', 'dance', 'drink', 'eat', 'sing']); $('stay').querySelector('img').src = pics.jump;
let then = 0; function frame(t) { requestAnimationFrame(frame); const real = (t - then) / 1000 || 0.016; then = t; stage.S.pace(real); slide(Math.min(0.05, real)); stage.draw(Math.min(0.05, real), t / 1000); } requestAnimationFrame(frame);
window.__game = { get phase() { return phase; }, get turn() { return turn; }, get words() { return words; }, get asked() { return asked; }, get met() { return [...met]; }, get made() { return made; }, get want() { return turn && want(); }, get log() { return log; }, get clean() { return queue?.clean; }, pics, stage, zone, play, goOn, B };
