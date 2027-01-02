// Okada Dash: a motorbike taxi. A passenger climbs on and says a whole sentence with one word in it that names a shop
// ("Ọṣẹ ni mo lọ rà": it is soap I am going to buy). The shops come one at a time, on either side, each with what
// it sells standing enormous on its roof and crowding its shelves (wares.js, shop.js). Nothing is written on it until somebody has stopped. The child weaves through the traffic holding that word in mind, and pulls into the lane beside the right one.
//   Right     the passenger gets down, the word is said alone, and the next one climbs on.
//   Not right the shop says its own word, the passenger shakes their head and says the sentence again; the ride goes on.
//   Missed    the shop comes round again two shops later. Staying in the middle never answers anything.
// Bumping into things only costs speed; at the second bump the passenger says "Ẹ rora sáré l'ójú ọ̀nà", go gently.
// The world's speed is its own: clean rides make it faster, and no recording ever changes it.
import { setPace, loadContent, path, createShell, audio, sfx, memory, progressStrip, finale, shuffle, pick, sleep, first } from '../engine/engine.js';
import { createStreet, LANE } from './street.js';
import { wind } from '../flyer/sound.js';
import { fit, apart } from './fit.js';
import { media } from '../engine/media.js';
setPace(1);
const canvas = document.getElementById('c'); let R; try { R = createStreet(canvas); } catch (e) { console.warn('no 3D here', e); location.replace('../'); throw e; }
const S = R.S, FARES = (['localhost', '127.0.0.1'].includes(location.hostname) && +new URLSearchParams(location.search).get('fares')) || path.pickLevel([4, 6, 7]), GAP = 3.0; let faces = {}; const face = (w) => faces[w.id] ?? w.image;
let words = [], says = {}, gently = [], fare = null, phase = 'idle', met = new Set(), run = [], nextShop = 0, nextCar = 0, strip, bumps = 0, streak = 0, done = 0, finish = null, talkId = 0, log = [], who = 'gran', rest = 0, total = 0;
const clip = (x) => (x.kit ? media(new URL('../content/' + x.kit, location.href).href) : media(`audio/${x.src}.mp3`));
// A passenger says the word inside one sentence and then inside another, so that the word is what the two have in common. Every sentence we have takes its turn, this round and the next ones
// (tools/okada_lines.mjs); the short ones come first. 'Say it again' gives the same sentence once more.
const KEY = 'okada.lines', told = (() => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } })();
const sentencesOf = (w) => says[w.display.normalize('NFC')], listFor = (w, voice) => { const seen = new Set(), times = (x) => told[x.yo] ?? 0; return shuffle(sentencesOf(w).filter((x) => x.voice === voice)).sort((a, b) => times(a) - times(b) || (times(a) ? 0 : Math.round(a.sec - b.sec))).filter((x) => !seen.has(x.yo) && seen.add(x.yo)); };
const said = []; const heardLine = (x) => { said.push([x.word, x.yo]); told[x.yo] = (told[x.yo] ?? 0) + 1; try { localStorage.setItem(KEY, JSON.stringify(told)); } catch {} };
const turnLine = () => { fare.at = (fare.at + 1) % fare.lines.length; fare.line = fare.lines[fare.at]; heardLine(fare.line); };
async function say(times = 1, other = false) { const id = ++talkId; for (let i = 0; i < times && id === talkId; i++) { if (i || other) turnLine(); S.talk = 1; await audio.play(clip(fare.line)); if (id !== talkId) return; S.talk = 0; if (i < times - 1) await sleep(500); } }
const hush = () => { talkId++; S.talk = 0; audio.stop(); };
/** Show me first: a ring round the shop the passenger wants, the first time its word comes up. Later in the round the word comes again with no ring (round). */
const show = () => first.ask(fare.w.id, () => { const h = phase === 'ride' && R.shops.find((q) => q.on && !q.state && q.w === fare.w && q.s > S.s), b = h && R.boxOf(h); return b && b.y + b.h > 0 && b.y > -b.h / 2 && b.w > 18 ? b : null; });
/** The rides of a round: with the ring on, fewer words, and each new one a second time after one or two others. */
function rides(words) {
  if (!first.on) return words.slice(0, FARES); const out = [], list = []; let n = 0; for (const w of words) if (n < FARES) { list.push(w); n += met.has(w.id) ? 1 : 1.5; }
  for (let i = 0; i < list.length;) { const some = list.slice(i, i += (list.length - i) % 2 ? 3 : 2), fresh = some.filter((w) => !met.has(w.id)); out.push(...fresh, ...some.filter((w) => met.has(w.id)), ...fresh); } return out;
}
/** Which shops pass, in order: a few others first, then the one asked for; never the same twice running. */
function plan() { const n = done === 0 || fare.ringed ? 1 : 1 + Math.floor(Math.random() * (path.level === 1 ? 2 : 3)), others = shuffle(words.filter((w) => w !== fare.w && !apart(w.id, fare.w.id))); run = [...others.slice(0, n), fare.w, ...others.slice(n, n + 2), fare.w]; }
async function ride(w, lines, person) {
  fare = { w, lines, line: lines[0], at: 0, miss: 0, passed: 0 }; heardLine(lines[0]); fare.ringed = show(); who = person; if (S.rider !== person) R.getOn(person); audio.preload([...lines.slice(0, 4).map(clip), w.audio]); plan(); sfx.pop(); await sleep(500); R.leave(); S.parked = false; phase = 'ride'; shell.unlock(); nextShop = S.s + S.want * 3.6; nextCar = S.s + S.want * 1.6; bumps = 0; const end = new Promise((r) => (finish = r)); say(2); return end;
}
/** The road ahead is filled as it comes: shops at even gaps, traffic between them, never in the lane a shop needs. */
function ahead() {
  if (phase !== 'ride') return; const far = S.s + 120;
  if (nextShop < far && R.shops.some((h) => !h.on)) { if (!run.length) plan(); const w = run.shift(), side = Math.random() < 0.5 ? -1 : 1; if (R.shop(w, nextShop, side)) { for (const c of R.cars) if (c.on && c.lane === side && Math.abs(c.s + c.v * (nextShop - S.s) / S.want - nextShop) < 16) { c.on = false; if (c.m) c.m.visible = false; } nextShop += S.want * GAP; } }
  if (nextCar < far) { const near = R.shops.filter((h) => h.on), lanes = [-1, 0, 1].filter((l) => !near.some((h) => h.side === l && Math.abs(h.s - nextCar) < 26)), kind = pick(['keke', 'taxi', 'keke', 'okada', 'taxi', 'goat']); if (lanes.length && !(kind === 'goat' && near.some((h) => Math.abs(h.s - nextCar) < 26))) { const v = kind === 'goat' ? 0 : 3 + Math.random() * 3; R.traffic(kind, pick(lanes), nextCar, v); } nextCar += S.want * (path.level === 1 ? 1.7 : 1.15) * (0.8 + Math.random() * 0.5); }
}
function watch() {
  if (phase !== 'ride') return;
  for (const h of R.shops) if (h.on && !h.state && h.s - S.s < 5.2) { if (S.lane === h.side && Math.abs(S.x - h.side * LANE) < 1.2) stopAt(h); else if (h.s < S.s - 1) { h.state = 'passed'; if (h.w === fare.w) { fare.passed++; hush(); say(1, true); } } }
}
async function stopAt(h) {
  const yes = h.w === fare.w; phase = 'stop'; hush(); shell.lock(); S.parked = true; h.state = yes ? 'yes' : 'no'; R.visit(h, yes); navigator.vibrate?.(12);
  if (yes) {
    const shown = fare.ringed; first.end(); if (shown) met.add(h.w.id);
    const clean = fare.miss === 0 && fare.passed === 0; S.joy = 1; sfx.cheer(); R.sparkle(h.side * 5.5, 5.4, h.s - .6, 26); const buyer = who; R.getOff(h); await sleep(360); R.give(h, buyer); await audio.play(h.w.audio); await sleep(260); if (shown) memory.seen(h.w.id, true, { kind: 'shown' }); else memory.seen(h.w.id, clean); if (!shown) log.push(h.w.display + (clean ? '' : '*')); if (clean && !shown) strip.add(`<img src="${face(h.w)}" alt="">`); if (!shown) streak = clean ? streak + 1 : 0; if (!shown) S.want = Math.min(29, Math.max(20, S.want + (clean ? 1.5 : -1))); done++; phase = 'between'; finish(); return;
  }
  first.end(false); fare.miss++; S.no = 1; sfx.soft(); await sleep(320); await audio.play(h.w.audio); await sleep(260); R.leave(); S.parked = false; phase = 'ride'; shell.unlock(); nextCar = Math.max(nextCar, S.s + S.want * 1.6); if (fare.ringed) show(); say(1, true);
}
R.onHit = (c) => { sfx.bump(); navigator.vibrate?.(30); bumps++; streak = 0; if (c.kind !== 'goat' && Math.random() < 0.6) sfx.honk?.(); if (bumps === 2 && gently.length && phase === 'ride') { hush(); const id = ++talkId; S.talk = 1; audio.play(clip(pick(gently))).then(() => { if (id === talkId) { S.talk = 0; setTimeout(() => { if (id === talkId && phase === 'ride') say(1); }, 500); } }); } };
async function round() {
  shell.progressEl.replaceChildren(); R.clearShops(); R.clearCars(); Object.assign(S, { parked: true, lane: 0, want: 20, v: 0 }); done = 0; streak = 0; log = []; const order = rides(path.choose(words, words.length, memory.order(words))), cast = shuffle(['gran', 'gramps', 'tot']); total = order.length; strip = progressStrip(shell, new Set(order).size, '🛵');
  let i = 0; for (const w of order) { const both = ['m', 'f'].map((v) => listFor(w, v)).filter((l) => l.length), fresh = (l) => l.slice(0, 3).reduce((n, x) => n + (told[x.yo] ?? 0), 0) - Math.min(l.length, 3), lines = shuffle(both).sort((a, b) => fresh(a) - fresh(b))[0], person = lines[0].voice === 'm' ? 'gramps' : i % 2 ? 'tot' : 'gran'; if (i === 0) { const p = R.people[person]; for (const q of Object.values(R.people)) q.g.visible = false; p.g.visible = true; p.g.position.set(3.9, 0, -S.s - .4); } else { const h = R.shops.find((q) => q.state === 'yes'); if (person !== who && h) R.waitAt(person, h); else R.people[person].g.visible = true; await sleep(300); for (const q of R.shops) if (q.on && q.s > S.s + 12) R.drop(q); R.clearCars(); } await ride(w, lines, person); i++; await sleep(250); }
  phase = 'done'; S.rider = null; S.parked = false; S.want = 30; S.joy = 1; R.leave(); sfx.win(); await sleep(1100); const bought = [...new Set(order)], f = finale(`<div class="bought">${bought.map((w, i) => `<button type="button" data-i="${i}"><img src="${face(w)}" alt=""><b lang="yo">${w.display}</b></button>`).join('')}</div>`, round); f.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { audio.stop(); audio.play(bought[+b.dataset.i].audio); }; });
}
// ---------------------------------------------------------------- steering: touch a side of the road, slide, or use the arrows
let down = null; const to = (l) => { l = Math.max(-1, Math.min(1, l)); if (l !== S.lane && phase !== 'stop') { S.lane = l; sfx.tap(); } };
canvas.addEventListener('pointerdown', (e) => { shell.touched(); down = { x: e.clientX, lane: S.lane, moved: false }; const u = e.clientX / innerWidth; to(u < 0.36 ? S.lane - 1 : u > 0.64 ? S.lane + 1 : 0); down.lane = S.lane; });
canvas.addEventListener('pointermove', (e) => { if (!down) return; const d = Math.round((e.clientX - down.x) / Math.max(54, innerWidth * 0.17)); if (d) { to(down.lane + d); down = { x: e.clientX, lane: S.lane }; } }); for (const up of ['pointerup', 'pointercancel']) canvas.addEventListener(up, () => { down = null; });
addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && !document.querySelector('.start-overlay, .finale')) { e.preventDefault(); to(S.lane + d); } });
const shell = createShell({
  first: true,
  onStart: async () => { const [content, a] = await Promise.all([loadContent({ voices: 'any' }), fetch('sentences.json').then((r) => r.json())]); for (const x of a.sentences) if (x.ok !== false) (x.word === 'slow' ? gently : (says[x.word] ??= [])).push(x); words = content.words.filter((w) => fit.canUse(w) && says[w.display.normalize('NFC')]); words = words.filter((w, i) => words.findIndex((q) => q.display === w.display) === i); await document.fonts.load('700 100px Andika', 'ẹ́ọ̀ṣ').catch(() => {}); faces = Object.fromEntries(words.map((w) => [w.id, R.picture(w.id)])); for (const [i, w] of words.entries()) { R.prepare(w, i); if (i % 3 === 2) await new Promise((r) => requestAnimationFrame(r)); } round(); },
  replay: async () => { if (phase === 'ride') await say(1); }, answerable: true, onIdle: () => { if (phase === 'ride' && !S.talk) say(1, true); shell.armIdle(8000); },
});
shell.lock(); addEventListener('resize', R.resize); let last = performance.now(), frames = 0;
requestAnimationFrame(function frame(t) { const dt = Math.min(0.05, Math.max(0.001, (t - last) / 1000)); last = t; ahead(); R.draw(dt); watch(); wind(phase === 'idle' || phase === 'done' ? 0 : S.v); frames++; requestAnimationFrame(frame); });
window.__game = { S, get phase() { return phase; }, get fare() { return fare; }, get shops() { return R.shops; }, get cars() { return R.cars; }, get done() { return done; }, get fares() { return total || FARES; }, get bumps() { return bumps; }, get log() { return log; }, get said() { return said; }, get frames() { return frames; }, get words() { return words.length; }, screenOf: R.screenOf, get info() { return R.info; } };
