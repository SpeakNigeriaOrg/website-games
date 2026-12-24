// My Street: a way in that is a city, not a village. A street at golden hour; every place on it is something to learn
// (packs.js), and every word is a window or a bulb that lights when the child has met it. The learner model
// (engine/learner.js, unchanged) picks two or three things to do now and their places glow, but any place can be entered.
// Nothing on the street needs reading; the grown-ups' panel holds the text.
//
// Games open inside this page, in a frame over the street, with the same address the village uses
// (?from=village&path=&focus=&review=&level=&job=&mode=). The engine sends a finished game "back to the village":
// the frame is watched, and the moment it leaves the game's folder the street takes over again. So no game and no
// engine file had to change. (The honest fix is one line in engine.js: see plan/prototypes/city-hub.md.)
import { plan, recall, shaky, after, LIMITS } from '../engine/learner.js';
import { loadFits, clash } from '../engine/fits.js';
import { sfx, audio, confetti, reducedMotion } from '../engine/engine.js';
import { settle } from './packs.js';
import { build, skyline, VEHICLES, G } from './street.js';
import { media } from '../engine/media.js';

const MEM = 'yo-games-memory-v1', HERE = 'yo-city-v1', $ = (id) => document.getElementById(id), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch])), short = (x) => (x ?? '').split(/[;(,]/)[0].trim().toLowerCase();
const NAMES = { gangan: 'Gángan', magic: 'Word Magic', okada: 'Okada Dash', baby: 'Teach the Baby', rally: 'Gate Rally', parrot: 'Silly Parrot', fish: 'Fishing with Grandma', house: 'Wake the House', stretchy: 'Stretchy Word', giant: 'Tickle the Giant', visit: 'Who Came to Visit?', yard: 'Hide and Seek', hungry: "You're Hungry!", helper: 'Help Grandma', where: 'Where It Happens', say: 'Say the Right Thing', sort: 'Sort It', errand: "Grandma's Errand", together: 'Put It Together', drum: 'Beat the Drum', river: 'River Crossing', train: 'Word Train', home: 'Help at Home', cook: 'Syllable Kitchen', doit: 'Do It!', family: 'Family Photo', greetings: 'Greetings', studio: 'Sticker Studio', numbers: 'Number pictures' };
const TINT = { compound: '#1f9e8a', pitch: '#1e7a46', school: '#14562f', home: '#1f6f9e', kitchen: '#d8342a', tailor: '#3d4fa8', barber: '#20242c', market: '#c2571a', stop: '#27356b', call: '#8e1e4d' };
const ART = new Set('baby cook doit drum errand family fish flyer gangan giant helper home house hungry magic okada parrot pond rally river say sort stretchy theatre together train visit where windows yard'.split(' ')); // games with a thumbnail in art/
const thumb = (g) => (ART.has(g) ? `<img src="${media(`../art/game_${g}.png`)}" alt="">` : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="#fff"/></svg>');
const fitName = (f) => NAMES[f.game] + (f.mode ? ` (${f.mode})` : '');

const [content, path] = await Promise.all(['../content/content.json', '../path/path.json'].map((u) => fetch(u).then((r) => r.json())));
const byId = Object.fromEntries(content.words.map((w) => [w.id, w])), order = path.units.flatMap((u) => u.meetings.flatMap((m) => m.newWords)), fits = await loadFits(byId);
const { places, packOf, placeOf } = settle(order, byId), packs = places.flatMap((p) => p.packs), placeById = Object.fromEntries(places.map((p) => [p.id, p]));
const pic = (id) => byId[id]?.image && media(`../content/${byId[id].image}`), sound = (id) => byId[id]?.audio && media(new URL(`../content/${byId[id].audio}`, import.meta.url).href);
const url = new URLSearchParams(location.search), seeded = location.hostname === 'localhost' && url.get('seed');
let memory = get(MEM, {}), now = Date.now(); const mine = { recent: [], open: null, pin: null, rounds: {}, ...get(HERE, {}) };
// ?seed=<n>, on a developer's machine only: an invented history of n words (the same one village/ lays down), to see the street as a returning child does.
if (seeded) { memory = {}; let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, day = 864e5; order.slice(0, Number(seeded)).forEach((id) => { let e = null, t = now - day * (10 + rnd() * 9); for (let k = 0; k < 2 + rnd() * 6 && t < now; k++, t += day * (0.5 + 2.4 * rnd())) e = after(e, rnd() < 0.82, t, ['teach', 'practice', 'sound', 'apply'][k % 4]); memory[id] = e; }); }
// A link from a grown-up or a teacher: ?pack=<id> pins that pack's place for this child. Nothing is sent anywhere.
if (url.get('pack') && packs.some((k) => k.id === url.get('pack'))) { mine.pin = url.get('pack'); mine.from = url.get('from') === 'class' ? 'class' : 'parent'; put(HERE, mine); }

// ---------------------------------------------------------------- the street
const street = $('street'), strip = $('strip'), far = $('far');
const signs = Object.fromEntries(places.filter((p) => p.sign && byId[p.sign]).map((p) => [p.id, byId[p.sign].display.toUpperCase().normalize('NFC')]));
const world = build(places, signs); strip.innerHTML = world.svg; strip.style.setProperty('--W', world.width); far.innerHTML = skyline(world.width * 0.3 + 2600);
const placeNode = Object.fromEntries([...strip.querySelectorAll('.place')].map((g) => [g.dataset.place, g])), winOf = Object.fromEntries([...strip.querySelectorAll('.win')].map((g) => [g.dataset.w, g]));
for (const p of places) { const g = placeNode[p.id]; g.setAttribute('aria-label', p.en); g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0'); } // a place is a button for a keyboard too
// traffic: danfo and okada one way, keke the other. Each is a button: touch one and it sounds its horn.
const slogan = byId.o_se_thank_you ? byId.o_se_thank_you.display.toUpperCase().normalize('NFC') : '';
[['danfo', 270, 28, 34, 0, 0.13], ['keke', 150, 92, 44, 0.3, 0.42], ['okada', 124, 30, 23, 0.55, 0.3], ['keke', 150, 92, 44, 0.8, 0.86], ['danfo', 270, 28, 34, 0.5, 0.63], ['okada', 124, 96, 27, 0.1, 0.72]].forEach(([kind, w, y, dur, phase, park], i) => {
  const b = strip.appendChild(document.createElement('button')); b.className = `car ${kind}${y > 60 ? ' left' : ''}`; b.dataset.kind = kind; b.setAttribute('aria-label', kind); b.innerHTML = VEHICLES[kind](slogan);
  b.style.cssText = `--w:${w};--y:${y};--dur:${dur}s;--delay:${-(dur * phase).toFixed(1)}s;--park:${Math.round(world.width * park)}`; if (y > 60) strip.insertBefore(b, strip.querySelector('.car'));
});
let u = 1, vw = innerWidth;
function layout() { const mid = (street.scrollLeft + vw / 2) / u, had = street.scrollLeft > 0; u = innerHeight / 1000; vw = innerWidth; document.documentElement.style.setProperty('--u', u + 'px'); if (had) street.scrollLeft = Math.max(0, mid * u - vw / 2); drift(); } // turning the phone keeps the same place in the middle
function drift() { far.style.transform = `translate3d(${-street.scrollLeft * 0.3}px,0,0)`; }
const centreOf = (id) => (world.spots[id].x + world.spots[id].w / 2) * u, seen = (id) => { const s = world.spots[id], a = s.x * u - street.scrollLeft, b = (s.x + s.w) * u - street.scrollLeft; return Math.min(b, innerWidth) - Math.max(a, 0) > Math.min(s.w * u, innerWidth) * 0.5; };
function glide(id, smooth = true) { street.scrollTo({ left: Math.max(0, centreOf(id) - innerWidth / 2), behavior: smooth && !reducedMotion() ? 'smooth' : 'auto' }); }

// ---------------------------------------------------------------- what the child knows, as light
/** 0 not met, 1 met and still new, 2 known, 3 known well (should last three days and more). */
const stage = (id) => { const e = memory[id]; return !e ? 0 : shaky(e, now) ? 1 : (e.s ?? 0) >= 3 ? 3 : 2; }, slipping = (id) => !!memory[id] && recall(memory[id], now) < 0.6;
const stars = (k) => `<b>${'★'.repeat(k)}</b>${'★'.repeat(3 - k)}`;
function light(id) { const g = winOf[id]; if (!g) return; const k = stage(id); g.classList.toggle('lit', k > 0); g.classList.toggle('firm', k === 3); g.classList.toggle('slip', slipping(id)); }
function paint() {
  now = Date.now(); for (const id of order) light(id);
  const met = order.filter((id) => memory[id]).length, known = order.filter((id) => stage(id) >= 2).length;
  $('count').textContent = met ? String(met) : ''; $('count').setAttribute('aria-label', `${met} windows lit`);
  document.documentElement.style.setProperty('--dusk', (known / order.length).toFixed(3)); // the evening comes on as the street fills with light
}

// ---------------------------------------------------------------- what to do now
let offers = [], hot = new Map(), n = 0; const doorCache = new Map(), tag = (o) => ({ ...o, id: 'c' + Date.now().toString(36) + (n++).toString(36) });
const soundFits = fits.filter((f) => f.job === 'sound');
function think() {
  now = Date.now(); doorCache.clear(); hot = new Map();
  offers = plan({ memory, order, byId, fits, recent: mine.recent, now, clash }).map(tag);
  const lay = (o, pid) => hot.set(pid, [...(hot.get(pid) ?? []), o]);
  // a pinned pack (a grown-up's or a teacher's choice) comes first, at its own place
  const pin = packs.find((k) => k.id === mine.pin); if (pin) { const o = plan({ memory, order: pin.ids, byId, fits, recent: mine.recent, now, clash })[0]; if (o) lay({ ...tag(o), pinned: true, pack: pin.id }, pin.place); }
  offers.forEach((o, i) => {
    // an offer lives where most of its words live; a lap of syllables and tunes is a lesson, so it lives at the school
    const votes = {}; for (const id of o.focus) votes[placeOf[id].id] = (votes[placeOf[id].id] ?? 0) + 1;
    const ranked = Object.entries(votes).sort((a, b) => b[1] - a[1]).map((v) => v[0]), pid = o.job === 'sound' ? 'school' : ranked.find((p) => !hot.has(p)) ?? ranked[0];
    lay({ ...o, best: i === 0 }, pid);
  });
  for (const p of places) { const l = hot.get(p.id); placeNode[p.id].classList.toggle('hot', !!l); placeNode[p.id].classList.toggle('best', !!l?.some((o) => o.best)); }
  strip.querySelectorAll('.beacon').forEach((b) => b.remove());
  for (const [pid, l] of hot) {
    const o = l[0], s = world.spots[pid], b = strip.appendChild(document.createElement('button')); b.className = `beacon${l.some((x) => x.best) ? ' best' : ''}`; b.dataset.place = pid; b.dataset.choice = pid; b.style.cssText = `--x:${s.x + s.w / 2};--top:${s.top - 14}`;
    b.setAttribute('aria-label', `${placeById[pid].en}: ${o.focus.map((w) => byId[w].display).join(', ')}`);
    b.innerHTML = o.focus.filter(pic).slice(0, 2).map((w) => `<img src="${pic(w)}" alt="">`).join('') + (o.pinned ? '<i class="tag">📌</i>' : o.kind === 'new' ? '<i class="tag">✨</i>' : o.job === 'sound' ? '<i class="tag">🎵</i>' : '');
  }
  nudges();
}
/** The doors inside one place: what the model suggests there, then the same model asked about this place's packs alone. */
function doorsFor(p) {
  if (doorCache.has(p.id)) return doorCache.get(p.id);
  const list = [...(hot.get(p.id) ?? [])], crowded = order.filter((id) => memory[id] && shaky(memory[id], now)).length >= LIMITS.most;
  const need = (k) => k.ids.filter((id) => !memory[id] || slipping(id)).length / k.ids.length, same = (a, b) => a.game === b.game && a.mode === b.mode;
  for (const k of [...p.packs].sort((a, b) => (b.id === mine.pin) - (a.id === mine.pin) || need(b) - need(a))) for (const o of plan({ memory, order: k.ids, byId, fits, recent: mine.recent, now, clash })) {
    // dropping in is free, with one guard: a child with a great many shaky words is not handed still more new ones here
    if (list.length >= 3 || list.some((x) => same(x, o) || x.focus.join() === o.focus.join()) || (o.kind === 'new' && crowded && list.length)) continue; list.push({ ...tag(o), pack: k.id });
  }
  if (p.sound && list.length < 3 && !list.some((o) => o.job === 'sound')) { const o = plan({ memory, order, byId, fits: soundFits, recent: mine.recent, now, clash })[0]; if (o) list.push(tag(o)); }
  doorCache.set(p.id, list); return list;
}

// ---------------------------------------------------------------- moving about
const left = $('go-left'), right = $('go-right');
function nudges() {
  const off = [...hot.keys()].filter((id) => !seen(id)), mid = street.scrollLeft + innerWidth / 2, by = (id) => Math.abs(centreOf(id) - mid);
  const l = off.filter((id) => centreOf(id) < mid).sort((a, b) => by(a) - by(b))[0], r = off.filter((id) => centreOf(id) >= mid).sort((a, b) => by(a) - by(b))[0];
  for (const [b, id] of [[left, l], [right, r]]) { b.hidden = !id; if (id && b.dataset.place !== id) { b.dataset.place = id; const w = hot.get(id)[0].focus.find(pic); b.innerHTML = w ? `<img src="${pic(w)}" alt="">` : ''; } }
}
for (const b of [left, right]) b.addEventListener('click', () => { touched(); sfx.whoosh(); glide(b.dataset.place); });
let ticking = false; street.addEventListener('scroll', () => { drift(); for (const g of strip.querySelectorAll('.press')) g.classList.remove('press'); if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; nudges(); }); } }, { passive: true });
// a mouse drags the street; a wheel turns it
let drag = null, dragged = false;
street.addEventListener('pointerdown', (e) => { audio.ctx.resume?.(); touched(); dragged = false; if (e.pointerType === 'mouse') drag = { x: e.clientX, left: street.scrollLeft }; const p = e.target.closest?.('.place, .beacon'); if (p) { placeNode[p.dataset.place].classList.add('press'); sfx.tap(); } });
addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 6) { dragged = true; street.classList.add('drag'); } if (dragged) street.scrollLeft = drag.left - dx; });
for (const up of ['pointerup', 'pointercancel']) addEventListener(up, () => { drag = null; street.classList.remove('drag'); for (const g of strip.querySelectorAll('.press')) g.classList.remove('press'); });
street.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { street.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
street.addEventListener('keydown', (e) => { const pl = (e.key === 'Enter' || e.key === ' ') && e.target.closest?.('.place'); if (pl) { e.preventDefault(); sfx.tap(); return enter(pl.dataset.place); } const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; const i = places.findIndex((p) => seen(p.id)), j = Math.max(0, Math.min(places.length - 1, (i < 0 ? 0 : i) + d)); glide(places[j].id); });
strip.addEventListener('click', (e) => {
  if (dragged) return; const t = e.target;
  const car = t.closest('.car'); if (car) return honk(car);
  const b = t.closest('.beacon'); if (b) return enter(b.dataset.place);
  const w = t.closest('.win.lit'); if (w && w.getBoundingClientRect().width >= 20) return say(w.dataset.w, w);
  const p = t.closest('.place'); if (p) enter(p.dataset.place);
});
/** A vehicle sounds its horn; the danfo also carries the street along to the next place that is lit up. */
function honk(car) {
  car.classList.remove('honk'); void car.offsetWidth; car.classList.add('honk'); const f = { danfo: 311, keke: 520, okada: 440 }[car.dataset.kind]; sfx._tone(f, 0.14, 'square', 0.06); setTimeout(() => sfx._tone(f, 0.22, 'square', 0.06), 180);
  if (car.dataset.kind !== 'danfo') return; const ids = [...hot.keys()].sort((a, b) => centreOf(a) - centreOf(b)), away = ids.filter((id) => !seen(id)), mid = street.scrollLeft + innerWidth / 2, next = away.find((id) => centreOf(id) > mid) ?? places.find((p) => centreOf(p.id) > mid && !seen(p.id))?.id ?? away[0] ?? places[0].id; glide(next); // a glowing place further along first; with none, it is still a ride: on to the next place, and round again from the end of the street
}
// left alone for a while, the bubbles nod: this way
let lastTouch = Date.now(); const touched = () => (lastTouch = Date.now());
setInterval(() => { if (Date.now() - lastTouch < 8000 || !$('inside').hidden || !$('play').hidden || !$('about').hidden) return; touched(); for (const b of strip.querySelectorAll('.beacon')) { b.classList.remove('nod'); void b.offsetWidth; b.classList.add('nod'); } if (audio.ctx.state === 'running') sfx.soft(); }, 1000);

// ---------------------------------------------------------------- a word, said
const card = $('word'); let hide = 0;
function say(id, node, show = true) {
  const w = byId[id]; if (!w) return; audio.stop(); audio.play(sound(id))?.catch(() => {}); sfx.pop(); if (node) { node.classList.remove('pop'); void node.getBoundingClientRect(); node.classList.add('pop'); }
  if (!show) return; card.querySelector('img').src = pic(id) ?? ''; card.querySelector('b').textContent = w.display; card.querySelector('.stars').innerHTML = stars(stage(id)); card.hidden = false; clearTimeout(hide); hide = setTimeout(() => (card.hidden = true), Math.max(1900, (w.durationS ?? 1) * 1000 + 1200));
}
card.addEventListener('click', () => (card.hidden = true));

// ---------------------------------------------------------------- inside a place
const inside = $('inside'); let here = null, doors = [];
function enter(pid) {
  const p = placeById[pid]; if (!p) return; here = p; doors = doorsFor(p); now = Date.now(); sfx.whoosh(); touched();
  const lit = p.ids.filter((id) => memory[id]).length, text = signs[pid];
  const door = (o, i) => `<button class="door ${o.kind}${i === 0 ? ' best' : ''}" data-door="${i}" aria-label="${esc(NAMES[o.game])}: ${esc(o.focus.map((w) => byId[w].display).join(', '))}"><span class="art">${thumb(o.game)}</span><span class="with">${o.focus.filter(pic).slice(0, 3).map((w) => `<img src="${pic(w)}" alt="">`).join('')}</span>${o.pinned ? '<i class="tag">📌</i>' : o.kind === 'new' ? '<i class="tag">✨</i>' : o.job === 'sound' ? '<i class="tag">🎵</i>' : ''}</button>`;
  const res = p.residents.filter((g) => alive[g] && !doors.some((o) => o.game === g)).slice(0, Math.max(1, 4 - doors.length)).map((g) => `<button class="door res" data-res="${g}" aria-label="${esc(NAMES[g])}"><span class="art">${thumb(g)}</span></button>`).join('');
  const tile = (id) => `<button class="tile s${stage(id)}${slipping(id) ? ' slip' : ''}" data-w="${id}" aria-label="${esc(byId[id].display)}"><img src="${pic(id)}" alt="" loading="lazy"><span class="stars">${stars(stage(id))}</span></button>`;
  inside.innerHTML = `<div class="sheet" style="--tint:${TINT[pid]}" role="dialog" aria-label="${esc(p.en)}"><button class="close" aria-label="Back to the street">✕</button><div class="top">${text ? `<button class="name" lang="yo" data-w="${p.sign}">${esc(text)}</button>` : ''}<span class="en">${esc(p.en)}</span><span class="lit" aria-label="${lit} of ${p.ids.length} lit">${lit}/${p.ids.length}</span></div><div class="doors">${doors.map(door).join('')}${res}</div><div class="shelf">${p.ids.map(tile).join('')}</div></div>`;
  inside.hidden = false; (inside.querySelector('.door') ?? inside.querySelector('.close')).focus({ preventScroll: true });
}
const leaveInside = () => { const back = here && inside.contains(document.activeElement) ? placeNode[here.id] : null; inside.hidden = true; here = null; back?.focus?.({ preventScroll: true }); };
inside.addEventListener('pointerdown', (e) => { const b = e.target.closest('.door, .tile, .name'); if (b) { b.classList.add('press'); sfx.tap(); setTimeout(() => b.classList.remove('press'), 160); } });
inside.addEventListener('click', (e) => {
  touched(); const t = e.target;
  if (t === inside || t.closest('.close')) return leaveInside();
  const d = t.closest('.door'); if (d) { const r = d.getBoundingClientRect(), at = [r.left + r.width / 2, r.top + r.height / 2]; return d.dataset.res ? visit(d.dataset.res, at) : launch(doors[+d.dataset.door], at); }
  const w = t.closest('[data-w]'); if (w) { say(w.dataset.w, w.classList.contains('tile') ? w : null, false); const en = inside.querySelector('.en'); en.lang = 'yo'; en.style.cssText = 'font-size:20px;opacity:1;font-weight:700'; en.textContent = byId[w.dataset.w].display; }
});
// which of the games that live at a place are really here (other prototypes come and go in this tree)
const alive = {}; for (const g of new Set(places.flatMap((p) => p.residents))) fetch(`../${g}/index.html`, { method: 'HEAD' }).then((r) => { alive[g] = r.ok; }).catch(() => {});

// ---------------------------------------------------------------- a game, played in a frame over the street
const play = $('play'), frame = play.querySelector('iframe'), leave = $('leave'); let playing = null;
function launch(o, at) {
  mine.open = { id: o.id, game: o.game, mode: o.mode, kind: o.kind, job: o.job, pack: o.pack ?? packOf[o.focus[0]]?.id, place: here?.id ?? placeOf[o.focus[0]]?.id }; put(HERE, mine);
  open(`../${o.game}/?` + new URLSearchParams({ from: 'village', path: o.id, focus: o.focus.join(','), review: o.review.join(','), level: o.level, job: o.job, ...(o.mode ? { mode: o.mode } : {}) }), o.game, at);
}
function visit(game, at) { mine.open = { id: null, game, place: here?.id }; put(HERE, mine); open(`../${game}/`, game, at); }
/** Point the frame somewhere without adding to the browser's history: the phone's back button must still leave the street in one press. */
function go(href) { try { frame.contentWindow.location.replace(href); } catch { frame.src = href; } }
function open(src, game, at = [innerWidth / 2, innerHeight * 0.6]) {
  playing = { game, before: JSON.stringify(memory), place: mine.open?.place }; leave.hidden = true; play.classList.remove('out'); play.style.setProperty('--ox', at[0] + 'px'); play.style.setProperty('--oy', at[1] + 'px');
  frame.style.visibility = ''; go(new URL(src, location.href).href); play.hidden = false; sfx.whoosh(); audio.stop(); setTimeout(() => playing && document.body.classList.add('away'), 500); // the street rests while a game is on
}
frame.addEventListener('load', () => {
  if (!playing) return; let w, at; try { w = frame.contentWindow; at = new URL(w.location.href); } catch { return; } if (at.protocol === 'about:') return;
  if (!at.pathname.includes(`/${playing.game}/`)) return finish(at.searchParams.get('done')); // the game has gone "back to the village": that is us
  frame.style.visibility = ''; w.addEventListener('pagehide', () => { frame.style.visibility = 'hidden'; });
  // a link out of the game (the finale's arrow) never needs to load the old hub at all
  w.document.addEventListener('click', (e) => { const a = e.target.closest?.('a[href]'); if (!a) return; const to = new URL(a.href, w.location.href); if (to.origin === location.origin && !to.pathname.includes(`/${playing?.game}/`)) { e.preventDefault(); e.stopPropagation(); finish(to.searchParams.get('done')); } }, true);
  try { w.navigation?.addEventListener('navigate', (e) => { if (!playing || !e.cancelable || e.hashChange) return; const to = new URL(e.destination.url); if (to.origin === location.origin && to.protocol !== 'about:' && !to.pathname.includes(`/${playing.game}/`)) { e.preventDefault(); finish(to.searchParams.get('done')); } }); } catch {}
  setTimeout(() => { try { if (playing && !w.document.querySelector('.home-btn')) leave.hidden = false; } catch {} }, 1500); // a page with no way home of its own gets ours
});
leave.addEventListener('click', () => finish(null));
async function finish(done) {
  if (!playing) return; const { before, place } = playing; playing = null; play.classList.add('out'); const old = JSON.parse(before);
  memory = seeded ? { ...memory, ...get(MEM, {}) } : get(MEM, {}); now = Date.now();
  if (done && mine.open && done === mine.open.id) { mine.recent = [...mine.recent, mine.open].slice(-12); if (mine.open.pack) mine.rounds[mine.open.pack] = (mine.rounds[mine.open.pack] ?? 0) + 1; } // only a finished game counts as played
  mine.open = null; put(HERE, mine);
  const fresh = order.filter((id) => memory[id] && !old[id]), better = order.filter((id) => memory[id] && old[id] && (memory[id].clean ?? 0) > (old[id].clean ?? 0));
  document.body.classList.remove('away'); await wait(240); play.hidden = true; go('about:blank'); leaveInside(); celebrate(fresh, better, place);
}
/** Back on the street: the windows of the words just met come on one by one. */
async function celebrate(fresh, better, place) {
  const pid = (fresh[0] && placeOf[fresh[0]].id) || place || (better[0] && placeOf[better[0]].id); if (pid) glide(pid); await wait(reducedMotion() ? 60 : 520);
  let i = 0; for (const id of [...fresh, ...better]) { light(id); const g = winOf[id]; if (g) { g.classList.remove('pop'); void g.getBoundingClientRect(); g.classList.add('pop'); if (seen(placeOf[id].id) && i < 8) { const r = g.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height / 2, 6); } } sfx.step(i++); await wait(150); }
  if (fresh.length) { sfx.cheer(); if (pid) { const r = placeNode[pid].getBoundingClientRect(); confetti(Math.min(innerWidth - 40, Math.max(40, r.left + r.width / 2)), r.top + r.height * 0.4, 30); } }
  paint(); think(); touched();
}

// ---------------------------------------------------------------- for grown-ups
const about = $('about'), grown = $('grown'); let tab = 'week', chosen = null, hold = 0, openedAt = 0;
const showAbout = (on) => { about.hidden = !on; grown.setAttribute('aria-expanded', on); grown.querySelector('span').textContent = on ? 'Close' : 'Grown-ups: hold'; if (on) { openedAt = Date.now(); sfx.pop(); render(); } };
// held for a moment to open, so small fingers stay on the street. It keeps children out; it does not check who anyone is.
grown.addEventListener('pointerdown', () => { if (!about.hidden) return; grown.classList.add('holding'); hold = setTimeout(() => { grown.classList.remove('holding'); showAbout(true); hold = -1; }, 700); });
for (const up of ['pointerup', 'pointerleave', 'pointercancel']) grown.addEventListener(up, () => { grown.classList.remove('holding'); if (hold > 0) clearTimeout(hold); });
grown.addEventListener('click', () => { if (hold === -1) { hold = 0; return; } if (!about.hidden && Date.now() - openedAt > 350) showAbout(false); });
grown.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && about.hidden) { e.preventDefault(); hold = 0; showAbout(true); } }); // a keyboard opens it at once
const word = (id) => `<span class="w"><b lang="yo">${esc(byId[id].display)}</b> <i>${esc(short(byId[id].gloss))}</i></span>`;
const usableIn = (f, k) => k.ids.filter((id) => f.usable(byId[id])), accepts = (f, k) => usableIn(f, k).length >= Math.max(1, f.minFocus ?? 1);
function packOffer(k, f) {
  const ids = usableIn(f, k).sort((a, b) => stage(a) - stage(b) || order.indexOf(a) - order.indexOf(b)), focus = []; for (const id of ids) if (focus.length < Math.min(4, f.maxFocus ?? 4) && !focus.some((q) => clash(q, id, f))) focus.push(id);
  const e = focus.map((id) => memory[id]).filter(Boolean), c = e.length === focus.length && e.length ? e.reduce((a, x) => a + x.clean, 0) / e.length : 0;
  return tag({ kind: e.length ? 'again' : 'new', game: f.game, mode: f.mode ?? null, job: f.job, level: c >= 5 ? 3 : c >= 2 ? 2 : 1, focus, review: ids.filter((id) => !focus.includes(id) && memory[id]).slice(0, LIMITS.review), pack: k.id });
}
let acts = [];
function render() {
  now = Date.now(); acts = []; const act = (fn) => acts.push(fn) - 1, met = order.filter((id) => memory[id]), slip = met.filter(slipping), young = met.filter((id) => !slip.includes(id) && stage(id) === 1), firm = met.filter((id) => !slip.includes(id) && stage(id) >= 2);
  const tabs = [['week', 'This week'], ['topic', 'Reinforce a topic'], ['progress', 'Progress'], ['class', 'Teachers']];
  let h = '';
  if (tab === 'week') {
    const three = [...[...slip].sort((a, b) => recall(memory[a], now) - recall(memory[b], now)).slice(0, 2), ...order.filter((id) => !memory[id])].slice(0, 3), o = offers[0], toned = three.find((id) => /[\u0300\u0301]/.test(byId[id].display.normalize('NFD')));
    h = `<h2>This week: three words, five minutes</h2><p>Chosen for this child on this device: ${slip.length ? 'words that are starting to slip, then the next new ones' : 'the next words on the street'}.</p>${three.map((id) => `<div class="say"><img src="${pic(id)}" alt=""><div><b lang="yo">${esc(byId[id].display)}</b><i>${esc(short(byId[id].gloss))}${memory[id] ? ' · met before' : ' · new'}</i></div><button class="hear" data-hear="${id}" aria-label="Hear ${esc(byId[id].display)}">▶</button></div>`).join('')}
    <h3>Say them at home</h3><p>Point at the real thing and say the word. Let your child hear it several times across the day. There is no need to ask them to repeat it: hearing it from you is the lesson.</p>
    ${o ? `<h3>One game</h3><p><b>${esc(NAMES[o.game])}</b> with ${o.focus.map(word).join(' ')}</p><button class="act main" data-act="${act(() => launch(o))}">Play it now</button>` : ''}
    ${toned ? `<h3>One thing to notice</h3><p>Yorùbá is a tone language: the tune of a word is part of the word. The marks over the vowels show the tune: <b>´</b> is a high note, <b>\`</b> is a low note, and a vowel with no mark is the middle note. Listen for the tune of <b lang="yo">${esc(byId[toned].display)}</b>.</p>` : ''}
    <p style="margin-top:16px"><small>On the street, the glowing places are the model's suggestions for now. Every other place is open too: your child cannot choose wrongly.</small></p>`;
  } else if (tab === 'topic') {
    const k = packs.find((x) => x.id === chosen) ?? packs.find((x) => x.id === mine.pin) ?? packs[0], p = placeById[k.place], yes = fits.filter((f) => accepts(f, k)).sort((a, b) => usableIn(b, k).length - usableIn(a, k).length), no = fits.filter((f) => !accepts(f, k));
    h = `<h2>Reinforce a topic</h2><p>Choose what you want your child to practise. You get the games that can play it, and you can pin it so its place glows on the street.</p>
    <select id="pick" aria-label="Topic">${places.map((pl) => `<optgroup label="${esc(pl.en)}: ${esc(pl.topic)}">${pl.packs.map((x) => `<option value="${x.id}"${x === k ? ' selected' : ''}>${esc(x.en)} (${x.ids.length} words)</option>`).join('')}</optgroup>`).join('')}</select>
    <h3>${esc(k.en)}</h3><p>After this, your child can ${esc(k.canDo)}. Found at: ${esc(p.en)}. Lit so far: ${k.ids.filter((id) => memory[id]).length} of ${k.ids.length}.</p><p>${k.ids.map(word).join('')}</p>
    <button class="act main" data-act="${act(() => { mine.pin = mine.pin === k.id ? null : k.id; mine.from = 'parent'; put(HERE, mine); think(); render(); })}">${mine.pin === k.id ? 'Unpin from the street' : 'Pin to the street'}</button>
    <h3>Games that can play this pack (${yes.length})</h3><div class="games">${yes.map((f) => `<button class="act" data-act="${act(() => { showAbout(false); here = p; launch(packOffer(k, f)); })}">${esc(fitName(f))} · ${usableIn(f, k).length} of ${k.ids.length} words</button>`).join('')}</div>
    <details><summary>Games that refuse this pack (${no.length})</summary><p>${no.map((f) => esc(fitName(f))).join(', ') || 'None'}.</p><p><small>A game refuses a word it cannot show honestly: no clear picture, no clean syllable clips, a tune that is not clear enough to teach from, or a scene that has no such thing in it.</small></p></details>
    ${p.missing ? `<div class="need"><b>Recording needed.</b> This place promises more than the recordings can give yet:<br>${p.missing.map(esc).join('<br>')}</div>` : ''}`;
  } else if (tab === 'progress') {
    const last = Math.max(0, ...met.map((id) => memory[id].t)), pin = packs.find((x) => x.id === mine.pin);
    h = `<h2>${met.length} of ${order.length} windows lit</h2><p>${met.length ? `Last played ${new Date(last).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}. ` : ''}Known well: ${firm.length}. Still new: ${young.length}. Worth another visit: ${slip.length} (their windows flicker).</p>
    <table><tr><th>Place</th><th class="n">Lit</th><th class="n">Known</th><th class="n">Flickering</th><th class="n">Words</th></tr>${places.map((pl) => `<tr><td>${esc(pl.en)}<br><small>${esc(pl.topic)}</small></td><td class="n">${pl.ids.filter((id) => memory[id]).length}</td><td class="n">${pl.ids.filter((id) => stage(id) >= 2).length}</td><td class="n">${pl.ids.filter(slipping).length}</td><td class="n">${pl.ids.length}</td></tr>`).join('')}</table>
    ${pin ? `<h3>Result card: ${esc(pin.en)}</h3><p>${mine.rounds[pin.id] ?? 0} games finished · ${pin.ids.filter((id) => memory[id]).length} of ${pin.ids.length} words lit · ${pin.ids.filter((id) => stage(id) >= 2).length} known. <small>Show this screen to the teacher. It is a record of effort, not a test.</small></p>` : ''}
    <h3>Known well (${firm.length})</h3>${firm.map(word).join('') || '<i>None yet</i>'}<h3>Still new (${young.length})</h3>${young.map(word).join('') || '<i>None yet</i>'}<h3>Worth another visit (${slip.length})</h3>${slip.map(word).join('') || '<i>None yet</i>'}
    <h3>No login</h3><p>These are estimates from how your child has played, kept on this device only. Nothing is sent anywhere. To move to another phone, save a file here and load it there.</p>
    <button class="act" data-act="${act(save)}">Save progress to a file</button><button class="act" data-act="${act(() => $('load').click())}">Load a file</button><input id="load" type="file" accept="application/json,.json" hidden><button class="act" data-act="${act(() => { if (confirm('Switch off every window on this device?')) { localStorage.removeItem(MEM); localStorage.removeItem(HERE); location.href = location.pathname; } })}">Start over on this device</button>`;
  } else {
    const k = packs.find((x) => x.id === chosen) ?? packs[0], link = `${location.origin}${location.pathname}?pack=${k.id}&from=class`;
    h = `<h2>A link is the class code</h2><p>Choose this week's pack and send the link to your class (a message, a slide, a printed slip). Opening it pins that place on each child's street. There are no accounts and no names, and nothing comes back to you automatically.</p>
    <select id="pick" aria-label="Pack">${places.map((pl) => `<optgroup label="${esc(pl.en)}: ${esc(pl.topic)}">${pl.packs.map((x) => `<option value="${x.id}"${x === k ? ' selected' : ''}>${esc(x.en)} (${x.ids.length} words)</option>`).join('')}</optgroup>`).join('')}</select>
    <p><input type="text" id="link" readonly value="${esc(link)}" aria-label="Class link"></p><button class="act main" data-act="${act(async () => { try { await navigator.clipboard.writeText(link); } catch { $('link').select(); } const b = about.querySelector('[data-copied]'); if (b) b.textContent = 'Copied'; })}" data-copied>Copy the link</button>
    <h3>What the class will be able to do</h3><p>${esc(k.canDo[0].toUpperCase() + k.canDo.slice(1))}: ${k.ids.map(word).join('')}</p>
    <h3>How you find out who played</h3><p>Each child's Progress tab shows a result card for the pinned pack: games finished and words lit. They show it to you, or a parent sends a picture of it. It is self-reported: evidence of effort, not an exam.</p>
    <p><small>This is an idea being tried, not a finished feature: there is no board mode, worksheet or exit check yet.</small></p>`;
  }
  about.innerHTML = `<nav role="tablist">${tabs.map(([id, t]) => `<button role="tab" data-tab="${id}" aria-selected="${id === tab}">${t}</button>`).join('')}</nav><div class="body">${h}</div>`;
}
function save() { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'my-street', v: 1, saved: new Date().toISOString(), memory, street: mine }, null, 1)], { type: 'application/json' })); a.download = 'my-street-progress.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
about.addEventListener('click', (e) => { const t = e.target.closest('[data-tab], [data-act], [data-hear]'); if (!t) return; if (t.dataset.tab) { tab = t.dataset.tab; sfx.tap(); render(); } else if (t.dataset.hear) { audio.stop(); audio.play(sound(t.dataset.hear))?.catch(() => {}); } else { if (t.classList.contains('main') && tab === 'week') showAbout(false); acts[+t.dataset.act]?.(); } });
about.addEventListener('change', async (e) => {
  if (e.target.id === 'pick') { chosen = e.target.value; render(); return; }
  if (e.target.id !== 'load' || !e.target.files[0]) return;
  try { const d = JSON.parse(await e.target.files[0].text()); if (d.app !== 'my-street' || typeof d.memory !== 'object' || !d.memory) throw new Error('not a progress file'); const m = {}; for (const [id, x] of Object.entries(d.memory)) if (byId[id] && x && typeof x.t === 'number') m[id] = { n: +x.n || 0, clean: +x.clean || 0, missed: !!x.missed, t: x.t, s: +x.s || undefined, jobs: typeof x.jobs === 'object' && x.jobs ? x.jobs : {} }; put(MEM, m); location.href = location.pathname; } catch { alert('That file is not a My Street progress file.'); }
});

// ---------------------------------------------------------------- begin
layout(); addEventListener('resize', () => { layout(); nudges(); }); paint(); think();
// Escape steps back out of whatever is open (a game in the frame keeps its own keys)
addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (!card.hidden) card.hidden = true; else if (!about.hidden) showAbout(false); else if (!inside.hidden) leaveInside(); });
const first = [...hot.entries()].find(([, l]) => l.some((o) => o.pinned))?.[0] ?? [...hot.entries()].find(([, l]) => l.some((o) => o.best))?.[0] ?? 'home'; glide(first, false);
// A first look along the street: it opens one screen short and rolls up to the glowing place, so a child sees that the street goes on both ways.
if (!reducedMotion() && street.scrollLeft > 0) { const to = street.scrollLeft, t0 = lastTouch; street.scrollLeft = Math.max(0, to - innerWidth * 0.85); setTimeout(() => { if (lastTouch === t0 && $('inside').hidden && $('play').hidden) glide(first); }, 350); }
drift(); nudges();
if (url.get('pack')) history.replaceState(null, '', location.pathname + (seeded ? `?seed=${seeded}` : ''));
window.__city = { places, packs, order, spots: world.spots, G, get offers() { return offers; }, get hot() { return hot; }, get memory() { return memory; }, get here() { return here; }, get doors() { return doors; }, get playing() { return playing; }, get recent() { return mine.recent; }, get pin() { return mine.pin; }, alive, enter, glide, seen, doorsFor, stage, fits, byId, readyAt: Math.round(performance.now()),
  /** For tests and for links: one pack in one game, as the grown-ups' panel starts it. */
  launchPack(pack, game, mode = null) { const k = packs.find((x) => x.id === pack), f = fits.find((x) => x.game === game && (x.mode ?? null) === mode); here = placeById[k.place]; launch(packOffer(k, f)); },
  about(t) { tab = t; showAbout(true); }, ready: true };
