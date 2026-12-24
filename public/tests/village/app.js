// My Village: the way in, in place of a fixed path. Two or three doors, chosen for this child now by the learner model
// (engine/learner.js); the biggest is what would help most, but the child picks. Overhead, a lantern for every word: lit when
// it has been met, brighter the better it is known, flickering when it is slipping away. Tapping one says it.
// Nothing here needs reading; the grown-ups' panel holds the text.
// ?packs=1 tries the planner on packs (curriculum/) in place of the word-by-word one; it lasts for this tab, and ?packs=0 ends it.
// With it: ?pack=<id>&word=<kit id> starts there (a link from an answer page), ?pin=<id> pins a pack, ?band=A..D sets the age.
import { plan, recall, shaky, after, finish, pinReport } from '../engine/learner.js';
import { loadFits, clash } from '../engine/fits.js';
import { media } from '../engine/media.js';
const MEM = 'yo-games-memory-v1', HERE = 'yo-village-v1', get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const [content, path] = await Promise.all(['../content/content.json', '../path/path.json'].map((u) => fetch(u).then((r) => r.json())));
const byId = Object.fromEntries(content.words.map((w) => [w.id, w])), pathUnits = path.units.map((u) => ({ ...u, ids: u.meetings.flatMap((m) => m.newWords) })).filter((u) => u.ids.length), pathOrder = pathUnits.flatMap((u) => u.ids);
let memory = get(MEM, {}); const mine = get(HERE, { recent: [] }), now = Date.now(), url = new URLSearchParams(location.search);
if (url.has('packs')) try { sessionStorage.setItem('yo-village-packs', url.get('packs') === '1' ? '1' : ''); } catch {}
const onPacks = url.has('packs') ? url.get('packs') === '1' : (() => { try { return sessionStorage.getItem('yo-village-packs') === '1'; } catch { return false; } })();
const kit = onPacks ? await Promise.all([import('../curriculum/packs.js'), fetch('../curriculum/nodes.json').then((r) => r.json())]).then(([m, n]) => ({ packs: m.PACKS, first: m.FIRST, nodes: Object.fromEntries(n.nodes.map((x) => [x.id, x])) })) : null, fits = await loadFits(byId, { more: onPacks });
// the strings of lanterns: the path's scenes, or one for each pack (a word hangs once), and one for words met before that no pack holds
const units = !kit ? pathUnits : (() => { const hung = new Set(), once = (l) => l.filter((id) => byId[id] && !hung.has(id) && hung.add(id)), l = kit.packs.filter((p) => !['waiting', 'hidden'].includes(p.state)).map((p) => ({ id: p.id, ids: once(p.live) })); return [...l, { id: 'other', ids: once(pathOrder.filter((id) => memory[id])) }].filter((u) => u.ids.length); })(), order = units.flatMap((u) => u.ids);
if (kit) { const p = (id) => kit.packs.some((x) => x.id === id); if (p(url.get('pin'))) mine.pin = url.get('pin'); if ('ABCD'.split('').includes(url.get('band'))) mine.band = url.get('band'); if (p(url.get('pack')) && !url.get('done')) mine.visit = { pack: url.get('pack'), word: byId[url.get('word')] ? url.get('word') : null }; put(HERE, mine); }
// ?seed=<n>, on a developer's machine only: an invented history of n words, to see the village as a returning child does.
if (location.hostname === 'localhost' && url.get('seed')) { memory = {}; let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, day = 864e5; order.slice(0, Number(url.get('seed'))).forEach((id) => { let e = null, t = now - day * (10 + rnd() * 9); for (let k = 0; k < 2 + rnd() * 6 && t < now; k++, t += day * (0.5 + 2.4 * rnd())) e = after(e, rnd() < 0.82, t, ['teach', 'practice', 'sound', 'apply'][k % 4]); memory[id] = e; }); }
// A finished game comes back with ?done=<its number>: only then does it count as played.
if (url.get('done') && mine.open && url.get('done') === mine.open.id) { mine.recent = [...mine.recent, { ...mine.open, at: now }].slice(-12); if (kit) { const met = finish(memory, mine.open, now); if (Object.keys(met).length) { memory = { ...memory, ...met }; put(MEM, memory); } } if (mine.open.visit) delete mine.visit; mine.open = null; put(HERE, mine); history.replaceState(null, '', location.pathname); }

// ---------------------------------------------------------------- the doors
const offers = kit ? plan({ memory, nodes: kit.nodes, packs: kit.packs, first: kit.first, byId, fits, recent: mine.visit ? mine.recent.map(({ visit, ...r }) => r) : mine.recent, now, clash, pinned: mine.pin ?? null, band: mine.band ?? 'none', visit: mine.visit ?? null }) : plan({ memory, order, byId, fits, recent: mine.recent, now, clash }), doors = document.getElementById('doors'), pic = (id) => byId[id]?.image && media(`../content/${byId[id].image}`);
const ART = { studio: 'art/proto_studio.png', window: 'window/thumb.png', patterns: 'art/proto_patterns.png', story: 'story/thumb.png' }, NO_ART = new Set(['sentences']); // doors whose picture is elsewhere; no picture yet: the first word's stands in
const best = offers[0], row = offers.length === 3 ? [offers[1], best, offers[2]] : offers; // the best in the middle
for (const o of row) {
  const id = 'v' + now.toString(36) + offers.indexOf(o), a = doors.appendChild(document.createElement('a')); a.className = `door ${o.kind}${o === best ? ' best' : ''}`;
  a.href = `../${o.game}/?` + new URLSearchParams({ from: 'village', path: id, focus: o.focus.join(','), review: o.review.join(','), level: o.level, job: o.job, ...(o.mode ? { mode: o.mode } : {}) });
  a.setAttribute('aria-label', `${o.game}: ${o.focus.map((w) => byId[w].display).join(', ')}`);
  a.innerHTML = `<span class="art" style="background-image:url(${NO_ART.has(o.game) ? pic(o.focus.find(pic)) ?? '' : media(`../${ART[o.game] ?? `art/game_${o.game}.png`}`)})"></span><span class="with">${o.focus.filter(pic).slice(0, 3).map((w) => `<img src="${pic(w)}" alt="">`).join('')}</span>`;
  a.addEventListener('click', () => { mine.open = { id, game: o.game, mode: o.mode, kind: o.kind, job: o.job, ...(kit ? { door: o.door, pack: o.pack, strand: o.strand, nodes: o.nodes, fresh: o.fresh, ...(o.visit ? { visit: true } : {}) } : {}) }; put(HERE, mine); });
}

// ---------------------------------------------------------------- the sky of words
const canvas = document.getElementById('sky'), g = canvas.getContext('2d'), imgs = {}; let W, H, spots = [], back; const TAU = Math.PI * 2, hash = (n) => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); };
for (const id of order) if (memory[id] && pic(id)) { imgs[id] = new Image(); imgs[id].crossOrigin = 'anonymous'; imgs[id].src = pic(id); }
function layout() {
  const dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; canvas.width = W * dpr; canvas.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
  // one string of lanterns a scene of the day, hung in order: two to a row on a wide screen
  const cols = W > H ? 2 : 1, rows = Math.ceil(units.length / cols), y0 = 70, y1 = H - Math.min(H * (cols > 1 ? 0.4 : 0.34), 320), rh = (y1 - y0) / rows; spots = [];
  units.forEach((u, i) => { const c = i % cols, r = Math.floor(i / cols), xa = W * (c / cols) + 16, xb = W * ((c + 1) / cols) - 16, y = y0 + r * rh, n = u.ids.length, size = Math.min(rh * 0.84, (xb - xa) / n * 1.02, 58); u.line = [xa, xb, y, rh * 0.28]; u.ids.forEach((id, k) => { const q = (k + 0.5) / n; spots.push({ id, x: xa + (xb - xa) * q, y: y + 4 * rh * 0.28 * q * (1 - q) + size * 0.55, s: size, i: spots.length }); }); });
  back = document.createElement('canvas'); back.width = W; back.height = H; const b = back.getContext('2d'), hz = H * 0.8, k = b.createLinearGradient(0, 0, 0, hz); k.addColorStop(0, '#0f1033'); k.addColorStop(0.6, '#2b1f5c'); k.addColorStop(0.9, '#7a3b6e'); k.addColorStop(1, '#d9735d'); b.fillStyle = k; b.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { b.fillStyle = `rgba(255,248,224,${0.15 + 0.4 * hash(i)})`; b.fillRect(hash(i + 9) * W, hash(i + 99) * hz * 0.85, 1.5, 1.5); }
  const u = Math.min(W, H) * 0.12, n = Math.ceil(W / (u * 1.6)); b.fillStyle = '#4a2a5e'; b.beginPath(); b.moveTo(0, hz); for (let x = 0; x <= W; x += 8) b.lineTo(x, hz - H * (0.04 + 0.02 * Math.sin(x / W * 7 + 1))); b.lineTo(W, hz); b.fill();
  for (let i = 0; i < n; i++) { const x = (i + 0.4 + hash(i) * 0.3) * u * 1.6, s = u * (0.8 + hash(i + 9) * 0.45); b.fillStyle = '#241640'; b.fillRect(x - s * 0.5, hz - s * 0.6, s, s * 0.7); b.beginPath(); b.moveTo(x - s * 0.74, hz - s * 0.55); b.lineTo(x, hz - s * 1.2); b.lineTo(x + s * 0.74, hz - s * 0.55); b.fill(); b.fillStyle = '#ffb347'; b.beginPath(); b.roundRect(x - s * 0.13, hz - s * 0.36, s * 0.26, s * 0.4, [s * 0.13, s * 0.13, 0, 0]); b.fill(); }
  const f = b.createLinearGradient(0, hz, 0, H); f.addColorStop(0, '#5a2b3f'); f.addColorStop(1, '#1b1033'); b.fillStyle = f; b.fillRect(0, hz, W, H - hz);
}
/** Lit by how well the word is known; an unmet one is a small dark bud on the string. */
function lamp(p, t) {
  const e = memory[p.id], q = p.s * 0.5; if (!e) { g.fillStyle = 'rgba(255,226,180,.2)'; g.beginPath(); g.arc(p.x, p.y - p.s * 0.42, Math.max(2, p.s * 0.07), 0, TAU); g.fill(); return; }
  const r = recall(e, now), slip = r < 0.6, lit = (slip ? 0.35 + 0.3 * r + 0.16 * (Math.sin(t * 9 + p.i) > 0.3 ? 1 : 0) * Math.max(0, Math.sin(t * 1.3 + p.i * 2)) : 0.75 + 0.25 * r) * (p.pop ? 1.1 : 1), im = imgs[p.id];
  g.save(); g.translate(p.x, p.y); g.rotate(Math.sin(t * 1.2 + p.i * 0.7) * 0.06); const z = 1 + (p.pop ?? 0) * 0.5; g.scale(z, z); if (p.pop) p.pop = Math.max(0, p.pop - 0.03);
  if (!slip) { const k = g.createRadialGradient(0, 0, q * 0.4, 0, 0, q * 2); k.addColorStop(0, `rgba(255,196,92,${0.5 * lit})`); k.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = k; g.fillRect(-q * 2, -q * 2, q * 4, q * 4); }
  const paper = new Path2D(), w = q * 0.92, h = q * 0.92; paper.moveTo(-w * 0.62, -h); paper.lineTo(w * 0.62, -h); paper.quadraticCurveTo(w * 1.12, 0, w * 0.62, h); paper.lineTo(-w * 0.62, h); paper.quadraticCurveTo(-w * 1.12, 0, -w * 0.62, -h); paper.closePath();
  g.fillStyle = `rgb(${90 + 165 * lit},${76 + 170 * lit},${112 + 108 * lit})`; g.fill(paper); g.save(); g.clip(paper); if (im?.naturalWidth) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.35 + 0.65 * lit; const c = q * 1.5 / Math.max(im.naturalWidth, im.naturalHeight); g.drawImage(im, -im.naturalWidth * c / 2, -im.naturalHeight * c / 2, im.naturalWidth * c, im.naturalHeight * c); } g.restore(); g.strokeStyle = '#5b2a1c'; g.lineWidth = Math.max(1, q * 0.05); g.stroke(paper); g.restore();
}
function frame(ms) { const t = ms / 1000; g.drawImage(back, 0, 0); g.strokeStyle = 'rgba(255,226,180,.32)'; g.lineWidth = 1.2; for (const u of units) { const [a, b, y, d] = u.line; g.beginPath(); g.moveTo(a, y); g.quadraticCurveTo((a + b) / 2, y + d * 2, b, y); g.stroke(); } for (const p of spots) lamp(p, t); requestAnimationFrame(frame); }
layout(); addEventListener('resize', layout); requestAnimationFrame(frame);
// tapping a lantern says its word. That is a look, not a test: it does not change what the model thinks the child knows
const card = document.getElementById('word'); let sound = null, hide = 0;
canvas.addEventListener('click', (e) => { const p = spots.filter((q) => memory[q.id]).map((q) => [Math.hypot(e.clientX - q.x, e.clientY - q.y), q]).sort((a, b) => a[0] - b[0])[0]; if (!p || p[0] > Math.max(30, p[1].s * 0.8)) return; const w = byId[p[1].id]; p[1].pop = 1; sound?.pause(); sound = new Audio(media(`../content/${w.audio}`)); sound.play().catch(() => {}); card.querySelector('img').src = pic(w.id) ?? ''; card.querySelector('b').textContent = w.display; card.hidden = false; clearTimeout(hide); hide = setTimeout(() => (card.hidden = true), Math.max(1900, (w.durationS ?? 1) * 1000 + 1200)); });
card.addEventListener('click', () => (card.hidden = true));

// ---------------------------------------------------------------- for grown-ups
const about = document.getElementById('about'), grown = document.getElementById('grown'), esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), short = (x) => (x ?? '').split(/[;(,]/)[0].trim();
grown.addEventListener('click', () => {
  const open = about.hidden; about.hidden = !open; grown.setAttribute('aria-expanded', open); grown.textContent = open ? 'Close' : 'For grown-ups'; if (!open) return;
  const met = order.filter((id) => memory[id]), slip = met.filter((id) => recall(memory[id], now) < 0.6), young = met.filter((id) => !slip.includes(id) && shaky(memory[id], now)), firm = met.filter((id) => !slip.includes(id) && !young.includes(id)), list = (ids) => ids.map((id) => `<span class="w"><b lang="yo">${esc(byId[id].display)}</b> <i>${esc(short(byId[id].gloss))}</i></span>`).join('') || '<i>None yet</i>';
  about.innerHTML = `<h2>${met.length} of ${order.length} words met</h2><p>The village chooses games to suit your child. The largest one is our best suggestion, but any choice is a good one. New words slow down while older ones are still shaky.</p><h3>Known well (${firm.length})</h3>${list(firm)}<h3>Still new (${young.length})</h3>${list(young)}<h3>Worth another visit (${slip.length})</h3>${list(slip)}<p style="margin-top:18px">Flickering lanterns are the words worth another visit. These are estimates from how your child has played. This list is kept on this device only.</p><button id="reset">Start over on this device</button>`;
  if (kit) topics();
  document.getElementById('reset').addEventListener('click', () => { if (confirm('Clear every lantern on this device?')) { localStorage.removeItem(MEM); localStorage.removeItem(HERE); location.href = location.pathname; } });
});
/** For a parent: ask for one topic, and say how old the child is. Only with ?packs=1. */
function topics() {
  const box = document.createElement('div'), can = kit.packs.filter((p) => !['waiting', 'hidden'].includes(p.state)), names = (ids) => ids.map((id) => `<b lang="yo">${esc(byId[id].display)}</b> (${esc(short(byId[id].gloss))})`).join(', ');
  const say = () => { const p = can.find((x) => x.id === mine.pin); if (!p) return ''; const r = pinReport(p, kit.nodes, memory, mine.band); return `Your child will ${esc(p.canDo)}. ${r.toLearn ? `${r.toLearn} still to meet.` : 'All of it has been met; it will be practised.'}${r.pulls.length ? ` First come these, which it builds on: ${names(r.pulls.filter((id) => byId[id]))}.` : ''}`; };
  box.innerHTML = `<h3>Practise one topic</h3><p><select id="pin" aria-label="Topic"><option value="">No topic: let the village choose</option>${can.map((p) => `<option value="${p.id}"${p.id === mine.pin ? ' selected' : ''}>${esc(p.en)}</option>`).join('')}</select> <select id="band" aria-label="Age"><option value="">Any age</option>${[['A', '3 to 5'], ['B', '6 to 9'], ['C', '10 and older'], ['D', 'Adult']].map(([k, t]) => `<option value="${k}"${k === mine.band ? ' selected' : ''}>${t}</option>`).join('')}</select></p><p id="pinsays">${say()}</p>`;
  about.querySelector('h3').before(box); const set = (k, v) => { if (v) mine[k] = v; else delete mine[k]; put(HERE, mine); document.getElementById('pinsays').innerHTML = say() + ' <a href="./">Show the new doors</a>'; };
  document.getElementById('pin').addEventListener('change', (e) => set('pin', e.target.value)); document.getElementById('band').addEventListener('change', (e) => set('band', e.target.value));
}
window.__village = { packs: !!kit, offers, recent: mine.recent, order, get memory() { return memory; }, spots: () => spots };
