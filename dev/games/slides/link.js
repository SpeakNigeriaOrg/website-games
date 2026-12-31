// How the pages of a class reach each other. Two ways, one face:
//   inside BigBlueButton   the plugin (bbb/plugin/) holds this page in a frame and passes messages on over the meeting's own data channels
//   on its own             ?as=teacher (&n=2 for a second teacher) or ?as=student&n=1: the frames of index.html, in one browser, over a BroadcastChannel
// One teacher leads, and that page holds the one true state. A student's touch is a wish: it goes to the teachers' pages; the one that leads decides and tells everybody.
//   link.state(s)  the leading teacher: this is how things are     link.wish(a)  student: I touched this     link.lead()  another teacher: I lead from now on
//   link.mic(on)  inside BigBlueButton: turn my own microphone on or off     on.mic(muted)  true, false, or null while this device has no microphone in the class; on.mic(null, true): this person only listens
//   link.heal()  the browser gives us the microphone now: put it into the class; answers whether that worked     link.steps(on)  instructions are open for which the address bar must be seen
//   ?log  on its own: the students count as registered, to try the record of their answers (log.js)
//   on.state(s, first)   on.wish(userId, a, old)   on.who(me, users, teachers)      me: { id, lead, teacher }, users: the students [{ id, name }], teachers: [{ id, name, lead }]
import { leader, newer } from './lead.js';
export function connect(on) {
  const q = new URLSearchParams(location.search);
  if (!q.has('as')) {
    const to = (m) => parent.postMessage({ slides: 1, ...m }, location.origin);
    addEventListener('message', ({ data: m, origin, source }) => { if (origin !== location.origin || source !== parent || !m?.slides) return; if (m.t === 'state') on.state(m.state, m.first); if (m.t === 'wish') on.wish(m.from, m.a, m.old); if (m.t === 'who') on.who(m.me, m.users, m.teachers ?? []); if (m.t === 'mic') on.mic?.(m.muted, m.ears); if (m.t === 'healed') healed?.(m.ok); });
    let healed = null; const heal = () => new Promise((r) => { const t = setTimeout(() => healed(false), 20000); healed = (ok) => { clearTimeout(t); healed = null; r(ok); }; to({ t: 'heal' }); });
    to({ t: 'ready' }); return { state: (state) => to({ t: 'state', state }), wish: (a) => to({ t: 'wish', a }), lead: () => to({ t: 'lead' }), mic: (on) => to({ t: 'mic', on }), heal, steps: (on) => to({ t: 'steps', on }) };
  }
  const teacher = q.get('as') === 'teacher', n = q.get('n') ?? '1', id = teacher ? (n === '1' ? 'teacher' : 'teacher-' + n) : 'student-' + n, name = (teacher ? 'Teacher ' : 'Student ') + n, line = new BroadcastChannel('class-slides-' + (q.get('room') ?? '')), all = new Map([[id, { id, name, teacher }]]); let now = null, had = false, was = null;
  const teachers = () => [...all.values()].filter((p) => p.teacher), leads = () => leader(now, teachers()), send = (deck, more) => { now = { deck, lead: id, n: now?.n ?? 0, ...more }; line.postMessage({ t: 'state', ...now }); };
  const who = () => { const l = leads(); on.who({ id, lead: l === id, teacher }, [...all.values()].filter((p) => !p.teacher && p.id !== id).map((p) => (q.has('log') ? { ...p, ext: p.id } : p)), teachers().map((t) => ({ ...t, lead: t.id === l }))); if (l === id && was !== id && now && now.lead !== id) send(now.deck, { n: now.n + 1 }); was = l; };
  const mute = (off) => on.mic?.(off); if (q.has('mic')) setTimeout(() => (q.get('mic') === 'none' ? on.mic?.(null, true) : mute(true)), 200); // ?mic : try the button to speak without a class; ?mic=none : as somebody without a microphone
  const hello = (back) => line.postMessage({ t: 'hello', id, name, teacher, back });
  line.onmessage = ({ data: m }) => {
    if (m.t === 'state') { const mine = was === id, next = newer(now, m); if (next !== m) { if (mine) send(now.deck); return; } now = { deck: m.state ?? m.deck, lead: m.lead, n: m.n ?? 0 }; if (teacher && leads() !== was) who(); if (leads() !== id) { on.state(now.deck, !had); had = true; } }
    if (m.t === 'wish' && teacher) on.wish(m.from, m.a, false);
    if (m.t === 'hello') { all.set(m.id, { id: m.id, name: m.name, teacher: !!m.teacher }); if (m.back) hello(); who(); if (now && leads() === id) send(now.deck); }
    if (m.t === 'bye' && all.delete(m.id)) who(); };
  addEventListener('pagehide', () => line.postMessage({ t: 'bye', id })); addEventListener('pageshow', (e) => { if (e.persisted) hello(true); });
  // a teacher waits a moment to hear whether somebody leads already
  queueMicrotask(() => { hello(true); setTimeout(() => { who(); if (teacher && !now) on.state(null, true); }, teacher ? 120 : 0); });
  return { state: (deck) => { if (leads() === id) send(deck); }, wish: (a) => line.postMessage({ t: 'wish', from: id, a }), lead: () => { send(now?.deck ?? null, { n: (now?.n ?? 0) + 1 }); who(); }, mic: (open) => { if (q.has('mic')) mute(!open); }, heal: async () => { mute(true); return true; }, steps() {} };
}
