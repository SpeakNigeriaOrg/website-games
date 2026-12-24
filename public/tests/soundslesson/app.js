// Letters that surprise you: the first lesson on Yorùbá spelling, for someone who reads English. Six letters, each in the same three steps.
//   hear   two words, each with its picture or its meaning, the letter in red. When both have been heard, one sentence says what the letter is.  Nothing is wrong.
//   turn   a word is heard; which spelling? A true pair is asked as two whole words. Where no pair is held, the word is written with a gap.      Can be failed.
//   mix    all six letters in one short round. Finishing it finishes the lesson.                                                                Can be failed.
// The six letters along the bottom go to any of them at any time. ?letter=o|e|s|gb|p|n starts there; ?at=mix starts the last round. No microphone.
//
// What counts. Words are only ever 'shown': nobody is asked what one means. Answers are about a letter, and the curriculum has no node for a letter
// yet, so they are kept here (yo-soundslesson-v1) and not in the word memory. A touch before the word has been heard is not an answer.
import { createShell, sfx, onTap, memory, progressStrip, finale, shuffle, setPace, el, reducedMotion, HEARD_MS } from '../engine/engine.js';
import { analytics } from '../engine/analytics.js';
import { recordingOf } from '../engine/recording.js';
import { STEPS, idsOf, passes, pieces, sideOf, truePair } from './lesson.js';
import { say, hush, preload } from './voice.js';
import { media } from '../engine/media.js';

setPace(1);
const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search), KIT = '../content/', KEEP = 'yo-soundslesson-v1';
const NEED = 5, MIX = 8, OFF = 2, MOST = 10, MOST_MIX = 24; // right answers needed; steps back for a miss; questions before the two words are heard again
const kept = (() => { try { return { passed: {}, answers: [], ...JSON.parse(localStorage.getItem(KEEP) || '{}') }; } catch { return { passed: {}, answers: [] }; } })();
const keep = () => { try { localStorage.setItem(KEEP, JSON.stringify(kept)); } catch {} };
const LOG = [], log = (...a) => { LOG.push([Math.round(performance.now()), ...a]); if (LOG.length > 800) LOG.shift(); };
let words = {}, steps = [], stage = 'start', step = null, run = 0, touched = new Set(), turn = null, score = 0, asked = 0, bag = [], lastSides = [], missed = {}, lastWord = null;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------- the data, checked before it is used
async function data() {
  const all = (await (await fetch(KIT + 'content.json')).json()).words;
  for (const id of new Set(STEPS.flatMap(idsOf))) { const w = all.find((x) => x.id === id), r = passes(w) && (await recordingOf(id, 'tone', { words: all })); if (r && !r.standIn) words[id] = { id, text: r.display, url: r.url, image: w.image && media(KIT + w.image), gloss: short(w.gloss) }; }
  steps = STEPS.map((s) => {
    const ok = ([a, b]) => words[a] && words[b] && truePair(words[a].text, words[b].text, s), isPair = ok(s.learn), pairs = [s.learn, ...(s.pairs ?? [])].filter(ok);
    const lists = (s.words ?? [[], []]).map((l, i) => l.filter((id) => words[id] && sideOf(words[id].text, s) === i));
    return { ...s, isPair, pairs, lists, ready: s.learn.every((id) => words[id]) && (pairs.length > 0 || lists.every((l) => l.length > 1)) };
  }).filter((s) => s.ready);
  if (!steps.length) throw new Error('no letter has the words it needs'); await preload([...new Set(steps[0].learn)].map((id) => words[id].url)); preload(Object.values(words).map((w) => w.url));
}
/** The dictionary's meaning, its first sense only. */
function short(g) { g = (g ?? '').split(/[;(]/)[0].trim().replace(/\.$/, ''); return g.length > 22 ? g.split(',')[0] : g; }

// ---------------------------------------------------------------- writing
const yo = (t, c = 'yo') => { const b = el('b', c); b.lang = 'yo'; b.textContent = t; return b; };
/** ‹› in a line is Yorùbá, and is marked so. */
function tell(text, aside = '') { $('line').replaceChildren(...text.split(/(‹.*?›)/).filter(Boolean).map((t) => (t[0] === '‹' ? yo(t.slice(1, -1)) : document.createTextNode(t)))); $('aside').textContent = aside; }
/** A word with the step's letter in red, or with a gap where it stands. */
function write(into, w, s, gap = false) { into.replaceChildren(...pieces(w.text, s).map(([t, hit]) => { const e = el('span', hit ? (gap ? 'gap' : 'hit') : ''); if (!(hit && gap)) e.textContent = t; return e; })); return into; }
const light = (b) => { for (const x of document.querySelectorAll('.lit')) x.classList.remove('lit'); b?.classList.add('lit'); };
function speak(w, b) { log('say', w.id); light(b); memory.seen(w.id, true, { kind: 'shown' }); return say(w.url); }

// ---------------------------------------------------------------- the stages
function clear() { run++; hush(); shell.clearIdle(); turn = null; touched = new Set(); light(); $('cards').replaceChildren(); $('boards').replaceChildren(); $('hole').replaceChildren(); $('means').textContent = ''; go(null); }
function go(fn, ready = false) { const b = $('next'); b.hidden = !fn; b.onward = fn; b.classList.toggle('ready', ready); }
function enter(to, s = step, note) {
  clear(); stage = to; step = s; document.body.dataset.stage = to; shell.progressEl.innerHTML = ''; $('back').hidden = to !== 'turn'; row(); log('stage', to, s?.id);
  if (to === 'hear') return hear(note);
  progressStrip(shell, to === 'mix' ? MIX : NEED, ' '); score = asked = 0; bag = []; lastSides = []; if (to === 'mix') missed = {}; question();
}
function row() {
  const n = $('letters'); if (!n.childElementCount) for (const s of steps) { const b = el('button', 'letter'); b.type = 'button'; b.lang = 'yo'; b.dataset.id = s.id; b.textContent = s.letter; onTap(b, () => { sfx.tap(); enter('hear', s); }); n.append(b); }
  for (const b of n.children) { const done = !!kept.passed[b.dataset.id]; b.classList.toggle('on', stage !== 'mix' && b.dataset.id === step?.id); b.classList.toggle('done', done); b.setAttribute('aria-label', `The letter ${b.textContent}${done ? ', done' : ''}`); }
}
function hear(note) {
  const s = step, two = s.learn.map((id) => words[id]); tell(note ?? (s.isPair ? 'Two words. Only the red part is different. Touch each one.' : 'Touch each word. Listen to the red letter.'));
  two.forEach((w, i) => {
    const b = el('button', 'card'), t = el('span', 'word'), m = el('span', 'gloss'); b.type = 'button'; b.dataset.choice = ''; b.dataset.id = w.id; t.lang = 'yo'; write(t, w, s); m.textContent = w.gloss;
    if (w.image) { const p = el('img'); p.src = w.image; p.alt = ''; p.draggable = false; b.append(p); } else b.classList.add('plain'); b.append(t, m); b.setAttribute('aria-label', `${w.text}: ${w.gloss}`); $('cards').append(b);
    onTap(b, async () => {
      const mine = ++run; touched.add(i); const ok = await speak(w, b); if (!ok || mine !== run || stage !== 'hear') return; light();
      if (touched.size === 2) { tell(s.tell, s.isPair ? '' : 'These two words are not a pair: other letters differ too.'); go(() => enter('turn'), true); }
    });
  });
  shell.armIdle(7000);
}
/** The next question of a step: { w, side, s, pair }. Never the same side four times running, never the same word twice running. */
function deal() {
  const s = stage === 'mix' ? (bag.length ? bag : (bag = shuffle(steps))).shift() : step; let side = Math.random() < 0.5 ? 0 : 1; if (lastSides.length === 3 && lastSides.every((x) => x === side)) side = 1 - side; lastSides = [...lastSides, side].slice(-3);
  // a step may hold pairs and gap words both: take turns
  const asPair = s.pairs.length && (!s.lists[0].length || asked % 2 === 1), from = asPair ? s.pairs.map((p) => p[side]) : s.lists[side], fresh = from.filter((id) => id !== lastWord), id = shuffle(fresh.length ? fresh : from)[0]; lastWord = id;
  return { s, side, w: words[id], pair: asPair ? s.pairs.find((p) => p[side] === id).map((x) => words[x]) : null };
}
function question() {
  clear(); asked++; const q = deal(), t = (turn = { ...q, open: 0, done: false, close: shell.decision({ options: 2, by: 'sound' }) }); shell.question(); pips();
  tell(t.pair ? 'Listen. Which word is it?' : 'Listen. Which letter goes in the gap?'); $('hole').hidden = !!t.pair; if (!t.pair) write($('hole'), t.w, t.s, true);
  [0, 1].forEach((i) => { const b = el('button', 'board'); b.type = 'button'; b.dataset.choice = ''; b.dataset.side = i; b.lang = 'yo'; t.pair ? write(b, t.pair[i], t.s) : b.append(yo(t.s.sides[i], 'hit')); b.setAttribute('aria-label', t.pair ? t.pair[i].text : t.s.sides[i]); onTap(b, () => answer(t, i)); $('boards').append(b); });
  ask(t);
}
const pips = () => [...shell.progressEl.children].forEach((x, i) => x.classList.toggle('filled', i < score));
function ask(t = turn) { if (!t || t.done) return; log('ask', t.w.id); say(t.w.url, () => { t.open ||= performance.now() + HEARD_MS; }).then((ok) => { if (ok && turn === t && !t.done) shell.armIdle(6000); }); }
async function answer(t, i) {
  if (turn !== t) return; if (t.done) { if (t.skip && performance.now() > t.skip) t.on(); return; }
  if (!t.open || performance.now() < t.open) { sfx.tick(); log('early'); return; }
  const right = i === t.side, mine = ++run, b = [...$('boards').children], need = stage === 'mix' ? MIX : NEED; t.done = true; t.close(right); shell.clearIdle(); log('answer', t.s.id, t.w.id, right); memory.seen(t.w.id, true, { kind: 'shown' });
  kept.answers = [...kept.answers, { letter: t.s.id, word: t.w.id, against: t.pair ? t.pair[1 - t.side].id : null, right, mix: stage === 'mix', t: Date.now() }].slice(-200); keep();
  t.on = () => { if (turn !== t) return; t.on = () => {}; onward(need); };
  $('hole').hidden = false; write($('hole'), t.w, t.s); $('means').textContent = t.w.gloss; b[t.side].classList.add(right ? 'right' : 'this');
  if (right) { score++; pips(); sfx.pop(); navigator.vibrate?.(10); tell('Yes.'); t.skip = performance.now() + 350; await wait(1000); if (mine === run) t.on(); return; }
  // a miss: both sides, one after the other, each lit as it sounds. Without a true pair, the other side is the lesson's own example word.
  missed[t.s.id] = (missed[t.s.id] ?? 0) + 1; score = Math.max(0, score - OFF); pips(); sfx.boing(); analytics.miss?.(); b[i].classList.add('no'); t.skip = performance.now() + 1200;
  const other = t.pair ? t.pair[1 - t.side] : words[t.s.learn[1 - t.side]], both = t.side ? [other, t.w] : [t.w, other]; tell(`It was ‹${t.w.text}›. Hear the two side by side.`);
  if (!t.pair) both.forEach((w, k) => { b[k].replaceChildren(write(el('span', 'small'), w, t.s)); b[k].setAttribute('aria-label', w.text); });
  await wait(450); for (const k of [0, 1]) { if (mine !== run || !(await speak(both[k], b[k])) || mine !== run) return; await wait(280); } light(); await wait(450); if (mine === run) t.on();
}
function onward(need) {
  if (score >= need) {
    if (stage === 'mix') return finish(); kept.passed[step.id] = Date.now(); keep(); sfx.cheer(); const next = steps.slice(steps.indexOf(step) + 1).concat(steps).find((s) => !kept.passed[s.id]); return next ? enter('hear', next) : enter('mix');
  }
  if (asked < (stage === 'mix' ? MOST_MIX : MOST)) return question();
  const s = stage === 'mix' ? steps.reduce((a, x) => ((missed[x.id] ?? 0) > (missed[a.id] ?? 0) ? x : a)) : step; delete kept.passed[s.id]; keep(); enter('hear', s, 'Let us hear these two again. Touch each one.');
}
function finish() { clear(); stage = 'end'; document.body.dataset.stage = 'end'; finale('<p class="fin">You heard the difference in all these letters.</p>', () => { kept.passed = {}; keep(); enter('hear', steps[0]); }, { best: false }); }

// ---------------------------------------------------------------- the shell
let nagged = 0; addEventListener('pointerdown', () => { const over = nagged > 2; nagged = 0; if (over) shell.armIdle(9000); }, true); // left alone, the page asks or nudges twice and then waits in peace
const shell = createShell({
  kit: false,
  onStart: async () => { await ready; shell.unlock(); const s = steps.find((x) => x.id === Q.get('letter')) ?? steps.find((x) => !kept.passed[x.id]); s && Q.get('at') !== 'mix' ? enter('hear', s) : enter('mix', steps[0]); },
  replay: async () => ask(),
  onIdle: () => { if (nagged++ >= 2) return; if (turn) return ask(); if (stage !== 'hear') return; const b = [...$('cards').children].find((x, i) => !touched.has(i)); if (b && !reducedMotion()) b.animate([{ rotate: '0deg' }, { rotate: '-2deg' }, { rotate: '2deg' }, { rotate: '0deg' }], 420); shell.armIdle(9000); },
});
onTap($('ear'), () => ask());
onTap($('next'), () => { const f = $('next').onward; if (f) { sfx.tap(); f(); } });
onTap($('back'), () => { sfx.tap(); enter('hear'); });
for (const n of ['next', 'back', 'home', 'go', 'again', 'say']) document.documentElement.style.setProperty('--' + n, `url(${window.Wall.sign(n)})`);
const layout = () => { const c = $('wall'); if (c.width !== innerWidth || c.height !== innerHeight) { c.width = innerWidth; c.height = innerHeight; window.Wall.paint(c); } };
addEventListener('resize', layout); document.body.dataset.stage = 'start'; $('next').hidden = $('back').hidden = true; layout();
const ready = data();

window.__game = { LOG, NEED, MIX, MOST, STEPS, truePair, get steps() { return steps; }, get words() { return words; }, get stage() { return stage; }, get step() { return step?.id; }, get score() { return score; }, get asked() { return asked; }, get kept() { return kept; },
  get turn() { return turn && { letter: turn.s.id, id: turn.w.id, side: turn.side, pair: !!turn.pair, open: !!turn.open && performance.now() >= turn.open, done: turn.done }; } };
