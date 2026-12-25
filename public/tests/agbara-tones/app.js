// Sing Up a Storm. Three letters, three notes, and whatever you sing happens. First a toy: move the notes, sing, see. Then the yard needs a word.
// words.json: the five words, copied from the dictionary extract by script. world.js: what each word does and what it meets. needs.js: what the yard asks
// for. scene.js: the painting. sound.js: the drum. bots.js: players who are not people.
//   ?new  as somebody who has never been here     ?still  time only passes when __game.go(ms) says so     ?day=2  straight to a day     ?seed=3
import { createShell } from '../engine/engine.js';
import { World, TUNES, TONES, BIDDERS, AT } from './world.js';
import { NEEDS, WISHES, EARS, TROUBLE, SIGHT, ask } from './needs.js';
import { makeScene, picture } from './scene.js';
import { SIGHTS } from './album.js';
import * as sound from './sound.js';

const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search), DEV = ['localhost', '127.0.0.1'].includes(location.hostname);
const SAVE = 'yo-agbara-tones-v1', kept = (() => { try { return JSON.parse(localStorage.getItem(SAVE)) ?? {}; } catch { return {}; } })(), keep = () => { try { localStorage.setItem(SAVE, JSON.stringify(kept)); } catch { /* private window */ } };
if (Q.has('new')) for (const k of Object.keys(kept)) delete kept[k]; kept.found ??= []; kept.day ??= 0; kept.sights ??= {}; kept.shown ??= {};
let seed = +Q.get('seed') || 0; const rand = seed ? () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; } : Math.random, shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const data = await (await fetch('words.json')).json(), ORDER = ['strong', 'fence', 'flood', 'rod', 'outbid'], WORDS = Object.fromEntries(data.words.map((w) => [w.key, w])), BY = Object.fromEntries(data.words.map((w) => [w.tune, w]));
const SHORT = { strong: 'strength', fence: 'wooden fence', flood: 'flood', rod: 'lightning rod', outbid: 'getting outbid' }; // the extract's own words, only shorter
const bare = (t) => t.normalize('NFD').replace(/[\u0300\u0301]/g, '').normalize('NFC'), LETTERS = WORDS.strong.syllables.map(bare), MARK = { L: '\u0300', M: '', H: '\u0301' }, syl = (i, t) => (LETTERS[i] + MARK[t]).normalize('NFC');
const marks = (t) => `<span class="mk" lang="yo"><span>${t}</span><span aria-hidden="true">${bare(t)}</span></span>`, yo = (t) => `<span lang="yo">${t}</span>`, dots = (t) => `<i class="dots" aria-hidden="true">${[...t].map((q) => `<b class="${q}"></b>`).join('')}</i>`;
const HOVER = matchMedia('(hover: hover)').matches; if (HOVER) document.body.classList.add('keys');
const COLOUR = { L: '#27609c', M: '#dba02c', H: '#a33a2a' }, NAME = { H: 'high', M: 'middle', L: 'low' };

// ---------------------------------------------------------------- the world, and what it tells the page
const scene = makeScene($('c')); let tune = ['L', 'L', 'H'], at = 1, mode = 'start', singing = null, again = false, ghost = null, day = null, idle = 0, misses = 0, step = 0, asked = null, hunting = null, log = [];
const world = new World((what, v, n) => { if (what === 'fx') { if (mode !== 'start') sound.fx(v, n); } else if (what === 'late') late(v); else if (what === 'drum') drummed(v); else if (what === 'dust' || what === 'splash') scene[what](...v); else if (what === 'shake') scene.shake(v); });
sound.keepTime(() => world.t);

// ---------------------------------------------------------------- the stave
const field = document.querySelector('#stave .field'), YS = { H: .17, M: .5, L: .83 }, notes = LETTERS.map((l, i) => { const b = document.createElement('div'); b.className = 'note'; b.style.left = `${(i + .5) / 3 * 100}%`; b.tabIndex = 0; b.setAttribute('role', 'slider'); b.setAttribute('aria-valuemin', 0); b.setAttribute('aria-valuemax', 2); field.append(b); b.addEventListener('focus', () => { if (b.matches(':focus-visible')) pickNote(i); }); return b; });
const ghosts = LETTERS.map((l, i) => { const b = document.createElement('i'); b.className = 'ghost'; b.style.left = `${(i + .5) / 3 * 100}%`; field.prepend(b); return b; });
document.querySelector('#stave .names').innerHTML = ['H', 'M', 'L'].map((t) => `<span style="top:${YS[t] * 100}%"><b lang="yo">${data.names[t]}</b><small>${NAME[t]}</small></span>`).join('');
const drawLine = (id, t, ys) => $(id).setAttribute('points', t ? [...t].map((q, i) => `${(i + .5) / 3 * 100},${(ys?.[i] ?? YS[q]) * 100}`).join(' ') : '');
let lift = null; // { i, y }: the note under the finger, wherever the finger is
function stave() {
  notes.forEach((b, i) => { const t = tune[i], y = lift?.i === i ? lift.y : YS[t]; b.style.top = `${y * 100}%`; b.className = `note ${t}${i === at ? ' at' : ''}${lift?.i === i ? ' held' : ''}`; if (b.dataset.t !== t) { b.dataset.t = t; b.innerHTML = marks(syl(i, t)); } b.setAttribute('aria-label', `note ${i + 1}, ${LETTERS[i]}`); b.setAttribute('aria-valuenow', TONES.indexOf(t)); b.setAttribute('aria-valuetext', NAME[t]); });
  ghosts.forEach((b, i) => { b.className = `ghost${ghost ? ' on' : ''}${ghost && ghost[i] === tune[i] ? ' met' : ''}`; if (ghost) b.style.top = `${YS[ghost[i]] * 100}%`; }); drawLine('ghostline', ghost); drawLine('tuneline', tune.join(''), lift ? tune.map((q, i) => (lift.i === i ? lift.y : YS[q])) : null);
  $('stave').classList.toggle('listen', earOnly() && !day.answered); document.body.classList.toggle('earonly', earOnly());
  $('sing').classList.toggle('ready', !!ghost && ghost === tune.join(''));
}
/** The drummer's questions that only a card can answer. */
const earOnly = () => !!day && world.need?.ear === 2 && !world.need.done;
const pickNote = (i) => { at = i; stave(); };
/** Puts a note on a line. Everything that moves a note comes through here: hand, keys, robots. */
function move(i, t, quiet) { at = i; if (tune[i] !== t) { tune[i] = t; if (!quiet) { sound.touch(t); const g = world.goats[i]; g.hop = { t: world.t, h: 7 }; } idle = 0; if (step === 1 && mode === 'find') pointAt(null); } stave(); }
let held = null;
const near = (y) => TONES.reduce((a, t) => (Math.abs(YS[t] - y) < Math.abs(YS[a] - y) ? t : a), 'M'), where = (e) => { const r = field.getBoundingClientRect(); return [Math.max(0, Math.min(2, Math.floor((e.clientX - r.left) / r.width * 3))), Math.max(.06, Math.min(.94, (e.clientY - r.top) / r.height))]; };
field.addEventListener('pointerdown', (e) => {
  if (e.button > 0 || held || earOnly()) return; const [i, y] = where(e), on = Math.abs(y - YS[tune[i]]) < .17; held = { id: e.pointerId, i, off: on ? YS[tune[i]] - y : 0 }; try { field.setPointerCapture(e.pointerId); } catch { /* a made-up pointer */ } e.preventDefault(); if (on) { sound.touch(tune[i]); pickNote(i); } else move(i, near(y)); lift = { i, y: Math.max(.08, Math.min(.92, y + held.off)) }; stave();
});
field.addEventListener('pointermove', (e) => { if (!held || e.pointerId !== held.id) return; const y = Math.max(.08, Math.min(.92, where(e)[1] + held.off)); lift = { i: held.i, y }; const t = near(y); if (t !== tune[held.i]) move(held.i, t); else stave(); });
for (const k of ['pointerup', 'pointercancel']) field.addEventListener(k, (e) => { if (!held || e.pointerId !== held.id) return; held = null; lift = null; stave(); });

// ---------------------------------------------------------------- the cards: a word once it has been found, and before that a question mark that will hum its tune
const thumbs = {}, cards = Object.fromEntries(ORDER.map((k, n) => { const b = document.createElement('button'); b.className = 'word'; b.dataset.k = k; b.addEventListener('click', (e) => { if (e.detail) b.blur(); hint(k); }); $('cards').append(b); return [k, b]; }));
/** How much a card gives away: 2 its marks and its notes, 1 its marks, 0 only what it means. */
const gives = () => (day ? (world.need?.ear ? 0 : [2, 2, 1][day.n] ?? 0) : 2), draws = () => mode === 'find' || (day ? day.n === 1 : kept.day < 1); // from the second day a card is heard first, and drawn only for whoever asks again
function drawCards() {
  // an unfound word keeps its place but not its name: the question marks stand in another order, so that place gives nothing away
  for (const [n, k] of ORDER.entries()) { const b = cards[k], w = WORDS[k], has = kept.found.includes(k), g = gives(); b.className = `word${has ? '' : ' un'}${ghost === w.tune ? ' lit' : ''}${asked === k ? ' asked' : ''}${day && world.need?.pair && !world.need.done && !world.need.pair.includes(k) ? ' dim' : ''}`; const inner = has ? `<span class="pic"></span><b>${g ? marks(w.display) : yo(bare(w.display))}</b><small>${asked === k ? 'again to see' : SHORT[k]}</small>${g > 1 ? dots(w.tune) : ''}` : '<span class="pic q">?</span><small>hear its tune</small>'; if (b.dataset.sig !== inner) { b.dataset.sig = inner; b.innerHTML = inner + `<kbd>${n + 1}</kbd>`; if (has && thumbs[k]) b.querySelector('.pic').append(thumbs[k]); } b.setAttribute('aria-label', has ? `${bare(w.display)}, ${SHORT[k]}. Hear its tune` : 'A word you have not found yet. Hear its tune'); }
}
/** A card is touched: its tune is played. While the words are being found, and on the first day, it also stands on the lines as three rings to put the notes in; later on
 * only a second touch draws it, because the ear should have the first try. When the drummer is asking what a word means, the card is the answer. */
function hint(k) {
  if (mode === 'start' || mode === 'end') return; const w = WORDS[k], n = world.need; idle = 0; if (earOnly()) { guess(k); return; }
  const see = draws() || asked === k; asked = see ? null : k; ghost = see ? w.tune : null; if (see && day && !n?.done) day.peeked = true; sound.tune(w.tune, 'hint'); log.push({ t: world.t, hint: k, see });
  if (see) [...w.tune].forEach((t, i) => world.after(i * sound.BEAT, () => { ghosts[i].classList.remove('beat'); void ghosts[i].offsetWidth; ghosts[i].classList.add('beat'); }));
  if (mode === 'find' && !kept.found.includes(k)) say('That is its tune. Put your three notes in the rings, then sing it.'); else if (!day) say(see ? `${marks(w.display)}: ${w.glosses[0]}. Put your notes in the rings to sing it.` : `That is ${SHORT[k]}. Can you put the notes where you heard them? Tap the card again to see.`); drawCards(); stave();
}
/** A card, as the answer to what was drummed. Only now are its notes drawn. */
function guess(k) {
  const n = world.need, w = WORDS[k], right = k === n.word; tune = [...w.tune]; day.answered = true; const at = world.t; log.push({ t: world.t, card: k, right }); if (right) answer(w.tune); else { sound.tune(w.tune, 'hint'); wrong(n); n.again = 2.6; stave(); }
  day.since = at; if (!n.done) world.later(2.4, () => { if (day && world.need === n && !n.done && day.since === at) { day.answered = false; stave(); } });
}

// ---------------------------------------------------------------- what is said
function say(html, kind = '') { const p = document.querySelector('#say p'); if (p.innerHTML !== html) { p.innerHTML = html; $('say').className = kind; $('say').classList.remove('new'); void $('say').offsetWidth; $('say').classList.add('new'); fit(p); } }
/** Whatever is said fits in its strip. */
function fit(p) { p.style.fontSize = ''; let z = parseFloat(getComputedStyle(p).fontSize); while (p.scrollHeight > $('say').clientHeight - ($('time').hidden ? 0 : 9) && z > 13) p.style.fontSize = `${--z}px`; }
function banner(html, kind) { const b = $('banner'); b.innerHTML = html; b.className = ''; void b.offsetWidth; b.className = `on ${kind}`; }
const pointAt = (what) => { document.body.dataset.point = what ?? ''; };

const home = () => world.goats.every((g) => ['ground', 'maize', 'x'].includes(g.mode));
const LINES = {
  swim: () => 'The yard is a river, and the goats are out for a swim.', deeper: () => (world.fence.raft ? 'Deeper still! Off the raft, goats, and up on the roof.' : 'Deeper still! The roof is the driest place in town.'), visitor: () => 'So much water that a canoe comes by.', around: () => 'Water to her knees, and she doesn’t even wobble.', held: () => 'The fence holds it! Not one wet hoof.', raft: () => 'Too much for one fence. All aboard, goats!', floats: () => 'The water lifts the bus right out of the mud!', canoe: () => 'Up comes the water, and off goes the canoe!', soaked: () => 'Water everywhere, and three very cross goats.', carry: () => 'Who needs water? She carries it there, boy and all.',
  fence: () => (home() ? 'Up it goes, and the goats are inside it.' : 'Up it goes, all along the yard.'), posts: () => 'Up it goes, with the goats on top of it!', taller: () => (home() ? 'Taller. The goats must jump to see out.' : 'Taller! Nobody is climbing that.'), paint: () => ['', 'Tall enough. A coat of paint, then!', 'Another colour. Why not?', 'And another. The goats have opinions.'][world.fence.paint],
  rod: (r) => ({ goat: 'That bolt was heading for a goat. The rod caught it!', bus: 'That bolt was heading for the bus. The rod caught it!', fence: 'That bolt was heading for the wooden fence. The rod caught it!', yam: 'That bolt was heading for the yam. The rod caught it!', canoe: 'That bolt was heading for the canoe. The rod caught it!' }[r.meets]), again: (r) => LINES.rod(r).replace('The rod caught it', 'Caught again'),
  goats: () => 'Three goats, one pair of arms.', bus: () => 'She has picked up the whole bus!', both: () => 'The bus as well, with the goats riding on top!', stack: () => 'And the goats, while she’s there.', house: () => 'The bus in one hand, the house in the other!', down: () => 'All set down again, as gently as eggs.',
  outbid: (r) => ({ grandma: 'Grandma goes higher for the yam, and Father is outbid!', father: `Father goes higher, and ${r.from === 'goat' ? 'the goat' : 'Grandma'} is outbid!`, goat: `Outbid by a goat! ${r.from === 'father' ? 'Father' : 'Grandma'} can’t believe it.` }[r.meets]), sold: () => 'Sold! The biggest yam at the market goes to a goat.',
};
const COMES = { rod: ['a-', 'gba', 'to knock away', 'àrá', 'thunder'], strong: ['a-', 'gbé', 'to carry', 'ara', 'body'], outbid: ['à-', 'gbàrà', 'to outbid'] }; // from the extract's etymologies, checked against them below
for (const [k, a] of Object.entries(COMES)) for (const q of a) if (!WORDS[k].etymology.includes(q)) throw new Error(`${q} is not in the dictionary's account of ${k}`);
const origin = (k) => { const a = COMES[k]; return a ? `<p class="from">from ${yo(a[0])} + ${yo(a[1])} (${a[2]})${a[3] ? ` + ${yo(a[3])} (${a[4]})` : ''}</p>` : ''; };

// ---------------------------------------------------------------- singing
function sing() {
  if (mode === 'start' || mode === 'end') return; if (earOnly()) { replay(); return; } if (singing) { again = true; return; } asked = null; const t = tune.join(''); singing = { t, at: world.t }; idle = 0; pointAt(null); sound.tune(t); log.push({ t: world.t, sing: t }); $('sing').classList.add('on');
  [0, 1, 2].forEach((i) => { const go = () => { world.syllable(i, t[i]); const b = notes[i]; b.classList.remove('beat'); void b.offsetWidth; b.classList.add('beat'); const g = world.goats[i]; scene.note(g.x + 16, g.y + 70, COLOUR[t[i]]); }; world.later(i * sound.BEAT, go); }); const done = () => { singing = null; $('sing').classList.remove('on'); answer(t); if (again) { again = false; sing(); } }; world.later(3 * sound.BEAT - .06, done);
}
let no = 0;
function answer(t) {
  const w = BY[t], n = world.need; if (!w) { hum(t); return; } misses = 0;
  const key = w.key;
  const r = world.word(key), first = !kept.found.includes(w.key), line = (r.solved && n?.key === 'water' && r.act === 'fence' ? LINES.held() : LINES[r.act](r)); if (first) { kept.found.push(w.key); keep(); if (kept.found.length > 2) world.later(.5, () => sound.fx('good')); } log.push({ t: world.t, word: key, act: r.act, solved: !!r.solved });
  if (ghost === t || !day) ghost = null; banner(`<h2>${marks(w.display)}${first ? '<em>new</em>' : ''}</h2><p class="is"><span>${w.key === 'outbid' ? 'outbidding, getting outbid' : w.glosses[0]}</span><span>${SHORT[w.key]}</span></p>${first ? origin(w.key) : ''}<p class="line">${line}</p>`, first ? 'first' : ''); drawCards(); stave();
  if (day) { if (r.solved) solved(n, key, r); else if (n && !n.done) wrong(n, r); return; } if (first) found(); else if (mode === 'find') say(`${count(5 - kept.found.length)} still to find. Stuck? Ask a question mark for its tune.`); else aim();
}
const HUMS = ['No word in that one. It’s a nice tune, though.', 'The goats like it. It isn’t a word, but they like it.', 'Nothing by that name. Move a note and try again.', 'A tune with no word in it.'];
function hum(t) {
  misses++; if (day && world.need && !world.need.done) wrong(world.need); for (const g of world.goats) if (g.mode === 'ground') { g.dance = 1; } world.later(1.3, () => { for (const g of world.goats) g.dance = 0; }); sound.fx('bleat');
  const high = t[0] === 'H' && (no++ % 2 === 0 || misses > 2); banner(`<h2 class="hum">${[...t].map((q, i) => marks(syl(i, q))).join('<i>·</i>')}</h2><p class="line">${high ? 'When a Yorùbá word begins with a vowel, like this one, it hardly ever begins high. Try it lower.' : HUMS[(t.charCodeAt(1) + t.charCodeAt(2) + no) % HUMS.length]}</p>`, 'hum');
  if (mode === 'find' && misses >= 3 && kept.found.length > 1) { say('Tap a card with a question mark, and it will play you its tune.'); pointAt('cards'); }
}

// ---------------------------------------------------------------- finding the five, in the learner's own time
function begin() {
  mode = kept.found.length === 5 ? 'free' : 'find'; ghost = null; const n = kept.found.length; if (n === 0) { step = 0; tune = ['L', 'L', 'H']; at = 0; say(`Three syllables, three notes. ${HOVER ? 'Press' : 'Tap'} <b>Sing it</b>, and watch the yard.`); pointAt('sing'); } else if (n < 5) { step = 2; say(`${count(5 - n)} still to find. Move any note you like, then sing.`); } else free(); drawCards(); stave();
}
const count = (n) => ['None', 'One word', 'Two words', 'Three words', 'Four words'][n];
function found() {
  const n = kept.found.length; if (n === 5) { const go = () => { mode = 'free'; sound.fx('all'); scene.party(); free(true); }; world.later(2.6, go); return; }
  if (n === 1 && tune.join('') === 'LLH') { step = 1; const go = () => { if (kept.found.length > 1 || singing) return; say('Now move only the first note, up to the middle line. Sing the same letters again.'); pointAt('first'); at = 0; stave(); }; world.later(2.2, go); return; }
  step = 2; if (n === 2) say('Same letters, new tune, another word! Three more are hiding.'); else say(`${count(5 - n)} still to find.${n === 3 ? ' And try singing one twice!' : ''}`);
}
/** In free play: what to look for next. */
function aim() { if (day || mode !== 'free') return; if (hunting && !kept.sights[hunting]) say(`Looking for: ${SIGHTS.find((q) => q.id === hunting).hint}`, 'hunt'); else { hunting = null; const left = pages().length - taken(); say(left ? `Sing a word twice, or one on top of another. ${left} sight${left > 1 ? 's' : ''} still to photograph!` : 'Every sight in the album is yours. The goats are proud of you.'); } }
function free(just) { drawBook(); if (just) say(`All five! Same letters, and the tune decides. Your album has ${taken() === 1 ? 'its first photograph' : `${taken()} photographs`} already.`); else aim(); $('day').hidden = false; $('day').textContent = kept.day ? `Start day ${kept.day + 1}` : 'Help the yard'; pointAt(just ? 'day' : null); }

// ---------------------------------------------------------------- the album
const pages = () => SIGHTS.filter((q) => !q.page || kept.day >= 3), taken = () => pages().filter((q) => kept.sights[q.id]).length, fresh = new Set(), steady = {}; let developing = 0;
function drawBook() { const b = $('book'); b.hidden = mode === 'start' || mode === 'find'; b.querySelector('b').textContent = `${taken()}/${pages().length}`; b.setAttribute('aria-label', `Your album: ${taken()} of ${pages().length} sights`); }
/** Looks at the yard after every picture of it is drawn. A sight nobody has photographed yet is photographed. */
function look(dt) {
  developing -= dt; if (mode === 'start' || mode === 'end') return; for (const o of pages()) steady[o.id] = !kept.sights[o.id] && o.see(world) ? (steady[o.id] ?? 0) + dt : 0; if (developing > 0) return; const q = pages().find((o) => steady[o.id] > (o.wait ?? 0)); if (!q) return;
  kept.sights[q.id] = scene.photo(typeof q.frame === 'function' ? q.frame(world) : q.frame); fresh.add(q.id); keep(); log.push({ t: world.t, sight: q.id }); if (mode === 'find') return; // these wait in the album until all five words are found: the words come first
  developing = 1.1; scene.blink(); sound.fx('shutter'); const f = $('photo'); f.querySelector('img').src = kept.sights[q.id]; f.querySelector('figcaption').textContent = q.name; f.className = ''; void f.offsetWidth; f.className = 'on'; drawBook(); $('book').classList.remove('bump'); void $('book').offsetWidth; $('book').classList.add('bump');
  if (mode === 'free') { const left = pages().length - taken(); if (hunting === q.id) hunting = null; say(left ? `A new one for the album: ${q.name}! ${left} still to find.` : 'That was the last one. The album is full!', 'yes'); if (!left) { scene.party(); sound.fx('all'); } }
}
let open = false;
function album(on) {
  if (on === open || (on && (mode === 'start' || mode === 'find' || mode === 'end'))) return; open = on; $('album').hidden = !on; if (!on) { fresh.clear(); $('album').innerHTML = ''; return; } if (held) { held = null; lift = null; stave(); }
  const hunt = mode === 'free'; $('album').innerHTML = `<header><div><h2>Sights of the yard: ${taken()} of ${pages().length}</h2><p>${taken() === pages().length ? 'All of them, and every one from the same six letters.' : hunt ? 'Pick a blank, and go and look for it.' : 'The blanks are still out there somewhere.'}</p></div><button data-close>Back to the yard</button></header><div class="shots">${pages().map((q) => (kept.sights[q.id] ? `<figure class="${fresh.has(q.id) ? 'fresh' : ''}"><img src="${kept.sights[q.id]}" alt=""><b>${q.name}</b></figure>` : hunt ? `<button class="blank" data-hunt="${q.id}"><i>?</i>${q.hint}</button>` : `<div class="blank"><i>?</i>${q.hint}</div>`)).join('')}${kept.day < 3 ? '<div class="blank">A second page opens when day 3 is done.</div>' : ''}</div>`; $('album').scrollTop = 0; $('album').querySelector('[data-close]').focus({ preventScroll: true });
}
$('book').addEventListener('click', () => { $('book').blur(); album(true); }); $('album').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.hunt) hunting = b.dataset.hunt; album(false); aim(); });

// ---------------------------------------------------------------- a day: six turns. Trouble in the yard, wishes, and a drummer
/** The first day is six troubles, each with its own word. After that no trouble and no wish comes back until two days have passed without it, and wishes whose sights are not in
 * the album come first. A drummer has every other turn, and what he plays is only heard. */
function daysPlan(n) {
  if (n === 1) return { order: [...TROUBLE], words: [] }; const order = [], rested = (k) => n - (kept.shown[k] ?? -9) > 2 || kept.shown[k] === n, second = (k) => !!SIGHTS.find((q) => q.id === k)?.page, blank = (k) => { const id = k in SIGHT ? SIGHT[k] : k; return id && !kept.sights[id] ? (second(id) ? 0 : 1) : 2; };
  const some = (from, m) => { const L = shuffle(from.filter((k) => !order.includes(k) && (k !== 'all' || !SIGHTS.some((q) => second(q.id) && q.id !== 'all' && !kept.sights[q.id]) || n > 6) && (n > 3 || !second(k)))), best = [...L.filter(rested).sort((a, b) => blank(a) - blank(b)), ...L.filter((k) => !rested(k)).sort((a, b) => kept.shown[a] - kept.shown[b])]; return best.slice(0, m); };
  let ears, stories; if (n === 2) { ears = ['drum', 'name', 'name']; stories = some(['house', 'goatbid', 'roof'], 3); } else if (n === 3) { ears = ['name', 'drum', 'name']; stories = ['both', ...some(['market', 'bolt', 'posts', 'sail'], 2)]; } else { ears = shuffle(EARS); const [a] = some(WISHES.filter(second), 1), [b] = some(WISHES.filter((k) => !second(k)), 1); stories = [a, some(TROUBLE, 1)[0], b]; } // from the fourth day, one of the wishes is from the second page of the album
  for (let i = 0; i < 3; i++) order.push(ears[i], stories[i]); const words = [...shuffle(ORDER), ...shuffle(ORDER)]; return { order, words };
}
function startDay(n) { if (mode === 'day') return; mode = 'day'; ghost = asked = null; misses = 0; $('day').hidden = true; $('card').className = ''; $('card').innerHTML = ''; pointAt(null); const { order, words } = daysPlan(n); day = { n, order, words, i: -1, wins: [], peeked: false }; world.sale.on = 0; world.putDown(); if (world.fence.rows) world.drop(); world.dry(true); world.rod.up = 0; world.rod.struck = 0; world.lights = 0; world.settle(); drawBook(); next(); }
/** A word for the drummer: not the one just sung, nor the one he played last. */
const TWINS = [['flood', 'rod'], ['fence', 'outbid'], ['fence', 'rod'], ['flood', 'outbid']]; // one note apart
const drawn = (sung) => { const i = day.words.findIndex((k) => k !== world.last?.key && k !== day.drummed && !(sung && kept.sang?.includes(k))); return (day.drummed = day.words.splice(Math.max(0, i), 1)[0]); };
function next() {
  day.i++; day.peeked = day.answered = false; $('banner').className = ''; if (day.i >= day.order.length) { end(); return; } const key = day.order[day.i], secs = day.n > 3 && TROUBLE.includes(key) ? 48 : 0; ghost = asked = null; tune = ['M', 'M', 'M']; if (key !== 'all') world.sale.on = 0; world.drummer.on = 0; if (!world.canoe.v) world.canoe.on = 0; world.keep = day.n > 1; kept.shown[key] = day.n;
  const words = key !== 'two' ? null : day.n < 5 ? [drawn(), drawn()] : day.n === 5 ? shuffle(shuffle(TWINS)[0]) : ((t) => [...t, shuffle(ORDER.filter((k) => !t.includes(k)))[0]])(shuffle(shuffle(TWINS)[0])), n = ask(world, key, secs); let text = n.text; if (n.ear) { if (words) n.words = words; else n.word = drawn(key === 'drum'); if (key === 'drum') kept.sang = [n.word, ...(kept.sang ?? [])].slice(0, 2); n.size = day.n < 3 ? 1 : day.i % 4 < 2 ? .8 : 1.26; n.beat = day.n < 4 ? sound.BEAT : .2; world.drummer.size = n.size; const big = n.size < 1, again_ = day.n > 2 || day.i > 2;
    if (key === 'name') text = !again_ ? text : [`He has brought his ${big ? 'big, deep' : 'small, high'} drum. Which word is this? Tap its card.`, `Ears open! What does the ${big ? 'big' : 'small'} drum say? Tap its card.`, 'One of your five, but which? Tap the card that means it.', 'Listen. What will happen if you sing this one? Tap its card.'][(day.n + day.i) % (n.size === 1 ? 2 : 4) + (n.size === 1 ? 2 : 0)] ?? text;
    else if (key === 'drum') text = day.n < 3 ? text : ['Listen, and then sing him back exactly what he plays.', `The ${big ? 'big' : 'small'} drum has something to say. Say it back!`, 'Copy the drummer, note for note. No looking at him: he won’t tell.'][day.n % 3];
    else if (day.n === 5) text = 'Two words, and only one note between them. Tap them in the order he plays them.'; else if (words.length > 2) text = 'Three words now, one after another. Tap them in the order he plays them.'; }
  say(text, 'need'); pointAt(null); $('time').hidden = !secs; if (secs) fit(document.querySelector('#say p')); $('again').hidden = !n.ear; scene.set(day.i * .9); drawCards(); stave(); log.push({ t: world.t, need: key });
}
const FALL = { L: 'low', M: 'middle', H: 'high' }, spoken = (k) => { const t = [...WORDS[k].tune].map((q) => FALL[q]).join(', '); return t[0].toUpperCase() + t.slice(1); };
/** What is said when it is done: about what happened, or about what was heard. */
function praise(n, key, r) {
  if (n.key === 'two') return `${n.words.map((k) => SHORT[k]).join(', then ')}. ${n.words.length > 2 ? 'Three' : 'Two'} words, and hardly a breath between them!`.replace(/^./, (c) => c.toUpperCase()); if (n.key === 'drum') return n.size === 1 ? `${spoken(key)}: ${SHORT[key]}! You sang back just what he played.` : `Big drum or small drum, ${spoken(key).toLowerCase()} is ${SHORT[key]}.`;
  if (n.key === 'name') return n.wrong ? [`There it is. ${spoken(key)}: ${SHORT[key]}.`, `Now you have it! ${spoken(key)} is ${SHORT[key]}.`, `Your ear got there. ${spoken(key)}: ${SHORT[key]}.`][(day.n + day.i) % 3] : [`Five words it could have been, and you heard ${SHORT[key]}.`, `Nothing but a tune, and you still knew it: ${SHORT[key]}!`, `${spoken(key)}. That is ${SHORT[key]}, and you caught it.`][day.i % 3];
  return `${n.late ? 'Better late than never! ' : n.p > .65 ? 'Just in time! ' : ''}${n.won ?? NEEDS[n.key].done[n.key === 'water' && r.act === 'posts' ? 'posts' : key]}`;
}
function solved(n, key, r) {
  $('again').hidden = true; const clean = !n.late && !n.wrong; day.wins.push({ need: n.key, word: key, clean, heart: clean && !day.peeked, ear: !!n.ear }); $('time').hidden = true; say(praise(n, key, r), 'yes'); drawCards(); n.finish?.(world, key, r); world.later(.6, () => sound.fx('good')); world.later(n.key === 'canoe' || n.ear ? 4.6 : 4.4, () => { if (day && world.need === n) next(); });
}
function drummed(n) { if (mode !== 'day') return; const o = { size: n.size, beat: n.beat }; world.drummer.at = world.t; if (n.words) { const turn = n.turn = (n.turn ?? 0) + 1; n.words.forEach((k, i) => { const go = () => { if (world.need !== n || n.done || n.turn !== turn) return; world.drummer.at = world.t; sound.tune(WORDS[k].tune, 'drummer', o); }; if (i) world.later(i * (3 * n.beat + .75), go); else go(); }); } else sound.tune(WORDS[n.word].tune, 'drummer', o); }
/** Something was sung that does not finish it: a step on the way, a word that does something else, or no word at all. */
function wrong(n, r) {
  if (n.key === 'two') { const last_ = SHORT[n.words[n.i - 1]], where_ = ['first', 'second', 'third'][n.i]; if (n.i > (n.half ?? 0)) { n.half = n.i; n.pair = null; n.again = 3; drawCards(); say(`${last_}, yes! And the ${where_} one?`.replace(/^./, (c) => c.toUpperCase()), 'need'); return; } if (n.i && !n.pair) { n.wrong = (n.wrong ?? 0) + 1; if (n.wrong < 2) { say(`${last_} was right. It is only the ${where_} one to find.`.replace(/^./, (c) => c.toUpperCase()), 'need'); return; } } }
  if (r?.step && n.next) { n.steps = (n.steps ?? 0) + 1; say(n.key === 'both' ? 'The goats are up. Now for the water!' : n.key === 'sail' ? (r.act === 'held' ? 'The water is up against it. A little more!' : 'There is the wood. Now let the water come, and don’t stop at one.') : n.key === 'all' ? 'Yes! What else is missing?' : n.next(world) !== world.last.key ? 'Half way there. And now?' : n.steps > 1 ? 'And once more!' : 'That’s a start. Again!', 'need'); return; }
  n.wrong = (n.wrong ?? 0) + 1; if (n.key === 'water' && world.water.to > 5) { say('The yard is full, and the goats are swimming. What could get them up out of it?', 'need'); return; }
  if (n.ear === 2 && n.wrong > 1) { n.pair = [n.word, shuffle(ORDER.filter((k) => k !== n.word))[0]]; say('It is one of these two. Listen again.', 'need'); drawCards(); return; } // help for the ear, not a drawing
  say(`${n.still} ${n.ear === 2 || n.next ? '' : n.ear ? 'Or tap your cards, and find the tune that matches.' : n.text.match(/[^.!]*\?$/)[0].trim()}`, n.late ? 'late' : 'need'); if (n.ear === 1) { n.again = 1.8; if (n.wrong > 2) { ghost = WORDS[n.word].tune; stave(); } }
}
function late(n) { say(NEEDS[n.key].lateText, 'late'); $('time').hidden = true; const help = () => { if (!day || n.done || world.need !== n || ghost) return; if (idle < 5 || singing) { world.later(3, help); return; } asked = n.word; hint(n.word); say(`${NEEDS[n.key].lateText} This is the tune for ${SHORT[n.word]}: put your notes in the rings.`, 'late'); }; world.later(3.4, help); }
function end() {
  mode = 'end'; const D = day; day = null; world.need = null; world.rain = world.threat = 0; kept.day = Math.max(kept.day, D.n); keep(); world.lights = 3; scene.set(5); for (const g of world.goats) g.dance = 1; sound.fx('all'); scene.party(); ghost = asked = null; stave(); const ears = D.wins.filter((q) => q.ear), caught = ears.filter((q) => q.clean).length;
  const ex = WORDS.flood.example, extra = D.n === 1 ? `<div class="wise"><p lang="yo">${ex.text}</p><p>“${ex.translation}.”</p><small>Your ${yo(WORDS.flood.display)} in a sentence, from Wiktionary</small></div>` : '';
  $('card').className = 'on'; $('card').innerHTML = `<section><h2>Day ${D.n} is done</h2><p>${D.n === 1 ? 'Six troubles, and you sang the yard out of every one.' : caught === ears.length ? 'Every one of the drummer’s tunes, caught the first time!' : caught ? `${caught} of the drummer’s ${ears.length} tunes, caught the first time.` : 'The drummer’s tunes took a second listen. That is how ears learn.'} Your album: ${taken()} of ${pages().length} sights.</p><div class="sung">${ORDER.map((k) => `<div data-k="${k}"><b>${marks(WORDS[k].display)}</b><small>${SHORT[k]}</small>${dots(WORDS[k].tune)}</div>`).join('')}</div><div class="go"><button id="more">Day ${D.n + 1}</button><button id="play">${taken() < pages().length ? 'Hunt for sights' : 'Just play'}</button></div>${extra}${D.n === 1 ? '<p class="soon">You have been hearing the tunes on a drum. A person’s voice, saying the words, is coming.</p>' : ''}<p class="how">${['', 'Tomorrow a drummer comes, and the yard has wishes instead of troubles.', 'Tomorrow the cards show only the letters, and the drummer brings another drum.', 'Your album has a second page now! And tomorrow an old trouble comes back, with a green bar to show how long it can wait.'][D.n] ?? (D.n === 4 ? 'Tomorrow the drummer plays two words with only one note between them.' : D.n === 5 ? 'Tomorrow he plays three words, one after another.' : 'Tomorrow, whatever the yard thinks of next.')}</p></section>`;
  const back = () => { for (const g of world.goats) g.dance = 0; $('card').className = ''; $('card').innerHTML = ''; scene.set(0); }; $('more').onclick = () => { back(); mode = 'free'; startDay(D.n + 1); }; $('play').onclick = () => { back(); mode = 'free'; $('banner').className = ''; world.drummer.on = 0; free(); drawCards(); stave(); };
}

// ---------------------------------------------------------------- hands
$('sing').addEventListener('pointerdown', (e) => { if (e.button > 0) return; e.preventDefault(); sing(); }); $('sing').addEventListener('click', (e) => { if (!e.detail) sing(); }); const replay = () => { if (day && world.need?.ear && !world.need.done) { idle = 0; world.need.again = 11; drummed(world.need); } }; $('again').addEventListener('click', replay); for (const k of ['again', 'day']) $(k).addEventListener('click', (e) => { if (e.detail) $(k).blur(); });  /* Space goes back to singing */ $('c').addEventListener('pointerdown', (e) => { const b = $('c').getBoundingClientRect(); if (Math.abs(e.clientX - b.left - scene.toX(118)) < 70 * scene.L.s) replay(); const X = (e.clientX - b.left - scene.L.x0) / scene.L.s, Y = (scene.L.gy - e.clientY + b.top) / scene.L.s, gt = world.goats.find((q) => Math.abs(q.x - X) < 36 && Y > q.y - 8 && Y < q.y + 78); if (gt && mode !== 'start') { gt.hop = { t: world.t, h: 40 }; sound.fx('bleat'); } }); /* a goat that is touched says so */ $('day').addEventListener('click', () => startDay(kept.day + 1));
addEventListener('keydown', (e) => {
  if (open) { if (e.key === 'Escape' || e.key.toLowerCase() === 'a') { e.preventDefault(); album(false); } return; }
  if (mode === 'start' || mode === 'end' || e.altKey || e.ctrlKey || e.metaKey) return; const on = document.activeElement, btn = on?.matches?.('button:focus-visible') && on.id !== 'sing'; document.body.classList.add('keys');
  if (earOnly() && e.key.startsWith('Arrow')) { e.preventDefault(); return; }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); if (document.activeElement?.classList.contains('note')) document.activeElement.blur(); pickNote(Math.max(0, Math.min(2, at + (e.key === 'ArrowLeft' ? -1 : 1)))); } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); const j = TONES.indexOf(tune[at]) + (e.key === 'ArrowUp' ? 1 : -1); if (TONES[j]) move(at, TONES[j]); else sound.touch(tune[at]); } else if ((e.key === ' ' || e.key === 'Enter') && !btn) { e.preventDefault(); if (!e.repeat) sing(); } else if (e.key.toLowerCase() === 'r') replay(); else if (e.key.toLowerCase() === 'a' && !e.repeat) album(true); else if (/^[1-5]$/.test(e.key) && !e.repeat) hint(ORDER[e.key - 1]);
});

// ---------------------------------------------------------------- time
let last = 0, still = Q.has('still') ? 1 : 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; if (document.hidden || dt <= 0 || open) return; if (still && now > still && mode !== 'start') return; for (let r = dt; r > 0; r -= 1 / 60) world.step(Math.min(r, 1 / 60)); idle += dt;
  if (world.need?.seconds) { $('time').firstElementChild.style.transform = `scaleX(${world.need.left / world.need.seconds})`; $('time').classList.toggle('low', world.need.p > .7); }
  if (idle > 20 && mode === 'find' && kept.found.length > 1) { idle = 0; say('Tap a card with a question mark, and it will play you its tune.'); pointAt('cards'); } if (idle > 26 && mode === 'day' && world.need && !world.need.done && !ghost) { idle = 0; pointAt('cards'); }
  scene.draw(world, dt); look(dt);
}
function layout() { const r = $('place').getBoundingClientRect(); scene.layout(Math.round(r.width), Math.round(r.height)); fit(document.querySelector('#say p')); }
await Promise.race([Promise.all([document.fonts.load('700 20px Andika', 'gbàá₦'), document.fonts.load('400 20px Andika')]), new Promise((r) => setTimeout(r, 1500))]);
drawCards(); stave(); say('Same letters, different tune, different word. Sing one of these and it happens.'); layout(); addEventListener('resize', layout); requestAnimationFrame(frame);
$('card').className = 'first'; $('card').innerHTML = `<h1>Sing Up a Storm</h1><p>In Yorùbá, ${yo(bare(WORDS.strong.display))} is five words. Which one it is depends on the tune you give it, and here, whatever you sing happens.</p><small>For now a drum plays the tunes. A person’s voice is on its way.</small>`;
(async () => { for (const k of ORDER) { await new Promise((r) => setTimeout(r, 30)); thumbs[k] = picture(k, 96); cards[k].dataset.sig = ''; drawCards(); } })();
createShell({ kit: false, onStart() { $('card').className = ''; $('card').innerHTML = ''; begin(); if (+Q.get('day')) { kept.found = [...ORDER]; startDay(+Q.get('day')); } }, replay() {} });
if (DEV) window.__game = { daysPlan, kept, pages, SIGHTS, album, get sights() { return kept.sights; }, get asked() { return asked; }, get earOnly() { return earOnly(); }, world, scene, WORDS, BY, TUNES, ORDER, NEEDS, AT, BIDDERS, get mode() { return mode; }, get tune() { return tune.join(''); }, get at() { return at; }, get singing() { return !!singing; }, get found() { return kept.found; }, get day() { return day; }, get heard() { return sound.heard; }, get log() { return log; }, get ghost() { return ghost; }, set: (t) => { [...t].forEach((q, i) => move(i, q, true)); }, sing, hint, startDay, go(n) { still = performance.now() + n; return new Promise((r) => setTimeout(r, n + 30)); } };
