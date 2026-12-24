// Change One Thing: grammar worked by hand. Each scene has one control, standing in the scene; moving it changes the picture and, in the same moment,
// one place in a whole recorded sentence. Nothing is asked and nothing can be wrong.
//   One rule: only the control changes the sentence. Dragging anywhere else turns the stage.
//   When every position of a control has been heard, plain English says what the changing word does, where patterns/lessons.js already says it;
//   otherwise the meanings stand under each other and nothing is claimed.
// The learner's record: 'shown', for the word that changed, once its recording has begun to sound. Never a right or a wrong.
import { createShell, audio, sfx, memory, setPace, path, el } from '../engine/engine.js';
import { usable } from '../engine/recording.js';
import { LESSONS } from '../patterns/lessons.js';
import { SCENES, example, changing, low } from './scenes.js';
import * as world from './world.js';
import { media } from '../engine/media.js';

setPace(1);
const $ = (id) => document.getElementById(id), KIT = new URL('../content/', import.meta.url).href, KEEP = 'yo-space-change-v1', Q = new URLSearchParams(location.search);
const kept = (() => { const d = { english: true, seen: {} }; try { return { ...d, ...JSON.parse(localStorage.getItem(KEEP) || '{}') }; } catch { return d; } })(), save = () => { try { localStorage.setItem(KEEP, JSON.stringify(kept)); } catch {} };
// ?scenes=eat,want: only these, in this order; the first opens by itself, and Next goes through them
const ONLY = (Q.get('scenes') ?? '').split(',').filter((id) => SCENES.some((s) => s.id === id)), full = new Set();
const say = $('say'), mean = $('mean'), tells = $('tells'), balloon = $('balloon'), inside = balloon.querySelector('.in'), hot = $('hot'), LOG = [];
let scenes = [], cur = null, at = 0, heard = new Set(), voice = 0, pics = {}, started = false, nudges = 0, touched = false;
const shell = createShell({ kit: false, answerable: true, onStart: start, replay: (live) => (cur ? speak(live) : null), onIdle: () => { if (cur && !touched && nudges++ < 3) world.nudge(); if (cur && nudges < 3) shell.armIdle(); } });
const json = async (f) => { const r = await fetch(KIT + f); if (!r.ok) throw new Error(f); return r.json(); };
const ready = load();

// ---- the recordings: only whole ones the kit lets us play. A position without one is left out, and a scene with fewer than two is not there
async function load() {
  const [exs, content, timings] = await Promise.all([json('examples.json'), json('content.json'), json('timings.json')]);
  scenes = (ONLY.length ? ONLY.map((id) => SCENES.find((s) => s.id === id)) : SCENES.filter((s) => !s.hidden)).map((s) => {
    const list = s.at.map((p) => {
      if (p.kit) { const w = content.words.find((x) => x.id === p.kit); return usable(w) ? { ...p, id: w.id, display: w.display, url: media(KIT + w.audio), ms: w.durationS * 1000, times: null } : null; }
      const e = example(exs.examples, p.ex); if (!e?.audio || e.captureFault || e.checks?.length || e.releaseOk === false) return null; const words = e.display.split(' '), t = timings.sentences[e.id];
      return { ...p, id: e.id, display: e.display, url: media(KIT + e.audio), ms: e.durationS * 1000, times: t && t.length === words.length ? t.map((x) => (x && x[2] >= timings.cutOff ? x : null)) : null };
    }); if (list.some((p) => !p)) return null; // the stage has a place for each of them
    const words = list.map((p) => p.display.split(' ')); return { ...s, list, words, cuts: changing(words) };
  }).filter(Boolean);
  await document.fonts.ready; pics = await world.pictures(scenes.map((s) => s.id)); deal();
}
function deal() {
  $('cards').replaceChildren(...scenes.map((s) => { const b = el('button', '', `<img alt="" src="${pics[s.id]}"><span class="cap"><i aria-hidden="true">${s.icon}</i><span class="eng">${s.name}<small>${s.do}</small></span></span>`); b.type = 'button'; b.dataset.scene = s.id; b.setAttribute('aria-label', `${s.name} ${s.do}`); b.addEventListener('click', () => { sfx.tap(); open(s.id); }); return b; }));
}

// ---- the sentence. What does not change is written once and stays where it is; the place that changes is as wide as its widest word
function write(s) {
  const [a, b] = s.cuts[0], n = s.words[0].length, word = (t, i) => { const e = el('span'); e.textContent = t; e.dataset.w = i; return e; }; say.textContent = '';
  // the words outside the place are spelled the same in every recording but for a capital or a full stop, so each position keeps its own
  const out = []; for (let i = 0; i < a; i++) out.push(vary(s, (r) => r[i], i, 0)); const slot = el('span', 'slot'); slot.id = 'slot';
  s.list.forEach((p, k) => { const [x, y] = s.cuts[k], v = el('span', x === y ? 'none' : ''); v.dataset.at = k; if (x === y) v.textContent = '\u00a0'; for (let i = x; i < y; i++) { if (i > x) v.append(' '); v.append(word(s.words[k][i], i)); } slot.append(v); }); out.push(slot);
  for (let q = b; q < n; q++) out.push(vary(s, (r) => r[r.length - n + q], q, n)); out.forEach((e, i) => { if (i) say.append(' '); say.append(e); });
}
function vary(s, get, i, n) { const e = el('span', 'rest'); e.dataset.i = i; e.__get = (k) => get(s.words[k]); e.__n = (k) => (n ? s.words[k].length - n + i : i); e.textContent = e.__get(0); return e; }
function light(k) { say.querySelectorAll('.slot > span').forEach((v) => v.classList.toggle('on', +v.dataset.at === k)); say.querySelectorAll('.rest').forEach((e) => { e.textContent = e.__get(k); }); mean.textContent = cur.list[k].en; told(); }
/** After every position has been heard: what the change does. */
function told() {
  if (at < 0) { tells.style.visibility = 'hidden'; return; } tells.textContent = ''; tells.style.visibility = heard.size < cur.list.length ? 'hidden' : ''; const L = cur.says && LESSONS[cur.says.lesson];
  if (L) for (const n of new Set(cur.says.sides)) { const S = L.sides[n], p = el('p', cur.says.sides[at] === n ? 'on' : ''), t = S.says; if (S.small) { const b = el('b'); b.lang = 'yo'; b.textContent = S.small; p.append(b, ': ', t); } else p.textContent = t[0].toUpperCase() + t.slice(1); tells.append(p); }
  if (L && trail?.step.says?.[cur.id]) { const p = trail.says(cur.id); p.className = 'on'; tells.append(p); }
  else if (cur.tells) for (const t of cur.tells) { const p = el('p'); for (const q of [t, ...(t.and ?? [])]) { const b = el('b'), w = []; b.lang = 'yo'; for (let i = 0; i < q.words.length; i += 2) w.push(low(cur.words[q.words[i]][q.words[i + 1]])); b.textContent = w.join(' '); p.append(q === t ? '' : ' ', b, ': ', q.en); } tells.append(p); }
  else cur.list.forEach((l, k) => { const p = el('p', k === at ? 'on' : ''); p.textContent = l.en; tells.append(p); });
}
function follow(p, live) { if (!p.times) return; const nodes = p.times.map((_, i) => [...say.querySelectorAll('.rest')].find((e) => e.__n(at) === i) ?? say.querySelector(`.slot > .on [data-w="${i}"]`)), t0 = performance.now(), step = () => { const t = (performance.now() - t0) / 1000, go = live() && t * 1000 < p.ms; nodes.forEach((n, i) => n?.classList.toggle('now', go && !!p.times[i] && t >= p.times[i][0] && t < p.times[i][1])); if (go) requestAnimationFrame(step); }; step(); }

// ---- the voice
const BARS = '<span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>', FAIL = '<span aria-hidden="true">🔇</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.3-5.2" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><path d="M20.4 2.6v6.2h-6.2z" fill="currentColor"/></svg>';
function speech(state) { balloon.className = state ? 'on ' + state : ''; balloon.setAttribute('aria-label', state === 'fail' ? 'No sound came. Try again' : 'Hear it again'); inside.innerHTML = state === 'talk' ? BARS : state === 'fail' ? FAIL : ''; if (state) hang(); }
/** The balloon hangs from the head of the one who speaks: over it, or beside it where there is no room. */
function hang() {
  if (!cur || !balloon.classList.contains('on')) return; const p = world.head(), r = $('view').getBoundingClientRect(), over = p.y - 84 >= 6, x = over ? Math.max(76, Math.min(r.width - 112, p.x - 40)) : Math.min(r.width - 112, p.x + 44);
  balloon.classList.toggle('side', !over); balloon.style.left = x + 'px'; balloon.style.top = (over ? p.y - 84 : Math.max(8, p.y + 2)) + 'px'; balloon.style.setProperty('--tx', Math.max(20, Math.min(84, p.x - x)) + 'px');
}
async function sound(p, live, begun) {
  const { ctx } = audio; if (ctx.state !== 'running') { await Promise.race([ctx.resume().catch(() => {}), world.wait(700)]); if (ctx.state !== 'running') return false; }
  const [buf] = await Promise.race([audio.preload([p.url]), world.wait(5000).then(() => [null])]); if (!buf) { p.url = p.url.split('?')[0] + '?again=' + Date.now(); return false; } // the engine keeps a failed download: another address next time
  if (!live()) return true; begun(); await audio.play(p.url); return true;
}
async function speak(live = () => true) {
  const mine = ++voice, s = cur, k = at, p = s.list[k], on = () => mine === voice && live() && cur === s; speech('talk');
  const ok = await sound(p, on, () => { LOG.push({ scene: s.id, at: k, id: p.id, said: p.display, t: performance.now() }); world.talk(p.ms); follow(p, on); for (const n of p.nodes) memory.seen(n, true, { kind: 'shown' }); if (!heard.has(k)) { heard.add(k); kept.seen[s.id] = heard.size; save(); if (heard.size === s.list.length) { full.add(s.id); if (ONLY.length > 1 && full.size < scenes.length) world.wait(p.ms).then(() => { if (cur === s) $('next').classList.add('ready'); }); world.wait(p.ms).then(() => { if (cur === s) told(); }); if (full.size === scenes.length) world.wait(p.ms + 3500).then(() => path.done()); // time to read the last explanation
    } } });
  if (mine !== voice) return; world.hush(); speech(ok ? '' : 'fail');
}

// ---- the control
function pick(i) {
  if (!cur) return; if (i < 0) { world.go(at); return; } touched = true; const s = cur, change = i !== at; at = i; audio.stop(); shell.lock(); change ? sfx.pop() : sfx.tap(); if (s.wish) { say.classList.remove('waiting'); world.go(-1); } else world.go(i); light(i); buttons();
  shell.prompt(async (live) => { await world.wait(change ? 260 : 60); if (live() && cur === s && at === i) await speak(live); if (s.wish && cur === s && at === i) { world.go(i); sfx.whoosh(); } }, { answerable: true });
}
world.hand({ onPick: pick, onGrab: () => { touched = true; sfx.tick(); } }); world.whenDrawn(() => { hang(); clearTimeout(buttons.t); buttons.t = setTimeout(buttons, 120); });
/** A button over each position, for the keyboard and for the checks; the hand itself is read on the whole stage. */
function buttons() {
  if (!cur) return; const l = world.areas(); while (hot.children.length < l.length) { const b = el('button'), i = hot.children.length; b.type = 'button'; b.dataset.choice = i; b.__tap = () => pick(i); b.addEventListener('click', (e) => { if (!e.detail) pick(i); }); hot.append(b); }
  [...hot.children].forEach((b, i) => { b.hidden = i >= l.length; if (b.hidden) return; const r = l[i], w = Math.max(92, r.w), h = Math.max(92, r.h); Object.assign(b.style, { left: r.x + r.w / 2 - w / 2 + 'px', top: r.y + r.h / 2 - h / 2 + 'px', width: w + 'px', height: h + 'px' }); b.setAttribute('aria-label', cur.list[i].en); b.setAttribute('aria-pressed', i === at); });
}

// ---- which scene
function open(id) {
  const s = scenes.find((x) => x.id === id); if (!s) return list(); voice++; audio.stop(); cur = s; at = 0; heard = new Set(); touched = false; nudges = 0; document.body.classList.remove('listing'); $('list').hidden = true; $('place').inert = false; speech('');
  write(s); light(0); if (s.wish) { at = -1; say.classList.add('waiting'); mean.textContent = 'Touch something on the shelf.'; } world.show(id, at); buttons(); audio.preload(s.list.map((p) => p.url));
  const n = (ONLY.length > 1 ? scenes[(scenes.indexOf(s) + 1) % scenes.length] : scenes.find((x) => x.id === s.next)) ?? scenes.find((x) => x !== s) ?? s; $('next').classList.remove('ready'); $('next').dataset.scene = n.id; $('next').querySelector('img').src = pics[n.id]; $('next').querySelector('b').textContent = n.short ?? n.name; $('next').setAttribute('aria-label', 'Another scene: ' + n.name);
  if (s.wish) { shell.unlock(); world.wait(700).then(() => { if (cur === s && !touched) world.nudge(); }); return; }
  shell.lock(); shell.prompt(async (live) => { await world.wait(350); if (live() && cur === s) await speak(live); if (live() && cur === s && !touched) world.nudge(); }, { answerable: true });
}
function list() { voice++; audio.stop(); cur = null; speech(''); document.body.classList.add('listing'); $('list').hidden = false; $('place').inert = true; shell.unlock(); shell.clearIdle(); }
$('all').hidden = ONLY.length > 0 && !!path.bundle; $('all').addEventListener('click', () => { sfx.tap(); list(); }); $('next').addEventListener('click', () => { sfx.tap(); if (wayOn) { location.href = wayOn; return; } open($('next').dataset.scene); }); balloon.addEventListener('click', (e) => { e.stopPropagation(); shell.doReplay(); }); balloon.addEventListener('pointerdown', (e) => e.stopPropagation());
const english = () => { document.body.classList.toggle('plain', !kept.english); $('english').setAttribute('aria-pressed', kept.english); $('english').setAttribute('aria-label', kept.english ? 'Hide the English' : 'Show the English'); requestAnimationFrame(world.resize); };
$('english').addEventListener('click', () => { kept.english = !kept.english; save(); sfx.tap(); english(); }); english();
new ResizeObserver(() => { if (cur) world.resize(); }).observe($('view'));
shell.choices = () => (cur ? [...hot.children].filter((b) => !b.hidden) : [...$('cards').children]);
let trail = null, wayOn = null; // the trail that opened this, if one did; and its way on, once everything here has been heard: it takes the place of the next scene
addEventListener('trail:over', (e) => { e.preventDefault(); wayOn = e.detail.back; const n = $('next'); n.classList.add('ready', 'way'); n.querySelector('b').textContent = 'Go on'; n.setAttribute('aria-label', 'Back to the trail'); });
async function start() { await ready; trail = await path.trail(); started = true; const s = Q.get('scene') ?? (ONLY.length ? scenes[0]?.id : null); s ? open(s) : list(); }
window.__game = { get started() { return started; }, get scenes() { return scenes; }, get cur() { return cur; }, get at() { return at; }, get heard() { return heard; }, open, list, pick, world, LOG, STAT: world.STAT };
