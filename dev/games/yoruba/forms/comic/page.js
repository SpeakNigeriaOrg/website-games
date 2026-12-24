// Paints each panel as it comes near the screen, sizes the painted balloon to its words, and plays a balloon when it is touched.
'use strict';
(() => {
const calm = matchMedia('(prefers-reduced-motion: reduce)'), live = document.querySelector('.live');
const P = [...document.querySelectorAll('.comic li')].map((li, i) => ({ ...PANELS[i], i, li, cv: li.querySelector('canvas'), b: li.querySelector('button'), who: PANELS[i].who.map(w => ({ ...w, tall: 1 })), said: 0, on: 0, t0: 0 }));
const LINES = fetch('comic.json').then(r => r.json()).then(j => j.lines).catch(() => ({}));
const built = new Set(); let S = 0, sound = null, now = null, turn = 0;
window.COMIC = { P, played: [] };

const headUp = (n, w) => (FOOT + (WHO[n].stand?.drop || 0) + ({ a: 108, b: 106, you: 124, d: 126 })[n]) * WHO[n].size * w.s;
function balloon(p) { // painted round the button, so it is always the size of the words
  const k = PW / p.cv.clientWidth, x = p.b.offsetLeft * k, y = p.b.offsetTop * k, w = p.b.offsetWidth * k, h = p.b.offsetHeight * k, r = 19, q = h * .27, s = p.who.find(o => o.n === p.speaker), tip = p.tip || [s.x, s.f - headUp(p.speaker, s) * s.tall - 5], tx = Math.max(x + 34, Math.min(x + w - 34, tip[0])), side = tip[0] > x + w + 12;
  const D = side ? [[x + r, y], [x + w - r, y], [x + w, y + q], [x + w, y + h * .42, 1], [tip[0], tip[1], 1], [x + w - 12, y + h - 5, 1], [x + w * .5, y + h], [x + r, y + h], [x, y + h - q], [x, y + q]]
    : [[x + r, y], [x + w * .5, y - 1.5], [x + w - r, y], [x + w, y + q], [x + w, y + h - q], [x + w - r, y + h], [tx + 10, y + h, 1], [tip[0], Math.max(tip[1], y + h + 7), 1], [tx - 8, y + h, 1], [x + r, y + h], [x, y + h - q], [x, y + q]];
  paint(D, lt(T.white, .1), { coat: .25, dir: 4 }); line(D, T.black, 2.8, { closed: 1, t0: .7, t1: .7 });
}
function draw(p, t) {
  const c = p.cv.getContext('2d'), age = t - p.t0, talking = p.on, mouthOpen = talking && p.times?.some(([a, b]) => age / 1e3 >= a && age / 1e3 < b) && (age / 95 | 0) % 3 < 2; use(c); g.setTransform(S, 0, 0, S, 0, 0); g.drawImage(p.back, 0, 0, PW, PH);
  let more = talking; const dt = Math.min(.05, (t - (p.last || t)) / 1e3); p.last = t;
  const step = (w, k, to, v) => { const d = to - w[k]; if (!d) return 0; if (calm.matches || Math.abs(d) < v * dt) w[k] = to; else { w[k] += Math.sign(d) * v * dt; more = 1; } return w[k] !== to ? Math.sign(d) : 0; };
  if (!p.last) more = 1;
  const walking = p.said && p.who.some(w => w.then?.x != null && w.x !== w.then.x); if (walking) { reseed(40 + p.i); balloon(p); } // they pass in front of it
  for (const w of p.who) {
    const T1 = p.said ? { ...w, ...w.then } : w, me = w.n === p.speaker, adult = WHO[w.n].kind === 'adult'; let hop = 0, dir = 0;
    if (p.said && !talking && w.then?.x != null) // they walk once the word is out
      dir = step(w, 'x', w.then.x, 95); if (p.said && w.then?.tall) step(w, 'tall', w.then.tall, .2);
    if (dir && !calm.matches) hop = Math.abs(Math.sin(w.x * .13)) * 7; if (p.said && p.after?.hop && !me && !calm.matches && age < 1500) { hop = Math.abs(Math.sin(age * .009 + w.x)) * 16; more = 1; }
    const hr = me && talking && !calm.matches ? Math.sin(age * .011) * 4 - 2 : 0, mouth = me && talking ? (mouthOpen || calm.matches ? 'oh' : 'calm') : T1.mouth || 'calm', sg = (dir > 0) !== !!w.flip ? -1 : 1;
    if (p.phone && w.n === 'you') phone({ mouth: p.said ? 'smile' : 'calm', hr: p.said && age < 700 && !calm.matches ? Math.sin(age * .018) * 4 : 0 });
    on(w.x, w.f, 0, w.s * (adult ? 1 : WHO[w.n].size) * sg, w.s * (adult ? 1 : WHO[w.n].size) * w.tall, () => {
      if (!adult) paint([[-34, 2, 1], [-4, -5], [28, -4], [40, 2, 1], [22, 7], [-16, 7]], dk(DADO, .5), { coat: 0 });
      drawPerson(w.n, { gx: T1.gx ?? -.4, mouth, hr: hr + (hop ? 2 : 0), lift: hop, eN: T1.eN || 'open', eF: T1.eF || 'open', stand: w.stand, L: { plait: { a: hop ? Math.sin(age * .012) * 14 : 0 } } });
    });
  }
  if (!walking) { reseed(40 + p.i); balloon(p); }
  if (p.flash && p.said && !talking && !calm.matches) { const u = (t - p.end) / 450; if (u < 1) { g.globalAlpha = 1 - u; g.fillStyle = T.white; g.fillRect(0, 0, PW, PH); g.globalAlpha = 1; more = 1; } }
  if (more) go(p); else p.last = 0;
}
const go = p => { if (p.back && !p.raf) p.raf = requestAnimationFrame(t => { p.raf = 0; draw(p, t); }); };
function build(p) {
  const w = p.li.querySelector('.pic').clientWidth; S = w / PW * Math.min(2, devicePixelRatio || 1);
  if (build.S !== S) { build.S = S; built.clear(); PX = Math.max(1.2, Math.min(2, S * .82)); }
  for (const q of [...p.who.map(q => q.n), ...(p.phone ? ['aunt'] : [])]) if (!built.has(q)) { buildPerson(q); built.add(q); }
  p.cv.width = Math.round(PW * S); p.cv.height = Math.round(PH * S); const c = document.createElement('canvas'); c.width = p.cv.width; c.height = p.cv.height; use(c.getContext('2d', { willReadFrequently: true })); g.setTransform(S, 0, 0, S, 0, 0); reseed(60 + p.i); p.bg(); rough(c, S, 1); p.back = c; p.at = w; go(p);
}
// ---- a touched balloon
function settle(p) { if (p?.on) { p.on = 0; p.end = performance.now(); go(p); } }
function hear(k, src, p) {
  const mine = ++turn; sound?.pause(); settle(now); now = p || null; const a = sound = new Audio(src);
  const over = () => { if (mine === turn) settle(p); };
  a.onplaying = async () => { if (mine !== turn) return; COMIC.played.push(k); if (!p) return; const l = (await LINES)[k]; if (mine !== turn || a.ended) return; p.times = l?.times?.length ? l.times : [[.05, (l?.seconds || 1) - .12]]; p.t0 = performance.now() - a.currentTime * 1e3; p.said = p.on = 1; go(p); };
  a.onended = over; const lost = () => { if (mine === turn) { settle(p); live.textContent = 'The sound did not play. Try again.'; } }; a.onerror = lost; a.play().catch(e => { if (e.name !== 'AbortError') lost(); });
}
for (const p of P) {
  Object.assign(p.b.style, { left: p.box[0] / 3.6 + '%', top: p.box[1] / 3 + '%' });
  p.b.onclick = () => { p.b.classList.add('heard'); live.textContent = p.b.querySelector('.en').textContent; go(p); hear(p.b.dataset.k, p.b.dataset.src, p); };
}
for (const a of document.querySelectorAll('.answer a[data-k]')) a.onclick = e => { e.preventDefault(); hear(a.dataset.k, a.href, null); };
const queue = []; let busy = 0; const pump = () => { if (busy || !queue.length) return; busy = 1; setTimeout(() => { const p = queue.shift(); if (!p.back || p.at !== p.li.querySelector('.pic').clientWidth) build(p); busy = 0; pump(); }, 0); };
document.fonts.load('24px Andika', 'ẹ̀').finally(() => {
  const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); queue.push(P[+e.target.dataset.p]); } pump(); }, { rootMargin: '500px 0px' }); for (const p of P) io.observe(p.li);
});
let rs = 0; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { for (const p of P) if (p.back) queue.push(p); pump(); }, 200); });
})();
