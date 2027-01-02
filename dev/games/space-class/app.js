// The Classroom: a small stage a finger can turn, furnished with things whose names share parts. The same page runs The Yard (../space-yard/), which names itself in
// <html data-place="space-yard"> and brings its own things (fit.js) and its own place (room.js).
// One rule for touching, always: the first touch of a thing gives its name; touching it again gives a whole recorded sentence about it.
//   Looking      after the sentence the name comes apart into its recorded parts, each part is heard, and a painted thread runs through the air from the thing to
//                every other thing whose name has that part, its letters lit in both names. The stage turns when a relative is out of sight.
//   Family       the teacher steps forward and says a word; the player touches every thing whose name is built on it, and nothing else. A wrong touch is named,
//                and shows that the part is not in it.
// What is a part of what comes only from the kit's data (families.js). The teacher is the voice: whatever is said, his balloon is on him while it sounds.
import { createShell, loadContent, audio, sfx, memory, progressStrip, finale, shuffle, path, setPace, reducedMotion, el } from '../engine/engine.js';
import { analytics } from '../engine/analytics.js';
import { recordingOf } from '../engine/recording.js';
import { turnCue } from '../engine/turncue.js';
import { reader, findIn } from './families.js';
import { media } from '../engine/media.js';
const PLACE = document.documentElement.dataset.place, HERE = PLACE ? `../${PLACE}/` : './';
// EN: English for each name and part, by id, shown under it (a place without it shows none). ROWS: words the kit's part data does not have yet, with their parts.
// SHOW: ids of parts whose family should be opened before the speaker comes forward by himself.
const [{ THINGS, SENTENCES, TEACHER, EN = null, ROWS = null, SHOW = [] }, room] = await Promise.all([import(HERE + 'fit.js'), import(HERE + 'room.js')]);

setPace(1);
const Q = new URLSearchParams(location.search), KEEP = `yo-${PLACE ?? 'space-class'}-v1`, KIT = new URL('../content/', import.meta.url).href, OPENED = 3, TOUCHED = 9;
const kept = (() => { const d = { visits: 0, told: false, rounds: 0 }; try { return { ...d, ...JSON.parse(localStorage.getItem(KEEP) || '{}') }; } catch { return d; } })(), save = () => { try { localStorage.setItem(KEEP, JSON.stringify(kept)); } catch {} };
const SLOTS = path.pickLevel([3, 4, 5]), MOST = SLOTS + 3, $ = (id) => document.getElementById(id), label = $('label'), tagsEl = $('tags'), air = $('air'), balloon = $('balloon'), words = balloon.querySelector('.in'), modeBtn = $('mode'), swipe = $('swipe'), tail = $('tail'), hot = $('hot');
let mode = Q.get('mode') === 'family' || (path.active && Q.get('mode') !== 'look') ? 'family' : 'look', names = {}, lines = [], kin = null, fams = [], ids = [], strip = null, token = 0, seen = [], turn = null, lastSaid = null, turned = false, finished = false, turns = 0, stars = 0, started = false;
const LOG = [], json = async (f) => (await fetch(KIT + f)).json(), low = (s) => s.normalize('NFC').toLowerCase();
const shell = createShell({ onStart: start, replay: again, answerable: true, onIdle: idle }), ready = load();

async function load() {
  const [content, exs, timings, parts] = await Promise.all([loadContent({ props: [...THINGS, TEACHER] }), json('examples.json'), json('timings.json'), json('parts.json')]); kin = reader(parts); if (ROWS) for (const w of ROWS(parts, exs.examples, (await json('content.json')).words)) kin.row.set(w.id, w);
  const kit = (await json('content.json')).words, add = async (id) => { if (names[id]) return; const w = content.props[id] ?? kit.find((x) => x.id === id), r = await recordingOf(id, 'hear', { words: kit }), ok = r && !r.standIn, shown = w?.display ?? kin.info(id)?.display; if (shown) names[id] = { id, display: shown, en: EN?.[id] ?? '', url: ok ? r.url : null, ms: (w?.durationS ?? 0) * 1000 }; };
  // a word whose own recording the kit rules out still has its written name; it is shown without a sound, never with a stand-in
  for (const id of [...THINGS, TEACHER]) { await add(id); for (const p of kin.split(id)) await add(p.id); }
  fams = kin.families(THINGS.filter((id) => names[id])); ids = [...THINGS.filter((id) => EN || fams.some((f) => f.members.includes(id))), TEACHER]; for (const f of fams) await add(f.part);
  const ex = Object.fromEntries(exs.examples.map((e) => [e.id, e]));
  lines = SENTENCES.map((s) => {
    const e = ex[s.ex], n = names[s.thing]; if (!n || !e?.audio || e.captureFault || e.checks?.length || e.releaseOk === false) return null; const own = low(n.display).split(' ');
    return { id: s.thing, display: e.display, en: EN ? s.en ?? e.gloss : '', url: media(KIT + e.audio), ms: e.durationS * 1000, tokens: e.tokens.map((t, i) => { const at = timings.sentences[s.ex]?.[i]; return { text: t.text, own: t.kitId === s.thing || own.includes(low(t.text)), at: at && at[2] >= timings.cutOff ? at : null }; }) };
  }).filter(Boolean);
  audio.preload(Object.values(names).map((n) => n.url).filter(Boolean)).then(() => audio.preload(lines.map((l) => l.url))); makeButtons();
}
const cutUp = (s) => s.normalize('NFD').match(/\P{M}\p{M}*/gu);
/** A name with the letters of one or more shared parts lit: marks = [[part id, colour]]. */
function lit(id, marks = []) {
  const l = cutUp(names[id].display), on = l.map(() => -1); for (const [part, c] of marks) { const at = findIn(names[id].display, names[part].display); if (at) for (let i = at[0]; i < at[1]; i++) on[i] = c; }
  let out = '', was = -1; l.forEach((c, i) => { if (on[i] !== was) { if (was >= 0) out += '</b>'; if (on[i] >= 0) out += `<b class="lit c${on[i]}">`; was = on[i]; } out += c.normalize('NFC'); }); return out + (was >= 0 ? '</b>' : '');
}

// ---- the voice: always the teacher's. false: no sound came (the browser holds it back, or the file did not load)
async function sound(l, live = () => true, begun) {
  const { ctx } = audio; if (ctx.state !== 'running') { await Promise.race([ctx.resume().catch(() => {}), room.wait(700)]); if (ctx.state !== 'running') return silent(l, live); }
  const [buf] = await Promise.race([audio.preload([l.url]), room.wait(5000).then(() => [null])]);
  if (!buf) { l.url = l.url.split('?')[0] + '?again=' + Date.now(); return silent(l, live); } // the engine keeps a failed download, so the next try needs another address
  if (!live()) return true; lastSaid = l; voiced++; LOG.push(l.display); begun?.(); if (turn) speech('talk'); else speech('talk voice'); room.dadTalk(l.ms); await audio.play(l.url); if (live()) { room.dadHush(); if (turn) speech('rest'); else { const n = ++voiced; setTimeout(() => { if (n === voiced && !turn && balloon.classList.contains('voice')) speech(''); }, 450); } } return true;
}
function silent(l, live) { if (live()) { lastSaid = l; speech('fail'); } return false; }

// ---- his balloon. talk: he is speaking; rest: touch to hear it again; fail: no sound came, touch to try again
const BARS = '<span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>', AGAIN = '<svg class="again" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.3-5.2" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><path d="M20.4 2.6v6.2h-6.2z" fill="currentColor"/></svg>', MUTE = '<span class="mute" role="img" aria-label="no sound yet">🔇</span>';
let size = [0, 0], voiced = 0; // voiced: which saying the small balloon belongs to; it stays a moment after a short name
function speech(state) {
  balloon.className = state ? 'on ' + state : ''; if (!state) { putBalloon(); return; } const t = turn;
  const mark = state.startsWith('talk') ? BARS : state === 'fail' ? '<span class="mute">🔇</span>' + AGAIN : AGAIN;
  words.innerHTML = !t ? `<span class="row">${mark}</span>` : `${t.intro ? '<span class="en" lang="en">Touch everything with this word in its name.</span>' : ''}<span class="row"><span class="want">${t.f.display}</span>${mark}</span><span class="count">${t.f.members.map((_, i) => (EN && t.found[i] ? `<b class="got">${lit(t.found[i], [[t.f.part, 0]])}</b>` : `<i${i < t.found.length ? ` class="full${i >= (t.drawn ?? 0) ? ' new' : ''}"` : ''}></i>`)).join('')}</span>`; if (t) t.drawn = t.found.length;
  size = [balloon.offsetWidth, balloon.offsetHeight]; putBalloon();
}
/** The small one (he is saying a name) sits by his head. The one with the task keeps clear of the stage, at the top of a tall screen or the left of a wide one; its tail reaches to him. */
/** A question's balloon is kept off the room, where the answers are: on an upright screen above it, on a wide one in the column to the right of it. Its tail points at him and stops short. */
function putBalloon() {
  tail.style.display = balloon.classList.contains('on') ? 'block' : 'none'; if (!balloon.classList.contains('on')) return; const p = room.dadHead(), [w, h] = size, task = !!turn, side = innerWidth * 1.1 >= innerHeight && task, clampX = (x) => Math.max(8, Math.min(innerWidth - w - 8, x));
  const X = side ? clampX(Math.max(p.x + 36, innerWidth * .63)) : clampX(p.x - w * (task ? .5 : .4)), Y = side ? 66 : task ? (document.documentElement.classList.contains('on-trail') ? 94 : 74) : Math.max(70, p.y - h - 20); balloon.style.left = X + 'px'; balloon.style.top = Y + 'px'; if (side && innerWidth >= 1000 && X - p.x > 200) tail.style.display = 'none'; /* too far from him: the tail would point at somebody else */
  const from = side ? [X + 3, Math.max(Y + 26, Math.min(Y + h - 26, p.y + 10))] : [Math.max(X + 26, Math.min(X + w - 26, p.x)), Y + h - 3], to = side ? [p.x + 22, p.y + 14] : [p.x, p.y - 3], dx = to[0] - from[0], dy = to[1] - from[1], k = Math.min(1, 46 / (Math.hypot(dx, dy) || 1)), tip = `${from[0] + dx * k} ${from[1] + dy * k}`;
  tail.firstElementChild.setAttribute('d', side ? `M${from[0]} ${from[1] - 11}L${tip}L${from[0]} ${from[1] + 11}` : `M${from[0] - 10} ${from[1]}L${tip}L${from[0] + 10} ${from[1]}`);
}
async function again(live = () => true) { const t = turn; if (!t) { if (lastSaid) await sound(lastSaid, live); return; } const on = () => live() && turn === t; await sound(names[t.f.part], on); if (on() && t.phase === 'found') t.finish(); } // heard again after the family was found: go on
balloon.addEventListener('click', () => { sfx.tap(); shell.doReplay(); });

// ---- the name on the screen
/** The line under a name: its English, and that nobody has recorded it. Only where the place has English at all. */
const under = (n) => (n.en || (EN && !n.url && !n.tokens) ? `<span class="eng" lang="en">${n.en}${n.url ? '' : SILENT}</span>` : '');
const SILENT = `<i class="silent" role="img" aria-label="not recorded yet" title="not recorded yet"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></i>`; // a small crossed-out speaker: nobody has recorded it by itself yet
let up = null, silentUp = false; // the thing whose name is up; whether its sound failed to come
const sentencesOf = (id) => lines.filter((l) => l.id === id);
/** Is there anything behind a second touch? A sentence, or, for a thing nobody has said a sentence about, its parts and its relatives. */
const has = (id) => sentencesOf(id).length > 0 || (EN && (kin.split(id).length > 0 || fams.some((f) => f.members.includes(id))));
function name(id, { marks = [], cue = true, not = null } = {}) {
  const n = names[id], more = cue && has(id); up = id; silentUp = false;
  label.innerHTML = `<span class="w">${lit(id, marks)}</span>${n.url || EN ? '' : MUTE}${not ? `<span class="not">${names[not].display}</span>` : ''}${more ? '<span class="more" aria-hidden="true"><i>👆</i><b></b><b></b><b></b></span>' : ''}${not ? '' : under(n)}`;
  label.className = 'on' + (more ? ' touch' : ''); label.setAttribute('role', more ? 'button' : 'note');
}
const hide = () => { up = null; label.className = ''; };
const written = (l) => { let s = l.display, out = ''; l.tokens.forEach((t, i) => { const k = s.indexOf(t.text); if (k < 0) return; out += s.slice(0, k) + `<span data-i="${i}"${t.own ? ' class="own"' : ''}>${t.text}</span>`; s = s.slice(k + t.text.length); }); return out + s; };
/** Lights each word as it is said, where the kit is sure enough of the times. */
function follow(node, l, live) { const t0 = performance.now(), step = () => { const t = (performance.now() - t0) / 1000, go = live() && t * 1000 < l.ms; l.tokens.forEach((k, i) => node.querySelector(`[data-i="${i}"]`)?.classList.toggle('now', go && !!k.at && t >= k.at[0] && t < k.at[1])); if (go) requestAnimationFrame(step); }; step(); }
const told = {};
/** First touch: its name. */
async function say(id, live, o) { name(id, o); const n = names[id]; if (!n.url) { await room.wait(700); return; } const ok = await sound(n, live, () => memory.seen(id, true, { kind: 'shown' })); if (!ok && live()) { silentUp = true; label.querySelector('.w').insertAdjacentHTML('afterend', MUTE); } }
/** Second touch: a whole sentence about it. */
async function tell(id, live) {
  const all = sentencesOf(id); if (!all.length) return; const l = all[(told[id] = (told[id] ?? -1) + 1) % all.length]; up = id; label.innerHTML = `<span class="w">${written(l)}</span>${under(l)}`; label.className = 'on long touch'; room.act(id);
  const ok = await sound(l, live, () => follow(label, l, live)); if (!live()) return; if (!ok) label.insertAdjacentHTML('beforeend', MUTE); await room.wait(ok ? (EN ? 1500 : 700) : 2000);
}

// ---- threads through the air, and the names at their ends
let threads = [], tags = [];
const NS = 'http://www.w3.org/2000/svg';
function thread(a, b, c) { const g = document.createElementNS(NS, 'g'); g.innerHTML = `<path class="ink" pathLength="1"/><path class="paint t${c}" pathLength="1"/><circle r="7" class="t${c}"/><circle r="7" class="t${c}" opacity="0"/>`; air.append(g); const t = { a, b, g, k: reducedMotion() ? 1 : 0 }; threads.push(t); if (t.k < 1) room.run(520, (k) => { t.k = k; putThread(t); }, { ease: 'io' }); putThread(t); }
function putThread(t) { const p = room.arc(t.a, t.b), d = 'M' + p.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L'), [i, c, m, n] = t.g.children; for (const x of [i, c]) { x.setAttribute('d', d); x.setAttribute('stroke-dashoffset', 1 - t.k); } m.setAttribute('cx', p[0][0]); m.setAttribute('cy', p[0][1]); n.setAttribute('cx', p.at(-1)[0]); n.setAttribute('cy', p.at(-1)[1]); n.setAttribute('opacity', t.k >= 1 ? 1 : 0); }
function tagOn(id, marks) { let t = tags.find((x) => x.id === id); if (!t) { t = { id, node: el('div', 'tag') }; tagsEl.append(t.node); tags.push(t); } t.node.innerHTML = lit(id, marks) + (names[id].url || EN ? '' : MUTE) + (EN ? under({ ...names[id], url: 1 }) : ''); t.w = t.node.offsetWidth; t.h = t.node.offsetHeight; putTags(); }
/** Each name over its thing; moved off its neighbours, his balloon and the label. */
function putTags() {
  if (EN) return clearTags(); const taken = [], box = (n) => { const r = n.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }; if (balloon.classList.contains('on')) taken.push(box(balloon)); if (label.classList.contains('on')) taken.push(box(label));
  const hits = (a) => taken.some((b) => a.x < b.x + b.w + 5 && b.x < a.x + a.w + 5 && a.y < b.y + b.h + 5 && b.y < a.y + a.h + 5);
  for (const t of tags) { const r = room.rectOf(t.id), x = Math.max(8, Math.min(innerWidth - t.w - 8, r.x + r.w / 2 - t.w / 2)); let best = null; for (const y of [r.y - t.h - 10, r.y + r.h + 8, r.y + r.h / 2 - t.h / 2, r.y - 2 * t.h - 16, r.y + r.h + t.h + 14, r.y - 3 * t.h - 22]) { const a = { x, y: Math.max(72, Math.min(innerHeight - t.h - 8, y)), w: t.w, h: t.h }; best ??= a; if (!hits(a)) { best = a; break; } } taken.push(best); t.node.style.left = best.x + 'px'; t.node.style.top = best.y + 'px'; }
}
/** Where his small balloon comes whenever he speaks: names keep off it before he does. */
const voiceBox = () => { const p = room.dadHead(); return { x: p.x - 34, y: Math.max(70, p.y - 66), w: 76, h: 62 }; };
/** The same where names carry English and are wide: each goes where it covers least of the people and things, the sky and the ground before anybody's face. */
function clearTags() {
  const box = (n) => { const r = n.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, over = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const roof = Math.min(...ids.filter((id) => seen.includes(id)).map((id) => room.rectOf(id).y)), solid = [balloon, label].filter((n) => n.classList.contains('on')).map(box).concat({ x: 0, y: 0, w: 84, h: 92 }, turn ? [] : voiceBox()), rects = ids.filter((id) => seen.includes(id)).map((id) => [id, room.rectOf(id)]), low = label.classList.contains('on') && innerWidth < innerHeight ? box(label).y : innerHeight;
  for (const t of [...tags].sort((a, b) => room.rectOf(a.id).x - room.rectOf(b.id).x)) {
    const r = room.rectOf(t.id), cx = r.x + r.w / 2; let best = null, cost = 1e9;
    for (const y of [roof - t.h - 14, roof - 2 * t.h - 22, roof - 3 * t.h - 30, ...[-3, -2.2, -1.2, 0, 1, 2, 3].flatMap((k) => (k < 0 ? [r.y + k * (t.h + 6)] : k ? [r.y + r.h + 6 + (k - 1) * (t.h + 6)] : [r.y + r.h * .7]))]) for (const dx of [0, -.6, .6, -1.1, 1.1]) {
      const a = { x: Math.max(6, Math.min(innerWidth - t.w - 6, cx - t.w / 2 + dx * t.w)), y: Math.max(70, Math.min(low - t.h - 8, y)), w: t.w, h: t.h }, c = solid.reduce((s, b) => s + over(a, b) * 6, 0) + rects.reduce((s, [id, b]) => s + over(a, b) * (id === t.id ? .5 : 1), 0) + Math.hypot(a.x + a.w / 2 - cx, Math.max(0, r.y - a.y - a.h, a.y - r.y - r.h) * (a.y + a.h < roof ? .35 : 1)) * 9;
      if (c < cost) { cost = c; best = a; }
    }
    solid.push(best); t.node.style.left = best.x + 'px'; t.node.style.top = best.y + 'px';
  }
}
function clear() { for (const t of threads) t.g.remove(); for (const t of tags) t.node.remove(); threads = []; tags = []; room.light(null); }

/** The name comes apart, part by part; each shared part runs its thread to every thing that has it. */
async function open(id, on) {
  const own = fams.filter((f) => f.members.includes(id)); const parts = kin.split(id); if (!own.length && !(EN && parts.length)) { name(id); return; } const colour = new Map(own.map((f, i) => [f, i % 3])), done = []; opened++;
  const marks = () => done.map((f) => [f.part, colour.get(f)]), inside = (p) => own.filter((f) => !done.includes(f) && f.part !== id && kin.has(p.id, f.part));
  if (EN && parts.length === 2 && parts[0].id === parts[1].id) { // one word said twice: the whole stays written, and under it the word it is made from
    const p = names[parts[0].id]; up = id; label.className = 'on'; label.innerHTML = `<span class="w">${names[id].display}</span>${under(names[id])}<span class="twice"><b class="w">${p.display}</b><b class="w">${p.display}</b><span lang="en">${p.en}, said twice</span></span>`; sfx.pop(); await room.wait(2600); if (!on()) return;
  } else if (parts.length) {
    label.className = 'on apart'; up = id; label.innerHTML = parts.map((p, i) => `<span class="part" style="--from:${(parts.length / 2 - i - .5) * 46}px">${EN ? `<span>${p.display}</span>${under(names[p.id] ?? { en: '', url: 1 })}` : p.display}</span>`).join('<span class="plus" aria-hidden="true">+</span>'); sfx.pop(); await room.wait(480);
    for (const [i, p] of parts.entries()) {
      if (!on()) return; const card = label.querySelectorAll('.part')[i]; card.classList.add('say'); if (names[p.id]?.url) await sound(names[p.id], on); else await room.wait(EN ? 900 : 420); if (!on()) return;
      for (const f of inside(p)) { done.push(f); if (f.part === p.id) card.classList.add('c' + colour.get(f)); else { const at = findIn(p.display, f.display), l = cutUp(p.display); if (at) (EN ? card.firstElementChild : card).innerHTML = `${l.slice(0, at[0]).join('')}<b class="lit c${colour.get(f)}">${l.slice(...at).join('')}</b>${l.slice(at[1]).join('')}`.normalize('NFC'); } await connect(id, f, colour.get(f), on); if (!on()) return; }
      card.classList.remove('say');
    }
    await room.wait(EN ? 1400 : 500); if (!on()) return;
  }
  for (const f of own.filter((x) => !done.includes(x))) { done.push(f); name(id, { marks: marks(), cue: false }); await connect(id, f, colour.get(f), on); if (!on()) return; }
  name(id, { marks: marks() }); await room.wait(1500); if (on()) { clear(); name(id, { marks: marks() }); }
}
async function connect(id, f, c, on) {
  shown.add(f.part);
  const others = f.members.filter((m) => m !== id), y = room.yawForAll([...others, id]); if (Math.abs(y - room.view.yaw) > .05 && !others.every(room.plain)) { room.view.turnTo(y); await room.wait(620); if (!on()) return; }
  room.light([...new Set([id, ...threads.flatMap((t) => [t.a, t.b]), ...others])]);
  for (const o of others) { if (!room.plain(o)) { room.view.turnTo(room.yawFor(o)); await room.wait(520); if (!on()) return; } thread(id, o, c); await room.wait(420); if (!on()) return; tagOn(o, [[f.part, c]]); room.hop(o, .8); sfx.pop(); links.add(id + '>' + o); if (names[o].url) await sound(names[o], on, () => memory.seen(o, true, { kind: 'shown' })); else await room.wait(700); if (!on()) return; await room.wait(200); if (!on()) return; }
}
const links = new Set(), shown = new Set(); // shown: the parts whose threads have been drawn

// ---- where a touch may land: a button over everything in view, for the keyboard and for the checks; the hand itself is read on the whole stage
const btn = {}; let due = 0;
function makeButtons() { for (const id of ids) { const b = el('button'); b.dataset.choice = id; b.setAttribute('aria-label', 'a thing in the classroom'); b.__tap = () => touch(id); b.addEventListener('click', (e) => { if (!e.detail) touch(id); }); b.hidden = true; hot.append(b); btn[id] = b; } }
const cue = turnCue({ view: room.view, all: () => ids, seenAt: room.visibleAt, onTurn() { turned = true; swipe.classList.remove('on'); shell.touched(); } });
function look() { seen = room.visibleNow().filter((id) => btn[id]); put(); cue.update(seen); }
function put() { for (const id of ids) { const b = btn[id], on = seen.includes(id) && !finished; b.hidden = !on; if (!on) continue; const r = room.rectOf(id), w = Math.max(56, r.w), h = Math.max(56, r.h); Object.assign(b.style, { left: r.x + r.w / 2 - w / 2 + 'px', top: r.y + r.h / 2 - h / 2 + 'px', width: w + 'px', height: h + 'px', zIndex: r.w * r.h > 14000 ? 1 : 2 }); } }
room.whenTurned((moved) => { putBalloon(); if (moved) { for (const t of threads) putThread(t); putTags(); clearTimeout(due); due = setTimeout(look, 90); } });
room.hand($('view'), { onTurn() { turned = true; swipe.classList.remove('on'); shell.touched(); }, onTouch(x, y, e) { const id = room.pick(x, y, seen.length ? seen : (look(), seen)); if (id && btn[id]) shell.take(btn[id], () => touch(id), e); else sfx.tick(); } });
label.addEventListener('click', () => { if (up) touch(up); }); // the cue on it says "touch again": the label itself will do too
addEventListener('keydown', (e) => { const k = { a: -.4, A: -.4, d: .4, D: .4 }[e.key]; if (k) { turned = true; room.view.turnTo(room.view.yaw + k); } });
function touch(id) { if (finished) return; if (mode === 'look') return meet(id); const t = turn; if (!t) return; if (t.phase === 'ask') { const r = t.res; t.res = null; r?.(id); } else if (performance.now() - t.at > 500) { sfx.tap(); t.finish?.(); } }
/** Is this touch the second one of the same thing? If its sound never came, the next touch is still the first. */
const second = (id) => up === id && !silentUp && has(id);

// ---- looking
let looking = 0, touches = 0, opened = 0, tookTurn = false, nudges = 0;
async function meet(id) {
  const mine = ++looking, on = () => mine === looking && mode === 'look', more = second(id); audio.stop(); room.dadHush(); speech(''); clear(); swipe.classList.remove('on'); touches++; nudges = 0; sfx.pop(); shell.touched();
  if (more) { await tell(id, on); if (on()) await open(id, on); } else { room.act(id); await say(id, on); }
  if (EN) { if (!tookTurn && SHOW.every((p) => shown.has(p))) { tookTurn = true; modeBtn.classList.add('ready'); } return; } // where there is much to find he never breaks in: his button lights up, and the learner decides
  if (tookTurn || !on() || (SHOW.length ? !SHOW.every((p) => shown.has(p)) && touches < 2 * TOUCHED : opened < OPENED && touches < TOUCHED)) return; await room.wait(1600); if (on() && !tookTurn) set('family'); // he comes forward by himself
}
function idle() {
  if (finished) return; if (mode === 'family') { if (nudges++ < 3) shell.doReplay(); if (nudges > 1 && !turned) showSwipe(); return; }
  if (!tookTurn && nudges >= 4 && !EN) return set('family'); const fresh = SHOW.length ? seen.filter((id) => SHOW.some((p) => !shown.has(p) && kin.has(id, p))) : []; if (up && has(up) && !threads.length) room.hop(up, .5); else if (!turned && !(EN && threads.length)) showSwipe(); else if (seen.length) { const l = fresh.length ? fresh : seen; room.hop(l[Math.random() * l.length | 0], .6); } if (nudges++ < 6) shell.armIdle();
}
function showSwipe() { swipe.classList.remove('on'); void swipe.offsetWidth; swipe.classList.add('on'); }

// ---- the family turn
/** Only a part with a recording of its own can be asked for. What the learning path wants comes first, then the threes. */
function makePlan() { const l = shuffle(fams.filter((f) => names[f.part]?.url)), want = (f) => (f.members.some((m) => path.focus.includes(m)) ? 2 : 0) + (f.members.length > 2 ? 1 : 0), top = l.sort((a, b) => want(b) - want(a)).slice(0, SLOTS); return top.sort((a, b) => b.members.length - a.members.length); }
async function play() {
  const mine = ++token, on = () => mine === token; finished = false; turns = stars = 0; hide(); clear(); strip = progressStrip(shell, SLOTS); const plan = makePlan(), again_ = new Set(); analytics.turns?.(SLOTS); shell.lock(); await Promise.race([room.dadStep(true), room.wait(900)]); if (!on()) return; look();
  while (on() && plan.length && stars < SLOTS && turns < MOST) {
    const f = plan.shift(), t = (turn = { f, found: [], misses: 0, lucky: false, phase: 'ask', intro: !kept.told, wrong: null }); nudges = 0; hide(); clear(); let first = null, quiet = false;
    while (t.found.length < f.members.length) {
      const answered = new Promise((r) => { t.res = r; }), before = first, hush = quiet; first = null; quiet = false; let done = shell.decision({ options: ids.length - 1 - t.found.length, by: 'meaning', targets: () => seen.map(room.rectOf) });
      // open from the first moment: whatever is being said, an answer cuts it short
      shell.prompt(async (live) => { const go = () => live() && on(); if (before) { speech('rest'); await before(go); if (go()) await room.wait(250); } if (go() && !hush) await sound(names[f.part], go); else if (go()) speech('rest'); }, { answerable: true, again: !!before });
      const id = await answered; if (!on()) return; const heard = shell.heard() || t.found.length > 0 || t.misses > 0; shell.lock(); room.dadHush(); audio.stop();
      if (id === TEACHER || t.found.includes(id) || (up === id && t.wrong === id)) { done(true); first = second(id) ? (go) => tell(id, go).then(() => { if (go()) name(id); }) : (go) => say(id, go); quiet = t.found.includes(id); if (id === TEACHER) room.dadYes(); continue; } // not an answer: the same rule for touching as everywhere
      const ok = f.members.includes(id); done(ok); t.wrong = ok ? null : id;
      if (ok) { const last = t.found.at(-1); t.found.push(id); if (!heard) t.lucky = true; if (last) thread(last, id, 0); if (!EN) tagOn(id, [[f.part, 0]]); /* with English the names found stand in his balloon: nothing lies over what is still to be found */ room.hop(id, .8); sfx.pop(); speech('rest'); first = (go) => say(id, go, { marks: [[f.part, 0]] }); quiet = true; if (t.found.length === f.members.length) name(id, { marks: [[f.part, 0]], cue: false }); continue; }
      if (++t.misses === 1) analytics.miss(); room.shake(id); room.dadNo(); sfx.soft(); const left = f.members.filter((m) => !t.found.includes(m));
      // what was touched is named, and the part he said is struck out beside it. Three misses: the stage shows where one is. Six: it is shown to the end, and earns nothing
      first = async (go) => { await say(id, go, { not: f.part }); if (go() && t.misses >= 3) { await room.wait(250); if (!room.plain(left[0])) { room.view.turnTo(room.yawFor(left[0])); await room.wait(500); } if (go()) room.hop(left[0]); } };
      if (t.misses >= 6) { name(id, { not: f.part, cue: false }); await room.wait(700); for (const m of left) { const last = t.found.at(-1); t.found.push(m); if (last) thread(last, m, 0); } break; }
    }
    turns++; const clean = !t.misses && !t.lucky; if (!kept.told) { kept.told = true; save(); } if (clean || path.gentle) { stars++; strip.add(); sfx.step(stars); } else { sfx.pop(); if (!again_.has(f)) { again_.add(f); plan.push(f); } }
    if (!t.lucky) memory.seen(f.part, clean, { kind: 'chosen', choices: ids.length - 1 });
    await together(t, on); if (!on()) return; shell.lock();
  }
  if (on()) end();
}
/** All found: the whole family lit and tied together, its last name heard, then the word once more. Never locked: a touch moves it along. */
async function together(t, on) {
  const { f } = t, over = new Promise((r) => { t.finish = r; }); t.phase = 'found'; t.at = performance.now(); speech('rest');
  shell.prompt(async (live) => {
    const go = () => live() && on(), id = t.found.at(-1); if (names[id].url) await sound(names[id], go); if (!go()) return;
    room.view.turnTo(room.yawForAll(f.members)); await room.wait(560); if (!go()) return; room.light([...f.members, TEACHER]); hide(); for (const m of f.members) { tagOn(m, [[f.part, 0]]); room.hop(m, .7); await room.wait(130); } room.dadYes(); if (!go()) return;
    const ok = await sound(names[f.part], go); if (go()) await room.wait(ok ? 1300 : 2200); if (go()) t.finish();
  }, { answerable: true, again: true });
  await over; clear();
}
async function end() {
  turn = null; finished = true; kept.rounds++; save(); shell.unlock(); put(); hide(); clear(); speech(''); shell.clearIdle(); for (const id of shuffle(ids)) { room.hop(id); await room.wait(50); } await room.wait(500);
  finale(`<div style="font-size:52px;line-height:1.2">${'⭐'.repeat(stars) || '🧵'}</div>`, () => { shell.unlock(); if (EN) set('look'); else play(); }, EN ? { best: false } : { score: stars });
}

// ---- which of the two. The button says where it leads
const KNOT = '<svg viewBox="0 0 64 42" aria-hidden="true"><path d="M10 30C18 4 46 4 54 30" fill="none" stroke="#211c1b" stroke-width="4.5" stroke-linecap="round"/><circle cx="10" cy="31" r="8" fill="#fff" stroke="#211c1b" stroke-width="3.5"/><circle cx="54" cy="31" r="8" fill="#fff" stroke="#211c1b" stroke-width="3.5"/></svg>';
function set(m) {
  modeBtn.classList.remove('ready');
  mode = m; token++; looking++; turn = null; finished = false; nudges = 0; tookTurn = true; shell.lock(); audio.stop(); room.dadHush(); hide(); clear(); speech(''); swipe.classList.remove('on');
  modeBtn.innerHTML = m === 'family' ? '<i>🔍</i>Look around' : KNOT + 'Find family'; if (m === 'family') play(); else { shell.progressEl.innerHTML = ''; lastSaid = null; room.dadStep(false).then(look); shell.unlock(); look(); }
}
modeBtn.addEventListener('click', () => { if (finished) return; sfx.tap(); set(mode === 'family' ? 'look' : 'family'); }); modeBtn.innerHTML = KNOT + 'Find family';
async function start() {
  await ready; kept.visits++; save(); if (!reducedMotion() && mode === 'look') { room.view.turnTo(.35); setTimeout(() => { if (!turned) room.view.turnTo(-.2); }, 900); } // one look round, so it is plain that the stage turns
  set(mode); tookTurn = mode === 'family'; started = true; if (mode === 'look') setTimeout(() => { if (!turned && mode === 'look' && !touches) showSwipe(); }, 2600);
}

window.__game = { get started() { return started; }, get mode() { return mode; }, get finished() { return finished; }, get stars() { return stars; }, get slots() { return SLOTS; }, get turns() { return turns; }, get family() { return turn?.phase === 'ask' && turn.res ? turn.f : null; }, get found() { return turn?.found ?? []; }, get misses() { return turn?.misses ?? 0; }, get phase() { return turn?.phase ?? null; }, get heard() { return shell.heard(); }, get seen() { return seen; }, get ids() { return ids; }, get names() { return names; }, get lines() { return lines; }, get fams() { return fams; }, get links() { return links; }, get up() { return up; }, get threads() { return threads.length; }, get tags() { return tags.map((t) => t.id); }, get opened() { return opened; }, get shown() { return shown; }, get kin() { return kin; }, set, room, LOG, STAT: room.STAT };
