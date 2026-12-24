// Ẹyẹ: fly a word's tune. See README.md.
//   listen   the picture's balloon drifts in, the teacher says the word, and its gates appear up the river
//   fly      the bird meets one gate a syllable; the height it is at when it gets there is the child's answer
//   reward   the word again, the balloon goes free, and a rush of speed carries the bird into the next word
// Steering: finger (the bird goes to it), Up/Down, or the voice's pitch. When nobody steers, the bird keeps its height.
import { setPace, loadContent, path, createShell, audio, sfx, Queue, memory, finale, sleep } from '../engine/engine.js';
import { fit, MAX_SYL } from '../gangan/fit.js';
import { voice } from '../engine/voice.js';
import { createSky, BAND } from './sky.js';
import { whistle, sing, wind, SEMIS } from './sound.js';
setPace(1);

const $ = (id) => document.getElementById(id), canvas = $('c'), mic = $('mic'), hand = $('hand');
let sky; try { sky = createSky(canvas); } catch (e) { console.warn('no 3D here', e); location.replace('../'); throw e; }
const S = sky.S, TONES = ['low', 'mid', 'high'], ROUND = path.pickLevel([4, 6, 6]), SKILL = 'yo-flyer-ear-v1', GAP = 1.15; // seconds between gates
let tunes, pool, queue, word = null, phase = 'idle', help = 2, streak = 0, steered = false, auto = false, passed = null, wrong = 0, notes = [], seedRun = 0, count = 0, total = 0, missesAll = 0, speaking = false;
const imgs = new Map(), image = (w) => { if (!imgs.has(w.id)) { const i = new Image(); i.crossOrigin = 'anonymous'; i.src = w.image; imgs.set(w.id, i); } return imgs.get(w.id); };
const tune = (w) => tunes[w.id], shape = (w) => tune(w).syl.map((s) => s[1][0]).join('');
const band = (y) => (y < 6.5 ? 'low' : y > 11.5 ? 'high' : 'mid');

/** The teacher says it; each guided ring opens as its syllable sounds. */
async function say(w, gates = []) {
  speaking = true; S.say = 1; const t0 = performance.now(), end = audio.play(w.audio); let live = true;
  (function follow() { const at = (performance.now() - t0) / 1000; tune(w).syl.forEach((s, i) => { if (at > s[2] + (s[3] - s[2]) * 0.3 && gates[i]) sky.show(gates[i]); }); if (live) requestAnimationFrame(follow); })();
  await end; live = false; gates.forEach(sky.show); S.say = 0; speaking = false;
}
/** One flight through the word. Returns the number of wrong gates. */
async function flight(w, { open, whistled }) {
  phase = 'listen'; sky.clear(); wrong = 0; seedRun = 0; const t = tune(w), said = (w.durationS || 1) + 0.1, tuneLen = whistled ? (t.syl.at(-1)[3] - t.syl[0][2]) * 1.5 + 0.4 : 0;
  // far enough off that the word has been heard, and there is time to think
  const s0 = S.s + S.v * (said + tuneLen + (open ? 1.5 : 1.8)), step = S.v * GAP, gates = t.syl.map(([, tone], i) => sky.gate(s0 + i * step, tone, open));
  if (open) gates.forEach((g, i) => { const from = i ? BAND[gates[i - 1].tone] : BAND[g.tone]; for (const k of i ? [0.3, 0.5, 0.7] : [0.55, 0.75]) { const e = k * k * (3 - 2 * k); sky.seed(g.s - step * (1 - k), from + (BAND[g.tone] - from) * e); } });
  const over = new Promise((r) => (passed = r)); shell.unlock();
  await say(w, gates); if (whistled) { speaking = true; await sleep(sing(t, 1.5, (i) => sky.pulse(gates[i])) * 1000); speaking = false; }
  if (phase === 'listen') phase = 'fly'; await over; phase = 'between'; return wrong;
}
sky.onPass = (g) => {
  const t = band(S.y), ok = t === g.tone, last = g === sky.gates.at(-1); g.ok = ok;
  whistle(SEMIS[t], { len: 0.34, gain: ok ? 1 : 0.7 }); sky.pass(g, t, ok);
  if (ok) { sky.confetti(9); navigator.vibrate?.(12); } else { wrong++; missesAll++; sky.reveal(g); setTimeout(() => whistle(SEMIS[g.tone], { len: 0.3, gain: 0.8 }), 420); }
  if (last) setTimeout(() => passed?.(), ok ? 260 : 800);
};
sky.onSeed = () => whistle(12 + [0, 2, 4, 7, 9, 12][Math.min(5, seedRun++)], { len: 0.05, gain: 0.35 });

async function turn(w, i) {
  word = w; sky.theme(i); audio.preload([w.audio]); const img = image(w); try { await img.decode(); } catch {}
  sky.balloon(img); sfx.whoosh(); await sleep(420);
  steered = false; const first = i === 0 && !localStorage.getItem(SKILL);
  if (first) { auto = true; await flight(w, { open: true, whistled: false }); auto = false; hand.style.opacity = 0; steered = false; } // the bird shows the way once
  const open = help > 0; let bad = await flight(w, { open, whistled: help === 2 }); 
  if (!steered && !voice.on) { // nobody is flying: wait for them, saying the word now and then
    sky.clear(); phase = 'wait'; let n = 0; while (!steered) { if (n++ % 60 === 0) { auto = true; say(w); } hand.style.opacity = 1; await sleep(100); } auto = false; hand.style.opacity = 0; bad = await flight(w, { open: true, whistled: true });
  }
  const clean = bad === 0; if (!clean) { queue.miss(); S.v = Math.max(22, S.v - 2); await flight(w, { open: true, whistled: true }); }
  // reward
  phase = 'reward'; shell.lock(); S.boost = clean ? 1.7 : 0.9; sky.confetti(clean ? 46 : 20); clean ? sfx.cheer() : sfx.pop(); if (clean) sfx.whoosh(); count++;
  await say(w); sky.letGo(); await sleep(clean ? 650 : 350);
  queue.done(); memory.seen(w.id, clean); streak = clean ? streak + 1 : 0; S.v = Math.min(32, S.v + (clean ? 1.6 : 0));
  help = clean ? Math.max(path.level === 1 ? 1 : 0, help - 1) : Math.min(2, help + 1); return clean;
}
async function round() {
  sky.clear(); count = 0; streak = 0; S.v = 24; const had = localStorage.getItem(SKILL); help = path.level === 1 || had == null ? 2 : Number(had);
  // different tunes first, and only one word of a single tone
  const chosen = path.choose(pool, pool.length, memory.order(pool)), words = [], focus = path.active ? path.focus.length : 0;
  for (const [i, w] of chosen.entries()) if (words.length < ROUND && (i < focus || (tune(w).syl.length > 1 && !words.some((p) => shape(p) === shape(w))))) words.push(w);
  for (const w of chosen) if (words.length < ROUND && !words.includes(w) && tune(w).syl.length > 1) words.push(w);
  words.sort((a, b) => tune(a).syl.length - tune(b).syl.length); words.forEach(image); total = words.length; queue = new Queue(words, { cleanToWin: total }); let clean = 0;
  for (const [i, w] of words.entries()) { queue.current = w; queue.missedThisTurn = false; if (await turn(w, i)) clean++; }
  if (path.level > 1) try { localStorage.setItem(SKILL, clean >= total - 1 ? 0 : 1); } catch {}
  phase = 'done'; S.boost = 2.5; sfx.win(); await sleep(900);
  finale(`<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;max-width:330px">${words.map((w) => `<img src="${w.image}" alt="" style="width:74px;height:74px;object-fit:contain;border-radius:16px;background:#fff6de">`).join('')}</div>`, round);
}

// ---------------------------------------------------------------- steering
let finger = null; const clampY = (y) => Math.max(2.4, Math.min(15.8, y)), lean = (y) => { const b = BAND[band(y)]; return y + (b - y) * 0.45; }; // it settles towards the nearest of the three heights
const steer = (y) => { steered = true; if (!auto) S.to = lean(clampY(y)); };
canvas.addEventListener('pointerdown', (e) => { finger = e.pointerId; try { canvas.setPointerCapture(e.pointerId); } catch {} steer(sky.heightAt(e.clientY)); });
canvas.addEventListener('pointermove', (e) => { if (e.pointerId === finger) steer(sky.heightAt(e.clientY)); });
for (const up of ['pointerup', 'pointercancel']) canvas.addEventListener(up, (e) => { if (e.pointerId === finger) finger = null; });
addEventListener('keydown', (e) => { const d = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (!d || document.querySelector('.start-overlay, .finale')) return; e.preventDefault(); steer(BAND[TONES[Math.max(0, Math.min(2, TONES.indexOf(band(S.to)) + d))]]); });
/** The voice: its own middle and reach, from the last while of singing, decide what is high for this child. */
let near = [];
function listen(now) {
  if (!voice.on) return; const { hz, loud } = voice.read(); mic.style.setProperty('--loud', Math.min(1, loud * 8)); if (!hz || speaking || finger != null || auto) { near = []; return; }
  near.push(12 * Math.log2(hz)); if (near.length > 5) near.shift(); if (near.length < 3) return; const st = [...near].sort((a, b) => a - b)[near.length >> 1];
  notes.push([now, st]); notes = notes.filter((n) => now - n[0] < 15000); const v = notes.map((n) => n[1]).sort((a, b) => a - b), lo = v[Math.floor(v.length * 0.1)], hi = v[Math.floor(v.length * 0.9)], reach = Math.max(2.5, (hi - lo) / 2);
  steer(9 + 5.5 * Math.max(-1.1, Math.min(1.1, (st - (lo + hi) / 2) / reach)));
}
if (navigator.mediaDevices?.getUserMedia) mic.hidden = false;
mic.addEventListener('click', async () => { sfx.tap(); if (voice.on) { voice.stop(); mic.classList.remove('on'); } else if (await voice.start()) { mic.classList.add('on'); notes = []; } else mic.hidden = true; });

const shell = createShell({
  onStart: async () => {
    const [content, m] = await Promise.all([loadContent({ voices: fit.voices }), fetch('../content/melodies.json').then((r) => r.json())]); tunes = m.words;
    pool = content.words.filter((w) => fit.canUse(w) && tunes[w.id]?.clear && tunes[w.id].syl.length <= MAX_SYL[path.level - 1]); round();
  },
  replay: async () => { if (word && !speaking) await say(word); }, onIdle: () => {}, answerable: true,
});
shell.lock(); addEventListener('resize', sky.resize);
let last = performance.now(), frames = 0, busy = 0;
requestAnimationFrame(function frame(t) {
  const dt = Math.min(0.05, Math.max(0.001, (t - last) / 1000)); last = t; listen(t);
  if (auto) { const g = sky.gates.find((q) => q.done == null); S.to = g && g.s - S.s < S.v * 1.0 ? BAND[g.tone] : S.to; if (!g) S.to = 9 + 5 * Math.sin(t / 700); const [x, y] = sky.screenY(S.y); hand.style.opacity = 1; hand.style.transform = `translate(${x + 26}px, ${y}px)`; }
  const b = performance.now(); sky.draw(dt); busy += performance.now() - b; frames++; wind(phase === 'idle' || phase === 'done' ? 0 : S.v * (S.gain || 1)); requestAnimationFrame(frame);
});
window.__game = { S, get phase() { return phase; }, get word() { return word?.display; }, get gates() { return sky.gates; }, get help() { return help; }, get auto() { return auto; }, get count() { return count; }, get total() { return total; }, get wrong() { return missesAll; }, get frames() { return frames; }, get busy() { return busy / frames; }, get ratio() { return sky.ratio; }, get info() { return sky.info; }, screenY: sky.screenY, get pool() { return pool?.length; }, BAND };
