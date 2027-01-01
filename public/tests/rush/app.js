// Lunch Rush: people come to the counter and say what they want; pick it up and give it to them. The picture of it is under a lid that lifts after a
// few seconds, so whoever understands what was said is already on the way. rules.js decides everything; this file draws it, sounds it and passes touches on.
// Nothing is ever locked: a touch counts at once, whoever is speaking and whatever is in the air.
// Nothing is explained on a card. A new order arrives with its picture and its words written out, the thing it asks for lands on the worktop at that moment, and
// an arrow points at the next touch for anybody who hesitates (hint). Only what has been heard before comes under a lid.
//   ?shift=7  opens that shift (7 is the long lunch, 8 the night shift)      ?fresh  as if nobody had played here before      ?go  starts without the card (for checks)
import { audio, sfx, memory, path, reducedMotion, first as showMe } from '../engine/engine.js';
import { recordingOf, usable } from '../engine/recording.js';
import { loadSentences } from '../engine/sentences.js';
import { actor, animalActor, FACES } from '../artkit/puppet.js';
import { bounds, paintFrame } from '../artkit/core.js';
import { ORDERS, THINGS, HOT, SHIFTS, LONG, NIGHT, GOLDS, COMES, shiftOf, worktop } from './orders.js';
import { Shift, times } from './rules.js';
import { Bot } from './bots.js';
import { aspect, backdrop, DOWN, layout, PIC, sprite } from './scene.js';

const Q = new URLSearchParams(location.search), KEEP = 'yo-rush-v1', $ = (id) => document.getElementById(id), KIT = new URL('../content/', import.meta.url).href, calm = reducedMotion();
const blank = () => ({ shift: 1, stars: {}, best: {}, ear: {}, heard: {}, told: {}, plates: 0, purse: 0, caught: {}, have: {}, me: null }), kept = (() => { if (Q.has('fresh')) return blank(); try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEEP) || '{}') }; } catch { return blank(); } })(), save = () => { if (!Q.has('fresh')) try { localStorage.setItem(KEEP, JSON.stringify(kept)); } catch {} };
const cv = $('c'), screen2d = cv.getContext('2d'), hot = $('hot'), card = $('card'), BLACK = '#211c1b';
let x = screen2d; // drawing goes here: the screen, or for a moment a picture on a card
// there used to be three short shifts, now six: what was won in the old ones is kept
if (!kept.six) { const to = { 1: 2, 2: 4, 3: 6, 4: LONG, 5: NIGHT }, move = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [to[k] ?? k, v])); Object.assign(kept, { six: 1, stars: move(kept.stars), best: move(kept.best), shift: { 2: 3, 3: 5, 4: LONG }[kept.shift] ?? 1 }); save(); }
let n = Math.min(NIGHT, Math.max(1, +Q.get('shift') || kept.shift)), G = null, L = null, layers = null, dpr = 1, zoom = 1, clock = 0, running = false, LINES = {}, ms = {};

// ---- what is said: only recordings that may be played, whole
async function load() {
  const [content, ex] = await Promise.all(['content.json', 'examples.json'].map((f) => fetch(KIT + f).then((r) => r.json()))), by = Object.fromEntries(content.words.map((w) => [w.id, w])), S = await loadSentences({ byId: by }), raw = Object.fromEntries(ex.examples.map((e) => [e.id, e]));
  for (const [k, o] of [...Object.entries(ORDERS), ['hot', { ex: HOT }]]) {
    if (o.ex) { const e = S.sentence(o.ex), r = raw[o.ex]; if (!e || r.captureFault || r.checks?.length) continue; LINES[k] = { yo: e.display, en: e.gloss[0].toUpperCase() + e.gloss.slice(1).replace(/[.!?]?$/, (m) => m || '.'), url: e.url, ms: e.durationS * 1000, tokens: e.words }; }
    else { const w = by[THINGS[o.name].word], r = usable(w) && (await recordingOf(w.id, 'hear', { words: content.words })); if (!r || r.standIn) continue; LINES[k] = { yo: r.display, en: THINGS[o.name].en, url: r.url, ms: w.durationS * 1000 }; }
    ms[k] = LINES[k].ms / 1000;
  }
}
const ready = load();
function cut() { audio.stop(); }
async function speak(k) { cut(); const l = LINES[k]; if (!l) return; if (audio.ctx.state !== 'running') audio.ctx.resume().catch(() => {}); G_LOG.push({ order: k, url: l.url }); await audio.play(l.url).catch(() => {}); }
const G_LOG = [];

// ---- the people
const CAST = ['father', 'beads', 'grandfather', 'lowcut', 'mother', 'tall', 'grandmother', 'natural', 'rows', 'bunches', 'puffs'], GROWN = new Set(['father', 'mother', 'grandfather', 'grandmother']); let turn = 0;
const crowd = new Map(), leaving = []; // customer id -> how they are drawn
function person(name, seat, s) { const grown = GROWN.has(name), k = s * (grown ? 1 : .98), a = actor(name, { s: k, face: 'neutral' }); return { a, name, seat, k, base: a.t.p.base * a.c.small, small: a.c.small, item: null, jump: -9 }; }
/** The animals come to lunch like anybody else. They answer to what the people answer to, in their own way. */
const guests = () => COMES.filter((b) => b.animal && kept.have[b.id]).map((b) => b.id);
function guest(id, seat) {
  const g = animalActor(id), b = bounds(g.items()), p = { x: 0, up: 0, base: 0 }, act = (n) => { if (!g.t.busy) g.act(n); return a; }; let trip = null;
  const a = { t: { p, cut() { return a; } }, c: { small: 1 }, items: () => g.items(), step(ms, c) { g.step(ms, c); if (trip) { trip.t = Math.min(1, trip.t + ms / trip.ms); p.x = trip.from + trip.dx * trip.t; p.up = Math.abs(Math.sin(trip.t * 9)) * 10; if (trip.t === 1) { trip = null; p.up = 0; } } return a; },
    go(dx, ms) { trip = { from: p.x, dx, ms, t: 0 }; return a; }, hop() { return act('joy'); }, say(ms) { return ms ? act('ask') : a; }, shake() { return act('no'); }, face(f) { return /joy|smile/.test(f) ? act('joy') : f === 'puffed' ? act('chew') : a; }, leanIn() { return a; }, joints() { return a; } };
  return { a, b, name: id, seat, k: 1, base: 0, small: 1, item: null, jump: -9 };
}
const personK = () => (L.wide ? .4 : .44);
function drawPerson(v, seat) { if (v.b) { const s = L.seats[seat], b = v.b, k = (L.counter - s.head + 6) / (b[3] - b[1]); x.save(); x.translate(s.x + v.a.t.p.x - (b[0] + b[2]) / 2 * k, L.counter + 4 - b[3] * k - v.a.t.p.up); x.scale(k, k); paintFrame(x, v.a.items(), Math.max(.4, Math.ceil(dpr * k * 5) / 5)); x.restore(); if (v.item) pic(sprite(PIC[v.item], fit(v.item, 74, 58)), s.x + v.a.t.p.x, L.counter - 22); return; } const s = L.seats[seat], neck = s.head + 138 * v.k * v.small, dy = L.counter - s.head, u = Math.max(.1, Math.min(2.2, dpr * v.k)); x.save(); x.translate(s.x, neck + v.base * v.k); x.scale(v.k, v.k); paintFrame(x, v.a.items(), Math.ceil(u * 5) / 5); x.restore(); if (v.item) { const q = sprite(PIC[v.item], fit(v.item, 74, 58)); pic(q, s.x + v.a.t.p.x * v.k, L.counter - Math.min(26, dy * .2) - v.a.t.p.up * v.k); } }

// ---- small moving things, all on the page's own clock
const later = [], flyers = [], bits = [], pops = [], bump = {}; const after = (t, f) => later.push({ at: clock + t, f });
const fit = (name, w, h) => Math.min(w, h * aspect(PIC[name] ?? name));
const pic = (q, X, Y, sx = 1, sy = sx, r = 0) => { x.save(); x.translate(X, Y); if (r) x.rotate(r); x.scale(sx, sy); x.drawImage(q.c, -q.w / 2, -q.h / 2, q.w, q.h); x.restore(); };
const spring = (t, k = .3) => (calm || t > .7 ? 0 : k * Math.exp(-7 * t) * Math.cos(t * 26));
const hit = (id) => { bump[id] = clock; }, squash = (id, k) => spring(clock - (bump[id] ?? -9), k);
const slotAt = (k) => { const s = L.slots[k]; return { x: s.x, y: s.y, w: fit(k, s.w * .84, s.d * .8) }; }, chest = (i) => ({ x: L.seats[i].x, y: L.counter - 24, w: 74 }), plateAt = (i) => ({ x: L.seats[i].plate.x, y: L.counter + 38, w: 92 });
function fly(name, a, b, o = {}) { const d = Math.hypot(b.x - a.x, b.y - a.y), f = { name, a, b, t: 0, dur: o.dur ?? .13 + d / 3200, arc: o.arc ?? Math.min(90, 24 + d * .22), spin: o.spin ?? 0, land: o.land, tag: o.tag, from: o.from ?? 0 }; if (calm) f.arc = 0; flyers.push(f); return f; }
const where = (f) => { const t = Math.min(1, f.t / f.dur), e = 1 - (1 - t) ** 2; return { x: f.a.x + (f.b.x - f.a.x) * e, y: f.a.y + (f.b.y - f.a.y) * e - Math.sin(Math.PI * e) * f.arc, w: f.a.w + (f.b.w - f.a.w) * e, e }; };
function spray(X, Y, c, k = 7, to = null) { if (calm) k = Math.min(k, 3); for (let i = 0; i < k; i++) { const a = -Math.PI * (.15 + .7 * Math.random()), v = 130 + Math.random() * 190; bits.push({ x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, c, to, r: to ? 7 : 3 + Math.random() * 3, hold: .22 + Math.random() * .18 }); } }
const pop = (text, X, Y, o = {}) => pops.push({ text, x: X, y: Y, t: 0, size: o.size ?? 22, c: o.c ?? '#fff', life: o.life ?? .95 });

/** What just happened to somebody, said on the person it happened to: the newest thing takes the place of the last. lines: [{ text, c, ear, heart }]. */
const news = []; const tell = (i, lines, life = 1.15) => { news[i] = { lines, t: 0, life }; };
const more = (i, l) => { const q = news[i]; if (q && q.t < q.life) { if (q.lines.length > 1) q.lines.shift(); q.lines.push(l); q.life = Math.max(q.life, q.t + 1); } else tell(i, [l]); };
const heartPath = (X, Y, k) => { x.save(); x.translate(X - 12.5 * k, Y - 12 * k); x.scale(k, k); x.fill(HEART); x.restore(); }, HEART = new Path2D('M12.5 23 C4 16 1 12 1 7 C1 0 10 -1 12.5 5 C15 -1 24 0 24 7 C24 12 21 16 12.5 23Z');
function saying(i, q) {
  const s = L.seats[i], size = 17, lh = 22, wide = (l) => x.measureText(l.text).width + (l.ear ? 20 : 0) + (l.heart ? 24 : 0); x.font = `700 ${size}px Andika`; const w = Math.max(...q.lines.map(wide)) + 20, h = q.lines.length * lh + 8, room = L.wide ? 1 : Math.min(1, (L.w / L.seats.length - 4) / (w + 5)), X = Math.max(w * room / 2 + 5, Math.min(L.w - w * room / 2 - 5, s.x)), Y = L.counter - 8 - h / 2, k = room * (calm ? 1 : .7 + .3 * Math.min(1, q.t / .12) + spring(q.t, .18));
  x.save(); x.globalAlpha = Math.max(0, Math.min(1, (q.life - q.t) / .18)); x.translate(X, Y); x.scale(k, k); x.fillStyle = '#fff'; rrect(-w / 2 - 2.5, -h / 2 - 2.5, w + 5, h + 5, 12); x.fill(); x.fillStyle = BLACK; rrect(-w / 2, -h / 2, w, h, 10); x.fill(); x.textAlign = 'left'; x.textBaseline = 'middle';
  q.lines.forEach((l, j) => { let a = -wide(l) / 2; const y = -h / 2 + 4 + lh * (j + .5); if (l.ear) { const e = sprite('ear', 16); x.drawImage(e.c, a - 2, y - e.h / 2, e.w, e.h); a += 20; } x.fillStyle = l.c ?? '#fff'; x.fillText(l.text, a, y); if (l.heart) { x.fillStyle = '#ff6a55'; heartPath(a + x.measureText(l.text).width + 14, y, .75); } }); x.restore();
}
const GOLD = '#ffd34d', ROSE = '#ff9a82';

// ---- show me first: a ring round the next right touch for an order that is new, one person at a time (rules.js, ring)
let ringed = null; const given = new Set();
function ringAt(c) {
  if (!running || G.over || c.phase !== 'want') return null; const o = ORDERS[c.order], h = G.hand; if (o.do) return btn[o.do === 'plate' ? 'plate' + c.seat : o.do]; if (h && o.take.includes(h.item)) return btn['seat' + c.seat];
  const k = o.take.find((q) => G.tops.includes(q) && G.out(q) && (!G.stock[q] || G.stock[q].n)) ?? o.take.find((q) => G.tops.includes(q)); return btn[k && THINGS[k].plated && G.clean < 1 && !(h && THINGS[h.item].plated) ? 'sink' : k];
}
const askRing = (c) => { ringed = showMe.ask(c.order, () => ringAt(c)) ? c : null; }, dropRing = (met = false) => { if (!ringed) return; if (met) given.add(ringed.order); showMe.end(met); ringed = null; };
function ringNext() { if (ringed && (G.seats[ringed.seat] !== ringed || !ringed.ring)) dropRing(); if (ringed) return; const c = G.seats.find((q) => q?.ring && q.phase === 'want' && q.begun); if (c) askRing(c); }

// ---- what the rules say has happened
const at = (c) => L.seats[c.seat];
let lastNo = -9; const gone = (was) => (was > 1 ? [{ text: `×${was} gone` }] : []);
const ON = {
  come({ c }) { const s = at(c); let name; do name = CAST[turn++ % CAST.length]; while ([...crowd.values()].some((v) => v.name === name)); const zoo = guests(), v = zoo.length && turn % 7 === 3 && ![...crowd.values()].some((q) => q.b) ? guest(zoo[(turn / 7 | 0) % zoo.length], c.seat) : person(name, c.seat, personK()), side = s.x > L.w / 2 || (G.seats.length === 1) ? 1 : -1; v.side = side; v.a.t.p.x = side * ((side > 0 ? L.w - s.x : s.x) + 90) / v.k; v.a.go(-v.a.t.p.x * v.k, 300, 'run'); v.in = clock; crowd.set(c.id, v); sfx._noise(.12, .05, 900, 300); },
  say({ c, order, ms: m }) { speak(order); if (order !== 'hot' && c.said === 1 && !c.ring && !ringed && given.has(order)) showMe.ask(order, () => null); if (order === 'hot') note('hot', c); else if (c.shown) { if (!hold || hold === c) note(order, c, { more: c.teach ? NOTE[order]?.() : '' }); } else { hold = null; quiet(); if ((kept.told.lid ?? 0) < 3 && (kept.ear[order] ?? 0) < 1 && c.said === 1) { kept.told.lid = (kept.told.lid ?? 0) + 1; tip('You’ve heard this one. Beat the lid!', c); hold = c; } }
    const v = crowd.get(c.id); v?.a.say(m); if (v) v.jump = clock; hit('ask' + c.seat); },
  teach({ c, order }) { hit('ask' + c.seat); note(order, c, { more: NOTE[order]?.() }); hold = c; const o = ORDERS[order]; for (const k of G.tops) if ((o.take?.length === 1 && o.take[0] === k) || o.do === k) { hit(k); after(.12, () => { spray(L.slots[k].x, L.slots[k].y, '#ffd34d', 8); sfx._tone(520, .16, 'triangle', .1, 1.6); }); } },
  early({ c }) { hit('ask' + c.seat); sfx.tick(); tell(c.seat, [{ text: 'Listen first!' }], .9); },
  hush({ c }) { cut(); crowd.get(c.id)?.a.say(0); },
  again({ c }) { crowd.get(c.id)?.a.leanIn(-8, 160); hit('ask' + c.seat); kept.told.again = (kept.told.again ?? 0) + 1; },
  show({ c }) { hit('ask' + c.seat); if (!hold || hold === c) { hold = null; note(c.order, c); } const b = at(c).bubble; flyers.push({ name: 'lid', a: { x: b.x + b.w / 2, y: b.y + 24, w: 58 }, b: { x: b.x + b.w * .9, y: b.y - 60, w: 50 }, t: 0, dur: .4, arc: 30, spin: 2.4, fade: true }); sfx.tick(); },
  take({ thing, n: k, hot: h }) { hit(thing); const a = slotAt(thing); fly(PIC[thing], a, { ...inHand(k > 1 ? 1 : 0, k), w: handW(thing) }, { tag: 'hand', dur: .15, arc: 40, land: () => hit('hand') }); sfx._tone(k > 1 ? 640 : 480, .09, 'triangle', .14, 1.5); if (h > .3) { sfx._noise(.25, .05, 5000, 2500); pop('Still hot!', a.x, a.y - 44, { size: 20 }); } },
  back({ thing, n: k, quiet }) { const from = lift(thing), to = slotAt(thing); for (let i = quiet ? 1 : 0; i < k; i++) fly(PIC[thing], { ...from[i] }, to, { dur: .17, arc: 30, land: () => hit(thing) }); if (!quiet) sfx._tone(330, .07, 'triangle', .08, .8); },
  none({ thing }) { hit(thing); sfx.tick(); }, nothing({ id, keep }) { if (id) hit(id); if (id === 'sink') pop('All clean!', Math.max(56, L.slots.sink.x), L.slots.sink.y - 40, { size: 20 }); sfx.tick(); if (keep && G.hand) crowd.get(keep.id)?.a.shake(1); },
  noplate() { hit('sink'); shakeAt.sink = clock; sfx.bump(); pop('Wash up!', Math.max(56, L.slots.sink.x), L.slots.sink.y - 40, { size: 20 }); },
  give({ c, item }) { const from = drag0 ?? lift(item, true)[0], to = G.s.sit && THINGS[item].plated ? plateAt(c.seat) : { ...chest(c.seat), w: fit(item, 74, 58) }, v = crowd.get(c.id); if (v) v.coming = item; fly(PIC[item], from, to, { land: () => { hit('plate' + c.seat); if (v) { v.coming = null; if (!(G.s.sit && THINGS[item].plated)) v.item = item; else v.dish = item; v.a.hop(1, 16, 80); } sfx._tone(190, .08, 'sine', .22, .6); sfx._noise(.05, .1, 2600, 900); } }); },
  /** Refused: the dish goes all the way to them and comes all the way back, and their bubble says no to it. */
  wrong({ c, item, was }) {
    if (c === ringed) { dropRing(); askRing(c); }
    const v = crowd.get(c.id), s = at(c); if (v) { v.no = { item: item ?? 'plate', until: clock + 1.15 }; v.a.t.cut(); v.a.joints({ hr: 0, hx: 0 }, 1); v.a.shake(3).face('yuck'); v.mood = null; after(1.2, () => v.a.face('neutral')); } hit('ask' + c.seat); shakeAt['seat' + c.seat] = clock; hold = null; quiet();
    if (item) { const from = lift(item, true)[0], to = { ...chest(c.seat), w: from.w }; fly(PIC[item], from, to, { dur: .13, land: () => { sfx.bump(); sfx._noise(.08, .14, 1200, 300); fly(PIC[item], to, slotAt(item), { dur: .42, arc: 90, spin: 6.28, land: () => hit(item) }); } }); } else sfx.bump();
    const drink = item && ORDERS[c.order].take?.length > 1 && !ORDERS[c.order].take.includes(item); tell(c.seat, [{ text: drink ? 'That’s a drink!' : item ? `Not ${THINGS[item].en}!` : 'Not finished yet!', c: ROSE }, ...gone(was)], 1.4); lastNo = clock; broke(was);
  },
  hot({ c }) { crowd.get(c.id)?.a.face('surprised'); after(.2, () => sfx._noise(.4, .08, 6000, 2500)); },
  paid({ c, order, item, ear, coins, x: k, tried }) {
    if (c === ringed) dropRing(true); c.ring = false;
    // the ticked sign is not put up while somebody else is speaking under a lid: it would pass for their words
    const v = crowd.get(c.id), s = at(c); if (!hold || hold === c || !G.seats.includes(hold)) { hold = null; if (!G.talk || G.talk.c.shown) { const first = ear && (kept.told.beat ?? 0) < 2; if (first) { kept.told.beat = (kept.told.beat ?? 0) + 1; } note(order, c, { tick: true, more: first ? 'By ear! You beat the lid.' : '' }); if (first) keep = clock + 1.6; } else quiet(); } if (item) kept.plates++; if (ear) for (const id of [ORDERS[order].word ?? THINGS[ORDERS[order].name].word]) memory.seen(id, true, { kind: 'chosen', choices: G.tops.length });
    after(ORDERS[order].do ? .05 : .17, () => { if (!L) return; v?.a.face(ear ? 'joy' : 'smile'); if (ear) { v?.a.hop(k > 2 ? 2 : 1, 34, 95); sfx.step(Math.min(13, G.streak + 1)); setTimeout(() => sfx._tone(1568, .12, 'sine', .07), 70); } else sfx.pop(); tell(c.seat, ear ? [{ text: `By ear ×${k}`, c: GOLD, ear: true }, G.s.lives && G.lives < G.s.lives ? { text: `+${coins}   ${G.streak % 8} of 8`, heart: true } : { text: `+${coins}` }] : tried ? [{ text: 'Second try' }, { text: `+${coins}` }] : c.open ? [{ text: `+${coins}` }] : [{ text: 'Saw it' }, { text: `+${coins}` }]); spray(s.x, L.counter - 40, '#ffd34d', Math.min(16, ear ? 5 + k * 2 : 4), coinAt()); hud(); });
  },
  two({ c, coins }) { after(.3, () => { more(c.seat, { text: `Two in one trip +${coins}`, c: GOLD }); sfx._tone(880, .1, 'triangle', .1, 1.5); hud(); }); },
  eat({ c }) { after(.4, () => crowd.get(c.id)?.a.face('puffed')); },
  clear({ c }) { const v = crowd.get(c.id); if (v) v.dish = null; fly('used', plateAt(c.seat), sinkAt(), { spin: 6.28, arc: 120, land: () => { hit('sink'); sfx._noise(.12, .12, 3000, 600); } }); sfx.whoosh(); },
  leave({ c }) { const v = crowd.get(c.id); if (!v) return; crowd.delete(c.id); v.gone = clock + .34; leaving.push(v); },
  heart({ c }) { after(.35, () => { more(c.seat, { text: 'Eight in a row: +1', c: GOLD, heart: true }); news[c.seat].life = news[c.seat].t + 1.6; spray(at(c).x, L.counter - 40, '#ff6a55', 6, heartAt()); sfx.cheer(); hud(); }); },
  lost({ c, cost, was }) { const v = crowd.get(c.id); if (v) { crowd.delete(c.id); v.a.t.cut(); v.a.face('sad').shake(1); v.gone = clock + .3; v.slow = true; leaving.push(v); if (v.dish) v.dish = null; } sfx.soft(); tell(c.seat, [{ text: G.s.lives ? 'They left! −1' : cost ? `They left! −${cost}` : 'They left!', c: ROSE, heart: !!G.s.lives }, ...gone(was)], 1.6); if (hold === c) hold = null; broke(was); if (cost) { const q = coinAt(); after(.25, () => pop(`−${cost}`, q.x + 34, q.y + 34, { c: ROSE, size: 24, life: 1.5 })); } if (!c.shown && c.begun) { note(c.order, c, { more: 'They wanted this.' }); keep = clock + 2.6; } if (G.s.lives) { const l = $('lives'); l.classList.remove('hurt'); void l.offsetWidth; l.classList.add('hurt'); if (!kept.told.heart && clock > keep) { kept.told.heart = 1; tip('Eight by ear in a row wins the heart back.'); } } },
  wash({ n: k }) { hit('sink'); sfx.splash(); spray(L.slots.sink.x, L.slots.sink.y, '#bcd9f0', 5 + k * 2); }, washed() { hit('stack'); sfx._tone(1250, .07, 'sine', .08, 1.1); },
  chore({ thing }) { hit(thing); if (thing === 'pot') { sfx._tone(700, .2, 'square', .04, .8); sfx._noise(.05, .16, 4000, 1500); } else { sfx.splash(); spray(L.slots.cloth.x, L.slots.cloth.y, '#bcd9f0', 8); } },
  ready({ thing }) { hit(thing); }, end() { finish(); },
};
const heartAt = () => { const r = $('lives').getBoundingClientRect(); return { x: (r.left + r.width / 2) / zoom, y: r.top / zoom + 12 }; };
const shakeAt = {}, handW = (k) => fit(k, 92, 74), sinkAt = () => ({ x: L.slots.sink.x + L.slots.sink.w * .17, y: L.slots.sink.y, w: 56 }), coinAt = () => { const r = $('coins').getBoundingClientRect(); return { x: r.left / zoom + 14, y: r.top / zoom + 9 }; };
/** Where the thing in the hand is on the screen now (perhaps still on its way up), and takes it out of the hand's picture. */
function lift(item, one) { const l = flyers.filter((f) => f.tag === 'hand'), out = l.map((f) => { const w = where(f); return { x: w.x, y: w.y, w: w.w }; }); if (one && l.length) { flyers.splice(flyers.indexOf(l[0]), 1); } else for (const f of l) flyers.splice(flyers.indexOf(f), 1); const w = handW(item); while (out.length < 2) out.push({ ...inHand(0, 1), w }); return out; }
let noteT = -9, keep = -9, hold = null; // hold: somebody whose words are being taught; their words stay up until they are served, or until somebody speaks under a lid
/** What is true of a new order and not in its translation. */
const NOTE = { ebi: () => 'Word for word, hunger is killing me!', eaten: () => 'Take the plate away.', jeun: () => 'Any food will do!', ounje: () => 'Any food will do!', now: () => 'Any food, and quickly!', cloth: () => 'Give it a wash.',
  cover: () => `This ${LINES.cover.tokens[1]}: shut. Hunger’s ${LINES.ebi.tokens[2]}: kill!` }; // two entries in the dictionary, spelled alike: content/parts.json, pa_tight and pa_kill
function caption(a, b, c = '', { who = null, pic_ = null, tick = false } = {}) {
  keep = -9; const box = $('line'), p = box.querySelectorAll('p'), i = box.querySelector('canvas'), S = box.style; p[0].textContent = a; p[0].style.fontSize = a.length > 34 ? '16px' : ''; p[1].textContent = b; p[2].textContent = c; for (const q of p) q.hidden = !q.textContent; i.hidden = !pic_; box.classList.toggle('done', tick); if (!i.hidden) onIcon(i, pic_); box.classList.add('on');
  // it points at the person whose words it holds: from above, or on a wide screen from under the counter, clear of the tray
  { const w = box.offsetWidth, X = who ? at(who).x : L.w / 2; let l = X - w / 2; if (L.wide && who) { const a = L.tray.x - 56, b_ = L.tray.x + 56; if (X < L.tray.x) l = Math.min(l, a - w); else l = Math.max(l, b_); } l = Math.max(6, Math.min(L.w - w - 6, l)); S.left = l + 'px'; S.top = L.wide ? (who ? L.work - 1 : 4) + 'px' : ''; S.setProperty('--x', Math.max(16, Math.min(w - 16, X - l)) + 'px'); } box.classList.toggle('whose', !!who);
  if (!calm) box.animate?.([{ scale: .94 }, { scale: 1 }], { duration: 160 }); noteT = clock;
}
/** The sign belongs to whoever is speaking, once their order is out in the open, or (with a tick) has just been served. Somebody speaking under a lid clears it. */
const note = (k, who, { more: m = '', tick = false } = {}) => caption(LINES[k].yo, LINES[k].en, m, { who, tick, pic_: ORDERS[k] ? k : null }), tip = (t, who = null) => caption('', '', t, { who }), quiet = () => { if (clock < keep) return; $('line').classList.remove('on'); noteT = -9; };
const onIcon = (c, k) => { x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, 60, 60); want(ORDERS[k], 28, 23, 50, 38); x = screen2d; };
/** The run by ear is over, and why has just been said over somebody's head: the badge falls apart. */
function broke(was) { hud(); if (was < 2) return; sfx._tone(300, .3, 'sawtooth', .05, .4); const e = $('ear'); e.dataset.t = ''; e.textContent = `×${was}`; e.classList.add('on', 'broke'); setTimeout(() => { e.classList.remove('broke'); hud(true); }, 1100); }

// ---- the strip along the top
let starsOn = 0; function hud(force) {
  const k = G.coins, b_ = kept.best[n] ?? 0, top = (G.s.stars[2] ?? 1) * 1.16; $('fed').textContent = G.s.lives ? `${G.people} fed` : '';
  $('fill').style.width = Math.min(1, G.s.lives ? 0 : k / top) * 100 + '%'; $('coins').textContent = k; $('bar').classList.toggle('long', !!G.s.lives); $('mark').textContent = G.s.lives && b_ ? (k > b_ ? 'New best!' : `Best ${b_}`) : ''; if (!G.s.lives) document.querySelectorAll('#bar b').forEach((e, i) => { e.style.left = G.s.stars[i] / top * 100 + '%'; });
  const s = G.stars(); document.querySelectorAll('#bar b').forEach((e, i) => e.classList.toggle('on', i < s)); if (s > starsOn) sfx.cheer(); starsOn = s;
  $('lives').hidden = !G.s.lives; $('clock').hidden = !!G.s.lives; document.querySelectorAll('#lives i').forEach((e, i) => { e.classList.toggle('off', i >= G.lives); e.style.setProperty('--f', i === G.lives ? G.mending() : 0); });
  const e = $('ear'), t = G.streak ? `×${times(G.streak)}` : ''; if (e.classList.contains('broke') && !t) return; if (force || e.dataset.t !== t + G.streak) { e.classList.toggle('still', e.textContent === t); e.classList.remove('on', 'broke'); e.textContent = t; e.dataset.t = t + G.streak; if (G.streak) { const u = document.createElement('u'), up = G.streak <= 21 ? 3 : 10, at_ = G.streak <= 21 ? (G.streak - 1) % 3 + 1 : (G.streak - 21) % 10; u.style.width = at_ / up * 100 + '%'; e.append(u); } if (t) { const q = sprite('ear', 22), i = document.createElement('canvas'); i.width = q.c.width; i.height = q.c.height; i.style.cssText = `width:${q.w}px;height:${q.h}px`; i.getContext('2d').drawImage(q.c, 0, 0); e.prepend(i); void e.offsetWidth; e.classList.add('on'); } }
}
let sec = -1; function tick() { if (G.s.lives) return; const s = Math.max(0, G.s.people - G.come_ + G.seats.filter(Boolean).length); if (s === sec) return; sec = s; const c = $('clock'); c.textContent = `${s} to go`; c.classList.toggle('last', s <= 3); }

// ---- where a touch may land
const btn = {}, NAMES = { seat: 'the person', ask: 'hear them again', plate: 'their plate' };
function button(id, label) { const b = document.createElement('button'); b.dataset.id = id; b.setAttribute('aria-label', label); b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.releasePointerCapture(e.pointerId); } catch {} touch(id); drag = G.hand && (THINGS[id] || id === 'hand') ? { id: e.pointerId, x0: e.clientX, y0: e.clientY } : null; }); b.addEventListener('click', (e) => { if (!e.detail) touch(id); }); hot.append(b); btn[id] = b; return b; }
function touch(id) { if (running && !G.over) { idle = clock; G.tap(id); T0.push(performance.now()); } } const T0 = [];
// A mouse carries the dish with it. mouse: there is a pointer here rather than a finger; keys: show what to press.
const ptr = { x: 0, y: 0, on: false }; let mouse = matchMedia('(hover: hover) and (pointer: fine)').matches, keys = mouse;
const inHand = (i, n_) => (ptr.on && ptr.y > 40 ? { x: Math.max(40, Math.min(L.w - 40, ptr.x + 30 + i * 22)), y: Math.max(60, Math.min(L.h - 20, ptr.y + 22 + i * 8)) } : { x: L.tray.x + (n_ > 1 ? (i ? 24 : -24) : 0), y: L.tray.y - 14 });
addEventListener('pointerdown', (e) => { const m = e.pointerType === 'mouse'; if (e.isTrusted && m !== mouse) { mouse = keys = m; } if (!m) ptr.on = false; }, true);
/** Dishes on the letters, laid out as on the counter; people on 1 2 3; their plates on Z X C; space to hear the last one again. */
const LETTERS = 'qwertyasdfgh'; const keyOf = (id) => { const m = /^(seat|ask|plate)(\d)/.exec(id); return m ? (m[1] === 'plate' ? 'zxc' : '123')[+m[2]] : LETTERS[DOWN.indexOf(id)] ?? ''; };
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return; const k = e.key.toLowerCase(); if (!running) { if (k === 'enter' && card.classList.contains('on') && document.activeElement?.tagName !== 'BUTTON' && document.activeElement?.tagName !== 'A') card.querySelector('.go')?.click(); return; } if (k === 'escape') return pause(); if (k === 'backspace') return touch('hand');
  if (k === ' ') { e.preventDefault(); const c = G.seats.filter((q) => q?.phase === 'want' && q.begun).sort((a, b) => (b.ended ?? 1e9) - (a.ended ?? 1e9))[0]; if (c) touch('ask' + c.seat); return; }
  const id = DOWN[LETTERS.indexOf(k)] ?? ('123'.includes(k) ? (G.hand ? 'seat' : 'ask') + (k - 1) : 'zxc'.includes(k) ? 'plate' + 'zxc'.indexOf(k) : null); if (!id || k.length > 1) return; keys = true; ptr.on = false; if (btn[id] && !btn[id].hidden) touch(id);
});
function cap(t, X, Y) { x.fillStyle = BLACK; rrect(X - 11, Y - 11, 22, 23, 6); x.fill(); x.fillStyle = '#fff'; rrect(X - 9, Y - 9, 18, 17, 4); x.fill(); x.fillStyle = BLACK; x.font = '700 13px Andika'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t.toUpperCase(), X, Y); }
function caps() { if (!keys || !running) return; for (const k of G.tops) if (G.out(k)) { const q = L.slots[k]; cap(keyOf(k), q.x - q.w * .42 + 6, q.y + q.d * .36); } G.seats.forEach((c, i) => { if (!c || c.phase === 'in') return; if (c.phase === 'want') cap(String(i + 1), L.seats[i].x - 56, L.counter - 14); if (c.plate && c.phase === 'want' && G.seats[i].begun) cap('zxc'[i], L.seats[i].x - 50, L.counter + 40); }); }
// Tap, tap is the quick way. Whoever drags the food to the person instead is served just as well.
let drag = null, drag0 = null; addEventListener('pointermove', (e) => { if (drag && e.pointerId === drag.id && (drag.on || Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 14)) Object.assign(drag, { on: true, x: e.clientX / zoom, y: e.clientY / zoom }); if (e.pointerType === 'mouse') { ptr.x = e.clientX / zoom; ptr.y = e.clientY / zoom; ptr.on = true; } });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => { const d = drag; if (!d || e.pointerId !== d.id) return; drag = null; if (!d.on || t !== 'pointerup' || !G.hand) return; const i = L.seats.findIndex((q) => Math.abs(q.x - e.clientX / zoom) < 80 && e.clientY / zoom < L.work); if (i >= 0 && G.seats[i]) { drag0 = { x: e.clientX / zoom, y: e.clientY / zoom - 26, w: handW(G.hand.item) }; touch('seat' + i); drag0 = null; } });
const put = (id, X, Y, w, h, z = 1) => { w = Math.max(56, w); h = Math.max(56, h); const p = (v) => v * zoom + 'px'; Object.assign(btn[id].style, { left: p(X - w / 2), top: p(Y - h / 2), width: p(w), height: p(h), zIndex: z }); };
function buttons() {
  hot.innerHTML = ''; for (const k in btn) delete btn[k]; for (const k of G.tops) { button(k, THINGS[k].en); const s = L.slots[k]; put(k, s.x, s.y, s.w - 4, s.h - 4); }
  L.seats.forEach((s, i) => { for (const k of ['seat', 'ask', 'plate']) button(k + i, NAMES[k]); const top = L.wide ? s.head : s.head - 6, sw = L.wide ? s.bubble.w * 1.1 : s.bubble.w + 6; put('seat' + i, s.x, (top + L.front) / 2, sw, L.front - top, 1); const b = s.bubble; put('ask' + i, b.x + b.w / 2, b.y + b.h / 2, b.w, b.h, 3); put('plate' + i, s.x, plateAt(i).y, 100, 58, 2); });
  button('hand', 'put it back'); put('hand', L.tray.x, L.tray.y - 6, L.tray.w, 56, 2); seen = '';
}
let seen = ''; function show() { const sig = G.seats.map((c) => (c ? c.phase[0] + (c.plate ? 1 : 0) : '-')).join() + !!G.hand + G.tops.filter((k) => G.out(k)).length; if (sig === seen) return; seen = sig; G.seats.forEach((c, i) => { btn['seat' + i].hidden = !c; btn['ask' + i].hidden = c?.phase !== 'want'; btn['plate' + i].hidden = !(c?.plate && c.phase === 'want' && !ORDERS[c.order].do?.match(/pot|cloth/)); }); btn.hand.hidden = !G.hand; for (const k of G.tops) btn[k].hidden = !G.out(k); }

// ---- drawing
function rrect(X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
function bubble(c) {
  const v = crowd.get(c.id), no = v?.no?.until > clock ? v.no.item : null;
  const s = at(c), b = s.bubble, talk = G.talk?.c === c, k = 1 + squash('ask' + c.seat, .12), o = ORDERS[c.order], cx = b.x + b.w / 2, cy = b.y + b.h / 2; x.save(); x.translate(cx, cy); x.scale(k, k); x.translate(-cx, -cy);
  x.lineWidth = 3; x.strokeStyle = BLACK; x.fillStyle = '#fff'; x.beginPath(); if (b.side) { x.moveTo(b.x + 6, cy - 4); x.lineTo(b.x - 15, cy + 20); x.lineTo(b.x + 6, cy + 18); } else { x.moveTo(cx - 12, b.y + b.h - 5); x.lineTo(cx + 2, b.y + b.h + 17); x.lineTo(cx + 13, b.y + b.h - 5); } rrect2(b); x.fill(); x.stroke(); x.beginPath(); if (b.side) x.rect(b.x + 2, cy - 6, 8, 26); else x.rect(cx - 14, b.y + b.h - 8, 30, 7); x.fillStyle = '#fff'; x.fill();
  const talkY = b.y + 13; if (c.begun && !no) { x.fillStyle = talk ? '#a33a2a' : '#cfc3a8'; for (let i = 0; i < 5; i++) { const h = talk ? 5 + 11 * Math.abs(Math.sin(clock * 11 + i * 1.7)) : [5, 9, 13, 9, 5][i]; x.fillRect(cx - 21 + i * 9, talkY - h / 2 + 2, 5, h); } }
  if (c.begun && !talk && !no) again(b.x + b.w - 17, b.y + 17, glowing === c);
  const my = cy + 8, gone = c.ended === null || G.s.night ? 0 : Math.max(0, Math.min(1, 1 - G.opens(c) / Math.max(c.full, 1)));
  if (no) { pic(sprite(no === 'plate' ? 'used' : PIC[no], fit(no === 'plate' ? 'used' : no, Math.min(b.w - 20, 84), 54)), cx, cy + 5); x.lineCap = 'round'; for (const [w, q] of [[15, BLACK], [9, '#e0402a']]) { x.lineWidth = w; x.strokeStyle = q; x.beginPath(); x.moveTo(cx - 26, cy - 24); x.lineTo(cx + 26, cy + 30); x.moveTo(cx + 26, cy - 24); x.lineTo(cx - 26, cy + 30); x.stroke(); } x.lineCap = 'butt'; }
  else if (!c.begun) { x.fillStyle = BLACK; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(cx - 16 + i * 16, cy + Math.sin(clock * 6 - i) * 3, 4.5, 0, 7); x.fill(); } }
  else if (!c.shown) { const q = sprite('washed', 74), l = sprite('lid', 62), up = Math.max(0, gone - .7) / .3; pic(q, cx, my + 12); pic(l, cx, my - 4 - up * 9 + (up ? Math.sin(clock * 40) * .8 : 0), 1, 1, up * .14); if (gone) { x.fillStyle = '#d9cba9'; rrect(b.x + 14, b.y + b.h - 13, b.w - 28, 6, 3); x.fill(); x.fillStyle = '#27609c'; rrect(b.x + 14, b.y + b.h - 13, Math.max(6, (b.w - 28) * (1 - gone)), 6, 3); x.fill(); } }
  else want(o, cx, cy + 8, Math.min(b.w - 16, 100), 56); x.restore();
}
/** Hear it again: a round arrow, in every bubble that is quiet. */
function again(X, Y, call) { const k = call && !calm ? 1.25 + .3 * Math.sin(clock * 8) : 1; x.save(); x.translate(X, Y); x.scale(k, k); if (call) { x.fillStyle = '#ffd34d'; x.beginPath(); x.arc(0, 0, 11, 0, 7); x.fill(); } x.strokeStyle = x.fillStyle = call ? BLACK : '#8d8067'; x.lineWidth = 2.6; x.beginPath(); x.arc(0, 0, 6, -.3, 4.7); x.stroke(); x.beginPath(); x.moveTo(0, -10); x.lineTo(6.5, -6); x.lineTo(0, -1.6); x.fill(); x.restore(); }
const rrect2 = (b) => x.roundRect(b.x, b.y, b.w, b.h, 18);
function want(o, X, Y, w, h) {
  const k = Math.min(1, h / 56);   if (o.do === 'plate') { pic(sprite('used', Math.min(w * .8, 80)), X, Y + 5 * k); x.fillStyle = '#a33a2a'; x.beginPath(); x.moveTo(X - 9 * k, Y - 15 * k); x.lineTo(X + 9 * k, Y - 15 * k); x.lineTo(X, Y - 27 * k); x.fill(); } else if (o.do === 'pot') { pic(sprite('pot', 60 * k), X, Y + 9 * k); pic(sprite('lid', 54 * k), X, Y - 20 * k + Math.sin(clock * 5) * 3); } else if (o.do === 'cloth') pic(sprite('asodirty', fit('asodirty', w, h + 14)), X, Y + 6);
  else if (o.take.length > 1) { const l = o.take.filter((q) => !G || (G.tops.includes(q) && G.out(q))), q = l[Math.floor((x === screen2d ? clock : 0) / .55) % l.length] ?? 'isu'; pic(sprite(PIC[q], fit(q, w * .8, h * .72)), X, Y - 7 * k); x.font = `700 ${Math.round(15 * Math.max(.75, k))}px Andika`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#a33a2a'; x.fillText('any food', X, Y + 25 * k + (k < 1 ? 3 : 0)); } else pic(sprite(PIC[o.take[0]], fit(o.take[0], w, h)), X, Y);
}
function steam(X, Y, a = 1, w = 34) { x.globalAlpha = .85 * a; pic(sprite('steam', w), X, Y + Math.sin(clock * 5) * 2, 1, 1 + .08 * Math.sin(clock * 7)); x.globalAlpha = 1; }
function thing(k) {
  const s = L.slots[k]; x.fillStyle = 'rgba(20,14,12,.3)'; x.beginPath(); x.ellipse(s.x, s.y + Math.min(s.h, s.w) * .27, s.w * .42, Math.min(s.h, s.w) * .12, 0, 0, 7); x.fill();
  const q = G.stock[k], sq = squash(k, .22), p = slotAt(k), sh = clock - (shakeAt[k] ?? -9) < .4 ? Math.sin(clock * 60) * 5 : 0, X = s.x + sh;
  if (k === 'sink') { const cw = s.w * .5, stack = Math.min(4, G.clean), bw = Math.min(s.w * .5, s.d * .8); pic(sprite('basin', bw), X + s.w * .19, s.y + 6, 1 + sq, 1 - sq); const tw = bw * .5; pic(sprite('tap', tw), X + s.w * .19 + bw * .18, s.y - s.d * .24); const dirty = G.dirty + G.washing; for (let i = 0; i < Math.min(4, dirty); i++) pic(sprite('used', bw * .72), X + s.w * .19, s.y + 8 - i * 7); if (G.washing) pic(sprite('stream', 14), X + s.w * .19 - tw * .06, s.y - 6, 1, .6); const st = squash('stack', .3); for (let i = 0; i < stack; i++) pic(sprite('washed', cw * .86), X - s.w * .25, s.y + 14 - i * 8, 1 + (i === stack - 1 ? st : 0), 1 - (i === stack - 1 ? st : 0)); return; }
  if (k === 'pot') { pic(sprite('pot', p.w * .86), X, s.y + 8, 1 + sq, 1 - sq); if (G.lid > 0) pic(sprite('lid', p.w * .8), X, s.y - p.w * .27, 1 + sq, 1 - sq); else steam(X, s.y - s.d * .3, .8); return; }
  if (k === 'cloth') { const dirty = G.cloth <= 0 && G.seats.some((c) => c?.order === 'cloth' && c.phase === 'want' && c.shown); pic(sprite('rack', p.w), X, s.y + 4); pic(sprite(dirty ? 'asodirty' : 'asoclean', p.w), X, s.y + 2 + (G.cloth > 0 ? Math.sin(clock * 24) * 2 : 0), 1 + sq, 1 - sq); return; }
  if (k === 'omi') { const cw = Math.min(s.w * .46, s.d * .58), ch = cw / aspect('ife'); pic(sprite('tap', cw * .8), X - s.w * .2, s.y - s.d * .1); if (q.n < 2) { const t = 1 - Math.max(0, q.next) / THINGS.omi.every; pic(sprite('stream', 13), X - s.w * .2 - cw * .24, s.y + 2, 1, .7); pic(sprite(t > .8 ? 'ifefull' : 'ife', cw * .72), X - s.w * .22, s.y + ch * .42); } for (let i = 0; i < q.n; i++) pic(sprite('ifefull', cw), X + s.w * (q.n > 1 ? [.25, .05][i] : .14), s.y + s.d * (q.n > 1 ? [.02, .14][i] : .1), 1 + sq, 1 - sq); return; }
  if (THINGS[k].plated && G.clean < 1 && G.hand?.item !== k) x.globalAlpha = .35;
  if (q) { if (q.n > 1) pic(sprite(PIC[k], p.w * .86), X + s.w * .05, s.y - s.d * .15); if (q.n) { pic(sprite(PIC[k], p.w * (q.n > 1 ? .92 : 1)), X - (q.n > 1 ? s.w * .03 : 0), s.y + (q.n > 1 ? s.d * .09 : 0), 1 + sq, 1 - sq); const h = Math.min(...q.hot); if (h > .3) { steam(X, s.y - s.d * .24, Math.min(1, h), 44); } } else { x.globalAlpha = .55; pic(sprite('empty', p.w), X, s.y + 6); x.globalAlpha = 1; } x.globalAlpha = 1; return; }
  pic(sprite(PIC[k], p.w), X, s.y, 1 + sq, 1 - sq); x.globalAlpha = 1;
}
/** For anybody who hesitates: an arrow at the next touch. Never at something still under its lid, and soon out of the way of whoever knows the game. */
let idle = 0, forWhom = null; function next() {
  forWhom = null; if (clock - lastNo < 1.6) return null; if (clock - idle < 5 && G.seats.some((q) => q?.phase === 'want' && q.begun && !q.shown)) return null; // somebody is under a lid: that is where to look
  if (G.clean < 1 && G.dirty && clock - idle > .5) return 'sink'; const h = G.hand, l = G.seats.filter((c) => c?.phase === 'want' && c.shown && c.ended !== null).sort((a, b) => a.left - b.left), c = (h && l.find((q) => ORDERS[q.order].take?.includes(h.item))) || l[0]; if (!c) return null;
  const o = ORDERS[c.order], w = clock - idle, slow = kept.plates < 4 ? (h ? .3 : .9) : c.teach ? 1.6 : 4; if (w < slow || G.t - c.ended < slow * .7) return null; forWhom = c; if (o.do) return o.do === 'plate' ? 'plate' + c.seat : o.do; if (h && o.take.includes(h.item)) return 'seat' + c.seat;
  const k = o.take.find((q) => G.tops.includes(q) && G.out(q) && (!G.stock[q] || G.stock[q].n)); return k && THINGS[k].plated && G.clean < 1 ? 'sink' : k ?? null;
}
/** Nothing to do but wait for a lid: the arrow in their bubble beckons, because hearing it again lifts the lid sooner. */
let glowing = null; function glow() { glowing = null; if (!running || clock - idle < 1.8 || G.talk) return; const c = G.seats.filter((q) => q?.phase === 'want' && !q.shown && q.ended !== null && G.t - q.ended > 2.2).sort((a, b) => a.left - b.left)[0]; if (!c || G.seats.some((q) => q?.shown && q.phase === 'want')) return; glowing = c; if ((kept.told.more ?? 0) < 3 && kept.told.asked !== c.id) { kept.told.more = (kept.told.more ?? 0) + 1; kept.told.asked = c.id; hold = c; tip(`Not sure? ${mouse ? 'Click' : 'Tap'} them to hear it again. Twice lifts the lid.`, c); } }
let pointed = null; function hint() { if (running) ringNext(); if (showMe.showing) { glowing = pointed = null; return; } glow(); pointed = running ? next() : null; if (!pointed) return; const m = /^(seat|plate)(\d)/.exec(pointed), s = m ? L.seats[+m[2]] : L.slots[pointed], X = s.x, up = m?.[1] === 'seat', Y = m ? (up ? L.counter + 14 : L.counter + 14) : s.y - Math.min(s.d * .34, 50), e = calm ? 0 : Math.abs(Math.sin(clock * 5)) * 12;
  if (!m && forWhom && pointed !== 'sink') { const q = at(forWhom); x.save(); x.lineCap = 'round'; x.setLineDash([1, 13]); x.lineDashOffset = calm ? 0 : clock * 40; for (const [w, c] of [[10, BLACK], [6, GOLD]]) { x.lineWidth = w; x.strokeStyle = c; x.beginPath(); x.moveTo(X, Y - 60); x.quadraticCurveTo((X + q.x) / 2 + (q.x === X ? 26 : 0), Math.min(Y - 60, L.work), q.x, L.counter + 6); x.stroke(); } x.restore(); } // from the dish to the person it is for
  x.save(); x.translate(X, up ? (L.wide ? L.counter + 4 : Y) + e * (L.wide ? .6 : 1) : Y - e); if (up) x.scale(L.wide ? .8 : 1, L.wide ? -.8 : -1); x.beginPath(); x.moveTo(0, 0); x.lineTo(-20, -23); x.lineTo(-8, -23); x.lineTo(-8, -46); x.lineTo(8, -46); x.lineTo(8, -23); x.lineTo(20, -23); x.closePath(); x.lineJoin = 'round'; x.lineWidth = 7; x.strokeStyle = BLACK; x.stroke(); x.fillStyle = '#ffd34d'; x.fill(); x.restore(); }
function patience(c) { const s = at(c), w = 78, p = Math.max(0, c.left / c.wait), Y = L.counter + 4, X = s.x - w / 2; x.fillStyle = BLACK; rrect(X - 3, Y - 3, w + 6, 14, 7); x.fill(); x.fillStyle = p > .55 ? '#7fb069' : p > .28 ? '#f2b33d' : '#e0533a'; rrect(X, Y, Math.max(8, w * p), 8, 4); x.fill(); }
function draw() {
  x.setTransform(dpr, 0, 0, dpr, 0, 0); x.drawImage(layers.back, 0, 0, L.w, L.h);
  [...G.seats].sort((a, b) => (b?.phase === 'in') - (a?.phase === 'in')).forEach((c) => { const v = c && crowd.get(c.id); if (v) { const sh = clock - (shakeAt['seat' + c.seat] ?? -9) < .3 ? Math.sin(clock * 60) * 4 : 0; x.save(); x.translate(sh, 0); drawPerson(v, c.seat); x.restore(); } }); for (const v of leaving) drawPerson(v, v.seat);
  x.drawImage(layers.front, 0, 0, L.w, L.h);
  G.seats.forEach((c, i) => { const v = c && crowd.get(c.id); if (c && c.phase === 'want' && c.begun && !G.s.calm) patience(c); if (v?.dish && c.plate) { const p = plateAt(i), half = c.phase === 'eat' && c.until - G.t < G.s.sit * .45, name = c.phase === 'want' || half ? 'used' : PIC[v.dish], s = squash('plate' + i, .25); pic(sprite(name, name === 'used' ? 84 : fit(v.dish, 92, 60)), p.x, p.y, 1 + s, 1 - s); if (c.phase === 'cool') steam(p.x, p.y - 34, 1, 44); } });
  for (const k of G.tops) if (G.out(k)) thing(k);
  { const s = squash('hand', .2), T = L.tray; pic(sprite('tray', T.w), T.x, T.y, 1 + s * .4, 1 - s * .4); }
  G.seats.forEach((c) => c?.phase === 'want' && bubble(c)); caps(); hint();
  { const s = squash('hand', .2), T = L.tray; const h = G.hand; if (h) { const air = flyers.filter((f) => f.tag === 'hand').length, w = handW(h.item); for (let i = 0; i < h.n - air; i++) { const on = drag?.on && i === 0, at_ = inHand(i, h.n), X = on ? drag.x : at_.x, Yh = on ? drag.y - 26 : at_.y; pic(sprite(PIC[h.item], w), X, Yh + Math.sin(clock * 5) * 1.5, 1 + s, 1 - s); if (h.hot[i] > .3) steam(X, Yh - 36, Math.min(1, h.hot[i]), 34); } } }
  for (const f of flyers) { const w = where(f); if (f.fade) x.globalAlpha = 1 - w.e; pic(sprite(f.name, f.a.w > f.b.w ? f.a.w : f.b.w), w.x, w.y, w.w / Math.max(f.a.w, f.b.w), undefined, f.spin * w.e); x.globalAlpha = 1; }
  for (const b of bits) { x.fillStyle = BLACK; x.beginPath(); x.arc(b.x, b.y, b.r + 1.6, 0, 7); x.fill(); x.fillStyle = b.c; x.beginPath(); x.arc(b.x, b.y, b.r, 0, 7); x.fill(); }
  news.forEach((q, i) => q && q.t < q.life && saying(i, q));
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; for (const p of pops) { const e = Math.min(1, p.t / .16), k = calm ? 1 : .6 + .4 * e + spring(p.t, .25), a = Math.min(1, (p.life - p.t) / .25); x.save(); x.globalAlpha = Math.max(0, a); x.font = `700 ${p.size}px Andika`; { const w = x.measureText(p.text).width / 2 + 8; p.x = Math.max(w, Math.min(L.w - w, p.x)); } x.translate(p.x, p.y - Math.min(1, p.t / p.life) * 26); x.scale(k, k); x.font = `700 ${p.size}px Andika`; x.lineWidth = 6; x.strokeStyle = BLACK; x.strokeText(p.text, 0, 0); x.fillStyle = p.c; x.fillText(p.text, 0, 0); if (p.ear) { const q = sprite('ear', p.size); x.drawImage(q.c, -x.measureText(p.text).width / 2 - q.w - 1, -q.h / 2 - 1, q.w, q.h); } x.restore(); }
}
function move(dt) {
  clock += dt; for (let i = later.length; i--;) if (later[i].at <= clock) later.splice(i, 1)[0].f();
  for (let i = flyers.length; i--;) { const f = flyers[i]; f.t += dt; if (f.t >= f.dur) { flyers.splice(i, 1); f.land?.(); } }
  for (let i = bits.length; i--;) { const b = bits[i]; b.t += dt; if (b.to && b.t > b.hold) { const k = Math.min(1, dt * 9); b.x += (b.to.x - b.x) * k; b.y += (b.to.y - b.y) * k; if (Math.hypot(b.to.x - b.x, b.to.y - b.y) < 16) bits.splice(i, 1); } else { b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (!b.to && b.t > .5) bits.splice(i, 1); } }
  for (const q of news) if (q) q.t += dt;
  for (let i = pops.length; i--;) if ((pops[i].t += dt) > pops[i].life) pops.splice(i, 1);
  for (let i = leaving.length; i--;) { const v = leaving[i]; v.a.step(dt * 1000, clock * 1000); if (!v.off && clock > v.gone) { v.off = true; v.a.go(v.side * ((v.side > 0 ? L.w - L.seats[v.seat].x : L.seats[v.seat].x) + 110), v.slow ? 800 : 460, v.slow ? 'walk' : 'run'); v.end = clock + (v.slow ? 1 : .62); } if (v.end && clock > v.end) leaving.splice(i, 1); }
  for (const c of G.seats) { const v = c && crowd.get(c.id); if (!v) continue; v.a.step(dt * 1000, clock * 1000); if (c.phase === 'want') { const m = c.left / c.wait, f = m < .28 ? 'sad' : m < .55 ? 'unsure' : null; if (f && v.mood !== f + c.order) { v.mood = f + c.order; v.a.face(f); } } }
  if (hold && !G.seats.includes(hold)) hold = null; if (noteT > 0 && !hold && clock - noteT > 5) { $('line').classList.remove('on'); noteT = -9; }
}
let last = 0; const FR = [];
function frame(now) { requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); if (last && running) FR.push(now - last); last = now; if (!G || !L) return; if (running) { G.step(dt); if (!G.over) { show(); tick(); } } else if (!G.over) return; move(dt); draw(); }

/** One stage for every screen: on anything bigger than a phone the whole of it is enlarged, so nothing is farther from anything else than on a phone. zoom: screen pixels to a stage unit. */
function size() {
  const W = innerWidth, H = innerHeight; if (!G) return; const wide = W > H * 1.15; zoom = Math.max(1, wide ? (H >= 540 ? Math.min(H / 480, W / 700) : 1) : Math.min(W / 430, H / 820)); const w = W / zoom, h = H / zoom, px = Math.min(zoom > 1.3 ? 1.5 : 2, devicePixelRatio || 1); dpr = px * zoom; cv.width = Math.round(W * px); cv.height = Math.round(H * px);
  const probe = document.createElement('i'); probe.style.cssText = 'position:fixed;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)'; document.body.append(probe); const q = getComputedStyle(probe), safe = { t: (parseFloat(q.paddingTop) || 0) / zoom, b: (parseFloat(q.paddingBottom) || 0) / zoom }; probe.remove(); for (const id of ['hud', 'line']) $(id).style.zoom = zoom; card.style.zoom = Math.min(zoom, 1.4);
  document.body.classList.toggle('low', wide); L = layout(w, h, G.seats.length, G.tops, safe); layers = backdrop(L, dpr, { ...kept.have, night: G.s.night }); for (const v of crowd.values()) if (!v.b) { v.k = personK(); v.a.s = v.k; } buttons(); draw();
}
let due = 0; addEventListener('resize', () => { clearTimeout(due); due = setTimeout(size, 80); });

// ---- the cards between shifts. They stand still; everything else in this game moves
const say = (k) => { audio.ctx.resume?.(); sfx.tap(); return speak(k); };
/** Every order heard so far, as a menu; gold once it has been caught by ear three times. Each can be touched and heard. */
const TILES = () => { const m = new Map(); for (const k of Object.keys(ORDERS)) { if (!LINES[k] || !kept.heard[k]) continue; const o = ORDERS[k], id = o.do ?? (o.take.length > 1 ? 'any' : o.take[0]); m.set(id, [...(m.get(id) ?? []), k]); } return [...m.values()]; };
const isGold = (k) => (kept.caught[k] ?? 0) >= 3, golds = () => Object.keys(kept.caught).filter(isGold).length;
/** Every dish asked for so far, once, with a dot for each way of asking for it: gold for good once three lids on it have been beaten. A touch says the next of them. */
const board = () => { const l = TILES(); return l.length ? `<div class="menu">${l.map((t) => `<button data-say="${t.join()}" aria-label="${t.map((k) => LINES[k].en).join(' ')}" class="${t.every(isGold) ? 'got' : ''}"><canvas width="112" height="92"></canvas><span>${t.map((k) => `<i class="${isGold(k) ? 'on' : ''}"></i>`).join('')}</span></button>`).join('')}</div><p class="said"><span>Beat a lid three times and its dot turns gold. Tap a dish to hear it.</span></p>` : ''; };
function rows() { card.querySelectorAll('[data-say]').forEach((b) => { const l = b.dataset.say.split(','); let i = 0; onIcon(b.querySelector('canvas'), l[0]); b.addEventListener('click', () => { const k = l[i++ % l.length]; say(k); card.querySelector('.said').innerHTML = `<span><b lang="yo">${LINES[k].yo}</b> <br>${LINES[k].en}</span>`; card.querySelectorAll('.menu i.now').forEach((e) => e.classList.remove('now')); b.querySelectorAll('i')[(i - 1) % l.length].classList.add('now'); }); }); }
const PAGES = () => `<a href="${path.back_}">All the games</a>`;
/** Every shift there is so far, with its stars or its best. */
const shifts = () => `<div class="pick">${Array.from({ length: NIGHT }, (_, i) => i + 1).filter((i) => (i === NIGHT ? golds() >= GOLDS : i <= kept.shift)).map((i) => `<button data-go="${i}"><b>${title(i)}</b><span>${i < LONG ? '★'.repeat(kept.stars[i] ?? 0) + '<s>' + '★'.repeat(3 - (kept.stars[i] ?? 0)) + '</s>' : kept.best[i] ? `Best ${kept.best[i]}` : i === NIGHT ? 'The lids never lift' : 'Until three walk out'}</span></button>`).join('')}</div>`;
function wire() { rows(); wireSwitch(); card.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { n = +b.dataset.go; build(); start(); })); card.querySelector('[data-again]')?.addEventListener('click', () => { build(); start(); }); card.querySelector('[data-home]')?.addEventListener('click', () => { build(); open(true); }); card.querySelector('[data-words]')?.addEventListener('click', wordsPage); }
/** The engine's switch (createShell, first), drawn here because this game has its own start card. */
const SWITCH = '<button type="button" class="first-switch" role="switch"><i aria-hidden="true"></i><span><b>Show me first</b><small></small></span></button>';
function wireSwitch() { const b = card.querySelector('.first-switch'); if (!b) return; const draw = () => { b.setAttribute('aria-checked', showMe.on); b.querySelector('small').textContent = showMe.on ? 'New words have a ring round the answer. Then they come back without it.' : 'Off: you are asked from the start.'; }; b.addEventListener('click', () => { showMe.on = !showMe.on; sfx.tap(); draw(); }); draw(); }
/** The way in. The first time ever it is one sentence and a button; after that, home: where to play, what is known, the way out. */
function open(home) {
  running = false; const back = home === true || kept.shift > 1; card.innerHTML = `<div class="sheet"><h1>Lunch Rush</h1>${back ? `<p>${saving()}</p>${shifts()}` : `<p>Everybody is hungry, and everybody orders in Yorùbá.</p>${HOW()}`}${SWITCH}${home === true ? '' : `<button class="go start-btn">${back ? `Open ${title(n).toLowerCase()}` : 'Open up'}</button>`}${back ? `<div class="also">${TILES().length ? `<button data-words>Your words</button>` : ''}${PAGES()}</div>` : ''}</div>`;
  card.classList.add('on'); wire(); card.querySelector('.go')?.addEventListener('click', start);
}
/** What has been asked for so far, to be heard again in peace. */
function wordsPage() { card.innerHTML = `<div class="sheet"><h1>${golds()} gold ${golds() === 1 ? 'word' : 'words'}</h1>${board()}${golds() < GOLDS ? `<p>${GOLDS} open the night shift.</p>` : ''}<button class="go" data-home>Home</button></div>`; wire(); }
const HOW = () => (mouse ? '<p>Click a dish, then click who asked for it. Or play on the keys you see beside them.</p>' : '<p>Tap a dish, then tap who asked for it.</p>');
const title = (k) => (k === LONG ? 'The long lunch' : k === NIGHT ? 'The night shift' : `Shift ${k}`), RULE = { [LONG]: 'The long lunch gets busier and busier. Three people walk out and it’s over!', [NIGHT]: 'Only the words you have turned gold, and the lids never lift.' };
/** What the coins are for. */
const saving = () => { const b = COMES.find((q) => kept.purse < q.at); return `${kept.purse} coins in all.${b ? ` At ${b.at}: ${b.what}.` : ''}`; };
const settle = () => { const got = COMES.filter((b) => kept.purse >= b.at && !kept.have[b.id]); for (const b of got) kept.have[b.id] = 1; return got; };
path.back_ = path.active ? path.back.href : '../';
function build() { cut(); dropRing(); G = new Shift(shiftOf(n), { ring: (o) => showMe.on && !given.has(o) && (kept.ear[o] ?? 0) < 3, ms, ear: kept.ear, heard: kept.heard, me: kept.me, emit: (t, d) => ON[t]?.(d) }); crowd.clear(); for (const l of [later, flyers, bits, pops, leaving, news]) l.length = 0; sec = -1; starsOn = 0; noteT = keep = -9; hold = null; idle = clock; $('line').classList.remove('on'); $('ear').classList.remove('broke'); size(); hud(); tick(); show(); }
function start() { audio.ctx.resume?.().catch(() => {}); cut(); card.classList.remove('on'); if (G.over || G.t > 0) build(); running = true; last = 0; sfx.drum(1.3); if (Q.has('bot')) bot(); }
function finish() {
  running = false; cut(); const long = !!G.s.lives, s = G.stars(), best = kept.best[n] ?? 0, had = golds(), ok = long || s > 0; Object.assign(kept, { ear: G.ear, heard: G.heard, me: G.me }); kept.stars[n] = Math.max(kept.stars[n] ?? 0, s); kept.best[n] = Math.max(best, G.coins); const before = kept.purse; kept.purse += G.coins; for (const [k, v] of Object.entries(G.caught)) kept.caught[k] = (kept.caught[k] ?? 0) + v; const got = settle(); if (ok) { kept.shift = Math.max(kept.shift, Math.min(LONG, n + 1)); path.done(Math.max(1, s)); } save(); hud();
  const record = best && G.coins > best, left = G.lost, fresh = ok && n + 1 < LONG ? shiftOf(n + 1).on.find((k) => LINES[k] && !(kept.heard[k] > 0) && ORDERS[k].take?.length === 1) : null, night = golds() >= GOLDS, opened = night && had < GOLDS;
  // the heading is what happened, nothing kinder and nothing worse: people are people, not plates and pots
  const head = !G.people ? 'Nobody got lunch!' : long ? `You fed ${G.people}!` : left ? `You fed ${G.people}. ${left} walked out.` : 'Everybody got lunch!';
  const how = `<b>${G.byEar}</b> caught by ear, <b>${G.coins}</b> coins.${record ? ' Your best yet!' : long && best ? ` Your best is ${best}.` : ''}`;
  // one thing to look forward to, the nearest
  const next_ = got.length ? `<b class="bought">${kept.purse} coins in all, and look who’s here: ${got.map((b) => b.what).join(' and ')}!</b>`.replace(/look who’s here: (?=plants|a string|a new)/, 'now there is ').replace('there is plants', 'there are plants') : opened ? `<b class="bought">The night shift is open! ${RULE[NIGHT]}</b>` : !ok || (!long && !G.byEar) ? 'Serve before the lid lifts and they pay double. Not sure? Ask to hear it again.' : ok && n + 1 === LONG ? RULE[LONG] : !long && s < 3 ? `${G.s.stars[s] - G.coins} more coins for ${['the first star', 'the second star', 'the third star'][s]}.` : n === LONG && !night ? `${GOLDS} gold words open the night shift. You have ${golds()}.` : saving();
  const go_ = !ok || long ? 'Again' : title(n + 1), nightly = n === LONG && night && !kept.best[NIGHT];
  setTimeout(() => { if (running) return; card.innerHTML = `<div class="sheet">${long ? '' : `<div class="stars" role="img" aria-label="${s} of 3 stars">${[0, 1, 2].map((i) => `<b class="${i < s ? 'on' : ''}" style="animation-delay:${.15 + i * .22}s">★</b>`).join('')}</div>`}<h1>${head}</h1><p>${how}</p><p>${next_}</p><button class="go start-btn"${nightly ? ` data-go="${NIGHT}"` : ''}>${nightly ? title(NIGHT) : go_}${ok && n + 1 === LONG ? '<small>until three walk out</small>' : ''}${fresh ? '<small>new:</small><canvas width="112" height="92" class="next"></canvas>' : ''}</button><div class="also">${ok && !long || nightly ? '<button data-again>This one again</button>' : ''}<button data-home>Home</button></div></div>`; card.classList.add('on'); wire(); ok ? sfx.win() : sfx.soft();
    const c = card.querySelector('.next'); if (c) onIcon(c, fresh);
    if (!nightly) card.querySelector('.go').addEventListener('click', () => { if (ok && n < LONG) n++; build(); start(); }); }, long ? 1500 : 700);
}
function pause() { if (!running) return; running = false; G.hush(); cut(); card.innerHTML = `<div class="sheet"><h1>They will wait</h1><p>${G.s.lives ? `You have fed ${G.people} so far.` : `${sec} still to come.`}</p><button class="go">Carry on</button><div class="also"><button data-again>Start again</button><a href="${path.back_}">All the games</a></div></div>`; card.classList.add('on'); card.querySelector('.go').addEventListener('click', () => { card.classList.remove('on'); running = true; last = 0; audio.ctx.resume?.(); }); card.querySelector('[data-again]').addEventListener('click', () => { build(); start(); }); }
$('pause').addEventListener('click', pause); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
document.addEventListener('contextmenu', (e) => e.preventDefault());

// ---- for checks: what there is to see, and players that touch the real buttons (tools/devcheck/plays/rush.js)
const centre = (id) => { const b = btn[id]; if (!b || b.hidden) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
function bot(kind = Q.get('bot') || 'ear') { const b = new Bot(kind), g = G; (function go() { if (g !== G || g.over) return; const id = running && b.move(g); if (id && btn[id] && !btn[id].hidden) btn[id].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); setTimeout(go, 25); })(); }
await ready; if (Q.has('fresh') && n > 1) { kept.plates = 9; kept.told.lid = 3; for (let i = 1; i < n; i++) for (const k of SHIFTS[i - 1].on) { kept.heard[k] = 1; kept.ear[k] = 3; } if (n > 5) kept.heard.eaten = 1; kept.shift = n; } settle(); // a later shift opened by itself, for checks
await document.fonts.load('700 20px Andika'); build();
// the people are painted while the card is up, one at a time, so that nobody's first step costs a frame
(async () => { for (const id of guests()) paintFrame(document.createElement('canvas').getContext('2d'), guest(id, 0).a.items(), 1); for (const name of CAST) { const v = person(name, 0, personK()), u = Math.ceil(Math.max(.1, Math.min(2.2, dpr * v.k)) * 5) / 5, t = document.createElement('canvas').getContext('2d'); for (const f of ['neutral', 'smile', 'joy', 'sad', 'unsure', 'puffed', 'surprised', 'talking']) { Object.assign(v.a.t.p, FACES[f]); paintFrame(t, v.a.items(), u); await new Promise((r) => setTimeout(r, 0)); } v.a.t.p.run = 1; paintFrame(t, v.a.items(), u); } window.__game.painted = true; })();
window.__game = { keyOf, goats: () => [...crowd.values()].filter((v) => v.b).length, get G() { return G; }, get L() { return L; }, get n() { return n; }, get running() { return running; }, LINES, ORDERS, THINGS, LOG: G_LOG, FR, T0, centre, bot, Bot, shiftOf, SHIFTS, worktop, kept };
if (Q.has('go')) start(); else open(); requestAnimationFrame(frame);
