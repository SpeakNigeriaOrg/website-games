// Slides for a live class. Every device shows the teacher's slide; what can be touched on it depends on its kind (lesson.js).
// S, the state, is small and says everything: S.i is the slide, S.s[i] what has happened on it. Anybody who comes late is drawn from it.
// k in a slide's state counts "play it now": a device plays when k has grown, and not when it has only just arrived.
import { media } from '../engine/media.js';
import { SLIDES, PAIRS, NOUNS, VERBS } from './lesson.js';
import { connect } from './link.js';
const $ = (id) => document.getElementById(id), at = (f) => media(new URL('../' + f, import.meta.url).href), el = (t, o = {}, ...kids) => { const { data, ...p } = o, e = Object.assign(document.createElement(t), p); Object.assign(e.dataset, data); e.append(...kids); return e; };
const button = (text, go, className = '') => { const b = el('button', { type: 'button', className, onclick: go }); b.append(text); return b; };
const START = { page: () => ({}), film: () => ({ on: false, pos: 0, at: 0, k: 0 }), turn: () => ({ who: null, noun: null, verb: null, k: 0 }), ask: () => ({ q: 0, k: 0, got: 0, done: false, tally: {} }), board: () => ({ put: {}, hold: {}, k: 0, back: [], say: null }) };
let S = null, me = null, users = [], view = null, shown = -1, answers = new Map(), late = true, empty = false; // answers: on the teacher's page only. empty: this class has no state yet
const fresh = () => ({ i: 0, s: SLIDES.map((s) => START[s.kind]()) }), slide = () => SLIDES[S.i], st = () => S.s[S.i], name = (id) => users.find((u) => u.id === id)?.name ?? 'Somebody', lead = () => !!me?.lead;

// ---------------------------------------------------------------- sound: one player for the voice, so that a phone allowed to play once may play again
const voice = new Audio(); let want = null;
const refused = (again) => { want = again; $('sound').hidden = false; };
$('sound').onclick = () => { $('sound').hidden = true; const w = want; want = null; w?.(); };
const say = (pair) => { const src = at(PAIRS[pair].voice); voice.src = src; voice.play().catch((e) => { if (e.name === 'NotAllowedError') refused(() => voice.play().catch(() => {})); }); }, hush = () => { voice.pause(); };
const sentence = (pair, tag = 'p') => { const p = el(tag, { className: 'yo', lang: 'yo' }); PAIRS[pair].line.forEach(([c, t], i) => p.append(i ? ' ' : '', el('span', { className: c, textContent: t }))); p.append('.'); return p; };

// ---------------------------------------------------------------- the teacher's page decides
let due = 0; const tell = () => { draw(); if (!due) due = setTimeout(() => { due = 0; link.state(S); }, 60); }; // several things at once are told once
const change = (f) => { if (!lead() || !S) return; f(st()); tell(); };
const go = (i) => { if (i < 0 || i >= SLIDES.length) return; hush(); S.i = i; const s = st(); if (SLIDES[i].kind === 'film') { s.on = false; s.pos = 0; } tell(); };
function onWish(from, a, old) { // old: sent before this page was loaded; only answers to the question that is still open count then
  if (!lead() || !S || !a || a.i !== S.i) return; const s = st(), kind = slide().kind;
  if (kind === 'ask' && a.t === 'answer' && a.q === s.q && a.r === (s.r ?? 0) && !s.done && slide().asks[s.q].from.includes(a.o)) { answers.set(from, a.o); s.got = answers.size; tell(); return; }
  if (old) return;
  if (kind === 'turn' && a.t === 'choose' && (s.who === 'all' || s.who === from)) choose(a.w);
  if (kind === 'board') board(from, a);
}
function choose(w) { change((s) => { if (NOUNS.some((n) => n.key === w)) s.noun = w; else if (VERBS.some((v) => v.key === w)) s.verb = w; else return; if (s.noun && s.verb) s.k++; }); }
/** The shared board. A card in somebody's hand cannot be taken by another; when all the cards lie somewhere, the wrong ones go back. */
function board(from, a) { change((s) => { const { cards, boxes } = slide(), c = a.c, h = s.hold[c]; if (!cards.includes(c) || (s.put[c] && PAIRS[c].verb === s.put[c] && s.full)) return; if (h && h.id !== from && Date.now() - h.t < 12000) return;
  if (a.t === 'hold') { for (const k in s.hold) if (s.hold[k].id === from) delete s.hold[k]; s.hold[c] = { id: from, name: from === me.id ? 'Teacher' : name(from), t: Date.now() }; s.back = []; s.say = c; s.k++; return; }
  if (a.t !== 'drop') return; delete s.hold[c]; if (boxes.includes(a.b)) s.put[c] = a.b; else delete s.put[c];
  if (cards.every((x) => s.put[x])) { s.back = cards.filter((x) => PAIRS[x].verb !== s.put[x]); for (const x of s.back) delete s.put[x]; s.full = !s.back.length; } }); }
const wish = (a) => { a.i = S.i; if (lead()) onWish(me.id, a, false); else link.wish(a); };

// ---------------------------------------------------------------- the kinds of slide: build(box, slide) -> what to do whenever the state changes
const picture = (pair) => el('img', { src: at(PAIRS[pair].pic), alt: '', draggable: false });
const KINDS = {
  page(box, d) { const p = PAIRS[d.pair]; box.append(el('div', { className: 'art' }, picture(d.pair)), el('div', { className: 'words' }, el('h1', { textContent: d.title }), sentence(d.pair), el('p', { className: 'en', textContent: p.en }), el('ul', {}, ...d.points.map(([c, yo, en]) => el('li', {}, el('b', { className: c, lang: 'yo', textContent: yo }), ' ' + en))))); return () => {}; },

  film(box, d) {
    const v = el('video', { src: at(d.film), poster: at(d.pic), playsInline: true, preload: 'auto' }); box.append(v); let k = null;
    const run = () => v.play().catch((e) => { if (e.name !== 'NotAllowedError') return; v.muted = true; v.play().catch(() => {}); refused(() => { v.muted = false; }); }); v.onended = () => { if (lead()) change((s) => { s.on = false; s.pos = v.duration; }); };
    return (s) => { if (s.k === k) { if (!s.on && !v.paused) v.pause(); return; } const came = k === null; k = s.k; let t = s.pos; if (s.on && came && late) { const gone = (Date.now() - s.at) / 1000; if (gone > 0 && gone < 120) t += gone; } const set = () => { v.currentTime = Math.min(t, v.duration || t); if (s.on && !(v.duration && t >= v.duration)) run(); else v.pause(); }; if (v.readyState) set(); else v.addEventListener('loadedmetadata', set, { once: true }); };
  },

  turn(box) {
    const screen = el('div', { className: 'art' }), first = el('p', { className: 'first' }), films = new Map(Object.values(PAIRS).map((p) => { const v = el('video', { src: at(p.film), poster: at(p.pic), muted: true, playsInline: true, preload: 'auto' }); v.muted = true; screen.append(v); return [p.id, v]; })); screen.append(first);
    const yo = el('div', { className: 'line' }), en = el('p', { className: 'en' }), tile = (w, c) => { const b = button(el('img', { src: at(w.pic), alt: '', draggable: false }), () => { if (may()) wish({ t: 'choose', w: w.key }); }, 'tile ' + c); b.append(el('b', { className: c, lang: 'yo', textContent: w.yo })); b.dataset.w = w.key; return b; }, tiles = el('div', { className: 'tiles' }, ...NOUNS.map((n) => tile(n, 'n')), ...VERBS.map((v) => tile(v, 'v')));
    const whose = el('p', { className: 'whose' }), may = () => lead() || [me?.id, 'all'].includes(st().who); box.append(screen, el('div', { className: 'words' }, whose, yo, en, tiles)); let k = null;
    return (s) => { const id = s.noun && s.verb ? `${s.noun}-${s.verb}` : null, mine = s.who === me?.id; whose.textContent = lead() ? (s.who === 'all' ? 'Everybody may choose' : s.who ? `${name(s.who)} chooses` : 'Choose yourself, or give somebody the turn') : mine ? 'Your turn!' : s.who === 'all' ? 'Everybody may choose' : s.who ? `${name(s.who)} chooses` : 'Watch'; box.classList.toggle('mine', mine);
      for (const b of tiles.children) { b.setAttribute('aria-pressed', [s.noun, s.verb].includes(b.dataset.w)); b.disabled = !may(); }
      first.hidden = !!id; first.textContent = SLIDES[S.i].title; const n = NOUNS.find((x) => x.key === s.noun), v = VERBS.find((x) => x.key === s.verb); if (id) yo.replaceChildren(sentence(id)); else yo.replaceChildren(el('p', { className: 'yo', lang: 'yo' }, n ? el('span', { className: 'n', textContent: n.yo }) : el('i'), ' ń ', v ? el('span', { className: 'v', textContent: v.yo }) : el('i'))); en.textContent = id ? PAIRS[id].en : '';
      for (const [f, x] of films) { x.classList.toggle('on', f === id); if (f !== id) x.pause(); } if (id && s.k !== k) { const x = films.get(id); x.currentTime = 0; x.play().catch(() => {}); if (k !== null) say(id); } k = s.k; };
  },

  ask(box, d) {
    const head = el('h1', { textContent: d.title }), grid = el('div', { className: 'grid' }), foot = el('div', { className: 'foot' }); box.append(head, grid, foot); let q = null, r = null, k = null, mine = null;
    return (s) => { const a = d.asks[s.q]; if (s.q !== q || (s.r ?? 0) !== r) { q = s.q; r = s.r ?? 0; mine = null; grid.replaceChildren(...a.from.map((o) => { const b = button(picture(o), () => { if (lead() || st().done) return; mine = o; wish({ t: 'answer', q, r, o }); draw(); }, 'pic'); b.dataset.o = o; b.setAttribute('aria-label', 'Picture ' + (a.from.indexOf(o) + 1)); b.append(el('span', { className: 'count' })); return b; })); }
      const by = (o) => [...answers].filter(([, x]) => x === o).map(([id]) => name(id));
      for (const b of grid.children) { const o = b.dataset.o; b.setAttribute('aria-pressed', mine === o); b.classList.toggle('right', s.done && o === a.right); b.classList.toggle('wrong', s.done && o !== a.right); const c = b.querySelector('.count'); c.textContent = lead() ? by(o).join(', ') : s.done && s.tally[o] ? s.tally[o] : ''; c.hidden = !c.textContent; b.disabled = lead() || s.done; }
      if (s.done) foot.replaceChildren(sentence(a.right), el('p', { className: 'en', textContent: PAIRS[a.right].en })); else foot.replaceChildren(el('p', { textContent: lead() ? `${s.got} of ${users.length} have answered` : mine ? 'You have answered. You can still change it.' : s.k ? 'Which picture is it?' : 'Listen…' }));
      if (s.k !== k) { if (s.k && k !== null) say(a.right); k = s.k; } };
  },

  board(box, d) {
    const head = el('h1', { textContent: d.title }), places = new Map(d.boxes.map((b) => { const v = VERBS.find((x) => x.key === b), e = el('div', { className: 'place', data: { b } }, el('img', { src: at(v.pic), alt: v.en, draggable: false }), el('div', { className: 'in' })); e.onclick = () => { if (held && !moved) put(held, b); }; return [b, e]; })), pile = el('div', { className: 'pile' }); box.append(head, el('div', { className: 'places' }, ...places.values()), pile);
    let held = null, moved = false, drag = null, k = null, hope = null; // hope: where this device has put a card, until the teacher's page has answered
    const put = (c, b) => { held = null; hope = { c, b, t: setTimeout(() => { hope = null; draw(); }, 4000) }; wish({ t: 'drop', c, b }); draw(); };
    const cards = new Map(d.cards.map((c) => { const e = el('div', { className: 'card', tabIndex: 0, data: { c } }, sentence(c, 'span'), el('small')); e.setAttribute('role', 'button');
      const free = () => { const s = st(); return !(s.full) && (!s.hold[c] || s.hold[c].id === me?.id); };
      e.onpointerdown = (v) => { if (v.button || !free()) return; v.preventDefault(); drag = { c, e, x: v.clientX, y: v.clientY, id: v.pointerId, was: held }; moved = false; held = c; try { e.setPointerCapture(v.pointerId); } catch { /* gone already */ } wish({ t: 'hold', c }); draw(); };
      e.onpointermove = (v) => { if (drag?.id !== v.pointerId || drag.c !== c) return; const x = v.clientX - drag.x, y = v.clientY - drag.y; if (!moved && Math.hypot(x, y) < 8) return; moved = true; e.classList.add('up'); e.style.transform = `translate(${x}px,${y}px)`; };
      const end = (v) => { if (drag?.id !== v.pointerId || drag.c !== c) return; drag = null; e.classList.remove('up'); e.style.transform = ''; if (!moved) return; const over = document.elementsFromPoint(v.clientX, v.clientY).find((x) => x.closest?.('.place'))?.closest('.place'); put(c, over && v.type === 'pointerup' ? over.dataset.b : null); setTimeout(() => { moved = false; }); };
      e.onpointerup = end; e.onpointercancel = end; e.onclick = (v) => v.stopPropagation(); e.onkeydown = (v) => { if (v.key === 'Enter' && free()) { held = c; wish({ t: 'hold', c }); draw(); } if (['1', '2'].includes(v.key) && held === c) put(c, d.boxes[v.key - 1]); }; return [c, e]; }));
    return (s) => { if (hope && (s.put[hope.c] ?? null) === hope.b || (hope && s.back.includes(hope.c))) { clearTimeout(hope.t); hope = null; }
      for (const [c, e] of cards) { const b = hope?.c === c ? hope.b : s.put[c], to = b ? places.get(b).querySelector('.in') : pile; if (e.parentNode !== to) to.append(e); const h = s.hold[c], other = h && h.id !== me?.id; e.classList.toggle('other', !!other); e.classList.toggle('held', held === c); e.classList.toggle('back', s.back.includes(c)); e.querySelector('small').textContent = other ? h.name : ''; }
      head.textContent = s.full ? 'All six are right!' : s.back.length ? `${s.back.length} went back. Try again.` : held ? 'Now put it with its picture' : d.title; box.classList.toggle('full', !!s.full);
      if (s.k !== k) { if (s.k && k !== null && s.say) { if (s.hold[s.say]?.id === me?.id) say(s.say); } k = s.k; } }; // only the one who picked it up hears it: six voices at once help nobody
  },
};

// ---------------------------------------------------------------- the teacher's buttons
const TOOLS = {
  page: () => [], film: (s) => [button(s.on ? '❚❚ Pause' : '▶ Play', () => { const v = document.querySelector('#slide video'); change((x) => { x.on = !x.on; x.pos = v.ended || v.currentTime >= v.duration - .05 ? 0 : v.currentTime; x.at = Date.now(); x.k++; }); }, 'main'), button('↺ From the start', () => change((x) => { x.on = true; x.pos = 0; x.at = Date.now(); x.k++; }))],
  turn: (s) => { const b = (text, who) => { const x = button(text, () => change((y) => { y.who = y.who === who ? null : who; if (y.who) { y.noun = y.verb = null; } }), 'chip'); x.setAttribute('aria-pressed', s.who === who); return x; }; return users.length ? [...users.map((u) => b(u.name, u.id)), b('Everybody', 'all')] : [el('span', { textContent: 'No students yet' })]; },
  ask: (s) => { const n = SLIDES[S.i].asks.length, next = (q) => change((x) => { answers.clear(); Object.assign(x, { q, r: (x.r ?? 0) + 1, k: x.k + 1, got: 0, done: false, tally: {} }); }); return [button(s.k ? '🔊 Again' : '🔊 Play the sentence', () => change((x) => { x.k++; }), s.k ? '' : 'main'), ...(s.done ? [button(s.q + 1 < n ? 'Next question' : 'Start over', () => next((s.q + 1) % n), 'main')] : s.k ? [button('Show the answer', () => change((x) => { x.done = true; x.tally = {}; for (const o of answers.values()) x.tally[o] = (x.tally[o] ?? 0) + 1; }), 'main')] : [])]; },
  board: () => [button('↺ Start over', () => change((x) => { Object.assign(x, START.board(), { k: x.k }); delete x.full; }))],
};
function bar() { const b = $('bar'); b.hidden = !lead(); if (!lead()) return; const i = S.i, arrow = (t, l, to, off) => { const x = button(t, () => go(to), 'arrow'); x.disabled = off; x.setAttribute('aria-label', l); return x; };
  b.replaceChildren(arrow('‹', 'Slide before', i - 1, !i), el('span', { className: 'where', textContent: `${i + 1} / ${SLIDES.length}` }), arrow('›', 'Next slide', i + 1, i === SLIDES.length - 1), el('div', { className: 'tools' }, ...TOOLS[slide().kind](st()))); }

function draw() {
  if (!S || !me) { $('slide').replaceChildren(el('p', { className: 'wait', textContent: 'Waiting for the teacher…' })); shown = -1; return; }
  if (shown !== S.i) { hush(); $('sound').hidden = true; want = null; const box = $('slide'); for (const v of box.querySelectorAll('video')) { v.pause(); v.removeAttribute('src'); v.load(); } box.replaceChildren(); box.className = slide().kind; shown = S.i; view = KINDS[slide().kind](box, slide()); }
  view(st()); late = false; bar();
}
const link = connect({
  state(s, first) { if (lead() && S) return; if (first) late = true; empty = !s; if (s) S = s; else if (lead()) S = fresh(); draw(); if (lead() && !s) tell(); },
  wish: onWish,
  who(m, list) { const was = lead(); me = m; users = list; if (lead() && !was && !S && empty) { S = fresh(); tell(); } if (was && !lead()) answers.clear(); draw(); },
});
addEventListener('keydown', (e) => { if (!lead() || !S || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === 'ArrowRight' || e.key === 'PageDown') go(S.i + 1); if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(S.i - 1); });
window.__deck = { get S() { return S; }, get me() { return me; }, get users() { return users; }, get answers() { return Object.fromEntries(answers); }, voice };
