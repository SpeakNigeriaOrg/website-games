// A child's device: pick an animal with one tap, then see the teacher's room. The only thing to do here is tap, and no tap is ever wrong.
import * as R from '../space-play/room.js';
import * as play from '../space-play/play.js';
import { sfx } from '../engine/engine.js';
import { connect } from './wire.js';
import { ANIMALS } from './words.js';
import { find, hush, wake, awake, onAwake, play as say, LOG } from './sound.js';
import { $, el, face, light, wobble, spotlight, names, write, pick, visible } from './stage.js';

const FINGER = '<svg viewBox="0 0 60 70" aria-hidden="true"><path d="M22 40V11a6 6 0 0 1 12 0v20l13 3c5 1 7 5 6 10l-3 14c-1 5-5 8-10 8H29c-4 0-7-2-9-5L8 45c-2-4 3-8 7-5z" fill="#fff" stroke="#211c1b" stroke-width="4" stroke-linejoin="round"/></svg>';
const round = (s) => JSON.stringify(s, (k, v) => (typeof v === 'number' ? Math.round(v * 50) / 50 : v)); // near enough to look the same

const secret = () => [...crypto.getRandomValues(new Uint8Array(6))].map((b) => b.toString(16).padStart(2, '0')).join('');

export function open(code) {
  // this page's own number, kept by this tab only so that a page loaded again is the same child. It says nothing about anybody, and is gone with the tab
  let id = null; try { id = sessionStorage.getItem('class-page-' + code); } catch { /* no storage */ } id ??= [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join(''); try { sessionStorage.setItem('class-page-' + code, id); } catch { /* no storage: a page loaded again is a new child */ }
  // this device's number for this class only: a child who was taken out is known again in a new tab. The next class makes another
  let device = null; try { const [c, d] = (localStorage.getItem('class-device') ?? '').split(':'); device = c === code ? d : id.slice(0, 12) + secret(); localStorage.setItem('class-device', code + ':' + device); } catch { device = id; }
  let me = null, want = null, room = null, n = -1, teacher = false, acting = Promise.resolve(), mine = null, over = false;
  const box = $('face'), grid = el('div', 'pick'), badge = el('div', 'badge'), whose = el('div', 'whose'), hold = el('div', 'hold'), pop = el('div', 'pop');
  const tiles = Object.fromEntries(Object.entries(ANIMALS).map(([a, { en, colour }]) => { const b = el('button', 'tile', face(a)); b.dataset.animal = a; b.setAttribute('aria-label', en); b.style.setProperty('--mine', colour); b.addEventListener('click', () => choose(a)); grid.append(b); return [a, b]; }));
  hold.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>'; const why = el('p', '', ''); hold.append(why); box.append(el('div', 'picker', el('h1', '', 'Who are you today?'), grid), badge, whose, pop, hold);
  R.fitInto({ l: 0, t: 0, r: 0, b: 0 }, 4.75); // a tall screen shows the whole width of the room: a child cannot turn to what is off the edge

  const wire = connect({ code, hello: () => ({ r: 'join', id }), onMessage, onLine: (on) => { if (!on) { hush(); write(null); } draw(); } });
  let told = null; const here = () => { told = awake(); wire.send({ k: 'here', animal: want ?? me, rtt: Math.round(wire.rtt), sound: told, device }); };
  /** The teacher is told when this device's sound comes on or goes off. */
  const tell = () => { if (room && teacher && told !== awake()) here(); }; onAwake(tell);
  function choose(a) { wake().then(here); sfx.pop(); want = a; const now = wire.now(); say(find({ word: ANIMALS[a].word }), now + 60, wire.now, 'me'); here(); draw(); }

  function draw() {
    if (over) return; const b = document.body, on = wire.up && teacher && !!room, state = !on ? 'waiting' : me ? 'room' : 'picking'; b.dataset.state = state; b.classList.toggle('mine', !!me);
    why.textContent = !wire.up ? 'Finding your class' : 'Waiting for your teacher'; for (const a in tiles) { const yours = room?.yours ?? null; tiles[a].hidden = !!yours && a !== yours; tiles[a].disabled = !yours && !!room?.taken.includes(a) && a !== me; tiles[a].classList.toggle('want', a === want); }
    grid.classList.toggle('one', !!room?.yours); if (me && !badge.childElementCount) badge.append(face(me)); const turn = state === 'room' && room.mode === 'turn', all = state === 'room' && room.mode === 'all', my = turn && room.who === me; b.classList.toggle('my', my); b.classList.toggle('all', all);
    if (me) b.style.setProperty('--mine', ANIMALS[me].colour); const other = turn && !my ? room.who : null; if (whose.dataset.who !== (other ?? '')) { whose.dataset.who = other ?? ''; whose.replaceChildren(...(other ? [face(other)] : [])); }
  }
  /** "Your turn", said with a picture. */
  function call(a) { pop.replaceChildren(face(a)); pop.insertAdjacentHTML('beforeend', FINGER); pop.classList.remove('on'); void pop.offsetWidth; pop.classList.add('on'); [0, 2, 4].forEach((k, i) => setTimeout(() => sfx.step(k), i * 130)); }
  const adopt = (s) => { if (round(s) !== round(play.S)) play.restore(s); const { zone, at, ...rest } = s; Object.assign(play.S, rest); Object.assign(play.S.zone, zone); for (const k in at) play.S.at[k] = [...at[k]]; };

  function onMessage(m) {
    if (m.r === 'in') { teacher = m.teacher; if (teacher) { here(); setTimeout(here, 1200); } draw(); return; }
    if (m.r === 'teacher') { teacher = m.here; if (teacher) here(); else { hush(); write(null); } draw(); return; }
    if (['full', 'over', 'out'].includes(m.r)) { bye(m.r); return; }
    if (m.k === 'room') {
      const was = room; room = m; if (!('yours' in m)) m.yours = was?.yours ?? null; if ('you' in m) { if (m.you && m.you !== me) { me = m.you; badge.replaceChildren(); } if (!m.you && want) { tiles[want].classList.remove('no'); void tiles[want].offsetWidth; tiles[want].classList.add('no'); me = null; } want = null; }
      if (m.fresh || m.n !== n) { n = m.n; hush(); write(null); adopt(m.S); if (m.fresh && !was) play.restore(m.S); } R.view.turnTo(m.yaw); names(m.names); spotlight(m.spot); const my = me && m.mode === 'turn' && m.who === me; if (my && !(was?.mode === 'turn' && was.who === me)) call(me); draw(); return;
    }
    if (!room) return;
    if (m.k === 'look') { room.yaw = m.yaw; R.view.turnTo(m.yaw); return; }
    if (m.k === 'do') {
      n = m.n; if (!(mine && m.by === me && mine.thing === m.thing && performance.now() - mine.t < 6000)) light(m.thing, m.by, !m.just); mine = null; if (m.just) return;
      hush(); write(null); room.spot = null; spotlight(null); adopt(m.S); acting = play.touch(m.thing).catch((e) => console.error(e)); return;
    }
    if (m.k === 'say') {
      tell(); n = m.n; const item = find(m); if (item) { write(item, m.at, wire.now, { sound: m.on }); if (m.on) say(item, m.at, wire.now, m.n); else hush(); } if (m.thing && room.spot) spotlight(room.spot);
      if (m.S) { const at = m.n; acting.then(() => { if (n === at) adopt(m.S); }); }
    }
  }
  function bye(r) { over = true; hush(); document.body.dataset.state = 'bye'; document.body.classList.remove('my', 'all'); const [icon, text, more] = { full: ['🏠', 'This class is full', 'Six children are already here. Please tell the teacher in the call.'], over: ['👋', 'Class is over', 'See you next time! Every class has a new link from your teacher.'], out: ['👋', 'See you later', 'You have left the class. You can go on talking in the call.'] }[r]; box.replaceChildren(el('div', 'bye', el('i', '', icon), el('h1', '', text), el('p', '', more))); }

  // ---- the only thing to do here. It counts from the touch itself: a small hand presses, slides and stays
  $('view').addEventListener('pointerdown', (e) => {
    if (e.button > 0) return; if (!awake()) wake().then(here); if (!room || !me || !teacher || !wire.up) return; const thing = pick(e.clientX, e.clientY), may = room.mode === 'all' || (room.mode === 'turn' && room.who === me);
    if (!may) { wobble(thing); return; } if (!thing) { sfx.tick(); return; } sfx.tap(); light(thing, me, room.mode === 'turn'); mine = { thing, t: performance.now() }; wire.send({ k: 'tap', thing });
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && wire.up) setTimeout(here, 300); });
  draw(); window.__class = { role: 'child', id, get me() { return me; }, get n() { return n; }, get room() { return room; }, get state() { return document.body.dataset.state; }, S: play.S, R, LOG, wire, visible, pick, awake };
}
