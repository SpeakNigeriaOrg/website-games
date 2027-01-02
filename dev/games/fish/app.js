// Fishing with Grandma: listen to the river, and give her what she asks for.
// Grandma wants something: its picture stands in her basket. The first time a child ever meets the word she says it too, and that turn
// is only a meeting: the fish says the word in the very same recording, so it can be won by matching sounds, and it proves nothing.
// After that she holds the picture up and stays silent, and only a child who knows the word can tell the right fish. That turn counts.
// Fish swim about as shadows, all alike. Touch
// one and it comes up and says its word; touch as many as you like, as often as you like: listening is free. To answer, flick
// the fish up to Grandma (or touch it again while it is up). The right one turns into the thing and a place in the basket fills.
// Any other turns into the thing IT named, says it again, and slips back into the water, so a wrong guess teaches a word too;
// then the whole school darts off and mixes. Only a request answered at the first try counts, and a missed one comes back (Queue).
// (Until 2026-12 the fish leapt one at a time and the child waited for the right one: most of a round was waiting.)
import { loadContent, createShell, audio, sfx, memory, Queue, HEARD_MS, confetti, finale, shuffle, pick, el, path, setPace, realTime, animate, first } from '../engine/engine.js';
import { fit, croakable } from './fit.js';
import { media } from '../engine/media.js';
setPace(1);

const ROUNDS = [ // per request (one target each): how many fish swim, one of them the target, and which words the others call
  { school: 3, kind: 'other' },
  { school: 4, kind: 'same' },
  { school: 5, kind: 'syllable' },
];
// By path level (1 first meeting, 2 practice, 3 the full game): the requests played. On the path a step with more
// focus words than requests gets one more request per word (up to four), at the last request's difficulty.
const TIERS = path.pickLevel([[ROUNDS[0], ROUNDS[0]], [ROUNDS[0], ROUNDS[1], ROUNDS[1]], ROUNDS]);
const $ = (id) => document.getElementById(id);
const river = $('river'), card = $('card'), grandma = $('grandma'), slotsEl = $('slots'), weave = $('weave'), canvas = $('water'), g = canvas.getContext('2d');
const toneless = (s) => s.normalize('NFD').replace(/[̀́̄]/g, '').normalize('NFC').toLowerCase();

let content, plan = [], queue = null, round = null, roundNo = 0, filled = 0, phase = 'idle', caught = 0, turn = 0, W = 0, H = 0, T = 0, shown = false;
const met = new Set(); // words Grandma has said today, should the browser keep nothing
const fishes = [], drops = [], rings = [], things = new Map(), art = new Image(); art.crossOrigin = 'anonymous'; art.src = media('../art/fish.png'); let shade = null;
const picture = (w) => { if (!w?.image) return null; if (!things.has(w.id)) { const i = new Image(); i.crossOrigin = 'anonymous'; i.src = w.image; things.set(w.id, i); } return things.get(w.id); };

// ---------------------------------------------------------------- choosing words (Frog Pond's ladder)
const sylSet = (w) => new Set(w.syllables.map((s) => toneless(s.text)));
const cvSet = (w) => new Set([...sylSet(w)].filter((s) => /^[^aeiouẹọ]/.test(s))); // syllables with a consonant
function foilsFor(target, kind, words) {
  const t = toneless(target.display), ts = sylSet(target), tcv = cvSet(target);
  // A foil never contains the target word, or is contained in it (ilé against ilé-ìwé): the child who catches it
  // heard the word and was not wrong.
  const parts = (x) => toneless(x).split(/[\s-]+/);
  const overlaps = (w) => parts(w.display).some((p) => parts(target.display).includes(p));
  const ok = words.filter((w) => w.id !== target.id && toneless(w.display) !== t && w.category !== 'prefix' && !overlaps(w));
  if (kind === 'other') return ok.filter((w) => w.category !== target.category && ![...sylSet(w)].some((s) => ts.has(s)));
  if (kind === 'same') return ok.filter((w) => w.category === target.category);
  return ok.filter((w) => [...cvSet(w)].some((s) => tcv.has(s))); // shares a whole consonant-vowel syllable
}

function chooseTargets() {
  // single words only (a fish calls one word), clean takes; targets need a clear picture, approved ones first
  const clean = content.words.filter(croakable);
  const pictured = memory.order(clean.filter(fit.canUse))
    .sort((a, b) => (b.imageSource === 'approved') - (a.imageSource === 'approved'));
  if (path.active) {
    // the step's words are the targets (focus, then review), Grandma's own choice makes up the requests
    const tiers = [...TIERS];
    while (tiers.length < Math.min(4, pictured.filter((w) => path.focus.includes(w.id)).length)) tiers.push(TIERS.at(-1));
    return path.choose(pictured, tiers.length, pictured).map((t, i) => {
      // from a topic page the other fish carry things of the topic's own kind
      let foils = path.topic ? foilsFor(t, 'same', clean) : []; if (foils.length < 3) foils = foilsFor(t, tiers[i].kind, clean);
      if (foils.length < 3) foils = foilsFor(t, 'other', clean);
      return { target: t, foils, ...tiers[i] };
    });
  }
  const used = new Set();
  // hardest tier first, since it has the fewest candidates
  const plan = [];
  for (const i of [2, 1, 0]) {
    const fits = pictured.filter((w) => !used.has(w.id) && foilsFor(w, ROUNDS[i].kind, clean).length >= 3);
    // few words fit the shared-syllable tier, so take any of them (not always the first approved one)
    const t = (i === 2 ? pick(fits) : fits[0]) || pictured.find((w) => !used.has(w.id));
    used.add(t.id);
    plan[i] = { target: t, foils: foilsFor(t, ROUNDS[i].kind, clean), ...ROUNDS[i] };
    if (plan[i].foils.length < 3) plan[i].foils = foilsFor(t, 'other', clean);
  }
  return plan;
}


// ---------------------------------------------------------------- the river
const TOP = 0.5, LOW = 0.95, size = () => Math.min(0.3 * W, 0.16 * H); // the water, as fractions of the height; a fish's length
function layout() { const d = Math.min(2, devicePixelRatio || 1); W = river.clientWidth; H = river.clientHeight; canvas.width = W * d; canvas.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
addEventListener('resize', layout);
const splash = (x, y, n = 10) => { rings.push({ x, y, k: 0 }); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, v = H * (0.12 + Math.random() * 0.28); drops.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0.7, floor: y + 6 }); } };
function addFish(word, i) { const side = i % 2 ? 1 : -1; fishes.push({ word, state: 'swim', x: W * (0.5 + side * 0.72), y: H * (TOP + 0.06 + (LOW - TOP - 0.1) * ((i + 0.5) / round.school)), a: side > 0 ? Math.PI : 0, want: 0, v: 0, up: 0, t: Math.random() * 9, turnIn: 0.4 + Math.random(), say: 0, dart: 1, hold: 0 }); }
const dive = (f) => { if (f.state === 'up' || f.state === 'held') { f.state = 'swim'; f.dart = 0.6; splash(f.x, f.y, 5); } };

function swim(f, dt) {
  f.t += dt; f.dart = Math.max(0, f.dart - dt * 0.8); f.up += ((f.state === 'swim' ? 0 : 1) - f.up) * Math.min(1, dt * 14);
  if (f.state === 'swim') {
    f.turnIn -= dt; if (f.turnIn < 0) { f.turnIn = 1 + Math.random() * 2.2; f.want = f.a + (Math.random() - 0.5) * 1.8; }
    const mx = W * 0.14, top = H * (TOP + 0.05), low = H * (LOW - 0.03); // turn back before a bank, and away from a neighbour
    if (f.x < mx) f.want = (Math.random() - 0.5) * 0.8; else if (f.x > W - mx) f.want = Math.PI + (Math.random() - 0.5) * 0.8; if (f.y < top) f.want = Math.cos(f.a) > 0 ? 0.6 : Math.PI - 0.6; else if (f.y > low) f.want = Math.cos(f.a) > 0 ? -0.6 : Math.PI + 0.6;
    for (const o of fishes) if (o !== f) { const dx = f.x - o.x, dy = (f.y - o.y) * 1.6, d = Math.hypot(dx, dy); if (d < size() * 0.95 && d > 1) { f.x += dx / d * dt * 60; f.y += dy / d * dt * 45; } }
    let da = ((f.want - f.a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; f.a += da * Math.min(1, dt * 2.4); const sp = H * (0.055 + 0.3 * f.dart); f.v += (sp - f.v) * Math.min(1, dt * 3); f.x += Math.cos(f.a) * f.v * dt; f.y = Math.max(H * TOP, Math.min(H * LOW, f.y + Math.sin(f.a) * f.v * 0.7 * dt));
  } else if (f.state === 'up') { f.hold -= dt; if (f.hold < 0) dive(f); }
  else if (f.state === 'held') { f.x += (f.tx - f.x) * Math.min(1, dt * 26); f.y += (f.ty - f.y) * Math.min(1, dt * 26); }
  else if (f.state === 'fly') { f.k = Math.min(1, f.k + dt / 0.42); const k = f.k, m = 1 - k; f.x = m * m * f.x0 + 2 * m * k * f.cx + k * k * f.x1; f.y = m * m * f.y0 + 2 * m * k * f.cy + k * k * f.y1; if (k === 1) { f.state = 'landed'; f.land(); } }
}
function drawFish(f) {
  const s = size(), h = s * art.naturalHeight / art.naturalWidth, left = Math.cos(f.a) < 0, wig = Math.sin(f.t * (5 + f.v / H * 26)) * 0.06; if (!art.naturalWidth) return; g.save(); g.translate(f.x, f.y - f.up * H * 0.03 * (f.state === 'up' ? 1 : 0));
  if (f.thing) { const q = s * 0.95 * (f.thingK = Math.min(1, (f.thingK ?? 0) + 0.09)); g.rotate(f.thingTilt ?? 0); g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 12; g.beginPath(); g.roundRect(-q / 2, -q / 2, q, q, q * 0.16); g.fill(); g.shadowBlur = 0; const im = f.thing, k = q * 0.86 / Math.max(im.naturalWidth, im.naturalHeight); g.drawImage(im, -im.naturalWidth * k / 2, -im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k); g.restore(); return; }
  if (f.say) for (let i = 0; i < 2; i++) { const k = (f.t * 1.4 + i / 2) % 1; g.strokeStyle = `rgba(255,255,255,${0.9 * (1 - k)})`; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, s * (0.45 + 0.3 * k), s * (0.36 + 0.24 * k), 0, 0, 7); g.stroke(); }
  if (f.focus) { g.strokeStyle = '#ffd23f'; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, s * 0.6, s * 0.46, 0, 0, 7); g.stroke(); }
  g.rotate((left ? -1 : 1) * Math.max(-0.5, Math.min(0.5, Math.sin(f.a))) * 0.7 * (1 - f.up) + (f.state === 'held' ? Math.sin(f.t * 22) * 0.13 : 0) + (f.state === 'fly' ? f.k * 5 * (left ? -1 : 1) : 0)); const talk = f.say ? Math.sin(f.t * 24) * 0.06 : 0, z = 0.86 + 0.24 * f.up; g.scale((left ? 1 : -1) * z * (1 + talk), z * (1 - talk)); g.transform(1, wig, 0, 1, 0, 0); // the picture faces left
  if (f.up < 0.98) { g.globalAlpha = 0.42 * (1 - f.up); g.drawImage(shade, -s / 2, -h / 2, s, h); } if (f.up > 0.02) { g.globalAlpha = f.up; g.drawImage(art, -s / 2, -h / 2, s, h); } g.restore(); g.globalAlpha = 1;
}
function draw(dt) {
  T += dt; g.clearRect(0, 0, W, H); if (!shade && art.naturalWidth) { shade = document.createElement('canvas'); shade.width = art.naturalWidth; shade.height = art.naturalHeight; const c = shade.getContext('2d'); c.drawImage(art, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#0d3f5c'; c.fillRect(0, 0, shade.width, shade.height); }
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2.5; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const y = H * (TOP + 0.02 + 0.05 * i), x = ((i * 0.37 + T * (0.008 + 0.004 * (i % 3))) % 1.2 - 0.1) * W; g.beginPath(); g.moveTo(x - 16, y); g.quadraticCurveTo(x, y - 4 - 2 * Math.sin(T * 2 + i), x + 16, y); g.stroke(); }
  for (const f of fishes) swim(f, dt); for (const f of [...fishes].sort((a, b) => a.up - b.up)) drawFish(f);
  for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.k += dt * 1.7; if (r.k > 1) { rings.splice(i, 1); continue; } g.strokeStyle = `rgba(255,255,255,${0.85 * (1 - r.k)})`; g.lineWidth = 4 * (1 - r.k) + 1; g.beginPath(); g.ellipse(r.x, r.y, W * 0.17 * r.k, W * 0.065 * r.k, 0, 0, 7); g.stroke(); }
  g.fillStyle = '#e8f8ff'; for (let i = drops.length - 1; i >= 0; i--) { const p = drops[i]; p.l -= dt; p.vy += H * 0.95 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.l < 0 || (p.vy > 0 && p.y > p.floor)) { drops.splice(i, 1); continue; } g.beginPath(); g.arc(p.x, p.y, W * 0.009, 0, 7); g.fill(); }
}

// ---------------------------------------------------------------- Grandma
async function ask() {
  if (!round.voiced) { // she holds it up higher, and says nothing
    sfx._tone(330, 0.12, 'sine', 0.08, 1.3); animate(card, [{ transform: 'translateX(-50%) scale(1)' }, { transform: 'translateX(-50%) translateY(-7%) scale(1.09)', offset: 0.35 }, { transform: 'translateX(-50%) translateY(-7%) scale(1.09)', offset: 0.7 }, { transform: 'translateX(-50%) scale(1)' }], { duration: 900, fill: 'none' }); return;
  }
  const mine = ++turn; card.classList.add('pulse'); grandma.classList.add('talk'); await audio.play(round.target.audio); if (mine === turn) { card.classList.remove('pulse'); grandma.classList.remove('talk'); } }
/** Has this fish's word been heard, as far as anybody needs to? (Until the school next mixes: they all look alike.) */
const knows = (f) => (f.knew ||= f.say && performance.now() - f.from >= HEARD_MS);
const hush = () => { fishes.forEach(knows); turn++; audio.stop(); card.classList.remove('pulse'); grandma.classList.remove('talk'); for (const f of fishes) f.say = 0; };

/** Up it comes, and says its word. */
async function listen(f) { hush(); const mine = turn; for (const o of fishes) if (o !== f) dive(o); if (f.state === 'swim') { splash(f.x, f.y, 9); sfx.pop(); } if (f.state !== 'held') f.state = 'up'; f.hold = 9; f.say = 1; f.from = performance.now(); await audio.play(f.word.audio); if (mine === turn) { f.say = 0; f.knew = true; f.hold = 1.9; } }

/** The answer: the fish goes to Grandma, turning over in the air. */
function give(f) {
  if (phase !== 'fish' || !['up', 'held'].includes(f.state)) return; hush();
  if (!round.voiced && !f.knew) queue.lucky(); // sent up before it had said its word
  round.answer(f.word === round.target); first.end(f.word === round.target); phase = 'fly'; shell.lock(); sfx.whoosh(); splash(f.x, f.y, 6); const c = canvas.getBoundingClientRect(), w = weave.getBoundingClientRect();
  Object.assign(f, { state: 'fly', k: 0, x0: f.x, y0: f.y, x1: w.left - c.left + w.width / 2, y1: w.top - c.top - size() * 0.12 }); f.cx = (f.x0 + f.x1) / 2; f.cy = Math.min(f.y0, f.y1) - H * 0.12; f.land = () => landed(f);
}
async function landed(f) {
  f.thing = picture(f.word); f.thingK = 0; sfx.pop(); const right = f.word === round.target;
  if (right) {
    phase = 'caught'; caught++; sfx.cheer();
    if (round.voiced) { queue.shown(); met.add(f.word.id); memory.seen(f.word.id, true, { kind: 'shown' }); } // met, whatever was touched: it will be asked again, in silence
    else queue.remember(f.word.id, { kind: 'chosen', choices: round.school });
    const counts = queue.done();
    navigator.vibrate?.(14); const r = canvas.getBoundingClientRect(); confetti(r.left + f.x, r.top + f.y, 26); weave.classList.remove('bounce'); void weave.offsetWidth; weave.classList.add('bounce'); grandma.classList.add('talk'); await audio.play(f.word.audio); grandma.classList.remove('talk');
    fishes.splice(fishes.indexOf(f), 1); if (counts) { const slot = slotsEl.children[filled++]; slot.innerHTML = `<img src="${f.word.image}" alt="">`; slot.classList.add('filled'); } sfx._tone(523 * 2 ** (caught * 2 / 12), 0.2, 'triangle', 0.14); done?.();
  } else {
    round.wrong++; if (!round.voiced) queue.miss(); sfx.soft(); grandma.classList.add('no'); f.thingTilt = -0.12; await audio.play(f.word.audio); await realTime(260); grandma.classList.remove('no');
    f.thing = null; f.thingTilt = 0; const x = W * (0.25 + Math.random() * 0.5), y = H * (TOP + 0.16 + Math.random() * 0.2); Object.assign(f, { state: 'fly', k: 0, x0: f.x, y0: f.y, x1: x, y1: y, cx: (f.x + x) / 2, cy: f.y - H * 0.06, land: () => { splash(x, y, 16); sfx.splash(); f.state = 'swim'; for (const o of fishes) { o.dart = 1; o.a = o.want = Math.random() * 6.3; o.knew = false; } phase = 'fish'; decide(); shell.unlock(); ask(); if (round.wrong >= 2 && !first.showing) for (const o of fishes) if (o.word === round.target) setTimeout(() => { if (phase === 'fish') { splash(o.x, o.y, 12); o.dart = 0.3; } }, 1500); } }); // after two, the river stirs where hers is
  }
}
/** Which fish? By its sound while she says the word, by what the picture is called once she is silent. */
const decide = () => { if (first.ask(round.target.id, () => fishBox(fishes.find((f) => f.word === round.target)))) queue.shown(); round.answer = shell.decision({ options: fishes.length, by: round.voiced ? 'sound' : 'meaning', targets: () => fishes.map((f) => fishBox(f, 0.75)) }); };
/** Where a fish is on the page. */
function fishBox(f, k = 0.58) { const r = canvas.getBoundingClientRect(), a = size() * k; return { x: r.left + f.x - a, y: r.top + f.y - a / 1.15, w: 2 * a, h: 2 * a / 1.15 }; }
let done = null;
async function playRound() {
  phase = 'between'; round.wrong = 0; card.innerHTML = `<img src="${round.target.image}" alt="">`; card.classList.add('show'); card.style.opacity = ''; sfx.pop();
  animate(card, [{ transform: 'translateX(-50%) translateY(30%) scale(.2)' }, { transform: 'translateX(-50%) translateY(-6%) scale(1.06)', offset: 0.7 }, { transform: 'translateX(-50%) scale(1)' }], { duration: 420, fill: 'none' });
  fishes.length = 0; const seen = (w) => !!w.image && !w.imageCheck, foils = [...shuffle(round.foils.filter(seen)), ...shuffle(round.foils.filter((w) => !seen(w)))].slice(0, round.school - 1); shuffle([round.target, ...foils]).forEach(addFish); fishes.forEach((f) => picture(f.word)); audio.preload(fishes.map((f) => f.word.audio));
  await realTime(260); phase = 'fish'; decide(); shell.unlock(); const end = new Promise((r) => (done = r)); ask(); if (!shown) setTimeout(show, 2600); await end; done = null;
  animate(card, [{ transform: 'translateX(-50%) scale(1)', opacity: 1 }, { transform: 'translateX(-50%) translateY(30%) scale(.2)', opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'none' }).then(() => { if (phase === 'leave') card.classList.remove('show'); }); phase = 'leave'; for (const f of fishes) { f.dart = 1; f.want = f.a = f.x < W / 2 ? Math.PI : 0; } await realTime(520); card.classList.remove('show');
}
/** How it is done, once: a hand touches a fish, then sweeps up to Grandma. It does neither for real: the answer stays the child's. */
async function show() { if (phase !== 'fish' || shown || fishes.some((f) => f.state !== 'swim')) return; const f = (first.showing && fishes.find((q) => q.word === round.target)) || fishes[0], c = canvas.getBoundingClientRect(), w = weave.getBoundingClientRect(), hand = document.body.appendChild(el('div', 'ghost-hand', '👆')), x = c.left + f.x, y = c.top + f.y; Object.assign(hand.style, { left: x + 'px', top: y + 'px', transition: 'none' }); await hand.animate([{ transform: 'translate(-50%,20px)' }, { transform: 'translate(-50%,0) scale(.85)', offset: 0.2 }, { transform: 'translate(-50%,0) scale(1)', offset: 0.35 }, { transform: 'translate(-50%,0) scale(.85)', offset: 0.5 }, { transform: `translate(calc(-50% + ${w.left + w.width / 2 - x}px), ${w.top - y}px) scale(.85)`, offset: 0.9 }, { transform: `translate(calc(-50% + ${w.left + w.width / 2 - x}px), ${w.top - y}px) scale(1.1)`, opacity: 0 }], { duration: 2100, easing: 'ease-in-out' }).finished.catch(() => {}); hand.remove(); }

async function startGame() {
  plan = chooseTargets(); caught = 0; slotsEl.innerHTML = ''; slotsEl.style.setProperty('--n', plan.length); for (let i = 0; i < plan.length; i++) slotsEl.appendChild(el('span', 'slot'));
  queue = new Queue(plan, { key: (r) => r.target.id }); filled = 0; roundNo = 0;
  for (let r; !queue.finished && (r = queue.next()); roundNo++) { round = { ...r, voiced: !met.has(r.target.id) && !memory.read()[r.target.id] }; await playRound(); }
  phase = 'done'; fishes.length = 0; finale(`<div class="haul"><div class="haul-things">${plan.map((r) => `<img src="${r.target.image}" alt="">`).join('')}</div><img class="haul-basket" src="${media('../art/basket.png')}" alt=""></div>`, startGame);
}

// ---------------------------------------------------------------- hands
let hand = null; const at = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
river.addEventListener('pointerdown', (e) => {
  if (phase !== 'fish' || hand) return; shell.touched(); const [x, y] = at(e); if (y < H * 0.42) { ask(); return; } // Grandma or her basket: she says it again
  const f = fishes.map((q) => [Math.hypot(q.x - x, (q.y - y) * 1.15), q]).sort((a, b) => a[0] - b[0])[0]; if (!f || f[0] > size() * 0.75) { splash(x, y, 4); return; }
  const q = f[1], again = q.state === 'up'; shown = true; hand = { f: q, id: e.pointerId, x, y, again, moved: 0, trail: [[performance.now(), y]] }; q.tx = x; q.ty = y; if (!again) listen(q); q.state = 'held';
});
addEventListener('pointermove', (e) => { if (!hand || hand.id !== e.pointerId) return; const [x, y] = at(e); hand.f.tx = x; hand.f.ty = y; hand.moved = Math.max(hand.moved, Math.hypot(x - hand.x, y - hand.y)); hand.trail.push([performance.now(), y]); if (hand.trail.length > 6) hand.trail.shift(); });
for (const up of ['pointerup', 'pointercancel']) addEventListener(up, (e) => {
  if (!hand || hand.id !== e.pointerId) return; const h = hand, [, y] = at(e), [t0, y0] = h.trail[0], v = (y0 - y) / Math.max(16, performance.now() - t0) * 1000; hand = null; if (h.f.state !== 'held') return; h.f.state = 'up'; h.f.hold = h.f.say ? 9 : 1.9;
  if (up === 'pointerup' && (y < H * 0.45 || (h.moved > 24 && v > H * 0.55) || (h.again && h.moved < 14))) give(h.f); // carried to her, flicked up, or touched again
});
// keys: Left and Right bring up one fish after another, Space or Enter gives it
let ki = -1; addEventListener('keydown', (e) => { if (phase !== 'fish' || document.querySelector('.start-overlay, .finale')) return; const row = fishes; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { ki = (ki + (e.key === 'ArrowRight' ? 1 : -1) + row.length) % row.length; row.forEach((f, i) => (f.focus = i === ki)); shown = true; listen(row[ki]); } else if ((e.key === ' ' || e.key === 'Enter') && row[ki]?.state === 'up') { e.preventDefault(); row[ki].focus = false; give(row[ki]); ki = -1; } });

const shell = createShell({
  first: true,
  onStart: async () => { layout(); content = await loadContent({ voices: fit.voices }); startGame(); },
  answerable: true, replay: async () => { if (phase === 'fish') await ask(); }, onIdle: () => { if (phase === 'fish') { ask(); if (!shown) setTimeout(show, 900); shell.armIdle(8000); } },
});
shell.lock(); layout(); let last = performance.now(); requestAnimationFrame(function frame(t) { const dt = Math.min(0.05, Math.max(0, (t - last) / 1000)); last = t; draw(dt); requestAnimationFrame(frame); });
window.__game = { get phase() { return phase; }, get round() { return roundNo; }, get caught() { return caught; }, get target() { return round?.target.display; }, get words() { return plan.map((r) => r.target.id); }, get wrong() { return round?.wrong; }, get voiced() { return !!round?.voiced; }, get filled() { return filled; }, get slots() { return plan.length; }, get locked() { return shell.locked; },
  get fish() { const r = canvas.getBoundingClientRect(); return fishes.map((f) => ({ word: f.word.display, target: f.word === round.target, state: f.state, knew: !!knows(f), x: r.left + f.x, y: r.top + f.y, up: f.up })); }, size, get top() { const w = weave.getBoundingClientRect(); return [w.left + w.width / 2, w.top]; } };
