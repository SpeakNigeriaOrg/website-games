// Words in the Wind. Somebody calls across the yard, and the wind takes one word of it. The sentence stands there with a hole; leaves blow past, each with a word on it. Catch the word that was called.
// It can be played with every whole sentence that is recorded, whether it can be painted or not. The sentence is always heard complete: what is asked is which word was in it.
//   ?set=a,b   the sentences of these practice sets (units/sets.js)
//   ?path=…&focus=…   the sentences with these words in them (topics)      ?week=n   the sentences of that week's classes      ?level=1 two leaves, 2 three, 3 four
import { createShell, audio, sfx, finale, path, setPace, Queue, progressStrip, confetti, centre, first, reducedMotion, sleep } from '../engine/engine.js';
import { media } from '../engine/media.js';
import { use, reseed, rr, R, line as stroke, INK2 } from '../artkit/core.js';
import { bush } from '../artkit/props.js';
import { round, leaves, split, plain } from './rules.js';
setPace(1);
const Q = new URLSearchParams(location.search), $ = (id) => document.getElementById(id), cv = $('c'), calm = reducedMotion(), ROOT = new URL('../', import.meta.url).href, at = (f) => media(new URL(f, ROOT).href), nice = (t) => (t ?? '').replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const LEVEL = path.level, MANY = [2, 3, 4][LEVEL - 1], LONG = [5, 7, 8][LEVEL - 1], KEY = 'breeze.heard'; let told = {}; try { told = JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { /* not kept */ }
let data, queue, strip, turn = null, lines = [], ids = {}, calls = 0, L = {};

// ---- the yard
function layout() {
  const W = innerWidth, H = innerHeight, k = Math.min(2, devicePixelRatio || 1), wide = W > H * 1.1, low = H < 430; cv.width = W * k; cv.height = H * k; const b = cv.getContext('2d'); b.scale(k, k); const gy = H * (wide ? .8 : .72);
  const wh = wide ? Math.min(H * .78, 560) : Math.min(H * .37, W * .9), sw = wide ? Math.min(W * .6, 820) : W - 24; L = { W, H, wide, gy, top: low ? 62 : 84 };
  const S = document.documentElement.style, set = (o) => { for (const [n, v] of Object.entries(o)) S.setProperty('--' + n, typeof v === 'number' ? v + 'px' : v); };
  set({ wh, wx: wide ? Math.max(wh * .42, W * .17) : W * .5, wb: wide ? H * .04 : H * .02, sx: wide ? W - sw - Math.max(16, W * .03) : 12, sy: L.top, sw, fs: wide ? Math.min(34, W * .03) : Math.min(32, W * .066) });
  use(b); reseed(11); const s = b.createLinearGradient(0, 0, 0, gy); s.addColorStop(0, '#7fc0df'); s.addColorStop(1, '#f9ecc6'); b.fillStyle = s; b.fillRect(0, 0, W, H);
  b.fillStyle = '#ffffff99'; for (const [x, y, r] of [[.2, .1, 46], [.62, .06, 60], [.9, .2, 40]]) for (const d of [-1, 0, 1]) { b.beginPath(); b.ellipse(W * x + d * r, H * y + Math.abs(d) * 9, r, r * .42, 0, 0, 7); b.fill(); }
  for (let i = 0, x = -20; x < W + 80; i++, x += 88) bush(x, gy - 4, 86 + (i % 3) * 18, 74 + (i % 2) * 34, i % 2 ? '#4f8a4c' : '#3f7a4a', { hi: '#8fb857' });
  R(-10, gy - 6, W + 20, H - gy + 20, '#c98a55', { dir: 1, bw: 16, coat: .6, k: 0 }); for (let i = 0; i < W / 8; i++) { const x = rr(0, W), y = gy + rr(4, H - gy); stroke([[x, y], [x + rr(5, 12), y - rr(4, 11)]], i % 3 ? '#8a9a45' : '#a8763f', 2.2, { even: 1 }); }
  b.globalAlpha = .55; for (let i = 0; i < 7; i++) { const y = H * (.14 + i * .085), x = rr(W * .2, W * .8); b.strokeStyle = '#fff'; b.lineWidth = 3; b.lineCap = 'round'; b.beginPath(); b.moveTo(x, y); b.bezierCurveTo(x + 60, y - 14, x + 110, y + 12, x + 170, y - 4); b.stroke(); } b.globalAlpha = 1; place();
}
/** Where the leaves hang in the wind: beside the caller when the screen is wide, between the sentence and the caller when it is tall */
function place() {
  const el = [...document.querySelectorAll('.leaf:not(.gone)')]; if (!el.length) return; const n = el.length, r = $('said').getBoundingClientRect(), x0 = L.wide ? r.left : 12, x1 = L.wide ? r.right : L.W - 12, y0 = r.bottom + 14, y1 = L.wide ? L.H - 12 : L.H * .965, cols = L.wide ? (y1 - y0 > 330 && n > 2 ? 2 : n) : 2, rows = Math.ceil(n / cols), hold = L.wide ? 90 : 0, bottom = L.wide ? y1 : Math.min(y1, L.H - L.H * .375), w = Math.min(290, (x1 - x0) / cols - 14), h = Math.min(w * (L.wide && rows === 1 ? .95 : .74), Math.max(74, (bottom - y0) / rows - 12)), W = cols * (w + 14) - 14, X = (x0 + x1 - W) / 2, Y = y0 + Math.max(0, (bottom - y0 - rows * (h + 12)) / 2); void hold;
  el.forEach((e, i) => { const row = Math.floor(i / cols), last = row === rows - 1 && n % cols ? (cols - (n % cols)) * (w + 14) / 2 : 0; for (const [a, v] of [['x', X + (i % cols) * (w + 14) + last], ['y', Y + row * (h + 12)], ['w', w], ['h', h]]) e.style.setProperty('--' + a, v + 'px'); });
}

// ---- who calls: a low voice or a high one, never the same person twice running
const WHO = { m: ['dad', 'grandpa', 'uncle'], f: ['grandma', 'mum', 'miss'] }; let last = '';
function caller(v) { const l = WHO[v === 'f' ? 'f' : 'm'].filter((n) => n !== last); last = l[calls++ % l.length]; $('who').style.backgroundImage = `url("${at(`slides/art/call-${last}.webp`)}")`; }
async function call(rate = 1) { const t = turn; $('who').classList.add('call'); try { await audio.play(at(t.l.audio), { rate }); } finally { if (t === turn) $('who').classList.remove('call'); } }
const gust = () => { sfx._noise(.7, .1, 500, 1400); };

// ---- one sentence
async function next() {
  const l = queue.next(); if (!l || queue.finished) return end(); document.querySelectorAll('.leaf').forEach((e) => e.remove()); caller(l.v); const p = split(l.yo, l.gap); $('said').classList.remove('off'); $('who').classList.remove('off'); $('means').textContent = '';
  $('line').innerHTML = `${nice(p.before)}<span id="gap">${nice(p.word)}</span>${nice(p.after)}`; $('gap').setAttribute('aria-label', 'a word is missing');
  const keys = leaves(data, l, MANY, lines.map((x) => x.gap)), t = (turn = { l, missed: false, over: false, came: 0 }); t.answer = shell.decision({ options: keys.length });
  t.leaves = keys.map((k, i) => { const [yo, en, pic] = data.words[k], b = document.createElement('button'); b.type = 'button'; b.className = 'leaf later'; b.dataset.choice = k; b.style.setProperty('--d', -i * .8 + 's'); b.innerHTML = `<span>${pic && LEVEL < 3 ? `<img src="${at(pic)}" alt="">` : ''}<b lang="yo">${nice(k === l.gap ? p.word.toLowerCase() : yo)}</b></span>`; b.setAttribute('aria-label', yo); b.onclick = () => choose(k, b); $('leaves').append(b); void en; return { k, b }; }); place();
  if (first.ask(ids[l.gap] ?? l.gap, () => (t.came ? t.leaves.find((x) => x.k === l.gap)?.b : null))) queue.shown(); audio.preload([at(l.audio)]);
  // the leaves come while the voice is still calling, so that nobody has to wait for them
  const blow = setTimeout(() => { if (turn !== t) return; gust(); t.leaves.forEach((x, i) => setTimeout(() => x.b.classList.remove('later'), calm ? 0 : i * 130)); t.came = performance.now(); }, Math.min(1500, l.s * 450) + 250);
  await shell.prompt(async () => { await sleep(250); await call(); }, { answerable: true }); void blow;
}
async function choose(k, b) {
  const t = turn; if (!t || t.over || shell.locked || b.classList.contains('away') || !t.came) return; const ok = k === t.l.gap; if (!t.missed && !shell.heard()) queue.lucky(); t.answer(ok); first.end(ok); shell.lock(); $('who').classList.remove('call');
  if (!ok) { // that word blows away, saying itself if it can; then the sentence again, slower
    queue.miss(); t.missed = true; b.classList.add('no'); sfx.soft(); const a = data.words[k][3]; if (a) await audio.play(at(a)); await sleep(220); gust(); b.classList.add('away'); await sleep(calm ? 100 : 450); t.answer = shell.decision({ options: t.leaves.filter((x) => !x.b.classList.contains('away')).length, by: t.leaves.filter((x) => !x.b.classList.contains('away')).length > 1 ? 'meaning' : 'none' }); await shell.prompt(() => call(.85), { answerable: true }); return;
  }
  t.over = true; sfx.pop(); const g = $('gap').getBoundingClientRect(), r = b.getBoundingClientRect(); b.classList.add('home'); b.style.transform = `translate(${g.left + g.width / 2 - r.left - r.width / 2}px, ${g.top + g.height / 2 - r.top - r.height / 2}px) scale(.35)`; gust(); for (const x of t.leaves) if (x.b !== b) x.b.classList.add('away');
  await sleep(calm ? 60 : 430); $('gap').classList.add('in'); $('means').textContent = t.l.en; const c = centre($('gap')); confetti(c.x, c.y, 16); const clean = queue.done(); if (ids[t.l.gap]) queue.remember(ids[t.l.gap]); told[t.l.yo] = (told[t.l.yo] ?? 0) + 1; try { localStorage.setItem(KEY, JSON.stringify(told)); } catch { /* not kept */ } if (clean) { sfx.cheer(); strip.add('🍃'); }
  await call(); await sleep(900); if (turn === t) next();
}
function end() {
  turn = null; document.querySelectorAll('.leaf').forEach((e) => e.remove()); $('said').classList.add('off'); const f = finale(`<div class="said-list">${lines.map((l, i) => `<button type="button" data-i="${i}"><span lang="yo">${nice(l.yo)}</span><small>${nice(l.en)}</small></button>`).join('')}</div>`, start); f?.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { audio.stop(); audio.play(at(lines[+b.dataset.i].audio)); }; });
}
function start() {
  const asked = [...path.focus, ...path.review].map((id) => Object.keys(ids).find((k) => ids[k] === id)).filter(Boolean); lines = round(data, { week: +Q.get('week') || 0, sets: (Q.get('set') ?? '').split(',').filter((s) => data.sets[s]), wish: Q.get('set') ? [] : asked, n: LONG, told }); queue = new Queue(lines, { cleanToWin: lines.length, key: (l) => l.id }); strip = progressStrip(shell, lines.length, '🍃'); next();
}
const shell = createShell({ first: true, kit: false, answerable: true, onIdle: () => {}, replay: () => (turn && !turn.over ? call(turn.missed ? .85 : 1) : null), onStart: async () => {
  const [d, k, m] = await Promise.all(['breeze/data.json', 'content/content.json', 'content/more.json'].map((f) => fetch(ROOT + f).then((r) => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); }))); data = d; for (const w of [...m.words, ...k.words]) { const q = plain(w.display); if (data.words[q] && (!ids[q] || path.focus.includes(w.id))) ids[q] = w.id; } start(); } });
document.body.append(Object.assign(document.createElement('div'), { className: 'how-card', innerHTML: '<h1>Words in the Wind</h1><p>Somebody is calling you, and the wind takes a word away. Listen, and catch it.</p>' }));
document.querySelector('.start-btn')?.addEventListener('click', () => document.querySelector('.how-card')?.remove());
addEventListener('resize', layout); layout();
window.__game = { get turn() { return turn; }, get locked() { return shell.locked || !turn || turn.over || !turn.came || !shell.heard(); }, get finished() { return !!document.querySelector('.finale'); }, get clean() { return queue?.clean ?? 0; }, get lines() { return lines; }, choose(right) { const x = turn.leaves.find((q) => (q.k === turn.l.gap) === right && !q.b.classList.contains('away')); if (x) choose(x.k, x.b); return x?.k; }, choiceEl(right) { return turn?.leaves.find((q) => (q.k === turn.l.gap) === right)?.b; } };
