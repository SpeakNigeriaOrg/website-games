// Morning and night: touch the sun and the time turns over. The last two words of every sentence say when, and they keep their place.
'use strict';
(async () => {
const { media } = await import('../../engine/media.js');
const cv = document.querySelector('#c'), live = document.querySelector('.live'), calm = matchMedia('(prefers-reduced-motion: reduce)'), btn = {}; for (const b of document.querySelectorAll('.wall [data-n]')) btn[b.dataset.n] = b;
const NEXT = { boy: 'Now touch the sun.', dad: 'Now touch the dog.', dog: 'The last two words are the same.' };
const START = { morning: ['Good morning is not recorded yet.', 'These words are: in the morning.', 'Touch the boy to hear them.'], night: ['It is night. The lights are on.', 'Touch the man, then the dog.'] };
const COL = { morning: '#a3281f', night: '#1f4f86' }, PEOPLE = { morning: ['boy'], night: ['dad', 'dog'] };
let L, day, dark, raf = 0, last = 0, S;
const st = { time: 'morning', who: null, i: -1, playing: false, fade: 0, dadX: -999, hint: false, lines: START.morning, heard: [] }; window.PAGE = st;
const audio = new Audio(); let turn = 0;
const phrase = t => S[t === 'morning' ? 'boy' : 'dad'].words.slice(-2);

function write(l) { st.lines = l; live.replaceChildren(...(st.who ? [Object.assign(document.createElement('span'), { lang: 'yo', textContent: S[st.who].words.join(' ') + ' ' })] : []), l.join(' ')); }
function touch(k) {
  const s = S[k], mine = ++turn; st.who = k; st.i = -1; st.playing = true; st.hint = false; write([s.gloss, NEXT[k]]); audio.src = media('../../content/' + s.audio);
  const done = ok => { if (mine !== turn) return; if (ok) st.heard.push(k); st.playing = false; st.i = -1; st.hint = k !== 'dad'; go(); };
  audio.onended = () => done(true); audio.onerror = () => done(false); audio.play().catch(() => done(false)); go();
}
function flip() {
  turn++; audio.pause(); st.playing = false; st.who = null; st.i = -1; st.hint = false; st.time = st.time === 'morning' ? 'night' : 'morning'; st.dadX = calm.matches ? L.dad : L.x - 60; write(START[st.time]); boxes(); go();
}

function text(words, x, y, z, max, col, from) { // the words on one line, the one being said underlined with a loaded brush
  g.font = YO(z); const sp = z * .28, W = words.map(t => g.measureText(t).width), all = W.reduce((a, b) => a + b + sp, -sp); if (all > max) return text(words, x, y, z * max / all, max, col, from);
  words.forEach((t, i) => { if (st.i === from + i) stroke([[x - 2, y + z * .36], [x + W[i] / 2, y + z * .34], [x + W[i] + 2, y + z * .36]], T.yellow, Math.max(5, z * .13), { dry: .1 }); small(t, x, y, z, col); x += W[i] + sp; }); return all;
}
function draw(now) {
  raf = 0; const dt = Math.min(.05, (now - last) / 1e3 || .016); last = now; let more = st.playing; const night = st.time === 'night', to = night ? 1 : 0;
  if (st.fade !== to) { const step = calm.matches ? 1 : dt / .7; st.fade = to ? Math.min(1, st.fade + step) : Math.max(0, st.fade - step); more = true; }
  use(cv.getContext('2d')); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(day, 0, 0); g.globalAlpha = st.fade; g.drawImage(dark, 0, 0); g.globalAlpha = 1; g.setTransform(SC, 0, 0, SC, 0, 0); reseed(21);
  const [sx, sy] = L.sun, off = u => u * u * 90; g.save(); g.beginPath(); g.rect(L.x, L.y + 2, L.w, 104); g.clip();
  if (st.fade < 1) { const y = sy + off(st.fade); paint(Array.from({ length: 12 }, (_, i) => [sx + Math.cos(i * .5236) * 24, y + Math.sin(i * .5236) * 24]), T.yellow, { coat: .5 }); for (let i = 0; i < 12; i++) { const a = i * .5236; line([[sx + Math.cos(a) * 29, y + Math.sin(a) * 29], [sx + Math.cos(a) * 39, y + Math.sin(a) * 39]], T.red, 4, { even: 1 }); } }
  if (st.fade > 0) { const y = sy + off(1 - st.fade); paint([[sx + 8, y - 24, 1], [sx - 14, y - 16], [sx - 20, y + 4], [sx - 6, y + 22], [sx + 18, y + 16, 1], [sx + 2, y + 8], [sx - 4, y - 8]], T.white, { coat: 0 }); }
  g.restore(); if (st.hint && st.fade === to) pull([[sx + 78, sy], [sx + 64, sy + 1], [sx + 50, sy]], 1, night ? T.yellow : T.red);
  const s = st.who && S[st.who]; if (st.playing) { const t = audio.currentTime; st.i = s.times.findIndex(([a, b]) => t >= a && t < b); }
  const [x] = L.say, max = L.say[4], n = s ? s.words.length - 2 : 0; if (s) text(s.words.slice(0, n), x, L.first, L.wide ? 44 : 34, max, T.black, 0); text(phrase(st.time), x, L.last, L.big, max, COL[st.time], s ? n : 99);
  st.lines.forEach((l, i) => { const z = Math.min(L.say[2], L.say[2] * max / handW(l, L.say[2]) * .9); handText(l, x, L.say[1] + i * L.say[3], z, T.black, 2); });
  const shade = (X, r) => paint([[X - r, L.foot + 1, 1], [X, L.foot - 4], [X + r + 6, L.foot + 1, 1], [X, L.foot + 5]], mix(T.red, T.black, .6), { coat: 0 });
  const person = (n, X, o = {}) => { const z = WHO[n].size * L.s; shade(X, 26); g.save(); g.translate(X, L.foot - (o.up || 0)); g.scale(z, z); drawPerson(n, { mouth: o.mouth || 'calm', gx: o.gx ?? -.3, L: { plait: { a: 0 } } }); o.more?.(); g.restore(); };
  if (!night) {
    const bx = L.boy - 62; shade(bx, 20); at(bx, L.foot, .8, 0, () => { line('-19,-34 -14,-58 14,-58 19,-34', T.black, 2.6, { even: 1 }); wear('-20,-36! 20,-36! 15,0! -15,0!', T.blue, { line: 2.6 }); paint('-18,-37 0,-42 18,-37 0,-32', lt(T.blue, .65), { coat: 0 }); });
    person('b', L.boy, { mouth: st.playing ? 'oh' : 'smile', more: () => { const y = -FOOT; for (const d of [-1, 1]) { wear([[d * 13, y + 8, 1], [d * 30, y + 10, 1], [d * 31, y + 82, 1], [d * 12, y + 84, 1]], T.white, { line: 2.4 }); for (const q of [62, 71]) line([[d * 13, y + q], [d * 30, y + q - 1]], T.red, 4, { even: 1 }); } } });
  } else {
    const d = L.dad - st.dadX; if (Math.abs(d) > .5) { st.dadX += calm.matches ? d : Math.sign(d) * Math.min(Math.abs(d), 150 * dt); more = true; } const walk = Math.abs(d) > 1 && !calm.matches;
    const bark = st.playing && st.who === 'dog' && Math.floor(audio.currentTime * 5) % 2 === 1; shade(L.dog, 26); at(L.dog, L.foot, 1.02, 0, () => DOG.draw(bark));
    person('dad', st.dadX, { up: walk ? Math.abs(Math.sin(st.dadX * .1)) * 4 : 0, gx: st.who === 'dog' ? -1 : .6, mouth: 'smile', more: () => { on(56, -FOOT - 22 + 124, 0, 1, 1, () => put('bag')); } });
  }
  if (more) raf = requestAnimationFrame(draw);
}
const go = () => { if (!raf && day) raf = requestAnimationFrame(draw); };
function boxes() {
  const k = L.k, place = (b, x, y, w, h) => Object.assign(b.style, { left: x * k + 'px', top: y * k + 'px', width: w * k + 'px', height: h * k + 'px' }), had = document.activeElement;
  for (const t in PEOPLE) for (const n of PEOPLE[t]) btn[n].hidden = t !== st.time;
  place(btn.sky, L.sun[0] - 48, L.sun[1] - 48, 144, 96); btn.sky.firstElementChild.textContent = st.time === 'morning' ? 'The sun. Make it night' : 'The moon. Make it morning'; btn.phrase.firstElementChild.textContent = phrase(st.time).join(' ');
  place(btn.phrase, L.say[0] - 4, L.last - L.big, 260, L.big * 1.4); const hb = 440 * WHO.b.size * L.s, hd = 490 * WHO.dad.size * L.s; place(btn.boy, L.boy - 82, L.foot - hb, 130, hb + 10); place(btn.dad, L.dad - 42, L.foot - hd, 92, hd + 10); place(btn.dog, Math.max(L.x, L.dog - 50), L.foot - 100, L.dad - 44 - Math.max(L.x, L.dog - 50), 110);
  if (had?.hidden) btn.sky.focus({ preventScroll: true });
}
btn.sky.onclick = flip; for (const n of ['boy', 'dad', 'dog']) btn[n].onclick = () => touch(n); btn.phrase.onclick = () => touch(st.who || PEOPLE[st.time][0]);
for (const a of document.querySelectorAll('.answer a[data-k]')) a.onclick = e => { e.preventDefault(); const k = a.dataset.k; if (S[k].time !== st.time) flip(); touch(k); };

const size = () => [document.documentElement.clientWidth, innerHeight];
function build() {
  L = layout(...size()); SC = Math.min(2, devicePixelRatio || 1) * L.k; PX = SC * L.s * 1.1; cv.width = Math.round(L.W * SC); cv.height = Math.round(L.H * SC); cv.style.height = L.H * L.k + 'px';
  day = house(L, false); dark = house(L, true); buildPerson('b'); WHO.dad.cels = CELS = new Map(); SALT = 77; armCels(WHO.dad.k); faceCels(WHO.dad); DOG.build(); if (st.time === 'night') st.dadX = L.dad; boxes(); cancelAnimationFrame(raf); draw(performance.now());
}
try {
  const [f, r] = await Promise.all([document.fonts.load('96px Andika'), fetch('sentences.json')]); if (!f.length || !r.ok) throw new Error('the font or the sentences did not load'); S = (await r.json()).sentences;
  build(); document.documentElement.classList.add('painted'); st.painted = Math.round(performance.now()); for (const s of Object.values(S)) fetch(media('../../content/' + s.audio)).catch(() => { });
  let was = size(), tm; addEventListener('resize', () => { const s = size(); if (s[0] === was[0] && Math.abs(s[1] - was[1]) < 140) return; clearTimeout(tm); tm = setTimeout(() => { was = size(); build(); }, 150); });
} catch (e) { document.documentElement.classList.remove('js'); console.error(e.message); }
})();
