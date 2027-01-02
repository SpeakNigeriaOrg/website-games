// Slides for a live class. Everybody's screen shows the same slide, drawn by the same code from the same small state S:
//   S.c the class (course/index.js), S.i the slide, S.s[i] what has happened on it, S.t how many turns each child has had.
// The page of the teacher who leads holds the one true state. A child's touch is a wish: it goes to that page, which decides and tells everybody.
// Any other teacher (co) sees the children's slide, and the strip with what to say and who has answered, and can take the lead at any moment.
// A kind with once: true gives one move a turn. With guess: true the others answer while one child has the turn.
// What only the teacher may see stands in one place, the lilac strip under the slide, and nowhere else. In it one orange button is always the next thing to do.
// lead: on any slide, what the teacher says before it, to join it to what came before.
// The kinds of slide are in kinds/: { start(d), build(box, d, x) -> update(s), wish(s, from, a, d, x), strip(s, d, x) -> { say, tell, seen, turn, next, more } }.
import { turnOn, close } from './nomic.js';
import * as course from './course/index.js';
import { KINDS } from './kinds/index.js';
import { $, el, button, plain } from './ui.js';
import { ahead, fetched } from './ahead.js';
import { sound } from './sound.js';
import { connect } from './link.js';
import { worker } from './keep/start.js';
import { apart, back } from './again.js';
import { recorder } from './log.js';
import { filmer } from './film.js';
const film = filmer(), log = recorder(), record = (from) => users.find((u) => u.id === from)?.ext;
const { CLASSES } = new URLSearchParams(location.search).get('course') === 'old' ? await import('./classes/index.js') : course;
let S = null, me = null, users = [], teachers = [], lesson = null, shown = '', update = null, empty = false, choosing = false, asked = 0, stop = null;
const lead = () => !!me?.lead, co = () => !!me?.teacher && !me.lead, slide = () => lesson?.slides[S.i], st = () => S.s[S.i], kind = () => KINDS[slide().kind], name = (id) => id === me?.id && lead() ? 'Teacher' : id === 'all' ? 'Everybody' : users.find((u) => u.id === id)?.name ?? S?.n?.[id] ?? 'Somebody';
let news = '', newsOut = 0, due = 0; const tell = () => { if (!due) due = setTimeout(() => { due = 0; if (lead()) { link.state(S); keepPlace(); film(S); } }, 50); draw(); };
/** The leading teacher's own device remembers for three hours where the class is. If the class server loses the class, the new one offers to go on from there, with everybody's turns (again.js finds the children by name). */
const keepPlace = () => { try { if (S.c && S.i && lesson?.c === S.c) { if (S.i < lesson.slides.length - 1) localStorage.stopped = JSON.stringify({ at: Date.now(), S }); else delete localStorage.stopped; } } catch { /* a browser that keeps nothing */ } };
const place = (() => { try { const o = JSON.parse(localStorage.stopped ?? 'null'); if (o && Date.now() - o.at < 108e5 && o.S.v === 2) return o.S; delete localStorage.stopped; } catch { /* nothing kept */ } return null; })();
async function goOn() { if (!lead() || !await open(place.c)) return; x.answers.clear(); S = place; past = []; tell(); names(); }
const names = () => { if (!lead() || !S) return; const now = back(S, users, x.answers); let more = now !== S; S = now; for (const u of users) if ((S.n ??= {})[u.id] !== u.name) { S.n[u.id] = u.name; more = true; } if (more) tell(); if (S.run) for (const u of users) log.here(S, u.ext); }; // the children's screens show whose turn it is by name
/** Nothing on a slide is for good. past: how this slide stood before each thing that happened on it (the teacher's presses, and what children moved), on the leading teacher's page only. S.z goes up when a slide goes back, and then every device draws it anew */
let past = []; const was = () => ({ s: structuredClone(st()), a: [...x.answers] }), keep = (w) => { past.push(w); if (past.length > 60) past.shift(); };
const change = (f) => { if (!lead() || !S || !lesson) return; const w = was(); f(st()); if (JSON.stringify(w.s) !== JSON.stringify(st())) keep(w); tell(); };
function stepBack() { const w = past.pop(); if (!w || !lead()) return; S.s[S.i] = w.s; x.answers.clear(); for (const [id, a] of w.a) x.answers.set(id, a); S.z = (S.z ?? 0) + 1; tell(); }
function again() { if (!lead()) return; const r = st().r; keep(was()); x.answers.clear(); delete S.s[S.i]; begin(); const s = st(); kind().enter?.(s, slide(), x); if (r !== undefined) s.r = r + 1; S.z = (S.z ?? 0) + 1; tell(); }
/** has anything been done on this slide? (who, r and the like change without anything to be seen) */
const touched = () => { const s = { ...KINDS[slide().kind].start(slide(), x) }, bare = ({ who, did, had, given, r, got, k, tally, ...o }) => JSON.stringify(o); kind().enter?.(s, slide(), x); return bare(s) !== bare(st()) || (st().k ?? 0) > (s.k ?? 0); };
/** what a child does with a turn, at the top of that child's screen; a slide may have its own words for it: todo */
const TODO = { change: 'Pull a picture, then say it', size: 'Pull it, then say it', put: 'Put it somewhere, then say where', scene: 'Listen, then touch it', wall: 'Touch a picture, then say it', body: 'Touch a place, then say it', sums: 'Touch a number, then say it', persons: 'Choose who and what, then say it', act: 'Choose who and what, then say it', moving: 'Touch ń, then say it', pairs: 'Turn over two cards', build: 'Touch the next piece', from: 'Touch your place, then say it', line: 'Say it, then press the hand', season: 'Touch a season, then say it', visit: 'Pull a picture, then say it', abc: 'Listen, then touch the letter', beats: 'Clap, and touch each piece', sky: 'Move the sun, then greet us', spell: 'Which one comes next?', birthday: 'Touch your month' };
const todo = () => slide().todo ?? TODO[slide().kind] ?? '';
const x = { get lead() { return lead(); }, get me() { return me; }, get users() { return users; }, get turns() { return S.t; }, name, sound, change, draw: () => draw(), plain, get s() { return S && st(); },
  wish(a) { if ('i' in a || 'c' in a) throw new Error('a wish may not use i or c: they are the slide and the class'); a = { ...a, i: S.i, c: S.c }; if (lead()) heard(me.id, a, false); else if (!co()) link.wish(a); },
  /** may this device touch the slide? The teacher always may. */
  may: (s = st()) => lead() || ((s.who === 'all' || (!!s.who && s.who === me?.id)) && !x.spent(s)),
  /** in some games a turn is one move (once: true). A child who has made it waits for another turn; the teacher's own touches do not count */
  spent: (s = st(), id = me?.id) => !!kind().once && !!s.had?.includes(id), mine: (s = st()) => !!s.who && s.who === me?.id && !lead(),
  /** the line at the top of a slide that is done by turns; the same words for everybody but the child whose turn it is */
  whose: (s, all = 'Everybody') => x.spent(s) && !lead() && (s.who === 'all' || s.who === me?.id) ? 'Thank you! Now watch.' : s.who === 'all' ? `${all}! ${todo()}`.trim() : s.who ? (x.mine(s) ? `Your turn! ${todo()}`.trim() : `${name(s.who)}’s turn`) : '',
  /** the child who has had the fewest turns, in the order in which they came */
  nextChild(s) { const others = users.filter((u) => u.id !== s?.who); return (others.length ? others : users).reduce((a, b) => (!a || (S.t[b.id] ?? 0) < (S.t[a.id] ?? 0) ? b : a), null)?.id ?? null; },
  give(who, more) { change((s) => { s.who = who; s.did = 0; s.had = []; s.given = (s.given ?? 0) + 1; if (who && who !== 'all') S.t[who] = (S.t[who] ?? 0) + 1; more?.(s, x); }); }, answers: new Map() };

let lost = 0; async function open(c) { if (lesson?.c === c) return true; const n = ++asked, info = CLASSES[c - 1]; if (!info) return false; const m = await info.load().catch(() => null); if (n !== asked) return false; if (!m) { if (++lost > 3) { location.reload(); return false; } /* a browser may remember that a file did not come: a new page asks again */ setTimeout(() => { if (S?.c === c && lesson?.c !== c) open(c).then(draw); }, 1500); return false; } if (m.default.some((d) => !KINDS[d.kind]) && !sessionStorage.fresh) { sessionStorage.fresh = 1; location.reload(); return false; } delete sessionStorage.fresh; /* the page is older than the class: fetch the page again */ lost = 0; lesson = { c, info, slides: m.default }; return true; }
async function choose(c) { if (!lead()) return; choosing = false; if (!await open(c)) return; x.answers.clear(); past = []; S = { c, i: 0, s: {}, t: S?.t ?? {}, n: S?.n, v: 2, run: Date.now().toString(36) }; begin(); tell(); for (const u of users) log.here(S, u.ext); }
function begin() { if (!st()) S.s[S.i] = { ...KINDS[slide().kind].start(slide(), x) }; }
function go(i) { if (!lesson || i < 0 || i >= lesson.slides.length) return; x.answers.clear(); past = []; S.i = i; begin(); const s = st(); if (s.who) s.who = null; kind().enter?.(s, slide(), x); tell(); }
/** old: sent before this page was loaded; only answers to an open question still count then */
function heard(from, a, old) { if (!S || !lesson || !a || a.i !== S.i || a.c !== S.c || lesson.c !== S.c || (from !== me?.id && teachers.some((t) => t.id === from))) return; if (co()) { note(from, a); return; } if (!lead()) return; const s = st(), k = kind(); if (old && !k.keeps) return; if (k.turns && !k.guess && from !== me.id && s.who !== 'all' && s.who !== from) return; if (from !== me.id && x.spent(s, from)) return; const did = s.did, w = was(); s.did = 0; const heeded = k.wish?.(s, from, a, slide(), x) !== false; if (k.once && s.did && from !== me.id) s.had = [...(s.had ?? []), from]; s.did ||= did; if (heeded && s.k !== w.s.k) keep(w); if (heeded) { log.answer(S, record(from), from, k, slide(), s, a, x, lesson.info.title); tell(); } }

/** another teacher's page keeps the children's answers too: that teacher sees who has answered, and nothing is lost when they take the lead */
function note(from, a) { const s = st(), k = kind(); if (!s || !k.wish || (k.turns && !k.guess && s.who !== 'all' && s.who !== from)) return; try { k.wish(structuredClone(s), from, a, slide(), x); } catch { return; } strip(); }

// ---------------------------------------------------------------- the strip: everything that only the teacher sees
function strip() {
  const b = $('bar'); b.hidden = !lead() && !co(); b.classList.toggle('co', co()); if (b.hidden) return; const label = el('span', { className: 'only', innerHTML: `<svg viewBox="0 0 32 20" aria-hidden="true"><path d="M2 10Q16-7 30 10Q16 27 2 10Z"/><circle cx="16" cy="10" r="4.6"/></svg><span>Only ${teachers.length > 1 ? 'teachers' : 'you'} <br>see this</span>` });
  if (co()) { coStrip(b, label); return; }
  if (!S?.c || choosing || !lesson) { b.className = 'open'; const now = S?.c, list = el('div', { className: 'classes' }, CLASSES.map((c) => button('', () => choose(c.n), (c.kind === 'standard' ? '' : c.kind) + (c.n === now ? ' now' : '') + (c.ready ? '' : ' later'), { disabled: !c.ready })).map((e, i) => { const c = CLASSES[i]; e.append(el('b', { textContent: c.n }), el('span', { textContent: c.title }), el('small', { textContent: c.ready ? ({ game: 'Game day', talk: 'Conversation day' }[c.kind] ?? '') : 'Not ready yet' })); return e; }));
    b.replaceChildren(el('div', { className: 'head' }, label, el('strong', { textContent: 'Which class are you teaching today?' }), now ? button('Go back', () => { choosing = false; draw(); }) : null), ...(!now && place ? [button(`Go on where you stopped: class ${place.c}, slide ${place.i + 1}`, goOn, 'main goon')] : []), list); list.querySelector('.now')?.scrollIntoView({ block: 'center' }); return; }
  b.className = ''; const s = st(), k = kind(), t = k.strip?.(s, slide(), x) ?? {}, last = S.i === lesson.slides.length - 1, side = words(t); if (news) side.unshift(el('p', { className: 'news', textContent: news }));
  if (k.turns) side.push(el('div', { className: 'who' }, el('small', { textContent: 'Whose turn?' }), users.length ? [...users.map((u) => chip(u.name, u.id, s)), k.turns === 'one' ? null : chip('Everybody', 'all', s)] : el('span', { textContent: 'No students yet. Do it yourself.' })));
  let next = t.next; if (!next && k.turns && users.length && (s.given ?? 0) < Math.min(users.length, slide().turns ?? 4)) { const c = x.nextChild(s); next = [s.who ? `Next: ${name(c)}` : `Give ${name(c)} a turn`, () => x.give(c, k.pass)]; } /* enough for today? the teacher need not wait until everybody has had a turn */ const enough = !last && k.turns && (s.given ?? 0) >= 4 && /^(Next: |Give )/.test(next?.[0] ?? t.next?.[0] ?? ''); next ??= last ? ['Choose another class', () => { choosing = true; draw(); }] : ['Next slide ›', () => go(S.i + 1)];
  const own = [...(t.more ?? []), enough && ['Next slide ›', () => go(S.i + 1)]].filter(Boolean), back = [past.length ? button('Step back', stepBack, 'back') : null, (!t.next || /^Next slide/.test(t.next[0])) && touched() && !own.some(([l]) => /again/i.test(l)) ? button('Do this slide again', again, 'back') : null].filter(Boolean);
  b.replaceChildren(el('div', { className: 'ways' }, button('Classes', () => { choosing = true; draw(); }, 'quiet'), el('span', {}, button('‹', () => go(S.i - 1), 'arrow', { disabled: !S.i, ariaLabel: 'Slide before' }), el('i', { textContent: `${S.i + 1} of ${lesson.slides.length}` }), button('›', () => go(S.i + 1), 'arrow', { disabled: last, ariaLabel: 'Next slide' }))), label, el('div', { className: 'side' }, side), el('div', { className: 'do' }, back, own.map(([l, f]) => button(l, f)), button(next[0], next[1], 'main')));
}
/** what the teacher says and does on this slide */
function words(t) { const side = []; if (slide().lead) side.push(el('p', { className: 'leadin' }, el('small', { textContent: 'First' }), el('span', { textContent: slide().lead })));
  if (t.say) side.push(el('p', { className: 'say' }, el('small', { textContent: t.ask ? 'Ask' : 'Say' }), el('b', { lang: 'yo', textContent: plain(t.say) }), t.en ? el('span', { textContent: t.en }) : null)); if (t.tell) side.push(el('p', { className: 'tell', textContent: t.tell })); if (t.seen?.length) side.push(el('p', { className: 'seen' }, t.seen.map(([n, ok]) => el('span', { className: ok === true ? 'ok' : ok === false ? 'no' : '', textContent: n }))));
  return side; }
/** the strip of a teacher who does not lead now */
function coStrip(b, label) { const l = teachers.find((t) => t.lead)?.name ?? 'Another teacher', ready = S?.c && lesson?.c === S.c && st(); b.className = 'co'; b.replaceChildren(el('div', { className: 'ways' }, el('i', { textContent: ready ? `${S.i + 1} of ${lesson.slides.length}` : '' })), label,
  el('div', { className: 'side' }, el('p', { className: 'news', textContent: ready ? `${l} is leading the slides.` : `${l} is choosing the class.` }), ready ? words(kind().strip?.(st(), slide(), x) ?? {}) : null), el('div', { className: 'do' }, button('Lead the slides myself', () => link.lead())));
}
const chip = (text, who, s) => { const b = button(text, () => x.give(s.who === who ? null : who, kind().pass), 'chip'); b.setAttribute('aria-pressed', s.who === who); return b; };

/** Everybody comes into a class with the microphone off. A child always has one button under the slide: a press turns the microphone on, another press off. It is big for whoever should speak now.
 *  It goes off by itself when the slide changes or the turn passes to somebody else, however it was turned on. The teacher who leads only sees when nobody can hear them. */
let muted = null, ears = false, word = null, held = null, shut = -1e9; const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22M8.5 22h7"/></svg>';
/** who should speak now: whose turn it is, the friend who answers (to), or the child the class listens to (on) */
const speakers = () => { const s = S?.c && lesson?.c === S.c ? st() : null; return s ? [s.who, s.who && s.to, s.on].filter((id) => id && typeof id === 'string') : []; };
function mic() { const b = $('mic'), now = speakers(), key = now.join(), turn = !me?.teacher && (now.includes('all') || now.includes(me?.id)), here = `${S?.c}/${S?.i}`;
  if (muted === false && me && !me.teacher) { held ??= { here, key }; if (held.here === here && turn) held.key = key; if ((held.here !== here || (key && key !== held.key)) && performance.now() - shut > 2000) { shut = performance.now(); link.mic(false); } }
  const deaf = muted === null && ears, show = !!me && (deaf ? !me.teacher || lead() : muted !== null && (!me.teacher || (lead() && muted))); b.hidden = !show; if (!show) return; const is = `${muted} ${!!me.teacher} ${turn} ${deaf} ${word}`; if (b.dataset.is === is) return; b.dataset.is = is; b.className = me.teacher ? 'only' : (muted ? '' : 'on') + (turn ? ' turn' : '');
  if (deaf) { const b2 = el('button', { innerHTML: MIC, type: 'button', disabled: word === 'One moment …' }); b2.append(word ?? 'Turn on my microphone'); b2.onclick = () => turnOn(link, (t) => { word = t; mic(); }); b.className += ' deaf'; b.replaceChildren(b2); return; }
  const say = el('button', { innerHTML: MIC, type: 'button' }); say.append(muted ? me.teacher ? 'Your microphone is off. Turn it on' : turn ? 'Press here, then speak' : 'Press to speak' : 'We can hear you'); if (!muted) say.append(el('small', { textContent: 'Press to stop' })); say.onclick = () => { if (muted) { held = { here: `${S?.c}/${S?.i}`, key: speakers().join() }; shut = -1e9; } link.mic(!!muted); }; b.replaceChildren(say); }

/** a child may still be tapping when the slide changes: for the first half second a touch is not taken for an answer on the new one */
let fresh = 0; for (const n of ['pointerdown', 'touchstart', 'mousedown', 'click']) $('slide').addEventListener(n, (e) => { if (e.isTrusted && performance.now() < fresh) { e.stopPropagation(); if (e.cancelable && n !== 'touchstart') e.preventDefault(); } }, { capture: true, passive: false });
/** a double press on the teacher's buttons counts once: the second one would show the next answer before anybody has thought. The two arrows may go fast */
let pressed = -1e9; $('bar').addEventListener('click', (e) => { const b = e.target.closest?.('button'); if (!b || !e.isTrusted || b.classList.contains('arrow')) return; if (e.timeStamp - pressed < 450) { e.stopPropagation(); e.preventDefault(); } else pressed = e.timeStamp; }, true);
function draw() { slideNow(); mic(); }
function slideNow() {
  const box = $('slide'); box.inert = co();
  if (!me || !S || !S.c || lesson?.c !== S.c) { if (shown !== 'wait') { stop?.(); stop = null; shown = 'wait'; box.className = 'wait'; box.replaceChildren(el('p', { textContent: 'Your teacher is choosing today’s class.' })); } if (S?.c && lesson?.c !== S.c) open(S.c).then((ok) => { if (ok) draw(); }); strip(); return; }
  const id = `${S.c}/${S.i}/${S.z ?? 0}`; if (!st()) { strip(); return; }
  if (shown !== id) { stop?.(); shown = id; if (!me.teacher) fresh = performance.now() + 500; box.replaceChildren(); box.className = slide().kind + (slide().look ? ' ' + slide().look : ''); const made = kind().build(box, slide(), x); update = made.update ?? made; stop = made.stop ?? null; ahead(lesson.slides, S.i); if (S.i === lesson.slides.length - 1) CLASSES[lesson.c]?.load().then((m) => { if (shown === id) ahead([...lesson.slides, ...m.default], S.i); }).catch(() => {}); /* at the goodbye the next class comes, so that it opens at once next time */ }
  box.classList.toggle('mine', x.mine() && x.may()); update(st()); strip();
}
const link = connect({
  mic(m, listens) { if (m !== false) held = null; muted = m; ears = !!listens; if (m !== null) { word = null; close(link); } mic(); },
  state(s, first) { if (lead() && S) return; if (s && s.v !== 2) s = null; empty = !s; if (s) { if (co() && (s.i !== S?.i || s.c !== S?.c || !s.s?.[s.i]?.got)) x.answers.clear(); S = s; } else if (lead()) S = { c: null, i: 0, s: {}, t: {}, v: 2 }; draw(); if (lead() && !s) tell(); },
  wish: heard,
  who(m, list, others = []) { const was = lead(), led = teachers.find((t) => t.lead)?.id; me = m; users = apart(list); teachers = others; if (me.teacher && led && S?.c) { const t = teachers.find((y) => y.lead); if (t && t.id !== led) { news = t.id === me.id ? 'You are leading the slides now.' : ''; clearTimeout(newsOut); newsOut = setTimeout(() => { news = ''; strip(); }, 8000); } } if (!me.lead) choosing = false; if (lead() && !was && !S && empty) { S = { c: null, i: 0, s: {}, t: {}, v: 2 }; tell(); } if (was && !lead() && !co()) x.answers.clear(); names(); draw(); },
});
addEventListener('keydown', (e) => { if (!lead() || !lesson || choosing || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (['ArrowRight', 'PageDown'].includes(e.key)) go(S.i + 1); if (['ArrowLeft', 'PageUp'].includes(e.key)) go(S.i - 1); });
// a class entered from the learning site opens at the class that is planned for today, unless the teacher was in the middle of it: then the list offers to go on
const planned = (() => { try { const w = sessionStorage.getItem('sn-way') ?? ''; if (!w.startsWith('/trial/lms?')) return 0; const d = new URLSearchParams(w.slice(11)).get('d').replace(/-/g, '+').replace(/_/g, '/'); return +JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(d), (c) => c.charCodeAt(0)))).plan || 0; } catch { return 0; } })();
const want = new URLSearchParams(location.search).get('class') || (planned && !place ? planned : 0); if (want) { const t = setInterval(() => { if (lead() && S) { clearInterval(t); if (!S.c) choose(+want).then(() => { const i = +new URLSearchParams(location.search).get('slide'); if (i) go(i - 1); }); } }, 60); }
window.__deck = { get S() { return S; }, get me() { return me; }, get users() { return users; }, get teachers() { return teachers; }, get lesson() { return lesson; }, get ahead() { return fetched; }, get answers() { return Object.fromEntries(x.answers); }, get log() { return log.rows; }, get past() { return past; }, go, choose };
worker();
