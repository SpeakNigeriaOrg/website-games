// "Yorùbá verbs never change. So how do you say when?" Nine short beats: read a little, touch something, use it once.
//   pull   two verbs to tug: the English one snaps into another shape, the Yorùbá one springs back
//   plate  eat the rice: the learner changes the picture and the small word follows (fẹ́, then ti)
//   bare   rub the English off a card; then drag cards to "it happened" or "it is so"
//   going  a yard that has stopped: whatever is held goes on for as long as it is held (ń)
//   dip    bring a small word up to mo: only ń pushes it down to mò
//   dont   a pot that says má; má put in front of sunkún and taken away; an ear for má
//   bus    one lọ driven from last year to tomorrow
//   bench  who + small word + action, with what is and is not recorded said honestly
//   evening five pictures, five gaps, then watched through
// Nothing is timed, nothing is locked and nothing waits for a sound. Recordings only: a form with no usable recording is marked and stays silent.
import { audio, sfx } from '../../engine/engine.js';
import { loadSentences, sentence, playSentence, stopSentence, preloadSentences } from '../../engine/sentences.js';
import { phrase, hush } from '../../engine/sentence.js';
import { usable } from '../../engine/recording.js';
import { media } from '../../engine/media.js';
import { gloss, meaning, setBefore, close, quiet, missing, spoken } from '../describing/gloss.js'; // every word can be touched
import { EX, PULL, SERVE, RUBS, SORT, FIND, HEARMA, STOPS, JOBS, CUT_TI, EVENING, NEW, TOGETHER, SENSE, BRIEF } from './data.js';
import { YARD, POT, ROAD, DOG } from './pictures.js';

document.documentElement.classList.add('js'); // the answer pages' play buttons show only when a script can use them
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], wait = (ms) => new Promise((r) => setTimeout(r, ms)), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
const yo = (text, cls = '') => { const e = el('b', 'yo ' + cls, text); e.lang = 'yo'; return e; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), bare = (x) => x.replace(/[.,!?]/g, '').toLowerCase();
const CONTENT = '../../content/', TONE = { 'fẹ́': 'fe', ti: 'ti', 'ń': 'n', 'má': 'ma' }, SMALL = Object.keys(TONE);
for (const t of ['pointerdown', 'keydown', 'click']) document.addEventListener(t, () => { if (audio.ctx.state === 'suspended') audio.ctx.resume(); }, { capture: true, passive: true });

// ---------------------------------------------------------------- what can be said
const LOG = [], KIT = {}, done = new Set(); let turn = 0, litLine = null;
const BEATS = ['pull', 'plate', 'bare', 'going', 'dip', 'dont', 'bus', 'bench', 'evening'];
/** key: a name in data.js EX, or 'kit:<id>', or { parts, words } -> { words, en, key, kind } ready to show and to say. */
function line(key) {
  if (key.parts) return { ...key, kind: 'joined' };
  if (key.startsWith('kit:')) { const w = KIT[key.slice(4)]; return { key, words: w.display.split(' '), en: key === 'kit:ma_sunkun_not_cry' ? 'Don’t cry.' : w.gloss, kind: usable(w) ? 'whole' : 'silent', kit: w }; }
  const e = sentence(EX[key]); if (!e) throw new Error('no sentence ' + key); return { key, words: e.words, en: key === 'dontTouch' ? 'Don’t touch it.' : key === 'trousers' ? 'I bought new trousers.' : stopped(up(e.gloss)), kind: 'whole', ex: e.id };
}
const up = (s) => { s = s.trim().replace(/^i /, 'I '); return s[0].toUpperCase() + s.slice(1); }, stopped = (s) => (/[.!?]$/.test(s) ? s : s + '.'); // the glosses are typed with and without capitals and full stops
const smallAt = (q) => q.words.findIndex((w) => SMALL.includes(bare(w)));
/** Says it, lighting the words of `row`. Resolves true at the end, false when something else was said instead. Never throws, never blocks a beat. */
async function say(q, row) {
  const mine = ++turn; close(); quiet(); stopSentence(); hush(); audio.stop(); litLine?.light(-1); litLine = row ?? null; if (q.kind === 'silent') return true; LOG.push(q.key ?? q.words.join(' '));
  const on = (i) => { if (mine === turn) row?.light(i); }; let ok = true;
  try {
    if (q.ex) ok = await playSentence(q.ex, { onWord: on });
    else if (q.kit) ok = await phrase([q.kit], { onPart: () => { const n = q.kit.naturalSyllables; on(0); if (q.words.length > 1) setTimeout(() => on(1), n?.[1] && q.kit.alignStatus === 'ok' ? (n[1].startS - n[0].startS) * 1000 : 300); } });
    else ok = await phrase(q.parts, { onPart: (i) => on(q.starts[i]) });
  } catch { ok = false; }
  on(-1); return ok && mine === turn;
}
/** A sentence as written. gap: the place left open. Returns the element, with light(i). */
function written(q, { gap = -1, verb = -1 } = {}) {
  const row = el('span', 'yo line'); row.lang = 'yo'; const els = gloss(row, { text: q.words.join(' '), ex: q.ex, sense: SENSE }).map((s, i) => { if (i === gap) { const g = el('i', 'gap'); s.replaceWith(g); return g; } const t = TONE[bare(q.words[i])]; if (t && i === smallAt(q)) s.classList.add('t-' + t); if (i === verb) s.classList.add('verb'); return s; });
  row.words = els; row.light = (i) => els.forEach((s, k) => s.classList.toggle('lit', k === i)); return row;
}
/** A line to press: the button that says it, the sentence, the English. */
function sayable(q, { tag = 'div', en = q.en, at = '' } = {}) {
  const box = el(tag, 'sent'), b = el('button', 'play'), t = el('div'), row = written(q); b.setAttribute('aria-label', 'Hear: ' + q.words.join(' '));
  b.addEventListener('click', () => say(q, row)); t.append(row); if (en) t.append(el('span', 'en', en)); fresh(t, at, q); box.append(b, t); box.row = row; return box;
}
/** The line of new words: each with its meaning, once, where it is first met. */
function fresh(box, at, q) {
  const place = `${at} ${q.key}`, list = NEW[place]; if (!at || !list) return; const p = el('span', 'new'); p.dataset.new = place; p.append(el('i', '', 'New:')); box.append(p);
  for (const w of list) { const one = el('span'), en = el('span', '', ' …'); one.append(yo(w === 'ìbàdàn' ? 'Ìbàdàn' : w), en); p.append(' ', one); (w === 'mi ò ní' ? Promise.resolve({ short: 'I will not' }) : meaning(w, { ex: q.ex, at: q.words.findIndex((x) => bare(x) === w), sense: SENSE })).then((m) => { en.textContent = ' ' + (BRIEF[w] ?? m?.short ?? '?'); }); }
  if (TOGETHER[place]) p.append(' ', ...tell(TOGETHER[place], 'ọmọ ọwọ́', 'ọmọ ológbò', 'náà', 'lẹ́wà', 'lọ́la', 'ní ọ̀la'));
}
setBefore(() => { turn++; stopSentence(); hush(); audio.stop(); litLine?.light(-1); });
const ding = () => sfx.step(done.size);
function finished(id) { if (done.has(id)) return; done.add(id); $(`#beads [data-b="${id}"]`)?.classList.add('f'); }

// ---------------------------------------------------------------- the painted family (patterns/scene.js), one clock for every picture
const { Actor, frameOn, WALLS, POSE } = window.Paint, PICS = new Set();
POSE.play = { before: { ...POSE.eat.before }, during: { ...POSE.laugh.during }, held: { ...POSE.laugh.held } }; // playing: the laughing pose, and the ball drawn below
class Pic {
  constructor(canvas, opts, { wall = 'butter', wide = false } = {}) { Object.assign(this, { canvas, wall, wide, seen: false, last: 0, t: 0 }); this.actor = new Actor(opts); PICS.add(this); new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; }, { rootMargin: '80px' }).observe(canvas); }
  set(opts) { this.actor = new Actor(opts); }
  paint(now, dt) {
    this.actor.step(dt); this.t += dt; if (!this.actor.moving && !this.actor.dirty && now - this.last < 82) return; this.last = now;
    const c = this.canvas, d = Math.min(2, devicePixelRatio || 1), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (!w || !h) return; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const x = c.getContext('2d'); frameOn(c, x, d, this.wide); x.fillStyle = WALLS[this.wall]; x.fillRect(-900, -300, 2400, 1200); this.actor.draw({ table: this.wide ? 'tableL' : 'tableS' }); if (this.actor.action === 'play') ball(x, this.actor.shown, this.t); this.actor.dirty = false;
  }
}
function ball(x, state, t) { const hop = state === 'during' && !calm ? Math.abs(Math.sin(t / 210)) * 74 : 0, X = 338, Y = 388 - hop; x.save(); x.fillStyle = 'rgba(40,20,10,.25)'; x.beginPath(); x.ellipse(X, 408, 20 - hop / 9, 5, 0, 0, 7); x.fill(); x.fillStyle = '#d8432f'; x.strokeStyle = '#1b1210'; x.lineWidth = 3; x.beginPath(); x.arc(X, Y, 20, 0, 7); x.fill(); x.stroke(); x.strokeStyle = '#f3e6cd'; x.lineWidth = 4; x.beginPath(); x.arc(X - 14, Y - 6, 20, -.5, 1.1); x.stroke(); x.restore(); }
let before = 0; function clock(now) { const dt = Math.min(60, now - before); before = now; let drew = false; for (const p of PICS) if (p.seen && p.canvas.isConnected) { p.paint(now, dt); drew = true; } if (!drew && Paint.waiting()) Paint.pump(3); requestAnimationFrame(clock); }

// ---------------------------------------------------------------- fingers
/** Drag with one pointer. move(dx, dy, e), end(dx, dy, tapped). A keyboard click comes as end(0, 0, true). */
function drag(e0, { start = () => {}, move = () => {}, end }) {
  let from = null, far = 0, swallow = 0;
  e0.addEventListener('pointerdown', (e) => { if (e.button) return; from = [e.clientX, e.clientY]; far = 0; if (!e.target.closest('button') || e.target.closest('button') === e0) grab(e); start(e); });
  const grab = (e) => { try { e0.setPointerCapture(e.pointerId); } catch {} }; // a button inside keeps its own touch until the finger has moved
  e0.addEventListener('pointermove', (e) => { if (!from) return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; far = Math.max(far, Math.hypot(dx, dy)); if (far > 8) grab(e); move(dx, dy, e); });
  const stop = (e) => { if (!from) return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; from = null; swallow = performance.now(); end(dx, dy, far < 8, e.type === 'pointercancel'); };
  e0.addEventListener('pointerup', stop); e0.addEventListener('pointercancel', stop);
  e0.addEventListener('click', (e) => { if (!e.detail || performance.now() - swallow > 400) end(0, 0, true, false); });
}
/** Four or five short questions, one at a time, at the learner's own pace. Nothing is wrong for long: the other answer stays open, and why is said. */
function rounds(host, items, { choices, ask, answer, show, why, after, end, blind = false, unveil = false, at = '' }) {
  let n = 0; const top = el('p', 'tally'), card = el('div', 'qcard'), opts = el('div', 'opts'), told = el('p', 'told'); told.setAttribute('aria-live', 'polite'); host.append(top, card, opts, told);
  const open = () => {
    const it = items[n], q = line(ask(it)); let over = false; top.textContent = `${n + 1} of ${items.length}`; card.textContent = opts.textContent = told.textContent = ''; card.classList.remove('over'); card.style.transform = '';
    const s = sayable(q, { en: '', at }); const hush1 = el('span', 'en', 'Press and listen.'); if (blind) { s.row.hidden = true; if ($('.new', s)) $('.new', s).hidden = true; s.row.after(hush1); } card.append(s); show?.(it, card, s.row, q); if (n || host.dataset.on) say(q, s.row);
    const choose = (c, b) => {
      if (over) return; host.dataset.on = 1; if (unveil) { s.row.hidden = false; hush1.remove(); }
      if (c !== answer(it)) { sfx.soft(); b.classList.add('not'); after?.(it, c, false); told.replaceChildren(...[why(it, c)].flat()); say(q, s.row); return; }
      over = true; ding(); b.classList.add('yes'); opts.classList.add('shut'); s.row.hidden = false; if ($('.new', s)) $('.new', s).hidden = false; hush1.remove(); const en = el('span', 'en', q.en); s.row.after(en); after?.(it, c, true); told.replaceChildren(...[why(it, c, true)].flat()); say(q, s.row);
      const next = el('button', 'go', n + 1 < items.length ? 'Next' : 'Again'); next.addEventListener('click', () => { n = (n + 1) % items.length; open(); }); told.append(' ', next); if (n + 1 === items.length) { end?.(); }
    };
    opts.classList.remove('shut'); for (const [v, label, cls] of choices) { const b = el('button', 'opt ' + (cls ?? '')); b.dataset.v = v; b.append(...[label].flat()); b.addEventListener('click', () => choose(v, b)); opts.append(b); }
    host.choose = (v) => choose(v, $(`[data-v="${v}"]`, opts)); host.answer = () => answer(it);
  };
  open(); return host;
}

// ================================================================ the beats
function hero() {
  new Pic($('#heropic'), { kid: 3, action: 'eat', state: 'after' }); for (const k of ['wantEat', 'ateA']) $('#herolines').append(sayable(line(k), { tag: 'li', at: 'hero' }));
  for (const b of BEATS) { const i = el('i'); i.dataset.b = b; $('#beads').append(i); }
}

// ---- 1. pull
function pull() {
  let v = PULL[0], shape = 0, hung = [0]; const tugged = new Set(), E = $('#yard-en'), Y = $('#yard-yo'), eB = $('.dough', E), yB = $('.dough', Y);
  const letters = (b, w) => { b.textContent = ''; for (const c of w) b.append(el('span', '', c)); b.setAttribute('aria-label', 'Pull: ' + w); };
  const cloth = (t, lang) => { const c = el('span', 'cloth' + (lang ? ' yo' : ''), t); if (lang) c.lang = lang; return c; };
  const count = () => { $('.count', E).textContent = hung.length === 1 ? 'One shape so far' : `${hung.length} shapes`; $('.count', Y).textContent = tugged.has('yo') ? 'Still one shape' : 'One shape so far'; };
  const show = () => { shape = 0; hung = [0]; tugged.clear(); letters(eB, v.en[0]); yB.textContent = KIT[v.id].display; yB.setAttribute('aria-label', 'Pull: ' + KIT[v.id].display); $('.washing', E).replaceChildren(cloth(v.en[0])); $('.washing', Y).replaceChildren(cloth(KIT[v.id].display, 'yo')); count(); { const p = $('#pullnew'); p.replaceChildren(el('i', '', 'New:'), ' ', yo(KIT[v.id].display), ' ' + v.en[0]); } $$('#pullwords button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === v.id)); };
  const stretch = (b, dy, give) => { const k = clamp(dy, 0, 130) * give; b.style.transform = `translateY(${k * .12}px) scale(${1 - k / 700},${1 + k / 120})`; };
  const enNext = () => { shape = (shape + 1) % v.en.length; letters(eB, v.en[shape]); eB.classList.remove('snap'); void eB.offsetWidth; eB.classList.add('snap'); sfx.boing(); if (!hung.includes(shape)) { hung.push(shape); $('.washing', E).append(cloth(v.en[shape])); } tugged.add('en'); count(); if (tugged.size === 2 && hung.length === v.en.length) finished('pull'); };
  const yoBack = () => { yB.classList.remove('spring'); void yB.offsetWidth; yB.classList.add('spring'); tugged.add('yo'); $('.washing .cloth', Y).classList.add('swing'); setTimeout(() => $('.washing .cloth', Y)?.classList.remove('swing'), 600); count(); say(line('kit:' + v.id)); if (tugged.size === 2 && hung.length === v.en.length) finished('pull'); };
  drag(eB, { move: (dx, dy) => stretch(eB, dy, 1), end: (dx, dy, tap, off) => { eB.style.transform = ''; if (!off && (tap || dy > 24)) enNext(); } });
  drag(yB, { move: (dx, dy) => stretch(yB, dy, .12), end: (dx, dy, tap, off) => { yB.style.transform = ''; if (!off) yoBack(); } });
  for (const p of PULL) { const b = el('button', 'chip'); b.dataset.id = p.id; const i = el('img'); i.src = KIT[p.id].image; i.alt = ''; b.append(i, p.en[0]); b.addEventListener('click', () => { v = p; sfx.tap(); show(); }); $('#pullwords').append(b); }
  show();
  for (let i = 0; i < 3; i++) { const b = el('button', 'opt yo', KIT.lo_go.display); b.lang = 'yo'; b.addEventListener('click', () => { b.classList.add('yes'); say(line('kit:lo_go')); $('#pull .told').textContent = 'Yes, and so are the other two. Go, went, going and gone are all lọ.'; mark($('#pull .told'), 'lọ'); }); $('#went').append(b); }
}
/** Sets the Yorùbá words of a line of English in the Yorùbá face. */
function mark(p, ...words) { const bits = p.textContent.split(new RegExp(`(?<![\\p{L}\\p{M}])(${words.join('|')})(?![\\p{L}\\p{M}])`, 'u')); p.replaceChildren(...bits.filter(Boolean).map((b) => (words.includes(b) ? yo(b) : b))); return p; }
const tell = (text, ...words) => [...mark(el('p', '', text), ...words).childNodes];

// ---- 2. the plate
function plate() {
  const pic = new Pic($('#platepic'), { kid: 3, action: 'eat', state: 'before' }, { wide: true }), foods = ['iresi_rice', 'isu_yam', 'ewa_beans', 'amala_amala'], box = $('#platesay'); let stage = 0, f = 0;
  const show = (speak) => {
    box.textContent = ''; const b = $('#platebtn'); b.setAttribute('aria-label', stage < 2 ? 'Take a bite' : 'The plate is empty');
    if (stage === 1) { const q = line('wantEat'), row = written(q, { gap: 1 }); box.append(row, el('span', 'en', 'Half way. There is a small word for this too, further down.')); }
    else { const q = line(stage ? 'ateA' : 'wantEat'), s = sayable(q); s.classList.add('pop'); box.append(s); if (speak) say(q, s.row); }
    $('#refill').classList.toggle('ready', stage === 2);
  };
  $('#platebtn').addEventListener('click', () => { if (stage === 2) { pic.actor.shake(); return say(line('ateA'), $('.line', box)); } stage++; sfx.pop(); if (stage === 1) pic.actor.go('during'); else { pic.actor.go('after'); finished('plate'); } show(true); });
  $('#refill').addEventListener('click', () => { stage = 0; f++; sfx.whoosh(); pic.actor.cut('before', 'eat', foods[f % foods.length]); pic.actor.nod(); show(true); });
  show(false);
  // practice: who still needs a plate
  const host = $('#serve'), cv = el('canvas'), fr = el('div', 'frame small'); fr.append(cv); const child = new Pic(cv, { kid: 3, action: 'sit', state: 'during' });
  rounds(host, SERVE, { blind: true, unveil: true,
    choices: [['eat', [el('i', 'dish full'), 'Bring food']], ['full', [el('i', 'dish'), 'Take the plate away']]], ask: (it) => it[0], answer: (it) => it[1],
    show: (it, card) => { child.set({ kid: it[2], action: 'sit', state: 'during' }); card.prepend(fr); card.classList.add('withpic'); },
    after: (it, c, ok) => { const food = it[3] ?? 'iresi_rice'; child.set({ kid: it[2], action: 'eat', state: ok ? 'before' : c === 'eat' ? 'held' : 'sit', food }); if (!ok && c === 'full') child.set({ kid: it[2], action: 'hungry', state: 'hungry' }); if (ok && c === 'full') child.actor.cut('after'); child.actor.nod(); },
    why: (it, c, ok) => (ok ? (c === 'eat' ? tell('fẹ́: wants to eat.', 'fẹ́') : tell('ti: has eaten already.', 'ti')) : c === 'eat' ? tell('No room for more. Listen for ti, just before jẹun.', 'ti', 'jẹun') : tell('Still hungry. Listen for fẹ́, near the start.', 'fẹ́')),
  });
}

// ---- 3. nothing in front
function bareVerb() {
  for (const [n, [k, img, v]] of RUBS.entries()) {
    if (n % 2 === 0) $('#rubs').append(el('h3', 'sort', n ? 'What something is like' : 'Something somebody did'));
    const q = line(k), card = el('div', 'rub'), i = el('img'); i.src = KIT[img].image; i.alt = ''; const s = sayable(q, { en: '', at: 'rub' }); s.row.words[v].classList.add('verb');
    const slot = el('div', 'under'), en = el('span', 'en', q.en), cover = el('canvas', 'cover'); slot.append(en, cover); cover.tabIndex = 0; cover.setAttribute('role', 'button'); cover.setAttribute('aria-label', 'Uncover the English'); en.setAttribute('aria-hidden', 'true'); card.append(i, s, slot); $('#rubs').append(card);
    let open = false, rubbed = 0, last = null; const x = cover.getContext('2d');
    const chalk = () => { if (open) return; const w = cover.clientWidth, h = cover.clientHeight; if (!w) return; cover.width = w * 2; cover.height = h * 2; x.setTransform(2, 0, 0, 2, 0, 0); x.fillStyle = '#c98a4b'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,240,210,.28)'; x.lineWidth = 7; for (let a = -h; a < w; a += 17) { x.beginPath(); x.moveTo(a, h); x.lineTo(a + h, 0); x.stroke(); } x.fillStyle = '#2b1a0c'; x.font = '700 16px Andika, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('rub here', w / 2, h / 2); rubbed = 0; };
    const reveal = () => { if (open) return; open = true; en.removeAttribute('aria-hidden'); cover.classList.add('gone'); cover.tabIndex = -1; cover.setAttribute('aria-hidden', 'true'); say(q, s.row); if ($$('.cover.gone').length === RUBS.length) finished('bare'); };
    drag(cover, { start: (e) => { last = null; }, move: (dx, dy, e) => { const r = cover.getBoundingClientRect(), p = [e.clientX - r.left, e.clientY - r.top]; x.globalCompositeOperation = 'destination-out'; x.lineWidth = 34; x.lineCap = 'round'; x.strokeStyle = '#000'; x.beginPath(); x.moveTo(...(last ?? p)); x.lineTo(...p); x.stroke(); x.globalCompositeOperation = 'source-over'; if (last) rubbed += Math.hypot(p[0] - last[0], p[1] - last[1]); last = p; if (rubbed > cover.clientWidth * 1.1) reveal(); }, end: (dx, dy, tap) => { if (tap) reveal(); } });
    cover.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(); } });
    chalk(); new ResizeObserver(chalk).observe(cover); document.fonts?.ready.then(chalk);
  }
  const host = $('#sorting'), sides = { did: 'It happened', is: 'It is so' };
  rounds(host, SORT, { at: 'sort',
    choices: [['did', sides.did, 'left'], ['is', sides.is, 'right']], ask: (it) => it[0], answer: (it) => it[4],
    show: (it, card, row, q) => { const i = el('img', 'pic'); i.src = KIT[it[1]].image; i.alt = ''; card.prepend(i); card.classList.add('withpic', 'loose'); row.words[it[2]].classList.add('verb'); },
    why: (it, c, ok) => (ok ? [it[4] === 'did' ? 'An action, and it is over.' : 'Not an action. It says how the thing is.'] : [it[4] === 'did' ? `“${it[3][0].toUpperCase() + it[3].slice(1)}” is something you do. With nothing in front, it is done.` : `“${it[3][0].toUpperCase() + it[3].slice(1)}” is not something you do. It says how a thing is.`]),
  });
  const card = $('.qcard', host); drag(card, { move: (dx) => { if ($('.shut', host)) return; card.style.transform = `translateX(${dx}px) rotate(${dx / 30}deg)`; $$('.opt', host).forEach((b, i) => b.classList.toggle('near', i ? dx > 50 : dx < -50)); }, end: (dx, dy, tap, off) => { card.style.transform = ''; $$('.opt', host).forEach((b) => b.classList.remove('near')); if (!off && !tap && Math.abs(dx) > 60) host.choose(dx < 0 ? 'did' : 'is'); } });
}

// ---- 4. the yard
function going() {
  const box = $('#yardscene'), out = $('#yardsay'), met = new Set(); box.innerHTML = YARD; out.append(el('span', 'en', 'Everything is still.'));
  for (const g of $$('[data-ex]', box)) {
    const q = line(g.dataset.ex); let since = 0, held = false; g.setAttribute('aria-label', q.en + ' Hold to set it going.');
    const go = () => { $$('.alive', box).forEach((x) => x !== g && x.classList.remove('alive')); g.classList.add('alive', 'met'); met.add(g.dataset.ex); const s = sayable(q, { at: 'yard' }); out.replaceChildren(s); const p = say(q, s.row); if (met.size >= 3) finished('going'); return p; };
    const rest = () => { g.classList.remove('alive'); const e = $('.en', out); if (e && $('.line', out)?.textContent === q.words.join(' ')) e.textContent = q.en; };
    g.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); try { g.setPointerCapture(e.pointerId); } catch {} since = performance.now(); held = true; const p = go(); p.then(() => { if (!held && performance.now() - since > 0) rest(); }); });
    const up = () => { if (!held) return; held = false; if (performance.now() - since > 420) rest(); else setTimeout(() => { if (!held) rest(); }, 2600); }; g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) go(); } }); g.addEventListener('keyup', (e) => { if (e.key === 'Enter' || e.key === ' ') setTimeout(rest, 900); }); g.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  const list = el('div', 'finds'); $('#findn').append(list);
  for (const [k, means, ing] of FIND) {
    const q = line(k), n = smallAt(q), row = el('div', 'find'), told = el('p', 'told'); told.setAttribute('aria-live', 'polite'); const got = () => { ding(); const s = sayable(q); s.row.words[n + 1].classList.add('verb'); row.replaceChildren(s); row.classList.add('got'); told.replaceChildren(yo(bare(q.words[n + 1])), ` is “${means}”, so `, yo(`${q.words[n]} ${bare(q.words[n + 1])}`), ` is “${ing}”.`); say(q, s.row); };
    for (const [i, w] of q.words.entries()) { const b = el('button', 'wd yo', w); b.lang = 'yo'; b.addEventListener('click', async () => { if (i === n) return got(); sfx.soft(); b.classList.add('not'); setTimeout(() => b.classList.remove('not'), 500); const m = await meaning(w, { ex: q.ex, at: i, sense: SENSE }); if (!row.classList.contains('got')) told.replaceChildren(yo(bare(w)), ` means “${BRIEF[bare(w)] ?? m?.short}”. Look for the single letter with a mark over it.`); }); row.append(b); }
    const box = el('div'); fresh(box, 'find', q); list.append(...box.childNodes, row, told);
  }
}

// ---- 5. mo dips
function dip() {
  const staff = $('#staff'), mo = $('#mo'), out = $('#dipsay'), H = { hi: .14, mid: .5, lo: .86 }, met = new Set(); let docked = null;
  const setMo = (k) => { mo.style.setProperty('--y', H.mid + (H.lo - H.mid) * k); mo.textContent = k > .7 ? 'Mò' : 'Mo'; mo.classList.toggle('low', k > .7); };
  const hint = () => out.replaceChildren(el('span', 'en', 'Drag a small word next to Mo, or touch it.'));
  const tiles = [['fẹ́', 'hi', 'wantEat'], ['ń', 'hi', 'ibadan'], ['ti', 'mid', 'ateA']].map(([w, h, k], i) => {
    const b = el('button', `tile yo t-${TONE[w]}`, w); b.lang = 'yo'; b.style.setProperty('--home', i); staff.append(b); const push = w === 'ń';
    const place = () => { const S = staff.getBoundingClientRect(), m = mo.getBoundingClientRect(); return [m.right - S.left + 10, S.height * .78 * H[h] - 27]; };
    const dock = () => { if (docked && docked !== b) docked.home(); docked = b; const [x, y] = place(); b.classList.remove('held'); b.style.left = x + 'px'; b.style.top = y + 'px'; setMo(push ? 1 : 0); push ? sfx.bump() : sfx.tap(); met.add(w); const q = line(k), s = sayable(q, { at: 'dip' }); out.replaceChildren(s, el('p', 'note', '')); mark(Object.assign($('.note', out), { textContent: push ? 'mo drops to mò.' : `Nothing happens to mo next to ${w}.` }), 'mo', 'mò', w); say(q, s.row); if (met.size === 3) finished('dip'); };
    b.home = () => { b.style.left = b.style.top = ''; b.classList.remove('held'); if (docked === b) { docked = null; setMo(0); } }; let at = null;
    drag(b, { start: () => { at = [b.offsetLeft, b.offsetTop]; }, move: (dx, dy) => { if (Math.hypot(dx, dy) < 6) return; if (docked && docked !== b) docked.home(); b.classList.add('held'); b.style.left = clamp(at[0] + dx, 0, staff.clientWidth - b.offsetWidth) + 'px'; b.style.top = clamp(at[1] + dy, 0, staff.clientHeight - b.offsetHeight) + 'px'; const [x, y] = place(), d = Math.hypot(b.offsetLeft - x, (b.offsetTop - y) * .6); if (push) setMo(clamp(1.25 - d / 130, 0, 1)); }, end: (dx, dy, tap, off) => { const [x, y] = place(), d = Math.hypot(b.offsetLeft - x, (b.offsetTop - y) * .6); if (!off && (tap || d < 90)) dock(); else { b.home(); if (docked !== b) setMo(0); hint(); } } });
    return b;
  });
  hint(); addEventListener('resize', () => tiles.forEach((b) => b.home()));
  const got = new Set();
  for (const k of ['ateA', 'ibadan', 'wantPlay']) {
    const q = line(k), row = el('div', 'momo'), right = q.words[0].toLowerCase(), rest = q.words.slice(1).join(' '), told = el('p', 'told'); told.setAttribute('aria-live', 'polite'); const holder = el('span', 'hole'), tail = el('span', 'yo tail'); tail.lang = 'yo'; gloss(tail, { text: rest, sense: SENSE }); const opts = el('span', 'two');
    for (const w of ['mo', 'mò']) { const b = el('button', 'opt yo', w); b.lang = 'yo'; b.textContent = up(w); b.addEventListener('click', () => { if (w !== right) { sfx.soft(); b.classList.add('not'); told.replaceChildren(...(right === 'mò' ? tell('ń comes next, and mo drops before it.', 'ń', 'mo') : tell(`No ń here, only ${bare(q.words[1])}. Nothing pushes it down.`, 'ń', bare(q.words[1])))); return; } const s = sayable(q); row.replaceChildren(s); told.textContent = ''; if (!got.has(k)) ding(); got.add(k); say(q, s.row); }); opts.append(b); }
    row.append(opts, tail); fresh(row, 'momo', q); $('#momo').append(row, told);
  }
}

// ---- 6. má
function dont() {
  const pot = $('#pot'), list = $('#shouts'), says = ['dontTouch', 'dontDoThat']; let n = 0; pot.innerHTML = POT;
  pot.addEventListener('click', () => { const q = line(says[n % 2]), s = sayable(q, { tag: 'li', at: 'pot' }); n++; pot.classList.remove('jump'); void pot.offsetWidth; pot.classList.add('jump'); sfx.bump(); s.classList.add('pop'); $$('li', list).find((l) => l.dataset.k === q.key)?.remove(); s.dataset.k = q.key; list.prepend(s); say(q, s.row); check(); });
  const pic = new Pic($('#crypic'), { kid: 2, action: 'cry', state: 'during' }), b = $('#flick'); let on = false; const flicked = new Set();
  const show = () => { b.setAttribute('aria-pressed', on); b.textContent = ''; const m = el('span', 'lid t-ma', line('kit:ma_sunkun_not_cry').words[0]), v = el('span', 'verb', KIT.sunkun_weep.display); b.append(m, ' ', v); b.setAttribute('aria-label', on ? 'Take má away' : 'Put má in front of sunkún'); };
  b.addEventListener('click', () => { on = !on; flicked.add(on); show(); const q = line(on ? 'kit:ma_sunkun_not_cry' : 'kit:sunkun_weep'), w = $$('span', b); pic.actor.go(on ? 'held' : 'during'); $('#flicktold').replaceChildren(written(q), el('span', 'en', on ? 'Don’t cry.' : 'Cry.')); say(q, { light: (i) => { w[0].classList.toggle('lit', on && i === 0); w[1].classList.toggle('lit', on ? i === 1 : i === 0); } }); check(); });
  const check = () => { if (n >= 2 && flicked.size === 2) finished('dont'); }; show();
  rounds($('#hearma'), HEARMA, { blind: true, at: 'ear', choices: [[1, [el('i', 'palm'), 'Don’t']], [0, 'Something else']], ask: (it) => it[0], answer: (it) => it[1], why: (it, c, ok) => (ok ? (it[1] ? tell('má, right at the start.', 'má') : it[2] ? tell(it[2], 'máa', 'má') : tell('No má in it.', 'má')) : it[1] ? tell('Listen to the very first word.', 'má') : tell('It does not start with má. Listen once more.', 'má')) });
}

// ---- 7. the bus
function busRide() {
  const J = $('#busjobs'), road = $('#road'), still = $('#still'); let at = 0, x = 0, job = 0, shown = -1; road.innerHTML = ROAD; const bus = $('.bus', road), pos = (i) => (i + .5) / STOPS.length;
  const show = (i) => { if (shown === i) return; shown = i; const [k, n, when, tag] = STOPS[i], q = line(k); close(); const F = gloss($('.front', still), { text: q.words.slice(0, n).join(' '), sense: SENSE }); F.forEach((b) => { if (b.textContent === 'ń') b.classList.add('t-n'); if (k === 'wont') b.means = async () => ({ g: 'mi ò ní, together: I will not', short: 'I will not', url: null, mine: true }); }); gloss($('.rest', still), { text: q.words.slice(n + 1).join(' '), sense: SENSE }); const nw = $('#busnew'); nw.textContent = ''; fresh(nw, 'bus', q); english(i); road.setAttribute('aria-valuenow', i + 1); road.setAttribute('aria-valuetext', when + ': ' + q.en); $$('.stop', road).forEach((s, j) => s.classList.toggle('on', j % 5 === i)); };
  const put = (f) => { x = f; bus.style.left = f * 100 + '%'; };
  const english = (i, show = !J.classList.contains('on')) => { const [k, , , tag] = STOPS[i]; $('#busen').replaceChildren(...(show ? [el('b', '', line(k).en), el('br'), ...tell(tag, 'Mo', 'Kò', 'Mò ń', 'Màá', 'mi ò ní')] : [el('b', '', `Drive to: “${line(STOPS[JOBS[job]][0]).en}”`), el('br'), el('span', '', 'Is this the stop?')])); };
  const seen = new Set(), arrive = (i, speak = true) => { at = i; put(pos(i)); show(i); seen.add(i); if (seen.size === STOPS.length) finished('bus'); if (speak) { const q = line(STOPS[i][0]), n = STOPS[i][1], f = $$('.front .gw', still), l = $('b', still), r = $$('.rest .gw', still); say(q, { light: (j) => { f.forEach((e, m) => e.classList.toggle('lit', m === j)); l.classList.toggle('lit', j === n); r.forEach((e, m) => e.classList.toggle('lit', m === j - n - 1)); } }); check(i); } };
  let from = 0; drag(road, { start: (e) => { from = x; road.classList.add('driving'); }, move: (dx) => { const w = road.clientWidth; put(clamp(from + dx / w, pos(0), pos(4))); show(clamp(Math.round(x * 5 - .5), 0, 4)); }, end: (dx, dy, tap, off) => { road.classList.remove('driving'); if (off) return arrive(at, false); arrive(tap && lastX !== null ? clamp(Math.floor(lastX * 5), 0, 4) : clamp(Math.round(x * 5 - .5), 0, 4)); } });
  let lastX = null; road.addEventListener('pointerdown', (e) => { const r = road.getBoundingClientRect(); lastX = (e.clientX - r.left) / r.width; });
  road.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); arrive(clamp(at + d, 0, 4)); });
  // a journey: the days are covered and the English is held back, so the small words have to say which stop it is
  const told = $('.told', J), cover = (on) => { J.classList.toggle('on', on); road.classList.toggle('covered', on); };
  const start = (label) => { const b = el('button', 'go', label); b.addEventListener('click', () => { if (job >= JOBS.length) job = 0; cover(true); told.textContent = ''; $('.job', J).textContent = `Drive to: “${line(STOPS[JOBS[job]][0]).en}”`; english(at); road.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); }); told.append(' ', b); };
  const ask = () => { $('.job', J).textContent = 'We cover the days. You read the words in front, and find the stop.'; start('Start'); };
  const check = (i) => { if (!J.classList.contains('on')) return; if (i === JOBS[job]) { english(i, true); ding(); cover(false); job++; $('.job', J).textContent = 'That is the one.'; told.replaceChildren(...tell(STOPS[i][3], 'Mo', 'Kò', 'Mò ń', 'Màá', 'mi ò ní')); start(job < JOBS.length ? 'Next journey' : 'Again'); } else { told.textContent = `This stop says “${line(STOPS[i][0]).en}” Drive on.`; $('#busen').lastChild.textContent = told.textContent; } };
  gloss($('b', still), { text: 'lọ' }); ask(); arrive(0, false);
}

// ---- 8. the bench
function bench() {
  const pic = new Pic($('#benchpic'), { kid: 3, action: 'eat', state: 'before' }), child = 'Ọmọ náà', S = { who: 'Mo', small: 'fẹ́', act: 'jeun_eat' }, A = { jeun_eat: ['eat', 'eat', 'eaten'], mu_omi_drink_water: ['drink', 'drink water', 'drunk water'], sere_play: ['play', 'play', 'played'], sunkun_weep: ['cry', 'cry', 'cried'] };
  // what somebody has said: whole recordings; then what may be joined (plan/patterns-inventory.md); then what a source in plan/ writes and nobody has recorded
  const W = { 'Mo|fẹ́|jeun_eat': 'wantEat', 'Mo|fẹ́|mu_omi_drink_water': 'wantDrink', 'Mo|fẹ́|sere_play': 'wantPlay', 'Mo|ti|jeun_eat': 'ateA', [child + '|ń|sere_play']: 'playing', '|má|sunkun_weep': 'kit:ma_sunkun_not_cry', ...Object.fromEntries(Object.keys(A).map((a) => ['||' + a, 'kit:' + a])) };
  const J = { 'Mo|ti|mu_omi_drink_water': ['I have drunk water.', 2], '|má|jeun_eat': ['Don’t eat!', 1], '|má|sere_play': ['Don’t play!', 1] }, Q = { 'Mo|ń|jeun_eat': 'I am eating.', 'Mo||jeun_eat': 'I ate.' };
  const ORDERS = [['Mo|fẹ́|mu_omi_drink_water', 'I want to drink water.'], ['Mo|ti|jeun_eat', 'I have eaten.'], [child + '|ń|sere_play', 'The child is playing.'], ['|má|sunkun_weep', 'Don’t cry!']], made = new Set();
  const made1 = () => {
    const k = `${S.who}|${S.small}|${S.act}`, act = KIT[S.act].display.split(' '), who = S.who === 'Mo' ? [S.small === 'ń' ? 'Mò' : 'Mo'] : S.who.split(' ').filter(Boolean), cry = { 'kit:jeun_eat': 'Eat!', 'kit:mu_omi_drink_water': 'Drink water!', 'kit:sere_play': 'Play!', 'kit:sunkun_weep': 'Cry!', 'kit:ma_sunkun_not_cry': 'Don’t cry!' };
    if (W[k]) { const q = line(W[k]); return { ...q, en: cry[W[k]] ?? q.en, k }; }
    if (J[k]) { const lead = S.small === 'má' ? KIT.ma_not : { audio: sentence(CUT_TI.ex).url, play: CUT_TI.span }; return { k, kind: 'joined', key: k, words: [...who, S.small, ...act], en: J[k][0], parts: [lead, KIT[S.act]], starts: [J[k][1] - 1, J[k][1]] }; }
    if (Q[k]) return { k, kind: 'silent', words: [...who, ...(S.small ? [S.small] : []), ...act], en: Q[k] };
    return { k, kind: 'open', words: [...who, ...(S.small ? [S.small] : []), '…'], en: 'Nobody has recorded this one for us yet, so we leave it open.' };
  };
  const state = () => ({ 'fẹ́': 'before', ti: 'after', 'ń': 'during', 'má': 'held', '': S.who ? 'after' : 'during' }[S.small]);
  const show = (speak) => {
    for (const [id, v] of [['who', S.who], ['small', S.small], ['act', S.act]]) $$(`#r-${id} button`).forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v)); const moTile = $('#r-who [data-v="Mo"] b'); moTile.textContent = S.small === 'ń' && S.who === 'Mo' ? 'Mò' : 'Mo';
    const q = made1(), row = written(q), btn = $('#made'), hear = el('button', 'hear'), a = A[S.act][0]; btn.className = q.kind; hear.append(el('i', 'ic ' + { whole: 'radio', joined: 'tortoise', silent: 'mic', open: 'mic' }[q.kind])); btn.replaceChildren(hear, row); hear.setAttribute('aria-label', (q.kind === 'whole' || q.kind === 'joined' ? 'Hear: ' : 'Not recorded yet: ') + q.words.join(' ')); hear.onclick = () => (q.kind === 'whole' || q.kind === 'joined' ? say(q, row) : sfx.tick()); $('#madeen').textContent = q.kind === 'silent' ? q.en + ' Not recorded yet.' : q.en;
    const st = state(), kid = S.who === child ? 6 : 3, can = q.kind !== 'open' && POSE[a][st]; $('#bench .frame').classList.toggle('dim', !can); if (pic.actor.kid !== kid || pic.actor.action !== (can ? a : 'sit')) pic.set({ kid, action: can ? a : 'sit', state: can ? (st === 'after' ? 'before' : st) : 'during' }); if (can && pic.actor.state !== st) pic.actor.go(st); // asked twice, the rig would drop the move it had begun
    if (speak) { if (q.kind === 'whole' || q.kind === 'joined') say(q, row); else { say({ kind: 'silent' }); sfx.tick(); } } if (speak && W[k0(q)]) order(q.k);
  }, k0 = (q) => q.k;
  const order = (k) => { const li = $$('#orders li').find((l) => l.dataset.k === k); if (!li || made.has(k)) return; made.add(k); li.classList.add('ok'); ding(); if (made.size >= 2) finished('bench'); };
  // The tile that was touched stays; the others move, as little as they can, to a sentence somebody has said (or, last, one that is only written).
  const have = [...Object.keys(W), ...Object.keys(J), ...Object.keys(Q)].map((k) => k.split('|')), near = (id, v) => { const at = { who: 0, small: 1, act: 2 }[id], now = [S.who, S.small, S.act]; return have.filter((h) => h[at] === v).map((h) => [h, h.reduce((n, x, i) => n + (x !== now[i] ? (i === 2 ? 1.1 : 1) : 0), 0)]).sort((a, b) => a[1] - b[1])[0]; };
  for (const [id, t] of [['#pair-ate', 'Mo jẹun'], ['#pair-have', 'Mo ti jẹun']]) { const r = $(id); r.className = 'yo line'; gloss(r, { text: t, sense: SENSE }); }
  const pickOne = (id, v) => { const was = [S.who, S.small, S.act]; [S.who, S.small, S.act] = near(id, v)[0]; const moved = []; show(true); [['who', S.who], ['small', S.small], ['act', S.act]].forEach(([r, x], i) => { if (r !== id && x !== was[i]) { const b = $$(`#r-${r} button`).find((e) => e.dataset.v === x); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); moved.push(r); } }); if (moved.length) $('#madeen').append(el('small', 'moved', `Nobody has said the one you asked for, so we changed ${moved.map((r) => ({ who: 'who', small: 'the small word', act: 'the action' }[r])).join(' and ')}.`)); };
  const add = (id, v, label, sub, cls = '') => { const b = el('button', 'tile ' + cls), t = label ? yo(label) : el('i', 'gap'); b.dataset.v = v; b.append(t, el('small', '', sub)); b.addEventListener('click', () => pickOne(id, v)); $('#r-' + id).append(b); };
  add('who', 'Mo', 'Mo', 'I'); add('who', child, child, 'the child'); add('who', '', '', 'telling someone');
  add('small', '', '', 'nothing'); add('small', 'fẹ́', 'fẹ́', 'want to', 't-fe'); add('small', 'ti', 'ti', 'already', 't-ti'); add('small', 'ń', 'ń', '-ing, now', 't-n'); add('small', 'má', 'má', 'don’t', 't-ma');
  for (const a in A) add('act', a, KIT[a].display, A[a][1]);
  for (const [k, en] of ORDERS) { const li = el('li', '', en); li.dataset.k = k; $('#orders').append(li); }
  let spun = 0; $('#spin').addEventListener('click', async () => { const all = [...Object.keys(W), ...Object.keys(J)], now = `${S.who}|${S.small}|${S.act}`; let k; do { k = all[Math.floor(Math.random() * all.length)]; } while (k === now); const mine = ++spun; if (!calm) for (let i = 0; i < 7; i++) { for (const r of $$('.reel')) { const b = $$('button', r); b.forEach((x) => x.classList.remove('flash')); b[Math.floor(Math.random() * b.length)].classList.add('flash'); } sfx.tap(); await wait(60 + i * 14); if (mine !== spun) return; } $$('.flash').forEach((b) => b.classList.remove('flash')); [S.who, S.small, S.act] = k.split('|'); show(true); });
  show(false);
}

// ---- 9. one evening
function evening() {
  const frame = $('#evframe'), out = $('#evsay'), tray = $('#evtray'), told = $('#evtold'), thumbs = $('#thumbs'), cv = el('canvas'), dog = el('div', 'dogpic'); dog.innerHTML = DOG; frame.append(cv, dog); const pic = new Pic(cv, EVENING[0][3]); let n = 0, film = 0, row = null, q = null, gap = 0; const filled = new Set();
  const scene = (i) => { const p = EVENING[i][3]; cv.hidden = !p; dog.hidden = !!p; if (p) pic.set(p); dog.classList.toggle('alive', !p); $$('li', thumbs).forEach((l, j) => l.classList.toggle('on', j === i)); };
  const lineAt = (i, open) => { q = line(EVENING[i][0]); gap = smallAt(q); out.textContent = ''; if (open) { row = written(q, { gap }); const s = el('div'); s.append(row, el('span', 'en', q.en)); fresh(s, 'evening', q); out.append(s); } else { const s = sayable(q); row = s.row; out.append(s); } };
  const open = (i) => { film++; n = i; scene(i); lineAt(i, !filled.has(i)); told.textContent = ''; tray.classList.toggle('shut', filled.has(i)); };
  const all = () => { told.textContent = ''; const b = el('button', 'go', 'Watch the evening'); b.addEventListener('click', watch); told.append(b); };
  const put = (w, b) => {
    if (filled.has(n)) return; const right = EVENING[n][1];
    if (w !== right) { sfx.soft(); b.classList.add('not'); setTimeout(() => b.classList.remove('not'), 500); const says = { 'fẹ́': 'fẹ́ is for something you want to do.', ti: 'ti is for something done already.', 'ń': 'ń is for something going on.', 'má': 'má tells somebody not to.' }[w]; told.replaceChildren(...tell(`${says} ${EVENING[n][2]}`, w)); return; }
    filled.add(n); ding(); $$('li', thumbs)[n].classList.add('ok'); lineAt(n, false); row.words[gap].classList.add('pop'); if (EVENING[n][0].startsWith('kit:')) pic.actor.go('held'); else pic.actor.nod(); say(q, row); tray.classList.add('shut'); told.textContent = ''; if (filled.size === EVENING.length) { finished('evening'); all(); return; } const go = el('button', 'go', 'Next picture'); go.addEventListener('click', () => { let k = n; do k = (k + 1) % EVENING.length; while (filled.has(k)); open(k); }); told.append(go);
  };
  async function watch() { const mine = ++film; told.textContent = ''; tray.hidden = true; for (let i = 0; i < EVENING.length; i++) { scene(i); lineAt(i, false); if (EVENING[i][0].startsWith('kit:')) setTimeout(() => { if (mine === film) pic.actor.go('held'); }, 500); if (EVENING[i][0] === 'ateA') pic.actor.go('after'); await Promise.race([say(q, row), wait(4500)]); if (mine !== film) return; await wait(700); if (mine !== film) return; } all(); $('#evening').dataset.watched = 1; }
  for (const w of SMALL) { const b = el('button', `tile yo t-${TONE[w]}`, w); b.lang = 'yo'; b.dataset.w = w; drag(b, { move: (dx, dy) => { b.style.transform = `translate(${dx}px,${dy}px)`; b.classList.add('held'); }, end: (dx, dy, tap, off) => { const a = b.getBoundingClientRect(), g = $('.gap', out)?.getBoundingClientRect(); b.style.transform = ''; b.classList.remove('held'); if (off) return; if (tap || (g && a.left < g.right + 40 && a.right > g.left - 40 && a.top < g.bottom + 40 && a.bottom > g.top - 40)) put(w, b); } }); tray.append(b); }
  EVENING.forEach((e, i) => { const l = el('li'), b = el('button', '', String(i + 1)); b.setAttribute('aria-label', `Picture ${i + 1}`); b.addEventListener('click', () => open(i)); l.append(b); thumbs.append(l); }); open(0);
}

function recap() {
  const R = [['kit:fe_want', 'want to', 'wantEat'], ['kit:ti_have', 'already: it is done', 'ateA'], ['kit:n_is', '-ing: it is going on now', 'dog'], ['kit:ma_not', 'don’t', 'kit:ma_sunkun_not_cry'], [null, 'it happened, or it is so', 'shoes']];
  for (const [k, en, ex] of R) { const li = el('li', 'recap'), a = el('button', 'tile ' + (k ? 't-' + TONE[KIT[k.slice(4)].display] : 'empty')); if (k) { a.append(yo(KIT[k.slice(4)].display)); a.addEventListener('click', () => say(line(k))); } else { a.disabled = true; a.setAttribute('aria-label', 'nothing in front'); } const t = el('div', 'means2'); t.append(el('span', 'mean', en), sayable(line(ex), { at: 'recap' })); li.append(a, t); $('#recap').append(li); }
}

// ---------------------------------------------------------------- open the page
const raw = await fetch(CONTENT + 'content.json').then((r) => r.json());
for (const w of raw.words) KIT[w.id] = { ...w, audio: w.audio && media(CONTENT + w.audio), image: w.image && media(CONTENT + w.image) };
await loadSentences({ byId: KIT }); preloadSentences([EX.wantEat, EX.ateA]);
Paint.paintKit(Math.min(2.4, 1.2 * Math.min(2, devicePixelRatio || 1)));
for (const [k, n] of [['radio', 'ic_real'], ['tortoise', 'ic_built']]) document.documentElement.style.setProperty('--' + k, `url(${Paint.face(n)})`);
for (const f of [hero, pull, plate, bareVerb, going, dip, dont, busRide, bench, evening, recap]) f();
requestAnimationFrame(clock); document.body.classList.add('ready');
window.__lesson = { NEW, SENSE, meaning, missing, spoken, LOG, done, KIT, EX, BEATS, line, calm };
