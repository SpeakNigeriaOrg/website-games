// Gate Rally: drive up the road and steer through the gate that matches the word.
// The two choices hang over the road as big cards from the moment the word plays (left, then right, each has its
// turn, glowing); the gates that carry the same choices come up from the horizon. The child taps or swipes left or
// right to change lane at any time, as often as they like: the lane the kart is in when the gates arrive is the answer.
// The world always moves fast (world.js). The gates start as far away as the prompt and the choosing time need, so
// the child has the same time to choose at any speed. Once a child has chosen and kept a lane, the kart sprints:
// being sure is rewarded with speed (never at level 1, a first meeting).
// Every pair starts between the lanes; with no choice the kart drives straight between the gates, a gentle miss (no
// coin, the item returns later), so doing nothing never wins. After two such pairs in a row nobody is playing: the next
// pair says its word once and its gates wait over the horizon, without a word more, until the road is touched. After any miss the kart loses speed but drives on, and
// the right card glows and says its syllable (in pictures mode, the word), then the word plays again: never a bare "no".
//   Syllables mode (hearing): the word, then each gate says a syllable; one of them is in the word.
//   Pictures mode (understanding): the gates carry two pictures; the word names one. The gates glow in
//   turn but do not speak, or the child could match sound to sound without knowing the word.
//   Sequence mode (building a word): the word plays and its picture hangs on a banner over the road; then one pair
//   of gates per syllable, in order. Each pair: the word, then one gate says the word's next syllable and the other
//   a foil. A right gate lights the next stone on the banner's line (the word built so far); after a miss the right
//   gate glows and speaks while the kart crawls on, and the same syllable's pair comes again, so the word is always
//   built in order. The last syllable passed: the word plays, the stones light in turn with their syllables, the
//   word again, and the track turns into a new scene for the next word. A word is clean only if every syllable was
//   right first time; a word with a miss comes back two words later.
// A lap is 8 clean gates (sequence: 4 clean words); a wrong gate skids gently and the word comes back two items later.
// From the learning path: straight into a lap with the step's words (no picker), syllables mode unless ?mode= names
// another; level 1 is a short, unhurried lap (4 gates; sequence: 3 two-syllable words). ?mode= also skips the picker
// outside the path.
import { loadLines, askFor, showLine, inSentences } from '../engine/lines.js';
import { setPace, loadContent, path, createShell, audio, sfx, Queue, memory, progressStrip, animate, confetti, ghost, finale, shuffle, pick, sleep, el, first } from '../engine/engine.js';
setPace(1); // timed by hand
import { fit, BAD, lookAlike, syllableWord, pictureWord, sequenceWord } from './fit.js';
import { createWorld, KY, ROAD, calm } from './world.js';

const LAP = path.pickLevel([4, 6, 8]);
const SEQ_LAP = path.pickLevel([3, 4, 4]), SEQ_MAX = path.pickLevel([2, 3, 4]); // sequence: words per lap, most syllables
const MODES = ['syllables', 'pictures', 'sequence'];
const ASKED = MODES.find((m) => m === new URLSearchParams(location.search).get('mode')) || null;
const READING = new URLSearchParams(location.search).has('read');
const $ = (id) => document.getElementById(id);
const road = $('road'), world = $('world'), kartWrap = $('kartWrap'), kart = $('kart'), cards = $('cards');
const scene = createWorld($('lanes')), view = scene.view;
let W = 0, H = 0;
function resize() { W = road.clientWidth; H = road.clientHeight; scene.resize(); }
addEventListener('resize', resize);

// ---------------------------------------------------------------- motion
// Speeds in road units/s (the kart's distance from the camera is 1 unit). A streak raises the cruising speed.
const PACE = calm ? 0.45 : 1, PASS_Z = 1.0, SHOW_Z = 14, EASE = 0.45; // EASE: seconds to settle to a new speed
const cruise = () => PACE * ((path.level === 1 ? 6.4 : path.level === 2 ? 7.4 : 8.2) + (path.level === 1 ? 0.3 : 0.5) * Math.min(streak, 6));
const KICK = PACE * [1.5, 2.5, 4][path.level - 1]; // the younger children's race: it should feel like driving, not like being thrown forward (Okada Race is the fast one)
const motion = { s: 0, v: 0, target: 0, last: 0, shake: 0, zoom: 0 };
const LANE = { left: -ROAD / 2, right: ROAD / 2 };
const drive = { x: 0, vx: 0, to: 0 }; // the kart across the road: a spring, so it answers at once and leans as it goes

function frame(t) {
  const dt = Math.min(0.05, (t - (motion.last || t)) / 1000);
  motion.last = t;
  // sure of the lane: held for a moment after the prompt, away from a first meeting
  const sure = pair && !pair.held && phase === 'choose' && pair.lane && path.level > 1 && t - pair.steeredAt > (path.only ? 280 : 600);
  if (sure) pair.answer(pair.gates.find((g) => g.side === pair.lane).opt.right); // decided: until the gates come there is nothing more to choose
  motion.v += (motion.target * (sure ? (path.only ? 2 : path.level === 3 ? 1.35 : 1.15) : 1) - motion.v) * (1 - Math.exp(-dt / EASE));
  motion.s += motion.v * dt;
  // a replay holds the gates off until it has been heard; the road keeps coming
  if (pair?.held) pair.g += motion.v * dt;

  drive.vx += ((drive.to - drive.x) * 260 - drive.vx * 25) * dt;
  drive.x += drive.vx * dt;
  view.s = motion.s; view.v = motion.v; view.cam = drive.x * 0.4;
  scene.draw(dt);
  placeGates();

  motion.shake = Math.max(0, motion.shake - dt * 2.2);
  motion.zoom += ((calm ? 0 : Math.min(1, Math.max(0, (motion.v - 10) / 10))) - motion.zoom) * Math.min(1, dt * 5);
  const j = calm ? 0 : motion.shake * motion.shake * 10, bob = Math.sin(t * 0.045) * Math.min(1, motion.v / 10);
  road.style.transform = `translate(${Math.sin(t * 0.09) * j}px, ${Math.cos(t * 0.11) * j}px) scale(${1 + 0.05 * motion.zoom})`;
  kartWrap.style.left = scene.X(drive.x, 1) * 100 + '%';
  kart.style.transform = `translateY(${bob}%) rotate(${Math.max(-14, Math.min(14, drive.vx * 8))}deg)`;
  engine.set(motion.v, talking > 0);
  if (motion.v > 13 * PACE && streak >= 3 && Math.random() < dt * 40) scene.burst(scene.X(drive.x, 1), KY, 1, ['#ffd23f', '#ff8a3c']);

  // the pair arrives: the lane the kart is in now is the answer (the child may change lanes until this moment)
  if (pair && (phase === 'prompt' || phase === 'choose') && gateZ() <= PASS_Z && !pair.arrived) {
    pair.arrived = true;
    arrive();
  }
  requestAnimationFrame(frame);
}

/** The motor: low and quiet, and all but silent while anyone speaks. Its pitch follows the speed, and a moving pitch
 * under a word would blur the word's tones, which is what the child is listening for. */
const engine = {
  start() {
    const c = audio.ctx; this.o = c.createOscillator(); this.f = c.createBiquadFilter(); this.g = c.createGain();
    this.o.type = 'sawtooth'; this.f.type = 'lowpass'; this.f.frequency.value = 260; this.g.gain.value = 0;
    this.o.connect(this.f).connect(this.g).connect(c.destination); this.o.start();
  },
  set(v, speech) {
    if (!this.o) return;
    const now = audio.ctx.currentTime;
    this.o.frequency.setTargetAtTime(38 + 4.2 * v, now, 0.08);
    this.g.gain.setTargetAtTime(phase === 'done' || phase === 'picker' ? 0 : speech ? 0.004 : 0.035, now, 0.06);
  },
};

// ---------------------------------------------------------------- gates
const WAVE = `<svg class="wave" viewBox="0 0 40 40" aria-hidden="true"><path d="M8 15h6l8-7v24l-8-7H8z" fill="#2b2118"/><path d="M27 13c3 4 3 10 0 14M31 9c5 6 5 16 0 22" stroke="#2b2118" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
const ARCH = `<svg viewBox="0 0 100 150" aria-hidden="true">
  <rect x="4" y="10" width="11" height="140" rx="4" fill="#3f7cd9" stroke="#2b2118" stroke-width="3"/>
  <rect x="85" y="10" width="11" height="140" rx="4" fill="#3f7cd9" stroke="#2b2118" stroke-width="3"/>
  <path d="M28 14V24M72 14V24" stroke="#2b2118" stroke-width="3"/>
  <rect x="0" y="0" width="100" height="16" rx="5" fill="#fff" stroke="#2b2118" stroke-width="3"/>
  <g fill="#2b2118">${Array.from({ length: 12 }, (_, i) => `<rect x="${2 + i * 8}" y="${i % 2 ? 1.5 : 8}" width="8" height="6.5"/>`).join('')}</g>
  <circle cx="9.5" cy="10" r="5" fill="#f2b33d" stroke="#2b2118" stroke-width="2"/><circle cx="90.5" cy="10" r="5" fill="#f2b33d" stroke="#2b2118" stroke-width="2"/>
</svg>`;

// Sequence mode's picker button: three gates in a row.
const SEQ_ICON = `<svg class="seq-icon" viewBox="0 0 120 50" aria-hidden="true">${[0, 40, 80].map((x, i) => `<g transform="translate(${x + 3} 6)">
  <rect x="0" y="4" width="5" height="40" rx="2" fill="#3f7cd9" stroke="#2b2118" stroke-width="2"/><rect x="29" y="4" width="5" height="40" rx="2" fill="#3f7cd9" stroke="#2b2118" stroke-width="2"/>
  <rect x="-2" y="0" width="38" height="8" rx="3" fill="#fff" stroke="#2b2118" stroke-width="2"/>
  <circle cx="17" cy="24" r="8" fill="${i < 2 ? '#ffd23f' : '#fff'}" stroke="#2b2118" stroke-width="2"/></g>`).join('')}</svg>`;

let pair = null; // { g: world position, gates: [{side, el, opt}], arrived }

/** One choice: its big card over the road (readable from the first moment, and what speaks), and its gate. */
function makeGate(side, opt) {
  const inner = mode === 'pictures' ? `<img src="${opt.image}" alt="">` : READING ? `<span class="label">${opt.text}</span>` : WAVE;
  const card = cards.appendChild(el('div', `choice ${side}`, inner));
  card.dataset.choice = side; card.__tap = () => steer(side); // keyboard: Left and Right steer
  const e = world.appendChild(el('div', 'gate', `${ARCH}<div class="panel">${inner}</div>`));
  return { side, el: e, card, opt };
}
function clearPair() { world.innerHTML = ''; cards.innerHTML = ''; pair = null; }

function placeGates() {
  if (!pair) return;
  const z = pair.g - motion.s;
  for (const gt of pair.gates) {
    if (z < 0.45 || z > SHOW_Z) { gt.el.style.visibility = 'hidden'; continue; }
    const w = (ROAD / z) * 0.94 * scene.U;
    Object.assign(gt.el.style, {
      visibility: 'visible', width: w + 'px', fontSize: Math.max(4, w / 22) + 'px', zIndex: z < PASS_Z ? 25 : 10,
      transform: `translate(${scene.X(LANE[gt.side], z) * W}px, ${scene.Y(z) * H}px) translate(-50%, -100%)`,
      opacity: Math.max(0, Math.min(1, (SHOW_Z - z) / 2, (z - 0.45) / 0.3)),
    });
    const label = gt.el.querySelector('.label'); if (label) label.style.fontSize = w / 5 + 'px';
  }
}
const gateZ = () => (pair ? pair.g - motion.s : Infinity);
const until = async (cond) => { while (!cond()) await sleep(40); };

// ---------------------------------------------------------------- content
const toneless = (s) => s.normalize('NFD').replace(/[̀́̄]/g, '').normalize('NFC').toLowerCase();
const VOWELS = /[aeiouẹọ]/;
function shape(s) { const t = toneless(s); const i = t.search(VOWELS); return { onset: i < 0 ? t : t.slice(0, i), vowel: i < 0 ? '' : t[i] }; }
let content, sylPool, lapWords = [];

const syllableWords = () => content.words.filter(syllableWord);
const pictureWords = () => content.words.filter(pictureWord);
const sequenceWords = () => content.words.filter((w) => sequenceWord(w) && w.syllables.length <= SEQ_MAX);

/** A foil for one of the word's syllables: a syllable not in the word, differing in onset and vowel. */
function foilFor(word, target) {
  const t = shape(target.text);
  const own = new Set(word.syllables.map((s) => toneless(s.text)));
  const far = sylPool.filter((s) => !own.has(toneless(s.text)) && shape(s.text).onset !== t.onset && shape(s.text).vowel !== t.vowel);
  return pick(far.length ? far : sylPool.filter((s) => !own.has(toneless(s.text))));
}
/** A syllable pair: the right syllable and its foil, as gate options. */
const sylOptions = (target, d) => [{ right: true, audio: target.audio, text: target.text, durationS: target.durationS }, { right: false, audio: d.audio, text: d.text, durationS: d.durationS }];

/** One item for this mode: the word and its two options, the right one marked. */
function buildOptions(word) {
  if (mode === 'syllables') { const target = pick(word.syllables); return sylOptions(target, foilFor(word, target)); }
  const first = toneless(word.syllables[0]?.text || word.display);
  const others = path.only ? pictureWords().filter((w) => w.id !== word.id && [...path.focus, ...path.review].includes(w.id)) : pictureWords().filter((w) => w.id !== word.id && w.category !== word.category && !lookAlike(w.id, word.id) && toneless(w.syllables[0]?.text || w.display) !== first);
  const d = pick(others);
  return [{ right: true, image: word.image, text: word.display }, { right: false, image: d.image, text: d.display }];
}

// ---------------------------------------------------------------- the game
let mode = null, queue, strip, word, phase = 'idle', streak = 0, talking = 0, promptGen = 0, timed = false;
let coinFlight = Promise.resolve(); // the last right gate's coin, still flying while the kart drives on
let laps = 0; // laps finished this session: the first lap approaches more slowly
/** Time to choose after the prompt ends (s): longer on the first lap, a little shorter on a streak. */
const choiceTime = () => (timed ? Math.max(1.8, 2.6 - 0.12 * Math.min(streak, 6)) : 3.2);
/** How long the prompt takes: the word, then each gate's turn (as speakGates plays them). */
let said = null; // pictures asked for with a whole sentence (?say=sentences)
const promptSeconds = (opts) => ((said?.sentence && said.s) || word.durationS || 0.9) + 0.15 + opts.reduce((n, o) => n + (mode !== 'pictures' ? o.durationS || 0.5 : 0.65) + 0.22, 0);
/** How far off the gates must start for the prompt, then the choosing time, to pass on the way: the distance the kart
 * covers in that time at the cruising speed, plus what it still carries from a sprint (speed settles exponentially). */
function gateDistance(opts) {
  const T = promptSeconds(opts) + (teaching ? 1.1 : 0) + choiceTime(), v = motion.target;
  return PASS_Z + v * T + (motion.v - v) * EASE * (1 - Math.exp(-T / EASE));
}
let teaching = true, lastSides = [];
let untouched = 0; // pairs passed in a row with no lane chosen

async function speakGates(gen) {
  for (const gt of pair.gates) {
    if (gen !== promptGen || (path.only && pair?.lane)) return; // on a trail the pictures have had their turn once one is chosen: nothing else lights up
    gt.card.classList.add('speaking');
    if (mode !== 'pictures') await audio.play(gt.opt.audio);
    else { sfx.tap(); await sleep(650); }
    gt.card.classList.remove('speaking');
    await sleep(220);
  }
}

/** The prompt: the word, then each choice has its turn. */
async function sayPrompt(gen) {
  talking++;
  try {
    await audio.play(said?.url ?? word.audio);
    if (gen !== promptGen) return;
    await sleep(150);
    await speakGates(gen);
    if (gen === promptGen && teaching && pair && !(path.only && pair.lane)) await ghost.hoverEach(pair.gates.map((g) => g.card), 550, () => !(path.only && pair?.lane));
  } finally { talking--; }
}

async function nextItem() {
  if (mode === 'sequence') return nextSyllable();
  word = queue.next();
  if (!word || queue.finished) return endLap();
  launchPair(buildOptions(word));
}

/** Sends a pair of gates down the road and plays its prompt. */
async function launchPair(options) {
  let opts = shuffle(options);
  // never the right answer on the same side three times running
  const side = opts[0].right ? 'left' : 'right';
  if (lastSides.length >= 2 && lastSides.slice(-2).every((s) => s === side)) opts = opts.reverse();
  lastSides.push(opts[0].right ? 'left' : 'right');
  said = mode === 'pictures' ? askFor(word, opts.filter((o) => !o.right).map((o) => ({ display: o.text }))) : null;
  audio.preload([said?.url ?? word.audio, word.audio, ...opts.map((o) => o.audio)]);
  clearPair();
  drive.to = 0; // every pair starts between the lanes
  motion.target = cruise();
  pair = { g: motion.s + gateDistance(opts), opts, arrived: false, lane: null, changes: 0, steeredAt: 0, held: false };
  pair.answer = shell.decision({ options: 2, by: mode === 'pictures' ? 'meaning' : mode === 'sequence' ? 'order' : 'sound' });
  pair.gates = [makeGate('left', opts[0]), makeGate('right', opts[1])];
  pair.done = new Promise((r) => (pair.resolve = r));
  phase = 'prompt';
  shell.unlock();
  if (first.ask(word.id, () => pair?.gates.find((g) => g.opt.right)?.card)) queue.shown();
  const gen = ++promptGen;
  await sayPrompt(gen);
  if (phase === 'prompt') phase = 'choose';
  if (untouched >= 2 && gen === promptGen && pair && !pair.lane && !pair.arrived) {
    const p = pair;
    p.waiting = true; holdGates();
    await ghost.hoverEach(p.gates.map((g) => g.card), 550, () => p.waiting);
  }
}
/** The gates go back over the horizon, as far as the choosing time needs, and wait there. */
function holdGates() { pair.held = true; pair.g = motion.s + PASS_Z + cruise() * choiceTime(); }

/** Move to a lane. Allowed whenever a pair is approaching, as often as the child likes; the answer is the lane
 * the kart is in when the pair arrives. Resolves (true) when that pair has been passed. */
function steer(side) {
  if (!pair || pair.arrived || (phase !== 'prompt' && phase !== 'choose')) return Promise.resolve(false);
  untouched = 0;
  if (pair.waiting) { pair.waiting = false; pair.held = false; }
  if (pair.lane !== side) {
    if (pair.lane) pair.changes++;
    pair.lane = side; pair.steeredAt = performance.now();
    drive.to = LANE[side];
    for (const g of pair.gates) g.card.classList.toggle('picked', g.side === side);
    scene.burst(scene.X(drive.x, 1), KY, 4, DUST);
    sfx.tap();
  }
  return pair.done.then(() => true);
}

/** Swinging from lane to lane until the gates come is driving, not choosing: which side it ends on is luck. It is free to do, and the
 * drive goes on just the same; but only a lane that was kept for a moment, or changed at most twice, is an answer. */
const WEAVE = 3, KEPT_MS = 1500;
const wove = (p) => p.changes >= WEAVE && performance.now() - p.steeredAt < KEPT_MS;

/** The pair has arrived: through the gate of the kart's lane, or between the gates if it never chose. */
async function arrive() {
  const p = pair, gate = p.gates.find((g) => g.side === p.lane);
  promptGen++; // a prompt or replay still playing stops here
  audio.stop();
  if (gate) p.answer(gate.opt.right);
  first.end(!!gate?.opt.right && (mode !== 'sequence' || seq.i === word.syllables.length - 1));
  if (gate && wove(p)) queue.lucky();
  if (!gate) await passNone();
  else { phase = 'drive'; shell.lock(); if (gate.opt.right) await passRight(gate); else await passWrong(gate); }
  p.resolve();
}

const DUST = ['#ffe9cf', '#f3cfa6'];
const puff = (n) => scene.burst(scene.X(drive.x, 1), KY, n, DUST);

async function flyCoin(fromEl, toEl, html) {
  const a = fromEl.getBoundingClientRect(), b = toEl ? toEl.getBoundingClientRect() : { left: innerWidth / 2, top: 20, width: 0, height: 0 };
  const coin = document.body.appendChild(el('div', 'coin', html));
  Object.assign(coin.style, { position: 'fixed', left: a.left + a.width / 2 + 'px', top: a.top + a.height / 2 + 'px', width: Math.max(40, scene.U * 0.13) + 'px' });
  confetti(a.left + a.width / 2, a.top + a.height / 2, 18);
  await animate(coin, [{ transform: 'translate(-50%,-50%) scale(.3)' }, { transform: 'translate(-50%,-90%) scale(1.25)', offset: 0.3 },
    { transform: `translate(calc(-50% + ${b.left + b.width / 2 - a.left - a.width / 2}px), calc(-50% + ${b.top + b.height / 2 - a.top - a.height / 2}px)) scale(.55)` }], { duration: 800, easing: 'ease-in-out' });
  coin.remove();
}

async function passRight(gate) {
  sfx.whoosh(); sfx.pop();
  navigator.vibrate?.(12);
  gate.card.classList.add('won');
  motion.v += KICK; // through the gate: a small push, which settles into the cruise
  scene.burst(scene.X(drive.x, 1), KY - 0.12, 16, ['#ffd23f', '#fff3b0', '#29a36a']);
  if (mode === 'sequence') return passRightSyllable(gate);
  showLine(said, 3000);
  const heard = audio.play(word.audio);
  const clean = queue.done();
  queue.remember(word.id);
  const slot = strip && clean ? shell.progressEl.children[strip.count] : null;
  // the coin flies while the kart drives on: the next pair need not wait for it (endLap does)
  const img = word.image;
  coinFlight = flyCoin(kartWrap, slot, '★').then(() => { if (clean) { strip.add(mode === 'pictures' ? `<img src="${img}" alt="">` : '⭐'); sfx.cheer(); } });
  streak++;
  motion.target = cruise();
  await afterPass(heard);
}

/** The pair arrived with no choice: through the middle, no coin, the word again; the item returns later. */
async function passNone() {
  untouched++;
  phase = 'drive';
  shell.lock();
  sfx.soft();
  await tellRight();
}

/** After a miss: the kart loses speed and drives on while the right card speaks, large and still, then the word again. */
async function tellRight() {
  missed();
  motion.target = cruise() * 0.5;
  pair.gates.forEach((g) => g.card.classList.toggle('wrong', !g.opt.right));
  const gen = ++promptGen;
  talking++;
  try { await showRight(); if (mode !== 'sequence' && gen === promptGen) await audio.play(word.audio); } finally { talking--; }
  motion.target = cruise();
  await afterPass();
}

/** A miss: no coin. The word comes back two items later; in sequence mode the same syllable's pair comes next. */
function missed() {
  queue.miss();
  if (mode === 'sequence') seq.missed = true; // the word's turn ends (clean or not) when its last syllable is passed
  else { queue.done(); queue.remember(word.id); }
  streak = 0;
}

/** Never a bare "no": the right card glows and says its syllable (in pictures mode, the word). */
async function showRight() {
  const gate = pair.gates.find((g) => g.opt.right);
  await sleep(200);
  gate.card.classList.add('speaking');
  await audio.play(mode !== 'pictures' ? gate.opt.audio : word.audio);
  await sleep(250);
  gate.card.classList.remove('speaking');
  await sleep(200);
}

async function passWrong() {
  kartWrap.classList.add('skid');
  setTimeout(() => kartWrap.classList.remove('skid'), 700);
  motion.shake = 1; motion.v *= 0.45;
  sfx.bump(); setTimeout(() => sfx.soft(), 180);
  puff(12);
  await tellRight();
}

/** Drive on to the next pair once this one is behind and what it said has been heard (the next word must not talk over it). */
async function afterPass(said) {
  teaching = false;
  await Promise.all([until(() => gateZ() < 0.45), said, sleep(said ? 650 : 0)]);
  clearPair();
  phase = 'cruise';
  drive.to = 0; // back between the lanes for the next pair
  await sleep(300);
  if (mode === 'sequence' && seq.i >= word.syllables.length) completeWord(); else nextItem();
}

// ---------------------------------------------------------------- sequence mode: build the word, syllable by syllable
let seq = null; // the word being built: { i: next syllable, missed, foils (one per syllable), stones, banner }
let trackNo = 0;
const seqBox = document.body.appendChild(el('div', 'seq-box'));
seqBox.hidden = true;
const hasPicture = (w) => !!w.image && !w.imageCheck;
const wordPicture = (w) => (hasPicture(w) ? `<img src="${w.image}" alt="">` : WAVE);

/** A new word: its picture on the banner over the road, an unlit stone per syllable. Each syllable keeps one foil,
 * so a pair that comes again after a miss is the same pair. */
function showWord() {
  seq = { i: 0, missed: false, foils: word.syllables.map((s) => foilFor(word, s)) };
  seqBox.innerHTML = `<div class="banner">${wordPicture(word)}</div><div class="stones">${word.syllables.map(() => '<span class="stone"></span>').join('')}</div>`;
  seq.banner = seqBox.querySelector('.banner');
  seq.stones = [...seqBox.querySelectorAll('.stone')];
  seqBox.hidden = false;
  animate(seqBox, [{ transform: 'translate(-50%, -140%)', opacity: 0 }, { transform: 'translate(-50%, 0)', opacity: 1 }], { duration: 500, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'none' });
  audio.preload([word.audio, ...word.syllables.map((s) => s.audio), ...seq.foils.map((f) => f.audio)]);
}

/** The next pair: the word's next syllable and its foil (a new word first, when the last one is built). */
async function nextSyllable() {
  if (!seq) {
    word = queue.next();
    if (!word || queue.finished) return endLap();
    showWord();
    await sleep(450);
  }
  launchPair(sylOptions(word.syllables[seq.i], seq.foils[seq.i]));
}

/** A right gate: its syllable plays and the next stone lights, and stays lit. */
async function passRightSyllable(gate) {
  const said = audio.play(gate.opt.audio);
  const stone = seq.stones[seq.i];
  coinFlight = flyCoin(kartWrap, stone, '★').then(() => stone.classList.add('lit'));
  seq.i++;
  streak++;
  motion.target = cruise();
  await afterPass(said);
}

/** The word is built: it plays, its stones light in turn with their syllables, the word again; then the track
 * turns into a new scene for the next word. The kart drives on throughout. */
async function completeWord() {
  phase = 'celebrate';
  shell.lock();
  await coinFlight; // the last stone lights before the word is sung
  const clean = queue.done();
  queue.remember(word.id);
  talking++;
  try {
    await sleep(250);
    seq.banner.classList.add('sing');
    await audio.play(word.audio);
    seq.banner.classList.remove('sing');
    await sleep(300);
    for (let i = 0; i < seq.stones.length; i++) {
      seq.stones[i].classList.add('sing');
      await audio.play(word.syllables[i].audio);
      seq.stones[i].classList.remove('sing');
      await sleep(110);
    }
    await sleep(250);
    seq.banner.classList.add('sing');
    sfx.cheer();
    const b = seq.banner.getBoundingClientRect();
    confetti(b.left + b.width / 2, b.top + b.height / 2, 36);
    await audio.play(word.audio);
    seq.banner.classList.remove('sing');
    if (clean) { await flyCoin(seq.banner, shell.progressEl.children[strip.count], '★'); strip.add(hasPicture(word) ? `<img src="${word.image}" alt="">` : '⭐'); }
  } finally { talking--; }
  seq = null;
  if (queue.clean >= queue.cleanToWin || !queue.pending.length) return endLap();
  await animate(seqBox, [{ opacity: 1 }, { opacity: 0, transform: 'translate(-50%, -60%)' }], { duration: 350, fill: 'none' });
  seqBox.hidden = true;
  await transformTrack(++trackNo);
  phase = 'cruise';
  nextItem();
}

/** The road runs into a new place: it opens out from the horizon while the kart sprints into it. */
async function transformTrack(n) {
  sfx.whoosh(); setTimeout(() => sfx.win(), 250);
  motion.v += KICK;
  await scene.turnTo(n);
}

async function endLap() {
  phase = 'done';
  await coinFlight; // the last coin lands in the strip before the finale
  clearPair();
  motion.target = 0;
  laps++;
  seq = null; seqBox.hidden = true;
  finale(path.only ? `<div class="seen">${[...new Set(lapWords)].map((id) => content.words.find((w) => w.id === id)).map((w) => `<figure><img src="${w.image}" alt=""><figcaption lang="yo">${w.display}</figcaption></figure>`).join('')}</div>` : `<div style="font-size:64px">🏁🏆</div>`, path.active || ASKED ? () => startLap(mode) : showModePicker);
}

function startLap(m) {
  mode = m;
  document.body.classList.toggle('sounds', m !== 'pictures');
  timed = laps > 0 && path.level > 1; // a first meeting on the path never speeds up
  streak = 0; untouched = 0; lastSides = []; seq = null; trackNo = 0;
  const seqMode = mode === 'sequence', n = seqMode ? SEQ_LAP : LAP;
  // sequence mode changes place at every word, the others at every lap
  scene.setTheme(seqMode ? 0 : laps);
  const candidates = mode === 'syllables' ? syllableWords() : seqMode ? sequenceWords() : pictureWords();
  let ordered = memory.order(candidates);
  if (seqMode) ordered = [...ordered.filter(hasPicture), ...ordered.filter((w) => !hasPicture(w))]; // the banner shows a picture where we have one
  // on the learning path: the step's focus words first, then its review words, then the game's own choice
  const chosen = path.choose(path.only ? candidates.filter((w) => path.focus.includes(w.id)) : candidates, n, path.only ? [] : shuffle(ordered.slice(0, n * 2)));
  if (path.only && !seqMode) for (let i = 0, k = chosen.length; k > 1 && chosen.length < n; i++) chosen.push(chosen[i]); // few words, a whole lap: they come round again
  lapWords = chosen.map((w) => w.id);
  queue = new Queue(chosen, { cleanToWin: Math.min(n, chosen.length) });
  strip = progressStrip(shell, Math.min(n, chosen.length), '⭐');
  drive.to = 0;
  motion.target = cruise();
  phase = 'cruise';
  setTimeout(nextItem, 600);
}

function showModePicker() {
  phase = 'picker';
  motion.target = 0;
  shell.progressEl.innerHTML = '';
  const pics = shuffle(pictureWords().filter((w) => w.imageSource === 'approved')).slice(0, 2);
  const picker = document.body.appendChild(el('div', 'mode-picker', `<div class="mode-row">
    <button class="mode-btn" data-mode="pictures" >${pics.map((w) => `<span class="mini"><img src="${w.image}" alt=""></span>`).join('')}<span class="mode-name">Find the picture</span></button>
    <button class="mode-btn" data-mode="syllables" ><span class="mini">${WAVE}</span><span class="mini">${WAVE}</span><span class="mode-name">Find the sound</span></button>
    <button class="mode-btn seq" data-mode="sequence" >${SEQ_ICON}<span class="mode-name">Build the word</span></button>
  </div>`));
  for (const b of picker.querySelectorAll('.mode-btn')) b.addEventListener('click', () => { sfx.pop(); picker.remove(); startLap(b.dataset.mode); });
}

// steering: the kart moves as the finger lands (not when it lifts), and follows a finger that slides to the other side
let finger = null;
document.querySelector('.stage').addEventListener('pointerdown', (e) => { // the road and the cards over it
  const r = road.getBoundingClientRect();
  finger = e.clientX;
  steer(e.clientX < r.left + r.width / 2 ? 'left' : 'right');
});
addEventListener('pointermove', (e) => {
  if (finger === null || Math.abs(e.clientX - finger) < 28) return;
  steer(e.clientX < finger ? 'left' : 'right');
  finger = e.clientX;
});
for (const up of ['pointerup', 'pointercancel']) addEventListener(up, () => { finger = null; });

const shell = createShell({
  first: true,
  onStart: async () => {
    content = await loadContent({ voices: (path.only || inSentences) && ASKED === 'pictures' ? 'any' : fit.voices }); await loadLines(inSentences && ASKED === 'pictures'); // pictures cut up no word, so whoever said it will do
    sylPool = content.words.filter((w) => !w.flags.some((f) => BAD.test(f))).flatMap((w) => w.syllables).filter((s) => s.audio && !s.flags.some((f) => BAD.test(f)));
    resize();
    engine.start();
    if (ASKED) startLap(ASKED); else if (path.active) startLap('syllables'); else showModePicker();
  },
  replay: async () => {
    if (!word || !pair || phase === 'cruise' || phase === 'done') return;
    const gen = ++promptGen;
    await sayPrompt(gen);
  },
  // A replay never stops the road: the gates go back over the horizon, wait there while it plays, and come again.
  onPause: (p) => {
    if (!pair || pair.arrived) return;
    pair.waiting = false;
    if (p) holdGates(); else pair.held = false;
  },
  // No idle replay: the pair arriving already answers a child who does nothing (through the middle, the right card speaks).
  onIdle: () => {},
});
shell.lock();

resize();
requestAnimationFrame(frame);

// for the play-check script
window.__game = {
  get phase() { return phase; }, get mode() { return mode; }, get locked() { return shell.locked || talking > 0; },
  get answer() { return pair?.gates.find((g) => g.opt.right)?.side; }, get word() { return word?.display; },
  get clean() { return queue?.clean ?? 0; }, get words() { return lapWords; }, get streak() { return streak; }, get z() { return gateZ(); },
  get seq() { return seq && { i: seq.i, n: word.syllables.length, missed: seq.missed, lit: seq.stones.filter((s) => s.classList.contains('lit')).length }; },
  get held() { return !!pair?.held; }, get v() { return motion.v; },
  get target() { return pair?.gates.find((g) => g.opt.right)?.opt.text; }, get track() { return scene.theme; }, get trackNo() { return trackNo; },
  get syllables() { return mode === 'sequence' && word ? word.syllables.map((s) => s.text) : null; },
  pickMode: (m) => document.querySelector(`.mode-btn[data-mode="${m}"]`)?.click(),
  steer,
};
