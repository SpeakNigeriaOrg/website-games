// Okada Race: a voice says a word, and lorries come up ahead, each with something in the back. Change lanes to catch the one the word means.
// The load is always the thing itself, standing in the back: painted (loads.js) or a cut-out painting (cuts.js). A word with neither is left out. It is the older children's
// Gate Rally: the same game, painted, with every picture from the same topic, two lorries and then three, and faster the longer a streak lasts.
// It is driven: → (or the pedal) picks up speed for as long as it is held, up to about four times the speed of the traffic; let go and the okada rolls on and slows by itself; ← brakes. The speed stays from one
// word to the next. Only speed brings the lorries nearer, and in an empty lane the okada overtakes them all: then they are met again further on, with the same word. Coming up behind a lorry is the answer, whether or not the lane was changed for it.
// Every lorry has its own place and its own pace, so they creep past one another; an okada in an empty lane with no hand on the speed keeps up with them.
// Whoever does nothing loses nothing: a rider who has touched nothing for a whole turn is only held up behind the wrong lorry, and the word is said again.
// Where a recording is missing, the word stands on a road sign over the lorries instead (a whole round is heard, or a whole round is read).
// Speed pays, but only behind the right lorry: from 45 km/h its load flies up, from 68 it turns over in the air, from 91 the lorry jumps too. That is one, two or three stars for the word. The stars of a round earn a blue okada and then a
// green one, and the next round is ridden on it. The wrong lorry gives nothing for speed.
//   ?set=…     a practice set (units/sets.js), words or whole sentences     ?class=22   what is known by then     ?read=1   read, though it could be heard
//   ?focus=…   the words (topics/, weekly/)      ?level=1..3   how much time there is      ?first=1   show me first (engine.js)
import { loadLines, askFor, showLine } from '../engine/lines.js';
import { loadContent, createShell, audio, sfx, Queue, memory, progressStrip, confetti, finale, shuffle, pick, path, setPace, first, reducedMotion } from '../engine/engine.js';
import { canUse, foils } from './fit.js';
import { makeScene } from './scene.js';
import { CUTS } from './cuts.js';
import { media } from '../engine/media.js';
import { cards, wayOf, setName } from '../units/load.js';
setPace(1);
const $ = (id) => document.getElementById(id), cv = $('c'), scene = makeScene(cv), calm = reducedMotion(), wait = (ms) => new Promise((r) => setTimeout(r, ms)), rnd = Math.random;
const S = { road: 0, v: 0, to: 0, clock: 0, bike: { lane: 1, hop: 0, tilt: 0, dx: 0 }, lorries: [] }; let lane = 1, gas = 0, turn = null, queue = null, strip = null, words = [], pool = [], streak = 0, best = 0, stars = new Map(), top = null, freeze = 0, turns = 0, right = 0, phase = 'start', last = 0, read = false; const pics = new Map(), hasLoad = (w) => !!globalThis.ROADBRUSH?.has(w.id), cut = (w) => !hasLoad(w) && (set ? w.image : CUTS[w.id] ? media(new URL(`../slides/art/${CUTS[w.id]}.webp`, import.meta.url).href) : null), rides = (w) => hasLoad(w) || !!cut(w), face = (w) => (hasLoad(w) ? scene.picture(w.id) : cut(w));
const pic = (w) => { if (!pics.has(w.id)) { const i = new Image(); i.src = cut(w) || w.image; pics.set(w.id, i); } return pics.get(w.id); }, tip = (t) => { $('tip').textContent = t; $('tip').classList.toggle('on', !!t); }, en = (w) => w.gloss.split(/[,;(]/)[0].replace(/ of any species/, '').replace(/^An? /, '').trim();
const name = (w, no) => { const n = $('name'); n.replaceChildren(Object.assign(document.createElement('b'), { lang: 'yo', textContent: w.display }), Object.assign(document.createElement('span'), { textContent: en(w) })); n.className = 'on' + (no ? ' no' : ''); }, unname = () => { $('name').className = ''; };
/** Seconds from when the lorries appear until the first could be caught. */
const sign = (w) => { const n = $('sign'); if (w) n.firstElementChild.textContent = w.display; n.classList.toggle('on', !!w); };
const time = () => (read ? 1.2 : 0) + [7, 6, 5.2][path.level - 1] - [.1, .32, .36][path.level - 1] * Math.min(streak, 8), speed = () => (calm ? 130 : 300 + 16 * Math.min(streak, 8)), TOP = calm ? 420 : 1300; // speed: what the traffic does; TOP: what the okada can do

// ---- speed pays
const HARD = [500, 750, 1000].map((v) => (calm ? 130 + (v - 300) * .29 : v)), BIKES = ['red', 'blue', 'green'], NEED = [0, .35, .7], GARAGE = 'race-okada-v1', kmh = (v) => Math.round(v / 11), hard = (v) => HARD.filter((q) => v >= q).length;
let garage = { bike: 0, top: 0 }; try { garage = { ...garage, ...JSON.parse(localStorage.getItem(GARAGE) ?? '{}') }; } catch {} const total = () => [...stars.values()].reduce((a, n) => a + n, 0);
function smash(o, w, v) {
  const n = hard(v), L = scene.L; if (!top || v > top.v) top = { v, w }; stars.set(w.id, Math.max(stars.get(w.id) ?? 0, n)); const h = $('hit'); h.innerHTML = `<b>${kmh(v)}</b> km/h${n ? `<span aria-label="${n} of 3 stars">${'⭐'.repeat(n)}</span>` : ''}`; h.style.left = `${Math.max(8, Math.min(L.W - 190, L.nose - 30))}px`; h.style.top = `${L.y(lane) - (innerHeight <= 480 ? 10 : 30)}px`; h.className = ''; void h.offsetWidth; h.className = `on n${n}`; clearTimeout(smash.t); smash.t = setTimeout(() => { h.className = ''; }, 1500);
  if (!n) { if (turns < 5 && !calm) setTimeout(() => { if (phase === 'ride' && !gas && right < 4) tip('Ride faster into it, and the load flies up.'); }, 1500); return 0; }
  scene.hit(L.nose + 8, L.y(lane) - L.board * .45, n, calm); sfx._noise(.12 + n * .09, .1 + n * .05, 900 - n * 180, .8); sfx._tone(150 - n * 22, .16 + n * .06, 'square', .05 + n * .02, .5); if (n === 3) for (const [i, f] of [659, 880, 1175].entries()) setTimeout(() => sfx._tone(f, .14, 'triangle', .1), 180 + i * 90);
  if (!calm) { const T = [.5, .8, 1.05][n - 1]; o.air = { t: 0, T, h: Math.min(L.board * [.45, 1.1, 1.7][n - 1], Math.max(L.board * .4, L.y(lane) - L.board * 1.9 - (innerHeight <= 480 ? 100 : 150))), /* it stays below the card with the word */ turns: n - 1, jump: n === 3 ? 26 : n === 2 ? 9 : 0 }; S.shake = [0, .35, .8][n - 1]; if (n === 3) freeze = .09; try { navigator.vibrate?.(n * 25); } catch {} } return n;
}

// ---- the motor: low, and all but silent while anybody speaks, so that it never bends a word's tune
const motor = { start() { const c = audio.ctx; this.o = c.createOscillator(); this.f = c.createBiquadFilter(); this.g = c.createGain(); this.o.type = 'sawtooth'; this.f.type = 'lowpass'; this.f.frequency.value = 300; this.g.gain.value = 0; this.o.connect(this.f).connect(this.g).connect(audio.bus.sfx); this.o.start(); }, set(v, quiet) { if (!this.o) return; const t = audio.ctx.currentTime; /* three gears: the tone climbs, drops and climbs again */ const q = [0, 460, 820, 9999], i = v < 460 ? 0 : v < 820 ? 1 : 2; this.o.frequency.setTargetAtTime(48 + i * 9 + (v - q[i]) * .11, t, .06); this.g.gain.setTargetAtTime(phase !== 'ride' ? 0 : quiet ? .005 : gas > 0 ? .075 : .045, t, .07); } };
let talking = 0; const speak = async (w, ask = null) => { if (read) return; talking++; try { await audio.play(ask?.url ?? w.audio); } finally { talking--; } }, horn = () => { sfx._tone(392, .12, 'square', .05); setTimeout(() => sfx._tone(392, .2, 'square', .05), 150); };

// ---- one word
async function next() {
  const w = queue.next(); if (!w || queue.finished) return end(); turns++; unname(); if (read) sign(w);
  const showing = first.ask(w.id, () => turn && !turn.over && turn.lorries.length ? scene.board(turn.lorries.find((o) => o.w === w)) : null); if (showing) queue.shown();
  const many = !showing && right >= 4 ? 3 : 2, others = shuffle(foils(w, pool)).slice(0, many - 1), n = Math.floor(rnd() * 5), was = turn;
  let lanes; do lanes = shuffle([0, 1, 2]).slice(0, many); while (was && !was.moved && lanes[0] === lane); // staying put is never right twice running
  const spots = shuffle([0, .5, 1]).slice(0, many); // where in the crowd each drives: no two level
  const ask = set || read ? null : askFor(w, others); if (ask?.sentence) audio.preload([ask.url]); // a sentence takes longer to hear than a word, so the road is longer
  shell.question(); const t = (turn = { w, ask, t: 0, T: time() + (showing ? .8 : 0) + (ask?.sentence ? Math.max(0, ask.s - .7) : 0), moved: false, driver: !!was?.moved, over: false, said: 0, G: null, settle: 0, lorries: [] }); S.lorries = t.lorries = [w, ...others].map((q, i) => ({ w: q, cut: !hasLoad(q), img: pic(q), lane: lanes[i], n: n + i, x: scene.L.W + 30, spot: Math.max(0, Math.min(1, spots[i] + (rnd() - .5) * .36)), sway: [.5 + rnd() * .5, .7 + rnd() * .8, rnd() * 6.3], late: rnd() * .35, zip: .8 + rnd() * .5 })); t.answer = shell.decision({ options: many, by: 'meaning', targets: () => t.lorries.map(scene.board) });
  S.to = speed(); shell.unlock(); if (turns === 1) tip(matchMedia('(pointer: fine)').matches ? 'Get behind the right lorry. ↑ ↓ change lanes, → faster, ← slower.' : 'Touch a lane to ride there. Get behind the right lorry.'); await speak(w, ask); t.said = 1; t.heardAt = t.t;
}
/** A hand on the controls: from now on this rider is driving, and what the okada comes up behind counts. */
function touch() { const t = turn; if (!t || t.over || phase !== 'ride') return false; t.moved = true; if (t.held) { t.held = false; tip(''); } return true; }
function choose(i) { if (phase !== 'ride' || !turn) return; touch(); /* the okada can be ridden between two words too; it decides nothing then */ i = Math.max(0, Math.min(2, i)); if (!turn.over) tip(''); if (i !== lane) { lane = i; turn.settle = 0; sfx.tap(); scene.puff(scene.L.bx - 20, scene.L.y(S.bike.lane), 5, ['#d9b48c', '#f0d9b8']); } }
/** 1 faster, -1 slower, 0 neither. */
function pedal(q) { if (q === gas) return; gas = q; if (q && phase === 'ride') { touch(); const L = scene.L; scene.puff(L.bx - (q > 0 ? 26 : -8), L.y(S.bike.lane) - 4, 6, ['#d9b48c', '#f0d9b8']); } for (const [id, v] of [['slow', -1], ['fast', 1]]) $(id).classList.toggle('on', gas === v); }
/** The okada has come up behind the lorries. */
async function arrive(t) {
  t.over = true; tip(''); sign(null); const got = t.lorries.find((o) => o.lane === lane), ok = got?.w === t.w, L = scene.L; t.answer(ok); first.end(ok); shell.lock(); audio.stop();
  if (ok) {
    right++; streak++; best = Math.max(best, streak); sfx.step(streak); horn(); const b = scene.board(got); confetti(b.x + b.w / 2, b.y + b.h / 2, 16); const force = smash(got, t.w, S.v); S.v += calm ? 30 : 170; S.bike.hopV = 260; if (!t.ask?.sentence) name(t.w); got.cheer = 1; for (const o of t.lorries) o.go = (o === got ? [620, 420, 200, 130][calm ? 0 : force] : -520) * o.zip;
    const clean = queue.done(); queue.remember(t.w.id, { kind: 'chosen', choices: t.lorries.length }); if (clean) strip.add(`<img src="${face(t.w)}" alt="">`); showLine(t.ask, 3200); await speak(t.w); await wait(read ? 1300 : t.ask?.sentence ? 1300 : 260);
  } else { // behind the wrong one
    streak = 0; queue.miss(); queue.done(); queue.remember(t.w.id, { kind: 'chosen', choices: t.lorries.length }); S.to = 110; S.v *= .4; sfx.bump(); scene.puff(L.bx + 20, L.y(lane) - 10, 14, ['#8b7b70', '#b9a79a']); const good = t.lorries.find((o) => o.w === t.w);
    for (const o of t.lorries) if (o !== good) o.fade = 1; good.up = 1; good.hop = true; if (got) { name(got.w, true); await speak(got.w); await wait(read ? 1500 : 180); } name(t.w); await speak(t.w); await wait(read ? 1700 : 420); for (const o of t.lorries) o.go = 620 * o.zip;
  }
  await wait(ok ? 200 : 350); if (phase === 'ride') next();
}
/** The traffic while nothing is decided. A lorry is at nose + G + its own place: G is how far the okada is behind them all, and only the okada's speed changes it.
 *  Gives back the lane the okada can be in now: it does not ride through a lorry, it drops back until there is room behind it. */
function road(t, dt, now) {
  const L = scene.L, B = S.bike, at = Math.round(B.lane), span = L.span, room = L.most - L.nose - span * 1.28; if (t.G === null) t.G = room; t.t += dt;
  for (const o of t.lorries) o.s = span * (o.spot + .28 * (calm ? .4 : 1) * o.sway[0] * Math.sin(t.t * o.sway[1] + o.sway[2])) ; const gap = (o) => t.G + o.s, mine = t.lorries.find((o) => o.lane === lane), least = -Math.max(...t.lorries.map((o) => o.s));
  const over = S.v - speed(), by = Math.max(.55, Math.min(1.15, L.W / 900)); /* how much faster than the traffic, and how far that carries on a screen this wide */ const came = t.t > 1.05, pace = (room + span * .5) / (t.T - 1) * (t.moved ? 1.7 : 1), heard = t.said > 0;
  const way = t.lorries.filter((o) => o.lane !== at && (o.lane - at) * (lane - at) > 0 && Math.abs(o.lane - at) <= Math.abs(lane - at)), shut = way.some((o) => gap(o) < 12); // a lorry is beside the okada, where it wants to go
  let c = 0; if (came) { if (shut) c = -L.W * .9; else if (gas < 0) c = Math.min(-40, over * by * 1.3); else if (t.G < least - 1 && over < 60) c = -L.W * .3; /* half past them and out of speed: they draw ahead again */ else c = Math.max(over > 30 ? over * by : 0, mine && !t.held ? pace : 0); }
  const here = Math.abs(lane - B.lane) < .2, pass = t.moved && !(mine && here) && (gas > 0 && over > 60 || t.G < least - 1); // rolling on without the throttle does not carry it past them
  if (t.G > room) t.G = Math.max(room, t.G - Math.max(c, L.W * .9) * dt); /* met again further on */ else t.G = Math.min(room, t.G - c * dt);
  if (!pass) t.G = Math.max(t.G, least); if (mine && here) t.G = Math.max(t.G, -mine.s);
  if (t.G + Math.max(...t.lorries.map((o) => o.s)) < -L.nose - L.long - 20) { t.G = room + L.W; t.passed = (t.passed ?? 0) + 1; if (t.passed === 1) tip('You passed them all. Here they come again.'); if (!talking) speak(t.w, t.ask); }
  for (const o of t.lorries) { const u = Math.max(0, Math.min(1, (t.t - o.late) / .7)); o.x = L.W + 30 + (L.nose + t.G + o.s - L.W - 30) * (1 - (1 - u) ** 3); }
  t.settle = here ? t.settle + dt : 0; const close = mine && here && came && gap(mine) <= 3;
  if (gas) t.moved = true;
  if (close && t.settle > .22 && heard) { if (mine.w === t.w || t.moved || t.driver) { if (!t.moved && !t.driver || !read && t.t - t.heardAt < .3) queue.lucky(); /* there before the word could be understood */ arrive(t); } else if (!t.held) { t.held = true; t.again = 0; queue.lucky(); } }
  else if (!mine && !t.moved && !t.held && t.t > t.T && heard) { t.held = true; t.again = 0; }
  if (t.held) { t.again -= dt; if (t.again <= 0 && !talking) { t.again = 4.5; tip('Which lorry? Get behind it.'); speak(t.w); if (read) { $('sign').classList.remove('nod'); void $('sign').offsetWidth; $('sign').classList.add('nod'); } } }
  else if (t.said === 1 && t.t > t.T * .6) { t.said = 2; if (!talking) speak(t.w); }
  if (!t.over) S.to = speed() * (t.held || close ? .8 : 1); return shut ? B.lane + Math.sign(lane - B.lane) * .05 : lane;
}
let shown = -1; const dial = (v) => { const n = Math.round(v / 11); if (n === shown) return; shown = n; $('dial').firstElementChild.textContent = n; $('dial').style.setProperty('--turn', Math.min(1, v / 1300)); };
function frame(now) {
  requestAnimationFrame(frame); let dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (freeze > 0) { freeze -= dt; dt *= .04; } if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 2.4); S.clock += dt * 1000; S.v = gas > 0 ? S.v + (calm ? 200 : 820) * Math.max(0, 1 - (S.v / TOP) ** 1.6) * dt : gas < 0 ? Math.max(70, S.v - (calm ? 300 : 1050) * dt) : S.v + (S.to - S.v) * (1 - Math.exp(-dt / (S.v > S.to ? 1.5 : .4))); S.gas = gas; dial(S.v); S.road += S.v * dt; const B = S.bike, L = scene.L, t = turn, aim = t && !t.over ? road(t, dt, now) : lane, d = aim - B.lane; B.lane += d * (1 - Math.exp(-dt * 11)); B.lean = (B.lean ?? 0) + (gas - (B.lean ?? 0)) * (1 - Math.exp(-dt * 7)); B.tilt = calm ? 0 : d * .09 - B.lean * .045; if (B.hopV || B.hop > 0) { B.hop += (B.hopV || 0) * dt; B.hopV = (B.hopV || 0) - 1100 * dt; if (B.hop <= 0) B.hop = B.hopV = 0; }
  if (t?.over) for (const o of t.lorries) { if (o.air) { const a = o.air, q = Math.min(1, (a.t += dt) / a.T); o.glad = 4 * q * (1 - q) * a.h; o.spin = a.turns * Math.PI * 2 * q; o.up = Math.max(0, Math.sin(Math.min(1, q * 2) * Math.PI)) * a.jump; if (q === 1) { o.air = null; o.spin = o.up = 0; o.go = Math.max(o.go, 620); sfx.soft?.(); scene.puff(o.x + scene.L.board * .5, scene.L.y(o.lane) - 8, 8, ['#d9b48c', '#f0d9b8']); } } else if (o.cheer && !calm) o.glad = Math.abs(Math.sin(now / 95)) * L.board * .16; if (o.go) o.x += (o.go += o.go * dt * .8) * dt; if (o.fade) o.alpha = Math.max(.3, (o.alpha ?? 1) - dt * 3); if (o.hop) o.up = calm ? 0 : Math.abs(Math.sin(now / 130)) * 9; }
  motor.set(S.v, talking > 0); scene.draw(S, dt);
}
// ---- the round
function start() {
  if (set) { words = memory.order(set.items).slice(0, 10); pool = set.items; } else {
  const all = content.words.filter((w) => canUse(w) && rides(w)), asked = [...path.focus, ...path.review], mine = all.filter((w) => asked.includes(w.id)), kind = pick(['animal', 'food']), base = mine.length >= 3 ? mine : all.filter((w) => w.category === kind && hasLoad(w)); pool = base;
  words = mine.length >= 3 ? path.choose(mine, 12, []) : memory.order(base).slice(0, 8); } read = wayOf(pool) === 'read'; document.body.classList.toggle('read', read); if (read && set) document.fonts.load('700 30px Andika', 'ẹ́'); for (const w of [...words, ...pool.slice(0, 30)]) pic(w); if (!read) audio.preload(words.map((w) => w.audio)); queue = new Queue(shuffle(words)); strip = progressStrip(shell, words.length, '⭐'); streak = best = turns = right = 0; stars = new Map(); top = null; scene.ride(BIKES[garage.bike]); lane = 1; phase = 'ride'; document.body.classList.add('riding'); next();
}
function end() {
  phase = 'end'; turn = null; pedal(0); document.body.classList.remove('riding'); S.lorries = []; S.to = 60; unname(); sign(null); tip(''); const most = words.length * 3, got = total(), rank = NEED.filter((q) => got >= Math.ceil(q * most)).length - 1, won = rank > garage.bike, record = top && garage.top && top.v > garage.top, before = garage.top; garage = { bike: Math.max(rank, garage.bike), top: Math.max(garage.top, top?.v ?? 0) }; try { localStorage.setItem(GARAGE, JSON.stringify(garage)); } catch {}
  const more = garage.bike < 2 ? Math.ceil(NEED[garage.bike + 1] * most) : 0, colour = BIKES[garage.bike], prize = `<div class="race-prize${won ? ' won' : ''}"><img src="${scene.photo(colour)}" alt="Your ${colour} okada"><div><p class="race-stars">⭐ <b>${got}</b> of ${most}</p><p>${won ? `You have won the ${colour} okada! You ride it from now on.` : more ? `With ${more} speed stars you win the ${BIKES[garage.bike + 1]} okada.` : 'You have the best okada there is.'}</p></div></div>${top ? `<div class="race-top"><img src="${face(top.w)}" alt=""><p>Hardest hit: <b>${kmh(top.v)} km/h</b><br><span lang="yo">${top.w.display}</span>${record ? ` · your record was ${kmh(before)}` : ''}</p></div>` : ''}`;
  const f = finale(`${prize}<p class="race-score">Longest run: <b>${best}</b> in a row</p><div class="tiles">${words.map((w, i) => `<button type="button" data-i="${i}"><img src="${face(w)}" alt=""><span lang="yo">${w.display}</span><small>${en(w)}</small></button>`).join('')}</div>`, start, { score: best }); f.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { audio.stop(); const a = words[+b.dataset.i].audio; if (a) audio.play(a); }; });
}
let content = null, set = null; const shell = createShell({ first: true, onStart: async () => { document.querySelector('.how-card')?.remove(); motor.start(); set = await cards(); if (!set) { content = await loadContent({ voices: 'any' }); await loadLines(); } start(); }, replay: async () => { if (turn && !turn.over) await speak(turn.w, turn.ask); }, answerable: true, onIdle: () => {} });
document.body.append(Object.assign(document.createElement('div'), { className: 'how-card', innerHTML: `<h1>Okada Race</h1><p>${setName ? 'Read the road sign, or listen. Then catch the lorry with that on it.' : 'A voice says a word. Catch the lorry that is carrying it.'}</p>` }));
// ---- the hand
let finger = null; const laneAt = (e) => { const L = scene.L; return e.clientY > L.top - L.lane * .4 && e.clientY < L.low + 6 ? Math.max(0, Math.min(2, Math.floor((e.clientY - L.top) / L.lane))) : null; };
cv.addEventListener('pointerdown', (e) => { e.preventDefault(); const i = laneAt(e); if (i === null) return; finger = e.pointerId; choose(i); });
cv.addEventListener('pointermove', (e) => { if (e.pointerId !== finger) return; const i = laneAt(e); if (i !== null && i !== lane) choose(i); });
for (const q of ['pointerup', 'pointercancel']) addEventListener(q, (e) => { if (e.pointerId === finger) finger = null; });
for (const [id, v] of [['slow', -1], ['fast', 1]]) { const b = $(id), off = () => { if (gas === v) pedal(0); }; b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} pedal(v); }); for (const q of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) b.addEventListener(q, off); b.addEventListener('contextmenu', (e) => e.preventDefault());
  b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); pedal(v); } }); b.addEventListener('keyup', off); }
const GAS = { ArrowRight: 1, KeyD: 1, ArrowLeft: -1, KeyA: -1 }, LANE = { ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1 };
addEventListener('keydown', (e) => { if (phase !== 'ride') return; if (GAS[e.code]) { e.preventDefault(); pedal(GAS[e.code]); } else if (LANE[e.code]) { e.preventDefault(); if (!e.repeat) choose(lane + LANE[e.code]); } });
addEventListener('keyup', (e) => { if (GAS[e.code] === gas) pedal(0); }); addEventListener('blur', () => pedal(0));
addEventListener('resize', () => scene.layout()); scene.layout(); S.to = 90; requestAnimationFrame(frame);
window.__game = { get phase() { return phase; }, get turn() { return turn; }, get lane() { return lane; }, get words() { return words.map((w) => w.id); }, get clean() { return queue?.clean; }, get streak() { return streak; }, get stars() { return Object.fromEntries(stars); }, get garage() { return garage; }, get read() { return read; }, choose, pedal, scene, S };
