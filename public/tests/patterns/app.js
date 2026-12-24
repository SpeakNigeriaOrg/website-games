// The Small Word: a pattern taught by contrast. The same child, the same table; only the small word changes, and with it the picture.
//   swap    (explore)  touch one small word or the other: it goes into the sentence, the picture obeys, a whole recording says it. Nothing is wrong.
//   make    (build)    the same with other actions. A sentence nobody recorded whole is joined, slowly (the tortoise), and is always followed by
//                      a whole recording with the same small word (the radio). ?: what the small word does, in two short lines.
//   which   (practise) a sentence is heard and two photographs are shown, the same child and the same action, before and after. Only the small
//                      word tells them apart. From the second pile a third is there, half way through, which neither small word describes.
// What is lessons.js, the pictures scene.js. ?lesson=dont plays the second contrast on the same stage; ?at=make|which starts there.
//
// What counts (plan/spec/sentences-and-recordings.md, 6). swap: 'shown'. make: 'made' with one way to go, since every sentence made here is a good
// one, so the pattern is met and no more. which: 'chosen' out of two (the third is never right, so it does not make a guess harder), to the node
// of the small word that was SAID. A touch before that word has been heard is not an answer, and neither is a turn played with help.
import { loadContent, createShell, audio, sfx, onTap, memory, progressStrip, finale, shuffle, pick, path, setPace, sleep, el } from '../engine/engine.js';
import { analytics } from '../engine/analytics.js';
import { loadSentences, sentence, playSentence, stopSentence, preloadSentences } from '../engine/sentences.js';
import { phrase, preload, hush } from '../engine/sentence.js';
import { LESSONS, STORIES, EX, actionOf, isKit } from './lessons.js';
import { media } from '../engine/media.js';

setPace(1); // timed by hand on its own clock
const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search), { Actor, frameOn, face, WALLS } = window.Paint;
const cast = (o) => window.Paint.cast(L.scene, o); // the lesson's people, staged as it asks
// Sent here by the planner: the lesson that holds more of its words. A draw goes to the one a pack of the curriculum teaches (packs.js, dont).
const holds = (l) => path.focus.filter((id) => l.actions.some((a) => actionOf(a).id === id)).length;
const L = Q.has('watch') ? LESSONS['want-done'] : LESSONS[Q.get('lesson')] ?? (path.active && path.focus.length && holds(LESSONS.dont) >= holds(LESSONS['want-done']) ? LESSONS.dont : LESSONS['want-done']);
const KEEP = 'yo-patterns-v1', PILES = path.pickLevel([4, 5, 6]), PILE = 4, OFF = L.third ? 1 : 2, MOST = 45, THIRD_FROM = L.third ? 1 : 99, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// ?watch=<story> (lessons.js, STORIES): nothing is asked, the child says a few things and the pictures go with them; &bare=1 leaves the English out until it is wanted.
// ?stop=make: the lesson ends when the small word has been put in often enough, without the photographs
const STORY = STORIES[Q.get('watch')] ?? null, BARE = Q.has('bare'), STOP = Q.get('stop') === 'make', OPEN = Q.has('open'); // ?open: the first sentence is opened word by word before anything changes in it
 let trail = null, beat = 0, shownEn = false;
const FOODS = ['iresi_rice', 'isu_yam', 'ewa_beans', 'amala_amala', 'buredi_bread', 'ogede_banana'], CAST = [[3, 'butter'], [6, 'butter'], [2, 'sky'], [5, 'butter']];
// kept between visits: sentences heard so far, and the last answers, so "had not heard it before" can be asked of them
const kept = (() => { try { return { heard: {}, trials: [], ...JSON.parse(localStorage.getItem(KEEP) || '{}') }; } catch { return { heard: {}, trials: [] }; } })();
const keep = () => { try { localStorage.setItem(KEEP, JSON.stringify(kept)); } catch {} };

const TABLED = new Set(['start', 'swap', 'make', 'watch', 'open']);
let byId = {}, stage = 'start', side = 0, action = L.toy, actor = null, photos = [], strip = null, turn = null, voice = 0, tried = new Set(), made = 0, explain = false, pile = 0, turnNo = 0, badRow = 0, times = [], ended = false, bag = [], lastSides = [], foodAt = 0, sinceReal = 0, modelAt = [0, 0], alt = 0, task = null;
const LOG = [], log = (...a) => { LOG.push([Math.round(performance.now()), ...a]); if (LOG.length > 500) LOG.shift(); };

// ---------------------------------------------------------------- sentences: what is written, and how it is said
/** The sentence of one side and one action: { words, at (index of the small word, -1 none), text, en, real (an id) or parts }. real wins. n picks among takes. */
function line(s, a, { joined = false, n = 0 } = {}) {
  const S = L.sides[s], w = byId[actionOf(a).id], real = !joined && S.real[a], id = real && real[n % real.length], en = S.en(actionOf(a));
  if (id && !isKit(id)) { const e = sentence(id); return { real: id, words: e.words, at: e.words.findIndex((x) => bare(x) === S.small), en: e.gloss, key: id }; }
  if (id) { const k = byId[id.slice(4)]; return { kit: k, words: k.display.split(' '), at: k.display.split(' ').indexOf(S.small), en, key: id }; }
  const words = [...(L.lead ? [L.lead] : []), ...(S.small ? [S.small] : []), ...w.display.split(' ')];
  words[words.length - 1] += L.lead ? '.' : '!';
  const parts = !S.built ? [w] : [S.built.ex ? { audio: sentence(S.built.ex).url, play: S.built.span } : byId[S.built.kit], w];
  return { parts, whole: !S.built, lead: S.built?.words ?? 0, words, at: S.small ? (L.lead ? 1 : 0) : -1, en, key: `${S.small}+${w.id}` };
}
const bare = (x) => x.replace(/[.,!?]/g, '').toLowerCase();
const isJoined = (q) => !!q.parts && !q.whole;
/** Says it. onWord(i) as each written word begins; onSmall once the small word has been heard (or, where there is none, a moment into the
 * action). Resolves true at the end, false when something else was said instead. */
async function say(q, { onWord = () => {}, onSmall } = {}) {
  const mine = ++voice; hush(); stopSentence(); audio.stop(); let told = false; const small = () => { if (!told && mine === voice) { told = true; onSmall?.(); } };
  log('say', q.key, isJoined(q) ? 'joined' : 'whole'); kept.heard[q.key] = (kept.heard[q.key] ?? 0) + 1; keep();
  const word = (i) => { if (mine !== voice) return; onWord(i); if (q.at >= 0 ? i > q.at : i >= 0) q.at >= 0 ? small() : setTimeout(small, 260); };
  const late = setTimeout(small, 2200); let ok;
  if (q.real) ok = await playSentence(q.real, { onWord: word });
  else if (q.kit) { if (q.at > 0) { ok = await kitWords(q, word); } else { const n = q.kit.naturalSyllables, t = q.at >= 0 && n?.[0] ? (n[0].endS - n[0].startS + 0.06) * 1000 : 260; ok = await phrase([q.kit], { onPart: () => { word(0); setTimeout(() => { if (mine === voice) { if (q.words.length > 1) onWord(1); small(); } }, t); } }); } }
  else { ok = await phrase(q.parts, { onPart: (i) => word(q.whole ? 0 : i === 0 ? Math.max(0, q.at) : q.lead) }); }
  clearTimeout(late); if (mine === voice) { small(); onWord(-1); } return ok && mine === voice;
}
/** A kit recording of several words whose small word is not the first: each word lights as its first syllable begins. */
function kitWords(q, word) {
  const n = q.kit.naturalSyllables ?? [], at = []; let i = 0; for (const w of q.words) { at.push(n[i]?.startS); for (let left = w.length; left > 0 && n[i]; i++) left -= n[i].text.length; }
  return phrase([q.kit], { onPart: () => { word(0); at.forEach((s, k) => { if (k && s != null) setTimeout(() => word(k), (s - (at[0] ?? 0)) * 1000); }); } });
}
const quiet = () => { voice++; hush(); stopSentence(); audio.stop(); };

// ---------------------------------------------------------------- what is on the page
const span = (t, c) => { const s = el('span', c); s.textContent = t; return s; };
/** The sentence as written, the small word in red. Where nothing stands in front, its empty place is chalked. */
function write(into, q) {
  into.textContent = ''; const els = q.words.map((w, i) => { const s = span(w, i === q.at ? 'small' : ''); s.dataset.w = i; return s; });
  if (q.at < 0 && L.sides.some((s) => !s.small) && into.id === 'words') into.append(span('', 'gap'), ' ');
  els.forEach((s, i) => { if (i) into.append(' '); into.append(s); }); return (i) => els.forEach((s, k) => s.classList.toggle('lit', k === i));
}
let light = () => {}, line1 = null;
function under(...nodes) { $('under').replaceChildren(...nodes); }
const picks = (o, i) => { const v = (o[action] ?? o.all)[i]; return Array.isArray(v) && typeof v[0] !== 'number' ? v[alt % v.length] : v; };
function telling() { if (side < 0) return [...L.sides.map((S) => { const p = el('p', 'tell'); p.append(...(S.small ? [yo(S.small), ': '] : []), S.small ? S.says : cap1(S.says)); return p; }), noteButton()]; const S = L.sides[side], p = el('p', 'tell'); p.append(picks(L.see, side), el('br'), ...(S.small ? [yo(S.small), ': '] : []), S.small ? S.says : cap1(S.says)); return [p, noteButton()]; }
const cap1 = (s) => s[0].toUpperCase() + s.slice(1);
function noteButton() { const b = el('button', 'plain'); b.type = 'button'; b.textContent = 'For a parent'; b.addEventListener('click', openNote); return b; }
const yo = (t) => { const b = el('b', 'yo'); b.lang = 'yo'; b.textContent = t; return b; };
function gloss() { if (task && !line1) { const p = el('p', 'given'); p.textContent = task.text; return under(p); } const p = el('p', 'gloss'); p.textContent = line1.en; const h = hint(); under(p, ...(h ? [h] : [])); }
/** What to do, until it has been done. */
function hint() { const t = stage === 'swap' && !L.sides.every((_, i) => tried.has(i + L.toy)) ? 'Touch one button, then the other. Watch what changes.' : stage === 'make' && !L.given && made < 3 ? 'Touch a small picture, or change the word.' : ''; if (!t) return null; const p = el('p', 'hint'); p.textContent = t; return p; }
function show() { line1 = line(side, action); light = write($('words'), line1); $('who').style.backgroundImage = isJoined(line1) ? 'var(--tortoise)' : 'var(--radio)'; $('say').setAttribute('aria-label', line1.words.join(' ')); explain ? under(...telling()) : gloss(); mark(); boards(); }
/** The small word, painted on the picture where it shows, with a line to the thing. */
function mark() {
  const m = $('mark'), S = L.sides[side]; m.hidden = !explain || !S?.small || !['swap', 'make'].includes(stage); if (m.hidden) return;
  const c = $('stage'), k = c.clientHeight / (Paint.VIEW.y1 - Paint.VIEW.y0), [x, y] = picks(L.at, side), mid = c.clientWidth * seat(), X = mid + (x - 287) * k, Y = (y - Paint.VIEW.y0) * k, right = x >= 287, px = Math.max(8, Math.min(c.clientWidth - 84, right ? mid + 92 * k : mid - 92 * k - 70)), py = Math.max(4, Y - 74 * k);
  m.innerHTML = `<svg width="${c.clientWidth}" height="${c.clientHeight}" aria-hidden="true"><path d="M${px + (right ? 14 : 56)} ${py + 50} Q${(px + 35 + X) / 2} ${Y - 4} ${X + (right ? 26 : -26) * k} ${Y}" /><path d="m${X + (right ? 40 : -40) * k} ${Y - 9 * k} ${(right ? -14 : 14) * k} ${9 * k} ${(right ? 15 : -15) * k} ${8 * k}" /></svg><b></b>`; const b = m.querySelector('b'); b.textContent = S.small; Object.assign(b.style, { left: px + 'px', top: py - 6 + 'px' });
}
function openNote() { const t = $('notetext'); t.textContent = ''; for (const p of [...L.parent, 'The tortoise says words we joined together, so each can be heard. People talk faster than that. The radio is a person talking.'].slice(0, L.sides.some((S) => S.built) ? undefined : -1)) { const e = el('p'); if (Array.isArray(p)) e.append(yo(p[0]), ' ', p[1]); else for (const bit of p.split(/(jẹun)/)) e.append(bit === 'jẹun' ? yo(bit) : bit); t.append(e); } quiet(); $('note').hidden = false; $('noteclose').focus({ preventScroll: true }); }
$('noteclose').addEventListener('click', () => { $('note').hidden = true; });

function boards() {
  const box = $('boards'); if (box.childElementCount !== 2) { box.textContent = ''; L.sides.forEach((S, i) => { const b = el('button', 'board'); b.type = 'button'; b.lang = 'yo'; b.dataset.side = i; if (S.small) b.textContent = S.small; else b.append(span('', 'gap')); b.setAttribute('aria-label', S.small || 'nothing in front'); onTap(b, () => (task ? put(i) : choose(i, action)), { feedback: true }); box.append(b); }); }
  [...box.children].forEach((b, i) => b.classList.toggle('on', i === side && (stage !== 'swap' || tried.size > 0)));
}
function shelf() { const box = $('shelf'); box.textContent = ''; if (stage !== 'make' || L.given) return; for (const a of L.build) { const b = el('button', 'act'), w = byId[actionOf(a).id], c = document.createElement('canvas'); b.type = 'button'; b.dataset.act = a; b.setAttribute('aria-label', w.display); b.append(c, Object.assign(span(w.display, 'yo'), { lang: 'yo' })); onTap(b, () => choose(side, a)); box.append(b); } iconise(); }
/** The action's own thing, half done, as the shelf's picture: it must not favour either small word. */
function iconise() { for (const b of $('shelf').children) { const c = b.querySelector('canvas'), r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); c.width = r.width * d; c.height = r.height * d; const x = c.getContext('2d'); frameOn(c, x, d); new Actor({ kid: CAST[0][0], action: b.dataset.act, state: 'during', food: FOODS[0] }).draw(); b.classList.toggle('on', b.dataset.act === action); } }

// ---------------------------------------------------------------- swap and make
/** The learner puts a small word (or an action) in: the picture obeys at once, and the sentence is said. */
async function choose(s, a) {
  if (!['swap', 'make'].includes(stage)) return; shell.armIdle(9000); const S = L.sides[s], changedAction = a !== action, again = s === side && !changedAction && tried.size > 0;
  side = s; action = a; tried.add(s + a); made++; if (s && tried.size > 1) alt++; actor.alt = alt;
  if (changedAction) { foodAt++; actor.cut(s === 0 ? S.state : L.sides[0].state, a, FOODS[foodAt % FOODS.length]); actor.pile = 0; if (s !== 0) actor.go(S.state); else actor.nod(); }
  else if (!again && S.state === 'before') { foodAt++; const food = FOODS[foodAt % FOODS.length]; if (a === 'eat' && actor.state === 'after') actor.pile = Math.min(6, actor.pile + 1); actor.food = food; actor.go('before'); actor.plate.x = calm ? 0 : 190; } // the finished plate goes on the pile, and a full one slides in
  else actor.go(S.state);
  again ? sfx.tap() : sfx.pop(); show(); iconState(); node('next').classList.toggle('ready', stage === 'swap' ? L.sides.every((_, i) => tried.has(i + L.toy)) : made >= 3);
  if (S.node) stage === 'swap' ? memory.seen(S.node, true, { kind: 'shown' }) : memory.seen(S.node, true, { kind: 'made', choices: 1 });
  if (changedAction || stage === 'swap') memory.seen(actionOf(a).id, true, { kind: 'shown' });
  const q = line1, l = light, ok = await say(q, { onWord: l }); if (!ok || !isJoined(q) || stage !== 'make') return;
  await sleep(260); if (line1 !== q) return; const m = model(s); if (!m) return; const p = el('p', 'model'), t = span('', 'yo'), i = span('', 'radio'); t.lang = 'yo'; const lit = write(t, m); p.append(i, 'Also: ', t); const e = el('p', 'gloss'), own = el('p', 'gloss'); e.textContent = m.en; own.textContent = q.en; if (!explain) under(own, p, e); // the big sentence keeps its own English above the second one's
     await say(m, { onWord: lit });
}

// ---------------------------------------------------------------- make, where something is asked for (lessons with `given`)
/** A picture and a line of English; the sentence has a hole where the small word goes. */
function nextTask() {
  if (stage !== 'make') return; const { s, a } = deal(); turnNo++; alt++; action = a; side = -1; line1 = null; turn = { a };
  const q = line(s, a, { n: made }); task = { s, a, q, alt, text: L.tasks[s](actionOf(a), alt % 2), open: true, first: true, got: 0 };
  actor.alt = alt; actor.cut(L.sides[s].state, a, FOODS[++foodAt % FOODS.length]); actor.nod(); holed(q); explain = false; $('why').classList.remove('on'); $('who').style.backgroundImage = 'none'; gloss(); mark(); boards(); shell.armIdle(9000);
}
function holed(q) { const w = $('words'), i = Math.max(0, q.at), ws = q.at < 0 ? ['', ...q.words] : q.words.map((x, k) => (k === i ? '' : k === 0 || q.at === 0 ? bare(x) : x)); w.textContent = ''; ws.forEach((x, k) => { if (k) w.append(' '); w.append(x ? span(x) : span('', 'gap')); }); $('say').setAttribute('aria-label', task.text); }
/** The learner's small word goes in. Wrong: the picture shows what that would have said, then asks again. */
async function put(i) {
  const t = task; if (!t?.open || stage !== 'make') return; t.open = false; shell.clearIdle(); const right = i === t.s, S = L.sides[t.s], q = right ? t.q : line(i, t.a, { n: made }); log('put', q.key, right);
  if (t.first && S.node) memory.seen(S.node, right, { kind: 'made', choices: 2 }); memory.seen(actionOf(t.a).id, true, { kind: 'shown' }); t.first = false;
  side = i; line1 = q; light = write($('words'), q); $('who').style.backgroundImage = isJoined(q) ? 'var(--tortoise)' : 'var(--radio)'; $('say').setAttribute('aria-label', q.words.join(' ')); boards(); const here = () => task === t && stage === 'make';
  if (!right) { sfx.boing(); analytics.miss?.(); actor.go(L.sides[i].state); const p = el('p', 'given'); p.textContent = 'Now look. ' + picks(L.see, i) + ' Try again.'; under(p); await say(q, { onWord: light }); await sleep(350); if (!here()) return; side = -1; line1 = null; actor.go(S.state); holed(t.q); $('who').style.backgroundImage = 'none'; gloss(); mark(); boards(); t.open = true; shell.armIdle(9000); return; }
  sfx.pop(); actor.nod(); made++; gloss(); if (STOP) strip.add(' '); if (made >= L.given) { $('next').classList.add('ready'); if (STOP) { task = null; await say(q, { onWord: light }); await sleep(500); return over(); } }
  const ok = await say(q, { onWord: light }); if (!ok || !here()) { if (here()) setTimeout(() => here() && nextTask(), 700); return; }
  await sleep(300); if (!here()) return; const m = isJoined(q) || made % 2 === 0 ? model(t.s) : null;
  if (m && m.key !== q.key) { const p = el('p', 'model'), w = span('', 'yo'), r = span('', 'radio'), e = el('p', 'gloss'); w.lang = 'yo'; const lit = write(w, m); p.append(r, 'Also: ', w); const own = el('p', 'gloss'); own.textContent = q.en; e.textContent = m.en; under(own, p, e); await say(m, { onWord: lit }); }
  await sleep(500); if (here()) nextTask();
}
const node = $, iconState = () => { for (const b of $('shelf').children) b.classList.toggle('on', b.dataset.act === action); };
/** The next whole recording with this small word. */
function model(s) { const list = L.sides[s].models; if (!list.length) return null; const id = list[modelAt[s]++ % list.length]; if (isKit(id)) { const k = byId[id.slice(4)]; return { kit: k, words: k.display.split(' '), at: 0, en: k.gloss, key: id }; } const e = sentence(id); return { real: id, words: e.words, at: e.words.findIndex((x) => bare(x) === L.sides[s].small), en: e.gloss, key: id }; }

function enter(to) {
  quiet(); stage = to; task = null; document.body.dataset.stage = to; $('ask').textContent = to === 'which' ? 'Listen. Which photograph is it?' : ''; explain = false; $('why').classList.remove('on'); $('lesson').hidden = false; $('back').hidden = to === 'swap'; $('why').hidden = to === 'which'; $('next').hidden = to === 'which'; $('next').classList.remove('ready'); turn = null; made = 0; photos = []; $('photos').textContent = ''; shell.progressEl.innerHTML = ''; if (STOP && to === 'make') strip = progressStrip(shell, L.given, '');
  if (to === 'which') { shelf(); under(); startWhich(); layout(); return; }
  action = L.toy; side = 0; tried = new Set(); alt = 0; actor = cast({ kid: CAST[0][0], action, state: L.sides[0].state, food: FOODS[0] }); if (to === 'make' && L.given) { shelf(); lastSides = []; bag = []; sinceReal = 0; turnNo = 0; nextTask(); turn = null; layout(); return; }
  if (to === 'make') action = L.build.find((a) => a !== L.toy); if (to === 'make') actor.cut(L.sides[0].state, action, FOODS[1]);
  shelf(); show(); layout(); iconise(); shell.armIdle(7000);
}

// ---------------------------------------------------------------- watching
/** One beat of a story: the picture, the sentence, its English. Every word can be touched when the English is held back. */
async function watch(i) {
  beat = i; stage = 'watch'; document.body.dataset.stage = 'watch'; $('lesson').hidden = false; $('back').hidden = i === 0; $('why').hidden = true; $('next').hidden = false; $('next').classList.remove('ready'); shownEn = !BARE; const B = STORY[i], e = sentence(B.ex), mine = i;
  line1 = { real: B.ex, words: e.words, at: -1, en: e.gloss, key: B.ex }; action = B.action; $('who').style.backgroundImage = 'var(--radio)'; $('say').setAttribute('aria-label', e.words.join(' ')); shell.clearIdle();
  if (!actor || actor.at) actor = new Actor({ kid: CAST[0][0], action: B.action, state: B.from ?? B.state, food: FOODS[0] }); else actor.cut(B.from ?? B.state, B.action, FOODS[0]); actor.dirty = true;
  $('words').textContent = ''; under(); layout(); await sleep(i ? 250 : 500); if (beat !== mine || stage !== 'watch') return; if (B.from) { actor.go(B.state); await sleep(1100); if (beat !== mine || stage !== 'watch') return; }
  light = write($('words'), line1); told(); const keys = BARE && trail?.step.words?.[B.ex]; if (keys) [...$('words').children].forEach((s, k) => { s.classList.add('ask'); s.addEventListener('click', (ev) => { ev.stopPropagation(); quiet(); sfx.tap(); $('next').classList.add('ready'); const w = trail.K.word(keys[k]); [...$('words').children].forEach((x) => x.classList.toggle('lit', x === s)); const p = el('p', 'given'); p.append(yo(w.text), ': ' + w.en); under(p, ...more()); }); });
  await say(line1, { onWord: light }); if (beat === mine && stage === 'watch') $('next').classList.add('ready');
}
const more = () => { if (!BARE || shownEn) return []; const b = el('button', 'plain big'); b.type = 'button'; b.textContent = 'Show the English'; b.addEventListener('click', () => { shownEn = true; told(); }); return [b]; };
function told() { const p = el('p', 'given'); p.textContent = shownEn ? line1.en : ''; const line = shownEn && trail?.says(line1.real); under(...(shownEn ? [p] : []), ...(line ? [line] : []), ...more()); }
/** The sentence the lesson turns on, by itself: every word is touched and shows what it is, and then they are read together. */
async function openUp() {
  stage = 'open'; document.body.dataset.stage = 'watch'; $('lesson').hidden = false; $('back').hidden = $('why').hidden = true; $('next').hidden = false; $('next').classList.remove('ready'); shell.clearIdle(); const id = L.sides[0].real[L.toy][0], e = sentence(id), keys = trail.step.words[id], met = new Set();
  line1 = { real: id, words: e.words, at: -1, en: e.gloss, key: id }; side = 0; actor = new Actor({ kid: CAST[0][0], action: 'hungry', state: 'sayHungry', food: FOODS[0] }); $('who').style.backgroundImage = 'var(--radio)'; light = write($('words'), line1); layout();
  const ask = () => { const p = el('p', 'given'); p.textContent = 'You know what she means. Touch the words to see what she says.'; under(p); }; ask();
  [...$('words').children].forEach((s, k) => { s.classList.add('ask'); s.addEventListener('click', (ev) => { ev.stopPropagation(); quiet(); sfx.pop(); const w = trail.K.word(keys[k]); met.add(k); s.classList.add('met'); light(k); const row = el('p', 'given piece'); if (w.img) { const i = el('img'); i.src = w.img; i.alt = ''; row.append(i); } const t = el('span'); t.append(yo(w.text), ': ' + w.en); row.append(t); under(row); if (w.url) audio.play(w.url); if (w.kit) memory.seen(w.kit, true, { kind: 'shown' });
    if (met.size === keys.length) setTimeout(() => { if (stage !== 'open' || met.told) return; met.told = true; const l = trail.says(id); l.className = 'given'; under(l); light(-1); $('next').classList.add('ready'); say(line1, { onWord: light }); }, 1900); }); });
  await say(line1, { onWord: light });
}
/** The end of a story, or of a lesson that stops with the making: a full plate rack, and on. */
function over() { quiet(); finish(); }

// ---------------------------------------------------------------- which picture?
function startWhich() { strip = progressStrip(shell, PILES, ''); pile = 0; turnNo = 0; badRow = 0; ended = false; bag = []; lastSides = []; times = []; sinceReal = 0; showPile(); analytics.turns?.(PILES * PILE); photosFor(); }
function showPile(fall = false) { const p = $('pile'); p.textContent = ''; for (let i = 0; i < PILE; i++) { const d = el('i', i < pile ? 'full' : ''); d.style.bottom = i * 9 + 'px'; p.append(d); } if (fall && !calm) p.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(4deg)' }, { transform: 'none' }], 380); }
/** The next question. Which small word: an even toss, never the same four times running, so nothing but listening tells. The whole recordings
 * are never more than three questions apart. Both sides of an action are always the same kind of recording: the voice must not give it away. */
function deal() {
  let s = Math.random() < 0.5 ? 0 : 1; if (lastSides.length === 3 && lastSides.every((x) => x === s)) s = 1 - s; lastSides = [...lastSides, s].slice(-3);
  const both = (a) => L.sides.every((S) => S.real[a]), all = [...new Set([L.toy, ...L.actions])]; if (!bag.length) bag = shuffle(all.filter((a) => !both(a) && a !== turn?.a));
  let a; if (sinceReal >= 2 || !turnNo || !bag.length) { a = pick(all.filter(both)); sinceReal = 0; } else { a = bag.shift(); sinceReal++; } return { s, a };
}
async function photosFor() {
  const { s, a } = deal(), [k, bg] = CAST[turnNo % CAST.length], help = badRow >= 2, food = FOODS[(turnNo * 5 + 1) % FOODS.length], third = strip.count >= THIRD_FROM && !help, states = shuffle([0, 1, ...(third ? [2] : [])]);
  turnNo++; alt = turnNo; const q = line(s, a, { joined: !L.sides.every((S) => S.real[a]), n: turnNo }); const novel = !kept.heard[q.key];
  turn = { s, a, q, help, open: false, done: false, novel, n: states.length, at: performance.now() }; const mine = turn; $('photos').textContent = ''; $('photos').dataset.n = states.length;
  photos = states.map((i) => { const b = el('button', 'photo'), c = document.createElement('canvas'), tag = span('', 'tag'); b.type = 'button'; b.dataset.choice = ''; b.setAttribute('aria-label', 'photograph'); tag.lang = 'yo'; b.append(el('i', 'nail'), c, tag); $('photos').append(b); const f = { side: i, el: b, c, tag, bg, who: cast({ kid: k, action: a, food, alt, flip: turnNo % 4 > 1, state: i === 2 ? L.third : L.sides[i].state }) }; if (help && i < 2) tagOn(f, L.sides[i].small); onTap(b, () => answer(f), { feedback: false }); return f; });
  layout(); under(); $('words').textContent = ''; ask(mine);
}
async function ask(mine = turn) { if (!mine || mine.done) return; await say(mine.q, { onSmall: () => { if (turn === mine && !mine.open) { mine.open = true; mine.from = performance.now(); } } }); if (turn === mine && !mine.done) shell.armIdle(6000); }
function answer(f) {
  const t = turn; if (!t) return; if (t.done) { if (performance.now() - t.done > 450) t.on?.(); return; }
  if (!t.open) { sfx.tick(); f.who.look(); log('early'); return; } // it heard you; the word that decides has not been said yet
  const right = f.side === t.s, S = L.sides[t.s]; t.done = performance.now(); shell.clearIdle(); times.push([Math.round(t.done - t.at), right, t.n]); log('answer', t.q.key, right);
  if (!t.help) { if (S.node) memory.seen(S.node, right, { kind: 'chosen', choices: 2 }); kept.trials = [...kept.trials, { node: S.node, s: t.q.key, small: S.small, heard: isJoined(t.q) ? 'joined' : 'whole', novel: t.novel, right, got: f.side === 2 ? 'half way' : right ? null : 'the other word', of: t.n, t: Date.now() }].slice(-60); keep(); }
  memory.seen(actionOf(t.a).id, true, { kind: 'shown' }); const good = photos.find((p) => p.side === t.s); right ? well(t, f) : wrong(t, f, good);
}
/** Right: the photograph moves. Wanting is granted, and what is finished is enjoyed. */
function well(t, f) {
  badRow = 0; f.el.classList.add('right'); sfx.pop(); navigator.vibrate?.(10); const S = L.sides[t.s]; S.state === 'before' ? f.who.go('after', true) : f.who.nod(); tagOn(f, S.small);
  if (!t.help) { pile++; showPile(); if (pile >= PILE) { pile = 0; setTimeout(() => { strip.add(' '); sfx.cheer(); showPile(); }, 200); } } onward(t, strip.count + (pile === 0 && !t.help ? 1 : 0) >= PILES ? 1100 : 760);
}
/** Not that one. The one that was described steps forward with its small word, and the sentence is said again. */
function wrong(t, f, good) { badRow++; sfx.boing(); f.el.classList.add('no'); f.who.shake(); analytics.miss?.(); if (!t.help && pile) { pile = Math.max(0, pile - OFF); showPile(true); } setTimeout(() => { if (turn !== t) return; good.el.classList.add('this'); tagOn(good, L.sides[t.s].small); good.who.nod(); say(t.q); }, 200); onward(t, 1650); }
function tagOn(f, small) { f.tag.replaceChildren(small || span('', 'gap')); f.tag.classList.add('on'); }
function onward(t, ms) { const on = () => { if (turn !== t) return; clearTimeout(timer); turn = { a: t.a }; if (strip.count >= PILES || turnNo >= MOST) return finish(); photosFor(); }, timer = setTimeout(on, ms); t.on = on; }
function finish() {
  if (ended) return; ended = true; quiet(); turn = null; stage = 'end'; shell.clearIdle(); photos.forEach((p) => p.el.disabled = true);
  const again = STORY ? () => { ended = false; watch(0); } : () => { ended = false; enter(STOP ? 'swap' : 'which'); }; const d = el('div'), c = document.createElement('canvas'); c.width = 400; c.height = 300; c.className = 'full'; d.append(c); const fin = finale(d.innerHTML, again, { best: false }), k = fin.querySelector('canvas.full'), f = STOP && L.scene ? cast({ kid: CAST[0][0], action: L.toy, state: 'both', food: FOODS[0] }) : new Actor({ kid: CAST[0][0], action: 'eat', state: 'after' }); f.pile = 6; // where two were at the table, both have been fed
  if (BARE && trail) k.replaceWith(Object.assign(el('img', 'full'), { src: trail.picture('cover'), alt: '' })); else frameOn(k, k.getContext('2d'), 1, true); f.draw({ table: 'tableL' });
}

// ---------------------------------------------------------------- layout and drawing
const seat = () => (wide ? 0.23 : 0.5); // where the child sits: lying down, the words are on the right
const wallC = $('wall'); let dpr = 1, wide = false;
function layout() {
  const W = innerWidth, H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1); wide = W > H; document.body.classList.toggle('wide', wide);
  if (wallC.width !== Math.round(W) || wallC.height !== Math.round(H)) { wallC.width = W; wallC.height = H; Paint.wall(wallC); }
  if (TABLED.has(stage)) { const c = $('stage'), r = $('scene').getBoundingClientRect(); c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); if (actor) actor.dirty = true; mark(); }
  if (stage === 'which' && photos.length) {
    const r = $('photos').getBoundingClientRect(), n = photos.length, gap = 12, asp = 1.6, w = Math.floor(Math.min((r.width - 16 - gap * (n - 1)) / n, (r.height - 100) / asp, 300));
    for (const f of photos) { f.el.style.width = w + 'px'; f.el.style.height = Math.round(w * asp) + 'px'; const k = f.c.getBoundingClientRect(); f.c.width = Math.round(f.c.clientWidth * dpr); f.c.height = Math.round(f.c.clientHeight * dpr); f.who.dirty = true; }
  }
}
addEventListener('resize', () => { layout(); if (stage === 'make') iconise(); });
let last = 0, drawn = -1e9; const STAT = [];
function paintFrame(now) {
  const dt = Math.min(50, now - last || 16); last = now; const t0 = performance.now(), list = photos.length && !TABLED.has(stage) ? photos.map((p) => [p.who, p.c, p.bg]) : actor && TABLED.has(stage) ? [[actor, $('stage'), null]] : []; let moving = false;
  for (const [a] of list) { a.step(dt); if (a.plate.x) { a.plate.x = a.plate.x < 1 ? 0 : a.plate.x * Math.pow(0.988, dt); moving = true; } if (a.moving || a.dirty) moving = true; }
  if (list.length && (moving || now - drawn > 82)) { drawn = now; for (const [a, c, bg] of list) { if (!c.width) continue; const x = c.getContext('2d'); frameOn(c, x, dpr, !bg, bg ? 0.5 : seat()); if (bg) { x.fillStyle = WALLS[bg]; x.fillRect(-200, -200, 1200, 1200); } a.draw({ table: bg ? 'tableS' : 'tableL' }); a.dirty = false; } STAT.push(performance.now() - t0); if (STAT.length > 2000) STAT.shift(); }
  else if (Paint.waiting()) Paint.pump(4);
  requestAnimationFrame(paintFrame);
}

// ---------------------------------------------------------------- the shell
onTap($('say'), () => { if (line1 && ['swap', 'make', 'watch', 'open'].includes(stage)) say(line1, { onWord: light }); });
onTap($('why'), () => { if (task && !task.open) return; explain = !explain; $('why').classList.toggle('on', explain); sfx.tap(); explain ? under(...telling()) : gloss(); mark(); });
onTap($('next'), () => { sfx.tap(); if (stage === 'watch') return beat + 1 < STORY.length ? watch(beat + 1) : over(); if (stage === 'open') { enter('swap'); choose(0, L.toy); tried.delete('0' + L.toy); return; } if (STOP && stage === 'make') return over(); enter(stage === 'swap' ? 'make' : 'which'); });
onTap($('back'), () => { sfx.tap(); if (stage === 'watch') return watch(beat - 1); enter(stage === 'make' ? 'swap' : 'make'); });
let nagged = 0; addEventListener('pointerdown', () => { const over = nagged > 2; nagged = 0; if (over) shell.armIdle(9000); }, true); // left alone, the page asks or nudges twice and then waits in peace
const shell = createShell({
  onStart: async () => {
    const c = await loadContent({ voices: 'single', allow: ['grammar'] }); byId = { ...c.byId };
    const need = [...[L.toy, ...L.actions].map((a) => actionOf(a).id), ...L.sides.flatMap((s) => [s.built?.kit, ...[...Object.values(s.real).flat(), ...s.models].filter(isKit).map((x) => x.slice(4))])].filter((id) => id && !byId[id]);
    if (need.length) { const raw = await (await fetch('../content/content.json')).json(); for (const w of raw.words) if (need.includes(w.id)) byId[w.id] = { ...w, audio: new URL(media('../content/' + w.audio), location.href).href }; } // the engine keeps one word of each pair with the same meaning, at random (sọ, sọ̀rọ̀)
    await loadSentences(c); trail = await path.trail();
    if (STORY) { preloadSentences(STORY.map((b) => b.ex)); shell.unlock(); Paint.kid(CAST[0][0]); return watch(0); }
    const ids = L.sides.flatMap((s) => [...Object.values(s.real).flat(), ...s.models, s.built?.ex].filter(Boolean)); preloadSentences(ids.filter((x) => !isKit(x)));
    preload([...L.sides.flatMap((s) => (s.built?.ex ? [{ audio: sentence(s.built.ex).url }] : s.built?.kit ? [byId[s.built.kit]] : [])), ...ids.filter(isKit).map((x) => byId[x.slice(4)]), ...[L.toy, ...L.actions].map((a) => byId[actionOf(a).id])]);
    shell.unlock(); if (OPEN && trail?.step.words) { preloadSentences(ids.filter((x) => !isKit(x))); return openUp(); } enter(['make', 'which'].includes(Q.get('at')) ? Q.get('at') : path.level === 3 && path.active ? 'which' : 'swap'); for (const [k] of CAST) Paint.kid(k);
    if (stage === 'swap') choose(0, L.toy).then(() => {}); tried.delete('0' + L.toy);
  },
  replay: async () => { if (stage === 'which') await ask(); else if (line1) await say(line1, { onWord: light }); },
  onIdle: () => { if (nagged++ >= 2) return; if (stage === 'which') ask(); else if (stage === 'swap' || stage === 'make') { const b = $('boards').children[1 - side]; if (!calm) b?.animate([{ transform: 'none' }, { transform: 'rotate(-3deg) scale(1.05)' }, { transform: 'rotate(3deg) scale(1.05)' }, { transform: 'none' }], 420); shell.armIdle(9000); } },
});
Paint.paintKit(Math.min(2.4, Math.max(innerHeight, 700) * 0.42 / 336 * Math.min(2, devicePixelRatio || 1)));
for (const [k, n] of [['radio', 'ic_real'], ['tortoise', 'ic_built'], ['next', 'ic_next'], ['back', 'ic_back'], ['home', 'ic_home'], ['go', 'ic_go'], ['again', 'ic_again'], ['ear', 'ic_say'], ['slot', 'ic_shelf0'], ['full', 'ic_shelf1'], ['plate', 'sideplate']]) document.documentElement.style.setProperty('--' + k, `url(${face(n)})`);
{ const t = Paint.table(); document.documentElement.style.setProperty('--table', `url(${t})`); }
document.body.dataset.stage = 'start'; $('title').textContent = STORY || OPEN ? '' : L.name; $('lesson').hidden = false; actor = STORY ? new Actor({ kid: CAST[0][0], action: STORY[0].action, state: STORY[0].from ?? STORY[0].state, food: FOODS[0] }) : cast({ kid: CAST[0][0], action: L.toy, state: L.sides[0].state, food: FOODS[0] });
layout(); requestAnimationFrame(paintFrame); window.READY = Math.round(performance.now());

window.__game = {
  L, LOG, STAT, STORY, get beat() { return beat; }, get stage() { return stage; }, get side() { return side; }, get action() { return action; }, get turn() { return turn && { s: turn.s, a: turn.a, open: !!turn.open, done: !!turn.done, help: !!turn.help, n: turn.n, key: turn.q?.key }; }, get turnNo() { return turnNo; }, OFF, get pile() { return pile; }, get piles() { return strip?.count ?? 0; }, get total() { return PILES; }, get times() { return times; }, get kept() { return kept; }, get actor() { return actor && { state: actor.state, shown: actor.shown, action: actor.action }; }, get explain() { return explain; }, get task() { return task && { s: task.s, a: task.a, open: task.open, text: task.text, alt: task.alt }; }, get made() { return made; },
  photo: (s) => photos.find((p) => p.side === s)?.el, photos: () => photos.map((p) => ({ side: p.side, action: p.who.action, kid: p.who.kid, food: p.who.food, alt: p.who.alt, flip: p.who.flip, state: p.who.state, w: p.el.getBoundingClientRect().width })), waiting: () => Paint.waiting(),
};
