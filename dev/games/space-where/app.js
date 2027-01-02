// Where Is It?: a bedroom on a small stage that a finger can turn. What it teaches is place: the recorded sentences that say where a thing is.
// One rule for touching, always: first touch, the thing's name (on the card below); second touch, a sentence (in the brother's balloon, for he is the one who speaks).
//   Look          every thing stands where a recorded sentence says it is; some places are seen only from one side. After a handful, the brother comes in by himself.
//   Put it there  a thing lies on the round mat; he says where it is; the child carries it to one of six marked places, three of them round the right furniture, so knowing the
//                 thing and the furniture is not enough. Carrying: drag it, or touch it and then touch a place. Both work at any time, so the stage can be turned in between.
// Nobody recorded a place word alone, so none is ever played alone: a wrong place is answered with the whole sentence again.
import { createShell, loadContent, audio, sfx, memory, progressStrip, finale, shuffle, setPace, reducedMotion, el, path } from '../engine/engine.js';
import { analytics } from '../engine/analytics.js';
import { recordingOf } from '../engine/recording.js';
import { THINGS, NAMED, UNNAMED, PLACED, TOLD, GROUPS } from './fit.js';
import * as room from './room.js';
import { media } from '../engine/media.js';

setPace(1);
const Q = new URLSearchParams(location.search), KEEP = 'yo-space-where-v1', KIT = new URL('../content/', import.meta.url).href, HANDFUL = 5, SLOTS = 6, MOST = 11, $ = (id) => document.getElementById(id);
const kept = (() => { const d = { visits: 0, rounds: 0, told: false }; try { return { ...d, ...JSON.parse(localStorage.getItem(KEEP) || '{}') }; } catch { return d; } })(), save = () => { try { localStorage.setItem(KEEP, JSON.stringify(kept)); } catch {} };
const label = $('label'), balloon = $('balloon'), words = balloon.querySelector('.in'), modeBtn = $('mode'), turnBtn = $('turn'), ghost = $('ghost'), hot = $('hot'), marksEl = $('marks');
let mode = 'look', names = {}, lines = [], seen = [], strip = null, token = 0, turn = null, started = false, finished = false, turnedOnce = false, stars = 0, turns = 0, lastSaid = null; const LOG = [], RESULTS = [];
const json = async (f) => (await fetch(KIT + f)).json(), low = (s) => s.normalize('NFC').toLowerCase();
const shell = createShell({ onStart: start, replay: again, answerable: true, onIdle: idle }), ready = load();

async function load() {
  const [content, exs, timings] = await Promise.all([loadContent({ props: NAMED }), json('examples.json'), json('timings.json')]), rows = Object.values(content.props), ex = Object.fromEntries(exs.examples.map((e) => [e.id, e]));
  // a thing whose own recording the kit rules out, or that the kit has no row for, still has its written name: shown with a "no sound" mark, never with a stand-in
  for (const w of rows) { const r = await recordingOf(w.id, 'hear', { words: rows }), ok = r && !r.standIn; names[w.id] = { id: w.id, display: w.display, url: ok ? r.url : null, ms: w.durationS * 1000 }; }
  for (const [id, [e, i]] of Object.entries(UNNAMED)) names[id] = { id, display: ex[e].tokens[i].text, url: null };
  lines = [...PLACED, ...TOLD].map((s) => {
    const e = ex[s.ex]; if (!names[s.thing] || !e?.audio || e.captureFault || e.checks?.length || e.releaseOk === false) return null;
    return { ...s, display: e.display, url: media(KIT + e.audio), ms: e.durationS * 1000, tokens: e.tokens.map((t, i) => { const at = timings.sentences[s.ex]?.[i]; return { text: t.text, own: s.mark.includes(i), at: at && at[2] >= timings.cutOff ? at : null }; }) };
  }).filter(Boolean);
  audio.preload([...Object.values(names).map((n) => n.url).filter(Boolean), ...lines.map((l) => l.url)]);
}

// ---- the voice. false: no sound came (the browser holds it back, or the file did not load)
async function sound(l, live = () => true, begun) {
  const { ctx } = audio; if (ctx.state !== 'running') { await Promise.race([ctx.resume().catch(() => {}), room.wait(700)]); if (ctx.state !== 'running') return false; }
  const [buf] = await Promise.race([audio.preload([l.url]), room.wait(5000).then(() => [null])]);
  if (!buf) { l.url = l.url.split('?')[0] + '?again=' + Date.now(); return false; } // the engine keeps a failed download, so the next try needs another address
  if (!live()) return true; LOG.push(l.display); begun?.(); await audio.play(l.url); return true;
}
const BARS = '<span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>', AGAIN = '<svg class="again" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.3-5.2" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><path d="M20.4 2.6v6.2h-6.2z" fill="currentColor"/></svg>', MUTE = '<span class="mute" role="img" aria-label="no sound">🔇</span>';

// ---- the card: names only
let up = null;
const sentencesOf = (id) => { const l = lines.filter((x) => x.thing === id || x.of === id).filter((x) => room.visibleHome(x.thing)); return mode === 'put' ? l.filter((x) => x !== turn?.line) : l; };
function name(id) { up = id; const more = (turn && id === turn.line.thing) || sentencesOf(id).length > 0; label.innerHTML = `<span class="w">${names[id].display}</span>${names[id].url ? BARS : MUTE}${more ? '<span class="more" aria-hidden="true"><i>👆</i><b></b><b></b><b></b></span>' : ''}`; label.className = 'on'; }
const hide = () => { up = null; label.className = ''; };
async function sayName(id, live) { const n = names[id]; if (!n.url) return room.wait(700); label.classList.add('talk'); const ok = await sound(n, live, () => memory.seen(id, true, { kind: 'shown' })); if (up === id) { label.classList.remove('talk'); if (!ok) label.querySelector('.bars')?.replaceWith(Object.assign(document.createElement('span'), { className: 'mute', textContent: '🔇' })); } }

// ---- his balloon: always on him. talk: he is speaking; rest: touch to hear it again; fail: no sound came; text: his words, with the place word lit
const written = (l) => { let s = l.display, out = ''; l.tokens.forEach((t, i) => { const k = s.indexOf(t.text); if (k < 0) return; out += s.slice(0, k) + `<span data-i="${i}"${t.own ? ' class="own"' : ''}>${t.text}</span>`; s = s.slice(k + t.text.length); }); return out + s; };
function follow(l, live) { const t0 = performance.now(), step = () => { const t = (performance.now() - t0) / 1000, go = live() && t * 1000 < l.ms; l.tokens.forEach((k, i) => words.querySelector(`[data-i="${i}"]`)?.classList.toggle('now', go && !!k.at && t >= k.at[0] && t < k.at[1])); if (go) requestAnimationFrame(step); }; step(); }
const TASK = '<span class="en" lang="en">Listen, then put it there.</span>'; let box = [0, 0];
function speech(state, l = null) { balloon.className = state ? 'on ' + state : ''; if (!state) return; const en = turn?.first && state !== 'text' ? TASK : ''; words.innerHTML = { talk: BARS, rest: BARS + AGAIN, fail: MUTE + AGAIN, text: l && `<span>${written(l)}</span>${BARS}`, task: TASK }[state] + (state === 'task' ? '' : en); balloon.classList.toggle('tall', !!en); balloon.style.left = '0'; box = [balloon.offsetWidth, balloon.offsetHeight]; putBalloon(); }
/** Kept off the room, where the places are: on an upright screen above it, on a wide one to the right of it. The tail points at him and stops short: a long one would lie across the places. */
const TAIL = 44;
function putBalloon() {
  if (!balloon.classList.contains('on')) return; const p = room.broHead(), [w, h] = box, desk = innerWidth >= 1000 && innerHeight >= 640, tall = desk || innerHeight > innerWidth * 1.1, side = tall ? 'over' : 'right'; // a computer has room above the walls: there it hangs over his head, clear of the row of stars
  const X = Math.max(8, Math.min(innerWidth - w - 8, desk ? p.x - w * (w > 200 ? .3 : .5) : tall ? p.x - w * .6 : Math.max(p.x + 34, innerWidth * .62))), Y = desk ? Math.max(Math.abs(X + w / 2 - innerWidth / 2) < w / 2 + 150 ? 66 : 12, innerHeight * .165 - h) : tall ? Math.max(66, Math.min(p.y - h - 18, innerHeight * .275 - h)) : Math.max(62, Math.min(p.y - h * .5, 178 - h)), S = balloon.style;
  balloon.dataset.side = side; S.left = X + 'px'; S.top = Y + 'px'; S.setProperty('--tx', Math.max(20, Math.min(w - 20, p.x - X)) + 'px'); S.setProperty('--ty', Math.max(16, Math.min(h - 16, p.y + 14 - Y)) + 'px'); S.setProperty('--drop', (tall ? 0 : Math.max(0, Math.min(24, p.y + 30 - Y - h))) + 'px'); S.setProperty('--reach', Math.max(14, Math.min(desk ? 110 : TAIL, tall ? p.y - 6 - Y - h : X - p.x - 18)) + 'px');
}
/** He says a line. open: his words are written while he says them; otherwise only the sound mark. */
async function brother(l, live, open, begun) { lastSaid = l; speech(open ? 'text' : 'talk', l); const ok = await sound(l, live, () => { balloon.classList.add('saying'); room.broTalk(l.ms); if (open) follow(l, live); begun?.(); }); if (!live()) return ok; balloon.classList.remove('saying'); room.broHush(); if (!ok) speech('fail'); else if (!open) speech('rest'); return ok; }
const ask = (t) => (live) => brother(t.line, live, false, () => { t.said ||= performance.now(); });
async function again(live = () => true) { const t = turn; if (t?.phase === 'ask') return ask(t)(() => live() && turn === t); if (t) return brother(t.line, () => live() && turn === t, true); if (up) return sayName(up, live); if (lastSaid) return brother(lastSaid, live, true); const id = seen.find((x) => names[x].url); if (id) point(id, 'tap'); }
balloon.addEventListener('click', () => { sfx.tap(); shell.doReplay(); });

// ---- the places a thing can go
const markEl = {}; let marksOn = false, near = null;
function setMarks(on) { marksOn = on; near = null; marksEl.innerHTML = ''; for (const k of Object.keys(markEl)) delete markEl[k]; if (on) for (const s of turn.choices) { const b = el('button', 'mark'); b.dataset.choice = s; b.setAttribute('aria-label', 'a place'); b.__tap = () => drop(s); b.addEventListener('click', (e) => { if (!e.detail) drop(s); }); marksEl.append(b); markEl[s] = b; } putMarks(); }
function putMarks() { let hidden = 0; if (marksOn && turn) for (const s of turn.choices) { const at = room.slotAt(s, turn.line.thing), b = markEl[s]; if (!b) continue; b.hidden = !at.seen; hidden += !at.seen; b.style.left = at.x + 'px'; b.style.top = at.y + 'px'; b.at = at; } turnBtn.classList.toggle('call', hidden > 0); }
const nearest = (x, y, r) => { let best = null, d = r; for (const [s, b] of Object.entries(markEl)) if (!b.hidden) { const q = Math.hypot(b.at.x - x, b.at.y - y); if (q < d) { d = q; best = s; } } return best; };
function drop(s) { const t = turn; if (t?.phase !== 'ask' || !t.res) return; const r = t.res; t.res = null; r(s); }
const loose = () => (turn?.phase === 'ask' && turn.res && !shell.locked ? turn.line.thing : null);

// ---- touching
const btn = Object.fromEntries(THINGS.map((id) => { const b = el('button'); b.dataset.thing = id; b.tabIndex = -1; b.setAttribute('aria-label', 'a thing in the room'); b.addEventListener('click', (e) => { if (!e.detail) touch(id); }); b.hidden = true; hot.append(b); return [id, b]; }));
let due = 0; function look() { seen = room.visibleNow(); for (const id of THINGS) { const b = btn[id], on = seen.includes(id) && !finished; b.hidden = !on; if (!on) continue; if (mode === 'look') { b.dataset.choice = id; b.tabIndex = 0; } else { delete b.dataset.choice; b.tabIndex = -1; } const r = room.rectOf(id), w = Math.max(44, r.w), h = Math.max(44, r.h); Object.assign(b.style, { left: r.x + r.w / 2 - w / 2 + 'px', top: r.y + r.h / 2 - h / 2 + 'px', width: w + 'px', height: h + 'px' }); } }
room.whenTurned((moved) => { putBalloon(); if (moved) { putMarks(); clearTimeout(due); due = setTimeout(look, 90); } });
room.hand($('view'), {
  grab(x, y) { const id = loose(); if (!id) return null; const r = room.rectOf(id), d = Math.hypot(Math.max(r.x - x, 0, x - r.x - r.w), Math.max(r.y - y, 0, y - r.y - r.h)); return d < 22 ? id : null; },
  onTurn() { turnedOnce = true; ghost.className = ''; shell.touched(); },
  onCarry(x, y) { if (!marksOn) { ghost.className = ''; hide(); sfx.pop(); setMarks(true); } const n = nearest(x, y, 62); if (n !== near) { markEl[near]?.classList.remove('near'); markEl[n]?.classList.add('near'); near = n; if (n) sfx.tick(); } shell.touched(); },
  onDrop(id, x, y, ok) { const s = ok && marksOn ? nearest(x, y, 62) : null; markEl[near]?.classList.remove('near'); near = null; if (turn?.phase !== 'ask' || turn.line.thing !== id) return; if (s) drop(s); else room.goTo(id, room.MAT, 300).then(look); },
  // from some sides a place looks close to the waiting thing: whichever is nearer the finger is meant
  onTouch(x, y) { const s = marksOn && nearest(x, y, 30); if (s && loose()) { const r = room.rectOf(loose()), own = Math.hypot(r.x + r.w / 2 - x, r.y + r.h / 2 - y), at = markEl[s].at; if (Math.hypot(at.x - x, at.y - y) <= own) return drop(s); return touch(loose()); } const id = room.pick(x, y, seen.length ? seen : (look(), seen)); if (id === 'bro') { sfx.tap(); if (mode === 'look') set('put'); else shell.doReplay(); } else if (id) touch(id); else sfx.tick(); },
});
label.addEventListener('click', () => { if (up) touch(up); });
turnBtn.addEventListener('click', () => { if (finished) return; sfx.tap(); turnedOnce = true; ghost.className = ''; shell.touched(); if (marksOn) { const hid = turn.choices.filter((s) => markEl[s].hidden); if (hid.length) return room.view.turnTo(room.yawForSlots(shuffle(hid), turn.line.thing)); } const y = room.view.to; room.view.turnTo(y > .6 ? -.95 : y < -.6 ? 0 : .95); });
addEventListener('keydown', (e) => { const k = { a: -.4, A: -.4, d: .4, D: .4 }[e.key]; if (k) room.view.turnTo(room.view.to + k); });

const OPENING = -.3; // from here every place that is ever asked for can be seen, if only its edge: a turn that would start with a hidden place starts from here
let doing = 0, touched = new Set(), touches = 0, lastTold = {};
/** The one rule. First touch: the name. The same thing again: a sentence. */
async function touch(id) {
  if (finished) return; const t = turn; if (t?.phase === 'found') return t.finish(); if (t && (t.phase !== 'ask' || !t.res)) return; ghost.className = ''; nudges = 0;
  const mine = ++doing, own = mode, second = up === id, own_ = t && id === t.line.thing; sfx.pop(); if (own_ && !marksOn) setMarks(true); if (!own_ || !second) room.act(id);
  const on = () => mine === doing && mode === own && turn === t;
  const say = async (live) => {
    const go = () => live() && on(); if (!second || !(own_ || sentencesOf(id).length)) { if (!t) speech(''); name(id); await sayName(id, go); return; }
    if (own_) return ask(t)(go); const all = sentencesOf(id), l = all[(lastTold[id] = (lastTold[id] ?? -1) + 1) % all.length]; if (l.thing !== id) room.hop(l.thing); await brother(l, go, true); if (go()) await room.wait(900); if (go() && t) speech('rest');
  };
  shell.lock(); room.broHush(); const p = shell.prompt(say, { answerable: true, again: true }); if (mode !== 'look') return p;
  touched.add(id); touches++; await p; if (touched.size >= HANDFUL && (on() || touches > HANDFUL + 4)) { await room.wait(900); if (mode === 'look' && (on() || touches > HANDFUL + 4)) set('put'); }
}
let nudges = 0;
function point(id, how) { const r = room.rectOf(id); ghost.style.left = r.x + r.w / 2 + 'px'; ghost.style.top = r.y + r.h / 2 + 'px'; ghost.className = ''; void ghost.offsetWidth; ghost.className = how; }
function idle() {
  if (finished || !started) return; nudges++; if (mode === 'put') { if (loose() && nudges < 5) { if (!marksOn || nudges > 1) point(turn.line.thing, 'carry'); shell.doReplay(); } return; }
  if (nudges >= 3 || touched.size >= 3) return set('put'); // nobody is touching: he does not wait for ever
  if (!turnedOnce && nudges === 2) turnBtn.classList.add('call'); const l = seen.filter((id) => !touched.has(id)); if (l.length) point(l.find((x) => names[x].url) ?? l[0], 'tap'); shell.armIdle();
}

// ---- put it there
/** Six turns: two "on", two "beside", one "under", one "behind", so always choosing one of them earns no more than guessing does. */
function makePlan() {
  const by = (r) => shuffle(lines.filter((l) => l.rel === r && !(l.of === 'tabili_table' && !room.visibleHome(l.thing)))), f = path.focus ?? [], want = (l) => [...l].sort((a, b) => f.includes(b.thing) - f.includes(a.thing)), on = want(by('on')), one = on[0], two = on.find((l) => l.of !== one.of), under = want(by('under'));
  const p = shuffle([one, two, ...by('beside').slice(0, 2), under[0], by('behind')[0]].filter(Boolean)), i = p.findIndex((l) => !['bed_under', 'door_behind'].includes(l.at)); p.unshift(...p.splice(i, 1)); return p; // the first can be seen without turning
}
/** Its own furniture's three places and those of one other piece, never one so close by that the marks would touch. */
function choicesFor(l) { const mine = GROUPS[l.of], others = Object.keys(GROUPS).filter((g) => g !== l.of && !GROUPS[g].some((s) => mine.includes(s)) && !(l.of === 'awo_plate' && g === 'tabili_table') && !(l.of === 'tabili_table' && g === 'awo_plate') && !(l.of === 'tree' && g === 'ibusun_bed') && !(l.of === 'ibusun_bed' && g === 'tree')); return [...mine, ...GROUPS[others[Math.random() * others.length | 0]]]; }
async function play() {
  const mine = ++token, on = () => mine === token; finished = false; turns = stars = 0; RESULTS.length = 0; const plan = makePlan(); strip = progressStrip(shell, SLOTS); hide(); shell.lock(); audio.preload(plan.map((l) => l.url));
  const first = !kept.told; turn = null; await Promise.all([room.broStep(true), ...plan.map((l, i) => room.wait(i * 60).then(() => room.vanish(l.thing)))]); if (!on()) return; if (first) { speech('task'); room.broYes(); await room.wait(1700); if (!on()) return; }
  while (on() && plan.length && stars < SLOTS && turns < MOST) {
    const line = plan.shift(), t = (turn = { line, phase: 'ask', first: first && !turns, misses: 0, lucky: false, choices: choicesFor(line), res: null, said: 0 }); nudges = 0; hide(); setMarks(false); if (t.choices.some((s) => !room.slotAt(s, line.thing).seen)) room.view.turnTo(OPENING); await room.appear(line.thing); if (!on()) return; look(); let before = null;
    for (;;) {
      const answered = new Promise((r) => { t.res = r; }), done = shell.decision({ options: t.choices.length, by: 'meaning', targets: () => t.choices.map((s) => room.slotAt(s, line.thing)).filter((a) => a.seen).map((a) => ({ x: a.x - 48, y: a.y - 48, w: 96, h: 96 })) });
      const b4 = before; shell.prompt(async (live) => { const go = () => live() && on(); if (b4) await b4(go); if (go()) await ask(t)(go); }, { answerable: true, again: !!b4 });
      if (t.first && !b4) room.wait(line.ms + 900).then(() => { if (turn === t && !marksOn && t.res) point(line.thing, 'carry'); });
      const s = await answered; if (!on()) return; const ok = s === line.at, shown = t.misses >= 3; doing++; ghost.className = ''; if (!t.misses && (!t.said || performance.now() - t.said < 450)) t.lucky = true;
      if (!t.misses) RESULTS.push({ line: line.display, rel: line.rel, put: s, right: ok, furniture: GROUPS[line.of].includes(s), lucky: t.lucky }); done(ok); shell.lock(); room.broHush(); speech('rest'); hide(); await room.goTo(line.thing, s); if (!on()) return; if (ok) { t.shown = shown; break; }
      if (!t.misses && !t.lucky) { analytics.miss(); credit(line, s); } t.misses++; room.broNo(); sfx.soft(); await room.wait(260); if (!on()) return; await room.goTo(line.thing, room.MAT, 420); if (!on()) return; if (t.misses === 3) { t.choices = [line.at]; setMarks(true); } // enough: only the right place is left, and it earns nothing
      before = async (go) => { if (t.misses >= 3 && markEl[line.at]?.hidden) room.view.turnTo(room.yawForSlots([line.at], line.thing)); if (go()) await room.wait(120); };
    }
    turns++; if (!kept.told) { kept.told = true; save(); } const clean = !t.misses && !t.lucky; if (clean) credit(line, line.at);
    if (clean) { stars++; strip.add(); sfx.step(stars); } else { sfx.pop(); plan.splice(Math.min(plan.length, 2), 0, line); } // a missed one comes back, and counts when it is right
    await found(t, on); if (!on()) return; if (plan.includes(line)) await room.vanish(line.thing);
  }
  if (on()) end();
}
/** Which furniture was a choice of two. The thing itself was handed over, so it was only shown. The place words have no row in the kit to credit: RESULTS keeps them for the checks. */
function credit(line, s) { memory.seen(line.thing, true, { kind: 'shown' }); if (names[line.of]?.url) memory.seen(line.of, GROUPS[line.of].includes(s), { kind: 'chosen', choices: 2 }); }
/** Right: it settles with a small flourish, and what he said is written in his balloon, the place word lit. A touch moves on. */
async function found(t, on) {
  t.phase = 'found'; setMarks(false); room.broYes(); room.hop(t.line.thing, .7); flourish(t.line.at); look(); const over = new Promise((r) => { t.finish = r; });
  shell.prompt(async (live) => { const go = () => live() && on(); await room.wait(300); if (!go()) return; const ok = await brother(t.line, go, true); if (!go()) return; await room.wait(ok ? 700 : 1800); if (go()) t.finish(); }, { answerable: true, again: true }); await over; if (on()) { shell.lock(); speech(''); }
}
function flourish(s) { if (reducedMotion()) return; const at = room.slotAt(s); for (let i = 0; i < 9; i++) { const d = el('i', 'fleck'), a = i / 9 * 6.283; d.style.cssText = `left:${at.x}px;top:${at.y}px;--x:${Math.cos(a) * 46}px;--y:${Math.sin(a) * 40 - 10}px;background:${['#dba02c', '#a33a2a', '#27609c'][i % 3]}`; marksEl.append(d); setTimeout(() => d.remove(), 700); } }
async function end() { turn = null; finished = true; kept.rounds++; save(); shell.unlock(); shell.clearIdle(); hide(); speech(''); look(); room.broYes(); for (const id of shuffle(seen)) { room.act(id); await room.wait(50); } await room.wait(500); finale(`<div style="font-size:52px;line-height:1.2">${'⭐'.repeat(stars) || '🏠'}</div>`, () => { shell.unlock(); set('put'); }, { score: stars }); }

function set(m) {
  mode = m; token++; doing++; turn = null; finished = false; nudges = 0; shell.lock(); audio.stop(); room.letGo(); room.broHush(); hide(); speech(''); setMarks(false); ghost.className = ''; modeBtn.hidden = m === 'look'; tidy(m === 'put'); // which of the table things are out changes with every round
  if (m === 'put') play(); else { shell.progressEl.innerHTML = ''; lastSaid = null; touched = new Set(); touches = 0; room.broStep(false).then(look); shell.unlock(); look(); }
}
/** Everything where its sentence says. Two of the three things that belong on the table are out at a time. */
function tidy(next) { const T3 = ['aso_cloth', 'ero_asoromagbesi_radio', 'kokoro_key'], k = kept.visits + kept.rounds; void next; THINGS.forEach((id) => { room.stand(id); room.show(id, true); }); room.show(T3[k % 3], false); room.stand(T3[(k + 1) % 3], [.62, .505, 1.12]); room.home(T3[k % 3], false); room.home(T3[(k + 1) % 3], true); room.home(T3[(k + 2) % 3], true); }
modeBtn.addEventListener('click', () => { if (finished) return; sfx.tap(); set('look'); });
async function start() { await ready; kept.visits++; save(); tidy(); started = true; const want = Q.get('mode') === 'put' ? 'put' : 'look'; if (want === 'look' && !reducedMotion()) { room.view.turnTo(.3); setTimeout(() => { if (!turnedOnce && mode === 'look') room.view.turnTo(-.25); }, 900); } set(want); }

window.__game = { get started() { return started; }, get mode() { return mode; }, get finished() { return finished; }, get stars() { return stars; }, get slots() { return SLOTS; }, get turns() { return turns; }, get turn() { return turn; }, get asking() { return loose() && turn; }, get seen() { return seen; }, get names() { return names; }, get lines() { return lines; }, get up() { return up; }, get marks() { return Object.fromEntries(Object.entries(markEl).filter(([, b]) => !b.hidden).map(([s, b]) => [s, b.at])); }, sentencesOf, GROUPS, set, room, LOG, RESULTS, STAT: room.STAT };
