// The Playroom: the child does things and the room says what just happened. It asks nothing, keeps no score and cannot be failed.
// One rule: touching a thing does the thing; a loose thing can also be carried. If a whole recorded sentence describes what came of it (table.js) that is heard, with
// its text in a balloon on whoever or whatever it is about; else the recorded words for it, one at a time, on separate cards; else its name.
// Doing a thing and then its opposite puts the two recordings side by side, with the words that changed lit. Heard words are recorded as "shown", never as known.
import { createShell, loadContent, audio, sfx, memory, reducedMotion, el } from '../engine/engine.js';
import { usable } from '../engine/recording.js';
import { SAY, PAIRS, kind } from './table.js';
import * as room from './room.js';
import * as play from './play.js';
import { media } from '../engine/media.js';

const KIT = new URL('../content/', import.meta.url).href, $ = (id) => document.getElementById(id), balloon = $('balloon'), inner = balloon.querySelector('.in'), pairBox = $('pair'), shelf = $('shelf'), cards = shelf.querySelector('.cards'), swipe = $('swipe'), hot = $('hot'), GAP = 480;
const IDS = [...new Set(Object.values(SAY).flatMap((s) => s.words ?? (s.name ? [s.name] : [])))], LINES = {}, LOG = [], HEARD = new Map(), shownPairs = new Set();
let english = false, now = null, token = 0, seen = [], turned = false, started = false, lastPair = null;
const json = async (f) => (await fetch(KIT + f)).json(), low = (s) => s.normalize('NFC').toLowerCase().replace(/[.,;!?]+$/, ''), short = (g) => (g ?? '').split(/[;,(]/)[0].trim();

const shell = createShell({ onStart: start, replay: async (live) => { if (now) await speak(now, live); }, answerable: true, onIdle: idle });
const ready = load();
async function load() {
  const [content, exs, timings] = await Promise.all([loadContent({ props: IDS }), json('examples.json'), json('timings.json')]), rows = content.props, ex = Object.fromEntries(exs.examples.map((e) => [e.id, e])), glue = new Set(exs.glueWords ?? []);
  for (const [key, s] of Object.entries(SAY)) {
    if (s.ex) {
      const e = ex[s.ex]; if (!e?.audio || e.captureFault || e.checks?.length || e.releaseOk === false) { console.error('no usable recording for ' + key); continue; }
      LINES[key] = { key, kind: 'sentence', at: s.at, en: e.gloss, display: e.display, ids: e.tokens.map((t) => t.kitId).filter((id) => id && !glue.has(id)), parts: [{ text: e.display, url: media(KIT + e.audio), ms: e.durationS * 1000, tokens: e.tokens.map((t, i) => { const a = timings.sentences[s.ex]?.[i]; return { text: t.text, at: a && a[2] >= timings.cutOff ? a : null }; }) }] };
    } else {
      const w = (s.words ?? [s.name]).map((id) => rows[id]); if (w.some((x) => !x)) { console.error('no kit word for ' + key); continue; }
      // a word whose recording the kit rules out keeps its card, marked as silent; never a stand-in
      LINES[key] = { key, kind: kind(key), at: s.at, en: w.map((x) => short(x.gloss) || x.id.split('_').pop()).join(' + '), display: w.map((x) => x.display).join(' · '), ids: w.filter((x) => usable(x)).map((x) => x.id), parts: w.map((x) => ({ text: x.display, url: usable(x) ? x.audio : null, ms: x.durationS * 1000 })) };
    }
  }
  audio.preload(Object.values(LINES).flatMap((l) => l.parts.map((p) => p.url)));
}

// ---- the balloon
const BARS = '<span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>', AGAIN = '<svg class="again" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.3-5.2" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><path d="M20.4 2.6v6.2h-6.2z" fill="currentColor"/></svg>';
/** In a phrase on one card only the words that changed are lit. */
const part = (text, not) => text.split(' ').map((w) => (not.includes(low(w)) ? w : `<b class="lit">${w}</b>`)).join(' ');
function written(l, lit = [], than = null) {
  if (l.kind !== 'sentence') return `<span class="chips">${l.parts.map((p, i) => `<span class="chip${lit.includes(i) && !(than && p.text.includes(' ')) ? ' lit' : ''}" data-p="${i}">${lit.includes(i) && than && p.text.includes(' ') ? part(p.text, than) : p.text}${p.url ? '' : '<span class="mute" role="img" aria-label="no sound yet">🔇</span>'}</span>`).join('')}</span>`;
  let s = l.display, out = ''; l.parts[0].tokens.forEach((t, i) => { const k = s.indexOf(t.text); if (k < 0) return; out += s.slice(0, k) + `<span data-i="${i}"${lit.includes(i) ? ' class="lit"' : ''}>${t.text}</span>`; s = s.slice(k + t.text.length); }); return `<span class="line">${out + s}</span>`;
}
const enLine = (l) => `<span class="en" lang="en">${l.en}</span>`;
let size = [0, 0], held = null;
function paint(state) { balloon.className = 'on ' + state + (held.kind === 'sentence' ? '' : ' loose'); balloon.dataset.kind = held.kind; inner.innerHTML = `<span lang="yo">${written(held)}</span>${enLine(held)}<span class="mark">${state === 'talk' ? BARS : state === 'fail' ? '<span class="mute">🔇</span>' + AGAIN : AGAIN}</span>`; size = [balloon.offsetWidth, balloon.offsetHeight]; put(); }
function put() {
  if (!held) return; const p = room.topOf(held.at), [w, h] = size, top = 74, over = p.y - h - 20 >= top, x = Math.max(8, Math.min(innerWidth - w - 8, over ? p.x - w * .4 : p.x > innerWidth / 2 ? p.x - w - 40 : p.x + 40)), y = over ? p.y - h - 20 : Math.max(top, Math.min(innerHeight - h - 110, p.y - h * .3));
  balloon.dataset.side = over ? 'over' : p.x > x + w ? 'left' : p.x < x ? 'right' : 'none'; balloon.style.left = x + 'px'; balloon.style.top = y + 'px'; balloon.style.setProperty('--tx', Math.max(22, Math.min(w - 22, p.x - x)) + 'px'); balloon.style.setProperty('--ty', Math.max(16, Math.min(h - 16, p.y + 14 - y)) + 'px');
}
let fade = 0; const hush = () => { clearTimeout(fade); held = null; balloon.className = ''; };

// ---- the voice. false: no sound came (the browser holds it back, or the file did not load)
async function clip(p, live, begun) {
  if (!p.url) { begun?.(); await room.wait(650); return true; } const { ctx } = audio; if (ctx.state !== 'running') { await Promise.race([ctx.resume().catch(() => {}), room.wait(700)]); if (ctx.state !== 'running') return false; }
  const [buf] = await Promise.race([audio.preload([p.url]), room.wait(5000).then(() => [null])]); if (!buf) { p.url = p.url.split('?')[0] + '?again=' + Date.now(); return false; } // a failed download is kept by the engine: the next try needs another address
  if (!live()) return true; begun?.(); await audio.play(p.url); return true;
}
/** Says a line and lights each word as it is said. root: where its text stands. */
async function voice(l, root, live) {
  for (const [i, p] of l.parts.entries()) {
    if (i) await room.wait(GAP); if (!live()) return true; const chip = root.querySelector(`[data-p="${i}"]`);
    const ok = await clip(p, live, () => { chip?.classList.add('now'); LOG.push({ key: l.key, part: i, url: p.url, text: p.text, t: performance.now() }); if (!p.tokens) return; const t0 = performance.now(), step = () => { const t = (performance.now() - t0) / 1000, on = live() && t * 1000 < p.ms; p.tokens.forEach((k, n) => root.querySelector(`[data-i="${n}"]`)?.classList.toggle('now', on && !!k.at && t >= k.at[0] && t < k.at[1])); if (on) requestAnimationFrame(step); }; step(); });
    chip?.classList.remove('now'); if (!ok) return false;
  } return true;
}
async function speak(l, live = () => true) {
  const mine = ++token, on = () => live() && mine === token; audio.stop(); clearTimeout(fade); held = now = l; paint('talk'); const ok = await voice(l, inner, on); if (mine !== token) return ok;
  if (!ok) { paint('fail'); return false; } paint('rest'); clearTimeout(fade); fade = setTimeout(() => { if (held === l && mine === token) hush(); }, 4200); if (on()) for (const id of new Set(l.ids)) memory.seen(id, true, { kind: 'shown' }); return ok;
}

// ---- what happened, and then
play.onSay(async (key) => {
  const l = LINES[key]; if (!l) return; closePair(); const r = room.topOf(l.at); if (r.x < 40 || r.x > innerWidth - 40) room.view.turnTo(room.yawFor(l.at));
  const before = now; keep(l); const ok = await speak(l); if (ok && now === l && held === l) compare(l, before);
});
/** One picture for each thing made to happen, taken as it happens. */
function keep(l) {
  HEARD.delete(l.key); const e = { line: l, pic: null }; HEARD.set(l.key, e); shelf.dataset.n = HEARD.size; $('shelfBtn').classList.add('has');
  room.wait(260).then(() => room.snap(l.at)).then((c) => { e.pic = c; if (!shelf.hidden) fill(); for (const n of pairBox.querySelectorAll(`[data-key="${l.key}"] .pic:empty`)) n.append(copy(c)); });
}
const copy = (c) => { const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; n.getContext('2d').drawImage(c, 0, 0); return n; };
function card(key, lit, than) { const { line, pic } = HEARD.get(key), n = el('button', 'card'); n.dataset.key = key; n.innerHTML = `<span class="pic"></span><span lang="yo">${written(line, lit, than)}</span>${enLine(line)}<span class="mark">${BARS}</span>`; if (pic) n.firstChild.append(copy(pic)); n.addEventListener('click', () => { shell.touched(); hear(n, line); }); return n; }
async function hear(n, l, live = () => true) { const mine = ++token, on = () => live() && mine === token && n.isConnected; audio.stop(); if (held) paint('rest'); document.querySelectorAll('.card.talk').forEach((c) => c.classList.remove('talk')); n.classList.remove('fail'); n.classList.add('talk'); const ok = await voice(l, n, on); n.classList.remove('talk'); if (!ok) n.classList.add('fail'); return ok && on(); }

// ---- two recordings side by side
const toks = (l) => (l.kind === 'sentence' ? l.parts[0].tokens.map((t) => low(t.text)) : l.parts.map((p) => p.text).join(' ').split(' ').map(low)), changed = (a, b) => { const o = toks(b); return a.kind === 'sentence' ? toks(a).map((t, i) => (o.includes(t) ? -1 : i)).filter((i) => i >= 0) : a.parts.map((p, i) => (low(p.text).split(' ').every((t) => o.includes(t)) ? -1 : i)).filter((i) => i >= 0); };
const name = (p) => p.a + '/' + p.b, other = (p, k) => (p.a === k ? p.b : p.a);
function compare(l, before) {
  const all = PAIRS.filter((p) => (p.a === l.key || p.b === l.key) && HEARD.has(other(p, l.key))); if (!all.length) return;
  const fresh = all.find((p) => !shownPairs.has(name(p))), straight = all.find((p) => before && other(p, l.key) === before.key), p = fresh ?? straight; if (!p) return; const old = other(p, l.key); showPair(p, old, l.key, !!fresh);
}
async function showPair(p, first, second, aloud) {
  const mine = ++token, on = () => mine === token; shownPairs.add(name(p)); lastPair = name(p); await room.wait(420); if (!on()) return; const lit = (k) => p.lit?.[k === p.a ? 0 : 1] ?? changed(LINES[k], LINES[other(p, k)]);
  const A = card(first, lit(first), toks(LINES[second])), B = card(second, lit(second), toks(LINES[first])), x = el('button', 'x', '<i>✕</i><span>Close</span>'); x.lang = 'en'; x.addEventListener('click', () => { sfx.tap(); token++; audio.stop(); closePair(); }); pairBox.replaceChildren(A, B, x); pairBox.className = 'on'; sfx.pop(); hush();
  if (!aloud) return; await room.wait(500); if (!on()) return; const live = () => pairBox.contains(A); const t = token; if (!await hear(A, LINES[first], live) || token !== t + 1) return; await room.wait(420); if (token !== t + 1) return; await hear(B, LINES[second], live);
}
function closePair() { pairBox.className = ''; pairBox.replaceChildren(); }

// ---- the shelf and the English
function fill() { cards.replaceChildren(...(HEARD.size ? [...HEARD.keys()].reverse().map((k) => card(k)) : [el('p', 'none', 'Touch something in the room.')])); }
function openShelf(on) { shelf.hidden = !on; $('shelfBtn').setAttribute('aria-expanded', on); token++; audio.stop(); if (held) paint('rest'); if (on) { closePair(); fill(); } else cards.replaceChildren(); }
$('shelfBtn').addEventListener('click', () => { sfx.tap(); openShelf(shelf.hidden); }); $('shut').addEventListener('click', () => { sfx.tap(); openShelf(false); });
$('english').addEventListener('click', () => { sfx.tap(); english = !english; document.body.classList.toggle('english', english); $('english').setAttribute('aria-pressed', english); if (held) { size = [balloon.offsetWidth, balloon.offsetHeight]; put(); } });
balloon.addEventListener('click', () => { if (!now) return; sfx.tap(); shell.touched(); speak(now); });

// ---- the hand, and a button over everything in view for the keyboard and the checks
const btn = Object.fromEntries(Object.keys(room.things).map((id) => { const b = el('button'); b.dataset.choice = id; b.setAttribute('aria-label', id === 'win' ? 'window' : id === 'dad' ? 'Father' : id); b.__tap = () => touch(id); b.addEventListener('click', (e) => { if (!e.detail) touch(id); }); b.hidden = true; hot.append(b); return [id, b]; }));
let due = 0; function look() { seen = room.visibleNow(); for (const id in btn) { const b = btn[id], on = seen.includes(id); b.hidden = !on; if (!on) continue; const r = room.rectOf(id), w = Math.max(56, r.w), h = Math.max(56, r.h); Object.assign(b.style, { left: r.x + r.w / 2 - w / 2 + 'px', top: r.y + r.h / 2 - h / 2 + 'px', width: w + 'px', height: h + 'px' }); } }
room.whenDrawn(() => { put(); clearTimeout(due); due = setTimeout(look, 120); });
function touch(id) { shell.touched(); if (!shelf.hidden) return; token++; audio.stop(); hush(); closePair(); play.touch(id); }
room.hand($('view'), {
  pickAt: (x, y) => { if (!seen.length) look(); return room.pick(x, y, seen); }, onTurn() { turned = true; swipe.classList.remove('on'); shell.touched(); },
  onTouch(id) { if (id) touch(id); else sfx.tick(); }, onLift(id) { token++; audio.stop(); hush(); closePair(); return play.lift(id); }, onDrop(id, where) { shell.touched(); play.drop(id, where); },
});
addEventListener('keydown', (e) => { const k = { a: -.4, A: -.4, d: .4, D: .4 }[e.key]; if (k) { turned = true; room.view.turnTo(room.view.yaw + k); } if (e.key === 'Escape') { if (!shelf.hidden) openShelf(false); closePair(); } });

let nudges = 0; const showSwipe = () => { swipe.classList.remove('on'); void swipe.offsetWidth; swipe.classList.add('on'); };
/** Nobody is touching: something moves a little, as things to play with do. It asks for nothing and says nothing. */
function idle() { if (!started || !shelf.hidden || nudges++ > 5) return; if (!turned && nudges > 1) showSwipe(); else { const l = seen.filter((id) => !['rug', 'puddle', 'win', 'bed', 'child'].includes(id)); if (l.length) room.squash(l[Math.random() * l.length | 0], 1.3); } shell.armIdle(8000); }
async function start() { await ready; shell.unlock(); look(); started = true; if (!reducedMotion()) { room.view.turnTo(.4); setTimeout(() => { if (!turned) room.view.turnTo(-.16); }, 950); } shell.armIdle(5000); }

window.__game = { get started() { return started; }, get seen() { return seen; }, get held() { return held?.key ?? null; }, get state() { return balloon.className; }, get pair() { return pairBox.className ? lastPair : null; }, get shownPairs() { return [...shownPairs]; }, get heard() { return [...HEARD.keys()]; }, LINES, SAY, PAIRS, LOG, S: play.S, room, STAT: room.STAT };
