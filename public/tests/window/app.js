// At the Window: somebody comes to the kitchen window. Who is it, and what does it want?
// One verb: touch a thing to open it or hand it over. Shutters open on an animal and a tin lid comes off a food; each is named as it is
// first seen ("shown"). After that a name is only heard, and the child opens the right window or hands over the right plate ("chosen").
//
// Why the Yorùbá decides. Behind closed shutters each animal shows a comb and toes, a scaly crown and claws, or one pricked ear and two paws: anyone can see WHO is there,
// and only the word says who was CALLED. The same holds for the plates: the bubble holds sound marks and nothing else, up to the sniff a right
// and a wrong plate play the same frames and both are named on their way, and idle looks go round every plate in turn. Places are shuffled; what is called is drawn at random.
//
// What counts. An answer is evidence only if the word had been heard: one made before 350 ms of it had sounded plays out in full, but is
// neither recorded nor credited, and the word comes back. A word missed in this round comes back, and fills its place when it is right (engine.js, Owed).
import { loadContent, createShell, audio, onTap, memory, progressStrip, finale, shuffle, pick, path, setPace, el, first } from '../engine/engine.js';
import { analytics } from '../engine/analytics.js';
import { fit, FOODS, ANIMALS, KIN } from './fit.js';
import { S, C, bubble, layout, setView, paintNear, guest, shutter, setPlates, lift, rattle, rattleLid, carry, nudge, putBack, takeAway, clearTable, crumble, plateBox, windowBox, bubbleAt, gaze, zoomIn, zoomOut, tableTo, knock, wait, hurry, run, step, touched, STAT } from './stage.js';
import { fx } from './sound.js';

setPace(1); // timed by hand on its own clock
const DEV = ['localhost', '127.0.0.1'].includes(location.hostname), Q = new URLSearchParams(location.search);
// a round: who = open the window that was called (rung 1); feed, goat = hand over what is asked for (rung 2); both = two guests, two asks
const PLAN = path.pickLevel([['who', 'feed', 'goat', 'both'], ['who', 'feed', 'goat', 'goat', 'both'], ['who', 'feed', 'goat', 'goat', 'who', 'feed', 'both']]);
const SLOTS = PLAN.reduce((n, s) => n + (s === 'both' ? 2 : 1), 0), MOST_TURNS = SLOTS + 5, MOST_PLATES = path.pickLevel([2, 3, 4]), HEARD_MS = 350;
const ORDER = { hen: 'adiye_chicken', tortoise: 'ijapa_tortoise', dog: 'aja_dog' }, KEYS = Object.keys(ORDER), CALLED = shuffle(path.focus.filter((id) => ANIMALS.includes(id)));

// ---- the two dials, kept between visits. Ear: how many plates, and at the top how alike. Hand: how far a touch may miss and still count.
const KEEP = 'yo-window-v1', dial = (() => { try { return { ear: 0, hand: 0, first: [], near: [], rounds: 0, log: [], ...JSON.parse(localStorage.getItem(KEEP) || '{}') }; } catch { return { ear: 0, hand: 0, first: [], near: [], rounds: 0, log: [] }; } })();
const save = () => { try { localStorage.setItem(KEEP, JSON.stringify(dial)); } catch {} };
const REACH = [1.5, 1.25, 1.06];
function turnDial(which, by, why) { const to = Math.max(0, Math.min(which === 'ear' ? 3 : 2, dial[which] + by)); if (to !== dial[which]) { dial[which] = to; dial.log = [...dial.log, [which, to, why]].slice(-12); } dial[which === 'ear' ? 'first' : 'near'] = []; save(); }
function noteEar(clean) { dial.first = [...dial.first, clean ? 1 : 0].slice(-8); if (dial.first.length === 8) { const n = dial.first.reduce((a, b) => a + b); if (n >= 7) turnDial('ear', 1, `${n} of 8 right first`); else if (n <= 4) turnDial('ear', -1, `${n} of 8 right first`); } save(); }
function noteHand(near) { dial.near = [...dial.near, near ? 1 : 0].slice(-8); const n = dial.near.reduce((a, b) => a + b, 0); if (n >= 3) turnDial('hand', -1, `${n} touches beside the plate`); else if (dial.near.length === 8 && n === 0) turnDial('hand', 1, 'eight clean touches'); save(); }

let content, pool = [], strip, turn = null, phase = 'start', owed = new Map(), turns = 0, last = null, inRow = 0, right = new Set(), tail = Promise.resolve(), nags = 0, onOpen = null, round = 0, shownTurns = 0, ended = false, ready = Promise.resolve(), scale = 0;
const word = (id) => content.byId[id], met = (id) => !!memory.read()[id], live = () => S.plates.filter((p) => !p.gone && !p.leaving);

// ---- voice: one at a time, in turn
function speak(id) { const w = word(id); S.talkUntil = S.clock + w.durationS * 1000; __log('say', id); return audio.play(w.audio); }
function name(id) { const mine = (tail = tail.then(() => speak(id))); mine.id = id; return mine; }
const LOG = []; const __log = (...a) => { LOG.push([Math.round(performance.now()), ...a]); if (LOG.length > 400) LOG.shift(); };
const act = (u, fn) => new Promise((r) => { fn(u.t); u.t.do(r); });

// ---- what can be touched
const hot = document.getElementById('hot'), plateBtn = [], windowBtn = [];
for (let i = 0; i < 4; i++) { const b = el('button', 'plate'); b.setAttribute('aria-label', 'plate ' + (i + 1)); b.dataset.choice = 'plate'; b.hidden = true; hot.append(b); plateBtn.push(b); onTap(b, () => touchPlate(live().find((p) => p.i === i)), { feedback: false }); }
for (let i = 0; i < 2; i++) { const b = el('button', 'win'); b.setAttribute('aria-label', 'window ' + (i + 1)); b.dataset.choice = 'window'; b.hidden = true; hot.append(b); windowBtn.push(b); onTap(b, () => touchWindow(i), { feedback: false }); }
const put4 = (b, r) => { b.hidden = !r; if (r) Object.assign(b.style, { left: r[0] + 'px', top: r[1] + 'px', width: r[2] + 'px', height: r[3] + 'px' }); };
function sync() { const l = S.mode === 'who' ? [] : live(); plateBtn.forEach((b, i) => { const p = l.find((q) => q.i === i); put4(b, p && p !== S.held ? plateBox(p) : null); }); windowBtn.forEach((b, i) => put4(b, S.mode === 'who' && (phase === 'meet' || phase === 'ask') ? windowBox(i) : null)); const q = bubbleAt(), r = document.querySelector('.replay-btn'), d = Math.max(60, 84 * q.s); Object.assign(r.style, { left: q.x - d / 2 + 'px', top: q.y - d / 2 + 'px', width: d + 'px', height: d + 'px', visibility: phase === 'ask' ? 'visible' : 'hidden' }); }
function touchPlate(p, near = false) {
  touched(); if (!p || p === S.held) return; idleAt = S.clock + 3000; nags = 0;
  if (phase === 'lids') { if (p.shut) { fx.lid(); lift(p); memory.seen(p.food, true, { kind: 'shown' }); name(p.food); if (!live().some((q) => q.shut)) onOpen?.(); } else if (S.clock > S.talkUntil) { rattle(p); name(p.food); } return; }
  if (phase !== 'ask' || S.mode === 'who') { rattle(p); return; } // not now, but it did hear you
  noteHand(near); answer(p);
}
function touchWindow(i) {
  touched(); idleAt = S.clock + 3000; nags = 0; const q = S.slots[i];
  if (phase === 'meet') { if (q.shut.p.o < .1 && !q.seen) { q.seen = true; fx.shutter(); q.shut.cut().to(170, { o: 1 }, 'back'); q.guest.t.cut(); q.guest.t.p.drop = 0; q.guest.d.act.pop(q.guest.t); memory.seen(q.guest.id, true, { kind: 'shown' }); name(q.guest.id); if (S.slots.every((s) => s.seen)) onOpen?.(); } else if (S.clock > S.talkUntil) { q.guest.d.act.joy(q.guest.t.cut()); name(q.guest.id); } return; }
  if (phase === 'ask') answer(i); else knock(i);
}
function answer(x) { const t = turn; if (!t?.res) return; const r = t.res; t.res = null; first.end((S.mode === 'who' ? S.slots[x].guest.id : x.food) === t.id); phase = 'busy'; t.heard ??= t.onset != null && performance.now() - t.onset >= HEARD_MS || (DEV && Q.has('early')); fx.touch(); shell.lock(); bubble.cut().to(90, { s: 0 }, 'in'); r(x); sync(); }
// a touch that lands beside a plate goes to the nearest one, as far as the hand dial allows; one on a guest hears it again
document.getElementById('a').addEventListener('pointerdown', (e) => {
  if (phase === 'end') { hurry(); return; } if (S.mode === 'who' || !live().length) return; let best = null, bd = 1e9; for (const p of live()) { const d = Math.hypot(e.clientX - p.home[0], e.clientY - p.home[1]) / (p.d / 2); if (d < bd) { bd = d; best = p; } }
  if (best && bd < REACH[dial.hand]) { shell.touched(); touchPlate(best, true); } else if (phase === 'ask' && e.clientY < S.H * .6) shell.doReplay();
});

// ---- asking. The prompt can be answered at any moment while it plays
function ask(t) {
  turn = t; phase = 'ask'; S.speaker = t.slot; sync();
  if (first.ask(t.id, () => (S.mode === 'who' ? windowBtn[S.slots.findIndex((q) => q.guest.id === t.id)] : plateBtn[live().find((p) => p.food === t.id)?.i]))) t.shown = true;
  idleAt = S.clock + 3200; __log('open', t.id);
  const done = new Promise((r) => { t.res = r; }); shell.prompt(t.say, { answerable: true }); return done;
}
const swell = () => bubble.cut().to(170, { s: 1, r: 0 }, 'whip'), settle = (t) => { if (phase === 'ask' && turn === t) bubble.to(160, { s: .8 }, 'io'); };
/** Guest in slot i asks for a food: throws its head up and says it. */
const asks = (t, i, id) => (on_ = () => true) => new Promise((r) => { const u = S.slots[i].guest; S.speaker = i; swell(); u.t.cut(); u.d.act.ask(u.t, () => { if (!on_()) return r(); if (id === t.id) t.onset ??= performance.now(); speak(id).then(() => { settle(t); r(); }); }, word(id).durationS * 1000); });
/** Nobody in sight: the child wonders, and the name is heard. */
const calls = (t) => async (on_ = () => true) => { S.speaker = null; swell(); C.cut().to(130, { ...CHILD0, hr: 0, mouth: 'smile', gx: 0, gy: -1, bN: 5, bF: 5, eN: 'wide', eF: 'wide', nx: 354, ny: 284, hN: 'up', rN: -20, fx: 220, fy: 290, hF: 'up', rF: 200 }, 'back'); await wait(90); if (!on_()) return; t.onset ??= performance.now(); await speak(t.id); settle(t); };

/** The turn is over: what it proved, what it earned. n: how many could have been touched. */
function credit(t, n) {
  turns++; last = t.id;
  if (t.shown) { shownTurns++; (shell.stats.decisions ??= []).push({ t: Math.round(performance.now()), options: 0, by: 'none' }); owed.set(t.id, { left: 1, shown: true }); return false; } // Show me first: nothing was asked yet, so it is owed
  const clean = !t.missed; (shell.stats.decisions ??= []).push({ t: Math.round(performance.now()), options: t.heard ? n : 0, by: t.heard ? 'meaning' : 'none' });
  if (!t.heard) { owed.set(t.id, { left: Math.max(1, owed.get(t.id)?.left ?? 0) }); return false; }
  memory.seen(t.id, clean, { kind: 'chosen', choices: n }); noteEar(clean); inRow = clean ? 0 : inRow + 1;
  if (!clean) { analytics.miss(); owed.set(t.id, { left: 1 }); return false; }
  owed.delete(t.id); right.add(t.id); return true;
}
const slotPoint = () => { const s = document.querySelectorAll('.progress-strip .slot')[strip.count]; if (!s) return [S.W / 2, S.H - 16]; const r = s.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

// ---- rung 2: what does it want?
/** Which foods are on the table. New ones come under a lid, one at a time after the first two. */
function lay(n, want) {
  const known = shuffle(pool.filter(met)), fresh = pool.filter((id) => !met(id)), bring = want ? 0 : Math.min(fresh.length, Math.max(fresh.length && known.length < pool.length ? 1 : 0, 2 - known.length));
  if (dial.ear === 3 && !want) { const seed = known.find((id) => id !== last), kin = KIN.find((k) => k.includes(seed)) ?? []; known.sort((a, b) => kin.includes(b) - kin.includes(a)); }
  known.sort((a, b) => (a === last) - (b === last)); if (owed.has(last) && known.length + bring + (want ? 1 : 0) > 2) known.splice(known.indexOf(last), known.includes(last) ? 1 : 0); // asked for last: off the table if it can be, and always while it is owed
  const foods = [...(want ? [want] : []), ...fresh.slice(0, bring), ...known.filter((id) => id !== want)].slice(0, Math.max(2, n)); return { foods: shuffle(foods), covered: foods.filter((id) => !met(id)) };
}
const plates = (add = 0) => Math.max(2, Math.min(MOST_PLATES, 2 + Math.min(2, dial.ear) + add - (inRow >= 2 ? 1 : 0)));
async function table(n, want) {
  const { foods, covered } = lay(n, want); setPlates(foods, covered); foods.forEach((_, i) => fx.plate(i)); sync();
  if (covered.length) { await wait(110); phase = 'lids'; sync(); __log('open', 'lids'); idleAt = S.clock + 2500; const all = new Promise((r) => { onOpen = r; }); shell.unlock(); await all; onOpen = null; await wait(20); await tail; await wait(140); }
  return foods;
}
async function serve(i, id, n, { next = null, say = null } = {}) {
  const t = { id, slot: i, missed: false, next }; t.say = say ? say(t) : asks(t, i, id); await tail; let v = turns % 2;
  for (;;) {
    const p = await ask(t), u = S.slots[i].guest, A = u.d.act, good = p.food === id; S.eater = i; u.t.cut(); u.F.cut(); A.gather(A.perk(u.t)); C.cut(); if (S.mode === 'close') { KID.windup(C); KID.offer(C); } else reach(i);
    tail = wait(60).then(() => speak(p.food)); await carry(p, i); // whatever is handed over is named on its way, right or wrong, in plain view
    if (good) { await eat(p, u, t, n); return; }
    // it is what it is, and the guest will not have it
    t.missed = true; fx.sniff(); await act(u, (q) => A.sniff(q.cut())); A.freeze(u.t);
    const other = S.slots[1 - i]?.guest; if (S.mode === 'both' && other && t.next === p.food) { other.d.act.perk(other.t.cut()); other.d.act.rest(other.t.hold(300)); } // that one was mine
    await new Promise((r) => A.no[v++ % 2](u.t, u.F, (ms) => { fx.huff(); putBack(p, ms); if (S.mode === 'close') { C.cut(); KID.recoil(C); KID.shrug(C); } setTimeout(sync, 0); r(); }));
    await Promise.all([tail, wait(330)]); S.eater = null; sync();
  }
}
const reach = (i) => C.to(150, { lean: i ? 5 : -7, hr: i ? 8 : -8, gx: i ? .9 : -.9, gy: -1, mouth: 'smile', eN: 'wide', eF: 'wide', ...(i ? { nx: 356, ny: 236, hN: 'open' } : { fx: 208, fy: 236, hF: 'open' }) }, 'back').hold(500).to(240, CHILD0);
async function eat(p, u, t, n) {
  const A = u.d.act, bite = (k) => () => { p.n = k; crumble(p, k ? 14 : 10); nudge(p); u.key === 'hen' ? fx.peck() : fx.chew(); };
  A.chomp(u.t.cut(), bite(1));
  C.cut().to(110, { mouth: 'oh', bN: 6, bF: 6 }); if (!t.next) clearTable(); const star = credit(t, n); await act(u, (q) => A.chew(q, 1)); fx.chew();
  await act(u, (q) => A.chomp(q, bite(0))); C.cut(); turns % 2 && S.mode === 'close' ? KID.giggle(C) : KID.cheer(C); const to = slotPoint();
  takeAway(p, star ? to : [p.x, S.H + 80]).then(() => { if (star) { strip.add(); navigator.vibrate?.(10); } sync(); }); S.eater = null; A.joy(u.t); sync(); await wait(120);
}

// ---- rung 1: who is at the window?
/** Two of the three, in either order: whoever is wanted, then anybody not met yet. Which of the two is called is drawn afterwards. */
const seat = (want) => { const k = shuffle(KEYS); return shuffle([...k.filter((q) => ORDER[q] === want), ...k.filter((q) => ORDER[q] !== want && !met(ORDER[q])), ...k.filter((q) => ORDER[q] !== want && met(ORDER[q]))].slice(0, 2)); };
async function call(want, sure = false) {
  const from = S.mode === 'close' ? S.slots[0].guest : null, seats = seat(want).map((k) => ({ guest: guest(k), shut: shutter(0) })), here = seats.findIndex((q) => q.guest.key === from?.key);
  if (from) { const i = here < 0 ? Math.random() * 2 | 0 : here, slots = seats.map((q, j) => (j === i ? { guest: from, shut: shutter(1) } : { guest: q.guest, shut: q.shut })); phase = 'busy'; sync(); clearTable(); await zoomOut(slots, i); from.t.cut().to(170, { drop: 360 }, 'in'); slots[i].shut.to(170, { o: 0 }, 'in').do(() => fx.shut()); await wait(180); slots[i].guest = seats[i].guest; }
  else if (S.mode === 'who' && !turns) { if (S.slots[0].shut.p.o > .5) { for (const q of S.slots) { q.guest.d.act.duck(q.guest.t.cut()); q.shut.cut().to(160, { o: 0 }, 'in'); } fx.shut(); await wait(170); for (const q of S.slots) q.guest.d.act.peek(q.guest.t); } if (want && !S.slots.some((q) => q.guest.id === want)) S.slots.forEach((q, i) => { q.guest = seats[i].guest; q.guest.d.act.peek(q.guest.t); }); }
  else { S.slots = seats; setView('who'); }
  if (turns) for (const q of S.slots) { q.guest.t.p.drop = 200; q.guest.d.act.peek(q.guest.t.to(160, { drop: 0 }, 'back')); }
  if (S.slots.some((q) => !met(q.guest.id))) { // the first meeting: open them, and hear who it is
    phase = 'meet'; sync(); __log('open', 'meet'); idleAt = S.clock + 2500; const all = new Promise((r) => { onOpen = r; }); shell.unlock(); await all; onOpen = null; await wait(20); await tail; await wait(160);
    phase = 'busy'; sync(); // from here a tap may not open a window again: the question comes next
    for (const q of S.slots) { q.guest.d.act.duck(q.guest.t.cut()); q.shut.cut().to(160, { o: 0 }, 'in'); q.seen = false; } fx.shut(); await wait(170); for (const q of S.slots) q.guest.d.act.peek(q.guest.t); await wait(120);
  }
  const id = sure && want ? want : pick(S.slots).guest.id, t = { id, slot: null, missed: false }; t.say = calls(t); await tail;
  for (;;) {
    const i = await ask(t), q = S.slots[i], u = q.guest; fx.shutter(); q.shut.cut().to(170, { o: 1 }, 'back'); u.t.cut(); u.t.p.drop = 0; u.d.act.pop(u.t); reach(i); tail = wait(70).then(() => speak(u.id));
    if (u.id === id) { const star = credit(t, 2); C.cut(); KID.cheer(C); if (star) strip.add(); await wait(260); await zoomIn(i); sync(); return; }
    t.missed = true; await tail; u.d.act.duck(u.t.cut()); q.shut.cut().to(150, { o: 0 }, 'in').do(() => fx.shut()); await wait(140); u.d.act.peek(u.t);
  }
}

// ---- the surprise: somebody else wants to eat
async function barge() {
  const now = S.slots[0]; if (now.guest.key === 'goat') return; phase = 'busy'; clearTable(); await wait(60); const goat = guest('goat'); goat.t.p.slide = -270; Object.assign(goat.t.p, { nk: 30, hr: 10 });
  S.slots = [now, { guest: goat, shut: shutter(1), frame: now.frame }]; now.guest.t.cut(); now.guest.d.act.perk(now.guest.t).to(200, { slide: 36 }, 'out').to(200, { slide: 300 }, 'in'); goat.t.to(210, { slide: -120, eN: 'half' }, 'out').do(() => { fx.thump(); C.cut(); KID.recoil(C); }).to(260, { slide: 0, nk: 12, hr: 0, eN: 'open' }, 'back'); await wait(440); await tail; fx.bleat(); S.slots = [S.slots[1]];
  goat.t.cut().to(60, { slide: 0 }).to(110, { view: 'F', mouth: 'smile', jaw: .7, hr: -10, hy: -10, earN: 36, earF: 24 }, 'whip'); for (let i = 0; i < 3; i++) goat.t.to(60, { jaw: .5, hr: -7 }, 'io').to(60, { jaw: .8, hr: -11 }, 'io'); goat.d.act.rest(goat.t);
}
// ---- the show of mastery: both guests, both ask, and the one with the bubble eats first
async function both() {
  const from = S.mode === 'close' ? S.slots[0].guest : null, known = shuffle(KEYS.filter((k) => met(ORDER[k]))), seats = (known.length > 1 ? known : shuffle(KEYS)).slice(0, 2).map((k) => ({ guest: guest(k), shut: shutter(0) })), i = Math.random() * 2 | 0; phase = 'busy'; clearTable(); sync();
  if (from) { const s = seats.map((q, j) => (j === i ? { guest: from, shut: shutter(1) } : q)); await zoomOut(s, i, 'both'); if (from.key === 'goat') { from.t.cut().to(150, { drop: 360 }, 'in'); await wait(150); } s[i].guest = from.key === 'goat' ? seats[i].guest : guest(from.key); if (from.key !== 'goat') s[1 - i].guest = guest(seats.map((q) => q.guest.key).find((k) => k !== from.key)); } else { S.slots = seats; setView('both'); }
  S.slots.forEach((q) => { if (q.shut.p.o < .5) { fx.shutter(); q.shut.cut().to(170, { o: 1 }, 'back'); } q.guest.d.act.pop(q.guest.t.cut()); });
  const foods = lay(Math.max(3, plates(2))).foods.filter(met), a = pick(askable(foods)), b = pick(foods.filter((id) => id !== a)), n = foods.length; setPlates(foods); foods.forEach((_, k) => fx.plate(k)); sync(); await wait(200); await tail;
  // both say what they want; the one with the bubble was the last to speak, and eats first
  const first = Math.random() * 2 | 0; let told = false;
  await serve(first, a, n, { next: b, say(t) { const mine = asks(t, first, a), theirs = asks(t, 1 - first, b); return async (on = () => true) => { if (!told) { told = true; await theirs(on); if (!on()) return; await wait(120); } if (on()) await mine(on); }; } });
  if (turns < mostTurns()) await serve(1 - first, b, n - 1);
}

async function feed(add, want, sure = false) {
  if (S.mode !== 'close') { phase = 'busy'; clearTable(); sync(); await zoomIn(Math.random() * 2 | 0); }
  const foods = await table(plates(add), want), id = sure ? want : pick(askable(foods)); await serve(0, id, foods.length); // want: a missed word is on the table again, but its being there does not say that it is the one
}
/** Which of `ids` may be asked for: every plate on the table, so that nothing can be ruled out by eye. Only a word still owed must wait for another. */
const askable = (ids) => { const l = ids.filter((id) => id !== last || !owed.has(id)); return l.length ? l : ids; };
/** A word that is owed, once another word has come between. */
const due = () => [...owed].filter(([id]) => id !== last).map(([id]) => id)[0];
const again = (id) => { const sure = !!owed.get(id)?.shown; return ANIMALS.includes(id) ? call(id, sure) : feed(1, id, sure); }; // a word only shown is asked for certain
const mostTurns = () => MOST_TURNS + shownTurns; // a turn that showed the answer is not one of them

async function play() {
  const mine = ++round, on = () => mine === round && turns < mostTurns(); turns = shownTurns = 0; owed = new Map(); right = new Set(); last = null; inRow = 0; ended = false; strip = progressStrip(shell, SLOTS, ''); analytics.turns(SLOTS);
  const foods = FOODS.map(word).filter((w) => w && fit.canUse(w)), order = path.active ? path.choose(foods, foods.length, memory.order(foods)) : memory.order(foods), known = order.filter((w) => met(w.id)), size = path.pickLevel([4, 5, known.length < 5 ? 5 : 8]);
  // never a table full of strangers: two new foods a round once some are known, five in a first round
  let fresh = known.length < 2 ? 5 : 2; pool = []; for (const w of order) if (pool.length < size && (met(w.id) || path.focus.includes(w.id) || fresh-- > 0)) pool.push(w.id);
  const names = KEYS.every((k) => word(ORDER[k])); let fed = 0; const asked = [...CALLED]; // a link that is about an animal has it called
  for (const kind of PLAN) {
    if (!on()) break;
    if (kind === 'who') { if (names) await call(asked.shift(), true); else await feed(0); } else if (kind === 'both') { if (names) await both(); else { await feed(1); await feed(1); } } else { if (kind === 'goat') await barge(); await feed(fed++ ? 1 : 0); }
    const id = on() && kind !== 'both' ? due() : null; if (id && Math.random() < .6) await again(id);
  }
  while (owed.size && on()) { const id = due(); if (id) await again(id); else await feed(1, pick(pool.filter((f) => met(f) && f !== last))); }
  await goodbye();
}
/** The end: the goat has had what was left. A touch hurries it. */
async function goodbye() {
  await tail; phase = 'end'; sync(); clearTable(); if (S.mode !== 'close') { await wait(200); await zoomIn(Math.random() * 2 | 0); }
  phase = 'end'; if (S.slots[0].guest.key !== 'goat') await barge(); phase = 'end'; const scraps = shuffle(pool.filter(met)).slice(0, 4); setPlates(scraps); live().forEach((p) => { p.n = 0; }); scraps.forEach((_, i) => fx.plate(i));
  const u = S.slots[0].guest; u.t.cut(); await wait(60); u.d.act.full(u.t); await wait(620); C.cut(); KID.giggle(C); await wait(120); fx.full(); await wait(700); finish();
}
function finish() {
  dial.rounds++; save(); phase = 'over'; sync(); const seen = [...new Set([...right, ...owed.keys()])];
  finale(`<div class="fed">${seen.map((id) => `<img src="${portrait(id)}" alt="" class="${owed.has(id) ? 'later' : ''}">`).join('')}</div>`, () => { S.plates = []; S.count = 0; play(); }, { best: false });
}
function portrait(id) { const c = document.createElement('canvas'); c.width = c.height = 160; use(c.getContext('2d')); const k = KEYS.find((q) => ORDER[q] === id); if (k) { const u = guest(k), h = u.d.head(u.t.p); const z = 1.25 * (u.d.face ?? 1); g.setTransform(z, 0, 0, z, 80 - h[0] * z, 80 - h[1] * z); u.d.draw.neck(u.t.p, u.L, u.F.p, 0); u.d.draw.head(u.t.p, u.L, u.F.p, 0); } else { g.setTransform(1.4, 0, 0, 1.4, 80, 77); put('f_' + id + 2); } return c.toDataURL(); }

// ---- nobody is touching anything
let idleAt = 1200, idleN = 0;
S.tick = () => {
  if (S.clock < idleAt) return; idleN++; idleAt = S.clock + 1500 + Math.random() * 1100;
  const peep = (i) => { const q = S.slots[i]; if (!q || q.guest.t.busy) return; knock(i); q.guest.d.act.peek(q.guest.t.to(130, { hy: q.guest.d.peep }, 'out').hold(260)); };
  if (phase === 'start' || phase === 'meet') { const i = idleN % 2, q = S.slots[i]; if (!q || q.guest.t.busy) return; if (q.shut.p.o > .5) pick(q.guest.d.act.fidget)(q.guest.t); else { peep(i); if (phase === 'meet') fx.knock(); } return; }
  if (phase === 'lids') { const l = live().filter((p) => p.shut); if (l.length) { rattleLid(l[idleN % l.length]); fx.lid(); } return; }
  if (phase !== 'ask') return; if (S.mode === 'who') { peep(idleN % 2); return; } // both in turn
  const i = S.speaker ?? 0, u = S.slots[i]?.guest, l = live(); if (!u || u.t.busy || !l.length) return;
  if (idleN % 5 === 4) { pick(u.d.act.fidget)(u.t); return; } const p = [...l].sort((a, b) => a.i - b.i)[idleN % l.length]; u.d.act.look(u.t, ...gaze(i, p.x, p.y), idleN); if (idleN % 6 === 3 && !C.busy) KID.giggle(C); // looks go round every plate in turn, so the eyes never give it away
};

const shell = createShell({
  first: true,
  answerable: true, lockBudget: 2000,
  onStart: async () => { shell.lock(); try { content = await loadContent({ voices: fit.voices }); } catch (e) { console.error('the kit did not load', e); return; } audio.preload([...FOODS, ...ANIMALS].map((id) => word(id)?.audio)); play(); },
  replay: (on) => (phase === 'ask' ? turn?.say(on) : null),
  onIdle: () => { if (phase === 'ask' && nags++ < 3) shell.doReplay(); }, // asks again three times, then waits without a word
});

// ---- the page
layout(); for (const [k, v] of Object.entries(inkPictures(Math.min(2, devicePixelRatio || 1)))) document.documentElement.style.setProperty('--' + k, v);
S.slots = seat(CALLED[0]).map((k) => ({ guest: guest(k), shut: shutter(dial.rounds ? 1 : 0) })); setView('who'); if (!dial.rounds) for (const q of S.slots) Object.assign(q.guest.t.p, q.guest.d.first); // back again: they are already looking in
step(1); sync(); window.__painted = Math.round(performance.now()); run(); setTimeout(() => { if (phase === 'start') paintNear(); }, 350);
let tm; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(() => { layout(); step(1); sync(); }, 120); });

// for scripted play (tools/devcheck)
window.__game = {
  get locked() { return shell.locked || !['ask', 'lids', 'meet'].includes(phase); }, get phase() { return phase; }, get mode() { return S.mode; }, get finished() { return phase === 'over'; },
  get want() { return phase === 'ask' ? turn?.id : null; }, get onset() { return turn?.onset != null; }, get heardFor() { return turn?.onset == null ? 0 : performance.now() - turn.onset; }, get choices() { return S.mode === 'who' ? S.slots.map((q) => q.guest.id) : live().map((p) => p.food); }, get shut() { return phase === 'meet' ? S.slots.map((q, i) => (q.seen ? -1 : i)).filter((i) => i >= 0) : live().filter((p) => p.shut).map((p) => p.i); },
  get stars() { return strip?.count ?? 0; }, slots: SLOTS, get turns() { return turns; }, get owed() { return Object.fromEntries([...owed].map(([k, v]) => [k, v.left])); }, get guests() { return S.slots.map((q) => q.guest.key); }, get pool() { return pool; }, dial, LOG, STAT, get tapToDraw() { return S.tapToDraw; },
  /** The button over a window or plate: by kit id, or by place while things are being opened. */
  button(x) { if (S.mode === 'who') return windowBtn[typeof x === 'number' ? x : S.slots.findIndex((q) => q.guest.id === x)]; const p = live().find((q) => (typeof x === 'number' ? q.i : q.food) === x); return p && plateBtn[p.i]; },
  tap(x) { const b = this.button(x); if (!b || b.hidden) return false; const r = b.getBoundingClientRect(); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); return true; },
};
