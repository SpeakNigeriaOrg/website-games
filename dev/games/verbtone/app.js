// The verb that goes up: a low verb is said in the middle when a noun follows it. A lesson, not a test.
//   show   a verb alone, then a recorded sentence where a noun follows. Its letters climb from the low line to the middle one as it sounds.
//   pair   the same verb in two sentences: before a noun, and before a small word like "it", where it stays low.
//   try    a verb and a sentence with the verb covered. Guess the line, then hear it. A wrong guess plays the answer and shows it; that is all.
// Everything can be heard again at any time. ?at=pair|try starts there. What is taught: lesson.js. Measured pitch: tunes.json.
// Sentences are always played whole (engine/sentences.js) and never cut or joined; a verb alone is its own recording, never a stand-in.
// A guess is not reported to the learner's memory as knowing a word: nothing here asks what a word means.
import { createShell, sfx, onTap, memory, progressStrip, finale, setPace, el, reducedMotion } from '../engine/engine.js';
import { recordingOf } from '../engine/recording.js';
import { loadSentences } from '../engine/sentences.js';
import { say, hush, preload } from '../tonelesson/voice.js';
import { SHOW, PAIRS, TRY, RULE } from './lesson.js';
import { media } from '../engine/media.js';

setPace(1);
const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search), KIT = '../content/';
let steps = [], at = -1, run = 0, sides = [], turn = null, tunes = null, S = null; const LOG = [], log = (...a) => LOG.push([Math.round(performance.now()), ...a]);
const bare = (t) => t.replace(/[.,!?;:]/g, ''), mid = (t) => t.normalize('NFD').replace(/\u0300/g, '').normalize('NFC'), cap = (t) => t[0].toUpperCase() + t.slice(1);

// ---------------------------------------------------------------- the data, checked before it is used
async function data() {
  const get = (f) => fetch(f).then((r) => { if (!r.ok) throw new Error(`${f} ${r.status}`); return r.json(); }), [content, t] = await Promise.all([get(KIT + 'content.json'), get('tunes.json')]), words = content.words, byId = Object.fromEntries(words.map((w) => [w.id, w])); tunes = t;
  S = await loadSentences({ byId }); const written = new Set(S.all().flatMap((id) => S.sentence(id).words.map((x) => bare(x).normalize('NFC').toLowerCase())));
  const word = async (id) => { const w = byId[id], r = await recordingOf(id, 'tone', { words }), m = tunes.words[id], own = m?.audio === w?.audio; if (!r || r.standIn) return null; return { kind: 'word', id, text: r.display, gloss: w.gloss, image: w.image && media(KIT + w.image), url: r.url, span: own ? m.speech : undefined, tune: own ? m : null, low: true }; };
  const said = (s) => { const e = S.sentence(s.ex), m = tunes.sentences[s.ex]; if (!e || e.captureFault) return null; return { kind: 'sentence', ...s, id: s.ex, words: e.words, text: bare(e.words[s.verb]), next: bare(e.words.slice(s.after[0], s.after[1] + 1).join(' ')), gloss: cap(e.gloss), tune: m?.audio === e.audio ? m : null }; };
  const add = (kind, a, b) => { if (a && b) steps.push({ kind, sides: [a, b] }); else console.warn('left out, a recording is not usable:', kind, a?.id, b?.id); };
  for (const s of SHOW) add('show', await word(s.word), said(s));
  for (const [a, b] of PAIRS) add('pair', said(a), said(b));
  for (const s of TRY) { const w = await word(s.word); if (w && !written.has(mid(w.text))) throw new Error('no sentence writes ' + mid(w.text)); add('try', w, said(s)); }
}

// ---------------------------------------------------------------- the board: three chalk lines, the verb's letters on them, its voice in white
const NS = 'http://www.w3.org/2000/svg', svg = (t, a, into) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); into?.append(e); return e; };
let G = null; const LEFT = 80, STEP = 2.7; // semitones from one line to the next, about this voice's own distance
function measure() { const r = $('board').getBoundingClientRect(), H = r.height, gap = (H - 6) / 3.45; G = { W: r.width, H, gap, y: { high: gap * 0.85, mid: 1.85 * gap, low: 2.85 * gap }, font: Math.min(54, gap * 0.7), col: (r.width - LEFT) / 2 }; }
const smooth = (p) => { for (let k = 0; k < 2; k++) p = p.map((v, i) => { const q = p.slice(Math.max(0, i - 1), i + 2); return q.reduce((a, b) => a + b, 0) / q.length; }); return p; };
/** The shape is as measured. One sentence is said higher or lower than another, so the whole stroke is moved until its middle is by the line the
 * verb is named for: before, nu in one sentence was called the middle voice and drawn at the high line. */
const settle = (p, low, most = 0.5) => { const d = p.reduce((a, b) => a + b, 0) / p.length + (low ? STEP : 0), by = Math.max(-most, Math.min(most, d)) - d; return p.map((v) => v + by); };
const lineOf = (s) => G.y[s.low ? 'low' : 'mid'];
function board() {
  measure(); const box = $('board'); box.querySelector('svg')?.remove(); const s = svg('svg', { width: G.W, height: G.H, 'aria-hidden': 'true' }); box.prepend(s);
  for (const t of ['high', 'mid', 'low']) { const y = G.y[t]; svg('path', { class: 'chalk', d: `M8 ${y} Q${G.W * 0.3} ${y - 1.5} ${G.W * 0.55} ${y + 0.8} T${G.W - 8} ${y}` }, s); svg('text', { class: 'name', x: 8, y: y - 6 }, s).textContent = { high: 'high', mid: 'middle', low: 'low' }[t]; }
  sides.forEach((side, col) => {
    if (!side.on) return; const x = LEFT + G.col * col, y = lineOf(side), t = svg('text', { class: 'letter', x: x + 2, y: y - 6, 'font-size': G.font, lang: 'yo' }, s); t.textContent = side.text; const w = t.getComputedTextLength();
    if (side.climb && !reducedMotion()) { // from where it stood alone to where it is now; the low mark stays on until it is half way
      const from = sides[0], dx = -G.col, dy = lineOf(from) - y, half = side.low ? 0 : 230; if (half) { t.textContent = from.text; setTimeout(() => { t.textContent = side.text; }, half); }
      t.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.3,.1,.2,1.15)' });
    }
    if (side.tune && side.voice) {
      const a = x + w + 9, len = Math.max(26, Math.min(x + G.col - a - 6, 96)), p = settle(smooth(side.tune.pitch), side.low), d = 'M' + p.map((v, i) => `${(a + (len * i) / (p.length - 1)).toFixed(1)} ${Math.max(6, Math.min(G.H - 6, G.y.mid - (v / STEP) * G.gap)).toFixed(1)}`).join(' L');
      for (const c of ['voice under', 'voice']) { const e = svg('path', { class: c, d, pathLength: 1 }, s); if (side.play && !reducedMotion()) e.animate([{ strokeDasharray: '0 2' }, { strokeDasharray: '1 2' }], { duration: side.play, delay: side.wait ?? 0, fill: 'backwards' }); }
    }
    side.climb = false; side.play = 0;
  });
  for (const b of box.querySelectorAll('.guess')) { const h = Math.max(56, Math.min(80, G.gap - 6)); Object.assign(b.style, { left: LEFT + G.col - 4 + 'px', width: Math.min(150, G.col - 4) + 'px', height: h + 'px', top: G.y[b.dataset.tone] - h - 2 + 'px', fontSize: Math.min(44, h * 0.6) + 'px' }); }
}

// ---------------------------------------------------------------- the two cards
function tell(...bits) { $('line').replaceChildren(...bits.map((b) => { if (typeof b === 'string') return document.createTextNode(b); const s = el('b', 'yo'); s.lang = 'yo'; s.textContent = b.yo; return s; })); }
const light = (b) => { for (const x of document.querySelectorAll('.card.lit')) x.classList.remove('lit'); b?.classList.add('lit'); };
function card(side) {
  const b = el('button', 'card ' + side.kind); b.type = 'button'; b.dataset.choice = ''; b.setAttribute('aria-label', (side.kind === 'word' ? 'the word: ' : 'the sentence: ') + side.gloss); side.b = b;
  if (side.kind === 'word') { if (side.image) { const i = el('img'); i.src = side.image; i.alt = ''; i.draggable = false; b.append(i); } const t = el('span', 'big'); t.lang = 'yo'; t.textContent = side.text; b.append(t); }
  else {
    const p = el('span', 'said'); p.lang = 'yo';
    side.els = side.words.map((w, i) => { const s = el('span', 'w'); s.textContent = w; if (i === side.verb) { s.classList.add('verb'); if (side.covered) { s.textContent = '\u00a0'; s.classList.add('covered'); } } if (i >= side.after[0] && i <= side.after[1]) s.classList.add('after'); p.append(s, ' '); return s; }); b.append(p);
  }
  const g = el('span', 'en'); g.textContent = side.gloss; b.append(g); onTap(b, () => play(side)); $('cards').append(b); return b;
}
/** Plays a card, whole, and draws the verb's voice at the moment it sounds. */
async function play(side) {
  if (side.covered) { sfx.tick(); log('guess first'); $('board').querySelectorAll('.guess').forEach((g) => !reducedMotion() && g.animate([{ scale: 1 }, { scale: 1.08 }, { scale: 1 }], 300)); return false; }
  const mine = ++run, mate = sides.find((x) => x !== side); shell.clearIdle(); light(side.b); log('play', side.kind, side.text); let ok;
  if (side.kind === 'word') { S.stopSentence(); if (step().kind !== 'try') memory.seen(side.id, true, { kind: 'shown' }); ok = await say(side, { onStart: (ms) => { if (mine !== run) return; side.on = side.voice = true; if (side.tune) { side.wait = Math.max(0, side.tune.from - side.span[0]) * 1000; side.play = side.tune.pitch.length * tunes.stepS * 1000; } board(); } }); }
  else {
    hush(); let drawn = false; const draw = () => { if (drawn || mine !== run) return; drawn = true; side.climb = !side.on && !!mate?.on; side.on = side.voice = true; side.play = (side.tune?.pitch.length ?? 0) * tunes.stepS * 1000; log('verb', side.text); board(); };
    ok = await S.playSentence(side.id, { onWord: (i) => { if (mine !== run) return; side.els.forEach((e, k) => e.classList.toggle('now', k === i)); if (i >= side.verb) draw(); } }); if (ok) draw();
  }
  if (!ok || mine !== run) return false; light(); side.heard = true; after(); return true;
}
const step = () => steps[at];
/** What is said once both cards have been heard: one line, the same every time, so that the pattern shows. */
function after() {
  const [a, b] = sides, k = step().kind; if (k === 'try') return; if (!(a.heard && b.heard)) { if (!at && a.heard) tell('The white line is the voice. Now touch the sentence.'); shell.armIdle(5000); return; }
  if (k === 'show') tell('Alone, ', { yo: a.text }, ' is low. Before a noun, like ', { yo: b.next }, ', it goes up to the middle: ', { yo: b.text }, '.');
  else tell('Before a noun: ', { yo: a.text + ' ' + a.next }, '. Before a small word like “it”, the verb stays low: ', { yo: b.text + ' ' + b.next }, '.');
  go(true);
}
/** The arrow: hidden, or ready (it nudges). */
function go(ready) { const b = $('next'); b.hidden = !ready; b.classList.toggle('ready', ready); ready ? (b.dataset.choice = '') : delete b.dataset.choice; }
function stop() { run++; hush(); S.stopSentence(); shell.clearIdle(); }
function enter(i) {
  stop(); at = i; if (i >= steps.length) { end(); return; } const st = step(); document.body.dataset.stage = st.kind; $('back').hidden = i === 0; go(false); turn = null; log('step', i, st.kind);
  [...shell.progressEl.children].forEach((s, k) => s.classList.toggle('filled', k < i));
  sides = st.sides.map((s) => ({ ...s, on: false, voice: false, heard: false })); $('cards').replaceChildren(); $('board').querySelectorAll('.guess').forEach((g) => g.remove());
  if (st.kind === 'try') { sides[0].on = true; sides[1].covered = true; }
  sides.forEach(card);
  if (st.kind === 'show') tell(i ? 'Another verb. Touch the word, then the sentence.' : 'Touch the word and listen. Then touch the sentence.');
  if (st.kind === 'pair') tell('One verb, two sentences. Touch each one.');
  if (st.kind === 'try') ask();
  board(); shell.armIdle(7000);
}

// ---------------------------------------------------------------- your turn
function ask() {
  const s = sides[1], t = (turn = { side: s, done: false, close: shell.decision({ options: 2, by: 'tone' }) }); tell('Your turn. Before ', { yo: s.next }, ', which way will the verb be said? Touch one.');
  for (const tone of ['mid', 'low']) { const g = el('button', 'guess'); g.type = 'button'; g.dataset.choice = ''; g.dataset.tone = tone; g.lang = 'yo'; g.textContent = tone === 'low' ? sides[0].text : mid(sides[0].text); g.setAttribute('aria-label', tone === 'low' ? 'low' : 'middle'); onTap(g, () => guess(t, tone)); $('board').append(g); }
}
async function guess(t, tone) {
  if (turn !== t || t.done) return; t.done = true; const s = t.side, right = tone === (s.low ? 'low' : 'mid'); t.close(right); log('guess', tone, right); sfx.pop();
  s.covered = false; const v = s.els[s.verb]; v.classList.remove('covered'); v.textContent = s.words[s.verb]; $('board').querySelectorAll('.guess').forEach((g) => g.remove()); tell('Listen.');
  const why = s.low ? [{ yo: s.next }, ' is a small word, not a noun, so the verb stays low: ', { yo: s.text }, '.'] : [{ yo: s.next }, ' is a noun, so the verb goes up to the middle: ', { yo: s.text }, '.'];
  await play(s); if (turn !== t || step()?.kind !== 'try') return; tell(...(right ? ['Yes. '] : []), ...why, ...(s.note ? [' The last ', { yo: bare(s.words[s.note.word]) }, ' ' + s.note.en] : [])); go(true);
}
function end() { document.body.dataset.stage = 'end'; $('back').hidden = true; go(false); sides = []; for (const s of shell.progressEl.children) s.classList.add('filled'); const [w, s] = steps[0].sides, yo = (t) => `<b class="yo" lang="yo">${t}</b>`; finale(`<p class="fin">${RULE}</p><p class="eg">${yo(w.text)} <i aria-hidden="true"></i> ${yo(`${s.text} ${s.next}`)}</p>`, () => enter(0), { best: false }); }

// ---------------------------------------------------------------- the shell
let nagged = 0; addEventListener('pointerdown', () => { const over = nagged > 2; nagged = 0; if (over) shell.armIdle(9000); }, true); // left alone, the page asks or nudges twice and then waits in peace
const shell = createShell({
  kit: false,
  onStart: async () => { await ready; shell.unlock(); progressStrip(shell, steps.length, ' '); enter(Math.max(0, steps.findIndex((s) => s.kind === Q.get('at')))); },
  onIdle: () => { if (!step() || nagged++ >= 2) return; const b = step().kind === 'try' ? null : sides.find((s) => !s.heard)?.b; if (b && !reducedMotion()) b.animate([{ rotate: '0deg' }, { rotate: '-1.5deg' }, { rotate: '1.5deg' }, { rotate: '0deg' }], 420); shell.armIdle(9000); },
});
onTap($('next'), () => { if ($('next').hidden) return; sfx.tap(); enter(at + 1); });
onTap($('back'), () => { sfx.tap(); if (at > 0) enter(at - 1); });
for (const n of ['next', 'back', 'home', 'go', 'again']) document.documentElement.style.setProperty('--' + n, `url(${window.Wall.sign(n)})`);
const layout = () => { const c = $('wall'); if (c.width !== innerWidth || c.height !== innerHeight) { c.width = innerWidth; c.height = innerHeight; window.Wall.paint(c); } board(); };
addEventListener('resize', layout); document.body.dataset.stage = 'start'; $('next').hidden = $('back').hidden = true; layout();
const ready = data().then(() => { if (!steps.some((s) => s.kind === 'show')) throw new Error('no verb can be shown'); preload(steps.flatMap((s) => s.sides.filter((x) => x.kind === 'word'))); S.preloadSentences([...new Set(steps.flatMap((s) => s.sides.filter((x) => x.kind === 'sentence').map((x) => x.id)))]); });
document.fonts.load('700 40px Andika', 'ọ̀').then(board);

window.__game = { LOG, get steps() { return steps; }, get at() { return at; }, get sides() { return sides; }, get turn() { return turn; } };
