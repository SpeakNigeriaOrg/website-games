// Touch a thing in the house: its name, and it moves. Touch it again: a whole sentence about it, and it does what the sentence says.
'use strict';
(() => {
const $ = s => document.querySelector(s), cv = $('#c'), calm = matchMedia('(prefers-reduced-motion: reduce)'), RED = '#a3281f';
// Every line of English on the wall. {name} is a word from home.json: no Yorùbá is typed here. The first pair goes with the word, the second with the sentence.
const START = ['Touch something in the house.', 'Touch it twice for a sentence.'], LINES = {
  house: [['{house}: house, or home.', 'Roof, rooms, all of it.'], ['That house is very big.', '']],
  window: [['{window}: window.', 'The curtains are open now.'], ['Please, open the window.', 'There. Some air.']],
  bed: [['{bed}: bed.', 'The pillow jumped.'], ['My shoes are under the bed.', 'Both of them.']],
  clothes: [['{clothes}: clothes, or cloth.', 'Two shirts and a dress.'], ['The clothes are beautiful.', '']],
  television: [['{television}:', 'television. Football is on.'], ['The television set is', 'in the sitting room.']],
  clock: [['{clock}: clock, or watch.', 'It ran ahead two hours.'], ['The clock is working properly.', 'The red hand is moving.']],
  chair: [['{chair}: chair.', 'It has a yellow cushion.'], ['I sat on the chair.', 'The cushion felt it.']],
  table: [['{table}: table.', 'Nothing is on it yet.'], ['My book is on the table.', 'It landed flat.']],
  water: [['{water}: water. Not recorded', 'by itself yet. Touch again to hear it.'], ['The water is already hot.', 'The red tap is the hot one.']],
  door: [['{door}: door. Not recorded', 'by itself yet. Touch again to hear it.'], ['The door is firmly shut.', '']]
};
let L, bg, F, raf = 0, sayC = null, spr = {}, timer = 0;
const st = { word: 'house', sentence: false, lines: START, last: null, met: new Set(), p: { house: 0 }, t0: {} }; for (const k in THINGS) st.p[k] = 0;
const PAGE = window.PAGE = { st, said: [], played: [] };

// ---- sound: one player, so a touch unlocks it for everything after; whole recordings only
const player = new Audio(); player.preload = 'auto'; player.onplaying = () => PAGE.played.push(player.src);
function say(s, name) { PAGE.said.push(name); player.pause(); if (!s.url) return; player.src = s.url; player.play().catch(e => { if (e.name !== 'AbortError') console.warn('no sound: ' + name); }); }

// ---- the two lines of English
const parts = s => s.split(/(\{\w+\})/).filter(Boolean).map(p => p[0] === '{' ? { k: p.slice(1, -1) } : { t: p }), yo = t => Object.assign(document.createElement('span'), { lang: 'yo', textContent: t });
function lines() {
  const was = g, [, , z0, lh, max] = L.say, adv = (t, z) => [...t].reduce((q, c) => q + (c === ' ' ? 5.4 : (HG[c]?.[0] ?? 0) + 1.5), 0) * z; sayC = cvs(max + 24, lh * 2 + 24, SC); reseed(3);
  st.lines.forEach((s, i) => { if (!s) return; const P = parts(s), size = z => { g.font = YO(19 * z); return P.reduce((w, p) => w + (p.t ? adv(p.t, z) : g.measureText(F[p.k].text).width + 2), 0); }, z = Math.min(z0, z0 * max / size(z0)), y = 21 + i * lh; let x = 2;
    for (const p of P) if (p.t) { handText(p.t.trimStart(), x + (p.t.length - p.t.trimStart().length) * 5.4 * z, y, z, T.black, 2); x += adv(p.t, z); } else x += small(F[p.k].text, x, y, 19 * z, RED) + 2; });
  use(was);
}

// ---- touching. A second touch on the same thing is the sentence; coming back to it later starts with the word again.
function touch(k) {
  const second = st.last === k && !st.sentence; st.sentence = second; st.last = st.word = k; st.met.add(k); st.p[k] = second ? 2 : 1; st.t0[k] = performance.now(); delete spr[k];
  st.lines = LINES[k][second ? 1 : 0]; const s = second ? F[k].sentence : F[k]; $('.live').replaceChildren(yo(s.text), ' ', ...st.lines.flatMap(x => [...parts(x).map(p => p.t ?? yo(F[p.k].text)), ' '])); say(s, k + (second ? ':sentence' : '')); lines(); go();
}

// ---- drawing
const big = () => { const k = 'word:' + st.word; if (spr[k]) return spr[k]; const [, , max, z0] = L.word, rows = F[st.word].text.split(' '); g.font = YO(z0); let z = Math.min(z0, z0 * max / Math.max(...rows.map(r => g.measureText(r).width)) * .96); if (rows.length > 1) z = Math.min(z, z0 * (L.wide ? .56 : .62)); return spr[k] = rows.map(r => setWord([r], z, 0, RED)); };
const bare = t => t.normalize('NFC').toLowerCase().replace(/[.,;]/g, '');
function sentence() { // set in one or two rows, the thing's own name in red
  const [x0, y0, max, , z0] = L.word, own = F[st.word].text.split(' ').map(bare), rows = [[]]; let z = z0; g.font = YO(z); let w = 0; const sp = z * .28;
  for (const t of F[st.word].sentence.text.split(' ')) { const m = g.measureText(t).width; if (w && w + m > max) { rows.push([]); w = 0; } rows.at(-1).push([t, w]); w += m + sp; }
  rows.forEach((r, i) => r.forEach(([t, x]) => small(t, x0 + x, y0 - (rows.length - 1 - i) * z * 1.5, z, own.includes(bare(t)) ? RED : T.black)));
}
const inRoom = (k, fn) => { const [x, y] = L.rooms[THINGS[k].room]; g.save(); g.translate(x, y); g.scale(L.s, L.s); fn(); g.restore(); };
const PAD = 14;
function thing(k, now) { // drawn afresh only while it moves
  const t = THINGS[k], u = st.t0[k] == null || calm.matches ? 1 : Math.min(1, (now - st.t0[k]) / t.ms), [x, y, w, h] = t.box, paintIt = () => { reseed(k.length * 97 + k.charCodeAt(0)); t.draw(st.p[k], u); };
  if (u < 1) { inRoom(k, () => { g.beginPath(); g.rect(x - PAD, y - 8, w + PAD * 2, h + 12); g.clip(); paintIt(); }); return true; }
  if (!spr[k]) { const was = g, s = SC * L.s, c = cvs(w + PAD * 2, h + 20, s); g.translate(PAD - x, 8 - y); paintIt(); use(was); spr[k] = c; }
  inRoom(k, () => g.drawImage(spr[k], x - PAD, y - 8, spr[k].width / SC / L.s, spr[k].height / SC / L.s)); return false;
}
const halo = (t, x, y, z) => { g.font = YO(z); const m = g.measureText(t).width; g.strokeStyle = CREAM; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeText(t, x - m / 2, y); small(t, x - m / 2, y, z, T.black); };
function draw(now) {
  raf = 0; let more = false; use(cv.getContext('2d')); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); g.setTransform(SC, 0, 0, SC, 0, 0);
  g.drawImage(sayC, L.say[0] - 2, L.say[1] - 21, sayC.width / SC, sayC.height / SC); if (st.sentence) sentence(); else { const W = big(); W.forEach((w, i) => g.drawImage(w.c, L.word[0] - w.ox, L.word[1] - w.oy - (W.length - 1 - i) * w.z * 1.3, w.c.width / SC, w.c.height / SC)); }
  for (const k in THINGS) if (thing(k, now)) more = true;
  for (const k of st.met) if (k !== 'house') inRoom(k, () => halo(F[k].text, ...THINGS[k].tag, k === 'television' ? 12.5 : 16)); else halo(F[k].text, (L.x0 + L.x1) / 2 + 44, L.top - 20, 24);
  if (st.word === 'house' && st.p.house) { // a red line runs round the whole of it
    const u = calm.matches ? 1 : Math.min(1, (now - st.t0.house) / 1100), a = L.x0, b = L.x1, r = L.top - L.rh, P = [[a - 5, L.foot], [a - 5, L.top], [a + 40, r], [b - 40, r], [b + 5, L.top], [b + 5, L.foot], [a - 5, L.foot]], S = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])); let left = S.reduce((x, y) => x + y) * ease(u); const Q = [[...P[0], 1]];
    for (let i = 0; i < S.length && left > 0; i++) { const f = Math.min(1, left / S[i]); Q.push([P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f, 1]); left -= S[i]; } if (Q.length > 1) line(Q, T.red, st.p.house === 2 ? 9 : 5, { even: 1 }); if (u < 1) more = true; }
  if (more) go();
}
const go = () => { if (!raf && bg) raf = requestAnimationFrame(draw); };

// ---- building
const btn = {}; for (const b of document.querySelectorAll('.wall [data-n]')) { btn[b.dataset.n] = b; b.onclick = () => touch(b.dataset.n); }
const again = Object.assign(document.createElement('button'), { type: 'button' }); again.dataset.n = 'again'; again.append(Object.assign(document.createElement('span'), { textContent: 'Hear it again' })); $('.wall').append(again); // the big word is there to be touched too
again.onclick = () => { const f = F[st.word], s = st.sentence || f.mute ? f.sentence : f; if (f.mute && !st.sentence) return touch(st.word); say(s, st.word + (s === f.sentence ? ':sentence' : '')); };
for (const a of document.querySelectorAll('.answer a')) a.onclick = e => { e.preventDefault(); const k = a.dataset.k || a.dataset.s; say(a.dataset.s ? F[k].sentence : F[k], k + (a.dataset.s ? ':sentence' : '')); };
const size = () => [document.documentElement.clientWidth, innerHeight];
function build() {
  L = plan(...size()); SC = Math.min(2, devicePixelRatio || 1) * L.k; cv.width = Math.round(L.W * SC); cv.height = Math.round(L.H * SC); cv.style.height = L.H * L.k + 'px'; spr = {}; bg = backdrop(L); lines();
  const put_ = (b, x, y, w, h) => Object.assign(b.style, { left: x * L.k + 'px', top: y * L.k + 'px', width: w * L.k + 'px', height: h * L.k + 'px' });
  for (const k in THINGS) { const [x, y, w, h] = THINGS[k].box, [X, Y] = L.rooms[THINGS[k].room]; put_(btn[k], X + x * L.s, Y + y * L.s, w * L.s, h * L.s); } put_(again, L.word[0], L.word[1] - 58, L.word[2] * .8, 66); put_(btn.house, L.x0, L.top - L.rh - 24, L.x1 - L.x0, L.rh + 24);
  cancelAnimationFrame(raf); draw(performance.now());
}
let was = size(); addEventListener('resize', () => { if (!bg) return; const s = size(); if (s[0] === was[0] && Math.abs(s[1] - was[1]) < 140) return; clearTimeout(timer); timer = setTimeout(() => { was = size(); build(); }, 150); });
Promise.all([fetch('home.json').then(r => { if (!r.ok) throw new Error('home.json ' + r.status); return r.json(); }), document.fonts.load('96px Andika', $('[data-k=door]').textContent), import('../../engine/media.js')]).then(([f, a, { media }]) => { if (!a.length) throw new Error('Andika did not load'); for (const s of Object.values(f).flatMap(x => [x, x.sentence])) if (s?.url) s.url = media(s.url); F = PAGE.F = f; build(); document.documentElement.classList.add('painted'); PAGE.ready = 1; for (const k in F) for (const u of [F[k].url, F[k].sentence.url]) if (u) fetch(u).catch(() => { }); }).catch(e => { document.documentElement.classList.remove('js'); console.error(e.message); });
})();
