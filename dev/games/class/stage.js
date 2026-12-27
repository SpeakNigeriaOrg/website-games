// What a class shows on top of The Playroom, the same on every device: the light on a thing, the paw print of who touched it, what is being said, the names.
import * as R from '../space-play/room.js';
import { sfx } from '../engine/engine.js';
import { ANIMALS, NAMES, TODAY } from './words.js';
import { find } from './sound.js';

export const $ = (id) => document.getElementById(id);
export const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids); return n; };
const PAW = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="var(--mine)" stroke="#fff" stroke-width="7" paint-order="stroke" stroke-linejoin="round"><path d="M50 48c-17 0-30 18-30 31 0 9 7 13 14 13 6 0 10-3 16-3s10 3 16 3c7 0 14-4 14-13 0-13-13-31-30-31z"/><ellipse cx="16" cy="45" rx="10" ry="13" transform="rotate(-24 16 45)"/><ellipse cx="37" cy="24" rx="11" ry="15"/><ellipse cx="63" cy="24" rx="11" ry="15"/><ellipse cx="84" cy="45" rx="10" ry="13" transform="rotate(24 84 45)"/></g></svg>';

/** The animal's picture in a ring of its colour. */
export function face(animal, cls = '') { const n = el('span', 'face ' + cls), i = el('img'); i.alt = ''; i.src = find({ word: ANIMALS[animal].word }).picture; n.style.setProperty('--mine', ANIMALS[animal].colour); n.append(i); return n; }

// ---- things that stay on the thing they belong to while the stage turns
const pinned = new Map(); // node -> [thing, 'middle' | 'foot']
const pin = (node, thing, where = 'middle') => { pinned.set(node, [thing, where]); $('over').append(node); put(node); };
const unpin = (node) => { pinned.delete(node); node.remove(); };
function put(node) { const [thing, where] = pinned.get(node), r = R.rectOf(thing); node.style.left = r.x + r.w / 2 + 'px'; node.style.top = (where === 'foot' ? r.y + r.h : r.y + r.h / 2) + 'px'; node.style.setProperty('--size', Math.max(96, Math.min(260, Math.max(r.w, r.h) * 1.5)) + 'px'); }

let seen = [], spot = null, due = 0;
/** What can be touched now. */
export const visible = () => { if (!seen.length) look(); return seen; };
function look() { seen = R.visibleNow(); settleTags(); }
R.whenDrawn((turned) => { for (const n of pinned.keys()) put(n); if (spot) shade(); settleTags(); snap(); clearTimeout(due); due = setTimeout(look, 120); moved(turned); });
let moved = () => {}; export const onMoved = (fn) => { moved = fn; };

/** What is under a finger. A small thing counts from a square 64 px across, however small it is drawn; where several do, the one whose middle is nearest for its size. */
export function pick(x, y) {
  const s = visible(), hit = R.pick(x, y, s), rects = Object.fromEntries(s.map((id) => [id, R.rectOf(id)])), small = (id) => Math.min(rects[id].w, rects[id].h) < 64 && !['rug', 'table'].includes(id), on = (r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h, has = R.wearing(); // somebody with the shoes on is still that person down to the ankles
  if (hit && hit === has && y < rects.shoes?.y) return hit;
  if (hit && rects[hit] && small(hit) && on(rects[hit])) return hit; let best = null, least = 1;
  for (const id of s) { if (!small(id)) continue; const r = rects[id], far = Math.max(Math.abs(x - r.x - r.w / 2) / Math.max(32, r.w / 2), Math.abs(y - r.y - r.h / 2) / Math.max(32, r.h / 2)); if (far <= least) { least = far; best = id; } } return best ?? hit;
}

/** With a mouse: the hand over the room shows what can be picked up, and that thing stirs. may: whether anything can be done now; loose: whether things can be carried; holding: whether one is */
export function hover(node, { may, loose, holding }) {
  let last = 0, on = null; node.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; if (holding()) { on = null; node.style.cursor = 'grabbing'; return; } if (e.buttons || performance.now() - last < 60) return; last = performance.now(); const id = may() ? pick(e.clientX, e.clientY) : null, can = !!id && loose() && !!R.things[id].moves; node.style.cursor = !may() ? 'default' : can ? 'grab' : id ? 'pointer' : 'default'; if (can && id !== on) R.squash(id, .5); on = can ? id : null; });
}

/** The thing lights up; with an animal, its paw print stands there too. alone: the prints of before go. */
export function light(thing, animal = null, alone = false) {
  if (alone) for (const n of [...pinned.keys()]) if (n.dataset.animal) unpin(n);
  point(thing); const g = el('div', 'glow'); g.style.setProperty('--mine', animal ? ANIMALS[animal].colour : '#ffd34d'); pin(g, thing); setTimeout(() => unpin(g), 2600); R.squash(thing, .6);
  if (animal) { const p = el('div', 'paw'); p.dataset.animal = animal; p.dataset.thing = thing; p.style.setProperty('--mine', ANIMALS[animal].colour); p.innerHTML = PAW; p.append(face(animal)); for (const n of pinned.keys()) if (n.dataset.animal === animal) unpin(n); pin(p, thing); setTimeout(() => unpin(p), 3600); }
}
/** The lights and prints go: a finger sets off with the thing, and must see where to. */
export function unlight() { for (const n of [...pinned.keys()]) unpin(n); settleTags(); }
/** Not this child's moment: the thing only wobbles, on this device. */
export function wobble(thing) { sfx.tick(); if (thing) R.squash(thing, 1.1); }

// ---- the spotlight: everything else goes dim
function shade() { const r = R.rectOf(spot), s = $('spot').style; s.setProperty('--x', r.x + r.w / 2 + 'px'); s.setProperty('--y', r.y + r.h / 2 + 'px'); s.setProperty('--r', Math.max(46, Math.min(150, Math.hypot(r.w, r.h) * .62)) + 'px'); }
export function spotlight(thing) { spot = thing; if (thing) point(thing); $('spot').classList.toggle('on', !!thing); if (thing) shade(); }

// ---- names: the label of the thing last touched or lit, and those of today's things that have room. No two ever overlap, nor cover what is being said
let named = true, held = null, fade = 0, latest = null; const tags = new Map(); // thing -> { node, w, h }
function tag(thing) { const word = NAMES[thing] && find({ word: NAMES[thing] }); if (!word || tags.has(thing)) return; const node = el('div', 'tag', word.parts[0].text); node.lang = 'yo'; node.dataset.thing = thing; $('over').append(node); tags.set(thing, { node, w: node.offsetWidth, h: node.offsetHeight }); }
function point(thing) { if (latest && latest !== thing && !TODAY.some((t) => t.thing === latest)) { tags.get(latest)?.node.remove(); tags.delete(latest); } latest = thing; if (named) tag(thing); settleTags(); }
const taken = () => ['.status', '#says', '.lights', '.moreBtn', '.badge', '.whose'].flatMap((q) => [...document.querySelectorAll(q)]).map((n) => n.getBoundingClientRect()).filter((r) => r.width).map((r) => [r.left, r.top, r.right, r.bottom]);
function settleTags() {
  if (!tags.size) return; const full = taken(), order = [...tags.keys()].sort((a, b) => (b === latest) - (a === latest)); const hole = document.querySelector('.hole')?.getBoundingClientRect(), W = hole ? hole.right : innerWidth, H = hole ? hole.bottom + 60 : innerHeight;
  for (const thing of order) {
    const { node, w, h } = tags.get(thing), r = R.rectOf(thing), x = Math.max(4 + w / 2, Math.min(W - w / 2 - 4, r.x + r.w / 2)); let at = null;
    // under the thing; the newest may also stand over it, so that it is hardly ever missing
    if (seen.includes(thing) && thing !== R.holding()) for (const y of thing === latest ? [r.y + r.h - h * .2, r.y - h - 2, r.y + r.h + h, r.y - h * 2] : [r.y + r.h - h * .2]) { const b = [x - w / 2 - 3, y - 2, x + w / 2 + 3, y + h + 2]; if (y > 0 && y + h < H && !full.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) { at = b; node.style.left = x + 'px'; node.style.top = y + 'px'; break; } }
    node.classList.toggle('hidden', !at); if (at) full.push(at);
  }
}
export function names(on) { named = on; document.body.classList.toggle('noNames', !on); for (const t of tags.values()) t.node.remove(); tags.clear(); if (!on) return; for (const { thing } of TODAY) tag(thing); if (latest) tag(latest); look(); }
document.fonts?.ready.then(() => { for (const t of tags.values()) { t.w = t.node.offsetWidth; t.h = t.node.offsetHeight; } settleTags(); });

// ---- small pictures of the room's own things, cut from the sheet they are painted on; what is built of boards (the chair) is cut from the room itself
const PAINTED = { dog: ['t', 'dog_stand'], ball: ['t', 'ball'], cup: ['empty', 'cup0'], clock: ['face', 'clock'], cloth: ['up', 'cloth_up'] }, cutOut = new Map(); let wanted = [];
export function portraits(things) {
  for (const thing of things) {
    const c = el('canvas', 'own'); c.width = c.height = 120; cutOut.set(thing, c); if (!PAINTED[thing]) { wanted.push(thing); R.squash(thing, 0); continue; }
    const k = CELLS[PAINTED[thing][1]], sheet = Object.values(R.things[thing].p).find((m) => m.material?.map)?.material.map.image; if (!k || !sheet) { cutOut.delete(thing); continue; }
    const x = k.u0 * sheet.width, y = (1 - k.v0) * sheet.height, w = (k.u1 - k.u0) * sheet.width, h = (k.v0 - k.v1) * sheet.height, s = Math.min(112 / w, 112 / h); c.getContext('2d').drawImage(sheet, x, y, w, h, 60 - w * s / 2, 60 - h * s / 2, w * s, h * s);
  }
}
/** A copy for a page; null when there is none. */
portraits.of = (thing) => cutOut.get(thing) ?? null;
function snap() { if (!wanted.length) return; const stage = $('c'), q = stage.width / innerWidth; for (const thing of wanted) { const r = R.rectOf(thing), s = Math.max(r.w, r.h) * 1.08; cutOut.get(thing).getContext('2d').drawImage(stage, (r.x + r.w / 2 - s / 2) * q, (r.y + r.h / 2 - s / 2) * q, s * q, s * q, 0, 0, 120, 120); } wanted = []; }

/** Writes what is said, and lights each word as it is said. en: with the English under it (the teacher's own device). */
export function write(item, at, now, { en = false, sound = true } = {}) {
  clearTimeout(fade); const box = $('says'); if (!item) { held = null; box.className = ''; return; } const mine = held = {}; box.replaceChildren(); const yo = el('span', 'yo' + (item.kind === 'words' ? ' cards' : '')); yo.lang = 'yo'; const lit = [];
  for (const p of item.parts) { const c = el('span', 'part'); let s = p.text; for (const t of p.tokens ?? []) { const k = s.indexOf(t.text); if (k < 0) continue; const w = el('span', '', t.text); c.append(s.slice(0, k), w); s = s.slice(k + t.text.length); if (t.at) lit.push([w, p.at + t.at[0] * 1000, p.at + t.at[1] * 1000]); } c.append(s); if (!p.url) c.append(el('span', 'mute', '🔇')); if (!p.tokens) lit.push([c, p.at, p.at + p.ms]); yo.append(c); }
  box.append(yo); if (en) box.append(Object.assign(el('span', 'en', item.en + (item.parts.every((p) => p.url) ? '' : ' (no recording yet: you say it)')), { lang: 'en' })); box.className = 'on' + (sound ? ' talk' : '');
  const step = () => { if (held !== mine) return; const t = now() - at; for (const [w, a, b] of lit) w.classList.toggle('now', sound && t >= a && t < b); if (t < item.ms) requestAnimationFrame(step); else box.classList.remove('talk'); }; step(); settleTags(); fade = setTimeout(() => { if (held === mine) write(null); }, at - now() + item.ms + 4200);
}
export const written = () => named;
