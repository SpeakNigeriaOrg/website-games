// The Word Web. One word hangs in the middle. Pull it, or touch it, and it comes apart into its pieces; touch any other word and that one hangs in the middle, with
// everything it is made of below it and everything built with it above. Nothing is asked and nothing is wrong. A word nobody has explained yet shows a question mark:
// its pieces and what they say together come first, so there is something to guess from, and what it means comes when the learner wants it.
//   ?from=<key>            the word it opens on (agbara)      ?enough=<n>   a trail's step is done when so many words have been opened
//   ?scene=leopard         the sentence this trail is about, with its English; each word says what it means      &bare=1   the same without the English
// Two games with the same web (routes.js): "Find the way", from one word to another that seems to have nothing to do with it, by following pieces; and
// "Loose pieces" (bench.js), a handful of pieces to put together, to see what Yorùbá has made of them.
//   ?play=way | pieces     opens on one of them
// Words, pieces and their sources: words.json. A word speaks if the kit has a recording of it that may be played; the others are marked.
import { audio, createShell, path, reducedMotion, sfx, finale } from '../engine/engine.js';
import { media } from '../engine/media.js';
import { load } from '../bundle/words.js';
import { LEOPARD_URL, joinOf, loadWeb, playCut, stopCut } from './words.js';
import { JOURNEYS, distances, loose } from './routes.js';
import { bench } from './bench.js';
import * as leopard from './leopard.js';

const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search), CALM = reducedMotion(), W = await loadWeb(), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const node = (tag, cls = '', text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
function into(e, line = '') { e.replaceChildren(); for (const p of line.split(/(\{[^}]+\})/).filter(Boolean)) { if (p[0] !== '{') { e.append(p); continue; } const b = node('b', '', W[p.slice(1, -1)].text); b.lang = 'yo'; e.append(b); } }
let voice = 0;
const cut = async () => { const mine = ++voice; audio.stop(); slow?.pause(); G.said.push('cut:lagbara'); await playCut(audio); return mine === voice; };
let slow = null;
/** The whole sentence at two thirds of its speed. The browser keeps the height of the voice, so the tune is the speaker's. */
async function slowly(onTime) { const mine = ++voice; audio.stop(); stopCut(); slow?.pause(); slow = new Audio(LEOPARD_URL); slow.preservesPitch = slow.webkitPreservesPitch = true; slow.playbackRate = .62; G.said.push('slow:leopard'); const id = setInterval(() => onTime(mine === voice && !slow.ended ? slow.currentTime : -1), 40); try { await slow.play(); await Promise.race([new Promise((ok) => { slow.onended = slow.onpause = ok; }), wait(6000)]); } catch {} clearInterval(id); onTime(-1); return mine === voice; }
async function speak(w) { if (w?.key === 'lagbara' && !w.url) return cut(); if (!w?.url) return false; slow?.pause(); stopCut(); const mine = ++voice; audio.stop(); G.said.push(w.key ?? w.id); await Promise.race([audio.play(w.url).catch(() => {}), wait(w.ms + 400)]); return mine === voice; }
const button = (text, fn, cls = '') => { const b = node('button', cls, text); b.type = 'button'; b.onclick = fn; return b; };
let back = null; addEventListener('trail:over', (e) => { e.preventDefault(); back = e.detail.back; way(); }); // this page has a place of its own for the way on
function way() { if (!back || $('acts').querySelector('a')) return; const a = node('a', 'go', 'Trail ➜'); a.href = back; if (LEO) $('acts').append(a); else { a.id = 'on'; $('acts').append(a); } }

// ---------------------------------------------------------------- the web
/** What a teacher would add once a word is open. */
const TELL = {
  agbara: 'It is the strength in your arms, the power in a wire, and the power of whoever is in charge.', gbera: 'You say it of a person who sets out, and of an aeroplane too.', gbera_ga: 'Somebody who carries themselves a little too high.', igberaga: '{i} in front turns the doing into a thing: from being proud to pride.',
  igbese: 'One foot lifted, and that is one step.', gbadun: 'Whatever you are enjoying, you are carrying its sweetness.', igbadun: '{gbadun} again, with {i} in front.', gbokan_le: 'You rest your heart on the one you trust.', gbese_le: 'Whoever puts their foot on it has stopped it.', agbawo: 'The one that carries the dish.',
  elevator: 'Carry, person, go, top. The whole ride is in the word.', newspaper: 'It carries the news out to you.', dimora: 'Tie yourself against somebody’s body, and you are hugging them.', rinlara: '{ni} and {ara} run together into the end of the word.', yara: 'Tell somebody to hurry, and you are telling their body to be quick.', ilera: 'A firm body is a healthy one.',
  imolara: 'Something you know with your body.', alagbara: '{oni} has changed its sound to sit in front of {agbara}.', lagbara: 'This is the word at the end of what you heard about the leopard.', afefe: '{fe} is blow, and here it blows twice.',
  horsepower: 'Engines are measured in horses in Yorùbá too.', moonpower: 'The moon pulls the sea up and down, and that is power.', sunpower: 'The kind that a solar panel catches.', windpower: 'Enough of it will turn a windmill.', heatpower: 'The kind that pushes the lid off a boiling pot.', electric: 'Say the second word out loud, and you will hear where it came from.',
};
/** Words that need no explaining: whole pieces, and what the learner has just done with their own hands in the lifting game (../lift/), if they came from there. */
const lifted = path.bundle ? ['gbera', 'gbera_ga', 'igbese', 'gbadun', 'gbokan_le', 'gbese_le', 'agbawo', 'agbara', 'alagbara', 'lagbara', 'dimora', 'rinlara'] : [], known = new Set(lifted), opened = new Set(), seen = (k) => !!J || !W[k].parts.length || known.has(k); let J = null, points = 0;
const web = $('web'), cv = $('threads'), ctx = cv.getContext('2d'); const hist = [], visited = new Set(), page = new Map(), SHOW = innerHeight < 740 && innerWidth < innerHeight ? 3 : 6; let mid = null, apart = false, tags = new Map(), held = null, clock = 0, box = { w: 0, h: 0 }, count = 0;

/** The painted picture of a word (art/), or the kit's. Shown once its meaning is known. */
const PAINTED = { agbara: 'agbara', alagbara: 'alagbara', lagbara: 'lagbara', gbera: 'gbera', gbera_ga: 'gbera_ga', igberaga: 'gbera_ga', igbese: 'igbese', gbadun: 'gbadun', igbadun: 'gbadun', gbokan_le: 'gbokan_le', gbese_le: 'gbese_le', agbawo: 'agbawo', dimora: 'dimora', rinlara: 'rinlara', imolara: 'okan', okan: 'okan', adun: 'adun', awo: 'awo', ese: 'ese', osupa: 'osupa', moonpower: 'osupa', esin: 'esin', horsepower: 'esin', gbe: 'gbe', ara: 'ara', oorun: 'oorun', sunpower: 'oorun', elevator: 'elevator', newspaper: 'newspaper', afefe: 'afefe', windpower: 'afefe', ooru: 'ooru', heatpower: 'ooru', electric: 'electric', yara: 'gbera', iwe: 'iwe' };
const picture = (k) => (PAINTED[k] ? media(new URL(`art/${PAINTED[k]}.webp`, import.meta.url).href) : null);
function word(w, el) { if (!w.parts.length) { el.textContent = w.text; return; } const j = joinOf(w.text, w.parts.map((p) => W[p].text), w.cut); let last = null; for (const l of j.whole) { if (!last || last.k !== l.k) { last = { k: l.k, e: node('i', `k${l.k}`) }; last.e.dataset.w = w.parts[l.k]; el.append(last.e); } last.e.append(l.t); } }
function tag(key, kind, k = 0) {
  const w = W[key] ?? { parts: [], text: '' }, e = node('button', `tag ${kind}`), b = node('b', ''); e.type = 'button'; e.dataset.key = key ?? '+'; e.dataset.w = key ?? '+'; word(w, b); if (kind === 'mid' && w.text.length > 15) e.classList.add('long'); if (kind === 'piece') e.classList.add(`k${k}`);
  if (key && kind !== 'mid' && seen(key) && picture(key)) { const i = node('img'); i.src = picture(key); i.alt = ''; e.append(i); } e.append(b); const s = node('span', '', kind === 'mid' || !key ? '' : seen(key) ? w.en : '?'); s.lang = 'en'; if (key && !seen(key)) e.classList.add('shut'); if (s.textContent) e.append(s); web.append(e);
  const t = { key, kind, e, x: box.w / 2, y: box.h / 2, vx: 0, vy: 0, tx: 0, ty: 0, w: 0, h: 0, ph: Math.random() * 6 }; if (!CALM) e.classList.add('shown');
  e.addEventListener('pointerdown', (ev) => { if (held) return; held = { t, id: ev.pointerId, dx: t.x - ev.clientX, dy: t.y - ev.clientY, x0: ev.clientX, y0: ev.clientY, far: 0 }; try { e.setPointerCapture(ev.pointerId); } catch {} e.classList.add('held'); });
  e.addEventListener('pointermove', (ev) => { if (held?.t !== t || ev.pointerId !== held.id) return; held.far = Math.max(held.far, Math.hypot(ev.clientX - held.x0, ev.clientY - held.y0)); if (held.far > 6) { t.x = ev.clientX + held.dx; t.y = ev.clientY + held.dy; } if (kind === 'mid' && !apart && w.parts.length && held.far > 46) open(); });
  const up = (ev) => { if (held?.t !== t || ev.pointerId !== held.id) return; const h = held; held = null; e.classList.remove('held'); if (h.far > 12) { sfx.boing?.(); return; } touch(t); }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up);
  e.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ev.stopPropagation(); touch(t); } });
  return t;
}
const nod = (t) => { t.e.classList.remove('said', 'shown'); void t.e.offsetWidth; t.e.classList.add('said'); };
function touch(t) { nod(t); if (t.kind === 'more') { sfx.pop(); page.set(mid, (page.get(mid) ?? 0) + 1); above(null); place(); return; } if (t.kind !== 'mid') { if (J && loose(W, t.key)) { sfx.soft(); $('lit').textContent = ''; into($('tell'), `{${t.key}} is in so many words that it leads everywhere. Follow another one.`); return; } sfx.pop(); go(t.key); return; } if (W[t.key].parts.length && !apart) return open(); speak(W[t.key]); }
/** Another word in the middle. The one it was reached from stays in the web, so there is always a way back along the thread. */
function go(key) {
  const w = W[key], from = mid; if (hist.at(-1) === key) hist.pop(); else if (from) hist.push(from); mid = key; if (J) J.path.push(key); apart = !w.parts.length || visited.has(key) || !!J; const old = tags; tags = new Map(); web.replaceChildren(); const put = (k, kind, i) => { if (tags.has(k)) return; const t = tag(k, kind, i), o = old.get(k); if (o) { t.x = o.x; t.y = o.y; t.e.classList.remove('shown'); } else { const c = old.get(key); if (c) { t.x = c.x; t.y = c.y; } } if (k === from && kind !== 'mid') t.e.classList.add('back'); tags.set(k, t); };
  put(key, 'mid'); if (apart) { w.parts.forEach((p, i) => { const t = tag(p, 'piece', i), o = old.get(p) ?? old.get(key); if (o) { t.x = o.x; t.y = o.y; } tags.set(tags.has(p) ? `${p}#${i}` : p, t); }); above(from); } place(); count++; speak(w); if (J) { visited.add(key); return way_(); } tell();
  if (!apart && count > 1) setTimeout(() => { if (mid === key && !apart && !held) open(); }, 900); // the first word is pulled apart by hand; after that a word that is touched opens by itself
}
/** What is built with the word in the middle, a handful at a time; the one just left is always among them. */
function above(from) {
  const some = J ? (innerWidth > innerHeight ? 5 : innerHeight < 740 ? 2 : 4) : SHOW;
  const all = W[mid].builds.filter((b) => !tags.has(b) || tags.get(b).kind === 'whole'); if (J) { const near = all.filter((b) => J.far[b] < J.far[mid]), rest = all.filter((b) => !near.includes(b)), first = [...near, ...rest].slice(0, some).sort((a, b) => W[a].text.localeCompare(W[b].text)); all.splice(0, all.length, ...first, ...rest.filter((b) => !first.includes(b))); } /* a thread that leads there is among the first to be seen, and in no special place */ const n = Math.ceil(all.length / some), p = (page.get(mid) ?? (!J && from && all.includes(from) ? Math.floor(all.indexOf(from) / some) : 0)) % n, m = tags.get(mid); for (const [k, t] of tags) if (t.kind === 'whole' || t.kind === 'more') { t.e.remove(); tags.delete(k); }
  for (const b of all.slice(p * some, p * some + some)) { const t = tag(b, 'whole'); t.x = m.x; t.y = m.y; if (b === hist.at(-1)) t.e.classList.add('back'); tags.set(b, t); }
  if (n > 1) { const t = tag(null, 'more'); t.x = m.x; t.y = m.y; t.e.textContent = 'more'; t.e.lang = 'en'; tags.set('+', t); page.set(mid, p); }
}
/** It comes apart: the pieces drop out of it, and whatever is built with it can be seen. */
async function open() {
  if (apart) return; apart = true; const w = W[mid], m = tags.get(mid), here = mid; sfx.bump(); w.parts.forEach((p, i) => { const id = tags.has(p) ? `${p}#${i}` : p, t = tag(p, 'piece', i); t.x = m.x; t.y = m.y; tags.set(id, t); }); visited.add(mid); above(hist.at(-1)); place(); tell();
  for (const p of w.parts) { if (mid !== here || !W[p].url) continue; await wait(220); if (mid !== here) return; nod(tags.get(p)); if (!(await speak(W[p]))) return; }
}
function understood(key) { known.add(key); const first = !opened.has(key); opened.add(key); G.opened = [...opened]; if (first) gained(1); }
/** A trail's step is done after a word or two more than anybody needs, one way found, or a few words made. Nobody is counted out loud. */
function gained(n) { points += n; G.points = points; if (path.bundle && points >= +(Q.get('enough') ?? 6)) path.done(); }
function tell() {
  const w = W[mid], acts = $('acts'); acts.replaceChildren(); $('head').textContent = ''; $('lit').textContent = ''; $('means').textContent = ''; $('tell').textContent = '';
  const mark = w.url || w.bound ? '' : w.ex ? '' : '🔇 This word is not recorded yet.';
  if (!apart) { $('tell').textContent = count > 1 ? '' : 'This word is made of smaller ones. Pull it apart, or touch it.'; $('head').textContent = mark; homeward(); way(); return; }
  $('head').textContent = mark; if (!w.parts.length) { $('means').textContent = w.en; $('tell').textContent = w.builds.length > 1 ? `It is inside ${w.builds.length} words here. Touch one.` : 'Touch the other word to go back.'; if (mid === 'gbe' || mid === 'gba_to_take') { $('tell').append(' '); const n = node('span'); into(n, mid === 'gbe' ? '{gba_to_take} is another word: take.' : 'Not {gbe}, carry. They look alike.'); $('tell').append(n); } homeward(); way(); return; }
  $('lit').textContent = `“${w.lit}”`; if (known.has(mid) || lifted.includes(mid)) return mean();
  $('tell').textContent = 'What do you think that could mean?'; acts.append(button('Show me', () => { sfx.pop(); mean(); }, 'go'));
}
/** Back along the thread one came by. */
function homeward() { const k = hist.at(-1); if (!k || k === mid) return; const b = button('', () => { sfx.pop(); go(k); }); b.append(node('span', '', '← '), Object.assign(node('b', '', W[k].text), { lang: 'yo' })); b.dataset.back = k; $('acts').prepend(b); }
/** Where agbára, or the word it hides in, has no voice of its own: the one place it can be heard. */
function inside_() { if (!['agbara', 'lagbara'].includes(mid) || W[mid].url) return; const b = button('', () => { nod(tags.get(mid)); cut(); $('tell').textContent = 'That was cut out of a sentence about a leopard. It is the only place where we have a voice for it.'; }); b.append('🔊 ', node('span', '', mid === 'agbara' ? 'Hear it at the end of ' : 'Hear it, cut from a sentence')); if (mid === 'agbara') b.append(Object.assign(node('b', '', W.lagbara.text), { lang: 'yo' })); b.dataset.cut = '1'; $('acts').append(b); }

// ---- find the way
function way_() {
  const w = W[mid], acts = $('acts'), p = J.path; acts.replaceChildren(); $('head').replaceChildren(); $('means').textContent = w.en; $('tell').textContent = ''; $('lit').textContent = w.lit ? `“${w.lit}”` : ''; $('goal').classList.toggle('there', mid === J.to);
  if (mid !== J.to) { if (p.length === 1) $('tell').textContent = 'Touch a word that might lead there.'; else if (mid === 'gba_to_take') into($('tell'), 'Not {gbe}, carry. They look alike.'); homeward(); acts.append(button('A little help', () => { const n = [...tags.values()].filter((t) => t.key && t.kind !== 'mid' && !loose(W, t.key)).sort((a, b) => J.far[a.key] - J.far[b.key])[0]; J.helped++; if (n) { nod(n); n.e.classList.add('lit'); } })); return; }
  J.done = true; const min = J.far[J.from], n = p.length - 1, walk = node('div', 'walk'); walk.lang = 'yo'; for (const k of p) walk.append(node('span', W[k].parts.length ? '' : 'small', W[k].text)); $('head').append(walk); $('lit').textContent = ''; $('means').textContent = n <= min ? 'That is the shortest way there is!' : `You are there. It can be done in ${min}, and you took ${n}.`; into($('tell'), JOURNEYS[J.i].end); sfx.cheer(); found_.add(J.i); G.ways = found_.size; gained(6); for (const k of p) if (W[k].parts.length) known.add(k);
  if (n > min) acts.append(button('Try again', () => journey(J.i))); if (found_.size < JOURNEYS.length) acts.append(button('Another one', () => journey([...JOURNEYS.keys()].find((i) => !found_.has(i))), 'go')); else acts.append(button('Loose pieces', () => mode('pieces'), 'go')); way();
}
const found_ = new Set();
function journey(i) { const { from, to, say } = JOURNEYS[i]; J = { i, from, to, far: distances(W, to), path: [], helped: 0, done: false }; G.J = J; hist.length = 0; mid = null; page.clear(); const g = $('goal'), w = W[to]; g.hidden = false; g.className = ''; const t = node('div'); t.append(node('small', '', say), Object.assign(node('b', '', w.text), { lang: 'yo' }), node('span', '', w.en)); g.replaceChildren(...(picture(to) ? [Object.assign(node('img'), { src: picture(to), alt: '' })] : []), t); go(from); }
/** Wander, find the way, or put loose pieces together. */
function mode(m) { G.doing = m; for (const b of $('modes').children) b.setAttribute('aria-pressed', b.dataset.mode === m); $('goal').hidden = m !== 'way'; $('bench').hidden = m !== 'pieces'; document.body.classList.toggle('benched', m === 'pieces'); document.body.classList.toggle('way', m === 'way'); ++voice; audio.stop(); slow?.pause(); $('acts').replaceChildren(); if (m !== 'way') J = G.J = null; hist.length = 0; page.clear(); if (m === 'pieces') { mid = null; tags = new Map(); web.replaceChildren(); ctx.clearRect(0, 0, box.w, box.h); B.open(); return; } if (m === 'way') return journey([...JOURNEYS.keys()].find((i) => !found_.has(i)) ?? 0); mid = null; go(Q.get('from') ?? 'agbara'); }
function mean() { const w = W[mid]; $('acts').replaceChildren(); $('means').textContent = w.en; into($('tell'), w.tell ?? TELL[mid] ?? ''); understood(mid); const t = tags.get(mid), p = picture(mid); if (p && !t.e.querySelector('img')) { const i = node('img'); i.src = p; i.alt = ''; t.e.prepend(i); place(); } $('head').textContent = w.url || w.ex ? '' : '🔇 not recorded yet'; homeward(); inside_(); if (opened.size >= 3 && !found_.size) $('acts').append(button('Find the way', () => { sfx.pop(); mode('way'); })); way(); }

// ---- where everything hangs: pieces in a row under the middle, what is built with it in rows above, as many to a row as fit
function place() {
  const r = web.getBoundingClientRect(); box = { w: r.width, h: r.height, room: r.height - (J && r.height < 520 && r.width > 520 ? 74 : r.width >= 640 && innerHeight < innerWidth ? $('goal').offsetHeight + 34 : 0) }; /* on its side, the goal stands along the foot */ const m = tags.get(mid), all = [...tags.values()], P = all.filter((t) => t.kind === 'piece'), B = all.filter((t) => t.kind === 'whole' || t.kind === 'more'); if (P.length > 4) for (const t of P) t.e.classList.add('many'); for (const t of all) { t.w = t.e.offsetWidth; t.h = t.e.offsetHeight; }
  const rows = (list, max, g = 12) => { const out = [[]]; let x = 0; for (const t of list) { if (x + t.w > max && out.at(-1).length) { out.push([]); x = 0; } out.at(-1).push(t); x += t.w + g; } return out.filter((l) => l.length); };
  const low_ = box.h < 520, left = 0, top = low_ ? (J && r.width < 520 ? 150 : 66) : J ? 172 : 92, G1 = low_ ? 6 : 14, up = rows(B, box.w - 24 - left), down = P.length > 4 ? rows(P, box.w - 6 - left, 2) : rows(P, box.w - 24 - left), H = (l) => Math.max(...l.map((t) => t.h)), need = up.reduce((s, l) => s + H(l) + G1, 0), low = down.reduce((s, l) => s + H(l) + G1, 0), free = Math.max(0, box.room - top - need - low - m.h - (low_ ? 24 : 40));
  let y = top + free * (B.length ? .3 : box.w >= 640 && box.h >= 560 ? .12 : .45); const row = (l) => { const w = l.reduce((s, t) => s + t.w, 0), gap = Math.min(26, (box.w - left - 4 - w) / (l.length + 1)); let x = left + (box.w - left - w - gap * (l.length - 1)) / 2; const h = H(l); l.forEach((t, i) => { t.tx = x + t.w / 2; t.ty = y + h / 2 + (low_ ? 0 : i % 2 ? 5 : -5); x += t.w + gap; }); y += h + G1; };
  up.forEach(row); y += free * .25 + (low_ ? 2 : 8); m.tx = left + (box.w - left) / 2; m.ty = y + m.h / 2; y += m.h + (low_ ? 12 : 22) + free * .25; down.forEach(row);
}
function threads() {
  const d = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(box.w * d) || cv.height !== Math.round(box.h * d)) { cv.width = Math.round(box.w * d); cv.height = Math.round(box.h * d); } ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, box.w, box.h); const m = tags.get(mid); if (!m) return;
  for (const t of tags.values()) { if (t === m) continue; const col = getComputedStyle(t.kind === 'piece' ? t.e : m.e).getPropertyValue('--k') || '#f2b33d', dx = t.x - m.x, dy = t.y - m.y, L = Math.hypot(dx, dy), sag = Math.max(0, 34 - L * .08) + Math.sin(clock / 700 + t.ph) * 3, cx = (m.x + t.x) / 2 + dy * .1, cy = (m.y + t.y) / 2 + sag, q = (u) => [(1 - u) ** 2 * m.x + 2 * u * (1 - u) * cx + u * u * t.x, (1 - u) ** 2 * m.y + 2 * u * (1 - u) * cy + u * u * t.y];
    ctx.strokeStyle = 'rgba(255,248,236,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.quadraticCurveTo(cx, cy, t.x, t.y); ctx.stroke(); const n = Math.max(3, Math.round(L / 21)); for (let i = 1; i < n; i++) { const [x, y] = q(i / n); ctx.beginPath(); ctx.arc(x, y, i % 3 ? 3.4 : 5.4, 0, 7); ctx.fillStyle = i % 3 ? '#f2dcae' : t.kind === 'piece' ? col : '#f2b33d'; ctx.fill(); } }
}
function step(ms) {
  const dt = Math.min(.032, ms / 1000), m = tags.get(mid); for (const t of tags.values()) { if (held?.t === t && held.far > 6) { t.vx = t.vy = 0; continue; }
    const pull = held?.far > 6 && held.t !== t ? (t === m ? .16 : held.t === m ? .3 : 0) : 0, tx = t.tx + (pull ? (held.t.x - held.t.tx) * pull : 0), ty = t.ty + (pull ? (held.t.y - held.t.ty) * pull : 0) + (CALM ? 0 : Math.sin(clock / 900 + t.ph) * 2.5);
    for (let i = 0; i < 2; i++) { t.vx += ((tx - t.x) * 150 - t.vx * 13) * dt / 2; t.vy += ((ty - t.y) * 150 - t.vy * 13) * dt / 2; t.x += t.vx * dt / 2; t.y += t.vy * dt / 2; } }
  for (const t of tags.values()) t.e.style.transform = `translate(${(t.x - t.w / 2).toFixed(1)}px,${(t.y - t.h / 2).toFixed(1)}px)`; threads();
}

// ---------------------------------------------------------------- the leopard, and what is said about her
const LEOPARD = 'f36094d5-cc68-490e-9d77-79676652e020', EN = ['leopard', 'is', 'animal', 'that', 'strong'], bare = Q.has('bare'), pic = $('pic'), pc = pic.getContext('2d'); let land = null, look = 0, lookTo = 0, jump = 0; const purr = () => { jump = 1; lookTo = lookTo > 0 ? -1 : 1; for (let i = 0; i < 5; i++) setTimeout(() => sfx._tone?.(74 - i * 3, .13, 'sawtooth', .07, .8), i * 95); };
function leo() { const r = pic.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d); if (!w) return; if (pic.width !== w || pic.height !== h) { pic.width = w; pic.height = h; land = leopard.backdrop(w, h); } look += (lookTo - look) * .06; const k = Math.min(w / 590, h / 420); leopard.setScale(k); pc.setTransform(1, 0, 0, 1, 0, 0); pc.drawImage(land, 0, 0); pc.setTransform(k, 0, 0, k, w / 2, h - 96 * k); jump *= .94; pc.translate(0, CALM ? 0 : -Math.abs(Math.sin(clock / 90)) * 9 * jump); leopard.draw(pc, CALM ? 0 : clock * (1 + jump), look); }
async function scene() {
  document.body.classList.add('leopard'); document.body.classList.toggle('bare', bare); $('scene').hidden = false; const book = await load({ vocab: {} }), s = book.sentence(LEOPARD), met = new Set(), line = node('div', 'line'), more = $('acts'); line.lang = 'yo'; let ended = false, opened2 = false;
  const play = async () => { const mine = ++voice; audio.stop(); G.said.push(LEOPARD); lookTo = lookTo > 0 ? -1 : 1; const t0 = performance.now(), id = setInterval(() => { const q = (performance.now() - t0) / 1000; [...line.children].forEach((b, i) => b.classList.toggle('on', mine === voice && !!s.at[i] && q >= s.at[i][0] && q < s.at[i][1])); }, 40); await Promise.race([audio.play(s.url).catch(() => {}), wait(s.ms + 500)]); clearInterval(id); for (const b of line.children) b.classList.remove('on'); return mine === voice; };
  const done = () => { if (ended || met.size < s.words.length || (bare && !opened2)) return; ended = true; if (!bare) { setTimeout(() => path.done(), 1500); return; } const b = button('Go on ➜', last, 'go'); more.append(b); };
  s.words.forEach((w, i) => { const b = button(w, () => { for (const q of line.children) q.classList.remove('asked'); b.classList.add('asked', 'met'); met.add(i); lookTo = i / 2 - 1; $('means').textContent = `${w.replace('.', '').toLowerCase()}: ${EN[i]}`; $('lit').textContent = '';
    into($('tell'), i === 4 ? (bare ? '' : 'There it is by itself, cut out of the sentence. The end of it is {agbara}, strength, and the leopard has it.') : i === 3 ? 'an animal that is strong' : ''); if (i === 0) { purr(); speak(W.leopard); } if (i === 4) { setTimeout(() => cut(), 120); if (bare) inside(); } done(); }); line.append(b); });
  pic.onclick = (e) => { const r = pic.getBoundingClientRect(); if (e.clientY < r.top + r.height * .45 && r.height > r.width) return; /* the sky */ purr(); $('means').textContent = `${W.leopard.text}: ${W.leopard.en}`; $('lit').textContent = $('tell').textContent = ''; speak(W.leopard); };
  /** The last word comes apart where it stands, and then the word inside it does. */
  function inside() {
    const row = node('div', 'opened'); row.lang = 'yo'; $('means').textContent = `${W.lagbara.text}: ${W.lagbara.en}`; $('lit').replaceChildren(row); const lay = (l, say) => { row.replaceChildren(...l.map((k, i) => { const b = button('', () => { if (k === 'agbara') { sfx.bump(); purr(); lay(['a', 'gbe', 'ara'], '“what carries the body”'); $('means').textContent = `${W.agbara.text}: ${W.agbara.en}`; opened2 = true; done(); } else speak(W[k]); }, `tile k${i}`); b.dataset.w = k; b.append(node('b', '', W[k].text), Object.assign(node('span', '', W[k].en), { lang: 'en' })); return b; })); $('tell').textContent = say; };
    lay(['ni_have', 'agbara'], 'Have, and strength. (The one in tickle only sounds the same.) One of these opens again: touch it.');
  }
  $('head').replaceChildren(line); const light = (q) => [...line.children].forEach((b, i) => b.classList.toggle('on', q >= 0 && !!s.at[i] && q >= s.at[i][0] && q < s.at[i][1])); more.append(button('🔊 Again', play), button('Slowly', () => slowly(light))); if (bare) more.append(button('In English', () => { $('means').textContent = s.en; $('tell').textContent = ''; $('lit').textContent = ''; }));
  $('lit').textContent = bare ? '' : s.en; $('tell').textContent = bare ? 'Listen to it once more, and this time there is no English.' : ''; await wait(350); await play(); if (!met.size) $('tell').textContent = bare ? 'Now touch each word, and see what is inside the last one.' : 'Now touch each word.';
  function last() { more.querySelector('.go')?.remove(); G.finished = true; const f = node('div'), l = node('div', 'fin'); l.lang = 'yo'; for (const k of ['lagbara', 'agbara', 'gbe', 'ara']) l.append(node('span', '', W[k].text)); f.append(l, node('p', 'fin-say', s.text)); f.lastChild.lang = 'yo'; f.lastChild.style.fontWeight = 700; finale(f.innerHTML, () => { G.finished = false; ended = opened2 = false; met.clear(); for (const b of line.children) b.classList.remove('met', 'asked'); $('means').textContent = ''; $('tell').textContent = ''; play(); }, { best: false }); }
}

// ----------------------------------------------------------------
const LEO = Q.get('scene') === 'leopard', G = (window.__game = { started: false, finished: false, said: [], opened: [], W, get mid() { return mid; }, get came() { return hist.at(-1) ?? null; }, get apart() { return apart; }, tags: () => [...tags.values()], go, mode, journey, JOURNEYS, B: () => B, points: 0, ways: 0, open, mean, seen, LEOPARD });
let last = 0; function frame(now) { requestAnimationFrame(frame); const d = Math.min(50, now - last || 16); last = now; clock += d; if (LEO) leo(); else if (mid) step(d); }
if (LEO) { document.body.classList.add('leopard'); $('scene').hidden = false; } requestAnimationFrame(frame); addEventListener('resize', () => mid && place());
if (!LEO && !path.bundle) queueMicrotask(() => { const d = node('div', 'about'); d.append(node('b', '', 'The Word Web'), node('p', '', 'Yorùbá makes big words out of small ones. Pull one apart, and follow its pieces into all the others.')); document.querySelector('.start-overlay')?.append(d); });
const B = bench({ $, G, W, button, node, into, speak, picture, sfx, wait, joinWord: word, known, gained, way, seen, hush: () => { ++voice; audio.stop(); } }); for (const b of $('modes').children) b.onclick = () => { sfx.tap(); mode(b.dataset.mode); }; $('modes').hidden = LEO;
createShell({ kit: false, onIdle() {}, onStart() { G.started = true; if (LEO) scene(); else mode(['way', 'pieces'].includes(Q.get('play')) ? Q.get('play') : 'wander'); } });
