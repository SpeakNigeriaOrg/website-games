// How the pages of a class reach each other. Two ways, one face:
//   inside BigBlueButton   the plugin (bbb/plugin/) holds this page in a frame and passes messages on over the meeting's own data channels
//   on its own             ?as=teacher or ?as=student&n=1: the frames of index.html, in one browser, over a BroadcastChannel
// The teacher's page holds the one true state. A student's touch is a wish: it goes to the teacher's page, which decides and tells everybody.
//   link.state(s)  teacher: this is how things are          link.wish(a)  student: I touched this
//   on.state(s, first)   on.wish(userId, a, old)   on.who(me, users)      me: { id, lead }, users: [{ id, name }], without the teacher
export function connect(on) {
  const q = new URLSearchParams(location.search);
  if (!q.has('as')) {
    const to = (m) => parent.postMessage({ slides: 1, ...m }, location.origin);
    addEventListener('message', ({ data: m, origin, source }) => { if (origin !== location.origin || source !== parent || !m?.slides) return; if (m.t === 'state') on.state(m.state, m.first); if (m.t === 'wish') on.wish(m.from, m.a, m.old); if (m.t === 'who') on.who(m.me, m.users); });
    to({ t: 'ready' }); return { state: (state) => to({ t: 'state', state }), wish: (a) => to({ t: 'wish', a }) };
  }
  const lead = q.get('as') === 'teacher', n = q.get('n') ?? '1', me = { id: lead ? 'teacher' : 'student-' + n, lead }, line = new BroadcastChannel('class-slides-' + (q.get('room') ?? '')), users = new Map(); let now = null, had = false;
  const who = () => on.who(me, [...users.values()]), hello = () => line.postMessage({ t: 'hello', id: me.id, name: 'Student ' + n });
  line.onmessage = ({ data: m }) => {
    if (m.t === 'state' && !lead) { on.state(m.state, !had); had = true; } if (m.t === 'wish' && lead) on.wish(m.from, m.a, false);
    if (m.t === 'hello' && lead) { users.set(m.id, { id: m.id, name: m.name }); who(); if (now) line.postMessage({ t: 'state', state: now }); } if (m.t === 'who?' && !lead) hello(); };
  queueMicrotask(() => { who(); if (lead) { on.state(null, true); line.postMessage({ t: 'who?' }); } else hello(); });
  return { state: (state) => { now = state; line.postMessage({ t: 'state', state }); }, wish: (a) => line.postMessage({ t: 'wish', from: me.id, a }) };
}
