// The House of Words: every room is one word family, and every door is a part that words share. Nothing is asked here and nothing can be got wrong.
// One rule for touching: the first touch of a thing gives its name, and the name comes apart, each part going to where it lives: the block in the middle, a door,
// or a smaller word standing in the room.
// The second gives a whole recorded sentence with the word in it. A door is walked through.
// What is made of what, every meaning and every spelling come from house.json, which build.mjs works out from the kit. Heard words are recorded as "shown", never as known.
import { createShell, audio, sfx, memory, reducedMotion, el } from '../engine/engine.js';
import * as stage from './stage.js';
import { media } from '../engine/media.js';

const KIT = new URL('../content/', import.meta.url).href, KEEP = 'yo-space-words-v1', $ = (id) => document.getElementById(id), label = $('label'), tiles = $('tiles'), sheet = $('sheet'), Q = new URLSearchParams(location.search);
const kept = (() => { const d = { been: [], english: true, turned: false }; try { return { ...d, ...JSON.parse(localStorage.getItem(KEEP) || '{}') }; } catch { return d; } })(), save = () => { try { localStorage.setItem(KEEP, JSON.stringify(kept)); } catch {} };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), yo = (s) => `<span lang="yo">${esc(s)}</span>`, FROM = { en: 'English', ha: 'Hausa', ar: 'Arabic', bba: 'Baatonum', ff: 'Fulfulde', nup: 'Nupe', pt: 'Portuguese' };
let house = null, room = null, up = null, token = 0, lastSaid = null, crumbs = [], busy = false, started = false, entered = null, touches = 0; const LOG = [], told = {};
const loading = fetch(new URL('house.json', import.meta.url)).then((r) => { if (!r.ok) throw new Error('house.json ' + r.status); return r.json(); }).then((h) => { house = h; stage.WALLS.push(...h.walls); });
const shell = createShell({ kit: false, onStart: start, replay: again, answerable: true, onIdle: idle }); $('tools').prepend(document.querySelector('.replay-btn')); document.querySelector('.replay-btn').innerHTML = '<i>🔊</i><span>Again</span>';
const N = (id) => house.nodes[id], entry = (id) => ({ id, d: N(id).d, bound: !!N(id).bound, gloss: short(id), pic: N(id).img ? media(KIT + N(id).img) : null });

// ---- the kit's own words about a word
/** A meaning cut to its first sense, for a line that holds several: notes in brackets and everything after a semicolon or full stop are left to the full gloss. */
const cut = (g) => { const s = g.replace(/\s*\([^)]*\)/g, '').replace(/^literally\b/i, '').split(/;|\. /)[0].trim().replace(/[.,]$/, ''); return s || g; };
const short = (id) => (N(id).g ? cut(N(id).g) : 'no meaning recorded yet');
const made = (id) => { const n = N(id); return n.parts ? `${n.parts.map((p) => yo(N(p).d)).join(' + ')}: ${n.parts.map((p) => N(p).g ? `“${esc(short(p))}”` : esc(short(p))).join(' + ')}` : null; };
function about(id) {
  const n = N(id), l = [`<p class="g">${n.g ? esc(n.g) : 'no meaning recorded yet'}</p>`]; const m = made(id); if (m) l.push(`<p class="m">${m}</p>`);
  if (n.loan) l.push(`<p>From ${esc(FROM[n.loan.from] ?? n.loan.from)}${n.loan.term ? `: <span lang="${esc(n.loan.from)}">${esc(n.loan.term)}</span>` : ''}</p>`); if (n.labels) l.push(`<p>${esc(n.labels.join(', '))}</p>`); if (n.bound) l.push('<p><b class="ns">not said on its own</b></p>'); else if (!n.a) l.push('<p>no recording to play yet</p>'); return `<div class="en" lang="en">${l.join('')}</div>`;
}
const next = (id) => N(id)?.parts ?? [], contains = (id, p) => id === p || next(id).some((q) => contains(q, p));

// ---- letters
const chars = (s) => s.normalize('NFD').match(/\P{M}\p{M}*/gu), bare = (c) => c.replace(/[\u0300\u0301\u0304]/g, '').toLowerCase();
/** Where a part's letters stand in a longer name, from some letter on. Where parts meet, a vowel carries the tone of the join, so tone marks are set aside; dots under letters are not. */
function findIn(whole, part, from = 0) { const a = chars(whole), b = chars(part.replace(/^-|-$/g, '')).map(bare); for (let i = from; i <= a.length - b.length; i++) if (b.every((c, k) => bare(a[i + k]) === c)) return [i, i + b.length]; return null; }
/** The name with each part's letters in a colour of their own, where the letters are all there. */
function coloured(id) { const w = chars(N(id).d), j = (a, b) => esc(w.slice(a, b).join('').normalize('NFC')); let at = 0, out = ''; next(id).forEach((p, i) => { const f = findIn(N(id).d, N(p).d, at); if (!f) return; out += `${j(at, f[0])}<b class="p p${i % 5}" data-p="${p}">${j(...f)}</b>`; at = f[1]; }); return out + j(at, w.length); }
const lit = (id, p) => { const w = chars(N(id).d), f = findIn(N(id).d, N(p).d), j = (a, b) => esc(w.slice(a, b).join('').normalize('NFC')); return f ? `${j(0, f[0])}<u>${j(...f)}</u>${j(f[1], w.length)}` : esc(N(id).d); };

// ---- the voice. false: no sound came
async function sound(l, live = () => true, begun) {
  const { ctx } = audio; if (ctx.state !== 'running') { await Promise.race([ctx.resume().catch(() => {}), stage.wait(700)]); if (ctx.state !== 'running') return false; }
  const [buf] = await Promise.race([audio.preload([l.url]), stage.wait(5000).then(() => [null])]); if (!buf) { l.url = l.url.split('?')[0] + '?again=' + Date.now(); return false; } // the engine keeps a failed download, so the next try needs another address
  if (!live()) return true; lastSaid = l; LOG.push(l.text); begun?.(); await audio.play(l.url); return true;
}
const voices = {}, voice = (id) => (N(id).a ? (voices[id] ??= { url: media(KIT + N(id).a), text: N(id).d, ms: N(id).ms }) : null);
/** Says a word, if the kit has a recording that may be used. null: it has none; false: it did not come. */
const say = async (id, live) => { const v = voice(id); return v ? sound(v, live, () => N(id).kit && memory.seen(id, true, { kind: 'shown' })) : null; };
const failed = () => { if (!label.querySelector('.mute')) label.insertAdjacentHTML('beforeend', '<button class="mute" lang="en"><i>🔇</i> No sound came. Try again</button>'); };
async function again(live = () => true) { if (lastSaid) { if (!await sound(lastSaid, live)) failed(); } else if (room) await say(room.blocks[0], live); }

// ---- the name on the screen
function name(id, cue = true) { up = id; label.innerHTML = `<div class="w" lang="yo">${coloured(id)}${N(id).a ? '' : '<span class="none" role="img" aria-label="no recording">🔇</span>'}${cue && N(id).s ? '<span class="more" aria-hidden="true"><i>👆</i><b></b><b></b><b></b></span>' : ''}</div>${about(id)}`; label.className = 'on' + (cue && N(id).s ? ' cue' : ''); fit(); }
/** One line for a name, if it can be had by making it a little smaller. */
function fit() { const w = label.querySelector('.w'), room_ = parseFloat(getComputedStyle(label).maxWidth) - 44; w.style.cssText = 'white-space: nowrap; display: inline-block'; const s = parseFloat(getComputedStyle(w).fontSize), wide = w.offsetWidth * 1.12; w.style.cssText = wide > room_ ? `font-size: ${Math.max(22, s * room_ / wide)}px` : ''; }
function follow(l, live) { const t0 = performance.now(), nodes = [...label.querySelectorAll('[data-i]')], step = () => { const t = (performance.now() - t0) / 1000, go = live() && t * 1000 < l.ms; nodes.forEach((n, i) => { const at = l.t?.[i]; n.classList.toggle('now', go && !!at && t >= at[0] && t < at[1]); }); if (go) requestAnimationFrame(step); }; step(); }
/** Second touch: a whole sentence with the word in it. */
async function tell(id, live) {
  const all = N(id).s, s = all[(told[id] = (told[id] ?? -1) + 1) % all.length]; clearTiles(); label.innerHTML = `<div class="w long" lang="yo">${s.w.map((t, i) => `<span data-i="${i}"${s.at.includes(i) ? ' class="own"' : ''}>${esc(t)}</span>`).join(' ')}</div><div class="en" lang="en"><p class="g">${esc(s.g)}</p></div>`; label.className = 'on';
  const l = { url: media(KIT + s.a), text: s.w.join(' '), ms: s.ms, t: s.t }, ok = await sound(l, live, () => follow(l, live)); if (live() && !ok) failed();
}

// ---- parts on their way home
let flying = [];
function clearTiles() { flying = []; tiles.innerHTML = ''; }
stage.whenDrawn(() => { for (const f of flying) lay(f); placeHot(); });
function lay(f) { const to = stage.spot(f.key); if (!to) return; const k = f.k, x = f.from.x + (to.x - f.from.x) * k, y = f.from.y + (to.y - f.from.y) * k - Math.sin(k * Math.PI) * 46; f.node.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${1 + (Math.max(.4, Math.min(1, (to.w || 90) * (f.key[0] === 'b' ? .8 : 1.06) / f.node.offsetWidth)) - 1) * k})`; }
async function fly(p, from, key, html, i) { const node = el('div', `tile p${i % 5}`, html), f = { node, from, key, k: 0 }; tiles.append(node); flying.push(f); lay(f); sfx.tick(); await stage.run(reducedMotion() ? 1 : 620, (k) => { f.k = k; lay(f); }, { ease: 'io' }); if (flying.includes(f)) { sfx.pop(); stage.hop(key, .5); } return f; }
const seat = (p) => (room.blocks.includes(p) ? 'b:' + p : room.doors.includes(p) ? 'd:' + p : room.members.includes(p) ? 'm:' + p : null);
/** The name comes apart: one part after another goes to its block or its door, and is heard there if it has a recording. */
async function apart(id, live) {
  const list = next(id).filter(seat); if (!list.length) return; await stage.wait(260); if (!live()) return;
  stage.view.turnTo(stage.yawFor(list.map(seat))); label.classList.add('open'); fit(); await stage.wait(reducedMotion() ? 60 : 420); if (!live()) return;
  for (const [i, p] of list.entries()) {
    const r = (label.querySelector(`[data-p="${CSS.escape(p)}"]`) ?? label.querySelector('.w')).getBoundingClientRect(), home = room.blocks.find((b) => b !== p && contains(p, b));
    await fly(p, { x: r.x + r.width / 2, y: r.y + r.height / 2 }, seat(p), home ? lit(p, home) : esc(N(p).d), next(id).indexOf(p)); if (!live()) return; if (home) stage.hop('b:' + home, .7); // the family's part is inside this one
    await say(p, live); if (!live()) return; await stage.wait(voice(p) ? 160 : 420); if (!live()) return;
  }
}

// ---- touching
async function touch(key) {
  if (busy || !room) return; const kind = key[0], id = key.slice(2); if (kind === 'd') return walk(id); touches++; shell.touched(); const mine = ++token, live = () => mine === token, second = up === id && N(id).s; audio.stop(); sfx.pop(); stage.hop(key, .8); hideSwipe();
  if (second) return tell(id, live); clearTiles(); name(id); const ok = await say(id, live); if (!live()) return; if (ok === false) failed(); await apart(id, live);
  if (live() && touches >= 2 && !kept.turned) showSwipe();
}
/** Lets go of whatever is being said or shown. */
const quiet = () => { token++; audio.stop(); clearTiles(); };

// ---- rooms
const roomOf = (p) => house.home[p];
/** What the stage needs to stand a room up. Through a door is seen the part's own picture, or a thing of its family that is not in this room. */
function spec(id) { const r = house.rooms[id], here = new Set([...r.blocks, ...r.members]), pic = (x) => stagePic(x); return { id, wall: r.wall, cloth: r.cloth, blocks: r.blocks.map(entry), members: r.members.map(entry), doors: r.doors.map((p) => { const t = house.rooms[roomOf(p)], l = [p, ...t.members.filter((m) => contains(m, p)), ...t.members].filter(pic), s = l.find((x) => !here.has(x)) ?? l[0]; return { ...entry(p), room: t, show: s ? entry(s) : null }; }) }; }
const stagePic = (id) => !!N(id).img || ['asoromagbesi_radio', 'amohunmaworan_television', 'iwe_book', 'obinrin_woman', 'iya_mother', 'okunrin_man'].includes(id) || /_(uncle|aunt|brother)$/.test(id);
async function show(id, focus, from) {
  const ready = await stage.prepare(spec(id)); room = { id, ...house.rooms[id] }; const f = (entered = focus && room.blocks.includes(focus) ? focus : room.blocks[0]); up = null; if (!kept.been.includes(id)) { kept.been.push(id); save(); } clearTiles(); hot(); trail();
  stage.arrived(); const mine = ++token, live = () => mine === token; name(f, false); up = null; const come = stage.put(ready, from); busy = false; await come; if (!live()) return; return { f, live };
}
/** On coming in: the part this room belongs to hops, and is heard. The pictures of the rooms behind its doors are fetched meanwhile. */
async function greet(a) { if (!a) return; setTimeout(() => { for (const d of room.doors) for (const x of [d, ...house.rooms[roomOf(d)].blocks, ...house.rooms[roomOf(d)].members]) if (N(x).img) stage.picture(media(KIT + N(x).img)); }, 1500); stage.hop('b:' + a.f, .8); if (!room.doors.length && kept.english) label.querySelector('.en')?.insertAdjacentHTML('beforeend', '<p>This room has no doors yet. The map has the others.</p>'); const ok = await say(a.f, a.live); if (a.live() && ok === false) failed(); }
async function walk(p) { if (busy) return; busy = true; quiet(); sfx.tap(); hideSwipe(); label.className = ''; crumbs.push({ room: room.id, p: entered }); await stage.toDoor(p); await greet(await show(roomOf(p), p, 'door')); }
async function go(id, focus, { from = null, keep = false } = {}) { if (busy) return; busy = true; quiet(); label.className = ''; if (!keep && room && room.id !== id) crumbs.push({ room: room.id, p: entered }); return show(id, focus, from); }
async function back() { if (busy || !crumbs.length) return; const c = crumbs.pop(); sfx.tap(); await greet(await go(c.room, c.p, { from: 'back', keep: true })); }
function trail() { $('back').hidden = !crumbs.length; if (crumbs.length > 12) crumbs = crumbs.slice(-12); $('trail').innerHTML = crumbs.slice(-(innerHeight < 520 ? 1 : innerWidth < 600 ? 2 : 6)).map((c) => `<span lang="yo">${esc(N(c.p).d)}</span>`).join('<i>›</i>') + (crumbs.length ? '<i>›</i>' : '') + `<b lang="yo">${esc(N(entered).d)}</b>`; }

// ---- a button over everything a finger can reach, for the keyboard and for the checks; the hand itself is read on the whole stage
let hots = [];
function hot() { $('hot').innerHTML = ''; hots = [...room.blocks.map((b) => 'b:' + b), ...room.members.map((m) => 'm:' + m), ...room.doors.map((d) => 'd:' + d)].map((key) => { const b = el('button'); b.dataset.key = key; b.setAttribute('aria-label', (key[0] === 'd' ? 'Door: ' : '') + N(key.slice(2)).d); b.addEventListener('click', (e) => { if (!e.detail) touch(key); }); b.addEventListener('focus', () => { if (b.matches(':focus-visible')) stage.view.turnTo(stage.yawFor([key])); }); $('hot').append(b); return b; }); }
function placeHot() { if (stage.keys().length !== hots.length) return; for (const b of hots) { const r = stage.rectOf(b.dataset.key); Object.assign(b.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' }); } }
stage.hand($('view'), { onTurn() { if (!kept.turned) { kept.turned = true; save(); } hideSwipe(); shell.touched(); }, onTouch(x, y) { if (busy) return; const k = stage.pick(x, y); if (k) touch(k); else sfx.tick(); } });
label.addEventListener('click', (e) => { if (e.target.closest('.mute')) { e.target.closest('.mute').remove(); again().catch(() => {}); return; } if (up) touch((room.blocks.includes(up) ? 'b:' : 'm:') + up); });
addEventListener('keydown', (e) => { const k = { ArrowLeft: -.4, ArrowRight: .4 }[e.key]; if (k && sheet.hidden) stage.view.turnTo(stage.view.yaw + k); if (e.key === 'Escape' && !sheet.hidden) shut(); });
const hideSwipe = () => $('swipe').classList.remove('on'); function showSwipe() { hideSwipe(); void $('swipe').offsetWidth; $('swipe').classList.add('on'); }
let nudges = 0; function idle() { if (!sheet.hidden || busy || !room) return; if (!kept.turned) showSwipe(); else { const l = [...room.members.map((m) => 'm:' + m)]; stage.hop(l[Math.random() * l.length | 0], .5); } if (nudges++ < 5) shell.armIdle(9000); }

// ---- the buttons
function english(on) { kept.english = on; save(); document.body.classList.toggle('quiet', !on); $('english').setAttribute('aria-pressed', on); stage.setEnglish(on); }
$('english').addEventListener('click', () => { sfx.tap(); english(!kept.english); }); $('back').addEventListener('click', back);
const shut = () => { sheet.hidden = true; sheet.className = ''; };
const CLOSE = '<button class="shut"><i>✕</i><span>Close</span></button>';
sheet.addEventListener('click', (e) => { if (e.target.closest('.shut')) { sfx.tap(); shut(); } });
const cloths = {}, clothUrl = (i) => (cloths[i] ??= (() => { const c = stage.clothOf(i), k = .42, d = document.createElement('canvas'); d.width = c.width * k; d.height = c.height * k; d.getContext('2d').drawImage(c, 0, 0, d.width, d.height); return `url(${d.toDataURL()})`; })());

// ---- the map: the whole house, floor by floor. A room you have been in is painted; the others are still paper. The floor you are on is open; a
// touch on the name of another opens it, and shut it still shows a small square for each of its rooms. Under the floor you are on stand the rooms on other floors that a door leads to from here.
$('map').addEventListener('click', () => {
  quiet(); sfx.tap(); sheet.className = 'map'; sheet.hidden = false; const seen = new Set(kept.been.filter((r) => house.rooms[r])), floors = house.wings.filter((w) => w.length > 1), one = house.wings.filter((w) => w.length === 1).flat(), cloths = new Set();
  const names = (id) => house.rooms[id].blocks.map((b) => yo(N(b).d)).join(' <i>·</i> '), painted = (id) => { const r = house.rooms[id]; if (!seen.has(id)) return ''; cloths.add(r.cloth); return `;--wall:${stage.WALLS[r.wall]};--cloth:var(--c${r.cloth})`; };
  const cell = (id, there) => { const r = house.rooms[id], here = id === room.id; return `<button class="cell${seen.has(id) ? ' been' : ''}${here ? ' here' : ''}${there ? ' there' : ''}" data-room="${esc(id)}" style="--grow:${Math.max(r.blocks.length, Math.min(4, r.members.length))}${painted(id)}"><span>${names(id)}</span>${here ? '<em lang="en">you are here</em>' : id === house.start && !there ? '<em lang="en">front door</em>' : ''}</button>`; };
  const next_ = [...new Set(room.doors.map(roomOf))], floor = (w) => { const mine = w.includes(room.id), off = mine ? next_.filter((id) => !w.includes(id)) : []; const big = w.length > 4, head = `<b>${yo(N(w[0]).d)}</b> <span class="en" lang="en">${N(w[0]).g ? esc(short(w[0])) : ''}</span><small lang="en">${w.filter((r) => seen.has(r)).length} of ${w.length}</small>${big ? `<span class="dots" aria-hidden="true">${w.map((id) => `<i style="${painted(id).slice(1)}"></i>`).join('')}</span>` : ''}`; return `<section class="wing${mine ? ' mine' : big ? ' folded' : ''}"><h2>${big ? `<button aria-expanded="${mine}">${head}</button>` : head}</h2>${w.map((id) => cell(id)).join('')}${off.length ? `<div class="off"><p lang="en">Doors from here to other floors</p>${off.map((id) => cell(id, true)).join('')}</div>` : ''}</section>`; };
  const body = floors.map(floor).join('') + `<section class="wing single"><h2 lang="en">Rooms with no doors yet<small>${one.filter((r) => seen.has(r)).length} of ${one.length}</small></h2>${one.map((id) => cell(id)).join('')}</section>`;
  sheet.innerHTML = `<div class="in"><header><p>${seen.size} of ${Object.keys(house.rooms).length} rooms seen</p>${CLOSE}</header><div class="house"><div class="roof"></div>${body}<svg class="ways" aria-hidden="true"></svg></div></div>`; for (const c of cloths) sheet.querySelector('.house').style.setProperty('--c' + c, clothUrl(c)); ways(); sheet.querySelector('.here')?.scrollIntoView({ block: 'center' });
});
sheet.addEventListener('click', (e) => { const b = e.target.closest('.wing h2 button'); if (!b) return; sfx.tap(); b.setAttribute('aria-expanded', !b.closest('.wing').classList.toggle('folded')); ways(); });
/** The doors, as passages between rooms of one floor: faint for all of them, dark from the room you are in. */
function ways() {
  const box = sheet.querySelector('.house'), svg = sheet.querySelector('.ways'); if (!svg) return; const o = box.getBoundingClientRect(), at = new Map([...box.querySelectorAll('.wing:not(.folded) .cell:not(.there)')].map((c) => { const r = c.getBoundingClientRect(); return [c.dataset.room, { x: r.x - o.x + r.width / 2, y: r.y - o.y + r.height / 2, t: r.y - o.y, b: r.bottom - o.y, l: r.x - o.x, r: r.right - o.x, on: c.parentNode }]; })), seen = new Set(); let a = '', b = '';
  for (const [id, r] of Object.entries(house.rooms)) for (const p of r.doors) { const q = roomOf(p), k = [id, q].sort().join(); if (seen.has(k) || q === id || !at.has(id) || at.get(id).on !== at.get(q)?.on) continue; seen.add(k); const m = at.get(id), n = at.get(q), here = id === room.id || q === room.id, sameRow = Math.abs(m.y - n.y) < 4; let d;
    if (sameRow) { const [f, g] = m.x < n.x ? [m, n] : [n, m]; d = g.l - f.r < 14 ? `M${f.r - 9} ${f.y + 16}H${g.l + 9}` : `M${f.x} ${f.b - 7}V${f.b + 5}H${g.x}V${g.b - 7}`; } else { const [f, g] = m.y < n.y ? [m, n] : [n, m], y = f.b + 5; d = `M${f.x} ${f.b - 7}V${y}H${g.x}V${g.t + 7}`; } here ? (b += d) : (a += d); }
  svg.setAttribute('viewBox', `0 0 ${o.width} ${o.height}`); svg.innerHTML = `<path class="all" d="${a}"/><path class="mine" d="${b}"/>`;
}
addEventListener('resize', () => { if (sheet.className === 'map') ways(); });
sheet.addEventListener('click', async (e) => { const c = e.target.closest('.cell'); if (!c) return; sfx.tap(); shut(); if (c.dataset.room !== room.id) await greet(await go(c.dataset.room)); });

// ---- finding a word: by its letters, with or without marks, or by its English
const strip = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), low = (s) => s.normalize('NFC').toLowerCase().trim();
function search(q) { const a = low(q), b = strip(q), t = b.replace(/ /g, ''); if (!b) return []; return house.find.map(([id, d, g, r]) => { const w = strip(d), j = w.replace(/ /g, ''), e = strip(g), k = low(d) === a ? 0 : j === t ? 1 : j.startsWith(t) ? 2 : ` ${e} `.includes(` ${b} `) ? 3 : j.includes(t) && t.length > 1 ? 4 : e.includes(b) && b.length > 2 ? 5 : 9; return { id, d, g, r, k: k + (r ? 0 : .5) }; }).filter((x) => x.k < 9).sort((x, y) => x.k - y.k || x.d.length - y.d.length).slice(0, 8); }
$('find').addEventListener('click', () => {
  quiet(); sfx.tap(); sheet.className = 'find'; sheet.hidden = false; sheet.innerHTML = `<div class="in"><header><input type="text" lang="yo" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="A word, with or without marks" aria-label="Find a word">${CLOSE}</header><ul></ul></div>`; const i = sheet.querySelector('input'), ul = sheet.querySelector('ul');
  const list = () => { const l = search(i.value); ul.innerHTML = l.map((x) => `<li><button data-word="${esc(x.id)}"${x.r ? '' : ' disabled'}><b lang="yo">${esc(x.d)}</b> <span>${esc(x.g ? cut(x.g) : '')}</span>${x.r ? '' : '<em>no room in the house yet</em>'}</button></li>`).join('') || (i.value.trim() ? '<li class="no">Not in the kit yet</li>' : ''); };
  i.addEventListener('input', list); i.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') shut(); if (e.key === 'Enter') ul.querySelector('button:not([disabled])')?.click(); }); i.focus();
});
sheet.addEventListener('click', async (e) => { const b = e.target.closest('[data-word]'); if (!b || b.disabled) return; const id = b.dataset.word, r = house.find.find((f) => f[0] === id)[3]; sfx.tap(); document.activeElement?.blur(); shut(); const inside = house.rooms[r]; if (r === room.id) { up = null; } else if (!await go(r, inside.blocks.includes(id) ? id : null)) return; await stage.wait(200); touch((inside.blocks.includes(id) ? 'b:' : 'm:') + id); });

// ---- in at the front door
async function start() { shell.unlock(); await loading; const w = Q.get('word'), r = Q.get('room'), id = house.rooms[r] ? r : house.home[w] ?? house.start; started = true; busy = true; await greet(await show(id, house.home[w] ? w : null, 'door')); }
english(kept.english); document.fonts.load('700 40px Andika', 'ẹ́').catch(() => {});
if (['localhost', '127.0.0.1'].includes(location.hostname)) window.__game = { stage, touch, go: async (id, f) => greet(await go(id, f)), back, get house() { return house; }, get room() { return room; }, get up() { return up; }, get busy() { return busy; }, get started() { return started && !!room; }, get crumbs() { return crumbs; }, get flying() { return flying.map((f) => [f.key, f.node.textContent, f.k]); }, kept, LOG, search, STAT: stage.STAT };
