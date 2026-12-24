// Mother and father: touch one of them and the word goes up on the wall, and the brush follows the voice from low to high.
'use strict';
(async () => {
const { media } = await import('../../engine/media.js');
const $ = s => document.querySelector(s), cv = $('#c'), calm = matchMedia('(prefers-reduced-motion: reduce)'), CONTENT = '../../content/';
const COL = { iya: '#a3281f', mama: '#a3281f', baba: '#1f4f86' }, WHOSE = { iya: 'mum', mama: 'mum', baba: 'dad' };
const TEXT = { // {name} is a form from the kit: no Yorùbá is typed here
  start: ['Touch your mother.', 'Then touch your father.'], iya: ['Your mother: {iya}.', 'Start low, then go up.'], mama: ['Or say {mama}.', 'It goes up the same way.'],
  baba: ['Your father: {baba}.', 'Low, then up.'], capHint: ['He has a new cap on the hook.', 'Give it to him.'],
  gran: ["Grandma is your mother's {iya}.", 'She is at the door already.'], you: ['That is you, in yellow.', 'Touch your mother or your father.'], all: ['{iya}, {mama}, {baba}.', 'All three start low and go up.']
};
let L, bg, guide, sayC, raf = 0, last = 0, pics = {}, clock = 0, turn = 0, playing = null;
const st = { word: null, wipe: 1, lines: TEXT.start, line: null, focus: null, phone: 0, cap: 0, capAt: null, blink: null, n: { mum: 0, dad: 0 }, met: new Set(), done: 0 };
const PAGE = window.PAGE = { st, said: [], errors: [] }, who = {}; for (const n of ['mum', 'you', 'dad', 'gran']) who[n] = { gx: -.3, tgx: -.3, nod: -9e3, mouth: 'calm' };
const pause = ms => new Promise(r => setTimeout(r, ms)), later = (ms, f) => { clearTimeout(clock); clock = setTimeout(f, ms); };
let DATA; try { const r = await fetch('words.json'); if (!r.ok) throw new Error('words.json ' + r.status); DATA = await r.json(); } catch (e) { document.documentElement.classList.remove('js'); console.error(e.message); return; }
const W = DATA.words, S = DATA.lines, sound = {}; for (const [k, x] of Object.entries({ ...W, ...S })) if (x.audio) { const a = sound[k] = new Audio(); a.preload = 'auto'; a.src = media(CONTENT + x.audio); }

// ---- the two lines: English in the painter's hand, or a sentence with its word lit as it is said
const parts = s => s.split(/(\{\w+\})/).filter(Boolean).map(p => p[0] === '{' ? { k: p.slice(1, -1) } : { t: p });
const yo = t => Object.assign(document.createElement('span'), { lang: 'yo', textContent: t });
function write(l) { st.lines = l; st.line = null; $('.live').replaceChildren(...l.flatMap(s => [...parts(s).map(p => p.t ? p.t : yo(W[p.k].text)), ' '])); paintLines(); go(); }
function writeLine(k) { st.line = { k, i: -1 }; $('.live').replaceChildren(yo(S[k].text), ' ' + S[k].gloss); paintLines(); go(); }
const hw = (s, z) => [...s].reduce((q, c) => q + (HG[c]?.[0] ?? 0) + 1.5, 0) * z;
function paintLines() {
  const was = g, [, , z0, lh, max] = L.say; sayC = cvs(max + 24, lh * 2 + 22, SC); reseed(3);
  if (st.line) {
    const s = S[st.line.k], t = s.text.split(' '); let z = 22; g.font = YO(z); const w = g.measureText(s.text).width; if (w > max - 4) z *= (max - 4) / w; let x = 2;
    t.forEach((v, i) => { g.font = YO(z); const sp = g.measureText(' ').width; x += small(v, x, 21, z, i === s.at ? COL[s.word] : T.black) + sp; if (st.line.i === i) line([[x - sp - g.measureText(v).width, 28], [x - sp, 27.5]], T.yellow, 3.4, { even: 1 }); });
    handText(s.gloss, 2, 23 + lh, Math.min(z0, z0 * max / handW(s.gloss, z0)), T.black, 2);
  } else st.lines.forEach((s, i) => {
    const P = parts(s), wide = z => { g.font = YO(21 * z / 1.12); return P.reduce((w, p) => w + (p.t ? hw(p.t, z) : g.measureText(W[p.k].text).width + 1), 0); }, z = Math.min(z0, z0 * max / wide(z0)), y = 21 + i * lh; let x = 2;
    for (const p of P) if (p.t) { handText(p.t.trim(), x + (p.t.length - p.t.trimStart().length) * 5.4 * z, y, z, T.black, 2); x += hw(p.t, z); } else x += small(W[p.k].text, x, y, 21 * z / 1.12, COL[p.k]) + 1;
  });
  use(was);
}

// ---- saying. Resolves true when it is over, false if something else was touched
function hush() { turn++; clearTimeout(clock); if (playing) { playing.a.pause(); playing = null; } st.phone = 0; for (const n in who) who[n].mouth = 'calm'; if (st.line) st.line.i = -1; return turn; }
async function say(k, mine) {
  const x = W[k] ?? S[k], a = sound[k]; if (!a) return true; const seconds = x.seconds; PAGE.said.push(k); a.currentTime = 0; playing = { k, a }; go();
  const over = new Promise(r => { a.onended = r; }), ok = await a.play().then(() => 1, e => { if (mine === turn) PAGE.errors.push(e.message); return 0; }); if (mine !== turn) return false;
  await Promise.race([over, pause(ok ? seconds * 1e3 + 1500 : 1200)]); if (mine !== turn) return false; playing = null; if (st.line) { st.line.i = -1; paintLines(); } go(); return true;
}
// where the voice is: which word of the sentence, and how far along the two halves of the word on the wall
function voiceNow() {
  if (!playing) return null; const { k, a } = playing, t = a.currentTime, s = S[k]; let T2;
  if (s) { const i = s.times.findIndex(([p, q]) => t >= p && t < q); if (st.line && st.line.i !== i) { st.line.i = i; paintLines(); } if (s.word !== st.word) return null; const [p, q] = s.times[s.at], n = W[s.word].syls.length; T2 = W[s.word].syls.map((_, j) => [p + (q - p) * j / n, p + (q - p) * (j + 1) / n]); }
  else { const w = W[k], n = w.syls.length; T2 = w.times ?? w.syls.map((_, i) => [w.seconds * (.04 + .9 * i / n), w.seconds * (.04 + .9 * (i + 1) / n)]); }
  return T2.map(([p, q]) => Math.max(0, Math.min(1, (t - p) / (q - p))));
}
function show(k) { st.wipe = st.word === k || calm.matches ? 1 : 0; st.word = k; st.focus = WHOSE[k]; look(st.focus); }
const look = to => { for (const n in who) who[n].tgx = to === n ? -.3 : Math.max(-1, Math.min(1, (L.at[to] - L.at[n]) / 60)); };
const nod = n => { who[n].nod = performance.now(); };

// ---- touching somebody
async function mum() {
  const mine = hush(), i = st.n.mum++ % 3; nod('mum'); if (i < 2) { const k = i ? 'mama' : 'iya'; show(k); write(TEXT[k]); boxes(); st.met.add(k); if (await say(k, mine)) next(); return; }
  show('iya'); writeLine('smile'); who.mum.mouth = 'smile'; look('you'); who.you.tgx = -1; boxes(); if (await say('smile', mine)) { who.mum.mouth = 'smile'; next(); }
}
async function dad() {
  const mine = hush(), i = st.n.dad++; nod('dad'); show('baba'); write(TEXT.baba); boxes(); st.met.add('baba');
  if (sound.baba && !i) { if (await say('baba', mine)) next(); return; }
  const k = (sound.baba ? i - 1 : i) % 2 ? 'home' : 'phone'; if (!i) { await pause(700); if (mine !== turn) return; }
  writeLine(k); if (k === 'phone') { st.phone = 1; who.dad.tgx = .5; } go(); if (await say(k, mine)) next();
}
async function giveCap() {
  if (st.cap) return; const mine = hush(); st.cap = 1; st.met.add('cap'); st.capAt = calm.matches ? null : performance.now(); show('baba'); writeLine('cap'); boxes(); go(); if (await say('cap', mine)) { who.dad.mouth = 'smile'; nod('dad'); next(); }
}
async function gran() { const mine = hush(); nod('gran'); show('iya'); st.focus = 'gran'; look('gran'); write(TEXT.gran); boxes(); if (await say('iya', mine)) next(); }
function you() { hush(); nod('you'); look('you'); write(TEXT.you); }
function next() { // the wall waits until the hand has rested
  if (st.met.has('baba') && !st.cap) later(2600, () => { write(TEXT.capHint); look('dad'); }); else if (st.cap && st.met.has('iya') && st.met.has('mama') && !st.done) later(3000, () => { st.done = 1; st.focus = null; write(TEXT.all); for (const n in who) who[n].mouth = 'smile'; });
}

// ---- drawing
const spr = (p, x, y) => g.drawImage(p.c, x, y, p.c.width / SC, p.c.height / SC), bump = u => u * u * (3 - 2 * u);
const wordOf = k => pics[k] ??= setWord(W[k].syls, L.z, L.gap, COL[k]);
function tune(P, x) {
  const F = [], seg = P.W.map(([a, b], i) => [x + a, x + b, L.low + P.S[i][2] + P.z * .06]);
  seg.forEach(([a, b, y], i) => { const m = Math.min(9, (b - a) * .22); if (i) { const q = seg[i - 1][2]; for (let u = 0; u <= 6; u++) F.push([a - m + 2 * m * u / 6, q + (y - q) * bump(u / 6)]); } else F.push([a - 7, y + 1]); F.push([(a + b) / 2, y]); if (i === seg.length - 1) F.push([b + 7, y + 1]); });
  stroke(F, mix(T.green, T.yellow, .18), P.z * .088, { dry: .14, hair: .9 }); return seg;
}
const topOf = n => ({ mum: 316 + 118, you: (FOOT + 124) * .93, dad: 330 + (st.cap ? 144 : 114), gran: 330 + 126 })[n] * sizeOf(n, L), footOf = n => n === 'gran' ? L.foot - 12 : n === 'mum' ? L.foot + 6 : n === 'you' ? L.foot + 10 : L.foot;
const capRest = () => { const z = sizeOf('dad', L) * .98; return [L.hook[0] - 12 * z, L.hook[1] + 134 * z, z]; }, capHead = () => { const z = sizeOf('dad', L); return [L.at.dad, L.foot - 334 * z, z * .98]; };
function draw(now) {
  raf = 0; const dt = Math.min(.05, (now - last) / 1e3 || .016), quick = calm.matches; last = now; let more = !!playing; const v = voiceNow();
  use(cv.getContext('2d')); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); g.setTransform(SC, 0, 0, SC, 0, 0); reseed(21); guide ??= lines3(L.x0, L.x1, L.low, L.gap); spr(guide, guide.x, guide.y);
  if (st.word) {
    const P = wordOf(st.word), x = L.x0 + 6, seg = tune(P, x); if (st.wipe < 1) { st.wipe = Math.min(1, st.wipe + dt * 5); more = true; }
    g.save(); g.beginPath(); g.rect(x - 12, 0, (P.w + 40) * st.wipe, L.H); g.clip(); spr(P, x - P.ox, L.low - P.oy); g.restore();
    if (v) { const F = []; seg.forEach(([a, b, y], i) => { if (v[i] > 0) F.push([a + 4, y], [a + 4 + (b - a - 8) * v[i], y]); }); if (F.length > 1) line(F, T.white, 3.6, { t0: .7, t1: .6 }); }
  }
  spr({ c: sayC }, L.say[0] - 2, L.say[1] - 21);
  const flying = st.capAt ? Math.min(1, (now - st.capAt) / 700) : 1; if (st.capAt && flying >= 1) st.capAt = null; if (flying < 1) more = true;
  for (const n of ['gran', 'mum', 'dad', 'you']) {
    const p = who[n], d = p.tgx - p.gx; if (Math.abs(d) > .02) { p.gx = quick ? p.tgx : p.gx + d * (1 - Math.exp(-dt * 10)); more = true; } const t = now - p.nod, hr = t > 560 || quick ? 0 : (more = true, [5, -3, 2, 0][Math.min(3, t / 140 | 0)]);
    g.save(); if (n === 'gran') { g.beginPath(); g.rect(L.door[0] + 2, L.door[1], L.W, L.H); g.clip(); }
    person(n, L.at[n], footOf(n), sizeOf(n, L) * (n === 'you' ? .93 : 1), { gx: p.gx, mouth: n === 'dad' && p.mouth === 'calm' ? 'smile' : p.mouth, hr, L: { plait: { a: 0 }, cblink: st.blink === n } }, { phone: st.phone, cap: st.cap && flying >= 1 }); g.restore();
  }
  if (!st.cap || flying < 1) { const a = capRest(), b = capHead(), u = st.cap ? bump(flying) : 0; CELS = WHO.dad.cels; on(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * 40, 0, a[2], a[2], () => put('ccap')); }
  if (st.word && st.wipe >= 1 && st.focus) { const x = L.at[st.focus], P = wordOf(st.word), t = footOf(st.focus) - topOf(st.focus) - 6, e = L.x0 + P.w; if (L.wide) { const z = 21; g.font = YO(z); small(W[st.word].text, x - g.measureText(W[st.word].text).width / 2, st.focus === 'gran' ? L.door[1] - 18 : t - 4, z, COL[st.word]); } else { const s = Math.min(e + 4, Math.max(L.x0 + 52, x - 26)), y = L.low + (s > L.x0 + 60 && st.word !== 'iya' ? 8 : 16); if (t - y > 14) arrow([[s, y], [(s + x) / 2 + 9, (y + t) / 2 - 3], [st.focus === 'mum' ? x + 8 : x, t]]); } }
  if (more) go();
}
const go = () => { if (!raf && bg) raf = requestAnimationFrame(draw); };

// ---- hands, and what a screen reader hears
const btn = {}; for (const b of document.querySelectorAll('.wall [data-n]')) { btn[b.dataset.n] = b; b.style.cursor = 'pointer'; }
function boxes() {
  const k = L.k, set = (n, x, y, w, h) => Object.assign(btn[n].style, { left: x * k + 'px', top: y * k + 'px', width: w * k + 'px', height: h * k + 'px' });
  for (const n of ['mum', 'you', 'dad', 'gran']) { const w = { mum: 170, you: 104, dad: 160, gran: 150 }[n] * sizeOf(n, L), h = topOf(n) + 8, x = L.at[n] - w / 2; set(n, x, footOf(n) - h, Math.min(w, L.W - x), h + 8); }
  const z = sizeOf('dad', L), cw = Math.max(60, 130 * z); set('cap', Math.max(0, L.hook[0] - cw / 2), L.hook[1] - 16, cw, Math.max(52, 90 * z)); btn.cap.hidden = !!st.cap; btn.word.hidden = !st.word;
  if (st.word) { btn.word.firstElementChild.textContent = W[st.word].text; set('word', L.x0, L.low - L.gap * 2 - L.z * .8, wordOf(st.word).w + 12, L.z * 1.05 + L.gap * 2); }
}
Object.entries({ mum, dad, gran, you, cap: giveCap }).forEach(([n, f]) => { btn[n].onclick = f; });
// the word on the wall says itself again; one with no recording of its own is heard in its sentence
async function again(k) { const mine = hush(); if (sound[k]) { if (await say(k, mine)) next(); return; } st.word = k; writeLine('home'); if (await say('home', mine)) next(); }
btn.word.onclick = () => again(st.word);
for (const a of document.querySelectorAll('.answer a[data-k]')) a.onclick = e => { e.preventDefault(); say(a.dataset.k, hush()); };

// ---- building
const size = () => [document.documentElement.clientWidth, innerHeight];
const first = firstWords($('.wall'), [['iya', 'mother'], ['mama', 'mother'], ['baba', 'father']].map(([k, en]) => ({ yo: W[k].text, en, col: COL[k], play: sound[k] ? () => say(k, hush()) : null })));
function build() {
  L = planHome(...size()); SC = Math.min(2, devicePixelRatio || 1) * L.k; PX = SC * L.s * 1.05; cv.width = Math.round(L.W * SC); cv.height = Math.round(L.H * SC); cv.style.height = L.H * L.k + 'px'; guide = null; pics = {};
  bg = room(L); for (const n in who) buildPerson(n); paintLines(); boxes(); first(L.say[0] * L.k, (L.say[1] + L.say[3] + 12) * L.k, L.say[4] * L.k); cancelAnimationFrame(raf); draw(performance.now());
}
let was = size(), tm; addEventListener('resize', () => { const s = size(); if (s[0] === was[0] && Math.abs(s[1] - was[1]) < 140) return; clearTimeout(tm); tm = setTimeout(() => { was = size(); build(); }, 150); });
setInterval(() => { if (document.hidden || calm.matches || raf) return; st.blink = Object.keys(who)[Math.random() * 4 | 0]; go(); setTimeout(() => { st.blink = null; go(); }, 130); }, 3400);
try { if (!(await document.fonts.load('96px Andika', W.iya.text)).length) throw new Error('Andika did not load'); await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))); build(); document.documentElement.classList.add('painted'); PAGE.painted = Math.round(performance.now()); } catch (e) { document.documentElement.classList.remove('js'); console.error(e.message); }
})();
