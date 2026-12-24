// Low, middle, high: the first lesson about tone. One painted wall with three chalk lines, the three heights of the voice.
//   hear   two words with the same letters: touch each picture, hear it, see its mark and its pitch.                      Nothing is wrong.
//   marks  one syllable at three heights: what each mark says, one sentence each.                                         Nothing is wrong.
//   which  a word is heard and one of the two pictures is chosen. A miss plays both, slowly, one beside the other.        Can be failed.
//   sort   three syllables, each to its line. The first time their marks show; after that they are hidden: only the ear.  Can be failed.
// ?at=marks|which|sort starts there. Teaching data: lesson.js. Sound: voice.js. No microphone.
//
// What counts. hear and marks: 'shown'. which: 'chosen' out of two, to the node of the pair, never to the words' meanings (they are shown).
// sort: only with hidden marks, 'chosen' out of three. A touch before the word has been heard is not an answer.
import { createShell, sfx, onTap, memory, progressStrip, finale, shuffle, path, setPace, el, reducedMotion, HEARD_MS } from '../engine/engine.js';
import { analytics } from '../engine/analytics.js';
import { recordingOf } from '../engine/recording.js';
import { PAIRS, SETS, TONES, NAME, EXPLAIN, HEIGHT, passes, onItsLine } from './lesson.js';
import { say, hush, preload } from './voice.js';
import { media } from '../engine/media.js';

setPace(1);
const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search), KIT = '../content/';
const NEED = 6, OFF = 2, MOST = 20, SORTS = 3, MOST_SORTS = 9; // which: six up, two back for a miss; sort: three clean ones, one back for a miss
let pairs = [], sets = [], stage = 'start', strip = null, run = 0, touched = new Set(), shown = [], turn = null, asked = 0, score = 0, last = [], sort = null, sorts = 0, clean = 0, setAt = 0, askedIn = 0;
const LOG = [], log = (...a) => { LOG.push([Math.round(performance.now()), ...a]); };

// ---------------------------------------------------------------- the data, checked before it is used
/** Yorùbá inside an English sentence is marked as Yorùbá. Pieces: a string, or { yo }. */
function tell(...bits) { $('line').replaceChildren(...bits.map((b) => { if (typeof b === 'string') return document.createTextNode(b); const s = el('b', 'yo'); s.lang = 'yo'; s.textContent = b.yo; return s; })); }
async function data() {
  const words = (await (await fetch(KIT + 'content.json')).json()).words, tunes = await (await fetch(KIT + 'melodies.json')).json(), found = [];
  for (const p of PAIRS) {
    const rows = p.ids.map((id) => words.find((w) => w.id === id)); if (!rows.every(passes) || new Set(rows.map((w) => w.voice)).size > 1) continue;
    const items = await Promise.all(rows.map(async (w) => {
      const r = await recordingOf(w.id, 'tone', { words }), m = tunes.words[w.id], n = w.naturalSyllables?.[0]; if (!r || r.standIn || !m?.clear || m.syl.length !== 1 || !n || !onItsLine(m.syl[0][4], m.syl[0][1])) return null;
      const a = Math.ceil(n.vowelStartS / tunes.stepS), z = Math.floor(n.vowelEndS / tunes.stepS), pitch = m.pitch.slice(a, z + 1).filter((v) => v !== null);
      return { id: w.id, text: r.display, gloss: w.gloss, tone: m.syl[0][1], image: media(KIT + w.image), url: r.url, span: [Math.max(0, n.startS - 0.03), n.endS + 0.04], pitch, node: p.node, lead: (n.vowelStartS - n.startS + 0.03) / (n.endS - n.startS + 0.07) };
    }));
    if (items.every(Boolean)) found.push(items);
  }
  pairs = found; sets = SETS.map((s) => s.map((x) => ({ ...x, url: new URL(media(KIT + x.audio), location.href).href })));
}

// ---------------------------------------------------------------- the board: three chalk lines, letters standing on them, the voice in white
const NS = 'http://www.w3.org/2000/svg', svg = (t, a, into) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); into?.append(e); return e; };
let G = null; const LEFT = 78;
function measure() { const r = $('board').getBoundingClientRect(), H = r.height, gap = (H - 34) / 3, y = { high: gap + 4, mid: 2 * gap + 4, low: 3 * gap + 4 }; G = { W: r.width, H, gap, y, font: Math.min(60, gap * 0.74) }; }
const yOf = (st) => G.y.mid - ((st - HEIGHT.mid) / (HEIGHT.high - HEIGHT.mid)) * G.gap; // semitones; the lines are about where this speaker's three heights lie
/** The shape is as measured. One recording is said a little higher or lower than another, so the whole of it is moved until its middle is by
 * the line it is named for: a stroke must not stand at one height and be labelled another. */
const settle = (p, tone, most = 0.6) => { const d = p.reduce((a, b) => a + b, 0) / p.length - HEIGHT[tone], by = Math.max(-most, Math.min(most, d)) - d; return p.map((v) => v + by); };
/** The measured pitch without its tremble: each point becomes the average of itself and its neighbours, three times over. */
const smooth = (p) => { for (let k = 0; k < 3; k++) p = p.map((v, i) => { const q = p.slice(Math.max(0, i - 1), i + 2); return q.reduce((a, b) => a + b, 0) / q.length; }); return p; };
/** marks: { item, col, of, letter (written or not), voice (its pitch drawn or not) } */
function board() {
  measure(); const box = $('board'); box.querySelector('svg')?.remove(); const s = svg('svg', { width: G.W, height: G.H, 'aria-hidden': 'true' }); box.prepend(s);
  for (const t of TONES) {
    const y = G.y[t]; svg('path', { class: 'chalk', d: `M8 ${y} Q${G.W * 0.3} ${y - 1.5} ${G.W * 0.55} ${y + 0.8} T${G.W - 8} ${y}` }, s);
    if (t !== 'mid') svg('path', { class: 'lean', d: t === 'high' ? `M20 ${y - 27} l16 -15` : `M20 ${y - 42} l16 15` }, s); // the mark, at the end of its line
    svg('text', { class: 'name', x: 10, y: y - 6 }, s).textContent = NAME[t];
  }
  for (const m of shown) {
    const w = (G.W - LEFT) / m.of, x = LEFT + w * m.col, y = G.y[m.item.tone];
    if (m.letter) { const t = svg('text', { class: 'letter', x: x + 4, y: y - 5, 'font-size': G.font, lang: 'yo' }, s); t.textContent = m.item.text; m.w = t.getComputedTextLength(); }
    if (m.voice) {
      const at = x + (m.letter ? m.w + 12 : m.gap ?? 12), len = Math.max(34, Math.min(x + w - at - 8, 110)), p = settle(smooth(m.item.pitch), m.item.tone), d = 'M' + p.map((v, i) => `${(at + (len * i) / (p.length - 1)).toFixed(1)} ${yOf(v).toFixed(1)}`).join(' L');
      for (const c of ['voice under', 'voice']) { const e = svg('path', { class: c, d, pathLength: 1 }, s); if (m.play && !reducedMotion()) e.animate([{ strokeDasharray: '0 2' }, { strokeDasharray: '1 2' }], { duration: m.play, delay: m.wait ?? 0, fill: 'backwards' }); }
    }
    m.play = 0;
  }
}
/** Says an item and draws its voice as it sounds. */
function speak(m, slow = false) { m.voice = true; log('say', m.item.text, slow ? 'slow' : ''); return say(m.item, { slow, onStart: (ms) => { m.wait = ms * (m.item.lead ?? 0.12); m.play = ms * 0.75; board(); } }); }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------- the four stages
function clear() { run++; hush(); shell.clearIdle(); shown = []; turn = null; sort = null; touched = new Set(); $('top').replaceChildren(); $('board').querySelectorAll('.ln').forEach((e) => e.remove()); go(null); }
/** The arrow: hidden, there, or ready (it nudges). what: its name for a screen reader. */
function go(fn, ready = false, what = 'Go on') { const b = $('next'); b.hidden = !fn; b.onward = fn; b.classList.toggle('ready', ready); b.setAttribute('aria-label', what); fn ? (b.dataset.choice = '') : delete b.dataset.choice; }
function enter(to, note) {
  clear(); stage = to; document.body.dataset.stage = to; $('back').hidden = to === 'hear'; log('stage', to); shell.progressEl.innerHTML = ''; strip = null;
  ({ hear, marks, which, sort: sorting })[to](note);
}
function photo(item, fn) { const b = el('button', 'photo'), i = el('img'); b.type = 'button'; b.dataset.choice = ''; b.dataset.id = item.id; i.src = item.image; i.alt = ''; i.draggable = false; b.setAttribute('aria-label', 'picture: ' + item.gloss); b.append(el('i', 'nail'), i); onTap(b, fn); $('top').append(b); return b; }
const light = (b) => { for (const x of document.querySelectorAll('.lit')) x.classList.remove('lit'); b?.classList.add('lit'); };

function hear(note) {
  const pair = pairs[0]; tell(note ?? 'Touch each picture and listen.');
  pair.forEach((item, col) => { const m = { item, col, of: 2, letter: false, voice: false }; shown.push(m); const b = photo(item, async () => {
    const mine = ++run; m.letter = true; touched.add(col); light(b); memory.seen(item.id, true, { kind: 'shown' }); memory.seen(item.node, true, { kind: 'shown' });
    if (touched.size === 2) go(() => enter('marks'), true); tell({ yo: item.text }, ': ' + item.gloss + '. ' + (touched.size === 1 ? 'The white line is the voice.' : '')); const ok = await speak(m); if (!ok || mine !== run || stage !== 'hear') return;
    if (touched.size === 2) { const up = pair.find((x) => x.tone === 'high'); await wait(500); if (mine === run) tell('Same letters, but the voice goes higher in ', { yo: up.text }, ', so it is a different word.'); }
  }); });
  board(); shell.armIdle(7000);
}

function marks(note) {
  tell(note ?? 'In Yorùbá the voice has three heights. Touch each one.');
  sets[0].forEach((item, col) => { const m = { item, col, of: 3, letter: true, voice: false }; shown.push(m); const b = piece(item, true); $('top').append(b); onTap(b, () => { run++; touched.add(col); light(b); if (touched.size === 3) go(() => enter('which'), true); tell(EXPLAIN[item.tone]); speak(m); }); });
  board(); shell.armIdle(7000);
}

function piece(item, open) { const b = el('button', 'piece' + (open ? '' : ' shut')); b.type = 'button'; b.dataset.choice = ''; if (open) { b.lang = 'yo'; b.textContent = item.text; } b.setAttribute('aria-label', open ? item.text : 'a sound'); return b; }

function which() { strip = progressStrip(shell, NEED, ' '); score = 0; asked = 0; last = []; askedIn++; question(); }
function pips() { [...shell.progressEl.children].forEach((s, i) => s.classList.toggle('filled', i < score)); }
function question() {
  if (stage !== 'which') return; clear(); asked++; const pair = pairs[(asked - 1) % pairs.length]; let i = Math.random() < 0.5 ? 0 : 1; if (last.length === 3 && last.every((x) => x === i)) i = 1 - i; last = [...last, i].slice(-3); // never the same word four times running
  tell('Listen. Which picture is it?'); const t = (turn = { item: pair[i], pair, open: 0, done: false, close: shell.decision({ options: 2, by: 'tone' }) }); shell.question();
  for (const item of shuffle(pair)) photo(item, () => answer(t, item)); board(); ask(t);
}
function ask(t = turn) { if (!t || t.done) return; log('ask', t.item.id); say(t.item, { onStart: () => { t.open ||= performance.now() + HEARD_MS; } }).then((ok) => { if (ok && turn === t && !t.done) shell.armIdle(6000); }); }
async function answer(t, item) {
  if (turn !== t) return; if (t.done) { if (t.skip && performance.now() > t.skip) t.on(); return; }
  if (!t.open || performance.now() < t.open) { sfx.tick(); log('early'); return; }
  const right = item === t.item, mine = ++run, btn = (x) => $('top').querySelector(`[data-id="${x.id}"]`), order = [...$('top').children].map((b) => t.pair.find((x) => x.id === b.dataset.id));
  t.done = true; t.close(right); shell.clearIdle(); log('answer', right); memory.seen(t.item.node, right, { kind: 'chosen', choices: 2 }); for (const x of t.pair) memory.seen(x.id, true, { kind: 'shown' });
  t.on = () => { if (turn !== t) return; t.on = () => {}; score >= NEED ? enter('sort') : asked >= MOST ? enter('hear', 'Let us hear the two again. Touch each picture.') : question(); };
  shown = order.map((x, col) => ({ item: x, col, of: 2, letter: right ? x === t.item : true, voice: right && x === t.item })); const of = (x) => shown.find((m) => m.item === x);
  if (right) { score++; pips(); sfx.pop(); navigator.vibrate?.(10); btn(item).classList.add('right'); tell('Yes. ', { yo: item.text }, `: the ${NAME[item.tone]} voice.`); board(); t.skip = performance.now() + 350; await wait(score >= NEED ? 1400 : 1000); if (mine === run) t.on(); return; }
  score = Math.max(0, score - OFF); pips(); sfx.boing(); analytics.miss?.(); btn(item).classList.add('no'); btn(t.item).classList.add('this'); tell('That was ', { yo: t.item.text }, '. Hear them both, slowly.'); board(); t.skip = performance.now() + 900;
  await wait(420); for (const x of order) { if (mine !== run) return; light(btn(x)); if (!(await speak(of(x), true))) return; await wait(260); } if (mine === run) { light(); await wait(300); if (mine === run) t.on(); }
}

function sorting() { strip = progressStrip(shell, SORTS, ' '); clean = 0; sorts = 0; setAt = 0; deal(); }
const HIDE_FROM = 1; // clean sorts before the marks are hidden
function deal() {
  if (stage !== 'sort') return; clear(); [...shell.progressEl.children].forEach((s, i) => s.classList.toggle('filled', i < clean)); const open = clean < HIDE_FROM, set = sets[setAt++ % sets.length]; sorts++;
  sort = { open, at: { high: null, mid: null, low: null }, held: null, done: false, close: shell.decision({ options: 3, by: 'tone' }) }; const S = sort; shell.question();
  S.parts = shuffle(set).map((item) => { const p = { item, b: piece(item, open), heard: false }; $('top').append(p.b); grab(p, S); return p; });
  measure(); for (const t of TONES) { const l = el('button', 'ln'); l.type = 'button'; l.dataset.choice = ''; l.dataset.tone = t; l.setAttribute('aria-label', NAME[t] + ' line'); Object.assign(l.style, { top: G.y[t] - G.gap + 'px', height: G.gap + 'px' }); onTap(l, (e) => { if (!e.target.closest?.('.piece')) put(S, S.held, t); }, { feedback: false }); $('board').append(l); }
  tell(open ? 'Touch one, hear it, then touch its line: high, middle or low.' : 'Now the marks are hidden. Listen, and put each one on its line.'); board(); shell.armIdle(8000);
}
/** Touch a piece: it speaks and is held. Drag it, or touch a line. */
function grab(p, S) {
  let from = null; const b = p.b;
  onTap(b, () => { if (S !== sort) return; if (S.done) { speakAlone(p.item); return; } p.heard = true; S.held = p; light(b); log('hold', p.item.text); say(p.item); });
  b.addEventListener('pointerdown', (e) => { if (S.done) return; from = [e.clientX, e.clientY]; try { b.setPointerCapture(e.pointerId); } catch {} });
  b.addEventListener('pointermove', (e) => { if (!from) return; const x = e.clientX - from[0], y = e.clientY - from[1]; if (b.classList.contains('drag') || Math.hypot(x, y) > 12) { b.classList.add('drag'); b.style.translate = `${x}px ${y}px`; } });
  const drop = (e) => { if (!from) return; from = null; if (!b.classList.contains('drag')) return; b.classList.remove('drag'); b.style.translate = ''; if (e.type === 'pointercancel' || S !== sort) return; const over = [...document.querySelectorAll('.ln')].find((l) => { const r = l.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; }); over ? put(S, p, over.dataset.tone) : put(S, p, null); };
  b.addEventListener('pointerup', drop); b.addEventListener('pointercancel', drop);
}
const speakAlone = (item) => { const m = shown.find((x) => x.item === item); if (m) speak(m); };
function put(S, p, tone) {
  if (S !== sort || S.done) return; if (!p) { sfx.tick(); return; } const from = TONES.find((t) => S.at[t] === p) ?? null, there = tone && S.at[tone]; if (from === tone) return;
  const place = (q, t) => { if (t) { S.at[t] = q; $('board').querySelector(`[data-tone="${t}"]`).append(q.b); } else $('top').append(q.b); };
  if (from) S.at[from] = null; if (there) place(there, from); place(p, tone); S.held = null; light(); sfx.pop(); log('put', p.item.text, tone);
  const full = TONES.every((t) => S.at[t]); go(full ? () => judge(S) : null, full, 'Check'); if (full) tell('Touch them again to listen. Then touch the arrow.');
}
async function judge(S) {
  if (S !== sort || S.done) return; const good = Object.fromEntries(TONES.map((t) => [t, S.at[t].item.tone === t])), right = TONES.every((t) => good[t]), mine = ++run;
  S.done = true; S.close(right); go(null); shell.clearIdle(); log('sorted', right, S.open ? 'marks shown' : 'by ear'); $('board').classList.add('judged');
  if (!S.open) { const ok = (tone) => TONES.some((t) => S.at[t].item.tone === tone && t === tone); memory.seen('sound:mid', ok('mid'), { kind: 'chosen', choices: 3 }); memory.seen('sound:high-low', ok('high') && ok('low'), { kind: 'chosen', choices: 3 }); }
  for (const p of S.parts) { p.b.classList.add(good[TONES.find((t) => S.at[t] === p)] ? 'right' : 'no'); p.b.classList.remove('shut'); p.b.lang = 'yo'; p.b.textContent = p.item.text; p.b.setAttribute('aria-label', p.item.text); }
  if (right) { clean++; sfx.cheer(); } else { clean = Math.max(0, clean - 1); sfx.boing(); analytics.miss?.(); }
  [...shell.progressEl.children].forEach((s, i) => s.classList.toggle('filled', i < clean)); tell(right ? 'Yes: low, middle, high.' : 'Not yet. They go like this: low, middle, high.'); await wait(right ? 300 : 800); if (mine !== run) return;
  for (const p of S.parts) $('board').querySelector(`[data-tone="${p.item.tone}"]`).append(p.b);
  go(() => { if (clean >= SORTS) finish(); else if (sorts >= MOST_SORTS) enter('marks', 'Let us look at the marks again. Touch each one.'); else deal(); }, true);
  shown = [...S.parts].map((p) => ({ item: p.item, col: 0, of: 1, letter: false, voice: false, gap: p.b.offsetWidth + 20 })); for (const t of ['low', 'mid', 'high']) { const m = shown.find((x) => x.item.tone === t), b = S.parts.find((p) => p.item === m.item).b; light(b); if (!(await speak(m, !right))) return; await wait(140); if (mine !== run) return; } light();
}
function finish() { clear(); stage = 'end'; document.body.dataset.stage = 'end'; finale(`<p class="fin">You can hear low, middle and high.</p>`, () => enter('which'), { best: false }); }

// ---------------------------------------------------------------- the shell
let nagged = 0; addEventListener('pointerdown', () => { const over = nagged > 2; nagged = 0; if (over) shell.armIdle(9000); }, true); // left alone, the page asks or nudges twice and then waits in peace
const shell = createShell({
  kit: false,
  onStart: async () => { await ready; shell.unlock(); const at = Q.get('at'); enter(['marks', 'which', 'sort'].includes(at) ? at : path.active && path.level === 3 ? 'which' : 'hear'); },
  replay: async () => { if (stage === 'which') ask(); },
  onIdle: () => { if (nagged++ >= 2) return; if (stage === 'which') return ask(); const b = [...$('top').children].find((x, i) => !touched.has(i)) ?? null; if (b && !reducedMotion()) b.animate([{ rotate: '0deg' }, { rotate: '-3deg' }, { rotate: '3deg' }, { rotate: '0deg' }], 420); if (stage !== 'end') shell.armIdle(9000); },
});
onTap($('next'), () => { const f = $('next').onward; if (f) { sfx.tap(); f(); } });
onTap($('back'), () => { sfx.tap(); enter({ marks: 'hear', which: 'marks', sort: 'which' }[stage] ?? 'hear'); });
for (const n of ['next', 'back', 'home', 'go', 'again', 'say']) document.documentElement.style.setProperty('--' + n, `url(${window.Wall.sign(n)})`);
const layout = () => { const c = $('wall'); if (c.width !== innerWidth || c.height !== innerHeight) { c.width = innerWidth; c.height = innerHeight; window.Wall.paint(c); } board(); for (const l of document.querySelectorAll('.ln')) Object.assign(l.style, { top: G.y[l.dataset.tone] - G.gap + 'px', height: G.gap + 'px' }); };
addEventListener('resize', layout); document.body.dataset.stage = 'start'; $('next').hidden = $('back').hidden = true; layout();
const ready = data().then(() => { if (!pairs.length) throw new Error('no pair passes the checks'); preload([...pairs.flat(), ...sets.flat()]); });
document.fonts.load('700 40px Andika', 'ọ̀').then(board);

window.__game = { LOG, NEED, OFF, SORTS, get stage() { return stage; }, get pairs() { return pairs; }, get turn() { return turn && { id: turn.item.id, open: !!turn.open && performance.now() >= turn.open, done: turn.done }; }, get asked() { return asked; }, get score() { return score; }, get clean() { return clean; }, get sorts() { return sorts; }, get askedIn() { return askedIn; },
  get sort() { return sort && { open: sort.open, done: sort.done, parts: sort.parts.map((p) => ({ b: p.b, tone: p.item.tone, text: p.item.text })) }; } };
