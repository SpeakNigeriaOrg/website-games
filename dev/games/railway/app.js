// Sentence Train: every carriage is a word or two, and the whole train says a sentence. Change a carriage and it says something else; then build the train you hear, and
// then the one you want to say. No clock. A carriage that does not belong rolls back and says what it means. The voice is always a whole recorded sentence (trains.js).
//   ?t=animals   which sentences      ?level=1..3   how many trains and how many spare carriages
import { createShell, sfx, finale, path, setPace, shuffle, reducedMotion, el, first as showFirst } from '../engine/engine.js';
import { media } from '../engine/media.js';
import { say, hush, tape } from '../engine/clip.js';
import { bush, frond } from '../artkit/props.js';
import { T, use, reseed, rr, R, line, paint, dab, mix, dk, lt, INK2 } from '../artkit/core.js';
import { actor, paintFrame } from '../artkit/puppet.js';
import { round, TOPICS } from './trains.js';
setPace(1);

const Q = new URLSearchParams(location.search), $ = (id) => document.getElementById(id), calm = reducedMotion(), ROOT = new URL('../', import.meta.url).href, art = (n) => media(`${ROOT}slides/art/${n}.webp`), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const topic = TOPICS[Q.get('t')] ? Q.get('t') : 'animals', tip = (t) => { $('tip').textContent = t; }, GREEN = '#1f7a4d', CREAM = '#f6e7c6', RED = '#b5432c';
const px = Math.min(2, devicePixelRatio || 1), sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px); c.style.width = w + 'px'; c.style.height = h + 'px'; const g = c.getContext('2d'); g.scale(px, px); use(g); return c; };

// ---- painting: the coaches are the green and cream of the old Nigerian railway
const wheel = (x, y, r) => { dab(x, y, r, r, INK2); dab(x, y, r - 3, r - 3, '#8b8178'); dab(x, y, r * .3, r * .3, INK2); };
function coach(w, n = 1) {
  const c = sheet(w, 106); reseed(n * 7 + 3); R(8, 82, w - 16, 9, '#3b332d', { coat: .3, k: 0 }); R(3, 14, w - 6, 68, GREEN, { dir: 1, bw: 10, coat: .6, k: .6 }); R(3, 29, w - 6, 48, CREAM, { dir: 1, bw: 9, coat: .5, k: .6 }); R(1, 7, w - 2, 9, '#d8cfc0', { dir: 1, coat: .4, k: .6 });
  const m = Math.max(2, Math.floor((w - 14) / 22)), s = (w - 14) / m; for (let i = 0; i < m; i++) R(7 + i * s + 3, 18, s - 6, 9, '#274a5e', { coat: .2, k: .4 });
  line([[3, 14, 1], [w - 3, 14, 1], [w - 3, 82, 1], [3, 82, 1]], INK2, 2.6, { closed: 1, even: 1 }); line([[4, 78], [w - 4, 78]], '#e2b33a', 2.6, { even: 1 }); wheel(20, 93, 10); wheel(w - 20, 93, 10); return c;
}
function engine(w) { // facing left: the train reads from the front
  const c = sheet(w, 106); reseed(5); R(6, 82, w - 10, 9, '#3b332d', { coat: .3, k: 0 }); paint([[5, 46, 1], [13, 36], [w * .4, 34, 1], [w * .44, 9, 1], [w - 4, 9, 1], [w - 4, 82, 1], [5, 82, 1]], GREEN, { dir: 1, bw: 10, coat: .6 }); R(6, 56, w - 11, 11, '#e2b33a', { dir: 1, coat: .3, k: .4 });
  R(w * .5, 16, w * .18, 17, '#274a5e', { coat: .2, k: .4 }); R(w * .76, 16, w * .14, 17, '#274a5e', { coat: .2, k: .4 }); line([[5, 46, 1], [13, 36], [w * .4, 34, 1], [w * .44, 9, 1], [w - 4, 9, 1], [w - 4, 82, 1], [5, 82, 1]], INK2, 2.8, { closed: 1, even: 1 }); R(w * .41, 4, w * .6, 6, '#d8cfc0', { coat: .3, k: .4 });
  dab(12, 50, 5, 5, '#fff3b0'); for (let i = 0; i < 3; i++) line([[w * .16 + i * 7, 40], [w * .16 + i * 7, 52]], INK2, 2, { even: 1 }); wheel(18, 93, 10); wheel(w - 18, 93, 10); return c;
}
function land() {
  const W = innerWidth, H = innerHeight, c = $('land'); c.width = W * px; c.height = H * px; const g = c.getContext('2d'); g.scale(px, px); use(g); reseed(31); const rail = $('track').getBoundingClientRect().top + 103, gy = rail - 84, s = g.createLinearGradient(0, 0, 0, gy); s.addColorStop(0, '#8fc3dd'); s.addColorStop(1, '#f9dfae'); g.fillStyle = s; g.fillRect(0, 0, W, gy + 20);
  dab(W * .84, gy * .24, 30, 30, '#fff0b8'); const hill = (y, a, col, f) => { const P = []; for (let x = -20; x <= W + 20; x += 30) P.push([x, y - a * Math.sin(x / f + y)]); paint([...P, [W + 20, gy + 40, 1], [-20, gy + 40, 1]], col, { dir: 1, bw: 16, coat: .6 }); };
  hill(gy - 70, 22, '#9dbb8b', 110); hill(gy - 34, 16, '#6f9f66', 80);
  const palm = (x, h) => { line([[x, gy + 12], [x + 4, gy - h * .5], [x + 1, gy - h]], '#7a5636', 8); for (const r of [-165, -140, -108, -75, -45, -18]) frond(x + 1, gy - h, h * .5, r, '#3f7a45', 9); }; palm(W * .07, 150); palm(W * .93, 190); if (W > 700) { palm(W * .2, 120); palm(W * .78, 140); }
  for (let x = 10; x < W + 40; x += 92) bush(x, gy + 6, 44, 24, mix('#3f7a45', '#7da653', rr(0, .6)));
  R(-10, gy + 8, W + 20, rail - gy - 8, '#cf8f5e', { dir: 1, bw: 14, coat: .7, k: 0 }); // the platform behind the train, of red earth and a painted edge
  R(-10, rail - 20, W + 20, 30, '#8c7a68', { dir: 1, bw: 8, coat: .7, k: 0 }); for (let x = -6; x < W + 10; x += 20) R(x, rail - 1, 12, 11, '#6b4a31', { coat: .2, k: .6 }); R(-10, rail, W + 20, 4, '#5c5148', { coat: .2, k: 0 }); line([[-10, rail], [W + 10, rail]], INK2, 1.6, { even: 1 });
  R(-10, rail + 10, W + 20, H - rail, '#c47e4e', { dir: 1, bw: 20, coat: .7, k: 0 }); R(-10, rail + 46, W + 20, H - rail, '#d9a06c', { dir: 1, bw: 22, coat: .7, k: 0 });
  for (let i = 0; i < W / 9; i++) { const x = rr(0, W), y = rr(rail + 56, H); line([[x, y], [x + rr(-3, 3), y - rr(5, 12)]], i % 3 ? '#6f8f4a' : '#a9683c', 2, { even: 1 }); }
  if (W > 620) { const who = (n, x, pose) => { g.save(); g.translate(x, gy + 34); g.scale(.42, .42); paintFrame(g, actor(n, { pose }).items(), 2); g.restore(); }; who('grandmother', W * .13, 'stand'); who('beads', W * .87, 'wave'); who('lowcut', W * .91, 'stand'); }
}

// ---- sounds of a railway, made here
const horn = () => { for (const f of [311, 370, 466]) sfx._tone(f, .7, 'sawtooth', .045, .98); }, clang = () => { sfx._noise(.09, .28, 2600, 500); sfx._tone(190, .16, 'square', .06, .8); }, chug = (n = 6) => { for (let i = 0; i < n; i++) setTimeout(() => sfx._noise(.09, .13, 900, 260), 300 * (1 - .9 ** i) * 9); };

// ---- carriages
const ruler = document.createElement('canvas').getContext('2d'); let fs = 19, seen = 0;
const widest = () => (innerWidth < 620 || innerHeight < 480 ? 118 : 230), textW = (t) => { ruler.font = `700 ${fs}px Andika, system-ui`; return ruler.measureText(t).width; };
function wide(t) { const w = textW(t); if (w + 20 <= widest()) return Math.max(70, Math.ceil(w + 22)); const ws = t.split(' '); let best = w; for (let i = 1; i < ws.length; i++) best = Math.min(best, Math.max(textW(ws.slice(0, i).join(' ')), textW(ws.slice(i).join(' ')))); return Math.max(70, Math.ceil(best + 24)); } // a long one is painted on two lines
function car([yo, en], tap) { const w = wide(yo), b = el(tap ? 'button' : 'div', 'car'); if (tap) { b.type = 'button'; b.dataset.choice = ''; b.onclick = () => tap(b); } b.style.width = w + 'px'; b.style.setProperty('--fs', fs + 'px'); b.append(coach(w, ++seen)); const t = el('b'), s = el('small'); t.lang = 'yo'; t.textContent = yo; s.textContent = en; b.append(t, s); b.car = [yo, en]; return b; }
const train = $('train'), glide = (n, frames, ms, o = {}) => calm ? Promise.resolve() : n.animate(frames, { duration: ms, easing: 'cubic-bezier(.3,.1,.3,1)', ...o }).finished.catch(() => {});
function size(s) { const room = $('track').clientWidth - 14; for (fs = innerWidth < 620 || innerHeight < 480 ? 19 : 24; fs > 15; fs--) { const w = s.reduce((a, c) => a + wide(c[0]) + 2, 0); if (w + engineW() + 4 <= room) break; } }
const engineW = () => (innerWidth < 620 || innerHeight < 480 ? 62 : 112), centre = () => train.style.setProperty('--mid', -train.offsetWidth / 2 + 'px');
/** The postcard: the painted place and who is in it. */
function view(s) { const v = $('view'); v.innerHTML = ''; v.style.backgroundImage = `url("${art('place-' + s.view[0])}")`; for (const [p, x, y, w] of s.view[1]) { const i = new Image(); i.alt = ''; i.className = 'in'; i.src = art(p); i.style.cssText = `left:${x}%;bottom:${y}%;width:${w}%`; v.append(i); } if (s.fence) v.append(el('div', 'fence')); $('card').classList.remove('blank'); }
const ask = (t) => { $('ask').textContent = t; }, next = (label) => new Promise((r) => { const b = $('next'); b.textContent = label; b.hidden = false; b.onclick = () => { b.hidden = true; sfx.tap(); r(); }; });
const voice = (s) => say({ audio: s.audio });

// ---- one turn
let turn = null, turns = [], first = 0, said = []; const G = (window.__game = { at: null, get turn() { return turn; }, get turns() { return turns; }, get right() { return first; }, done: false, tap(t) { const b = [...document.querySelectorAll('#siding .car:not(.gone)')].find((x) => x.car[0] === t); b?.click(); return !!b; }, get loose() { return [...document.querySelectorAll('#siding .car:not(.gone)')].map((b) => b.car[0]); } });
async function arrive() { centre(); chug(5); await glide(train, [{ transform: `translateX(${innerWidth}px)` }, { transform: 'none' }], 900); clang(); }
async function leave() { horn(); await wait(320); chug(8); const to = { transform: `translateX(${-innerWidth - 40}px)` }; await glide(train, [{ transform: 'none' }, to], 1000, { easing: 'cubic-bezier(.6,0,.9,.6)' }); train.innerHTML = ''; }
function begin(t, held) { // the engine, the carriages already on, and a space for each that is missing
  hush(); train.innerHTML = ''; $('siding').innerHTML = ''; $('track').classList.remove('told'); const e = el('div', 'eng'); e.append(engine(engineW())); train.append(e); t.slots = t.s.cars.map((c, i) => { const n = held(i) ? car(c) : el('div', 'gap'); if (!held(i)) n.style.width = wide(c[0]) + 'px'; train.append(n); return n; });
}
function offer(list, tap) { for (const c of shuffle(list)) $('siding').append(car(c, tap)); }
async function swap(t) {
  size(t.others.map((o) => o.cars).sort((a, b) => b.map((c) => c[0]).join('').length - a.map((c) => c[0]).join('').length)[0]); begin(t, () => true); view(t.s); ask(t.s.en); $('track').classList.add('told'); tip(''); await arrive(); await voice(t.s); const heard = new Set([t.s.id]);
  tip('Touch another carriage. What does the train say now?'); t.ready = true; let go; const enough = new Promise((r) => { go = r; }), put = (i) => { t.slots[t.at].classList.add('open'); return i; };
  const fill = () => { $('siding').innerHTML = ''; offer(t.others.filter((o) => o !== t.s).map((o) => o.cars[t.at]), change); }; put(); fill(); $('hear').hidden = false; $('hear').onclick = () => voice(t.s);
  async function change(b) { const s = t.others.find((o) => o.cars[t.at][0] === b.car[0]), n = car(b.car), from = b.getBoundingClientRect(); t.s = s; hush(); clang(); t.slots[t.at].replaceWith(n); t.slots[t.at] = n; put(); centre(); const to = n.getBoundingClientRect(); fill(); glide(n, [{ transform: `translate(${from.left - to.left}px,${from.top - to.top}px)` }, { transform: 'none' }], 320); view(s); ask(s.en); tip(''); heard.add(s.id); await voice(s); if (heard.size === t.others.length) go(); else if (t.s === s) tip('Now try the other one.'); }
  await enough; tip('One carriage changed, and the sentence changed with it.'); await next('Next train'); said.push(...t.others); return true;
}
async function build(t) {
  const all = [...t.s.cars]; size(all); const held = t.how === 'pick' ? (i) => i !== t.at : (i) => i < t.held, hearing = t.how === 'hear'; begin(t, held); let ok = true, i = 0; const step = () => { while (i < all.length && !t.slots[i].classList.contains('gap')) i++; t.slots.forEach((n, j) => n.classList.toggle('now', j === i)); t.want = all[i]?.[0]; }; step();
  if (hearing) { $('card').classList.add('blank'); ask('Build the train you hear.'); } else { view(t.s); ask(`Make the train say: “${t.s.en.replace(/\.$/, '')}.”`); }
  tip(''); await arrive(); let over; const full = new Promise((r) => { over = r; }); $('hear').hidden = !hearing; $('hear').onclick = () => voice(t.s);
  offer([...all.filter((_, j) => !held(j)), ...(t.spare ?? [])], async (b) => {
    if (t.busy || b.classList.contains('gone')) return; const gap = t.slots[i], from = b.getBoundingClientRect();
    if (b.car[0] === all[i][0]) { const n = car(b.car); b.classList.add('gone'); gap.replaceWith(n); t.slots[i] = n; const to = n.getBoundingClientRect(); glide(n, [{ transform: `translate(${from.left - to.left}px,${from.top - to.top}px)` }, { transform: 'none' }], 280).then(clang); centre(); tip(''); step(); if (i >= all.length) over(); return; }
    ok = false; t.busy = true; hush(); const to = gap.getBoundingClientRect(), later = all.slice(i).some((c) => c[0] === b.car[0]); await glide(b, [{ transform: 'none' }, { transform: `translate(${to.left - from.left}px,${to.top - from.top}px)`, offset: .45 }, { transform: `translate(${to.left - from.left + 9}px,${to.top - from.top}px)`, offset: .55 }, { transform: 'none' }], 760); sfx.bump();
    tip(`“${b.car[0]}” means “${b.car[1]}”. ${later ? 'It comes later in the sentence.' : hearing ? 'Listen again.' : 'You need “' + all[i][1] + '”.'}`); t.busy = false; if (hearing) voice(t.s);
  });
  // show me first: the ring is on the carriage that comes next. The sentence then comes back without it: later in the round if it is there already, else two trains on
  t.shown = showFirst.ask(t.s.id, () => [...document.querySelectorAll('#siding .car:not(.gone)')].find((b) => b.car[0] === t.want));
  if (t.shown) { const at = turns.indexOf(t); if (!turns.slice(at + 1).some((o) => o.how !== 'swap' && o.s.id === t.s.id)) turns.splice(at + 3, 0, { ...t, shown: false, ready: false, busy: false }); }
  t.ready = true; if (hearing) { await wait(200); voice(t.s); } await full; showFirst.end(); t.ready = false; $('siding').innerHTML = ''; await wait(380); hush(); view(t.s); ask(t.s.en); $('track').classList.add('told'); $('hear').hidden = false; sfx.step(Math.min(9, first)); await voice(t.s); said.push(t.s); await next('Next train'); return ok;
}
const bar = (n) => { shell.progressEl.innerHTML = turns.map((_, i) => `<i style="display:inline-block;width:15px;height:11px;margin:0 2px;border-radius:3px;border:2px solid #2b2118;background:${i < n ? '#1f7a4d' : '#fff8ec'}"></i>`).join(''); shell.progressEl.setAttribute('aria-label', `${n} of ${turns.length} trains`); };
async function play() {
  const book = await ready; first = 0; said = []; G.done = false; turns = round(topic, { mix: shuffle, level: path.active ? path.level : 3 }); for (const t of turns) for (const s of [t.s, ...(t.others ?? [])]) { s.audio = book.get(s.id); tape(s.audio).catch(() => {}); }
  for (let i = 0; i < turns.length; i++) { const t = turns[i]; turn = t; bar(i); const ok = await (t.how === 'swap' ? swap(t) : build(t)); if (ok && t.how !== 'swap' && !t.shown) first++; $('hear').hidden = true; await leave(); } bar(turns.length); turn = null; G.done = true; tip(''); ask(''); $('card').classList.add('blank');
  const list = [...new Map(said.map((s) => [s.id, s])).values()], f = finale(`<p>${first} of ${turns.filter((t) => t.how !== 'swap' && !t.shown).length} trains right the first time</p><div class="lines">${list.map((s, i) => `<button type="button" data-i="${i}"><span lang="yo">${s.cars.map((c) => c[0]).join(' ')}</span><small>${s.en}</small></button>`).join('')}</div>`, play, { score: first });
  f.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => voice(list[+b.dataset.i]); });
}
const shell = createShell({ first: true, kit: false, onStart: play }); document.querySelector('.replay-btn')?.remove(); document.querySelector('.ear')?.remove();
const ready = Promise.all([fetch('../content/examples.json').then((r) => r.json()), document.fonts.load('700 19px Andika', 'ẹ̀')]).then(([d]) => new Map((d.examples ?? d.sentences ?? d).map((e) => [e.id.slice(0, 8), e.audio])));
$('card').classList.add('blank'); ask('Every carriage is a word or two. The whole train says a sentence.'); land(); addEventListener('resize', land);
