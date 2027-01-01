// Gángan: the talking drum. Yorùbá drummers speak on it, because the language's tones are a tune: squeeze the cords and
// the pitch climbs, let go and it falls. Here the child speaks with it.
//   Say it   a dark lantern hangs with a picture. The teacher says its word; the voice's own pitch draws a trail and
//            leaves a star for each syllable: high, middle, low. The child drums the stars: strike high on the drum,
//            in the middle or low. Each stroke sounds at the pitch the child chose, right or wrong, so the ear hears
//            why. When the tune is whole the drum says the word, the voice says it, and the lantern lights and flies up.
//   Who?     after two lanterns: the drum speaks alone. Whose name was that? A wrong lantern answers with its own tune
//            and the call comes again, so a miss is always two tunes side by side.
//   Echo     only if the microphone lantern has been tapped: after the voice says the word, the child says it, and their own
//            pitch draws a second trail over the teacher's. There is no right or wrong here: any voice lights the lantern
//            brighter, and the two trails side by side are the lesson. The sound is never recorded or sent (voice.js).
//   Dance    every lantern lit: the words come round on a beat with the drum answering, and the drum is the child's.
// The guide fades as the ear takes over (S.help): 2 = coloured stars that stay, 1 = stars seen once, then only their
// number, 0 = by ear. A clean word lowers it, a hard one raises it. The third miss on a star always shows it.
import { setPace, loadContent, path, createShell, audio, sfx, Queue, memory, finale, shuffle, pick, sleep, first } from '../engine/engine.js';
setPace(1); // timed by hand
import { fit, MAX_SYL } from './fit.js';
import { strike, speak, beat, SEMIS } from './drum.js';
import { voice } from '../engine/voice.js';
import { createStage, COL } from './stage.js';

const stage = createStage(document.getElementById('c')), S = stage.S, canvas = document.getElementById('c');
const ROUND = path.pickLevel([4, 6, 6]), SKILL = 'yo-gangan-ear-v1'; // how much guide this child last needed
let lesson = null; // opened by a word trail: the word is written with its marks, the guide goes sooner, and what is asked is said in English
let tunes, stepS, pool, queue, word = null, misses = 0, gen = 0, clean = 0, phase = 'idle', done = [], call = null, turnEnd = null, taught = false, streak = 0, heard = 0, shown = false; // shown: this word's answer has the ring (show me first)
const imgs = new Map();
const image = (w) => { if (!imgs.has(w.id)) { const i = new Image(); i.crossOrigin = 'anonymous'; i.src = w.image; imgs.set(w.id, i); } return imgs.get(w.id); };
const tuneOf = (w) => tunes[w.id], shape = (w) => tuneOf(w).syl.map((s) => s[1][0]).join('');
const once = () => new Promise((r) => (turnEnd = r));

// ---------------------------------------------------------------- the voice's trail
/** The teacher's pitch as points in the sky, passing through its stars: [x, y, seconds]. */
function trail(w) {
  const t = tuneOf(w), n = t.syl.length, out = [], [, , y0, y1] = stage.L.sky, perSemi = (y1 - y0) / 8;
  t.syl.forEach(([, tone, a, b, level], i) => {
    const [x, y] = stage.starXY(i, n, tone), half = n > 1 ? (stage.starXY(1, n, 'mid')[0] - stage.starXY(0, n, 'mid')[0]) * 0.36 : 80;
    // consonants jolt the pitch at a syllable's start: draw from where the vowel has settled, evened over 60 ms
    const from = a + (b - a) * 0.28, at = (q) => { const v = [-1, 0, 1].map((d) => t.pitch[Math.round(q / stepS) + d]).filter((p) => p != null).sort((m, n) => m - n); return v.length ? v[v.length >> 1] : null; };
    for (let s = from; s <= b; s += stepS) { const p = at(s); if (p != null) out.push([x + ((s - from) / (b - from) - 0.5) * 2 * half, y - Math.max(-2, Math.min(2, p - level)) * perSemi, s]); }
    out.push([null, null, b]);
  });
  return out;
}
/** The teacher says the word. With `draw` its trail and stars appear as the syllables pass. */
async function say(w, draw) {
  const g = gen, L = S.lantern, t = tuneOf(w);
  if (draw) S.ribbon = { pts: trail(w), head: 0, a: 1 };
  const t0 = performance.now(), end = audio.play(w.audio); let live = true;
  (function follow() {
    if (g !== gen) return; const at = (performance.now() - t0) / 1000;
    if (S.ribbon && draw) S.ribbon.head = at;
    t.syl.forEach((s, i) => { if (draw && at > s[2] + (s[3] - s[2]) * 0.4 && S.stars[i] && !S.stars[i].show) { S.stars[i].show = true; S.stars[i].pop = 1; } });
    if (live) requestAnimationFrame(follow);
  })();
  if (L) L.say = 1; await end; live = false; if (S.ribbon && draw) S.ribbon.head = 99; if (L) L.say = 0;
}
/** The drum says the word: the cords squeeze and the stars jump with each stroke. */
async function drumSay(w, { slow, show = true } = {}) {
  const g = gen, t = tuneOf(w), k = slow ?? 1.35, len = speak(t, stepS, { slow: k }), t0 = t.syl[0][2];
  t.syl.forEach(([, tone, a], i) => setTimeout(() => { if (g !== gen) return; S.head = 1; if (!lesson || show) S.tensionTo = { high: 1, mid: 0.5, low: 0 }[tone]; if (show) { S.pulseHit = tone; S.press = { tone }; setTimeout(() => { if (S.press && !S.press.finger) S.press = null; }, 160); if (S.stars[i]) S.stars[i].pop = 0.8; } }, 30 + (a - t0) * k * 1000));
  await sleep(len * 1000);
}

// ---------------------------------------------------------------- say it
const spell = document.createElement('div'); spell.id = 'spell';
const LEAN = { high: 'leans up, so the voice goes up', low: 'leans down, so the voice goes down', mid: 'has no mark, so the voice stays in the middle' };
/** On a trail: the word as it is written, and one line about what to do or what its marks say. */
function write(w, line) { if (!lesson) return; spell.replaceChildren(); if (w) { const b = document.createElement('b'), i = document.createElement('i'); b.lang = 'yo'; b.textContent = w.display; i.textContent = lesson.en(w.id); spell.append(b, i); } const p = document.createElement('p'); p.textContent = line; spell.append(p); spell.lang = 'en'; spell.hidden = false; }
const markOf = (w) => { const t = tuneOf(w).syl, one = new Set(t.map((s) => s[1])).size === 1; return one ? (t[0][1] === 'mid' ? 'No mark: the voice stays in the middle.' : `The mark ${LEAN[t[0][1]]}.`) : ''; };
/** Under each lantern of a call, its word. */
function names(show) { spell.classList.toggle('calling', show); document.querySelectorAll('.lamp').forEach((e) => e.remove()); if (!lesson || !show) return; S.choices.forEach((c, i) => { const [x, y, s] = stage.choiceBox(i, S.choices.length), e = document.createElement('b'); e.className = 'lamp'; e.lang = 'yo'; e.textContent = c.w.display; e.style.left = x + 'px'; e.style.top = y + s * .56 + 'px'; document.body.append(e); }); }
async function drumWord(w) {
  names(false); if (lesson) { S.help = done.length === 0 ? 2 : done.length === 1 ? 1 : 0; write(w, done.length < 1 ? 'Listen, and watch where the voice goes.' : done.length < 2 ? 'Listen. Where does the voice go this time?' : 'Listen, and look at the mark.'); }
  word = w; misses = 0; gen++; const g = gen; phase = 'listen'; S.turn = 'listen'; shell.lock(); S.choices = []; S.ribbon = null; S.pulse = null;
  S.lantern = { img: image(w), lit: 0, to: 0, say: 0, flying: false, fly: 0 };
  S.stars = tuneOf(w).syl.map((s) => ({ tone: s[1], show: false, lit: false })); S.at = 0;
  audio.preload([w.audio]);
  await sleep(420); if (g !== gen) return;
  await say(w, S.help > 0); if (g !== gen) return;
  if (!taught) { await sleep(250); await drumSay(w, { slow: 1.7 }); if (g !== gen) return; } // the first time: the drum shows where each tone lives
  if (S.help < 2) { await sleep(500); S.stars.forEach((s) => (s.show = false)); if (S.ribbon) S.ribbon.a = 0; } else if (S.ribbon) S.ribbon.a = 0.45;
  const end = once(); phase = 'play'; S.turn = 'play';
  // show me first: the ring is on the part of the drum to strike next
  shown = first.ask(w.id, () => { const s = phase === 'play' && word === w && S.stars[S.at], [a, b] = stage.L.drum, h = (b - a) / 3; return s ? { x: 15, y: stage.bandY(s.tone) - h / 2 + 10, w: stage.W - 30, h: h - 20 } : null; });
  if (first.on && !shown && S.help > 1) { S.help = 1; S.stars.forEach((s) => (s.show = false)); if (S.ribbon) S.ribbon.a = 0; } // it was shown before: now by ear
  if (!taught && !shown) S.pulse = S.stars[0].tone; shell.unlock(); write(w, done.length < 1 ? 'Now you. Strike the drum in the middle, where the star is.' : 'Now you. Strike it high, in the middle, or low.');
  await end; taught = true;
}
function judge(tone, x, y) {
  const star = S.stars[S.at], i = S.at; if (!star) return; shell.touched();
  if (tone === star.tone) {
    const [sx, sy] = stage.starXY(i, S.stars.length, tone);
    S.at++; S.pulse = null; star.tries = 0; stage.dart(x, y, sx, sy, COL[tone], () => { star.lit = true; star.pop = 1; stage.sparks(sx, sy, COL[tone], 10, 130); });
    if (S.at === S.stars.length) wordDone(); else if (!taught && !shown) S.pulse = S.stars[S.at].tone;
  } else {
    misses++; queue.miss(); queue.pending = queue.pending.filter((w, k, a) => a.indexOf(w) === k); star.tries = (star.tries || 0) + 1; star.shake = 1; star.miss = { tone, a: 1.3 };
    if (star.tries >= 2) star.show = true; if (star.tries >= 3 && !shown) S.pulse = star.tone;
  }
}
async function wordDone() {
  first.end();
  phase = 'reward'; S.turn = 'listen'; shell.lock(); const g = ++gen, w = word, L = S.lantern, ok = misses === 0;
  await sleep(430); if (S.ribbon) S.ribbon.a = 0.45; await drumSay(w); if (g !== gen) return;
  L.to = 1; const [lx, ly, ls] = stage.L.lan; stage.sparks(lx, ly, '#ffd45c', 26, 260); S.joy = 1; sfx.cheer(); write(w, markOf(w)); await sleep(120);
  await say(w, false); if (g !== gen) return; await sleep(lesson ? 1100 : 160);
  if (shown) { L.to = 0; S.stars = []; S.ribbon = null; await sleep(600); turnEnd?.(); return; } // it was shown, so the lantern goes dark again and waits for its real turn
  if (voice.on) { await echo(w); if (g !== gen) return; }
  L.flying = true; S.stars = []; S.ribbon = null; sfx.whoosh(); await sleep(660);
  S.hung.push({ img: L.img, pop: 1 }); S.lantern = null; strike(5, { gain: 0.5, ring: 0.4 });
  streak = ok ? streak + 1 : 0; if (ok) clean++; queue.done(); memory.seen(w.id, ok); done.push(w);
  S.help = ok ? Math.max(path.level === 1 ? 1 : 0, S.help - (streak % 2 === 0 ? 1 : 0)) : misses > 2 ? Math.min(2, S.help + 1) : S.help;
  await sleep(240); turnEnd?.();
}

/** The child says it. Their middle pitch is laid on the word's own middle, so a small high voice and a teacher's low one
 * draw the same shape. Waits up to 4 s for a voice; silence is fine and simply passes. */
async function echo(w) {
  const t = tuneOf(w), n = t.syl.length, [, , y0, y1] = stage.L.sky, per = (y1 - y0) / 8, len = Math.max(0.35, t.syl.at(-1)[3] - t.syl[0][2]) * 1.25;
  const xa = stage.starXY(0, n, 'mid')[0] - 60, xb = stage.starXY(n - 1, n, 'mid')[0] + 60, centre = t.syl.reduce((a, s) => a + stage.starXY(0, n, s[1])[1], 0) / n;
  S.turn = 'voice'; S.ribbon = { pts: trail(w), head: 99, a: 0.8 }; S.mine = { pts: [], a: 1 };
  const got = []; let first = 0, lastV = 0; const t0 = performance.now();
  await new Promise((done) => (function hear() {
    const now = performance.now(), { hz, loud } = voice.read(); S.loud = loud;
    if (hz) { first ||= now; lastV = now; got.push([(now - first) / 1000, 12 * Math.log2(hz)]); } else if (first && got.at(-1)) got.push(null);
    const v = got.filter(Boolean).map((p) => p[1]).sort((a, b) => a - b), mid = v.length ? (v[Math.floor(v.length * 0.15)] + v[Math.floor(v.length * 0.85)]) / 2 : 0;
    S.mine.pts = got.map((p) => p && [xa + Math.min(1.08, p[0] / len) * (xb - xa), centre - Math.max(-9, Math.min(9, p[1] - mid)) * per]);
    if ((!first && now - t0 > 4000) || (first && (now - lastV > 420 || now - first > 2600))) done(); else requestAnimationFrame(hear);
  })());
  S.loud = 0; S.turn = 'listen'; heard = got.filter(Boolean).length;
  if (heard > 5) { S.joy = 1; stage.sparks(...stage.L.lan.slice(0, 2), '#7df0c8', 24, 240); sfx.win(); await sleep(900); }
  S.mine = null; S.ribbon = null;
}

// ---------------------------------------------------------------- who?
async function who() {
  // the last two words, and at level 3 a third: always different tunes
  const seen = new Map(); for (const w of [...done].reverse()) if (!seen.has(shape(w))) seen.set(shape(w), w);
  const cands = [...seen.values()].slice(0, path.level > 2 && done.length > 3 ? 3 : 2); if (cands.length < 2) return;
  const target = pick(cands); word = target; const g = ++gen; phase = 'listen'; S.turn = 'listen'; shell.lock(); S.lantern = null; S.stars = [];
  S.choices = shuffle(cands).map((w) => ({ w, img: image(w) })); call = { target, wrong: 0 }; names(true); write(null, 'The drum calls one of these two words. Which one?');
  sfx.pop(); await sleep(500); if (g !== gen) return; await drumSay(target, { show: !lesson }); await sleep(260); if (g !== gen) return; await drumSay(target, { show: !lesson }); if (g !== gen) return; // on a trail the drum keeps still: only the ear can tell
  const end = once(); phase = 'who'; S.turn = 'who'; shell.unlock(); await end; S.choices = []; call = null;
}
async function answer(i) {
  const c = S.choices[i]; if (phase !== 'who' || !c || c.gone) return; shell.touched(); shell.lock(); phase = 'reward'; const g = ++gen, [x, y] = stage.choiceBox(i, S.choices.length);
  if (c.w === call.target) {
    write(c.w, markOf(c.w) || 'That is the one.');
    c.on = true; S.joy = 1; stage.sparks(x, y, '#ffd45c', 26, 260); sfx.cheer(); await audio.play(c.w.audio); await sleep(150); await drumSay(c.w); memory.seen(c.w.id, call.wrong === 0); await sleep(350); turnEnd?.();
    names(false);
  } else { // it answers with its own name, then the call comes again: two tunes to compare
    call.wrong++; c.shake = 1; sfx.soft(); await sleep(250); await audio.play(c.w.audio); await drumSay(c.w); await sleep(420); if (g !== gen) return;
    if (S.choices.length > 2 || call.wrong > 1) c.gone = true; await drumSay(call.target, { show: !lesson }); phase = 'who'; shell.unlock();
  }
}

// ---------------------------------------------------------------- the dance
async function dance() {
  names(false); write(null, 'Everybody dances. Play whatever you like.');
  gen++; phase = 'dance'; S.lantern = null; S.stars = []; S.ribbon = null; S.dance = true; S.turn = 'play'; shell.lock();
  const spb = 60 / 108, t0 = audio.ctx.currentTime + 0.25, words = shuffle(done).slice(0, 4), total = words.length * 8 + 4; let next = 0;
  words.forEach((w, i) => { const at = t0 + (i * 8) * spb, wait = (at - audio.ctx.currentTime) * 1000;
    setTimeout(() => { audio.play(w.audio); const h = S.hung.find((q) => q.img === image(w)); if (h) h.pop = 1; }, wait - 20);
    setTimeout(() => { speak(tuneOf(w), stepS, { slow: 1.35, at: at + 4 * spb, gain: 0.9 }); const h = S.hung.find((q) => q.img === image(w)); if (h) h.pop = 1; }, wait + 3.8 * spb * 1000); });
  await new Promise((r) => { const tick = setInterval(() => { const now = audio.ctx.currentTime; S.beat = (now - t0) / spb; while (next < total && t0 + next * spb < now + 0.15) { beat(t0 + next * spb, next % 4); next += 0.5; } if (S.beat >= total) { clearInterval(tick); r(); } }, 16); });
  S.dance = false; phase = 'done';
  finale(`<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;max-width:330px">${done.map((w) => `<img src="${w.image}" alt="" style="width:74px;height:74px;object-fit:contain;border-radius:16px;background:#fff6de">`).join('')}</div>`, round);
}

// ---------------------------------------------------------------- a round
async function round() {
  S.hung = []; done = []; clean = 0; S.help = path.level === 1 ? 2 : Number(localStorage.getItem(SKILL) ?? 2); S.choices = [];
  // different tunes come first, short before long, so no two neighbours are the same tune
  const solo = path.level === 1 ? 2 : 1, isSolo = (w) => tuneOf(w).syl.length === 1; // a one-syllable word is one star, hardly a tune: few of them
  const chosen = path.only ? path.focus.map((id) => pool.find((w) => w.id === id)).filter(Boolean) : path.choose(pool, pool.length, memory.order(pool)), pickd = [];
  const focus = path.active ? path.focus.length : 0;
  for (const [i, w] of chosen.entries()) if (pickd.length < ROUND && (i < focus || (!pickd.some((p) => shape(p) === shape(w)) && !(isSolo(w) && pickd.filter(isSolo).length >= solo)))) pickd.push(w);
  for (const w of chosen) if (pickd.length < ROUND && !pickd.includes(w) && !isSolo(w)) pickd.push(w);
  pickd.sort((a, b) => tuneOf(a).syl.length - tuneOf(b).syl.length); S.total = pickd.length; pickd.forEach(image);
  queue = new Queue(pickd, { cleanToWin: pickd.length });
  const line = [...pickd]; for (let n = 0, w; (w = line.shift());) { queue.current = w; queue.missedThisTurn = false; await drumWord(w); if (shown) line.splice(Math.min(2, line.length), 0, w); else if (++n % 2 === 0) await who(); }
  if (path.level > 1) try { localStorage.setItem(SKILL, clean >= pickd.length - 1 ? Math.min(1, S.help + 1) : 2); } catch {}
  await sleep(300); await dance();
}

// ---------------------------------------------------------------- hands
const held = new Map();
/** Pitch under the finger: it follows the hand, and leans towards the nearest of the three tones so a word sounds true. */
const semisAt = (y) => { const [a, b] = stage.L.drum, k = Math.max(0, Math.min(1, (y - a) / (b - a))); return SEMIS[stage.bandOf(y)] * 0.7 + (7.5 - 15 * k) * 0.3; };
function hit(tone, x, y) {
  const quiet = phase === 'play' || phase === 'dance' ? 1 : 0.12; // while a word is being said the drum still answers, but only just
  const s = strike(semisAt(y), { gain: quiet }); S.head = 1; S.tensionTo = 1 - Math.max(0, Math.min(1, (y - stage.L.drum[0]) / (stage.L.drum[1] - stage.L.drum[0]))); S.press = { tone, finger: true };
  stage.ring(x, y, COL[tone]); navigator.vibrate?.(10); if (phase === 'dance') stage.sparks(x, y, COL[tone], 8, 170); if (phase === 'play') judge(tone, x, y); return s;
}
canvas.addEventListener('pointerdown', (e) => {
  const x = e.clientX, y = e.clientY, [mx, my, mr] = stage.micAt();
  if (S.mic !== 'none' && Math.hypot(x - mx, y - my) < mr * 1.25) { sfx.tap(); if (voice.on) { voice.stop(); S.mic = 'off'; } else voice.start().then((ok) => { S.mic = ok ? 'on' : 'none'; if (ok) sfx.pop(); }); return; }
  if (S.choices.length) { const i = S.choices.findIndex((_, k) => { const [cx, cy, s] = stage.choiceBox(k, S.choices.length); return Math.abs(x - cx) < s * 0.58 && Math.abs(y - cy) < s * 0.62; }); if (i >= 0) { answer(i); return; } }
  if (y >= stage.L.drum[0] - 12) { try { canvas.setPointerCapture(e.pointerId); } catch {} held.set(e.pointerId, hit(stage.bandOf(y), x, y)); }
  else if (phase === 'play' && S.lantern && Math.hypot(x - stage.L.lan[0], y - stage.L.lan[1]) < stage.L.lan[2] * 0.6) shell.doReplay(); // tap the lantern to hear it again
});
canvas.addEventListener('pointermove', (e) => { const s = held.get(e.pointerId); if (!s) return; s.bend(semisAt(e.clientY)); S.press = { tone: stage.bandOf(e.clientY), finger: true }; S.tensionTo = 1 - Math.max(0, Math.min(1, (e.clientY - stage.L.drum[0]) / (stage.L.drum[1] - stage.L.drum[0]))); });
for (const up of ['pointerup', 'pointercancel']) canvas.addEventListener(up, (e) => { if (held.delete(e.pointerId)) { S.press = null; S.tensionTo = 0.5; } });
const KEYS = { ArrowUp: 'high', ArrowRight: 'mid', ' ': 'mid', ArrowDown: 'low' };
addEventListener('keydown', (e) => {
  if (e.repeat || document.querySelector('.start-overlay, .finale')) return;
  if (phase === 'who') { const i = { 1: 0, 2: 1, 3: 2, ArrowLeft: 0, ArrowRight: S.choices.length - 1 }[e.key]; if (i != null) { e.preventDefault(); answer(i); } return; }
  const tone = KEYS[e.key]; if (!tone) return; e.preventDefault(); hit(tone, stage.W / 2, stage.bandY(tone)); setTimeout(() => { S.press = null; S.tensionTo = 0.5; }, 150);
});

const shell = createShell({
  first: true,
  onStart: async () => {
    const [content, m] = await Promise.all([loadContent({ voices: fit.voices }), fetch('../content/melodies.json').then((r) => r.json())]);
    lesson = await path.trail(); if (lesson) { document.body.append(spell); document.body.classList.add('of-trail'); S.left = 78; S.mic = 'none'; stage.layout(); }
    tunes = m.words; stepS = m.stepS; pool = content.words.filter((w) => fit.canUse(w) && tunes[w.id]?.clear && (path.only ? path.focus.includes(w.id) : tunes[w.id].syl.length <= MAX_SYL[path.level - 1])); // ?only (engine.js): these words, however long
    round();
  },
  replay: async () => { if (phase === 'play') { const was = S.turn; S.turn = 'listen'; const show = S.help > 0 || S.stars.some((s) => s.show); if (S.ribbon) S.ribbon.a = 1; await say(word, show); if (S.help < 2) { await sleep(300); S.stars.forEach((s) => { if (!s.lit && !(s.tries >= 2)) s.show = false; }); if (S.ribbon) S.ribbon.a = 0; } S.turn = was; } else if (phase === 'who') await drumSay(call.target, { show: !lesson }); },
  onIdle: () => { if (phase === 'play' && S.help === 2 && !shown) S.pulse = S.stars[S.at]?.tone; shell.doReplay(); },
});
if (!navigator.mediaDevices?.getUserMedia) S.mic = 'none';
shell.lock(); stage.layout(); addEventListener('resize', stage.layout);
let last = performance.now(); requestAnimationFrame(function frame(t) { const dt = Math.min(0.05, Math.max(0, (t - last) / 1000)); last = t; stage.draw(dt); requestAnimationFrame(frame); });

window.__game = { get phase() { return phase; }, get word() { return word?.display; }, get next() { return S.stars[S.at]?.tone; }, get help() { return S.help; }, get lit() { return S.hung.length; }, get total() { return S.total; }, get misses() { return misses; }, get spelled() { return spell.textContent; }, get answer() { return S.choices.findIndex((c) => c.w === call?.target); }, get choices() { return S.choices.length; }, get heard() { return heard; }, get shown() { return shown; }, get mic() { return S.mic; }, micAt: stage.micAt, get turn() { return S.turn; }, get pool() { return pool?.length; }, bandY: stage.bandY, box: (i) => stage.choiceBox(i, S.choices.length), get locked() { return shell.locked; } };
