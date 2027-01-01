// Ilé: help at home. Grandma or Grandpa asks for something in a whole sentence, and the child does it with their hands.
//   Meeting    a request heard for the first time is shown: a see-through copy of the thing does what was asked, then
//              the child does it. Then the sentence is said again over the finished job, so words and deed sit together.
//   Again      once all of the round's requests have been met they come back in another order, in the other
//              grandparent's voice when there is one, and nothing is shown. Those are the ones that count.
// The nouns alone do not settle it: one cloth is picked up, laid over the water or spread on the bed; groundnuts go with
// popcorn or with garri; "give me" and "give them" end in different hands. Doing something else is never punished: the
// thing goes home and the request is said again; after a second miss the see-through copy shows it once more.
// Touching a thing without being asked says its word, if the kit has it: a dictionary in the room.
import { setPace, loadContent, path, createShell, audio, sfx, progressStrip, finale, shuffle, sleep, first } from '../engine/engine.js';
import { REQUESTS, thingsOf } from './requests.js';
import { createScene, PLACES, ON_TABLE } from './scene.js';
import { media } from '../engine/media.js';
setPace(1);
const $ = (id) => document.getElementById(id), canvas = $('c'), hand = $('hand'); let stage; try { stage = createScene(canvas); } catch (e) { console.warn('no 3D here', e); location.replace('../'); throw e; }
const KEY = 'yo-home-v1', N = path.pickLevel([3, 4, 5]), CLOTH_ENDS = { pot: 1, bed: 1 }, WORDS = { key: 'kọ́kọ́rọ́', cloth: 'aṣọ', spoon: 'ṣíbí', bread: 'búrẹ́dì', cup: 'omi', leaf: 'ewé', fish: 'ẹja', meat: 'ẹran', book: 'ìwé', door: 'ilẹ̀kùn', bed: 'ibùsùn', pot: 'omi' };
let clips = {}, kit = new Map(), req = null, asker = 'gran', phase = 'idle', left = [], misses = 0, finish = null, strip, showing = 0, done = 0, total = 0, log = [];
let known = {}; try { known = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(known)); } catch {} };
const who = (v) => (v === 'f' ? 'gran' : 'gramps'), clip = (r, v) => media(`audio/${r.id}_${v}.mp3`), place = (p) => (p === 'asker' ? asker : p === 'up' ? 'table' : p);
let voiceOf = 'f', talkId = 0;
async function ask() { const id = ++talkId; stage.talk(asker); await audio.play(clip(req, voiceOf)); if (id === talkId) stage.talk(null); }
const hush = () => { talkId++; audio.stop(); stage.talk(null); };

// ---------------------------------------------------------------- showing how
const handAt = (p) => { const [x, y] = stage.screen(p); hand.style.transform = `translate(${x - 8}px, ${y - 4}px)`; };
async function show() {
  const id = ++showing, on = () => id === showing;
  if (req.tap) { const p = PLACES[req.tap]; hand.style.opacity = 1; for (let k = 0; k < 2 && on(); k++) { handAt([p[0], p[1] - 0.3, p[2]]); await sleep(260); if (!on()) break; handAt(p); stage.mark([p[0], req.tap === 'door' ? 0.05 : 0.1, p[2] + 0.4], 0.8); await sleep(360); } }
  else for (const [n, to] of left) { const t = stage.things.get(n), b = PLACES[place(to)], a = t.home, g = stage.ghost(n); hand.style.opacity = 1; const t0 = performance.now(); let k = 0;
    while (k < 1 && on()) { k = Math.min(1, (performance.now() - t0) / 1150); const e = k * k * (3 - 2 * k), p = [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * e); p[1] += Math.sin(k * Math.PI) * 1.3; g.at(p); handAt(p); await new Promise(requestAnimationFrame); }
    if (on() && n === 'cloth' && CLOTH_ENDS[to]) { stage.spread(to, true); await sleep(420); if (on() || phase !== 'reward') stage.spread(to, false); } else await sleep(180); g.end(); if (!on()) break; }
  if (on()) { hand.style.opacity = 0; stage.mark(null); }
}
const stopShow = () => { showing++; hand.style.opacity = 0; stage.mark(null); };

/** Show me first: the ring is on the thing to take, and once it is in the hand, on where it goes. */
function ring() {
  const at = ([x, y], w, h) => ({ x: x - w / 2, y: y - h / 2, w, h }), wide = (p, r) => Math.abs(stage.screen([p[0] + r, p[1], p[2]])[0] - stage.screen(p)[0]) * 2;
  return first.ask(req.id, () => {
    if (phase !== 'ask') return null; const held = drag?.moved ? drag.t : pick, go = left.find(([n]) => n === held?.n), to = req.tap ?? (go && place(go[1]));
    if (to) { const p = PLACES[to], w = wide(p, { bed: 1.7, table: 1.45, door: 0.9, pot: 0.95, tot: 0.65 }[to] ?? 1); return at(stage.screen(p), w, w * ({ bed: 0.8, table: 0.7, gran: 1.25, gramps: 1.25, tot: 1.25, door: 1.3 }[to] ?? 1)); }
    const t = left[0] && stage.things.get(left[0][0]); if (!t || t.gone) return null; const p = [t.at[0], t.at[1] + 0.25, t.at[2]], w = wide(p, t.n === 'mat' ? 0.95 : 0.6); return at(stage.screen(p), w, w);
  });
}

// ---------------------------------------------------------------- one request
async function turn(r, { voice, teach }) {
  req = r; voiceOf = voice; asker = who(voice); misses = 0; left = (r.do ?? []).map((d) => [...d]); phase = 'ask'; const end = new Promise((f) => (finish = f)); shell.unlock();
  if (ring()) await ask(); // the ring shows it, so no see-through copy
  else if (teach) { await ask(); if (phase === 'ask' && req === r) await Promise.all([show(), ask()]); } else await ask();
  await end; return misses === 0;
}
async function ok(at) {
  if (left.length || phase !== 'ask') return; phase = 'reward'; first.end(); stopShow(); shell.lock(); hush(); done++; const r = req; stage.joy(asker); if (r.id === 'water') stage.joy('tot'); stage.sparkle(at); sfx.cheer(); navigator.vibrate?.(14); log.push(r.id + (misses ? '*' : ''));
  await sleep(330); await ask(); await sleep(420); // the sentence again, over the finished job
  stage.spread('pot', false); stage.spread('bed', false); stage.fanRest(); await Promise.all([...stage.things.values()].filter((t) => t.gone || t.at.some((q, i) => Math.abs(q - t.home[i]) > 0.05)).map((t) => { t.at = t.gone ? [...at] : t.at; return stage.back(t); }));
  finish();
}
async function wrong(t) {
  misses++; sfx.soft(); stage.shake(asker); if (t) { t.wob = 1; } const r = req, m = misses; await sleep(520); if (t && !t.gone) stage.back(t); if (phase !== 'ask' || req !== r || m !== misses) return; hush(); if (misses >= 2 && !first.showing) show(); ask();
}
/** The child put a thing somewhere. Everything lands naturally first; then it either answers the request or goes home. */
async function put(t, where) {
  if (!where) { stage.back(t); return; } if (phase !== 'ask') { stage.back(t); return; }
  hush(); stopShow(); const other = asker === 'gran' ? 'gramps' : 'gran', i = left.findIndex(([n, to]) => n === t.n && (to === 'up' ? true : place(to) === where || (to === 'asker' && where === other))), person = stage.people[where], p = PLACES[where];
  if (i >= 0) { const [, to] = left[i]; left.splice(i, 1);
    if (t.n === 'cloth' && CLOTH_ENDS[where]) { await stage.fly(t, p, 200, 0.6); t.gone = true; stage.spread(where, true); sfx.whoosh(); }
    else if (person) { await stage.fly(t, [p[0], p[1] + 0.1, p[2] + 0.35], 240, 0.5); if (to === 'asker' && where === other) { await stage.fly(t, [PLACES[asker][0], PLACES[asker][1] + 0.1, PLACES[asker][2] + 0.35], 620, 1.5); } sfx.pop(); if (left.length) { stage.joy(asker); stage.sparkle(PLACES[asker], 9); } }
    else { await stage.fly(t, [p[0] + (where === 'table' ? -0.45 : 0), p[1], p[2] + (where === 'table' ? 0.45 : 0)], 240, 0.5); sfx.pop(); }
    if (!left.length) ok(to === 'asker' ? PLACES[asker] : p); return; }
  if (t.n === 'cloth' && CLOTH_ENDS[where]) { t.gone = true; stage.spread(where, true); sfx.whoosh(); await sleep(520); stage.spread(where, false); t.at = [...p]; t.gone = false; } else await stage.fly(t, [p[0], p[1] + 0.1, p[2] + (person ? 0.35 : 0)], 240, 0.4);
  wrong(t);
}
function touch(n) {
  if (n === 'door') { stage.knock(); sfx.drum(0.7); setTimeout(() => sfx.drum(0.7), 170); } if (n === 'fan') { stage.fanUp(); sfx.whoosh(); }
  if (phase !== 'ask') return; if (req.tap === n) { left = []; ok(PLACES[n]); } else if (req.tap && (n === 'door' || n === 'fan')) { hush(); stopShow(); if (n === 'fan') setTimeout(stage.fanRest, 900); wrong(null); } else { if (n === 'fan') setTimeout(stage.fanRest, 900); name(n); }
}
/** Touched, not carried: it says its own word. */
function name(n) { const w = kit.get(WORDS[n]); if (w) { hush(); audio.play(w.audio, { gain: 0.9 }); } }

// ---------------------------------------------------------------- hands
let drag = null, pick = null;
const drops = ['gran', 'gramps', 'tot', 'pot', 'bed', 'table'];
canvas.addEventListener('pointerdown', (e) => {
  if (drag) return; const x = e.clientX, y = e.clientY, t = stage.pick(x, y); shell.touched();
  if (pick) { const w = stage.placeAt(x, y, drops); if (w && t !== pick) { const p = pick; unpick(); put(p, w); return; } unpick(); }
  if (t) { stage.catch(t); try { canvas.setPointerCapture(e.pointerId); } catch {} drag = { t, id: e.pointerId, x, y, moved: false }; t.pop = 0.7; sfx.tap(); return; }
  const n = stage.placeAt(x, y); if (n === 'door' || n === 'fan') touch(n); else if (n === asker && phase === 'ask') { hush(); ask(); } else if (n && !stage.people[n]) name(n); else if (n) stage.joy(n);
});
canvas.addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== drag.id) return; if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9) return; if (!drag.moved) { drag.moved = true; stopShow(); } stage.hold(drag.t, e.clientX, e.clientY - 18); stage.aim(stage.placeAt(e.clientX, e.clientY - 18, drops)); });
for (const up of ['pointerup', 'pointercancel']) canvas.addEventListener(up, (e) => { if (!drag || e.pointerId !== drag.id) return; const { t, moved } = drag; drag = null; stage.aim(null); t.held = false; if (moved) put(t, stage.placeAt(e.clientX, e.clientY - 18, drops)); else { name(t.n); pick = t; stage.mark(t.home, 0.75); } });
function unpick() { pick = null; stage.mark(null); }
// keys: Left/Right go through the things (then, with one chosen, the places), Enter chooses, Escape lets go
let at = -1;
addEventListener('keydown', (e) => {
  if (document.querySelector('.start-overlay, .finale') || !['ArrowLeft', 'ArrowRight', 'Enter', ' ', 'Escape'].includes(e.key)) return; e.preventDefault(); if (e.key === 'Escape') { unpick(); stage.aim(null); at = -1; return; }
  const list = pick ? drops : [...stage.things.keys(), 'door', 'fan'], d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { at = (at + d + list.length) % list.length; const n = list[at]; if (pick) stage.aim(n); else stage.mark(stage.things.get(n)?.home ?? [PLACES[n][0], 0.1, PLACES[n][2] + 0.4], 0.75); return; }
  if (at < 0) return; const n = list[at]; at = -1; if (pick) { const p = pick; unpick(); stage.aim(null); put(p, n); } else if (stage.things.has(n)) { pick = stage.things.get(n); name(n); } else { stage.mark(null); touch(n); }
});

// ---------------------------------------------------------------- a round
const roomFor = (out, r) => new Set([...out, r].flatMap(thingsOf).filter((n) => ON_TABLE.has(n))).size <= 5; // places on the table
/** Fresh and shaky requests first, easy before hard, and pairs that share a noun together when there is room. */
function choose() {
  const only = ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).get('ask')?.split(','); if (only) return REQUESTS.filter((r) => only.includes(r.id) && clips[r.id]?.length); // for testing
  const can = REQUESTS.filter((r) => clips[r.id]?.length), level = path.level, score = (r) => { const k = known[r.id]; return (k ? 2 + k.clean * 2 - Math.min(3, (Date.now() - k.at) / 864e5) : r.ease) + Math.random() * 0.9; };
  const order = can.filter((r) => r.ease <= level + 1 || known[r.id]).sort((a, b) => score(a) - score(b)), out = [];
  for (const r of order) { if (out.length >= N) break; if (out.includes(r) || !roomFor(out, r)) continue; out.push(r); const mate = r.pair && level > 1 && out.length < N && order.find((q) => q.pair === r.pair && !out.includes(q) && roomFor(out, q)); if (mate) out.push(mate); }
  return out.sort((a, b) => a.ease - b.ease);
}
async function round() {
  strip?.el?.remove(); shell.progressEl.replaceChildren(); const set = choose(), need = new Set(set.flatMap(thingsOf)); total = set.length * 2; done = 0; log = [];
  // a few things nobody asks for, so nothing is found by elimination
  for (const n of shuffle(['key', 'book', 'mat', 'cloth', 'spoon', 'cup', 'bread', 'fish', 'nuts', 'leaf'])) if (need.size < (path.level === 1 ? 5 : 7) && (!ON_TABLE.has(n) || [...need].filter((q) => ON_TABLE.has(q)).length < 4)) need.add(n); stage.set(shuffle([...need]));
  strip = progressStrip(shell, set.length, '🏠'); audio.preload(set.flatMap((r) => clips[r.id].map((v) => clip(r, v)))); await sleep(350); const first = {};
  for (const r of set) { const v = clips[r.id][Math.floor(Math.random() * clips[r.id].length)]; first[r.id] = v; await turn(r, { voice: v, teach: !known[r.id] }); await sleep(200); }
  let order = shuffle(set); if (order[0] === set.at(-1) && order.length > 1) order.push(order.shift()); // not the one just done
  for (const r of order) { const v = clips[r.id].find((q) => q !== first[r.id]) ?? first[r.id], clean = await turn(r, { voice: v, teach: false }); const k = (known[r.id] ??= { clean: 0 }); k.clean = clean ? k.clean + 1 : Math.max(0, k.clean - 1); k.at = Date.now(); keep(); if (clean) strip.add('⭐'); await sleep(200); }
  phase = 'done'; for (const p of ['gran', 'gramps', 'tot']) stage.joy(p); sfx.win(); await sleep(900); finale('<div style="font-size:64px">🏠</div>', round);
}
const shell = createShell({
  first: true,
  onStart: async () => { const [content, a] = await Promise.all([loadContent({ voices: 'any' }), fetch('audio/clips.json').then((r) => r.json())]); for (const w of content.words) if (!kit.has(w.display)) kit.set(w.display, w); for (const [id, vs] of Object.entries(a.clips)) clips[id] = vs; round(); },
  replay: async () => { if (phase === 'ask') await ask(); }, answerable: true,
  onIdle: () => { if (phase !== 'ask' || drag) { shell.armIdle(); return; } idle++; hush(); ask(); if (idle % 2 === 0 && !first.showing) show(); shell.armIdle(7000); },
}); let idle = 0;
shell.lock(); addEventListener('resize', stage.resize); let last = performance.now(), frames = 0;
requestAnimationFrame(function frame(t) { const dt = Math.min(0.05, Math.max(0.001, (t - last) / 1000)); last = t; stage.draw(dt); frames++; requestAnimationFrame(frame); });
window.__game = { stage, get phase() { return phase; }, get req() { return req; }, get asker() { return asker; }, get left() { return left; }, get done() { return done; }, get total() { return total; }, get frames() { return frames; }, get misses() { return misses; }, get log() { return log; }, place, PLACES, get info() { return stage.info; } };
