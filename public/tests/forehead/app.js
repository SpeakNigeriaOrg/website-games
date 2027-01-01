// Orí! A party game for two or more people and one phone. One player holds the phone to their forehead (they cannot see
// the picture); the others act it out, point, or describe it in Yorùbá; the phone says the word in the teacher's voice at
// every reveal, so a parent who speaks little Yorùbá and a fluent grandparent both play with the right sound in the room.
// Nothing is judged by software: people tilt the phone (or tap) for "got it" and "pass".
//
//   ?secs=20        a shorter round (tests)          ?cards=4   cards in a table round (default 8)
//   ?hold=table     start in table mode              ?deck=animals  open that deck's ready screen
// Kept on this device: the learner model's memory (engine memory, job "coplay") and yo-forehead-v1 (best scores, where
// each deck stopped, the two settings). Nothing is sent anywhere; the motion sensor is read only on this page.
import { loadContent, audio, sfx, memory, shuffle, confetti, reducedMotion } from '../engine/engine.js';
import { analytics } from '../engine/analytics.js';
import { after, recall } from '../engine/learner.js';
import { build, deal, clip, dots, FIRST_WORDS_WAITING, KNOWN_MIN } from './decks.js';
import { scene, PICTO, ICON, tuneDots } from './art.js';
import { media } from '../engine/media.js';

const Q = new URLSearchParams(location.search), app = document.getElementById('app'), body = document.body;
const SECS = Math.min(180, Math.max(5, +Q.get('secs') || 60)), TABLE_CARDS = Math.min(20, Math.max(2, +Q.get('cards') || 8));
const REVEAL_MS = 720, TABLE_REVEAL_MS = 1500; // how long a reveal holds the screen: the only lock in the game
// A card cannot be answered while it is still sliding in (a second tap of a double tap, a child drumming on the tick),
// and an answer faster than anyone can look, hint and guess is scored for the party but tells the learner model nothing.
const MIN_SHOW_MS = 350, THINK_MS = 1000;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// the English under a word: the first meaning the kit gives. One exception: the kit lists "ass, donkey", and a family game prints the second
const short = (g) => { const parts = (g ?? '').split(/[;(,.]/).map((x) => x.trim().toLowerCase()); return parts[0] === 'ass' && parts.includes('donkey') ? 'donkey' : parts[0]; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const buzz = (p) => { try { navigator.vibrate?.(p); } catch {} };
const HERO = { first: ['mama_mother', 'boolu_ball'], animals: ['aja_dog', 'erin_elephant'], food: ['iresi_rice', 'ogede_banana'], body: ['eti_ear', 'oju_eye'],
  act: ['sare_run', 'patewo_clap'], home: ['aga_chair', 'ero_amohunmaworan_television'], out: ['moto_automobile', 'osupa_moon'] };

// ---------------------------------------------------------------- what this device remembers
const STORE = 'yo-forehead-v1';
const S = (() => { try { return JSON.parse(localStorage.getItem(STORE) || '{}'); } catch { return {}; } })();
S.best ??= {}; S.dealt ??= {}; S.again ??= {}; S.rounds ??= 0; S.english ??= true; S.hold = Q.get('hold') || S.hold || 'forehead';
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch {} };
/** One turn into the learner model, as engine memory.seen does, labelled as play with someone ("coplay"). A pass on a
 * word the child has never met writes nothing: nobody tried to teach it, and a party round must not fill the model
 * with words marked as forgotten. */
function remember(id, got) {
  const m = memory.read(); if (!got && !m[id]) return false;
  m[id] = after(m[id], got, Date.now(), 'coplay'); memory.write(m); G.writes++; return true;
}

// ---------------------------------------------------------------- the voice
const bufs = new Map(); let voice = null;
const buffer = (url) => { if (!bufs.has(url)) bufs.set(url, fetch(url).then((r) => r.arrayBuffer()).then((b) => audio.ctx.decodeAudioData(b)).catch(() => { bufs.delete(url); return null; })); return bufs.get(url); };
/** Says a word in the teacher's recording (only the word, where the take holds more: decks.js clip()). Cuts off the
 * one before. Resolves when it ends. */
async function say(w, c = clip(w)) {
  if (!c) return; const t0 = performance.now(), buf = await buffer(w.audio); if (!buf) return noVoice();
  if (voice) { try { voice.onended = null; voice.stop(); } catch {} voice = null; }
  const ctx = audio.ctx, src = ctx.createBufferSource(), g = ctx.createGain(), now = ctx.currentTime, d = Math.min(c.duration, buf.duration - c.offset);
  src.buffer = buf; g.gain.setValueAtTime(c.trimmed ? 0.0001 : 1, now); if (c.trimmed) { g.gain.linearRampToValueAtTime(1, now + 0.04); g.gain.setValueAtTime(1, now + d - 0.06); g.gain.linearRampToValueAtTime(0.0001, now + d); }
  src.connect(g).connect(audio.bus?.speech ?? ctx.destination); voice = src; G.voiceMs = Math.round(performance.now() - t0); G.said++;
  return new Promise((res) => { src.onended = () => { if (voice === src) voice = null; res(); }; src.start(0, c.offset, d); });
}
/** The recording did not load (offline, a slow connection): say so on the screen, because the phone is meant to be the voice. */
function noVoice() { G.silent = (G.silent ?? 0) + 1; body.classList.add('novoice'); clearTimeout(noVoice.t); noVoice.t = setTimeout(() => body.classList.remove('novoice'), 2600); }
const preload = (ws) => { for (const w of ws) { buffer(w.audio); new Image().src = w.image; } };

// ---------------------------------------------------------------- state
const G = window.__game = { phase: 'load', hold: S.hold, deck: null, card: null, score: 0, passed: 0, left: SECS, log: [], sensor: false, writes: 0, said: 0, voiceMs: null,
  secs: SECS, tableCards: TABLE_CARDS, streak: 0, busy: false, decks: [], best: S.best, store: S };
let content, decks = [], queue = [], timer = null, wake = null, token = 0;
const deckById = (id) => decks.find((d) => d.id === id);
const screen = (name, html) => { token++; document.querySelector('.detail')?.remove(); body.dataset.screen = name; body.dataset.hold = G.hold; G.phase = name; app.innerHTML = html; app.scrollTop = 0; };
let met = null; // opened from the weekly games (?week=12): only words the classes have taught by then
const refresh = () => { decks = build(met ? content.words.filter((w) => met.has(w.id)) : content.words, memory.read(), recall, Date.now()).filter((d) => !met || d.words.length >= KNOWN_MIN); G.decks = decks.map((d) => ({ id: d.id, n: d.words.length, open: d.open })); };

// ---------------------------------------------------------------- home: choose how to hold it, choose a deck
function fan(deck) {
  const ids = HERO[deck.id] ?? [], pics = [...ids.map((id) => deck.words.find((w) => w.id === id)), ...deck.words].filter(Boolean).slice(0, 2);
  return `<span class="fan">${pics.map((w) => `<img src="${w.image}" alt="" draggable="false">`).join('') || `<i class="fan-empty">${ICON.star}</i><i class="fan-empty">${ICON.star}</i>`}</span>`;
}
function home() {
  refresh(); releaseWake();
  screen('home', `
    <header class="top"><a class="home-link" href="../" aria-label="All games">⌂</a>
      <button class="title" lang="yo" aria-label="Orí: hear the word">Orí!<span>${ICON.sound}</span></button>
      <button class="grown" aria-haspopup="dialog">For grown-ups</button></header>
    <div class="stripes" aria-hidden="true"></div>
    <div class="holds" role="radiogroup" aria-label="How to hold the phone">
      ${['forehead', 'table'].map((h) => `<button class="hold" role="radio" data-hold="${h}" aria-checked="${G.hold === h}">${PICTO[h]}<span>${h === 'forehead' ? 'On the forehead' : 'On the table'}<small>${h === 'forehead' ? `${SECS} seconds, tilt or tap` : `little ones: ${TABLE_CARDS} cards, no clock`}</small></span></button>`).join('')}
    </div>
    <div class="decks">${decks.map((d) => { const b = S.best[d.id + '|' + G.hold]; return `<button class="deck${d.open ? '' : ' shut'}" data-deck="${d.id}" style="--a:${d.c[0]};--b:${d.c[1]}" aria-label="${esc(d.name)}, ${d.words.length} cards">
        ${fan(d)}<b>${esc(d.name)}</b><small>${d.open ? `${d.words.length} cards` : `${d.words.length} of ${KNOWN_MIN} words`}${b ? ` <em>${ICON.star}${b}</em>` : ''}</small></button>`; }).join('')}</div>
    <div class="toast" hidden></div>`);
  for (const b of app.querySelectorAll('.hold')) b.addEventListener('pointerdown', () => { if (G.hold === b.dataset.hold) return; G.hold = S.hold = b.dataset.hold; save(); sfx.pop(); buzz(12); home(); });
  for (const b of app.querySelectorAll('.deck')) b.addEventListener('click', () => choose(deckById(b.dataset.deck), b));
  app.querySelector('.grown').addEventListener('click', () => { sfx.tap(); brief(); });
  app.querySelector('.title').addEventListener('pointerdown', () => { audio.ctx.resume(); const w = content.byId.ori_head; if (w) say(w); sfx.pop(); });
}
function choose(deck, tile) {
  audio.ctx.resume();
  if (!deck.open) {
    sfx.bump(); buzz(30); tile.classList.remove('nope'); void tile.offsetWidth; tile.classList.add('nope');
    const t = app.querySelector('.toast'); t.hidden = false; t.textContent = `This deck fills up as your child plays the other games: ${deck.words.length} of the ${KNOWN_MIN} words it needs so far. Words guessed here count too.`;
    clearTimeout(choose.t); choose.t = setTimeout(() => { t.hidden = true; }, 5200); return;
  }
  sfx.pop(); buzz(15);
  if (!S.briefed) brief(() => ready(deck)); else ready(deck);
}

// ---------------------------------------------------------------- the grown-up's card (English: it is for the adult)
function brief(then) {
  const d = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'brief' }));
  d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'How to play');
  d.innerHTML = `<div class="brief-card"><div class="brief-body">
    <h2>How to play <span lang="yo">Orí!</span></h2>
    <ol>
      <li><b>Pick a deck.</b> One player holds the phone on their forehead, screen facing out. They must not see it.</li>
      <li><b>Everyone else helps them guess the picture</b>: act it, point at one, make its noise, or describe it in Yorùbá.</li>
      <li><b>Got it?</b> Tilt the phone down to the floor, or tap the green tick. <b>Stuck?</b> Tilt it up, or tap the arrow, to pass.</li>
      <li><b>The phone says every word</b> in the teacher's voice. Say it back together before the next card.</li>
      <li>After ${SECS} seconds, every word comes back with its picture. Then swap: children love making grown-ups guess.</li>
    </ol>
    <p class="little"><b>With a little one (2 to 4):</b> choose <i>On the table</i>. The phone lies face-down. One of you lifts it, peeks, puts it back and acts the picture; the other guesses. No clock, ${TABLE_CARDS} cards.</p>
    <h3>Helping without translating</h3>
    <ul>
      <li><b>Don't say the English word.</b> Show it instead: mime it, point, make the sound, say what you do with it.</li>
      <li><b>If you speak Yorùbá,</b> you are the best thing in this game. Describe the picture in Yorùbá, as simply as you would to a small child. As a last hint, give the first sound of the word.</li>
      <li><b>If you don't,</b> let the phone be the voice. After each card, both of you repeat what it said. The dots under a word show its tune: low, middle, high.</li>
      <li><b>A guess in English still counts.</b> Tilt, listen, and say the Yorùbá together. Nobody is wrong for trying.</li>
      <li><b>A pass is not a failure.</b> Passed words come back first next round.</li>
    </ul>
    <p class="fine">First words has ${decks.find((x) => x.id === 'first')?.words.length ?? 38} cards; ${FIRST_WORDS_WAITING} more first words are waiting for a recording. Nothing here is recorded or sent anywhere: the game only reads the phone's tilt, and keeps scores and the words you met on this phone.</p>
    </div><div class="brief-foot"><label class="opt"><input type="checkbox" class="opt-english" ${S.english ? 'checked' : ''}> Show the English meaning under each word</label>
    <button class="brief-go" aria-label="${then ? 'Play' : 'Close'}">${then ? ICON.play : ICON.close}</button></div></div>`;
  d.querySelector('.opt-english').addEventListener('change', (e) => { S.english = e.target.checked; save(); });
  const close = () => { d.remove(); G.brief = false; S.briefed = true; save(); sfx.pop(); then?.(); };
  d.querySelector('.brief-go').addEventListener('click', close);
  d.addEventListener('click', (e) => { if (e.target === d && !then) close(); });
  G.brief = true;
}

// ---------------------------------------------------------------- ready: where the phone goes, then 3, 2, 1
function ready(deck) {
  G.deck = deck.id; const forehead = G.hold === 'forehead';
  queue = deal(deck, { dealt: S.dealt[deck.id], again: S.again[deck.id] }, shuffle); preload(queue.slice(0, 5));
  screen('ready', `
    <button class="back" aria-label="Back to the decks">${ICON.decks}</button>
    <div class="ready-art">${scene(G.hold)}</div>
    <div class="ready-deck" style="--a:${deck.c[0]};--b:${deck.c[1]}">${fan(deck)}<b>${esc(deck.name)}</b></div>
    <p class="how">${forehead ? `<b>Phone on your forehead, screen out.</b> The others act it or describe it. Tilt down or tap the tick: got it. Tilt up or tap the arrow: pass.` : `<b>Phone face-down on the table.</b> One of you peeks and acts the picture; the other guesses. Then tap the tick together and listen.`}<br><span>${esc(deck.clue)}</span></p>
    <div class="moves" aria-hidden="true">${forehead ? `<span class="move yes"><i class="ph down"></i>${ICON.yes}</span><span class="move no"><i class="ph up"></i>${ICON.pass}</span>` : `<span class="move peek">${ICON.hand}<i class="ph flat"></i></span><span class="move yes">${ICON.sound}${ICON.yes}</span>`}</div>
    <button class="go" aria-label="Start" data-choice>${ICON.play}</button>`);
  app.querySelector('.back').addEventListener('click', () => { sfx.tap(); home(); });
  app.querySelector('.go').addEventListener('click', () => { audio.ctx.resume(); askSensor(); countdown(deck); }, { once: true });
}
async function countdown(deck) {
  screen('count', `<div class="count"><b>3</b></div>`); const t = token, n = app.querySelector('.count b');
  keepAwake(); analytics.roundStart();
  for (const k of [3, 2, 1]) { n.textContent = k; n.classList.remove('beat'); void n.offsetWidth; n.classList.add('beat'); sfx.drum(0.8 + (3 - k) * 0.25); buzz(40); await wait(reducedMotion() ? 520 : 620); if (t !== token) return; }
  sfx.drum(2); sfx.cheer(); buzz([60, 40, 120]); start(deck);
}

// ---------------------------------------------------------------- the round
function start(deck) {
  const forehead = G.hold === 'forehead';
  Object.assign(G, { score: 0, passed: 0, log: [], streak: 0, busy: false, left: SECS, card: null, startedAt: performance.now(), face: forehead });
  screen('play', `
    <div class="hud"><button class="quit" aria-label="Stop the round">${ICON.close}</button>
      ${forehead ? `<div class="clock" aria-label="Seconds left"><b>${SECS}</b></div><div class="bar"><i></i></div>` : `<div class="pips">${Array.from({ length: Math.min(TABLE_CARDS, queue.length) }, () => '<i></i>').join('')}</div>`}
      <div class="tally" aria-label="Guessed">${ICON.yes}<b>0</b></div></div>
    <div class="stripes" aria-hidden="true"></div>
    <div class="table"><div class="card"><div class="pic"><img alt="" draggable="false"></div><div class="word" lang="yo"></div><div class="sub"></div><div class="stamp" aria-hidden="true"></div></div>
      <button class="cardback" aria-label="Peek at the card" data-choice hidden><span>${ICON.hand}</span></button></div>
    <div class="btns"><button class="pass" aria-label="Pass" data-choice>${ICON.pass}</button><button class="yes" aria-label="Got it" data-choice>${ICON.yes}</button></div>
    <div class="sensor" ${G.sensor ? '' : 'hidden'} aria-hidden="true">${ICON.tilt}</div>`);
  app.querySelector('.yes').addEventListener('pointerdown', (e) => { e.preventDefault(); answer(true, 'tap'); });
  app.querySelector('.pass').addEventListener('pointerdown', (e) => { e.preventDefault(); answer(false, 'tap'); });
  app.querySelector('.cardback').addEventListener('pointerdown', (e) => { e.preventDefault(); peek(); });
  app.querySelector('.quit').addEventListener('click', () => finish('stopped'));
  if (!examples) { examples = {}; loadExamples(); }
  tilt.armed = false; G.total = forehead ? null : Math.min(TABLE_CARDS, queue.length);
  // the clock: a long gap between frames is the page having been hidden (frames stop then), so it is not play time
  if (forehead) { let last = performance.now(); const t = token; const loop = (now) => { if (t !== token || G.phase !== 'play') return; if (!document.hidden && now - last < 400) G.leftMs -= now - last; last = now; clock(); if (G.leftMs <= 0) return finish('time'); timer = requestAnimationFrame(loop); }; G.leftMs = SECS * 1000; G.sec = SECS; timer = requestAnimationFrame(loop); }
  next(true);
}
function clock() {
  const s = Math.max(0, Math.ceil(G.leftMs / 1000)), bar = app.querySelector('.bar i'); if (bar) bar.style.transform = `scaleX(${Math.max(0, G.leftMs / (SECS * 1000))})`;
  if (s === G.sec) return; G.sec = G.left = s; const n = app.querySelector('.clock b'); if (!n) return; n.textContent = s;
  if (s <= 10 && s > 0) { body.classList.add('hurry'); n.classList.remove('beat'); void n.offsetWidth; n.classList.add('beat'); sfx._tone(s <= 3 ? 1320 : 990, 0.07, 'square', 0.05); buzz(s <= 3 ? 30 : 12); }
}
/** The next card. In table mode it arrives face-down: whoever gives the clue taps to peek. */
function next(first = false) {
  if (G.total !== null && G.log.length >= G.total) return finish('cards');
  const w = queue.shift(); if (!w) return finish('deck');
  G.card = w.id; G.busy = false; G.shownAt = performance.now(); preload(queue.slice(0, 3));
  const card = app.querySelector('.card'), back = app.querySelector('.cardback'), word = card.querySelector('.word'), t = dots(w);
  card.className = 'card'; body.classList.remove('got', 'skip'); card.querySelector('img').src = w.image; word.textContent = w.display;
  card.querySelector('.sub').innerHTML = `${t ? tuneDots(t) : ''}${S.english && short(w.gloss) ? `<span class="gloss" lang="en">${esc(short(w.gloss))}</span>` : ''}`;
  fit(word); if (!first || G.hold === 'table') { card.classList.add('deal'); if (!first) sfx.whoosh(); }
  if (G.hold === 'table') { G.face = false; back.hidden = false; card.hidden = true; body.classList.add('covered'); } else G.face = true;
}
function peek() {
  if (G.phase !== 'play' || G.face) return; G.face = true; G.shownAt = performance.now(); sfx.pop(); buzz(15);
  app.querySelector('.cardback').hidden = true; const card = app.querySelector('.card'); card.hidden = false; card.classList.add('flip'); body.classList.remove('covered'); fit(card.querySelector('.word'));
}
/** Somebody says the guess was right (got) or gives up on this card. The phone says the word either way. */
function answer(got, how = 'tap') {
  if (G.phase !== 'play' || !G.face) return; const ms = Math.round(performance.now() - G.shownAt);
  if (G.busy || ms < MIN_SHOW_MS) { if (how === 'tap') sfx.tick?.(); return; } // a touch during a reveal, or before the card has landed, is felt, not taken
  G.busy = true; tilt.armed = false;
  const w = content.byId[G.card], card = app.querySelector('.card'), table = G.hold === 'table';
  G.log.push({ id: w.id, got, how, ms }); if (ms >= THINK_MS) remember(w.id, got); else G.unwritten = (G.unwritten ?? 0) + 1;
  if (got) { G.score++; sfx.step(G.streak++); buzz(45); } else { G.passed++; G.streak = 0; sfx.soft(); buzz([18, 50, 18]); }
  card.querySelector('.stamp').innerHTML = got ? ICON.yes : ICON.pass; card.classList.add(got ? 'is-got' : 'is-pass'); body.classList.add(got ? 'got' : 'skip');
  const tally = app.querySelector('.tally b'); tally.textContent = G.score; if (got) { tally.parentNode.classList.remove('beat'); void tally.offsetWidth; tally.parentNode.classList.add('beat'); }
  app.querySelectorAll('.pips i')[G.log.length - 1]?.classList.add(got ? 'on' : 'off');
  say(w); const t = token; setTimeout(() => { if (t === token && G.phase === 'play') next(); }, table ? TABLE_REVEAL_MS : REVEAL_MS);
}
/** The biggest type that keeps the word on one line. */
function fit(node) {
  if (!node.isConnected || !node.clientWidth) return; let px = Math.min(96, Math.round(node.clientWidth / 3.4)); node.style.fontSize = px + 'px';
  while (px > 18 && node.scrollWidth > node.clientWidth + 1) { px -= 2; node.style.fontSize = px + 'px'; }
}
addEventListener('resize', () => { const w = app.querySelector('.card .word'); if (w) fit(w); });

async function finish(why) {
  if (G.phase !== 'play') return; cancelAnimationFrame(timer); const t = ++token; G.phase = 'over'; G.why = why; body.classList.remove('hurry', 'got', 'skip', 'covered'); releaseWake();
  // the card on screen when the clock ran out was not answered: it comes back in the recap, and first next round
  if (why === 'stopped' && !G.log.length) { G.phase = 'play'; return home(); }
  const pending = why === 'time' && G.card && !G.busy ? G.card : null; if (pending) G.log.push({ id: pending, got: null });
  const d = deckById(G.deck), got = G.log.filter((x) => x.got).map((x) => x.id), all = [...new Set([...(S.dealt[d.id] ?? []), ...got])];
  S.dealt[d.id] = d.words.every((w) => all.includes(w.id)) ? [] : all; S.again[d.id] = G.log.filter((x) => !x.got).map((x) => x.id); S.rounds++;
  const key = d.id + '|' + G.hold, prev = S.best[key] ?? null; G.isBest = prev !== null && G.score > prev; G.prevBest = prev; if (G.score > (prev ?? 0)) S.best[key] = G.score; save();
  const over = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'over ' + why, innerHTML: `<div>${why === 'time' ? '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="36" r="22" fill="#fff" stroke="#20242C" stroke-width="5"/><path d="M32 36V22M32 36l9 6" stroke="#D8342A" stroke-width="5" stroke-linecap="round"/><path d="M24 6h16M32 6v8" stroke="#20242C" stroke-width="5" stroke-linecap="round"/></svg>' : ICON.star}</div>` }));
  if (why === 'time') { [0, 170, 340].forEach((ms, i) => setTimeout(() => sfx.drum(1.6 - i * 0.35), ms)); buzz([220, 90, 220, 90, 420]); const enough = content.byId.o_ti_to_enough; if (enough) setTimeout(() => t === token && say(enough), 560); } else { sfx.cheer(); buzz([60, 40, 60]); }
  await wait(why === 'time' ? 1900 : 900); over.remove(); if (t === token) recap();
}

// ---------------------------------------------------------------- the recap: every word again, with its picture
function recap() {
  const d = deckById(G.deck), items = G.log.map((x) => ({ ...x, w: content.byId[x.id] })), missed = items.filter((x) => !x.got).map((x) => x.w), key = d.id + '|' + G.hold;
  const say3 = (missed.length ? missed : items.map((x) => x.w)).slice(0, 3);
  screen('recap', `
    <div class="recap-top" style="--a:${d.c[0]};--b:${d.c[1]}"><div class="total${G.isBest ? ' best' : ''}" aria-label="${G.score} guessed">${ICON.yes}<b>0</b></div>
      <div class="total-sub"><span>${esc(d.name)}</span>${G.isBest ? `<em>New best! Was ${G.prevBest}</em>` : S.best[key] ? `<em class="quiet">${ICON.star} Best ${S.best[key]}</em>` : ''}</div></div>
    <div class="stripes" aria-hidden="true"></div>
    <div class="grid">${items.map((x, i) => `<button class="mini ${x.got ? 'got' : x.got === false ? 'passed' : 'late'}" data-i="${i}" aria-label="${esc(x.w.display)}"><img src="${x.w.image}" alt="" draggable="false"><b lang="yo">${esc(x.w.display)}</b><i>${x.got ? ICON.yes : ICON.pass}</i></button>`).join('')}</div>
    <p class="tonight">${items.length ? `<b>Say ${say3.length === 1 ? 'this one' : 'these'} again today:</b> ${say3.map((w) => `<span lang="yo">${esc(w.display)}</span>`).join(' · ')}` : ''}</p>
    <div class="recap-btns"><button class="to-decks" aria-label="Choose another deck">${ICON.decks}</button><button class="again" aria-label="Play again: swap who holds the phone" data-choice>${ICON.again}<small>swap!</small></button></div>
    <i class="finale mark" hidden></i>`);
  analytics.complete(); if (G.score) { sfx.win(); confetti(innerWidth / 2, innerHeight * 0.22, G.isBest ? 80 : 40); } else sfx.soft(); if (G.isBest) sfx.best?.();
  // the score counts up, one pop a point
  const total = app.querySelector('.total b'), t = token; (async () => { for (let k = 1; k <= G.score; k++) { await wait(70); if (t !== token) return; total.textContent = k; } total.parentNode.classList.add('beat'); })();
  const minis = [...app.querySelectorAll('.mini')];
  minis.forEach((b, i) => b.addEventListener('click', () => { G.roll = false; detail(items[i].w, b); }));
  app.querySelector('.again').addEventListener('click', () => { sfx.pop(); buzz(15); const dk = deckById(G.deck); queue = deal(dk, { dealt: S.dealt[dk.id], again: S.again[dk.id] }, shuffle); preload(queue.slice(0, 5)); countdown(dk); });
  app.querySelector('.to-decks').addEventListener('click', () => { sfx.tap(); home(); });
  app.addEventListener('pointerdown', () => { G.roll = false; }, { once: true });
  // roll call: each card lights up and the phone says it; any touch stops the roll and the cards stay to be tapped
  G.roll = true; (async () => {
    await wait(Math.min(1100, 400 + G.score * 70)); for (let i = 0; i < minis.length && G.roll && t === token; i++) {
      const b = minis[i]; b.classList.add('lit'); b.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' }); sfx.tap(); const c = clip(items[i].w);
      await Promise.race([say(items[i].w), wait(c.duration * 1000 + 400)]); await wait(220); b.classList.remove('lit'); b.classList.add('heard');
    }
    if (t !== token) return; const rolled = G.roll; G.roll = false; G.rolled = true; const praise = content.byId.omo_daadaa_good_child; if (rolled && praise && G.score >= 3) { await wait(250); if (t === token) { say(praise); confetti(innerWidth / 2, innerHeight * 0.3, 24); } }
  })();
}
/** One word, large: for the player who never saw the pictures, and for the grown-up who wants to say it again. */
function detail(w, from) {
  document.querySelector('.detail')?.remove(); const t = dots(w), ex = examples?.[w.id];
  const d = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'detail' })); d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', w.display);
  d.innerHTML = `<div class="detail-card"><button class="detail-pic" aria-label="Hear ${esc(w.display)} again"><img src="${w.image}" alt=""><span>${ICON.sound}</span></button>
    <div class="word" lang="yo">${esc(w.display)}</div><div class="sub">${t ? tuneDots(t) : ''}<span class="gloss" lang="en">${esc(short(w.gloss))}</span></div>
    ${ex ? `<button class="ex" aria-label="Hear it in a sentence"><span class="ex-play">${ICON.sound}</span><span class="ex-text"><b lang="yo">${esc(ex.display)}</b><i lang="en">${esc(ex.gloss)}</i><small>A volunteer's recording. Checked by machine for level, pauses and pace; not yet reviewed by a speaker.</small></span></button>` : ''}
    <button class="detail-close" aria-label="Close">${ICON.close}</button></div>`;
  say(w); from?.classList.add('heard');
  d.querySelector('.detail-pic').addEventListener('pointerdown', () => { say(w); buzz(10); });
  d.querySelector('.ex')?.addEventListener('pointerdown', () => { say(ex, { offset: 0, duration: ex.durationS, trimmed: false }); buzz(10); G.exPlayed = (G.exPlayed ?? 0) + 1; });
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('.detail-close')) { d.remove(); sfx.tap(); } });
}

// Recorded example sentences (content/examples.json, if the export is there): one per word, only those the automatic
// checks passed and whose author's release is agreed. Fetched when the first round starts, not with the page.
let examples = null;
async function loadExamples() {
  try {
    const base = new URL('../content/', import.meta.url).href, j = await (await fetch(base + 'examples.json')).json(); const by = {};
    for (const x of j.examples ?? []) if (x.kind === 'sentence' && x.releaseOk && !x.checks?.length && !x.captureFault && x.audio && x.wordInText === 'exact' && x.durationS <= 5 && cardIds.has(x.wordId) && !by[x.wordId]) by[x.wordId] = { display: x.display.normalize('NFC'), gloss: x.gloss, audio: media(base + x.audio), durationS: x.durationS };
    examples = by; G.examples = Object.keys(by).length;
  } catch { examples = {}; G.examples = 0; }
}

// ---------------------------------------------------------------- tilt, wake lock, keys
// How far the screen faces the sky: 1 lying face-up, 0 upright (on a forehead, whichever way the phone is turned),
// -1 face-down. Down to the floor is "got it", up to the ceiling is "pass"; the phone must come back upright between.
// Once the sensor is seen to work, the two buttons shrink to the middle of the bottom edge (body.tilting): the hands
// that hold a phone to a forehead grip its sides and corners, exactly where full-size buttons would be.
const tilt = { armed: false, up: 0 };
function onTilt(e) {
  if (e.beta === null || e.gamma === null || e.beta === undefined) return;
  const up = Math.cos(e.beta * Math.PI / 180) * Math.cos(e.gamma * Math.PI / 180); tilt.up = up;
  if (!G.sensor) { G.sensor = true; body.classList.add('tilting'); const s = app.querySelector('.sensor'); if (s) s.hidden = false; }
  if (G.phase !== 'play' || G.hold !== 'forehead' || G.busy) return;
  if (Math.abs(up) < 0.32) tilt.armed = true; else if (tilt.armed && up < -0.62) answer(true, 'tilt'); else if (tilt.armed && up > 0.62) answer(false, 'tilt');
}
let asked = false;
function askSensor() {
  if (asked) return; asked = true; const D = window.DeviceOrientationEvent; if (!D) return;
  if (typeof D.requestPermission === 'function') D.requestPermission().then((s) => { G.sensorPermission = s; if (s === 'granted') addEventListener('deviceorientation', onTilt); }).catch(() => { G.sensorPermission = 'error'; });
  else addEventListener('deviceorientation', onTilt);
}
async function keepAwake() { try { wake = await navigator.wakeLock?.request('screen'); } catch {} }
function releaseWake() { try { wake?.release(); } catch {} wake = null; }
document.addEventListener('visibilitychange', () => { if (!document.hidden && G.phase === 'play') keepAwake(); });
addEventListener('keydown', (e) => {
  if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return; const k = e.key;
  if (document.querySelector('.detail')) { if (k === 'Escape' || k === 'Enter' || k === ' ') { e.preventDefault(); document.querySelector('.detail').remove(); } return; }
  if (document.querySelector('.brief')) { if (k === 'Enter' || k === 'Escape' || k === ' ') { e.preventDefault(); document.querySelector('.brief-go').click(); } return; }
  if (G.phase === 'play') { if (!G.face && (k === ' ' || k === 'Enter' || k === 'ArrowUp')) { e.preventDefault(); return peek(); } if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'Enter' || k === ' ') { e.preventDefault(); answer(true, 'key'); } else if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); answer(false, 'key'); } else if (k === 'Escape') finish('stopped'); return; }
  if ((G.phase === 'ready' || G.phase === 'recap') && (k === 'Enter' || k === ' ')) { e.preventDefault(); app.querySelector('.go, .again')?.click(); }
  if (G.phase === 'ready' && k === 'Escape') home();
});

// ---------------------------------------------------------------- go
G.refresh = () => { if (G.phase === 'home') home(); else refresh(); };
G.hasExample = (id) => !!examples?.[id];
G.tilt = (beta, gamma = 0) => onTilt({ beta, gamma }); // tests: what a tilt event would do
content = await loadContent();
if (+Q.get('week') > 0) met = await fetch('../weekly/words.json').then((r) => r.json()).then((d) => new Set(d.weeks.filter((w) => w.n <= +Q.get('week')).flatMap((w) => w.words.filter((x) => x.kit && !x.cut).map((x) => x.kit))), () => null);
const cardIds = new Set(build(content.words).flatMap((d) => d.words.map((w) => w.id))); G.cards = cardIds.size;
home();
if (Q.get('deck') && deckById(Q.get('deck'))?.open) { S.briefed = true; ready(deckById(Q.get('deck'))); }
