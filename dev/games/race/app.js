// Okada Race: a voice says a word, and lorries come up ahead, each with a picture on its side. Change lanes to catch the one the word means. It is the older children's
// Gate Rally: the same game, painted, with every picture from the same topic, two lorries and then three, and faster the longer a streak lasts.
// Whoever does nothing loses nothing: the lorries wait, and the word is said again.
// Where a recording is missing, the word stands on a road sign over the lorries instead (a whole round is heard, or a whole round is read).
//   ?set=…     a practice set (units/sets.js), words or whole sentences     ?class=22   what is known by then     ?read=1   read, though it could be heard
//   ?focus=…   the words (topics/, weekly/)      ?level=1..3   how much time there is      ?first=1   show me first (engine.js)
import { loadContent, createShell, audio, sfx, Queue, memory, progressStrip, confetti, finale, shuffle, pick, path, setPace, first, reducedMotion } from '../engine/engine.js';
import { canUse, foils } from './fit.js';
import { makeScene } from './scene.js';
import { cards, wayOf, setName } from '../units/load.js';
setPace(1);
const $ = (id) => document.getElementById(id), cv = $('c'), scene = makeScene(cv), calm = reducedMotion(), wait = (ms) => new Promise((r) => setTimeout(r, ms)), rnd = Math.random;
const S = { road: 0, v: 0, to: 0, clock: 0, bike: { lane: 1, hop: 0, tilt: 0 }, lorries: [] }; let lane = 1, turn = null, queue = null, strip = null, words = [], pool = [], streak = 0, best = 0, turns = 0, right = 0, phase = 'start', last = 0, read = false; const pics = new Map();
const pic = (w) => { if (!pics.has(w.id)) { const i = new Image(); i.src = w.image; pics.set(w.id, i); } return pics.get(w.id); }, tip = (t) => { $('tip').textContent = t; $('tip').classList.toggle('on', !!t); }, en = (w) => w.gloss.split(/[,;(]/)[0].replace(/ of any species/, '').replace(/^An? /, '').trim();
const name = (w, no) => { const n = $('name'); n.replaceChildren(Object.assign(document.createElement('b'), { lang: 'yo', textContent: w.display }), Object.assign(document.createElement('span'), { textContent: en(w) })); n.className = 'on' + (no ? ' no' : ''); }, unname = () => { $('name').className = ''; };
/** Seconds from when the lorries appear until the first could be caught. */
const sign = (w) => { const n = $('sign'); if (w) n.firstElementChild.textContent = w.display; n.classList.toggle('on', !!w); };
const time = () => (read ? 1.2 : 0) + [7, 6, 5.2][path.level - 1] - [.1, .32, .36][path.level - 1] * Math.min(streak, 8), speed = () => (calm ? 130 : 330 + 34 * Math.min(streak, 8));

// ---- the motor: low, and all but silent while anybody speaks, so that it never bends a word's tune
const motor = { start() { const c = audio.ctx; this.o = c.createOscillator(); this.f = c.createBiquadFilter(); this.g = c.createGain(); this.o.type = 'sawtooth'; this.f.type = 'lowpass'; this.f.frequency.value = 300; this.g.gain.value = 0; this.o.connect(this.f).connect(this.g).connect(audio.bus.sfx); this.o.start(); }, set(v, quiet) { if (!this.o) return; const t = audio.ctx.currentTime; this.o.frequency.setTargetAtTime(46 + v * .09, t, .1); this.g.gain.setTargetAtTime(phase !== 'ride' ? 0 : quiet ? .005 : .05, t, .07); } };
let talking = 0; const speak = async (w) => { if (read) return; talking++; try { await audio.play(w.audio); } finally { talking--; } }, horn = () => { sfx._tone(392, .12, 'square', .05); setTimeout(() => sfx._tone(392, .2, 'square', .05), 150); };

// ---- one word
async function next() {
  const w = queue.next(); if (!w || queue.finished) return end(); turns++; unname(); if (read) sign(w);
  const showing = first.ask(w.id, () => turn && !turn.over && turn.lorries.length ? scene.board(turn.lorries.find((o) => o.w === w)) : null); if (showing) queue.shown();
  const many = !showing && right >= 4 ? 3 : 2, others = shuffle(foils(w, pool)).slice(0, many - 1), lanes = shuffle([0, 1, 2]).slice(0, many), n = Math.floor(rnd() * 5), L = scene.L, far = Math.min(L.W - L.long - 4, L.nose + (L.wide ? L.W * .55 : L.W));
  shell.question(); const t = (turn = { w, t: 0, T: time() + (showing ? .8 : 0), picked: false, over: false, said: 0, from: Math.max(far, L.nose + 30), lorries: [] }); S.lorries = t.lorries = shuffle([w, ...others]).map((q, i) => ({ w: q, img: pic(q), lane: lanes[i], n: n + i, x: L.W + 30 })); t.answer = shell.decision({ options: many, by: 'meaning', targets: () => t.lorries.map(scene.board) });
  S.to = speed(); shell.unlock(); if (turns === 1) tip(matchMedia('(pointer: fine)').matches ? 'Click the lorry you want to catch, or press ↑ and ↓.' : 'Touch the lorry you want to catch.'); await speak(w); t.said = 1;
}
function choose(i) { if (!turn || turn.over || phase !== 'ride') return; i = Math.max(0, Math.min(2, i)); if (!turn.picked && !read && !shell.heard()) queue.lucky(); turn.picked = true; turn.held = false; tip(''); if (i !== lane) { lane = i; sfx.tap(); scene.puff(scene.L.bx - 20, scene.L.y(S.bike.lane), 5, ['#d9b48c', '#f0d9b8']); } }
/** The okada has come up behind the lorries. */
async function arrive(t) {
  t.over = true; sign(null); const got = t.lorries.find((o) => o.lane === lane), ok = got?.w === t.w, L = scene.L; if (got) t.answer(ok); first.end(ok); shell.lock(); audio.stop();
  if (ok) {
    right++; streak++; best = Math.max(best, streak); sfx.step(streak); horn(); const b = scene.board(got); confetti(b.x + b.w / 2, b.y + b.h / 2, 16); S.to = speed() * 1.5; S.bike.hopV = 260; name(t.w); for (const o of t.lorries) o.go = o === got ? 620 : -520;
    const clean = queue.done(); queue.remember(t.w.id, { kind: 'chosen', choices: t.lorries.length }); if (clean) strip.add(`<img src="${t.w.image}" alt="">`); await speak(t.w); await wait(read ? 1300 : 260);
  } else { // between the lorries, or behind the wrong one
    streak = 0; queue.miss(); queue.done(); queue.remember(t.w.id, { kind: 'chosen', choices: t.lorries.length }); S.to = 110; S.v *= .4; sfx.bump(); scene.puff(L.bx + 20, L.y(lane) - 10, 14, ['#8b7b70', '#b9a79a']); const good = t.lorries.find((o) => o.w === t.w);
    for (const o of t.lorries) if (o !== good) o.fade = 1; good.up = 1; good.hop = true; if (got) { name(got.w, true); await speak(got.w); await wait(read ? 1500 : 180); } name(t.w); await speak(t.w); await wait(read ? 1700 : 420); for (const o of t.lorries) o.go = 620;
  }
  await wait(ok ? 200 : 350); if (phase === 'ride') next();
}
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; S.clock += dt * 1000; S.v += (S.to - S.v) * (1 - Math.exp(-dt / .4)); S.road += S.v * dt; const B = S.bike, L = scene.L, d = lane - B.lane; B.lane += d * (1 - Math.exp(-dt * 11)); B.tilt = calm ? 0 : d * .09; if (B.hopV || B.hop > 0) { B.hop += (B.hopV || 0) * dt; B.hopV = (B.hopV || 0) - 1100 * dt; if (B.hop <= 0) B.hop = B.hopV = 0; }
  const t = turn; if (t) {
    if (!t.over) { // they come into sight at once, keep a distance while the word is said, and are caught up when the time is over
      if (!t.held) t.t += dt; const u = Math.min(1, t.t / t.T), come = 1 - (1 - Math.min(1, t.t / .7)) ** 3, near = u < .15 ? 0 : (u - .15) / .85; for (const o of t.lorries) o.x = L.W + 30 + (t.from - L.W - 30) * come + (L.nose - 4 - t.from) * near ** 1.5;
      if (!t.picked && u > .82 && !t.held) { t.held = true; t.again = 0; } if (t.held) { t.again -= dt; S.to = 200; if (t.again <= 0 && !talking) { t.again = 4; tip('Which lorry? Touch it.'); speak(t.w); if (read) { $('sign').classList.remove('nod'); void $('sign').offsetWidth; $('sign').classList.add('nod'); } } } else if (t.picked) S.to = speed(); if (t.said && u > .5 && t.said < 2 && !t.picked && !t.held) { t.said = 2; speak(t.w); }
      if (u >= 1 && t.picked && Math.abs(d) < .2) arrive(t);
    } else for (const o of t.lorries) { if (o.go) o.x += (o.go += o.go * dt * .8) * dt; if (o.fade) o.alpha = Math.max(.3, (o.alpha ?? 1) - dt * 3); if (o.hop) o.up = calm ? 0 : Math.abs(Math.sin(now / 130)) * 9; } }
  motor.set(S.v, talking > 0); scene.draw(S, dt);
}
// ---- the round
function start() {
  if (set) { words = memory.order(set.items).slice(0, 10); pool = set.items; } else {
  const all = content.words.filter(canUse), asked = [...path.focus, ...path.review], mine = all.filter((w) => asked.includes(w.id)), kind = pick(['animal', 'food']), base = mine.length >= 3 ? mine : all.filter((w) => w.category === kind && w.imageSource === 'approved'); pool = base;
  words = mine.length >= 3 ? path.choose(mine, 12, []) : memory.order(base).slice(0, 8); } read = wayOf(pool) === 'read'; document.body.classList.toggle('read', read); if (read && set) document.fonts.load('700 30px Andika', 'ẹ́'); for (const w of [...words, ...pool.slice(0, 30)]) pic(w); if (!read) audio.preload(words.map((w) => w.audio)); queue = new Queue(shuffle(words)); strip = progressStrip(shell, words.length, '⭐'); streak = best = turns = right = 0; lane = 1; phase = 'ride'; next();
}
function end() {
  phase = 'end'; turn = null; S.lorries = []; S.to = 60; unname(); sign(null); tip(''); const f = finale(`<p class="race-score">Longest run: <b>${best}</b> in a row</p><div class="tiles">${words.map((w, i) => `<button type="button" data-i="${i}"><img src="${w.image}" alt=""><span lang="yo">${w.display}</span><small>${en(w)}</small></button>`).join('')}</div>`, start, { score: best }); f.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { audio.stop(); const a = words[+b.dataset.i].audio; if (a) audio.play(a); }; });
}
let content = null, set = null; const shell = createShell({ first: true, onStart: async () => { document.querySelector('.how-card')?.remove(); motor.start(); set = await cards(); if (!set) content = await loadContent({ voices: 'any' }); start(); }, replay: async () => { if (turn && !turn.over) await speak(turn.w); }, answerable: true, onIdle: () => {} });
document.body.append(Object.assign(document.createElement('div'), { className: 'how-card', innerHTML: `<h1>Okada Race</h1><p>${setName ? 'Read the road sign, or listen. Then catch the lorry with that picture on its side.' : 'A voice says a word. Catch the lorry with that picture on its side.'}</p>` }));
// ---- the hand
cv.addEventListener('pointerdown', (e) => { e.preventDefault(); const L = scene.L; if (e.clientY > L.top - L.lane * .4) choose(Math.floor((e.clientY - L.top) / L.lane)); });
addEventListener('keydown', (e) => { const d = { ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1 }[e.code]; if (d && phase === 'ride') { e.preventDefault(); choose(lane + d); } else if ((e.key === ' ' || e.key === 'Enter') && turn && phase === 'ride' && !e.target.closest?.('button')) choose(lane); });
addEventListener('resize', () => scene.layout()); scene.layout(); S.to = 90; requestAnimationFrame(frame);
window.__game = { get phase() { return phase; }, get turn() { return turn; }, get lane() { return lane; }, get words() { return words.map((w) => w.id); }, get clean() { return queue?.clean; }, get streak() { return streak; }, get read() { return read; }, choose, scene, S };
