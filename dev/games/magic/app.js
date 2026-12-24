// Word Magic: saying it makes it so. Drag an action onto an animal: a voice says "ajá ń sùn" and the dog lies down to sleep.
//   Play     two animals, two actions, no question. Every sentence the child makes is said and comes true. Actions can be
//            swapped at any moment. Tapping a crying animal says "má sunkún!" and it stops; tapping a sleeper, "dìde nlẹ̀!".
//   Grandma  after three different sentences she leans in and says one of her own; the child makes it true. Whatever the
//            child makes instead still happens and is still said aloud: nothing is wrong, it is only not what she asked.
//            Then she asks again, so the two sentences are heard one after the other and the difference is plain.
//            She asks for sentences not yet heard whenever there is one: understanding "adìyẹ ń sùn" from "ajá ń sùn" and
//            "adìyẹ ń sáré" is the language working, not memory.
//   Story    at the end the yard is told back, animal by animal: a little story in sentences the child wrote.
// Everybody asleep brings the night. It is not explained anywhere.
import { setPace, loadContent, path, createShell, audio, sfx, Queue, memory, progressStrip, finale, shuffle, pick, sleep, ghost, el } from '../engine/engine.js';
setPace(1); // timed by hand
import { phrase, preload, hush } from '../engine/sentence.js';
import { WHO, DOES, TELL, IS, FRAME, fit } from './fit.js';
import { createYard } from './yard.js';
import { media } from '../engine/media.js';

const canvas = document.getElementById('c'), yard = createYard(canvas), S = yard.S;
const ASKS = path.pickLevel([4, 6, 7]), MOST = path.pickLevel([[2, 3], [3, 5], [4, 6]]); // Grandma's requests; [animals, actions] at most
let byId, whoQ = [], doesQ = [], phase = 'idle', want = null, asked = 0, missesNow = 0, queue, strip, turn = 0, made = new Set(), heard = new Set();
const picture = (src) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.src = src; return i; };
const key = (p, d) => p.k.key + '.' + d.key;
const cry = { sleep: () => sfx.snore(), run: () => sfx.whoosh(), drink: () => sfx._tone(700, 0.09, 'sine', 0.12, 1.6), cry: () => sfx._tone(520, 0.5, 'triangle', 0.1, 0.55), eat: () => sfx._noise(0.12, 0.16, 1800, 500), swim: () => {}, laugh: () => [0, 90, 180, 270].forEach((t, i) => setTimeout(() => sfx._tone(620 + (i % 2) * 130, 0.08, 'triangle', 0.13), t)), dance: () => [0, 180, 360].forEach((t, i) => setTimeout(() => sfx.drum(1 + i * 0.25), t)), jump: () => sfx.boing(), fall: () => sfx._tone(700, 0.4, 'sine', 0.12, 0.3), sing: () => [0, 4, 7].forEach((n, i) => setTimeout(() => sfx._tone(440 * 2 ** (n / 12), 0.2, 'triangle', 0.09), i * 130)), walk: () => [0, 170].forEach((t) => setTimeout(() => sfx._tone(180, 0.06, 'sine', 0.2, 0.7), t)) };
yard.onSplash = () => sfx.splash(); yard.onThud = () => { sfx.bump(); sfx._noise(0.18, 0.2, 700, 150); };

/** Says who + ń + does, lighting each part. */
async function tell(p, d) {
  const s = (S.sentence = { who: p, does: d, at: -1, in: S.sentence ? 1 : 0 });
  const ok = await phrase([byId[p.k.id], byId[IS], byId[d.id]], { onPart: (i) => { s.at = i; if (i === 0) p.hop = Math.max(p.hop, 0.6); } });
  if (ok) { s.at = -1; heard.add(key(p, d)); } return ok;
}
/** The child's sentence: it happens as it is said. */
async function make(p, d) {
  if (phase !== 'play' && phase !== 'ask') return; const mine = ++turn; shell.touched(); S.picked = null; hand?.remove(); S.tray.forEach((b) => (b.hint = false));
  const [x, y] = [p.x, p.y - yard.L.pet * 0.5]; yard.spray(x, y, 26, { c: ['#ffd23f', '#fff', '#c9a8ff', '#7df0c8'], v: 260, gr: 160, l: 0.8 }); sfx.pop(); navigator.vibrate?.(14);
  yard.set(p, d.key); cry[d.key]?.(); made.add(key(p, d));
  const right = want && want.p === p && want.d === d; if (right) phase = 'reward';
  else memory.seen(FRAME, true, { kind: 'made', choices: 1 }); // made freely: every sentence here is a good one, so it proves nothing yet. The pattern is met, no more
  await sleep(160); if (mine !== turn) return; if (!(await tell(p, d)) || mine !== turn) return;
  if (right) return granted();
  if (want) { if (missesNow++ === 0) queue.miss(); await sleep(450); if (mine === turn) ask(); return; }
  await sleep(700); if (mine === turn && S.sentence) S.sentence = null;
  if (phase === 'play' && made.size >= 3) { phase = 'wait'; await sleep(500); nextAsk(); }
}

// ---------------------------------------------------------------- Grandma
function choose() {
  const all = S.pets.flatMap((p) => S.tray.filter((d) => p.act !== d.key).map((d) => ({ p, d }))), fresh = all.filter((c) => !heard.has(key(c.p, c.d)) && !made.has(key(c.p, c.d)));
  const last = want0; const far = (l) => { const q = l.filter((c) => !last || (c.p !== last.p && c.d !== last.d)); return q.length ? q : l.filter((c) => !last || c.p !== last.p || c.d !== last.d); };
  const focus = all.filter((c) => path.focus.includes(c.d.id) || path.focus.includes(c.p.k.id)); const pool = [far(fresh), far(focus), far(all), all].find((l) => l.length); return pick(pool);
}
let want0 = null;
async function nextAsk() { if (asked >= ASKS) return story(); want = choose(); want0 = want; missesNow = 0; queue.next(); S.sentence = null; sfx.tap(); S.gran.to = 1; S.gran.want = true; await sleep(550); ask(); }
/** Grandma says her sentence. Nothing on the screen gives it away; the child may act before she has finished. */
async function ask() {
  if (!want) return; phase = 'ask'; S.sentence = null; S.gran.to = 1; S.gran.talk = 1; const { p, d } = want, mine = turn;
  await phrase([byId[p.k.id], byId[IS], byId[d.id]]); if (mine === turn || phase !== 'ask') S.gran.talk = 0; else S.gran.talk = 0;
  shell.unlock(); if (missesNow >= 2) { p.aim = true; setTimeout(() => (p.aim = false), 900); S.tray.forEach((b) => (b.hint = b === d)); } // after two other sentences, she looks at the one she means
}
async function granted() {
  const { p, d } = want; want = null; asked++; const clean = missesNow === 0; queue.done(); memory.seen(d.id, clean); memory.seen(p.k.id, clean); memory.seen(FRAME, clean, { kind: 'made', choices: S.pets.length * S.tray.length }); S.gran.joy = 1.4; S.gran.want = false; sfx.cheer(); if (clean) strip.add('⭐');
  const mine = turn; await sleep(900); S.gran.to = 0; S.sentence = null; await sleep(250); if (grow()) await sleep(750); if (mine === turn || true) { phase = 'wait'; nextAsk(); }
}
/** One new thing after each request, an action, then an animal, until the level's most. */
function grow() {
  const a = doesQ.length && S.tray.length < MOST[1], b = whoQ.length && S.pets.length < MOST[0]; if (!a && !b) return false;
  if (a && (!b || S.tray.length <= S.pets.length)) { S.tray.push({ ...doesQ.shift(), in: 0 }); sfx.pop(); audio.play(byId[S.tray.at(-1).id].audio); }
  else { const k = whoQ.shift(); yard.add(k, k.img); sfx.boing(); audio.play(byId[k.id].audio); } return true;
}
async function story() {
  phase = 'story'; S.quiet = true; turn++; want = null; S.gran.to = 0; S.sentence = null; await sleep(500);
  for (const p of S.pets) { const d = S.tray.find((q) => q.key === p.act); if (!d) continue; S.focus = p; await sleep(520); await tell(p, d); await sleep(420); S.sentence = null; }
  S.focus = null; await sleep(700); phase = 'done'; finale('<div style="font-size:60px">🌟</div>', round);
}

// ---------------------------------------------------------------- a round
let hand = null;
function round() {
  const usable = (x) => byId[x.id] && (byId[x.id].image || x.act), first = (l) => [...l.filter((x) => path.focus.includes(x.id)), ...l.filter((x) => !path.focus.includes(x.id))];
  S.quiet = false; S.pets = []; S.focus = null; S.sentence = null; S.gran.to = 0; made = new Set(); heard = new Set(); want = want0 = null; asked = 0; turn++;
  whoQ = first(shuffle(WHO.filter((k) => byId[k.id]))); doesQ = first([...DOES.slice(0, 4), ...shuffle(DOES.slice(4))].filter(usable)).map((d) => ({ ...d, img: byId[d.id].image ? picture(byId[d.id].image) : null }));
  S.tray = doesQ.splice(0, 2).map((d, i) => ({ ...d, in: -0.25 * i })); for (let i = 0; i < 2; i++) { const k = whoQ.shift(); yard.add(k, k.img); }
  queue = new Queue(Array.from({ length: ASKS }, (_, i) => i), { cleanToWin: ASKS }); strip = progressStrip(shell, ASKS, '⭐'); phase = 'play'; shell.unlock(); setTimeout(show, 1500);
}
/** The one lesson in how to play: a hand carries an action to an animal. Shown until the child has done it once. */
async function show() {
  if (phase !== 'play' || made.size || S.drag || hand) return; const p = S.pets[0], [x, y] = yard.traySpot(0); hand = document.body.appendChild(el('div', 'ghost-hand', '👆')); const b = S.tray[0]; b.hint = true;
  Object.assign(hand.style, { transition: 'none', left: x + 'px', top: y + 'px' }); const mine = hand;
  await mine.animate([{ transform: 'translate(-50%,0) scale(1.15)' }, { transform: 'translate(-50%,0) scale(.9)', offset: 0.15 }, { transform: `translate(calc(-50% + ${p.x - x}px), ${p.y - yard.L.pet * 0.5 - y}px) scale(.9)`, offset: 0.8 }, { transform: `translate(calc(-50% + ${p.x - x}px), ${p.y - yard.L.pet * 0.5 - y}px) scale(1.15)` }], { duration: 1900, easing: 'ease-in-out' }).finished.catch(() => {}); mine.remove(); hand = null; b.hint = false;
}

// ---------------------------------------------------------------- hands: drag a bubble to an animal, or tap one and then the other
const LIFT = 52; // the bubble rides above the finger, so the animal under it can be seen
const near = (x, y) => yard.petAt(x, y, 1.25);
canvas.addEventListener('pointerdown', (e) => {
  const x = e.clientX, y = e.clientY; if (S.drag || !['play', 'ask'].includes(phase)) return; shell.touched();
  const i = yard.bubbleAt(x, y); if (i >= 0) { const b = S.tray[i], [bx, by] = yard.traySpot(i); if (b.in < 0.5) return; try { canvas.setPointerCapture(e.pointerId); } catch {} hand?.remove(); hand = null; S.drag = { b, id: e.pointerId, x: bx, y: by, tx: x, ty: y - LIFT, fx: x, fy: y, x0: x, y0: y, far: 0 }; sfx.tap(); if (!want && S.sentence == null) audio.play(byId[b.id].audio, { gain: 0.9 }); return; }
  if (yard.granAt(x, y) && want) { turn++; ask(); return; }
  const p = near(x, y); if (!p) return; if (S.picked) { make(p, S.picked); return; }
  const cmd = byId[TELL[p.act]]; turn++; p.hop = 1; sfx.pop(); if (cmd) { hush(); phrase([cmd]); setTimeout(() => { yard.set(p, 'idle'); if (p.act === 'idle') sfx.boing(); }, 420); if (want) { const m = turn; setTimeout(() => m === turn && ask(), 1900); } } else phrase([byId[p.k.id]]);
});
canvas.addEventListener('pointermove', (e) => { const d = S.drag; if (!d || d.id !== e.pointerId) return; d.tx = d.fx = e.clientX; d.fy = e.clientY; d.ty = e.clientY - LIFT; d.far = Math.max(d.far, Math.hypot(e.clientX - d.x0, e.clientY - d.y0)); const t = d.far > 14 ? near(d.fx, d.fy) : null; for (const p of S.pets) { if (p === t && !p.aim) { sfx.tap(); p.hop = Math.max(p.hop, 0.5); } p.aim = p === t; } });
for (const up of ['pointerup', 'pointercancel']) canvas.addEventListener(up, (e) => {
  const d = S.drag; if (!d || d.id !== e.pointerId) return; S.drag = null; const p = d.far > 14 && up === 'pointerup' ? near(d.fx, d.fy) : null; S.pets.forEach((q) => (q.aim = false));
  if (p) { d.b.in = 0; make(p, d.b); return; } d.b.back = { x: d.x, y: d.y, k: 0 }; if (d.far <= 14) S.picked = S.picked === d.b ? null : d.b; else sfx.boing();
});
// keys: 1-8 pick an action, then Left / Right choose an animal and Space or Enter gives it
let at = 0; addEventListener('keydown', (e) => { if (document.querySelector('.start-overlay, .finale') || !['play', 'ask'].includes(phase)) return; const n = Number(e.key), row = [...S.pets].sort((a, b) => a.x - b.x); if (n >= 1 && n <= S.tray.length) { S.picked = S.tray[n - 1]; sfx.tap(); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { at = (at + (e.key === 'ArrowLeft' ? -1 : 1) + row.length) % row.length; row.forEach((p, i) => (p.aim = i === at)); setTimeout(() => row.forEach((p) => (p.aim = false)), 900); } else if ((e.key === ' ' || e.key === 'Enter') && S.picked) { e.preventDefault(); make(row[at % row.length], S.picked); } });

const shell = createShell({
  onStart: async () => {
    const c = await loadContent({ voices: 'any' }), raw = await (await fetch('../content/content.json')).json(); byId = { ...c.byId };
    for (const id of [IS, ...Object.values(TELL)]) { const w = raw.words.find((q) => q.id === id); if (w) byId[id] = { ...w, audio: new URL(media('../content/' + w.audio), location.href).href }; } // ń and the commands are not standalone words
    for (const k of WHO) { k.img = picture(media(`../art/combo/${k.key}.png`)); } S.gran.img = picture(media('../art/grandma.png')); S.actor = picture(media('../art/goat.png')); await Promise.all([...WHO.map((k) => k.img.decode().catch(() => {})), S.gran.img.decode().catch(() => {})]);
    preload([...WHO, ...DOES, { id: IS }].map((x) => byId[x.id]).filter(Boolean)); round();
  },
  replay: async () => { if (want) await ask(); },
  onIdle: () => { if (phase === 'ask') { turn++; ask(); } else if (phase === 'play') show(); shell.armIdle(7000); },
});
shell.lock(); yard.layout(); addEventListener('resize', yard.layout);
let last = performance.now(); requestAnimationFrame(function frame(t) { const dt = Math.min(0.05, Math.max(0, (t - last) / 1000)); last = t; yard.draw(dt); requestAnimationFrame(frame); });
window.__game = { get phase() { return phase; }, get want() { return want && { pet: S.pets.indexOf(want.p), act: S.tray.indexOf(want.d), key: key(want.p, want.d) }; }, get asked() { return asked; }, get pets() { return S.pets.map((p) => ({ key: p.k.key, act: p.act, x: p.x, y: p.y - yard.L.pet * (p.act === 'swim' ? 0.2 : 0.5) })); }, get tray() { return S.tray.map((b, i) => ({ key: b.key, in: b.in, at: yard.traySpot(i) })); }, get night() { return S.night; }, debugActs(l) { while (S.pets.length < 4) { const k = whoQ.shift(); yard.add(k, k.img); } S.tray = l.map((k) => ({ ...DOES.find((d) => d.key === k), img: null, in: 1 })); S.pets.forEach((p, i) => yard.set(p, l[i])); }, get heard() { return [...heard]; } };
