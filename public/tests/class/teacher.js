// The teacher's device: the one true room. A child's tap arrives here as a wish; this page decides, does it, and tells everyone what happened.
import * as R from '../space-play/room.js';
import * as play from '../space-play/play.js';
import { sfx } from '../engine/engine.js';
import { connect, steady } from './wire.js';
import { linkFor } from './config.js';
import { ANIMALS, NAMES, TODAY, TRY } from './words.js';
import { find, hush, wake, awake, play as sound, LOG } from './sound.js';
import { $, el, face, light, unlight, spotlight, names, write, pick, visible, onMoved, portraits, hover } from './stage.js';

const KEEP = 'class-now', FIRST = play.snapshot(), YAW = -.16; // KEEP: the code of the class, the teacher's key and the room, so that this page can come back. Nothing about any child.
const kept = () => { try { return JSON.parse(localStorage.getItem(KEEP)); } catch { return null; } }, forget = () => { try { localStorage.removeItem(KEEP); } catch { /* no storage */ } };
const secret = (n, abc = 'abcdefghjkmnpqrstuvwxyz23456789') => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => abc[b % abc.length]).join('');
const button = (cls, html, fn) => { const b = el('button', cls); b.type = 'button'; b.innerHTML = html; b.addEventListener('click', fn); return b; };

export function open() {
  portraits(TODAY.map((t) => t.thing)); // taken while the room is as it began
  const old = kept(), box = $('face'); document.body.dataset.state = 'start';
  const back = old && Date.now() - old.t < 6e5 ? old : null, go = (c) => { wake(); sfx.pop(); run(c); };
  box.replaceChildren(el('div', 'welcome', el('div', 'card', el('h1', '', back ? 'Your class is still open' : 'A room for you and your class'),
    el('p', '', back ? 'Everyone is waiting where you left them.' : 'You lead. Up to six people see the same room on their own phones, tablets or laptops.'),
    ...(back ? [button('big', 'Go back to my class', () => go(back)), button('plain', 'Start a new class', () => { forget(); go(null); })] : [button('big', 'Start class', () => go(null))]))));
  window.__class = { role: 'teacher' };
}

function run(back) {
  let code = back?.code ?? secret(8), key = back?.key ?? secret(24), n = back?.n ?? 0, yaw = back?.yaw ?? YAW, mode = 'watch', who = null, spot = null, voice = true, named = true, busy = null, pending = null, over = false, slowest = 0; const past = []; // past: the room before each thing that was done, for Undo
  const barred = new Set(), devices = new Map(); // devices taken out of this class; device number -> the animal it had last. In this page's memory only
  const known = new Map(); // page number -> the animal it had: a child whose page is loaded again gets the same one back
  const kids = new Map(), called = new Map(), waited = new Map(); // page number -> { animal, sound }; animal -> the name the teacher typed (in this page's memory and nowhere else); animal -> since when
  const box = $('face'), here = () => [...kids.values()].map((k) => k.animal).filter(Boolean), title = (a) => called.get(a)?.trim() || ANIMALS[a].en;
  if (back?.S) play.restore(back.S);

  // ---------------------------------------------------------------- the screen
  const hole = el('div', 'hole'), status = el('div', 'status'), row = el('div', 'row'), rowBox = el('section', 'kids', el('h2', '', 'Tap an animal to give a turn'), row);
  const watch = button('moment', '<b>Watch me</b><small>only you can touch</small>', () => setMode('watch')), every = button('moment', '<b>Everybody</b><small>everyone can touch</small>', () => setMode('all')); watch.dataset.mode = 'watch'; every.dataset.mode = 'all';
  const today = el('div', 'today', ...TODAY.map((t) => { const b = el('button', 'item'), name = el('b', 'yo', find({ word: NAMES[t.thing] }).parts[0].text), line = el('span', 'yo', find(t).parts[0].text), en = el('small', '', `${t.en}: ${find(t).en}`); name.lang = line.lang = 'yo'; b.type = 'button'; b.dataset.thing = t.thing; const p = portraits.of(t.thing); b.append(...(p ? [p] : []), el('span', 'txt', name, line, en)); b.addEventListener('click', () => shine(t.thing)); return b; }));
  const flip = (fn) => { const b = button('plain flip', '', fn); b.setAttribute('role', 'switch'); return b; }, shows = (b, on, text, small) => { b.replaceChildren(text, el('small', '', small)); b.setAttribute('aria-checked', on); };
  const voiceBox = flip(() => { voice = !voice; if (!voice) hush(); draw(); say_(voice ? 'Things speak when they are touched.' : 'Things only light up, so one of you can say the word first.'); }), nameBox = flip(() => { named = !named; names(named); tellRoom(); draw(); });
  voiceBox.set = (on) => shows(voiceBox, on, on ? '🔊 Voice is on' : '🤫 Voice is off', on ? 'things speak' : 'things only light up'); nameBox.set = (on) => shows(nameBox, on, on ? 'Words are on' : 'Words are off', on ? 'labels in the room' : 'pictures only');
  // on a phone these stand behind "More"
  const extra = (on) => { document.body.classList.toggle('more', on); draw(); }, then = (fn) => () => { extra(false); fn(); }, more = button('moreBtn', '⋯ More', () => extra(!document.body.classList.contains('more')));
  const undoBtn = button('plain undo', '↶ Undo<small>the last thing done</small>', then(undo));
  const extras = el('div', 'extras', voiceBox, nameBox, undoBtn, button('plain back', '↺ Put it back<small>the room as it began</small>', then(putBack)), button('plain door', '🔗 Link and people', then(() => door(true))), button('plain end', 'End class', then(() => ask('End the class?', 'The link stops working and everyone sees a goodbye.', 'End class', finish))), button('big shut', 'Back to the room', () => extra(false)));
  const panel = el('aside', 'panel', el('div', 'moments', watch, every), el('section', 'things', el('h2', '', 'Today'), today));
  const lights = button('lights', '💡 Light off', () => shine(null));
  const link = linkFor(code), copy = button('big copy', 'Copy link', copyLink), field = el('input', 'link'); field.readOnly = true; field.value = link; field.setAttribute('aria-label', 'The link for the class'); field.addEventListener('focus', () => field.select());
  const arrived = el('div', 'arrived'), heard = el('p', 'hint', ''), mineLine = el('p', 'hint'), report = button('plain report', 'Copy connection report', copyReport), test = button('big soft', '▶ Play a word', soundCheck), enter = button('big', 'Go to the room', () => door(false));
  const step = (k, head, ...rest) => el('section', 'step', el('i', '', String(k)), el('div', '', el('h2', '', head), ...rest));
  const sheet = el('div', 'sheet', el('div', 'card', el('div', 'steps', step(1, 'Send this link to the class', field, copy, el('p', 'hint', 'Paste it into the Meet chat. They tap it and pick an animal. Others can still come later.')), step(2, 'See who is here', arrived, mineLine, report), step(3, 'Can everyone hear this?', test, heard)), enter));
  const asking = el('div', 'asking'), trouble = el('div', 'trouble', el('b', '', 'The connection has dropped.'), ' Everyone is waiting. It will come back by itself.');
  box.replaceChildren(el('div', 'desk', hole, rowBox, panel, extras), status, lights, more, sheet, asking, trouble); document.body.dataset.state = 'room';
  const measure = () => { const r = hole.getBoundingClientRect(); document.body.style.setProperty('--floor', innerHeight - r.bottom + 'px'); document.body.style.setProperty('--mid', r.left + r.width / 2 + 'px'); document.body.style.setProperty('--wide', r.width + 'px'); R.fitInto({ l: r.left, t: r.top, r: innerWidth - r.right, b: innerHeight - r.bottom }, 4.75); }; new ResizeObserver(measure).observe(hole); addEventListener('resize', measure); measure();
  names(true); R.view.turnTo(yaw);

  let quiet = 0; function say_(text, ms = 3500) { clearTimeout(quiet); status.textContent = text; status.classList.add('note'); quiet = setTimeout(() => { status.classList.remove('note'); draw(); }, ms); }
  function door(on) { sheet.classList.toggle('on', on); if (on) copy.textContent = 'Copy link'; else if (!shown) { shown = true; if (cards.size) setTimeout(hint, 7200); say_(back ? 'You are back. The names you gave are gone.' : matchMedia('(hover: hover) and (pointer: fine)').matches ? 'Click the shoes to pick them up. Click again to put them down.' : 'Touch a thing, or carry it. Drag the wall to turn the room.', 7000); } } let shown = false, hinted = false; const hint = () => { if (hinted || over) return; hinted = true; say_('To give an animal a person’s name, hold it down.', 6000); };
  /** The teacher's own note of who an animal is. */
  function nameIs(a, finger = false) {
    let ready = !finger; // the finger that held the animal down is still there: letting go must not press "Done". Only a new touch or a key counts
    const i = el('input', 'link'), done = () => { if (!ready) return; called.set(a, i.value); asking.classList.remove('on'); draw(); }; i.maxLength = 14; i.autocomplete = 'off'; i.value = called.get(a) ?? ''; i.setAttribute('aria-label', `The name of the ${ANIMALS[a].en}`); i.addEventListener('keydown', (e) => { if (e.key === 'Enter') done(); });
    asking.replaceChildren(el('div', 'card', el('div', 'naming', face(a), el('h1', '', 'Who is this?')), i, el('p', 'hint', 'Only you see the name.'), button('big', 'Done', done))); for (const e of ['pointerdown', 'keydown']) asking.firstChild.addEventListener(e, () => { ready = true; }, true); asking.classList.add('on'); i.focus();
  }
  function ask(head, text, yes, fn) { const shut = () => asking.classList.remove('on'), b = button('big red', yes, () => { shut(); fn(); }); asking.replaceChildren(el('div', 'card', el('h1', '', head), el('p', '', text), b, button('plain', 'No, go back', shut))); asking.classList.add('on'); }
  async function copyLink() { let ok = false; try { await navigator.clipboard.writeText(link); ok = true; } catch { field.focus(); field.select(); try { ok = document.execCommand('copy'); } catch { ok = false; } } copy.textContent = ok ? '✓ Copied. Now paste it in Meet' : 'Press and hold the link to copy it'; }

  // ---- how everybody's line is: said in the list of who is here, and copied as plain text after a trial. By animal, never by the name that was typed
  const times = (n) => (n === 1 ? 'once' : n + ' times'), lineOf = (k) => [k.sound ? 'sound on' : 'sound off', ...(k.rtt ? [`delay ${k.rtt} ms`] : []), ...(k.drops ? [`reconnected ${times(k.drops)}`] : [])].join(' · ');
  const own = () => lineOf({ sound: awake(), rtt: Math.round(wire.rtt), drops: wire.drops });
  async function copyReport() { const text = [`Our Class, ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`, `Leader: ${own()}`, ...[...kids.values()].filter((k) => k.animal).map((k) => `${ANIMALS[k.animal].en}: ${lineOf(k)}`)].join('\n'); let ok = true; try { await navigator.clipboard.writeText(text); } catch { ok = false; } report.textContent = ok ? '✓ Copied' : 'Could not copy. Take a picture of this screen instead'; setTimeout(() => { report.textContent = 'Copy connection report'; }, 4000); }

  const cards = new Map(); // animal -> its place in the row: kept, so that a name being typed is not interrupted
  function draw() {
    const list = here(), longest = list.length > 1 ? list.filter((a) => a !== who).sort((a, b) => waited.get(a) - waited.get(b))[0] : null;
    for (const a of new Set([...list, ...cards.keys()])) {
      if (!cards.has(a)) { const b = button('animal', '', () => { if (!held) setMode('turn', a); held = false; }); let held = false, press = 0; b.append(face(a), el('b'), el('small')); b.dataset.animal = a; const c = el('div', 'kid', b);
        // held down: the name
        const hold = () => { clearTimeout(press); if (held) return; held = true; nameIs(a, true); }; b.addEventListener('pointerdown', () => { held = false; clearTimeout(press); press = setTimeout(hold, 450); }); b.addEventListener('contextmenu', hold); // a phone may notice the long press itself first, and end the touch
        for (const e of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(e, () => clearTimeout(press));
        c.style.setProperty('--mine', ANIMALS[a].colour); cards.set(a, c); row.append(c); }
      const c = cards.get(a), on = mode === 'turn' && who === a, away = !list.includes(a); c.classList.toggle('on', on); c.classList.toggle('away', away); c.querySelector('button').disabled = away; c.querySelector('b').textContent = called.get(a)?.trim() ?? ''; c.classList.toggle('long', a === longest); c.querySelector('small').textContent = away ? 'away' : on ? 'turn' : a === longest ? 'waited longest' : ''; c.querySelector('button').setAttribute('aria-label', `${title(a)}: ${on ? 'has the turn' : 'give the turn'}${a === longest ? ', waited longest' : ''}`);
    }
    row.classList.toggle('none', !cards.size); if (!cards.size) row.dataset.none = 'Nobody yet. Send them the link.';
    for (const b of [watch, every]) b.setAttribute('aria-pressed', b.dataset.mode === mode); for (const b of today.children) b.setAttribute('aria-pressed', b.dataset.thing === spot); voiceBox.set(voice); nameBox.set(named); more.setAttribute('aria-expanded', document.body.classList.contains('more')); lights.classList.toggle('on', !!spot); undoBtn.disabled = !past.length;
    if (!status.classList.contains('note')) status.textContent = mode === 'watch' ? 'Only you can touch' : mode === 'all' ? 'Everyone can touch' : `You and ${title(who)} can touch`; status.style.setProperty('--mine', who ? ANIMALS[who].colour : 'transparent');
    if (wire) mineLine.textContent = 'You: ' + own();
    arrived.replaceChildren(...(list.length ? [...kids].filter(([, k]) => k.animal).map(([id, k]) => el('div', 'who', face(k.animal), el('b', '', title(k.animal), el('small', 'line', lineOf(k))), Object.assign(button('plain pen', '✏️<span> Name</span>', () => nameIs(k.animal)), { ariaLabel: `Name for the ${ANIMALS[k.animal].en}` }), button('plain', 'Take out', () => ask(`Take ${title(k.animal)} out of the class?`, 'Their screen says goodbye.', 'Take out', () => remove(id))))) : [el('p', 'hint', 'Nobody yet. Each person appears here as an animal.')]));
  }

  // ---------------------------------------------------------------- what the children are told
  const wire = connect({ code, hello: () => ({ r: 'teach', key, fresh: !back && !wire?.known }), onMessage, onLine: (on) => { if (on) wire.known = true; trouble.classList.toggle('on', !on && !over); draw(); } });
  const roomNow = () => ({ k: 'room', n, mode, who, spot, names: named, yaw: +yaw.toFixed(3), taken: held(), S: play.snapshot() });
  /** Animals nobody new may pick: those that are here, and, while there are others left, those whose child is only away. */
  const held = () => (cards.size < 6 ? [...new Set([...here(), ...cards.keys()])] : here());
  const tellRoom = () => { wire.send(roomNow()); keep(); };
  const keep = () => { try { localStorage.setItem(KEEP, JSON.stringify({ code, key, n, yaw, mode: mode === 'all' ? 'all' : 'watch', S: play.snapshot(), t: Date.now() })); } catch { /* no storage: this page cannot come back, nothing else changes */ } };
  /** Far enough ahead for the slowest device to hear of it in time. */
  const lead = () => Math.round(Math.max(300, Math.min(1000, (wire.rtt + slowest) / 2 + 180)));

  function onMessage(m) {
    if (m.r === 'in') { for (const id of kids.keys()) if (!m.kids.includes(id)) kids.delete(id); keep(); draw(); return; }
    if (m.r === 'left') { kids.delete(m.from); wire.send(roomNow()); draw(); return; }
    if (m.r === 'over' || m.r === 'out') { bye(m.r === 'over' ? 'This class has ended' : 'Your class is open in another window', m.r === 'over' ? 'The old link no longer works. You can start a new class.' : 'Carry on there. You can close this one.', m.r === 'over'); return; }
    if (m.r === 'taken') { bye('That did not work', 'Please start the class again.', true); return; }
    if (m.k === 'here') {
      const device = typeof m.device === 'string' ? m.device.slice(0, 40) : null; if (!kids.get(m.from)?.animal && barred.has(device)) { wire.send({ r: 'out', to: m.from }); return; } // taken out before
      const last = devices.get(device), own = known.get(m.from) ?? (last && cards.has(last) && !here().includes(last) ? last : null); if (own) known.set(m.from, own); // the same device, by a new page
      // when somebody else is this animal now, the name typed for the last one goes
      const id = m.from, k = kids.get(id) ?? { animal: null }, a = Object.hasOwn(ANIMALS, m.animal ?? '') ? m.animal : null; if (a && cards.has(a) && known.get(id) !== a && ![...kids].some(([o, x]) => o !== id && x.animal === a)) drop(a); const free = a && ![...kids].some(([o, x]) => o !== id && x.animal === a), was = k.animal; kids.set(id, k); if (free) { k.animal = a; for (const [o, x] of known) if (x === a && o !== id) { known.delete(o); wire.send({ ...roomNow(), to: o, yours: null }); } known.set(id, a); if (device) { k.device = device; devices.set(device, a); } } k.sound = m.sound === true; k.rtt = Math.min(99999, Math.round(+m.rtt) || 0); slowest = Math.max(slowest * .9, Math.min(1500, +m.rtt || 0));
      const you = k.animal && (!a || a === k.animal) ? k.animal : null; if (free && was !== a) { if (was) drop(was); if (!waited.has(a) || !cards.has(a)) waited.set(a, Date.now()); if (!was) sfx.pop(); if (!hinted && !sheet.classList.contains('on')) hint(); wire.send(roomNow()); } wire.send({ ...roomNow(), to: id, you, yours: known.get(id) ?? null, fresh: true }); draw(); return;
    }
    if (m.k === 'line') { const k = kids.get(m.from); if (!k) return; k.sound = m.sound === true; k.rtt = Math.min(99999, Math.round(+m.rtt) || 0); k.drops = Math.min(999, Math.round(+m.drops) || 0); slowest = Math.max(slowest * .9, Math.min(1500, k.rtt)); if (sheet.classList.contains('on')) draw(); return; }
    if (m.k === 'tap') { const a = kids.get(m.from)?.animal, thing = m.thing; if (!a || !Object.hasOwn(R.things, thing) || !R.things[thing].g.visible) return; if (mode === 'all') nameIt(thing, a); else if (mode === 'turn' && who === a) act(thing, a); return; }
    if (m.k === 'drop') { const a = kids.get(m.from)?.animal, to = landed(m.thing, m.put); if (a && to && (mode === 'all' || (mode === 'turn' && who === a))) act(m.thing, a, to); }
  }
  /** Where a child let something go, if that is a thing that can be carried and a place there is. */
  const landed = (thing, to) => { if (!Object.hasOwn(R.things, thing ?? '') || !R.things[thing].moves || !to || !Array.isArray(to.at) || to.at.length !== 3 || !to.at.every(Number.isFinite)) return null; const zones = ['table', 'bed', 'floor', ...(R.TAKERS[thing] ?? [])]; return zones.includes(to.zone) ? { zone: to.zone, at: to.at.map((v, i) => Math.round(Math.max(i === 1 ? 0 : -2.3, Math.min(2.3, v)) * 1000) / 1000) } : null; };
  const drop = (a) => { cards.get(a)?.remove(); cards.delete(a); called.delete(a); waited.delete(a); if (who === a) { who = null; mode = 'watch'; } };

  // ---------------------------------------------------------------- what can happen
  function setMode(next, a = null) { sfx.tap(); if (next === 'turn' && mode === 'turn' && who === a) { next = 'watch'; a = null; } if (mode === 'turn' && who) waited.set(who, Date.now()); mode = next; who = a; pending = null; if (spot) { spot = null; spotlight(null); } tellRoom(); draw(); }
  /** Says something on every device at the same moment. */
  function speak(what, extra = {}) { const item = find(what), at = Math.round(wire.now() + lead()), on = voice || !!extra.anyway; wire.send({ k: 'say', n, ...what, at, on, ...(extra.S ? { S: extra.S } : {}) }); if (!item) return 0; write(item, at, wire.now, { en: true, sound: on }); if (on) sound(item, at, wire.now, n); else hush(); return at - wire.now() + (on ? item.ms : 500); }
  const rest = (ms) => { clearTimeout(busy?.timer); const b = busy = { timer: setTimeout(() => { if (busy !== b) return; busy = null; const p = pending; pending = null; p?.(); }, ms) }; };

  /** The thing does what it does in The Playroom, everywhere. The teacher's hand is always obeyed at once; a child's next tap waits until the last one has been heard, and only the newest waits. With Everybody, what a child carried is put down at once: it must not wait behind the names. */
  function act(thing, by = null, to = null) { // to: it was carried there. It is sent as `put`: a message with `to` goes from the relay to one child only
    if (by && busy && !(to && mode === 'all')) { pending = () => { if (mode === 'turn' && who === by) act(thing, by, to); }; return; }
    pending = null; clearTimeout(busy?.timer); const mine = busy = { timer: 0 }, S = play.snapshot(); past.push(S); if (past.length > 20) past.shift(); n++; spot = null; spotlight(null); hush(); write(null); wire.send({ k: 'do', n, thing, by, S, ...(to ? { put: to } : {}) }); light(thing, by, true); draw(); const my = n, inHand = by ? R.holding() : null; let said = false;
    play.onSay((line) => { if (my !== n || busy !== mine) return; said = true; rest(speak({ line }, { S: play.snapshot() })); keep(); });
    (to ? play.drop(thing, to) : play.touch(thing)).catch((e) => console.error(e)).then(() => { if (my !== n || said) return; wire.send({ k: 'say', n, S: play.snapshot() }); if (busy === mine) rest(200); keep(); });
    if (inHand && inHand !== thing) play.hold(inHand); // the teacher goes on carrying
    mine.timer = setTimeout(() => { if (busy === mine) rest(0); }, 9000); // whatever happens, the next tap is not kept waiting for ever
  }
  /** Everybody: the thing lights and says its name. All the lights show at once; the names take turns. */
  function nameIt(thing, by) { n++; wire.send({ k: 'do', n, thing, by, just: true }); light(thing, by); const word = NAMES[thing]; if (!word) return; const name = () => { if (mode === 'all') rest(speak({ word })); }; if (busy) pending = name; else name(); }
  function shine(thing) {
    sfx.tap(); n++; pending = null; spot = thing; clearTimeout(quiet); status.classList.remove('note'); if (spot) { if (Math.abs(R.view.yaw - YAW) > .2) R.view.turnTo(yaw = YAW); else if (!(visible().includes(spot) && inView(spot))) R.view.turnTo(yaw = R.yawFor(spot)); } // from where the room began, everything of today's can be seen
    spotlight(spot); tellRoom(); if (spot) rest(speak({ word: NAMES[spot] })); else { hush(); write(null); } draw(); }
  const inView = (id) => { const r = R.rectOf(id), h = hole.getBoundingClientRect(); return r.x >= h.left - 4 && r.x + r.w <= h.right + 4; };
  function become(S) { clearTimeout(busy?.timer); n++; pending = busy = null; spot = null; hush(); write(null); spotlight(null); play.restore(S); }
  function putBack() { sfx.whoosh(); past.push(play.snapshot()); become(FIRST); play.S.own = 0; R.view.turnTo(yaw = YAW); tellRoom(); draw(); say_('The room is as it was at the beginning.'); }
  /** The last thing done, by anybody, is undone everywhere. Nothing is said about it to the children. */
  function undo() { if (!past.length) return; sfx.whoosh(); become(past.pop()); tellRoom(); draw(); }
  function soundCheck() { wake(); n++; const ms = speak({ word: TRY }, { anyway: true }); heard.textContent = 'Playing on every device…'; setTimeout(() => { const list = [...kids.values()].filter((k) => k.animal), no = list.filter((k) => !k.sound).map((k) => title(k.animal)); heard.textContent = !list.length ? 'You heard it here. Play it again when the others have come.' : no.length ? `Ask ${no.join(' and ')} to tap the picture on their screen once, then play it again.` : 'Ask everyone what they heard. If somebody heard nothing, they turn up the sound on their device.'; }, ms + 200); }
  function remove(id) { const a = kids.get(id)?.animal; known.delete(id); if (kids.get(id)?.device) barred.add(kids.get(id).device); wire.send({ r: 'out', to: id }); kids.delete(id); if (a) drop(a); tellRoom(); draw(); }
  function finish() { wire.send({ r: 'end' }); bye('Class is over', 'The link has stopped working. Well done!', true); }
  function bye(head, text, again) { over = true; if (again) forget(); hush(); write(null); spotlight(null); wire.close(); trouble.classList.remove('on'); document.body.dataset.state = 'start'; box.replaceChildren(el('div', 'welcome', el('div', 'card', el('h1', '', head), el('p', '', text), ...(again ? [button('big', 'Start a new class', () => location.reload())] : [])))); }

  // ---------------------------------------------------------------- the teacher's hand: a touch does it, a drag turns the room for everybody
  hover($('view'), { may: () => !over, loose: () => true, holding: () => !!R.holding() });
  R.hand($('view'), { clicks: true, pickAt: pick, onTouch: (id) => { if (over) return; wake(); if (id) act(id); else sfx.tick(); }, onLift: (id) => { if (over) return false; wake(); sfx.pop(); play.hold(id); unlight(); return true; }, onTurn() {}, onDrop: (id, to) => { const ok = landed(id, to); if (over || !ok) play.letGo(id); else act(id, null, ok); } });
  let sent = yaw, last = 0, trail = 0; const look = () => { clearTimeout(trail); const wait = 90 - (performance.now() - last); if (wait > 0) { trail = setTimeout(look, wait); return; } yaw = R.view.yaw; if (Math.abs(yaw - sent) < .004) return; last = performance.now(); sent = yaw; wire.send({ k: 'look', yaw: +yaw.toFixed(3) }); };
  onMoved((turned) => { if (turned) look(); });
  steady(100, () => { if (document.hidden) R.pump(); }); // the teacher is looking at Meet: the room goes on, or a child's tap would never be answered
  setInterval(() => { if (!over && wire.up) keep(); }, 30000);

  draw(); door(!back); if (back?.mode === 'all') { mode = 'all'; draw(); } window.__class = { role: 'teacher', code, link, get n() { return n; }, get yaw() { return yaw; }, get mode() { return mode; }, get who() { return who; }, get spot() { return spot; }, get busy() { return !!busy; }, get kids() { return here(); }, S: play.S, R, LOG, wire, visible, pick, lead, awake };
}
