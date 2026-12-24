// What People Say: the recorded example sentences, to poke at and to be asked about.
//   ./             choose a word by its picture, hear somebody use it, tap any word of the sentence. Explore and be shown: it records
//                  "shown" for the word, never "known".
//   ./?mode=ask    hear a sentence, choose the picture of something said in it. Practise. Only words the learner knows, only in
//                  sentences they can mostly follow (engine/coverage.js). A right answer proves that the word was recognised inside
//                  running speech. It does not prove that the sentence was understood, and nothing else is recorded.
//   ./?mode=say    hear a sentence they can mostly follow, say it, hear both voices (speak.js). Not scored; nothing is recorded.
//   ?as=60         dev server only: play as an invented child who knows the first 60 words of the curriculum's packs. Nothing is saved.
import { SAME_MEANING, animate, audio, createShell, el, finale, loadContent, memory, onTap, realTime, reducedMotion, sfx } from '../engine/engine.js';
import { loadSentences, renderSentence, stopSentence } from '../engine/sentences.js';
import { knows } from '../engine/coverage.js';
import { may, roleOf } from '../engine/roles.js';
import { recordingOf } from '../engine/recording.js';
import { LEAST, Round, material } from './round.js';
import { sayable, speakTurn, toSay } from './speak.js';

const $ = (id) => document.getElementById(id), params = new URLSearchParams(location.search), PICK = $('pick'), SAY = $('say'), ASK = $('ask'), SPEAK = $('speak');
const g = (window.__game = { view: null, finished: false }); // for the checks in tools/devcheck
let S, words, record = memory, view = null, gen = 0, english = false;
try { english = localStorage.getItem('yo-sentences-english') === '1'; } catch {}

let nagged = 0; addEventListener('pointerdown', () => { const over = nagged > 2; nagged = 0; if (over) shell.armIdle(9000); }, true); // left alone, the page asks or nudges twice and then waits in peace
const shell = createShell({ onStart: start, replay: () => again(), answerable: true, onIdle: () => (view === 'ask' && turn && !turn.over && nagged++ < 2 ? shell.doReplay() : undefined) });
document.querySelector('.start-overlay')?.prepend(el('div', 'name', `<h1>What People Say</h1><p>${params.get('mode') === 'ask' ? 'Hear a sentence. Find the picture that is in it.' : params.get('mode') === 'say' ? 'Hear a sentence, then say it yourself.' : 'Choose a picture. Hear somebody use the word.'}</p>`));
const tag = document.body.appendChild(el('button', 'tag', 'English')); tag.hidden = true; tag.title = 'For grown-ups: what the sentence means'; tag.setAttribute('aria-label', 'For grown-ups: show the English');
const showEnglish = () => { tag.setAttribute('aria-pressed', english); for (const p of document.querySelectorAll('.gloss')) p.hidden = !english; };
tag.addEventListener('click', () => { english = !english; try { localStorage.setItem('yo-sentences-english', english ? '1' : '0'); } catch {} showEnglish(); });
let again = () => {}, speaking = null;

const ready = (async () => {
  const content = await loadContent(); S = await loadSentences(content); words = content.byId;
  const as = ['localhost', '127.0.0.1'].includes(location.hostname) ? +params.get('as') : 0; if (as) record = await pretend(as);
})();
async function pretend(n) {
  const { PACKS, FIRST } = await import('../curriculum/packs.js'), order = [];
  for (const p of [...FIRST.map((id) => PACKS.find((x) => x.id === id)), ...PACKS].filter((p) => ['now', 'opens'].includes(p.kind) && p.state !== 'hidden')) for (const id of p.live) if (!id.includes(':') && !order.includes(id)) order.push(id);
  const m = Object.fromEntries(order.slice(0, n).map((id) => [id, { n: 4, clean: 4, days: [1, 2, 3], s: 6, t: Date.now() }])); return { read: () => m, seen: (id, right, how) => (g.recorded ??= []).push({ id, right, ...how }) };
}
/** A word that can stand on its own here: a picture, a meaning, a sentence it is really in. */
const own = (w) => w.image && ['word', 'chunk'].includes(roleOf(w)) && S.sentencesFor(w.id).length;
const picture = (w, cls = '') => { const b = el('button', `card ${cls}`); b.type = 'button'; b.setAttribute('aria-label', w.gloss ?? w.display); const i = new Image(); i.loading = 'lazy'; i.alt = ''; i.draggable = false; i.src = w.image; b.append(i); return b; };
function show(v) { speaking?.leave(); speaking = g.speaking = null; view = g.view = v; gen++; stopSentence(); for (const e of [PICK, SAY, ASK, SPEAK]) e.hidden = e.id !== v; tag.hidden = v !== 'say' && v !== 'speak'; document.querySelector('.replay-btn').hidden = v === 'pick'; shell.progressEl.style.display = v === 'ask' ? '' : 'none'; }
async function start() { await ready; shell.unlock(); const mode = params.get('mode'); if (mode === 'ask') ask(); else if (mode === 'say') speak(); else choose(); }

// ---------------------------------------------------------------- choosing a word
const SHELVES = ['animal', 'food', 'object', 'people', 'body', 'action', 'placeNature'];
let scroll = 0;
function choose() {
  again = () => {}; show('pick'); PICK.innerHTML = '<p class="lead">Touch a picture. Hear a sentence with that word in it.</p>'; const m = record.read(), list = Object.values(words).filter(own), shelf = el('div', 'shelf');
  // a new word met where everything round it is known already: its picture stays covered until the child has heard it used
  const fresh = list.filter((w) => !knows(m, w.id) && !m[w.id]).map((w) => ({ w, best: S.bestSentenceFor(w.id, m) })).filter((x) => x.best?.first).sort((a, b) => b.best.coverage.content.known - a.best.coverage.content.known).slice(0, 1);
  for (const { w, best } of fresh) { const b = picture(w, 'covered beckon'); b.setAttribute('aria-label', 'A new word'); onTap(b, () => open(w, { id: best.id, first: true }), { drag: true }); shelf.append(b); }
  const { targets, askable } = material(S, words, m, knows, [], (w) => may(w, 'prompt').ok, (w) => may(w, 'foil').ok);
  if (askable >= LEAST) { const b = el('button', 'listen'); b.type = 'button'; b.setAttribute('aria-label', 'Listen, then choose the picture'); for (const t of targets.slice(0, 3)) b.insertAdjacentHTML('beforeend', `<img src="${words[t.id].image}" alt="">`); onTap(b, () => { sfx.tap(); ask(); }, { drag: true }); shelf.append(b); }
  if (shelf.childElementCount) PICK.append(shelf);
  const at = (w) => { const i = SHELVES.indexOf(w.category); return i < 0 ? SHELVES.length : i; }, grid = PICK.appendChild(el('div', 'grid'));
  for (const w of list.sort((a, b) => at(a) - at(b))) { const b = picture(w); onTap(b, () => open(w), { drag: true }); grid.append(b); }
  PICK.scrollTop = scroll; Object.assign(g, { words: list.map((w) => w.id), fresh: fresh.map((x) => x.w.id), open: (id) => open(words[id]) });
}

// ---------------------------------------------------------------- one sentence
/** first: the word is new and everything else in the sentence is known. The sentence comes before the picture. */
function open(w, { id, first = false } = {}) {
  if (view === 'pick') scroll = PICK.scrollTop; const list = S.sentencesFor(w.id); id ??= S.bestSentenceFor(w.id, record.read()).id; show('say'); const mine = gen, e = S.sentence(id); let hidden = first;
  SAY.innerHTML = ''; SAY.classList.toggle('long', e.words.length > 6); let onStage = w;
  const stage = picture(w, `stage-card${first ? ' covered' : ''}`), others = el('div', 'others'), bar = el('div', 'bar'), gloss = el('p', 'gloss'); gloss.lang = 'en'; gloss.textContent = e.gloss;
  const put = (x) => { onStage = x; stage.querySelector('img').src = x.image; stage.setAttribute('aria-label', x.gloss ?? x.display); if (!reducedMotion()) animate(stage, [{ transform: 'scale(.94) rotate(-1.5deg)' }, { transform: 'none' }], { duration: 160, fill: 'none' }); };
  const uncover = () => { if (!hidden) return false; hidden = false; stage.classList.remove('covered', 'beckon'); const c = row.querySelector('.sw-pic.covered'); if (c) { const i = new Image(); i.alt = ''; i.src = w.image; c.append(i); c.classList.remove('covered'); } put(w); return true; };
  const kit = S.linked(id), row = renderSentence(id, { headword: w.id, pictures: first, covered: first ? w.id : null, onTap: (i) => {
    const x = kit[i]; if (x?.image && !(hidden && x.id === w.id)) put(x); g.lastTap = S.playWord(id, i, { onWord: row.light });
  } });
  const say = async () => { const ok = await S.playSentence(id, { onWord: row.light }); if (!ok || mine !== gen) return false; record.seen(w.id, true, { kind: 'shown' }); g.shown = w.id; if (hidden) stage.classList.add('beckon'); return true; };
  // the picture: covered, it opens and the word is said alone; open, it says the word it shows, as it was said in the sentence if it can be cut
  onTap(stage, () => { uncover(); const i = S.placesOf(id, onStage.id)[0]; if (i !== undefined && S.playsAlone(id, i) && S.placesOf(id, onStage.id).length === 1) S.playWord(id, i, { onWord: row.light }); else alone(onStage); });
  // the word by itself, always through recordingOf(). The kit has one take of each word; where its own checks turned that take down
  // (inclusion.path) the word is heard in the sentence instead, which somebody said and which passed
  const alone = async (x) => {
    stopSentence(); audio.stop(); const r = x.inclusion?.path === 'excluded' ? null : await recordingOf(x.id, 'hear', { words: Object.values(words) }); if (mine !== gen || onStage !== x) return;
    g.alone = r ? { id: x.id, url: r.url } : { id: x.id, url: null }; if (r) audio.play(r.url); else S.playSentence(id, { onWord: row.light });
  };
  // a phrase that is a thing of its own comes first (a donkey's sentence may be about the striped donkey, the zebra): its picture must be there
  if (!first) for (const x of new Map([...(e.kitPhrases ?? []).map((p) => words[p]), ...kit].filter((x) => x && x.id !== w.id && own(x)).map((x) => [x.id, x])).values()) if (others.childElementCount < 3) { const b = picture(x); onTap(b, () => open(x)); others.append(b); }
  const back = el('button', 'plate back all'), next = el('button', 'plate next'), k = list.indexOf(id); back.type = next.type = 'button'; back.setAttribute('aria-label', 'All the pictures'); next.setAttribute('aria-label', 'Another sentence'); next.disabled = list.length < 2;
  onTap(back, () => choose()); onTap(next, () => { if (list.length > 1) open(w, { id: list[(k + 1) % list.length] }); }); bar.append(back);
  if (!first && sayable(S, id, record.read())) { const b = el('button', 'plate speak'); b.type = 'button'; b.setAttribute('aria-label', 'Say it yourself'); onTap(b, () => speak(id, () => open(w, { id }))); bar.append(b); } bar.append(next);
  SAY.append(stage, row, gloss, ...(others.childElementCount ? [others] : []), bar); SAY.scrollTop = 0; showEnglish(); again = say; say();
  Object.assign(g, { word: w.id, sentence: id, first, covered: () => hidden, say, S });
}

// ---------------------------------------------------------------- the speaking turn
/** from: the sentence it was opened from, with the way back to it. Otherwise the page chooses, short ones first. */
function speak(from = null, back = choose) {
  const list = toSay(S, record.read()).filter((id) => id !== from); if (from) list.unshift(from); if (!list.length) return nothing('speak');
  const turnTo = (k) => { show('speak'); speaking = g.speaking = speakTurn({ box: SPEAK, S, id: list[k], back, next: list.length > 1 ? () => turnTo((k + 1) % list.length) : null }); again = speaking.hear; showEnglish(); };
  Object.assign(g, { sayable: list, S }); turnTo(0);
}

// ---------------------------------------------------------------- the listening turn
let turn = null;
const decided = (n) => (window.__feelLocks.decisions ??= []).push({ options: n, by: 'sound', t: performance.now() }); // tools/devcheck/measure.mjs counts these
async function ask() {
  show('ask'); const run = gen; g.finished = false; turn = null; ASK.innerHTML = ''; const nodes = await fetch('../curriculum/nodes.json').then((r) => r.json()).catch(() => ({ lookAlike: [] })); if (run !== gen) return;
  const mat = material(S, words, record.read(), knows, [...SAME_MEANING, ...nodes.lookAlike], (w) => may(w, 'prompt').ok, (w) => may(w, 'foil').ok);
  if (mat.targets.length < LEAST) return nothing();
  const round = new Round(mat.targets, mat.others, mat.clash), told = el('div', 'told'), answers = el('div', 'answers'), misses = new Set(); let ups = 0; ASK.append(told, answers);
  shell.progressEl.innerHTML = ''; const slots = new Map(round.targets.map((t) => [t.id, shell.progressEl.appendChild(el('span', 'slot'))])); // which slot is whose stays unsaid until it is won
  S.preloadSentences(round.targets.flatMap((t) => t.sentences)); g.round = round;

  const deal = () => {
    if (run !== gen) return; if (round.done) return end();
    const t = (turn = { ...round.next(), first: true, open: false, over: false, wrong: 0 }), beats = el('div', 'beats', S.sentence(t.sentence).words.map(() => '<i></i>').join('')); const listen = () => told.replaceChildren(el('p', 'lead', 'Listen. Which of these is in the sentence?'), beats); listen(); answers.className = 'answers'; answers.innerHTML = '';
    const at = S.spanOf(t.sentence, S.placesOf(t.sentence, t.id)[0])?.[0] ?? 0, light = (i) => { beats.querySelectorAll('i').forEach((b, k) => b.classList.toggle('lit', k === i)); };
    // an answer counts once the word has begun to be said: before that a touch can only be a guess, and it only moves the card
    const start = S.spanOf(t.sentence, 0)?.[0] ?? 0, hear = async () => {
      let begun = false; clearTimeout(t.timer); t.sounding = true;
      const ok = await S.playSentence(t.sentence, { onWord: (i) => { if (t !== turn) return; if (i >= 0 && !begun) { begun = true; if (!t.open) t.timer = setTimeout(() => { t.open = true; }, (at - start) * 1000 + 300); } (t.over ? t.light : light)(i); } });
      if (ok) { t.sounding = false; if (t === turn) t.open = true; } return ok;
    };
    again = async () => { if (!t.over) await hear(); };
    for (const id of t.choices) { const w = words[id], b = picture(w); b.dataset.choice = id; b.querySelector('img').loading = 'eager'; answers.append(b); onTap(b, () => touch(b, w), { buffer: false }); }
    Object.assign(g, { want: t.id, choices: t.choices, turn: t, choose: (id) => touch(answers.querySelector(`[data-choice="${id}"]`), words[id]) });
    hear();

    async function touch(b, w) {
      if (t !== turn) return; shell.touched();
      if (t.over) return on(); // the sentence is still being finished: a touch goes on to the next
      if (!t.open) return; // the engine has already squashed the card under the finger
      decided(t.choices.length); const right = w.id === t.id;
      if (t.first) { t.first = false; const n = round.first(right); record.seen(t.id, right, { kind: 'chosen', choices: t.choices.length }); const s = slots.get(t.id); if (!right) misses.add(t.id); s.style.setProperty('--full', `${100 * n}%`); if (n === 1 && !s.classList.contains('filled')) { s.classList.add('filled'); s.innerHTML = `<img src="${words[t.id].image}" alt="">`; } }
      answers.querySelectorAll('.said').forEach((x) => x.classList.remove('said'));
      if (right) {
        t.over = true; clearTimeout(t.timer); b.classList.remove('here'); b.classList.add('right'); answers.classList.add('settling'); const row = renderSentence(t.sentence, { headword: t.id }); t.light = row.light; told.replaceChildren(row); g.rights = (g.rights ?? 0) + 1;
        // the sentence is never cut to hurry on: what is left of it is heard with its words on show; after a miss it is said again in full
        if (t.astray) await S.playSentence(t.sentence, { onWord: row.light }); else while (t.sounding && t === turn) await realTime(40);
        if (t !== turn) return; sfx.step(ups++); await realTime(500); on();
      } else {
        // the wrong picture says a sentence of its own, and every picture stays open to touch meanwhile
        t.wrong++; t.astray = true; b.classList.add('said'); const id = S.sentencesFor(w.id).filter((x) => S.placesOf(x, w.id).length).sort((x, y) => S.sentence(x).durationS - S.sentence(y).durationS)[0], row = renderSentence(id, { headword: w.id }); told.replaceChildren(row); g.missedAt = performance.now();
        const ok = await S.playSentence(id, { onWord: row.light }); if (!ok || t !== turn || t.over) return;
        b.classList.remove('said'); listen(); if (t.wrong > 1) answers.querySelector(`[data-choice="${t.id}"]`).classList.add('here'); t.astray = false; hear();
      }
    }
    function on() { if (t === turn && run === gen) { stopSentence(); deal(); } }
  };
  const end = () => { turn = null; g.finished = true; const won = round.targets.map((t) => `<img src="${words[t.id].image}" alt="${words[t.id].gloss}">`).join(''); finale(`<div class="won">${won}</div>`, ask, { best: false }); g.misses = [...misses]; };
  deal();
}
/** Too little is known to ask anything honestly. */
function nothing(where = 'ask') {
  if (where === 'speak') show('speak'); g.nothing = true; document.querySelector('.replay-btn').hidden = true; shell.progressEl.innerHTML = ''; const box = el('div', 'nothing', `<p>${where === 'speak' ? 'Nothing to say yet. Play the picture games first. Once your child knows most of the words in one of these sentences, they can say it here.' : 'Nothing to ask yet. Play the picture games first. Once your child knows most of the words in a few of these sentences, the questions start by themselves.'}</p><p>You can hear the sentences now:</p>`), b = el('button', 'plate next'); b.type = 'button'; b.style.cssText = 'width:110px;height:110px'; b.setAttribute('aria-label', 'Hear the sentences'); onTap(b, () => choose()); box.append(b); (where === 'speak' ? SPEAK : ASK).replaceChildren(box); tag.hidden = true; again = () => {};
}
