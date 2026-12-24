// At the door: your words open it, he asks who you are, you ask how he is. A bubble says its own line again; a person says what comes next.
'use strict';
(async () => {
const { media } = await import('../../engine/media.js');
const cv = document.querySelector('#c'), live = document.querySelector('.live'), calm = matchMedia('(prefers-reduced-motion: reduce)'), btn = {}; for (const b of document.querySelectorAll('.wall [data-n]')) btn[b.dataset.n] = b;
const ASK = 'How are you?', ANSWERS = ['fine', 'well'];
const SAY = { start: ['How are you is not recorded yet.', 'Hear two answers, or touch your words.'], open: ['He is coming.'], name: ['Say your name. Then touch the girl.'], asked: ['You asked him in English.', 'Listen to what he says.'], fine: ['Touch him. He has another answer.'], well: ['Touch the door to start again.'] };
let S, L, bg, door, turn = 0, raf = 0, last = 0, tm;
const st = window.PAGE = { step: 'start', mine: 'open', his: null, open: 0, want: 0, saying: null, i: -1, lines: SAY.start, heard: [], n: 0 };
const audio = new Audio(), wait = ms => new Promise(r => setTimeout(r, ms));
const yo = k => Object.assign(document.createElement('span'), { lang: 'yo', textContent: S[k].words.join(' ') + ' ' });
function write(l, k) { st.lines = l; live.replaceChildren(...(k ? [yo(k)] : []), l.join(' ')); boxes(); go(); }
// true when the line is over, false when something else was touched meanwhile
function say(k, mine) {
  st.saying = k; st.i = -1; write([S[k].gloss, ...SAY[k]], k); audio.src = media('../../content/' + S[k].audio);
  return new Promise(r => { let over = false; const done = ok => { if (over) return; over = true; if (mine !== turn) return r(false); if (ok) st.heard.push(k); st.saying = null; st.i = -1; go(); r(true); };
    audio.onended = () => done(true); audio.onerror = () => done(false); audio.play().catch(() => done(false)); setTimeout(() => done(false), S[k].seconds * 1e3 + 8000); });
}
const stop = () => { audio.pause(); st.saying = null; st.i = -1; return ++turn; };
async function knock() {
  const mine = stop(); st.step = 'door'; st.mine = 'open'; st.his = null; if (!await say('open', mine)) return;
  st.want = 1; go(); await wait(calm.matches ? 300 : 1000); if (mine !== turn) return; st.step = 'name'; st.his = 'name'; await say('name', mine);
}
async function ask() {
  const mine = stop(), k = ANSWERS[st.n++ % 2]; st.step = 'how'; st.mine = ASK; st.his = null; st.want = 1; write(SAY.asked); await wait(1100); if (mine !== turn) return; st.his = k; await say(k, mine);
}
function shut() { stop(); Object.assign(st, { step: 'start', mine: 'open', his: null, want: 0, n: 0 }); write(SAY.start); }
async function another() { const mine = stop(); if (st.step === 'how') st.his = ANSWERS[st.n++ % 2]; else { st.step = 'name'; st.his = 'name'; } await say(st.his, mine); }
btn.you.onclick = () => st.step === 'start' || st.step === 'door' ? knock() : ask();
btn.mine.onclick = () => st.mine === ASK ? ask() : st.step === 'name' ? say('open', stop()) : knock();
btn.his.onclick = () => st.his && say(st.his, stop()); btn.boy.onclick = another; btn.door.onclick = () => st.want ? shut() : knock();
for (const a of document.querySelectorAll('.answer a[data-k]')) a.onclick = e => { e.preventDefault(); const k = a.dataset.k, mine = stop(); if (k !== 'open') { st.want = 1; st.his = k; st.step = k === 'name' ? 'name' : 'how'; st.mine = k === 'name' ? 'open' : ASK; if (k !== 'name') st.n = ANSWERS.indexOf(k) + 1; } else Object.assign(st, { step: 'start', mine: 'open', his: null, want: 0 }); if (k === 'open') knock(); else say(k, mine); };

// a bubble is as wide as its words; its tail ends at the mouth that says them
function bubble(who) {
  const B = L[who], k = st[who]; if (!k) return null; const en = k === ASK, t = en ? k : S[k].words.join(' '); let z = L.wide ? 30 : 33, w; g ??= cv.getContext('2d');
  const wide = () => { if (en) return handW(k, z / 17); g.font = YO(z); return g.measureText(t).width; }; w = wide(); if (w > B.max - 30) { z *= (B.max - 30) / w; w = wide(); }
  return { k, en, z, tw: w, w: w + 30, h: B.h, x: who === 'mine' ? B.x : B.r - w - 30, y: B.y };
}
function drawBubble(who, tip) {
  const b = bubble(who); if (!b) return; const { x, y, w, h, z } = b, a = who === 'mine' ? x + 16 : Math.max(x + 26, Math.min(x + w - 50, tip[0] - 6)), D = [[x + 12, y], [x + 24, y], [x + w / 2, y - 1], [x + w - 24, y], [x + w - 12, y], [x + w, y + 14], [x + w, y + h - 14], [x + w - 12, y + h], [x + w - 24, y + h], [a + 24, y + h, 1], [tip[0], tip[1], 1], [a, y + h, 1], ...(who === 'mine' ? [] : [[x + 24, y + h], [x + 12, y + h]]), [x, y + h - 14], [x, y + 14]];
  paint(D, lt(T.white, .6), { coat: 0 }); line(D, T.black, 2.6, { closed: 1, even: 1 }); const by = y + h / 2 + z * .3; if (b.en) return void handText(b.k, x + 15, by, z / 17, T.black, 2.2);
  g.font = YO(z); let cx = x + 15; const sp = g.measureText(' ').width; S[b.k].words.forEach((t, i) => { const q = g.measureText(t).width; if (st.saying === b.k && st.i === i) stroke([[cx - 2, by + z * .34], [cx + q / 2, by + z * .32], [cx + q + 2, by + z * .34]], T.yellow, 6, { dry: .1 }); small(t, cx, by, z, who === 'mine' ? '#a3281f' : '#1f4f86'); cx += q + sp; });
}
const tall = n => 452 * WHO[n].size * L.s, boyX = () => L.door[0] + L.door[2] * .46;
function draw(now) {
  raf = 0; const dt = Math.min(.05, (now - last) / 1e3 || .016); last = now; let more = !!st.saying;
  if (st.open !== st.want) { const d = calm.matches ? 1 : dt / .6; st.open = st.want ? Math.min(1, st.open + d) : Math.max(0, st.open - d); more = true; }
  if (st.saying) { const t = audio.currentTime; st.i = S[st.saying].times.findIndex(([a, b]) => t >= a && t < b); }
  use(cv.getContext('2d')); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); g.setTransform(SC, 0, 0, SC, 0, 0); reseed(21); const [dx, dy, dw, dh] = L.door, u = st.open * st.open * (3 - 2 * st.open);
  const talk = who => st.saying && (st.saying === 'open') === (who === 'you') ? (Math.floor(audio.currentTime * 6) % 3 ? 'oh' : 'calm') : u > .9 ? 'smile' : 'calm';
  const person = (n, x, y, flip) => { const z = WHO[n].size * L.s; paint([[x - 28, y + 1, 1], [x, y - 4], [x + 32, y + 1, 1], [x, y + 5]], mix(T.red, T.black, .6), { coat: 0 }); g.save(); g.translate(x, y); g.scale(flip ? -z : z, z); drawPerson(n, { mouth: talk(n), gx: -.8, L: { plait: { a: 0 } } }); g.restore(); };
  if (u > 0) { g.save(); g.beginPath(); g.rect(dx, dy, dw, dh); g.clip(); person('b', boyX(), L.foot - 9); g.restore(); }
  const lw = dw * (1 - .86 * u); g.drawImage(door, dx + dw - lw, dy, lw, dh); person('you', L.you, L.foot + 6, true);
  const [x, y, z0, lh, max] = L.say; st.lines.forEach((l, i) => handText(l, x, y + i * lh, Math.min(z0, z0 * max / handW(l, z0) * .9), T.black, 2));
  drawBubble('his', [boyX() + 4, L.foot - 9 - tall('b') - 6]); drawBubble('mine', [L.you - 14, L.foot + 6 - tall('you') - 10]);
  if (more) go();
}
const go = () => { if (!raf && bg) raf = requestAnimationFrame(draw); };
function boxes() {
  const k = L.k, place = (n, x, y, w, h) => Object.assign(btn[n].style, { left: x * k + 'px', top: y * k + 'px', width: w * k + 'px', height: h * k + 'px' }), had = document.activeElement, [dx, dy, dw, dh] = L.door, there = !!st.want;
  for (const who of ['mine', 'his']) { const b = bubble(who); btn[who].hidden = !b; if (!b) continue; place(who, b.x, b.y, b.w, b.h); const s = btn[who].firstElementChild; s.textContent = b.en ? b.k : S[b.k].words.join(' '); s.lang = b.en ? 'en' : 'yo'; }
  place('you', Math.max(0, L.you - 60), L.foot - tall('you'), 120, tall('you') + 10); btn.boy.hidden = !there; place('boy', dx, L.foot - 9 - tall('b'), Math.min(dw * .82, L.W - 50 - dx), tall('b')); if (there) place('door', Math.min(dx + dw * .82, L.W - 50), dy, 50, dh); else place('door', dx, dy, dw, dh);
  btn.door.firstElementChild.textContent = there ? 'The open door. Shut it and start again' : 'The front door, shut'; if (had?.hidden) btn.you.focus({ preventScroll: true });
}
const size = () => [document.documentElement.clientWidth, innerHeight];
let place = null; const first = (...a) => (place ??= firstWords(document.querySelector('.wall'), ANSWERS.map(k => ({ yo: S[k].words.join(' '), en: S[k].gloss, col: '#1f4f86', line: 1, play: () => { stop(); audio.src = media('../../content/' + S[k].audio); audio.play().catch(() => { }); go(); } }))))(...a);
function build() {
  L = layout(...size()); SC = Math.min(2, devicePixelRatio || 1) * L.k; PX = SC * L.s * 1.1; cv.width = Math.round(L.W * SC); cv.height = Math.round(L.H * SC); cv.style.height = L.H * L.k + 'px';
  bg = front(L); door = leaf(L); buildPerson('you'); buildPerson('b'); use(cv.getContext('2d')); boxes(); L.wide ? first((L.you + 42) * L.k, (L.mine.y + L.mine.h + 34) * L.k, (L.door[0] - L.you - 50) * L.k) : first((L.x + 92) * L.k, (L.mine.y + L.mine.h + 8) * L.k, 262 * L.k); cancelAnimationFrame(raf); draw(performance.now());
}
try {
  const [f, r] = await Promise.all([document.fonts.load('96px Andika'), fetch('lines.json')]); if (!f.length || !r.ok) throw new Error('the font or the lines did not load'); S = (await r.json()).lines;
  build(); document.documentElement.classList.add('painted'); st.painted = Math.round(performance.now()); for (const s of Object.values(S)) fetch(media('../../content/' + s.audio)).catch(() => { });
  let was = size(); addEventListener('resize', () => { const s = size(); if (s[0] === was[0] && Math.abs(s[1] - was[1]) < 140) return; clearTimeout(tm); tm = setTimeout(() => { was = size(); build(); }, 150); });
} catch (e) { document.documentElement.classList.remove('js'); console.error(e.message); }
})();
