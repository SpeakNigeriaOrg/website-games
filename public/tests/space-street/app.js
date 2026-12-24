// The Street: a child on a veranda watches a street go by, and an elder beside them watches too.
// One rule for touching, always: the first touch of a thing stops it and gives its word; touching it again while its label is up gives a whole recorded sentence about it.
//   Watch   nothing is asked. Recorded as "shown", never as known. After a handful of things the elder turns round and says what comes next, in one line.
//   Look!   the elder says a word or a sentence about something on the street or about to come by; the child touches it. The words are written in the
//           balloon only after the answer. Something that has gone by comes round again, and letting it go costs nothing.
// What counts: a first answer made after the recording had begun to be heard, out of everything on the street. A missed one comes back.
import { createShell, loadContent, audio, sfx, memory, progressStrip, finale, shuffle, path, setPace, reducedMotion, el } from '../engine/engine.js';
import { analytics } from '../engine/analytics.js';
import { recordingOf } from '../engine/recording.js';
import { turnCue } from '../engine/turncue.js';
import { THINGS, SENTENCES } from './fit.js';
import * as street from './street.js';
import { media } from '../engine/media.js';

setPace(1);
const Q = new URLSearchParams(location.search), KEEP = 'yo-space-street-v1', KIT = new URL('../content/', import.meta.url).href, HANDFUL = 4, KEYS = THINGS.map((t) => t.key);
const kept = (() => { const d = { visits: 0, met: [], told: false, rounds: 0 }; try { return { ...d, ...JSON.parse(localStorage.getItem(KEEP) || '{}') }; } catch { return d; } })(), save = () => { try { localStorage.setItem(KEEP, JSON.stringify(kept)); } catch {} };
const SLOTS = path.pickLevel([4, 5, 6]), MOST = SLOTS + 5, $ = (id) => document.getElementById(id), label = $('label'), hint = $('hint'), balloon = $('balloon'), words = balloon.querySelector('.in'), modeBtn = $('mode'), swipe = $('swipe'), hot = $('hot');
let mode = path.active || Q.get('mode') === 'look' ? 'look' : 'watch', names = {}, lines = [], strip = null, token = 0, seen = [], turn = null, lastSaid = null, turned = false, finished = false, turns = 0, stars = 0, plan = [], started = false; const LOG = [];

const json = async (f) => (await fetch(KIT + f)).json(), low = (s) => s.normalize('NFC').toLowerCase();
const shell = createShell({ onStart: start, replay: again, answerable: true, onIdle: idle });
const ready = load();
async function load() {
  const ids = [...new Set(THINGS.map((t) => t.word))], [content, exs, timings] = await Promise.all([loadContent({ props: ids }), json('examples.json'), json('timings.json'), document.fonts.load('700 46px Andika', 'ẸỌ')]), rows = Object.values(content.props), row = Object.fromEntries(rows.map((w) => [w.id, w]));
  for (const t of THINGS) { const w = row[t.word], r = w && await recordingOf(t.word, 'hear', { words: rows }); if (r && !r.standIn) names[t.key] = { id: t.key, name: true, proves: t.word, bare: t.bare, display: w.display, url: r.url, ms: w.durationS * 1000 }; }
  const ex = Object.fromEntries(exs.examples.map((e) => [e.id, e]));
  lines = SENTENCES.map((s) => {
    const e = ex[s.ex], n = names[s.thing]; if (!n || !e?.audio || e.captureFault || e.checks?.length || e.releaseOk === false) return null;
    const own = low(row[s.proves]?.display ?? n.display).split(' ');
    return { id: s.thing, proves: s.proves ?? null, display: e.display, url: media(KIT + e.audio), ms: e.durationS * 1000, tokens: e.tokens.map((t, i) => { const at = timings.sentences[s.ex]?.[i]; return { text: t.text, own: own.includes(low(t.text)), at: at && at[2] >= timings.cutOff ? at : null }; }) };
  }).filter(Boolean);
  await street.build(row); audio.preload(Object.values(names).map((n) => n.url));
}

// ---- the voice. false: no sound came (the browser holds it back, or the file did not load)
async function sound(l, live = () => true, begun) {
  const { ctx } = audio; if (ctx.state !== 'running') { await Promise.race([ctx.resume().catch(() => {}), street.wait(700)]); if (ctx.state !== 'running') return false; }
  const [buf] = await Promise.race([audio.preload([l.url]), street.wait(5000).then(() => [null])]);
  if (!buf) { l.url = l.url.split('?')[0] + '?again=' + Date.now(); return false; } // the engine keeps a failed download, so the next try needs another address
  if (!live()) return true; lastSaid = l; LOG.push(l.display); begun?.(); await audio.play(l.url); return true;
}

// ---- words on the screen
let up = null; // the thing whose label is up; it stands still for as long as that is so
const sentencesOf = (id) => lines.filter((l) => l.id === id), muted = '<span class="mute" role="img" aria-label="no sound came">🔇</span>';
function name(id, cue = true) {
  const n = names[id], more = cue && sentencesOf(id).length > 0; if (up !== id) street.free(); up = id; street.hold(id, true); hint.classList.remove('on');
  label.innerHTML = `<span class="w">${n.display}</span>${more ? '<span class="more" aria-hidden="true"><i>👆</i><b></b><b></b><b></b></span>' : ''}`; label.className = 'on' + (more ? ' touch' : ''); label.setAttribute('role', more ? 'button' : 'note');
}
const hide = () => { up = null; label.className = ''; street.free(); };
const written = (l) => { let s = l.display, out = ''; if (!l.tokens) return `<span class="own">${s}</span>`; l.tokens.forEach((t, i) => { const k = s.indexOf(t.text); if (k < 0) return; out += s.slice(0, k) + `<span data-i="${i}"${t.own ? ' class="own"' : ''}>${t.text}</span>`; s = s.slice(k + t.text.length); }); return out + s; };
/** Lights each word as it is said, where the kit is sure enough of the times. */
function follow(node, l, live) { if (!l.tokens) return; const t0 = performance.now(), step = () => { const t = (performance.now() - t0) / 1000, go = live() && t * 1000 < l.ms; l.tokens.forEach((k, i) => node.querySelector(`[data-i="${i}"]`)?.classList.toggle('now', go && !!k.at && t >= k.at[0] && t < k.at[1])); if (go) requestAnimationFrame(step); }; step(); }
const told = {};
/** Second touch: a whole sentence about the thing, written and said; then its word again. */
async function tell(id, live) {
  const all = sentencesOf(id), l = all[(told[id] = (told[id] ?? -1) + 1) % all.length]; up = id; street.hold(id, true); label.innerHTML = `<span class="w">${written(l)}</span>`; label.className = 'on long touch'; street.hop(id, .6);
  const ok = await sound(l, live, () => follow(label, l, live)); if (!live()) return; if (!ok) label.insertAdjacentHTML('beforeend', muted); await street.wait(ok ? 900 : 2200); if (live()) name(id);
}

// ---- the elder's balloon: always on them. talk: speaking; rest: touch to hear it again; fail: no sound came; text: what was said, after the answer; en: the one line in English
const BARS = '<span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>', AGAIN = '<svg class="again" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.3-5.2" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><path d="M20.4 2.6v6.2h-6.2z" fill="currentColor"/></svg>';
let size = [0, 0];
function speech(state, html = '') { balloon.className = state ? 'on ' + state : ''; balloon.lang = state === 'en' ? 'en' : 'yo'; if (!state) return; words.innerHTML = { talk: BARS, rest: BARS + AGAIN, fail: muted + AGAIN, text: html, en: html }[state]; size = [balloon.offsetWidth, balloon.offsetHeight]; putBalloon(); }
/** On the boards of the veranda beside the elder, below the street: nothing that is asked for ever stands there. */
function putBalloon() {
  if (!balloon.classList.contains('on')) return; const p = street.elderHead(), [w, h] = size, tall = innerHeight > innerWidth * 1.1, X = Math.max(8, Math.min(innerWidth - w - 8, p.x + (tall ? 38 : 46))), Y = innerHeight - h - (tall ? 186 : 10);
  balloon.dataset.side = 'right'; balloon.style.left = X + 'px'; balloon.style.top = Y + 'px'; balloon.style.setProperty('--ty', Math.max(16, Math.min(h - 16, p.y + 14 - Y)) + 'px');
}
async function say(l, live, html = null) {
  if (!html) speech('talk'); const ok = await sound(l, live, () => { street.elderTalk(l.ms); if (html) follow(words, l, live); });
  if (!live()) return ok; street.elderHush(); if (!ok) speech('fail'); else if (!html) speech('rest'); return ok;
}
async function again(live = () => true) {
  const t = turn; if (mode !== 'look' || !t) { if (lastSaid) await sound(lastSaid, live); return; }
  const on = () => live() && turn === t; if (t.phase === 'found') { speech('text', written(t.line)); await say(t.line, on, true); if (on()) t.finish(); } else await say(t.line, on);
}
balloon.addEventListener('click', () => { if (balloon.classList.contains('en')) return; sfx.tap(); shell.doReplay(); });

// ---- where a touch may land: a button over everything in view, for the keyboard and for the checks; the hand itself is read on the whole picture
const btn = Object.fromEntries(KEYS.map((id) => { const b = el('button'); b.dataset.choice = id; b.setAttribute('aria-label', 'something on the street'); b.__tap = () => touch(id); b.addEventListener('click', (e) => { if (!e.detail) touch(id); }); b.hidden = true; hot.append(b); return [id, b]; }));
let lookAt = 0, asked = new Set();
const cue = turnCue({ view: street.view, all: () => KEYS.filter((id) => names[id]), where: (id) => street.yawAt(street.placeOf(id)), flip: true, onTurn() { turned = true; swipe.classList.remove('on'); shell.touched(); } });
function look() { seen = street.visibleNow().filter((id) => names[id]); put(); cue.update(seen); }
function put() { for (const id of KEYS) { const b = btn[id], on = seen.includes(id) && !finished; if (b.hidden === on) b.hidden = !on; if (!on) continue; const z = street.zoneOf(id); b.style.cssText = `width:${z.w.toFixed()}px;height:${z.h.toFixed()}px;transform:translate(${z.x.toFixed()}px,${z.y.toFixed()}px);left:0;top:0;z-index:${z.w * z.h > 24000 ? 1 : 2}`; } }
street.eachFrame((t) => { putBalloon(); if (t - lookAt > 160) { lookAt = t; look(); } });
street.hand($('view'), { onTurn() { turned = true; swipe.classList.remove('on'); shell.touched(); }, onDown(x, y) { look(); return street.pick(x, y, seen); }, onTouch(id, e) { if (id === 'elder') { if (mode === 'look') shell.doReplay(); else elderTurn(); } else if (id && names[id]) shell.take(btn[id], () => touch(id), e); else { sfx.tick(); if (mode === 'watch') { exploring++; hide(); } } } });
label.addEventListener('click', () => { if (up) touch(up); }); // the cue on it says "touch again": the label itself will do too
addEventListener('keydown', (e) => { const k = { a: .25, A: .25, d: -.25, D: -.25 }[e.key]; if (k) { turned = true; street.view.turnTo(street.view.yaw + k); } });

function touch(id) {
  if (finished || !started) return; if (mode === 'watch') return meet(id); const t = turn; if (!t) return;
  if (t.phase === 'ask') { const r = t.res; t.res = null; r?.(id); return; }
  if (performance.now() - t.at < 500) return; // the same tap, still bouncing
  if (id === t.line.id && t.naming) { t.naming(); audio.stop(); } else { sfx.tap(); t.finish(); } // again: straight to the sentence; anywhere else: on to the next
}

// ---- Watch
let exploring = 0, touches = 0, tookTurn = false, nudges = 0; const metNow = new Set();
async function meet(id) {
  const mine = ++exploring, on = () => mine === exploring && mode === 'watch', second = up === id && sentencesOf(id).length > 0, n = names[id]; audio.stop(); touches++; sfx.pop(); shell.touched();
  if (second) await tell(id, on);
  else { name(id); street.hop(id); metNow.add(id); if (!kept.met.includes(id)) { kept.met.push(id); save(); } const ok = await sound(n, on, () => memory.seen(n.proves, true, { kind: 'shown' })); if (on() && !ok) label.querySelector('.w').insertAdjacentHTML('afterend', muted); }
  if (on()) { await street.wait(second ? 3000 : 5200); if (on()) hide(); } // time to touch it again; then it goes on its way
  if (tookTurn || metNow.size < HANDFUL || (!on() && touches < HANDFUL + 5)) return; elderTurn();
}
function elderTurn() { if (tookTurn && mode === 'look') return; tookTurn = true; set('look'); }
function idle() {
  if (finished) return; if (mode === 'look') { if (!turned && !(nudges % 2)) showSwipe(); if (nudges++ < 9) shell.doReplay(); return; }
  if (!tookTurn && nudges >= 4) return elderTurn(); // nobody is touching: the elder does not wait for ever
  if (!turned && nudges % 2) showSwipe(); else if (seen.length) { const fresh = seen.filter((id) => !kept.met.includes(id)), l = fresh.length ? fresh : seen; street.hop(l[Math.random() * l.length | 0], .6); } if (nudges++ < 9) shell.armIdle();
}
function showSwipe() { swipe.classList.remove('on'); void swipe.offsetWidth; swipe.classList.add('on'); }

// ---- Look!
/** A round: things that go by and things that stay, whole sentences and single words; always one of the two dogs, and only a sentence can say which. */
function makePlan() {
  const out = [], used = new Set(), add = (l) => { if (l && !used.has(l.id) && out.length < SLOTS) { used.add(l.id); out.push(l); } }, from = (keys, bare) => shuffle(keys).map((k) => { const s = shuffle(sentencesOf(k)), n = names[k]; return bare && n?.bare ? n : s[0] ?? (n?.bare ? n : null); }).find((l) => l && !used.has(l.id));
  for (const id of shuffle(path.focus)) add(shuffle(lines).find((l) => l.proves === id) ?? Object.values(names).find((n) => n.bare && n.proves === id));
  add(from(['dozer', 'barker'])); add(from(['bike', 'okada', 'fire'], true)); add(from(['runner', 'player', 'caller', 'farmer', 'sitter'])); add(from(['car', 'pickup', 'fire', 'okada', 'bike'])); add(from(['bird', 'hen', 'runner', 'player'], true)); add(from(['food', 'cloth', 'shoes', 'house']));
  return shuffle(out);
}
/** What to say next: of what is left, something in view or soon to be; every other time something that needs a turn of the head, or a short wait. */
function next(last) {
  const l = plan.filter((p) => p.id !== last), from = l.length ? l : plan, t = new Map(from.map((p) => [p, street.eta(p.id)])), want = turns % 2 ? 3 : 0, p = [...from].sort((a, b) => Math.abs(t.get(a) - want) - Math.abs(t.get(b) - want))[0]; plan.splice(plan.indexOf(p), 1); asked.add(p.id); return p;
}
async function play() {
  const mine = ++token, on = () => mine === token; finished = false; turns = stars = 0; asked = new Set(); plan = makePlan(); strip = progressStrip(shell, SLOTS); hide(); let last = null; const owed = new Set();
  audio.preload(plan.map((p) => p.url)); shell.lock(); speech(''); await street.elderTurn(true); if (!on()) return; look();
  if (!kept.told) { speech('en', 'Look! Touch what I talk about.'); street.elderYes(); await street.wait(2600); if (!on()) return; hint.textContent = 'Listen, then touch it when you see it.'; hint.classList.add('on'); }
  while (on() && plan.length && stars < SLOTS && turns < MOST) {
    const line = next(last), t = (turn = { line, phase: 'ask', misses: 0, lucky: false, wasHidden: !seen.includes(line.id) }); last = line.id; nudges = 0; hide(); let first = null, done = null;
    for (;;) {
      const answered = new Promise((r) => { t.res = r; }), before = first; first = null; done ??= shell.decision({ options: KEYS.length, by: 'meaning', targets: () => seen.map(street.zoneOf) });
      // open from the first moment: whatever is being said, an answer cuts it short
      shell.prompt(async (live) => { const go = () => live() && on(); if (before) { speech('rest'); await before(go); if (go()) await street.wait(250); if (go()) hide(); } if (go()) await say(line, go); }, { answerable: true, again: !!before });
      const id = await answered; if (!on()) return; const ok = id === line.id;
      if (!ok && up === id && sentencesOf(id).length) { shell.lock(); street.elderHush(); first = (go) => tell(id, go); continue; } // the same wrong thing again: its sentence, as everywhere; not a second miss
      if (!t.misses && !shell.heard()) t.lucky = true; done(ok); done = null; shell.lock(); street.elderHush(); if (ok) break;
      if (++t.misses >= 6) { street.view.turnTo(street.yawAt(street.placeOf(line.id))); break; } // enough: it is shown, and comes back later
      if (t.misses === 1 && !t.lucky) analytics.miss(); street.shake(id); street.elderNo(); sfx.soft(); name(id); // what was touched is named: that is what it is, and it is not what was said
      first = async (go) => { await sound(names[id], go); if (go()) await street.wait(1100); if (go() && t.misses >= 3 && Math.abs(street.placeOf(line.id)) < 5.5) { street.view.turnTo(street.yawAt(street.placeOf(line.id))); await street.wait(450); if (go()) street.hop(line.id); } }; // three tries: the view turns to where it is; it earns nothing and comes back
    }
    turns++; const clean = !t.misses && !t.lucky; if (!kept.told) { kept.told = true; save(); }
    if (line.proves && !t.lucky) memory.seen(line.proves, !t.misses, { kind: 'chosen', choices: KEYS.length }); clean ? sfx.step(stars) : sfx.pop();
    if (clean) { owed.delete(line.id); stars++; strip.add(); } else { owed.add(line.id); plan.splice(Math.min(plan.length, 2), 0, line); } // a missed one comes back, and counts when it is right
    await found(t, on); if (!on()) return; shell.lock();
  }
  if (on()) end();
}
/** Found: it stops, its word, then the elder's whole line again, written in the balloon. Never locked: a touch moves it along. */
async function found(t, on) {
  const { line } = t, n = names[line.id], over = new Promise((r) => { t.finish = r; }); t.phase = 'found'; t.at = performance.now(); name(line.id, false); street.elderYes(); street.hop(line.id, .8); speech('rest');
  shell.prompt(async (live) => {
    const go = () => live() && on(); if (line !== n) { const cut = new Promise((r) => { t.naming = r; }); await Promise.race([sound(n, go), cut]); t.naming = null; } if (!go()) return;
    speech('text', written(line)); const ok = await say(line, go, true); if (!go()) return; await street.wait(ok ? 600 : 1500); if (go()) t.finish();
  }, { answerable: true, again: true });
  await over;
}
async function end() {
  turn = null; finished = true; kept.rounds++; save(); shell.unlock(); put(); hide(); speech(''); shell.clearIdle(); for (const id of shuffle(seen)) { street.hop(id); await street.wait(60); } street.elderYes(); await street.wait(600);
  finale(`<div style="font-size:52px;line-height:1.2">${'⭐'.repeat(stars) || '🏠'}</div>`, () => { shell.unlock(); play(); }, { score: stars });
}

// ---- which of the two. The elder opens the second one unasked; the button only says it too, and leads back
function set(m) {
  mode = m; token++; exploring++; turn = null; finished = false; nudges = 0; shell.lock(); audio.stop(); street.elderHush(); hide(); speech(''); hint.classList.remove('on'); swipe.classList.remove('on');
  modeBtn.innerHTML = m === 'look' ? '<i>👀</i>Just watch' : '<i>👂</i>Listen';
  if (m === 'look') { tookTurn = true; play(); } else { shell.progressEl.innerHTML = ''; lastSaid = null; street.elderTurn(false); shell.unlock(); look(); if (metNow.size === 0) { hint.textContent = 'Touch anything on the street.'; hint.classList.add('on'); } }
}
modeBtn.addEventListener('click', () => { if (finished || !started) return; sfx.tap(); set(mode === 'look' ? 'watch' : 'look'); }); modeBtn.innerHTML = '<i>👂</i>Listen';
async function start() {
  const slow = setTimeout(() => { hint.textContent = 'Painting the street…'; hint.classList.add('on'); }, 250); await ready; clearTimeout(slow); hint.classList.remove('on'); kept.visits++; save(); started = true; if (!reducedMotion() && mode === 'watch') { street.view.turnTo(.4); setTimeout(() => { if (!turned) street.view.turnTo(0); }, 1500); } // one look up the road, so it is plain that the head turns
  set(mode); if (mode === 'watch') setTimeout(() => { if (!turned && mode === 'watch') showSwipe(); }, 5200);
}

window.__game = { get started() { return started; }, get mode() { return mode; }, get finished() { return finished; }, get stars() { return stars; }, get slots() { return SLOTS; }, get turns() { return turns; }, get want() { return turn?.phase === 'ask' && turn.res ? turn.line.id : null; }, get phase() { return turn?.phase ?? null; }, get line() { return turn?.line.display; }, get kind() { return turn?.line.name ? 'word' : 'sentence'; }, get hidden() { return turn ? !seen.includes(turn.line.id) : null; }, get heard() { return shell.heard(); }, get seen() { return seen; }, get names() { return names; }, get lines() { return lines; }, get up() { return up; }, look, set, street, LOG, KEYS, STAT: street.STAT };
