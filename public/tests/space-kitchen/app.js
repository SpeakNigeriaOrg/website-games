// The Kitchen: a kitchen on a small stage that a finger can turn, for doing things in.
// One rule for touching, always: the first touch of a thing gives its name; touching it again gives a whole recorded sentence about it.
//   Look around  nothing is asked; a sentence is acted out by the things themselves. After a handful of things Father turns round from his cooking and asks for help.
//   Help         Father says a sentence from his balloon. The first touch also picks the thing up; the next touch, somewhere else, takes it there. Every place the
//                thing in the hand can go is marked, never the right one. What he said is written in the balloon only after it has been done.
// What counts: the first thing done after his words had begun to be heard, out of everything that can be done here (fit.js, PAIRS). A missed one comes back.
import { createShell, loadContent, audio, sfx, memory, progressStrip, finale, shuffle, path, setPace, reducedMotion, el, first as showFirst } from '../engine/engine.js';
import { analytics } from '../engine/analytics.js';
import { recordingOf } from '../engine/recording.js';
import { turnCue } from '../engine/turncue.js';
import { THINGS, TASKS, CAN, PAIRS, CONTRASTS, HIDDEN, EXTRA, ABOUT } from './fit.js';
import * as room from './kitchen.js';
import { media } from '../engine/media.js';

setPace(1);
const Q = new URLSearchParams(location.search), KEEP = 'yo-space-kitchen-v1', KIT = new URL('../content/', import.meta.url).href, HANDFUL = 5, KEYS = Object.keys(THINGS);
const kept = (() => { const d = { visits: 0, met: [], told: false, rounds: 0 }; try { return { ...d, ...JSON.parse(localStorage.getItem(KEEP) || '{}') }; } catch { return d; } })(), save = () => { try { localStorage.setItem(KEEP, JSON.stringify(kept)); } catch {} };
// ?tasks=<example ids>: Father says exactly these sentences, once each, and no other sentence is heard here (a word trail lists those whose every word it has taught)
const ONLY = (Q.get('tasks') ?? '').split(',').filter((id) => TASKS.some((t) => t.ex === id));
const SLOTS = ONLY.length || path.pickLevel([5, 6, 7]), MOST = SLOTS + 6, $ = (id) => document.getElementById(id), label = $('label'), hint = $('hint'), balloon = $('balloon'), words = balloon.querySelector('.in'), modeBtn = $('mode'), swipe = $('swipe'), hot = $('hot'), places = $('places');
let mode = Q.get('mode') ?? (path.active || (kept.told && kept.met.length >= 8) ? 'help' : 'look'), names = {}, lines = {}, strip = null, token = 0, seen = [], turn = null, lastSaid = null, turned = false, finished = false, turns = 0, stars = 0, plan = []; const LOG = [];

const json = async (f) => (await fetch(KIT + f)).json(), low = (s) => s.normalize('NFC').toLowerCase();
// on a word trail he says each sentence once, in the order of its story, and what he has eaten is gone: nothing can come back there, so nothing is shown first
const SHOWS = !ONLY.length && !path.bundle;
const shell = createShell({ first: SHOWS, onStart: start, replay: again, answerable: true, onIdle: idle }), ready = load();
async function load() {
  const [content, exs, timings] = await Promise.all([loadContent({ props: [...new Set(Object.values(THINGS).filter(Boolean))] }), json('examples.json'), json('timings.json')]), rows = Object.values(content.props), ex = Object.fromEntries(exs.examples.map((e) => [e.id, e]));
  // a thing whose own recording the kit rules out (or that has no word yet) is shown without a sound, never with a stand-in
  for (const [key, id] of Object.entries(THINGS)) { const w = rows.find((x) => x.id === id), r = w && await recordingOf(id, 'hear', { words: rows }), ok = r && !r.standIn; names[key] = { key, id, en: (w?.gloss ?? '').split(/[;,(]/)[0].trim(), display: w?.display ?? '', url: ok ? r.url : null, ms: (w?.durationS ?? 1) * 1000 }; }
  for (const id of new Set([...TASKS.map((t) => t.ex), ...Object.values(ABOUT).flat().map((a) => a[0])])) {
    const e = ex[id]; if (!e?.audio || e.captureFault || e.checks?.length || e.releaseOk === false) continue;
    lines[id] = { ex: id, display: e.display, gloss: e.gloss, url: media(KIT + e.audio), ms: e.durationS * 1000, tokens: e.tokens.map((t, i) => { const at = timings.sentences[id]?.[i]; return { text: t.text, kitId: t.kitId, at: at && at[2] >= timings.cutOff ? at : null }; }) };
  }
  audio.preload(Object.values(names).map((n) => n.url).filter(Boolean)).then(() => audio.preload(Object.values(lines).map((l) => l.url)));
}
const lineOf = (task) => (task.ex ? lines[task.ex] : names[task.name]), usable = () => TASKS.filter((t) => lineOf(t)?.url), about = (key) => (ABOUT[key] ?? []).filter((a) => lines[a[0]] && (!ONLY.length || ONLY.includes(a[0])));

// ---- the voice. false: no sound came (the browser holds it back, or the file did not load)
async function sound(l, live = () => true, begun) {
  const { ctx } = audio; if (ctx.state !== 'running') { await Promise.race([ctx.resume().catch(() => {}), room.wait(700)]); if (ctx.state !== 'running') return false; }
  const [buf] = await Promise.race([audio.preload([l.url]), room.wait(5000).then(() => [null])]);
  if (!buf) { l.url = l.url.split('?')[0] + '?again=' + Date.now(); return false; } // the engine keeps a failed download, so the next try needs another address
  if (!live()) return true; lastSaid = l; LOG.push(l.display); begun?.(); await audio.play(l.url); return true;
}

// ---- words on the screen
const BARS = '<span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>', AGAIN = '<svg class="again" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.3-5.2" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><path d="M20.4 2.6v6.2h-6.2z" fill="currentColor"/></svg>', MUTE = '<span class="mute" role="img" aria-label="no sound yet">🔇</span>';
let up = null; // the thing whose label is up
function name(key) { const n = names[key], more = about(key).length > 0; up = key; hint.classList.remove('on'); label.innerHTML = `<span class="w">${n.display}</span>${n.url ? '' : MUTE}${path.bundle && n.en ? `<span class="eng" lang="en">${n.en}</span>` : ''}${more ? '<span class="more" aria-hidden="true"><i>👆</i><b></b><b></b><b></b></span>' : ''}`; label.className = 'on' + (more ? ' touch' : ''); label.setAttribute('role', more ? 'button' : 'note'); }
const hide = () => { up = null; label.className = ''; };
const written = (l, own = []) => { let s = l.display, o = ''; if (!l.tokens) return `<span class="own">${s}</span>`; l.tokens.forEach((t, i) => { const k = s.indexOf(t.text); if (k < 0) return; o += s.slice(0, k) + `<span data-i="${i}"${own.includes(t.kitId) ? ' class="own"' : ''}>${t.text}</span>`; s = s.slice(k + t.text.length); }); return o + s; };
/** Lights each word as it is said, where the kit is sure enough of the times. */
function follow(node, l, live) { if (!l.tokens) return; const t0 = performance.now(), step = () => { const t = (performance.now() - t0) / 1000, go = live() && t * 1000 < l.ms; l.tokens.forEach((k, i) => node.querySelector(`[data-i="${i}"]`)?.classList.toggle('now', go && !!k.at && t >= k.at[0] && t < k.at[1])); if (go) requestAnimationFrame(step); }; step(); }
const told = {};
/** Second touch: a whole sentence about the thing, written and said. acted: the things do it too (not while Father waits for an answer: that would show it). */
async function tell(key, live, acted) {
  const all = about(key), [ex, does] = all[(told[key] = (told[key] ?? -1) + 1) % all.length], l = lines[ex]; up = key; label.innerHTML = `<span class="talk">${BARS}</span><span class="w">${written(l, [THINGS[key]])}</span>`; label.className = 'on long touch';
  const job = !acted ? room.hop(key, .5) : Array.isArray(does) ? room.perform(CAN[does[0]][does[1]], does[0]) : room.SHOW[does](key);
  const ok = await sound(l, live, () => follow(label, l, live)); if (!live()) return; label.querySelector('.talk')?.remove(); if (!ok) label.insertAdjacentHTML('beforeend', '<span class="mute">🔇</span>');
  await job; if (live()) await room.wait(ok ? 900 : 2200); if (!live()) return; if (acted) room.reset(); name(key);
}

// ---- Father's balloon: always on him. talk: he is speaking; rest: touch to hear it again; fail: no sound came; text: what he said, once it is done
let size = [0, 0], talking = false;
function speech(state, html = '') { balloon.className = state ? 'on ' + state : ''; if (!state) return; words.innerHTML = { talk: BARS, rest: BARS + AGAIN, fail: '<span class="mute">🔇</span>' + AGAIN, text: html }[state]; size = [balloon.offsetWidth, balloon.offsetHeight]; putBalloon(); }
/** Kept off the room, where the things are: on an upright screen above it, on a low wide one in the column to the right of it. The tail points at him from there.
 * A computer has room above the walls: there it hangs straight over his head, clear of the row of stars in the middle. */
function putBalloon() {
  if (!balloon.classList.contains('on')) return; const p = room.dadHead(), [w, h] = size, desk = innerWidth >= 1000 && innerHeight >= 640, tall = desk || innerHeight > innerWidth * 1.1, S = balloon.style;
  const X = Math.max(8, Math.min(innerWidth - w - 8, tall ? p.x - w * .4 : Math.max(p.x + 36, innerWidth * .63))), Y = desk ? Math.max(Math.abs(X + w / 2 - innerWidth / 2) < w / 2 + 160 ? 66 : 12, innerHeight * .15 - h) : tall ? Math.max(66, Math.min(p.y - h - 18, innerHeight * .275 - h)) : Math.max(62, Math.min(p.y - h * .3, 178 - h));
  balloon.dataset.side = tall ? 'over' : 'right'; S.left = X + 'px'; S.top = Y + 'px'; S.setProperty('--tx', Math.max(20, Math.min(w - 20, p.x - X)) + 'px'); S.setProperty('--ty', Math.max(14, Math.min(h - 14, p.y + 12 - Y)) + 'px');
}
async function father(l, live, html = null) {
  talking = true; if (html) speech('text', html); else speech('talk'); const ok = await sound(l, live, () => { room.dadTalk(l.ms); if (html) follow(words, l, live); });
  if (!live()) return ok; talking = false; room.dadHush(); if (!ok) speech('fail'); else if (!html) speech('rest'); return ok;
}
/** He says it; then the food begins to cool, whatever it was he said. If something was picked up meanwhile, its name comes now. */
async function ask(t, live) { const ok = await father(t.line, live); if (!live() || !ok) return; room.cool(); const h = room.held(); if (h && !t.named) { t.named = true; await room.wait(250); if (live() && room.held() === h && names[h].url) await sound(names[h], live); } }
async function again(live = () => true) {
  const t = turn; if (mode !== 'help' || !t) { if (lastSaid) await sound(lastSaid, live); return; }
  const on = () => live() && turn === t; if (t.phase === 'done') { await father(t.line, on, written(t.line, t.task.words)); if (on()) t.finish(); } else await ask(t, on);
}
balloon.addEventListener('click', () => { sfx.tap(); shell.doReplay(); });

// ---- where a touch may land: a button over everything in view, for the keyboard and for the checks; the hand itself is read on the whole stage
const ALL = [...KEYS, 'dad'], btn = Object.fromEntries(ALL.map((id) => { const b = el('button'); b.dataset.choice = id; b.setAttribute('aria-label', id === 'dad' ? 'Father' : 'a thing in the kitchen'); b.__tap = () => touch(id); b.addEventListener('click', (e) => { if (!e.detail) touch(id); }); b.hidden = true; hot.append(b); return [id, b]; }));
let due = 0;
const cue = turnCue({ view: room.view, all: () => KEYS, seenAt: room.visibleAt, onTurn() { turned = true; swipe.classList.remove('on'); shell.touched(); } });
function look() { seen = room.visibleNow(); put(); cue.update(seen); }
function put() { for (const id of ALL) { const b = btn[id], on = !finished && (id === 'dad' ? mode === 'help' : seen.includes(id)); b.hidden = !on; if (!on) continue; const r = room.rectOf(id), w = Math.max(56, r.w), h = Math.max(56, r.h); Object.assign(b.style, { left: r.x + r.w / 2 - w / 2 + 'px', top: r.y + r.h / 2 - h / 2 + 'px', width: w + 'px', height: h + 'px', zIndex: r.w * r.h > 14000 ? 1 : 2 }); } }
/** Marks every place the thing in the hand can go. */
function mark() { const h = mode === 'help' && turn?.phase === 'ask' ? room.held() : null, l = h ? (turn.filled ? ['dad'] : Object.keys(CAN[h])) : []; if (places.childElementCount !== l.length) places.innerHTML = '<i></i>'.repeat(l.length); l.forEach((id, i) => { const r = room.rectOf(id), n = places.children[i]; n.style.left = r.x + r.w / 2 + 'px'; n.style.top = r.y + (id === 'tabili' ? r.h * .72 : id === 'dad' ? r.h * .82 : id === 'puddle' ? r.h * .4 : id === 'tap' ? r.h * .85 : 2) + 'px'; }); }
room.whenTurned((moved) => { putBalloon(); mark(); if (moved) { clearTimeout(due); due = setTimeout(look, 90); } });
room.hand($('view'), { onTurn() { turned = true; swipe.classList.remove('on'); shell.touched(); }, onTouch(x, y, e) { const id = room.pick(x, y, seen.length ? seen : (look(), seen)); if (id) shell.take(btn[id], () => touch(id), e); else sfx.tick(); } });
label.addEventListener('click', () => { if (up) touch(up); });
addEventListener('keydown', (e) => { const k = { a: -.4, A: -.4, d: .4, D: .4 }[e.key]; if (k) { turned = true; room.view.turnTo(room.view.yaw + k); } });

function touch(id) {
  if (finished) return; if (mode === 'look') return id === 'dad' ? void room.dadYes() : meet(id); const t = turn; if (!t) return;
  if (t.phase === 'done') { if (path.bundle ? t.shown : performance.now() - t.at > 700) { sfx.tap(); t.finish(); } return; } // on a trail he is let finish his mouthful // on to the next
  if (t.res) help(t, id);
}

// ---- looking around
let exploring = 0, metNow = new Set(), touches = 0, tookTurn = false, acting = false;
async function meet(id) {
  const mine = ++exploring, on = () => mine === exploring && mode === 'look', second = up === id && about(id).length > 0, n = names[id]; audio.stop(); touches++; shell.touched(); if (acting) { acting = false; room.reset(); }
  if (id === 'fridge') { hide(); await room.swing('fridge'); look(); }
  else if (second) { acting = true; await tell(id, on, true); if (on()) acting = false; }
  else {
    sfx.pop(); name(id); room.act(id); metNow.add(id); if (!kept.met.includes(id)) { kept.met.push(id); save(); }
    if (n.url) { const ok = await sound(n, on, () => memory.seen(n.id, true, { kind: 'shown' })); if (!on()) return; if (!ok) label.querySelector('.w').insertAdjacentHTML('afterend', '<span class="mute">🔇</span>'); } else await room.wait(500);
  }
  if (tookTurn || metNow.size < HANDFUL) return; if (!on() && touches < HANDFUL + 6) return;
  await room.wait(1300); if (!tookTurn && mode === 'look' && (on() || touches >= HANDFUL + 6)) set('help'); // he turns round by himself
}
/** On a trail: why that was not it, without saying what is. */
const WHY = { eat: 'That will not fill anybody. He says he is hungry.', isu: 'He asked for one food by its name. Listen for it again.', water: 'That is not what he wants. Listen again.', eaten: 'Not that. Listen: is he still hungry?' };
let nudges = 0;
function idle() {
  if (finished) return;
  // "The food is hot, wait": waiting is the right thing to do, so he does not say it again while the learner waits. Once the steam has gone, a dish hops and a line says so.
  if (mode === 'help' && turn?.task.cool) { if (nudges++ < 3) { if (room.cooled()) { hint.textContent = 'The steam has gone. Now give him the food.'; hint.classList.remove('high'); hint.classList.add('on'); const d = turn.task.take.find((id) => seen.includes(id)) ?? turn.task.take[0]; room.hop(d, .6); } shell.armIdle(); } return; }
  if (mode === 'help') { if (!turned && nudges) showSwipe(); if (nudges++ < 3) shell.doReplay(); if (nudges > 1 && turn?.task.take.every(room.inside) && !room.isOpen('fridge')) room.hop('fridge', .6); return; }
  if (!tookTurn && (metNow.size >= 3 || nudges >= 3)) return set('help'); // nobody is touching: he does not wait for ever
  if (!turned) showSwipe(); else { const fresh = seen.filter((id) => !kept.met.includes(id) && id !== 'tabili'), mine = seen.filter((id) => path.focus.includes(THINGS[id]) && !metNow.has(id)), l = mine.length ? mine : fresh.length ? fresh : seen; if (l.length) room.hop(l[Math.random() * l.length | 0], .6); } if (nudges++ < 6) shell.armIdle();
}
function showSwipe() { swipe.classList.remove('on'); void swipe.offsetWidth; swipe.classList.add('on'); }

// ---- helping: pick up, then take somewhere
function help(t, id) {
  const h = room.held(); nudges = 0;
  if (id === 'fridge') { hide(); room.swing('fridge').then(look); return; }
  // Hot food given too soon is not a mistake: it goes back, it keeps cooling, and the learner is told what to watch for. He does not say it again.
  if (h && t.task.cool && t.task.take.includes(h) && t.task.to.includes(id) && !room.cooled()) { room.letGo(); sfx.tick(); hide(); mark(); places.innerHTML = ''; hint.textContent = 'Still hot. Wait for the steam to go, then give it.'; hint.classList.remove('high'); hint.classList.add('on'); if (!talking) room.cool(); return; }
  // on a trail nothing is refused without a word: a cup with nothing in it, and the water on the floor
  if (path.bundle && t.filling) return;
  if (path.bundle && h === 'ife' && t.task.kind === 'water' && id === 'tap' && !t.filled) { t.filling = true; hide(); places.innerHTML = ''; hint.classList.remove('on'); room.perform('fill', 'ife').then(() => { if (turn !== t) return; t.filling = false; t.filled = true; room.hold('ife'); mark(); hint.textContent = 'Now give it to him.'; hint.classList.add('on'); hint.classList.remove('high'); }); return; }
  if (path.bundle && t.filled && h === 'ife') { if (id !== 'dad') { sfx.tick(); return; } mark(); t.res(['ife', 'tap']); t.res = null; places.innerHTML = ''; return; }
  if (path.bundle && h === 'ife' && t.task.kind === 'water' && (id === 'dad' || id === 'puddle')) { room.dadNo(); sfx.soft(); mark(); hint.textContent = id === 'dad' ? 'The cup is empty. Fill it at the tap first.' : 'That water is on the floor. Take the cup to the tap.'; hint.classList.add('on', 'high'); return; }
  if (path.bundle && id === 'puddle' && t.task.kind === 'water') { name(id); hint.textContent = 'That water is on the floor. Take the red cup, and fill it at the tap.'; hint.classList.add('on', 'high'); room.hop('ife', .6); return; }
  if (h && CAN[h][id]) { mark(); t.res([h, id]); t.res = null; places.innerHTML = ''; return; }
  if (id === 'dad') { if (h) { room.dadNo(); sfx.soft(); } else shell.doReplay(); return; }
  if (up === id && about(id).length) { shell.lock(); audio.stop(); room.dadHush(); talking = false; speech('rest'); shell.prompt(async (live) => { const go = () => live() && turn === t; await tell(id, go, false); if (go()) await room.wait(200); if (go()) await ask(t, go); }, { answerable: true, again: true }); return; }
  name(id); if (CAN[id]) { room.take(id); if (!kept.told) { hint.textContent = 'Now touch where it goes.'; hint.classList.add('on', 'high'); } mark(); if (t.shown) turnToNext(t); else if (!Object.keys(CAN[id]).some((p) => p === 'dad' || seen.includes(p))) showSwipe(); } else if (id === 'ilekun') room.swing('ilekun'); else { room.hop(id, .6); sfx.tick(); }
  t.named = !talking; if (!talking && names[id].url) { audio.stop(); sound(names[id], () => turn === t && t.phase === 'ask' && up === id); } // while he speaks he is not talked over: the name is only written
}
/** Show me first: what to touch next: the thing to take (or the fridge it is in), then where it goes. null while hot food cools in the hand. */
function nextTouch(t) {
  const h = room.held(), near = (l) => l.find((id) => seen.includes(id)) ?? l[0]; if (t.task.take.includes(h)) return t.task.cool && !room.cooled() ? null : t.task.to.includes('dad') ? 'dad' : near(t.task.to);
  const id = near(t.task.take); return room.inside(id) && !room.isOpen('fridge') ? 'fridge' : id;
}
const turnToNext = (t) => { const id = nextTouch(t); if (id && id !== 'dad' && !seen.includes(id)) room.view.turnTo(room.yawFor(id)); };
/** Two contrasting pairs, one thing that is out of sight, then others; what the learning path asks for first. One of a kind. */
function makePlan() {
  if (ONLY.length) return ONLY.map((id) => usable().find((t) => t.ex === id)).filter(Boolean); // in the order given: a trail lets him be hungry before he has eaten
  const all = usable(), kinds = new Set(), has = (k) => all.some((t) => t.kind === k), add = (k) => { if (kinds.size < SLOTS && has(k)) kinds.add(k); };
  // each word asked for gets a sentence of its own, the words with fewest sentences first, and keeps it when the round is cut to length
  const mine = new Map(), about_ = (id) => all.filter((x) => x.words.includes(id)); for (const id of shuffle(path.focus).sort((a, b) => about_(a).length - about_(b).length)) { const t = shuffle(about_(id).filter((x) => !mine.has(x.kind)))[0]; if (t && kinds.size < SLOTS) { mine.set(t.kind, t); add(t.kind); } }
  for (const p of shuffle(CONTRASTS)) if (kinds.size < 4 || !kept.rounds && kinds.size < 3) p.forEach(add); add(shuffle(HIDDEN)[0]); for (const k of shuffle(EXTRA)) add(k); if (!kept.rounds) { kinds.delete('water'); }
  const l = shuffle([...kinds]); if (!kept.rounds) { l.unshift('water'); for (let i = l.length - 1; i > 0 && l.length > SLOTS && mine.size; i--) if (!mine.has(l[i])) l.splice(i, 1); l.length = Math.min(l.length, SLOTS); } return l.map((k) => mine.get(k) ?? shuffle(all.filter((t) => t.kind === k))[0]);
}
const eaten = [];
async function play() {
  eaten.length = 0;
  const mine = ++token, on = () => mine === token; finished = false; turns = stars = 0; let free = 0; plan = makePlan(); strip = progressStrip(shell, SLOTS); hide(); speech(''); shell.lock(); audio.preload(plan.map((p) => lineOf(p).url)); await Promise.race([Promise.all([room.reset(), room.dadStep(true)]), room.wait(1100)]); if (!on()) return; look();
  if (!kept.told) { hint.textContent = path.bundle ? 'Listen. Touch what he needs, then touch where it goes.' : 'Father needs help. Listen, then do what he says: touch a thing, then touch where it goes.'; hint.classList.remove('high'); hint.classList.add('on'); }
  while (on() && plan.length && stars < SLOTS && turns - free < MOST) {
    const task = plan.shift(), line = lineOf(task), t = (turn = { task, line, phase: 'ask', misses: 0, lucky: false, named: false }); nudges = 0; hide(); let done = null, did = null, tries = 0;
    t.shown = SHOWS && showFirst.ask(task.ex ?? task.name, () => { const id = turn === t && t.phase === 'ask' && nextTouch(t); return id && (id === 'dad' || seen.includes(id)) ? room.rectOf(id) : null; }); if (t.shown) { free++; turnToNext(t); } // it earns nothing and comes back without the ring
    for (;;) {
      const answered = new Promise((r) => { t.res = r; }); done ??= shell.decision({ options: PAIRS.length, by: 'meaning', targets: () => seen.map(room.rectOf) }); const first = !tries++;
      shell.prompt(async (live) => { const go = () => live() && on(); if (!first) { speech('rest'); await room.wait(650); } if (go()) await ask(t, go); }, { answerable: true, again: !first });
      const [a, b] = await answered; if (!on()) return; const ok = task.take.includes(a) && task.to.includes(b) && (!task.cool || room.cooled());
      if (!t.misses && !shell.heard()) t.lucky = true; done(ok); done = null; shell.lock(); audio.stop(); room.dadHush(); talking = false; hide(); hint.classList.remove('on');
      if (ok) { did = [a, b]; break; }
      if (++t.misses === 1 && !t.lucky) analytics.miss(); room.dadNo(); sfx.soft(); if (path.bundle) { hint.textContent = WHY[task.kind]; hint.classList.add('on'); hint.classList.remove('high'); } room.letGo(); room.hot(); // it goes back to its place, still hot, and he says it again
      if (t.misses >= 3) { did = [task.take[0], task.to[0]]; if (task.cool) { room.cool(1500); await room.wait(1500); if (!on()) return; } const see = room.yawFor(did[0]); room.view.turnTo(see); await room.wait(500); if (!on()) return; break; } // enough: it happens by itself, earns nothing and comes back
    }
    showFirst.end(t.misses < 3); turns++; const clean = !t.misses && !t.lucky && !t.shown; if (!kept.told) { kept.told = true; save(); } if (!t.lucky && !t.shown) for (const w of task.words) memory.seen(w, !t.misses, { kind: 'chosen', choices: PAIRS.length }); clean ? sfx.step(stars) : sfx.pop();
    if (clean || path.gentle && !t.shown) { stars++; strip.add(); } else plan.splice(Math.min(plan.length, 2), 0, task); // a missed one comes back, and must then be right the first time
    await does(t, did, on); if (!on()) return; shell.lock(); hide(); speech(''); audio.stop(); turn = null; for (const e of eaten) room.gone(e); await Promise.race([room.reset(), room.wait(700)]); for (const e of eaten) room.gone(e); look(); // what he has eaten does not come back
  }
  if (on()) end();
}
/** It happens; meanwhile he says his whole line again, now written in his balloon. Never locked: a touch moves on. */
async function does(t, [a, b], on) {
  const over = new Promise((r) => { t.finish = r; }); t.phase = 'done'; t.at = performance.now(); speech('rest'); if (b !== 'dad' && !seen.includes(b)) room.view.turnTo(room.yawFor(b));
  shell.prompt(async (live) => {
    const go = () => live() && on(), job = room.perform(t.filled ? 'drink' : CAN[a][b], a); await room.wait(700); if (!go()) return; const ok = await father(t.line, go, written(t.line, t.task.words)); if (!go()) return; await job; t.shown = true; if (go() && path.bundle && CAN[a][b] === 'eat') eaten.push(a); if (go()) await room.wait(ok ? 500 : 1500); if (go()) t.finish();
  }, { answerable: true, again: true });
  await over;
}
async function end() {
  turn = null; finished = true; kept.rounds++; save(); shell.unlock(); put(); hide(); speech(''); shell.clearIdle(); for (const id of shuffle(KEYS)) { room.hop(id, .8); await room.wait(50); } room.dadYes(); await room.wait(450);
  finale(`<div style="font-size:52px;line-height:1.2">${'⭐'.repeat(stars) || '🍲'}</div>`, () => { shell.unlock(); play(); }, { score: stars });
}

// ---- which of the two. The button says where it leads
const face = () => { modeBtn.innerHTML = mode === 'help' ? '<i>🔍</i>Look around' : '<i>🍲</i>Help Father'; };
function set(m) {
  showFirst.end(false); mode = m; token++; exploring++; turn = null; finished = false; nudges = 0; tookTurn = true; acting = false; talking = false; shell.lock(); audio.stop(); room.dadHush(); hide(); speech(''); places.innerHTML = ''; hint.classList.remove('on'); swipe.classList.remove('on'); face();
  if (m === 'help') play(); else { shell.progressEl.innerHTML = ''; lastSaid = null; Promise.all([room.reset(), room.dadStep(false)]).then(look); shell.unlock(); look(); }
}
modeBtn.addEventListener('click', () => { if (finished) return; sfx.tap(); set(mode === 'help' ? 'look' : 'help'); }); face();
async function start() {
  await ready; kept.visits++; save(); if (!reducedMotion() && mode === 'look') { room.view.turnTo(.35); setTimeout(() => { if (!turned) room.view.turnTo(-.3); }, 900); } // one look round, so it is plain that the stage turns
  set(mode); tookTurn = mode === 'help' || Q.has('stay'); /* ?mode=look&stay: only looking round, Father never turns and asks by himself (a word trail opens it so) */ started = true; if (mode === 'look') { hint.textContent = 'Touch things to hear them. Drag to turn.'; hint.classList.add('on'); setTimeout(() => { if (!turned && mode === 'look') showSwipe(); }, 2600); }
}

let started = false; window.__game = { get started() { return started; }, get mode() { return mode; }, get finished() { return finished; }, get stars() { return stars; }, get slots() { return SLOTS; }, get turns() { return turns; }, get asking() { return turn?.phase === 'ask' && !!turn.res; }, get task() { return turn?.task ?? null; }, get phase() { return turn?.phase ?? null; }, get line() { return turn?.line.display; }, get gloss() { return turn?.line.gloss ?? 'name: ' + turn?.task.name; }, get heard() { return shell.heard(); }, get talking() { return talking; }, get seen() { return seen; }, get up() { return up; }, names, lines, about, usable, CAN, PAIRS, set, room, LOG, STAT: room.STAT };
