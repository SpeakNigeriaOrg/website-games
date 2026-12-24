// Five turns: "Who is her ẹ̀gbọ́n?" Tap everybody the word is true of, then the button. Birth order decides; boy, girl and height do not.
// Yorùbá comes only from words.json (build.mjs); English lines are here. Nothing is stored.
'use strict';
(() => {
const $ = s => document.querySelector(s), cv = $('#c'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const COL = { egbon: '#a3281f', aburo: '#1f4f86' }, ALL = ['a', 'b', 'you', 'd'], GIRL = { a: 1, you: 1 }, ABOUT = { a: 'Girl with folded arms, born first', b: 'Boy with a hand on his hip, born second', you: 'Girl in yellow, born third', d: 'Tall boy in a blazer, born last' };
const her = n => GIRL[n] ? 'her' : 'him', his = n => GIRL[n] ? 'her' : 'his', She = n => GIRL[n] ? 'She' : 'He';
const COUNT = ['no', 'one', 'two', 'three', 'four', 'five'];
let W = null, L, bg, words = {}, raf = 0, last = 0, urls = {};
const st = { mode: 'start', turn: 0, plan: [], hi: null, word: null, picked: new Set(), score: [], line: '', open: 1, run: 0 };
const PAGE = window.PAGE = { st, ALL, said: [] };
const lift = { a: 0, b: 0, you: 0, d: 0 }, nods = {}, idx = n => ALL.indexOf(n), rel = (n, h) => idx(n) < idx(h) ? 'egbon' : 'aburo';
const right = (h, w) => ALL.filter(n => n !== h && rel(n, h) === w), pause = ms => new Promise(r => setTimeout(r, ms)), pick = a => a[Math.random() * a.length | 0], other = w => w === 'egbon' ? 'aburo' : 'egbon';

// ---- sound: the kit's recordings, by id
const ready = (async () => {
  const [w, m] = await Promise.all([fetch('words.json').then(r => r.json()), import('../../../engine/recording.js')]);
  for (const k in w) { const r = await m.recordingOf(w[k].id, 'meaning', { words: Object.values(w) }); if (!r || r.standIn) throw new Error('no recording: ' + k); urls[k] = new Audio(r.url); urls[k].preload = 'auto'; }
  return W = w;
})();
async function say(k) { for (const q in urls) { urls[q].pause(); urls[q].currentTime = 0; } PAGE.said.push(k); urls[k].play().catch(() => { }); await pause(W[k].durationS * 1e3 + 80); }

// ---- the five. The first two show one child under both words; then two turns with a single answer and one with none, in any order.
function deal() {
  const up = Math.random() < .5, first = up ? [['you', 'egbon'], ['a', 'aburo']] : [['b', 'aburo'], ['d', 'egbon']];
  for (;;) { const rest = [['b', 'egbon'], ['you', 'aburo'], pick([['a', 'egbon'], ['d', 'aburo']])].sort(() => Math.random() - .5), p = [...first, ...rest]; if (p.every((t, i) => !i || t[0] !== p[i - 1][0])) return p; }
}
function begin() { st.plan = deal(); st.turn = 0; st.score = []; ask(); }
function ask() {
  const [h, w] = st.plan[st.turn]; Object.assign(st, { mode: 'ask', hi: h, word: w, open: 1, line: `Who is ${his(h)}...` }); st.run++; st.picked = new Set(); document.documentElement.classList.remove('ended'); update(); say(w);
}
function touch(n) {
  if (st.mode === 'start') return begin(); if (st.mode === 'end') { nod(n); return go(); }
  if (st.mode !== 'ask' || !st.open) return; if (n === st.hi) { nod(n); say(st.word); return go(); }
  st.picked.has(n) ? st.picked.delete(n) : st.picked.add(n); update(0);
}
async function answer() {
  if (!st.open) return; st.open = 0; const run = st.run, h = st.hi, w = st.word, want = right(h, w), wrong = [...st.picked].find(n => !want.includes(n)), missed = want.find(n => !st.picked.has(n)), ok = !wrong && !missed;
  st.score.push(ok); st.mode = 'told'; st.ok = ok; st.about = wrong ?? missed ?? null;
  if (ok) st.line = !want.length ? `Nobody. ${She(h)} was born ${w === 'egbon' ? 'first' : 'last'}.` : want.length === 1 ? `Yes. ${She(want[0])} was born ${w === 'egbon' ? 'before' : 'after'}.` : 'Yes. Boy or girl, same word.';
  else { const x = st.about; st.line = `${idx(x) + 1} was born ${rel(x, h) === 'egbon' ? 'before' : 'after'} ${her(h)}${wrong ? '' : ' too'}.`; }
  for (const n of want) nod(n); update(); await say(w); if (run !== st.run || st.mode !== 'told') return; st.open = 1;
  if (ok) { await pause(1000); if (run === st.run && st.mode === 'told') onward(); } // after a miss the visitor moves on, when they have read it
}
function onward() { if (++st.turn < 5) return ask(); const n = st.score.filter(Boolean).length; st.run++; Object.assign(st, { mode: 'end', hi: null, word: null, open: 1, won: n === 5, line: 'Ask who came first, not boy or girl.' }); st.picked = new Set(); document.documentElement.classList.add('ended'); update(); }
function press() { if (st.mode === 'start' || st.mode === 'end') return begin(); if (st.mode === 'told') { if (!st.ok) onward(); return; } answer(); }
const label = () => st.mode === 'start' ? 'Play' : st.mode === 'end' ? 'Again' : st.mode === 'told' ? (st.ok ? '' : 'Next') : !st.picked.size ? 'Nobody' : st.picked.size === 1 ? 'Only ' + her([...st.picked][0]) : st.picked.size === 2 ? 'These two' : 'All three';

// ---- drawing
const nod = n => { nods[n] = performance.now(); }, go = () => { raf ||= requestAnimationFrame(draw); };
const spr = (p, x, y) => g.drawImage(p.c, x, y, p.c.width / SC, p.c.height / SC), fit = (s, z, max) => Math.min(z, z * max / handW(s, z));
const headTop = n => (FOOT + (WHO[n].stand.drop || 0) + ({ a: 104, b: 104, you: 122, d: 124 })[n]) * WHO[n].size * L.s;
const mid = (s, x, y, z, col, w) => handText(s, x - handW(s, z) / 2, y, z, col, w);
function draw(now) {
  raf = 0; const dt = Math.min(.05, (now - last) / 1e3 || .016); last = now; let more = false; use(cv.getContext('2d')); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); g.setTransform(SC, 0, 0, SC, 0, 0); reseed(21);
  const [sx, sy, sz, smax] = L.say, big = st.mode === 'ask' || st.mode === 'told', WHITE = '#ece4d0';
  if (st.line) handText(st.line, sx, sy, fit(st.line, sz * (st.mode === 'ask' ? 1.25 : 1), smax), T.black, 2.1);
  if (big) { const w = words[st.word] ??= setWord(W[st.word].syls, L.z, L.gap, COL[st.word]); spr(w, (L.wide ? 34 : (L.W - w.w) / 2) - w.ox, L.low - w.oy); }
  else ['egbon', 'aburo'].forEach((k, i) => { const w = words[k + 2] ??= setWord(W[k].syls, L.two[3], L.wide ? 7 : 5, COL[k]), y = L.two[1 + i], x = L.two[0] + Math.max(words.egbon2?.w || 0, words.aburo2?.w || 0, w.w) + 16; spr(w, L.two[0] - w.ox, y - w.oy); [i ? 'younger' : 'older', 'brother or sister'].forEach((s, j) => handText(s, x, y - 24 + j * 22, fit(s, 1, L.cap - x), T.black, 2)); });
  ALL.forEach((n, i) => {
    const x = L.slots[i], on_ = st.picked.has(n), to = on_ ? 13 : 0, d = to - lift[n]; if (Math.abs(d) > .3) { lift[n] = calm.matches ? to : lift[n] + d * (1 - Math.exp(-dt * 18)); more = true; } else lift[n] = to;
    const t = (now - (nods[n] ?? -9e3)) / 420, hr = t < 1 && !calm.matches ? Math.sin(t * Math.PI) * 7 : 0; if (t < 1) more = true;
    if (n === st.hi) paint([[x - 38, L.foot + 3], [x - 20, L.foot - 7], [x + 22, L.foot - 7], [x + 40, L.foot + 3], [x + 22, L.foot + 11], [x - 20, L.foot + 11]], T.yellow, { coat: .4, dir: 1 });
    const z = WHO[n].size * L.s, look = st.hi && st.hi !== n ? Math.sign(idx(st.hi) - i) * .8 : -.2, happy = (st.mode === 'end' && st.won) || (st.mode === 'told' && st.ok);
    g.save(); g.translate(x, L.foot); paint([[-20, 1, 1], [-4, -3], [22, -2], [30, 1, 1], [18, 4], [-12, 4]], mix(T.red, T.black, .55), { coat: 0 }); g.scale(z, z); drawPerson(n, { gx: look, hr, lift: lift[n], mouth: happy ? 'smile' : 'calm', L: { plait: { a: 0 }, cblink: st.blink === n } }); g.restore();
    mid(String(i + 1), x, L.foot + 28, 1.15, WHITE, 2.4); if (on_) { const r = []; for (let q = 0; q <= 14; q++) { const a = -1.9 + q * .47; r.push([x + Math.cos(a) * 17, L.foot + 20 + Math.sin(a) * 14]); } line(r, lt(T.yellow, .1), 3.2, { t0: .7, t1: .6 }); }
    const top = L.foot - headTop(n) - 10 - lift[n] * z;
    if (n === st.hi) { mid(her(n), x, top - 10, 1.15, T.black, 2.4); arrow([[x, top - 7], [x + 1, top + 7]], 2.4); }
    else if (st.mode === 'told') { const k = rel(n, st.hi); g.font = YO(L.tag); small(W[k].display, x - g.measureText(W[k].display).width / 2, top, L.tag, COL[k]); }
  });
  handText('born first', L.slots[0] - 34, L.foot + 45, .8, WHITE, 2.2); mid('born last', L.slots[3], L.foot + 45, .8, WHITE, 2.2);
  if (st.mode !== 'start') for (let i = 0; i < 5; i++) { const [x0, y] = L.dots, x = x0 + i * 25, s = st.score[i]; dab(x, y, 9, 9, s === undefined ? mix(T.red, T.black, .45) : s ? T.green : WHITE); if (s === true) line([[x - 5, y], [x - 1, y + 5, 1], [x + 6, y - 6]], WHITE, 3); if (s === false) for (const q of [-1, 1]) line([[x - 4, y - 4 * q], [x + 4, y + 4 * q]], T.red, 3); if (i === st.turn && s === undefined) dab(x, y, 4, 4, T.yellow); }
  const s = label(); if (s) { const [x, y, w, h] = L.btn; paint([[x + 3, y + 5, 1], [x + w + 4, y + 4, 1], [x + w + 3, y + h + 4, 1], [x + 4, y + h + 5, 1]], T.black, { coat: 0 }); paint([[x, y + 1, 1], [x + w, y, 1], [x + w - 1, y + h, 1], [x + 1, y + h - 1, 1]], T.green, { dir: 2, coat: .7 }); mid(s, x + w / 2, y + h / 2 + 9, 1.45, WHITE, 2.4); }
  if (st.mode === 'end') { const [x, y, w, h] = L.on; paint([[x + 2, y + 4, 1], [x + w + 3, y + 3, 1], [x + w + 3, y + h + 3, 1], [x + 3, y + h + 4, 1]], T.black, { coat: 0 }); paint([[x, y, 1], [x + w, y + 1, 1], [x + w, y + h, 1], [x + 1, y + h, 1]], T.yellow, { dir: 2, coat: .7 }); mid('Now aunts and uncles', x + w / 2 - 14, y + h / 2 + 6, fit('Now aunts and uncles', 1.12, w - 52), T.black, 2.2); arrow([[x + w - 32, y + h / 2 + 1], [x + w - 12, y + h / 2]], 2.6); }
  if (more) go();
}
// ---- the page's own text and buttons, over the picture
const btn = {}; for (const b of document.querySelectorAll('.wall [data-n]')) btn[b.dataset.n] = b;
const put = (b, x, y, w, h) => { for (const [k, v] of [['left', x], ['top', y], ['width', w], ['height', h]]) b.style[k] = v * L.k + 'px'; };
function update(speak = 1) {
  const big = st.mode === 'ask' || st.mode === 'told', yo = k => Object.assign(document.createElement('span'), { lang: 'yo', textContent: W[k].display });
  if (speak) { const l = $('.live'), n = st.score.filter(Boolean).length; st.mode === 'ask' ? l.replaceChildren(st.line.replace('...', ' '), yo(st.word), `? ${ABOUT[st.hi]}.`) : st.mode === 'end' ? l.replaceChildren(`${COUNT[n]} of five. ${st.line}`) : l.replaceChildren(st.line); }
  const gap = L.slots[1] - L.slots[0]; ALL.forEach((n, i) => { const h = headTop(n) + 8; put(btn[n], L.slots[i] - gap / 2 + 1, L.foot - h, gap - 2, h + 32); btn[n].firstElementChild.textContent = ABOUT[n]; btn[n].setAttribute('aria-pressed', st.picked.has(n)); });
  const s = label(); btn.go.hidden = !s; btn.go.firstElementChild.textContent = s; put(btn.go, ...L.btn); btn.on.hidden = st.mode !== 'end'; put(btn.on, ...L.on);
  btn.w2.hidden = big; if (big) put(btn.w1, L.wide ? 24 : (L.W - 260) / 2, L.low - L.gap * 2 - L.z, 260, L.z * 1.25 + L.gap * 2); else [btn.w1, btn.w2].forEach((b, i) => put(b, L.two[0] - 6, L.two[1 + i] - L.two[3] * .95, L.cap - L.two[0] + 6, L.two[3] * 1.3)); btn.w1.firstElementChild.replaceChildren('Hear ', yo(big ? st.word : 'egbon')); go();
}
for (const n of ALL) btn[n].onclick = () => touch(n); btn.go.onclick = press;
btn.w1.onclick = () => say(st.word || 'egbon'); btn.w2.onclick = () => say('aburo');
for (const a of document.querySelectorAll('.answer a')) a.onclick = e => { if (W) { e.preventDefault(); say(a.dataset.k); } };
const size = () => [document.documentElement.clientWidth, innerHeight];
function build() { L = plan(...size()); SC = Math.min(2, devicePixelRatio || 1) * L.k; PX = SC * L.s * 1.05; cv.width = Math.round(L.W * SC); cv.height = Math.round(L.H * SC); cv.style.height = L.H * L.k + 'px'; words = {}; bg = studio(L); for (const n in WHO) buildPerson(n); update(); }
let was = size(), tm; addEventListener('resize', () => { const s = size(); if (!L || (s[0] === was[0] && Math.abs(s[1] - was[1]) < 140)) return; clearTimeout(tm); tm = setTimeout(() => { was = size(); build(); }, 150); });
setInterval(() => { if (document.hidden || calm.matches || raf || !L) return; st.blink = pick(ALL); go(); setTimeout(() => { st.blink = null; go(); }, 130); }, 3400);
ready.then(w => document.fonts.load('96px Andika', w.egbon.display)).then(async f => { if (!f.length) throw new Error('Andika did not load'); await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))); build(); document.documentElement.classList.add('painted'); PAGE.painted = Math.round(performance.now()); }).catch(e => { document.documentElement.classList.remove('js'); console.error(e.message); });
})();
