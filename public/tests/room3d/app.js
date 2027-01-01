// The Room: a sitting room and kitchen on a small stage that a finger can turn.
// One rule for touching, always: the first touch of a thing gives its name; touching it again while its label is up gives a whole recorded sentence about it, acted out.
//   Look around  nothing is asked. Recorded as "shown", never as known. After a handful of things Father takes his turn by himself.
//   Listen       Father steps out and says something from his balloon; the player finds what it is about. His words are written in the balloon only after the
//                answer, every thing goes back to how it was, and often the thing cannot be seen until the stage is turned.
// What counts: a first answer made after the recording had begun to be heard, out of everything in the room. A missed one comes back.
// Building blocks: where one thing's name is a recorded part of another's (content/parts.json), hearing the longer name lights the part in both.
import { createShell, loadContent, audio, sfx, memory, progressStrip, finale, shuffle, path, setPace, reducedMotion, el, first as showFirst } from '../engine/engine.js';
import { analytics } from '../engine/analytics.js';
import { recordingOf } from '../engine/recording.js';
import { turnCue } from '../engine/turncue.js';
import { THINGS, SENTENCES, UNASKED } from './fit.js';
import * as room from './room.js';
import { media } from '../engine/media.js';

setPace(1);
const Q = new URLSearchParams(location.search), KEEP = 'yo-room3d-v1', KIT = new URL('../content/', import.meta.url).href, HANDFUL = 5;
const kept = (() => { const d = { visits: 0, met: [], told: false, rounds: 0 }; try { return { ...d, ...JSON.parse(localStorage.getItem(KEEP) || '{}') }; } catch { return d; } })(), save = () => { try { localStorage.setItem(KEEP, JSON.stringify(kept)); } catch {} };
const SLOTS = path.pickLevel([4, 5, 6]), MOST = SLOTS + 5, $ = (id) => document.getElementById(id), label = $('label'), hint = $('hint'), tag = $('tag'), balloon = $('balloon'), words = balloon.querySelector('.in'), modeBtn = $('mode'), swipe = $('swipe'), hot = $('hot');
// someone Father has never asked anything starts by looking around, however many things they have touched before
let mode = Q.get('mode') ?? (path.active || (kept.told && kept.met.length >= 8) ? 'do' : 'explore'), names = {}, lines = [], links = [], strip = null, token = 0, seen = [], turn = null, lastSaid = null, turned = false, finished = false, turns = 0, stars = 0, plan = [], ready = null; const LOG = [];

const json = async (f) => (await fetch(KIT + f)).json(), low = (s) => s.normalize('NFC').toLowerCase();
const shell = createShell({ first: true, onStart: start, replay: again, answerable: true, onIdle: idle });
ready = load();
async function load() {
  const [content, exs, timings, parts] = await Promise.all([loadContent({ props: THINGS }), json('examples.json'), json('timings.json'), json('parts.json')]), rows = Object.values(content.props);
  // a thing whose single-word recording the kit rules out still has its written name; it is shown without a sound, never with a stand-in
  for (const w of rows) { const r = await recordingOf(w.id, 'hear', { words: rows }), ok = r && !r.standIn; names[w.id] = { id: w.id, display: w.display, url: ok ? r.url : null, ms: w.durationS * 1000, credit: true }; }
  const ex = Object.fromEntries(exs.examples.map((e) => [e.id, e]));
  lines = SENTENCES.map((s) => {
    const e = ex[s.ex], n = names[s.thing]; if (!n || !e?.audio || e.captureFault || e.checks?.length || e.releaseOk === false) return null;
    const own = low(n.display).split(' '), tok = e.tokens.map((t) => low(t.text)), whole = tok.some((_, i) => own.every((o, k) => tok[i + k] === o));
    // a sentence counts for its word only when the word stands in it exactly as the kit spells it
    return { id: s.thing, does: s.does, ask: s.ask, display: e.display, url: media(KIT + e.audio), ms: e.durationS * 1000, credit: whole || e.tokens.some((t) => t.kitId === s.thing), tokens: e.tokens.map((t, i) => { const at = timings.sentences[s.ex]?.[i]; return { text: t.text, own: t.kitId === s.thing || own.includes(low(t.text)), at: at && at[2] >= timings.cutOff ? at : null }; }) };
  }).filter(Boolean);
  links = findLinks(parts); audio.preload(Object.values(names).map((n) => n.url));
}
/** Every pair in the room where one thing's whole name is, by the kit's own part data, a part of another's (at any depth). at: where its letters stand in each name. */
function findLinks(parts) {
  const row = new Map([...parts.pieces, ...parts.words].map((w) => [w.id, w])), under = (id, out = new Set()) => { for (const p of row.get(id)?.parts ?? []) if (!out.has(p.id)) { out.add(p.id); under(p.id, out); } return out; }, out = [];
  for (const from of THINGS) for (const to of under(from)) if (to !== from && names[from] && names[to]) { const at = findIn(names[from].display, names[to].display); if (at) out.push({ from, to, at }); }
  return out.sort((a, b) => THINGS.indexOf(a.to) - THINGS.indexOf(b.to));
}
/** The stretch of a longer name that holds a part's letters. A vowel that two parts share carries the tone of the join, so tone marks are set aside; dots under letters are not. */
function findIn(whole, part) {
  const cut = (s) => s.normalize('NFD').match(/\P{M}\p{M}*/gu), bare = (c) => c.replace(/[\u0300\u0301\u0304]/g, '').toLowerCase(), a = cut(whole), b = cut(part).map(bare);
  for (let i = a.length - b.length; i >= 0; i--) if (b.every((c, k) => bare(a[i + k]) === c)) return [i, i + b.length]; return null;
}
const lit = (text, at) => { const l = text.normalize('NFD').match(/\P{M}\p{M}*/gu), j = (a, b) => l.slice(a, b).join('').normalize('NFC'); return at ? `${j(0, at[0])}<b class="lit">${j(...at)}</b>${j(at[1])}` : text; };

// ---- the voice. false: no sound came (the browser holds it back, or the file did not load)
async function sound(l, live = () => true, begun) {
  const { ctx } = audio; if (ctx.state !== 'running') { await Promise.race([ctx.resume().catch(() => {}), room.wait(700)]); if (ctx.state !== 'running') return false; }
  const [buf] = await Promise.race([audio.preload([l.url]), room.wait(5000).then(() => [null])]);
  if (!buf) { l.url = l.url.split('?')[0] + '?again=' + Date.now(); return false; } // the engine keeps a failed download, so the next try needs another address
  if (!live()) return true; lastSaid = l; LOG.push(l.display); begun?.(); await audio.play(l.url); return true;
}

// ---- words on the screen
let up = null; // the thing whose label is up
const sentencesOf = (id) => lines.filter((l) => l.id === id);
function name(id, at = null, cue = true) {
  const n = names[id], more = cue && sentencesOf(id).length > 0; up = id; hint.classList.remove('on');
  label.innerHTML = `<span class="w">${lit(n.display, at)}</span>${n.url ? '' : '<span class="mute" role="img" aria-label="no sound yet">🔇</span>'}${more ? '<span class="more" aria-hidden="true"><i>👆</i><b></b><b></b><b></b></span>' : ''}`;
  label.className = 'on' + (more ? ' touch' : ''); label.setAttribute('role', more ? 'button' : 'note');
}
const hide = () => { up = null; label.className = ''; untag(); };
const written = (l) => { let s = l.display, out = ''; if (!l.tokens) return `<span class="own">${s}</span>`; l.tokens.forEach((t, i) => { const k = s.indexOf(t.text); if (k < 0) return; out += s.slice(0, k) + `<span data-i="${i}"${t.own ? ' class="own"' : ''}>${t.text}</span>`; s = s.slice(k + t.text.length); }); return out + s; };
/** Lights each word as it is said, where the kit is sure enough of the times. */
function follow(node, l, live) { if (!l.tokens) return; const t0 = performance.now(), step = () => { const t = (performance.now() - t0) / 1000, go = live() && t * 1000 < l.ms; l.tokens.forEach((k, i) => node.querySelector(`[data-i="${i}"]`)?.classList.toggle('now', go && !!k.at && t >= k.at[0] && t < k.at[1])); if (go) requestAnimationFrame(step); }; step(); }
const told = {};
/** Second touch: a whole sentence about the thing, written, said and acted out; then its name again. */
async function tell(id, live) {
  const all = sentencesOf(id), l = all[(told[id] = (told[id] ?? -1) + 1) % all.length]; untag(); up = id; label.innerHTML = `<span class="w">${written(l)}</span>`; label.className = 'on long touch'; room.act(id, l.does);
  const ok = await sound(l, live, () => follow(label, l, live)); if (!live()) return; if (!ok) label.insertAdjacentHTML('beforeend', '<span class="mute">🔇</span>'); await room.wait(ok ? 900 : 2200); if (live()) name(id);
}
let tagged = null;
function untag() { tagged = null; tag.classList.remove('on'); }
function putTag() { if (!tagged) return; const r = room.rectOf(tagged), w = tag.offsetWidth, h = tag.offsetHeight, y = r.y - h - 12; tag.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.x + r.w / 2 - w / 2)) + 'px'; tag.style.top = (y < 72 ? r.y + r.h + 10 : y) + 'px'; }

// ---- Father's balloon: always on him. talk: he is speaking; rest: touch to hear it again; fail: no sound came; text: what he said, after the answer
const BARS = '<span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>', AGAIN = '<svg class="again" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.3-5.2" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><path d="M20.4 2.6v6.2h-6.2z" fill="currentColor"/></svg>';
let size = [0, 0];
function speech(state, html = '') { balloon.className = state ? 'on ' + state : ''; if (!state) return; words.innerHTML = { talk: BARS, rest: BARS + AGAIN, fail: '<span class="mute">🔇</span>' + AGAIN, text: html }[state]; size = [balloon.offsetWidth, balloon.offsetHeight]; putBalloon(); }
/** Kept off the room, where the things are: on an upright screen above it, on a wide one in the column to the right of it. The tail points at him from there. */
function putBalloon() {
  if (!balloon.classList.contains('on')) return; const p = room.dadHead(), [w, h] = size, tall = innerHeight > innerWidth * 1.1, S = balloon.style;
  const X = Math.max(8, Math.min(innerWidth - w - 8, tall ? p.x - w * .4 : Math.max(p.x + 36, innerWidth * .63))), Y = tall ? Math.max(66, Math.min(p.y - h - 18, innerHeight * .275 - h)) : Math.max(62, Math.min(p.y - h * .3, 178 - h));
  balloon.dataset.side = tall ? 'over' : 'right'; S.left = X + 'px'; S.top = Y + 'px'; S.setProperty('--tx', Math.max(20, Math.min(w - 20, p.x - X)) + 'px'); S.setProperty('--ty', Math.max(14, Math.min(h - 14, p.y + 12 - Y)) + 'px');
}
async function father(l, live, html = null) {
  if (!html) speech('talk'); const ok = await sound(l, live, () => { room.dadTalk(l.ms); if (html) follow(words, l, live); });
  if (!live()) return ok; room.dadHush(); if (!ok) speech('fail'); else if (!html) speech('rest'); return ok;
}
async function again(live = () => true) {
  const t = turn; if (mode !== 'do' || !t) { if (lastSaid) await sound(lastSaid, live); return; }
  const on = () => live() && turn === t; if (t.phase === 'found') { speech('text', written(t.line)); await father(t.line, on, true); if (on()) t.finish(); } else await father(t.line, on);
}
balloon.addEventListener('click', () => { sfx.tap(); shell.doReplay(); });

// ---- where a touch may land: a button over everything in view, for the keyboard and for the checks; the hand itself is read on the whole stage
const btn = Object.fromEntries(THINGS.map((id) => { const b = el('button'); b.dataset.choice = id; b.setAttribute('aria-label', 'a thing in the room'); b.__tap = () => touch(id); b.addEventListener('click', (e) => { if (!e.detail) touch(id); }); b.hidden = true; hot.append(b); return [id, b]; }));
let due = 0, asked = new Set();
const cue = turnCue({ view: room.view, all: () => THINGS, seenAt: room.visibleAt, onTurn() { turned = true; swipe.classList.remove('on'); shell.touched(); } });
function look() { seen = room.visibleNow(); put(); putBalloon(); cue.update(seen); }
function put() { for (const id of THINGS) { const b = btn[id], on = seen.includes(id) && !finished; b.hidden = !on; if (!on) continue; const r = room.rectOf(id), w = Math.max(56, r.w), h = Math.max(56, r.h); Object.assign(b.style, { left: r.x + r.w / 2 - w / 2 + 'px', top: r.y + r.h / 2 - h / 2 + 'px', width: w + 'px', height: h + 'px', zIndex: r.w * r.h > 14000 ? 1 : 2 }); } }
room.whenTurned((moved) => { putBalloon(); putTag(); if (moved) { clearTimeout(due); due = setTimeout(look, 90); } });
room.hand($('view'), { onTurn() { turned = true; swipe.classList.remove('on'); shell.touched(); }, onTouch(x, y, e) { const id = room.pick(x, y, seen.length ? seen : (look(), seen)); if (id === 'dad') { if (mode === 'do') shell.doReplay(); else room.dadYes(); } else if (id) shell.take(btn[id], () => touch(id), e); else sfx.tick(); } });
label.addEventListener('click', () => { if (up) touch(up); }); // the cue on it says "touch again": the label itself will do too
addEventListener('keydown', (e) => { const k = { a: -.4, A: -.4, d: .4, D: .4 }[e.key]; if (k) { turned = true; room.view.turnTo(room.view.yaw + k); } });

function touch(id) {
  if (finished) return; if (mode === 'explore') return meet(id); const t = turn; if (!t) return;
  if (t.phase === 'ask') { const r = t.res; t.res = null; r?.(id); return; }
  if (performance.now() - t.at < 500) return; // the same tap, still bouncing
  if (id === t.line.id && t.naming) { t.naming(); audio.stop(); } else { sfx.tap(); t.finish(); } // again: straight to the sentence; anywhere else: on to the next
}

// ---- looking around
let exploring = 0, metNow = new Set(), touches = 0, tookTurn = false; const linkAt = {};
async function meet(id) {
  const mine = ++exploring, on = () => mine === exploring && mode === 'explore', second = up === id && sentencesOf(id).length > 0, n = names[id]; audio.stop(); touches++; sfx.pop(); shell.touched();
  if (second) await tell(id, on);
  else {
    untag(); name(id); room.act(id); metNow.add(id); if (!kept.met.includes(id)) { kept.met.push(id); save(); }
    if (n.url) { const ok = await sound(n, on, () => memory.seen(id, true, { kind: 'shown' })); if (!on()) return; if (!ok) label.querySelector('.w').insertAdjacentHTML('afterend', '<span class="mute">🔇</span>'); } else await room.wait(500);
    if (on()) await joined(id, on);
  }
  if (tookTurn || metNow.size < HANDFUL) return; if (!on() && touches < HANDFUL + 4) return;
  await room.wait(1000); if (!tookTurn && mode === 'explore' && (on() || touches >= HANDFUL + 4)) hisTurn();
}
/** One thing's name is inside this one's: the part lights in the label, and in the other thing's own label, over in the room. */
async function joined(id, on) {
  const all = links.filter((l) => l.from === id); if (!all.length) return; const l = all[(linkAt[id] = (linkAt[id] ?? -1) + 1) % all.length], n = names[l.to];
  name(id, l.at); await room.wait(350); if (!on()) return; if (!room.plain(l.to)) { room.view.turnTo(room.yawFor(l.to)); await room.wait(450); if (!on()) return; }
  tag.innerHTML = lit(n.display, [0, 1e3]) + (n.url ? '' : '<span class="mute">🔇</span>'); tagged = l.to; tag.classList.add('on'); putTag(); room.hop(l.to, .8); sfx.pop();
  if (n.url) await sound(n, on, () => memory.seen(l.to, true, { kind: 'shown' })); if (on()) await room.wait(1100);
}
function hisTurn() { tookTurn = true; set('do'); }
let nudges = 0;
function idle() {
  if (finished) return; if (mode === 'do') { if (!turned) showSwipe(); if (nudges++ < 3) shell.doReplay(); return; }
  if (!tookTurn && (metNow.size >= 3 || nudges >= 3)) return hisTurn(); // nobody is touching: he does not wait for ever
  if (!turned) showSwipe(); else { const fresh = seen.filter((id) => !kept.met.includes(id)), l = fresh.length ? fresh : seen; if (l.length) room.hop(l[Math.random() * l.length | 0], .6); } if (nudges++ < 6) shell.armIdle();
}
function showSwipe() { swipe.classList.remove('on'); void swipe.offsetWidth; swipe.classList.add('on'); }

// ---- do what you hear
/** All he could say, best first: requests, then statements, then a bare name. */
function sayable() { const by = (a) => shuffle(lines.filter((l) => l.ask === a)); return [...by('request'), ...by('statement'), ...shuffle(Object.values(names).filter((n) => n.url && !UNASKED.includes(n.id)))]; }
/** What the learning path asks for comes first. No thing twice in a round. The first round is all requests; later ones keep two places for something else. */
function makePlan() {
  const out = [], used = new Set(), all = sayable(), add = (l, most = SLOTS) => { if (l && !used.has(l.id) && out.length < most) { used.add(l.id); out.push(l); } };
  for (const id of shuffle(path.focus)) add(all.find((l) => l.id === id));
  for (const l of all) if (l.ask === 'request') add(l, kept.rounds ? SLOTS - 2 : SLOTS); for (const l of all) if (l.ask !== 'request') add(l); for (const l of all) add(l); return shuffle(out);
}
/** The next thing to ask for: after the first, one that cannot be seen from here if there is one, so the player has to look round the room. */
function next(last, owed) {
  if (turns % 3 && !plan.some((p) => p.id !== last && !seen.includes(p.id)) && !path.active) { // everything planned is in view: change one not yet asked for something that is out of sight
    const i = plan.findLastIndex((p) => !owed.has(p.id)), l = sayable().find((x) => !seen.includes(x.id) && !asked.has(x.id) && x.id !== last); if (i >= 0 && l) plan[i] = l;
  }
  const l = plan.filter((p) => p.id !== last), from = l.length ? l : plan, hidden = from.filter((p) => !seen.includes(p.id)), shown = from.filter((p) => seen.includes(p.id)), pool = turns === 0 && shown.length ? shown : turns % 3 && hidden.length ? hidden : from; const p = pool[0]; plan.splice(plan.indexOf(p), 1); asked.add(p.id); return p;
}

async function play() {
  const mine = ++token, on = () => mine === token; finished = false; turns = stars = 0; let free = 0; asked = new Set(); plan = makePlan(); strip = progressStrip(shell, SLOTS); hide(); let last = null; const owed = new Set();
  audio.preload(plan.map((p) => p.url)); shell.lock(); speech(''); await room.dadStep(true); if (!on()) return; look();
  if (!kept.told) { hint.textContent = 'Father is talking about something in the room. Find it.'; hint.classList.add('on'); }
  while (on() && plan.length && stars < SLOTS && turns - free < MOST) {
    const line = next(last, owed), t = (turn = { line, phase: 'ask', misses: 0, lucky: false, wasHidden: !seen.includes(line.id) }); last = line.id; nudges = 0; hide(); let first = null, done = null;
    // show me first: the ring is on the thing he means, and the stage turns to it if it is out of sight. It earns nothing and comes back without the ring
    const shown = showFirst.ask(line.id, () => (turn === t && t.phase === 'ask' && seen.includes(line.id) ? room.rectOf(line.id) : null)); if (shown) { free++; if (t.wasHidden) room.view.turnTo(room.yawFor(line.id)); }
    for (;;) {
      const answered = new Promise((r) => { t.res = r; }), before = first; first = null; done ??= shell.decision({ options: THINGS.length, by: 'meaning', targets: () => seen.map(room.rectOf) });
      // open from the first moment: whatever he or the room is saying, an answer cuts it short
      shell.prompt(async (live) => { const go = () => live() && on(); if (before) { speech('rest'); await before(go); if (go()) await room.wait(250); } if (go()) await father(line, go); }, { answerable: true, again: !!before });
      const id = await answered; if (!on()) return; const ok = id === line.id;
      if (!ok && up === id && sentencesOf(id).length) { shell.lock(); room.dadHush(); first = (go) => tell(id, go); continue; } // the same wrong thing again: its sentence, as everywhere; not a second miss
      if (!t.misses && !shell.heard()) t.lucky = true; done(ok); done = null; shell.lock(); room.dadHush(); if (ok) break;
      if (++t.misses >= 6) { room.view.turnTo(room.yawFor(line.id)); break; } // enough: it happens by itself, and comes back later
      if (t.misses === 1 && !t.lucky) analytics.miss(); room.shake(id); room.dadNo(); sfx.soft(); name(id); // what was touched is named: that is what it is, and it is not what he said
      first = async (go) => { if (names[id].url) await sound(names[id], go); else await room.wait(500); if (go() && t.misses >= 3) { room.view.turnTo(room.yawFor(line.id)); await room.wait(450); if (go()) room.hop(line.id); } }; // three tries: the stage shows where it is; it earns nothing and comes back
    }
    showFirst.end(t.misses < 6); turns++; const clean = !t.misses && !t.lucky && !shown; if (!kept.told) { kept.told = true; save(); }
    if (line.credit && !t.lucky && !shown) memory.seen(line.id, !t.misses, { kind: 'chosen', choices: THINGS.length }); clean ? sfx.step(stars) : sfx.pop();
    if (clean) { owed.delete(line.id); stars++; strip.add(); } else { owed.add(line.id); plan.splice(Math.min(plan.length, 2), 0, line); } // a missed one comes back, and counts when it is right
    await found(t, on); if (!on()) return; shell.lock();
    if (turns % 3 && stars < SLOTS && seen.length > THINGS.length - 4) { const y = room.view.yaw > 0 ? -.98 : .98; room.view.turnTo(y); seen = room.visibleAt(y); } // everything was in view: the stage swings to a side, so something is out of sight again
  }
  if (on()) end();
}
/** Found: its name, then his whole line again, written in the balloon while the thing does it. Never locked: a touch moves it along. */
async function found(t, on) {
  const { line } = t, n = names[line.id], over = new Promise((r) => { t.finish = r; }); t.phase = 'found'; t.at = performance.now(); name(line.id, null, false); room.dadYes(); room.hop(line.id, .7); speech('rest');
  shell.prompt(async (live) => {
    const go = () => live() && on(); if (line !== n && n.url) { const cut = new Promise((r) => { t.naming = r; }); await Promise.race([sound(n, go), cut]); t.naming = null; } if (!go()) return;
    speech('text', written(line)); room.act(line.id, line.does); const ok = await father(line, go, true); if (!go()) return; await room.wait(ok ? 450 : 1500); if (go()) t.finish();
  }, { answerable: true, again: true });
  await over;
}
async function end() {
  turn = null; finished = true; kept.rounds++; save(); shell.unlock(); put(); hide(); speech(''); shell.clearIdle(); for (const id of shuffle(THINGS)) { room.act(id); await room.wait(60); } room.dadYes(); await room.wait(500);
  finale(`<div style="font-size:52px;line-height:1.2">${'⭐'.repeat(stars) || '🏠'}</div>`, () => { shell.unlock(); play(); }, { score: stars });
}

// ---- which of the two. The button says where it leads
function set(m) {
  showFirst.end(false); mode = m; token++; exploring++; turn = null; finished = false; nudges = 0; tookTurn = true; shell.lock(); audio.stop(); room.dadHush(); hide(); speech(''); hint.classList.remove('on'); swipe.classList.remove('on');
  modeBtn.innerHTML = m === 'do' ? '<i>🔍</i>Look around' : '<i>👂</i>Listen';
  if (m === 'do') play(); else { shell.progressEl.innerHTML = ''; lastSaid = null; room.dadStep(false).then(look); shell.unlock(); look(); }
}
modeBtn.addEventListener('click', () => { if (finished) return; sfx.tap(); set(mode === 'do' ? 'explore' : 'do'); });
modeBtn.innerHTML = '<i>👂</i>Listen';
async function start() {
  await ready; kept.visits++; save(); if (!reducedMotion() && mode === 'explore') { room.view.turnTo(.35); setTimeout(() => { if (!turned) room.view.turnTo(-.3); }, 900); } // one look round, so it is plain that the stage turns
  set(mode); tookTurn = mode === 'do'; started = true; if (mode === 'explore') setTimeout(() => { if (!turned && mode === 'explore') showSwipe(); }, 2600);
}

let started = false; window.__game = { get started() { return started; }, get mode() { return mode; }, get finished() { return finished; }, get stars() { return stars; }, get slots() { return SLOTS; }, get turns() { return turns; }, get want() { return turn?.phase === 'ask' && turn.res ? turn.line.id : null; }, get phase() { return turn?.phase ?? null; }, get line() { return turn?.line.display; }, get kind() { return turn?.line.ask ?? 'name'; }, get hidden() { return turn ? !seen.includes(turn.line.id) : null; }, get wasHidden() { return turn?.wasHidden; }, get heard() { return shell.heard(); }, get seen() { return seen; }, get names() { return names; }, get lines() { return lines; }, get links() { return links; }, get up() { return up; }, get tagged() { return tagged; }, get met() { return kept.met; }, set, room, LOG, STAT: room.STAT };
