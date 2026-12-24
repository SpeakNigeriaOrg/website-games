// Counting: touch the eggs or the turkeys one at a time. The first is said as you touch it; the last brings a sentence that says how many.
'use strict';
(async () => {
const { media } = await import('../../engine/media.js');
const $ = s => document.querySelector(s), cv = $('#c'), wall = $('.wall'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const K = await (await fetch('numbers.json')).json(), url = a => media('../../content/' + a);
await document.fonts.load('40px Andika', K.one.text);
const COL = { thing: '#1f4f86', number: '#a3281f' };
const SET = { eggs: { n: 6, one: 'egg' }, turkeys: { n: 2, one: 'turkey' } };
const WAIT = 'This number is not recorded yet.';
const LINES = { start: ['Touch the eggs one by one.', 'Or start with the turkeys.'], first: { eggs: ['One egg in the bowl.', 'Put the others in with it.'], turkeys: ['One turkey.', 'There is another one.'] },
  more: { 2: ['Two. Keep going.', 'The turkeys have a sentence with two.'], 3: ['Three. Half of them.', WAIT], 4: ['Four.', WAIT], 5: ['Five. One egg left.', WAIT] }, eggs: ['All six are in the bowl.', 'The number comes after the eggs.'], turkeys: ['That is both turkeys.', 'The number comes after the turkeys.'], end: ['Eggs and turkeys, all counted.', 'Touch any of them to start again.'] };
let L, bg, S, raf = 0, last = 0, wordC = null;
const st = { got: { eggs: [], turkeys: [] }, done: new Set(), show: null, lines: LINES.start, ended: 0, end: 0 };
const eggs = CRATE.map(([x, y]) => ({ x, y, tx: x, ty: y, at: -1 })), birds = BIRDS.map(() => ({ up: -9e9 }));
const PAGE = window.PAGE = { st, said: [], errors: [] };

// ---- sound: one voice at a time
const clip = {}; for (const k of ['one', 'eggs', 'turkeys', 'knows']) { clip[k] = new Audio(url(K[k].audio)); clip[k].preload = 'auto'; }
let turn = 0, now1 = null, ctx = null;
const hush = () => { turn++; if (now1) { clip[now1].pause(); now1 = null; } };
function say(k) { // resolves true when it was heard out, or its time has passed; false if something else was touched
  hush(); const mine = turn, a = clip[k]; now1 = k; PAGE.said.push(k); a.currentTime = 0;
  return new Promise(r => { let over = 0; const end = () => { if (over) return; over = 1; const ok = mine === turn; if (ok) now1 = null; go(); r(ok); }; a.onended = end; a.play().then(() => go(), e => { if (e.name !== 'AbortError') { PAGE.errors.push(e.message); setTimeout(end, (K[k].seconds ?? 1) * 1e3); } else end(); }); });
}
function knock() { // an egg set down in an enamel bowl
  try { ctx ??= new AudioContext(); ctx.resume(); const t = ctx.currentTime, o = ctx.createOscillator(), v = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(320, t + .05); v.gain.setValueAtTime(.16, t); v.gain.exponentialRampToValueAtTime(.001, t + .09); o.connect(v).connect(ctx.destination); o.start(t); o.stop(t + .1); } catch { }
}

// ---- counting
const yo = t => Object.assign(document.createElement('span'), { lang: 'yo', textContent: t });
function tell(lines, show) { st.lines = lines; st.show = show; wordC = null; const s = show?.say; $('.live').replaceChildren(lines.join(' ') + ' ', ...(show?.one ? [yo(K.one.text)] : s ? [yo(K[s].words.join(' ')), ' ' + K[s].gloss] : [])); boxes(); go(); }
function reset(k) { st.got[k] = []; st.done.delete(k); if (k === 'eggs') eggs.forEach((e, i) => { e.at = -1; [e.tx, e.ty] = CRATE[i]; }); }
async function touch(k, i) {
  clearTimeout(st.end); if (st.ended) { st.ended = 0; reset('eggs'); reset('turkeys'); } else if (st.done.has(k)) reset(k);
  const got = st.got[k], was = got.indexOf(i); if (k === 'turkeys') birds[i].up = performance.now();
  if (was >= 0) { if (!was) { tell(LINES.first[k], { one: 1 }); say('one'); } go(); return; } // counted already
  got.push(i); const n = got.length; if (k === 'eggs') { const e = eggs[i]; e.at = n; [e.tx, e.ty] = BOWL[n - 1]; knock(); }
  if (n === SET[k].n) { st.done.add(k); tell(LINES[k], { say: k }); if (!await say(k)) return; if (st.done.size === 2) st.end = setTimeout(finish, 1500); }
  else if (n === 1) { tell(LINES.first[k], { one: 1 }); say('one'); }
  else { hush(); tell(LINES.more[n], { n }); }
}
function finish() { st.ended = 1; tell(LINES.end, { say: 'knows' }); say('knows'); }

// ---- drawing
function plan() {
  const iw = wall.clientWidth, ih = innerHeight;
  if (iw > ih * 1.15) { const H = 400, W = Math.max(800, Math.min(1000, iw / ih * H)); return { wide: 1, W, H, k: iw / W, tx: 26, ty: 104, max: W - 440, by: 218, sx: W - 382, sy: 58, floor: 262 }; }
  let W = 360, H = Math.min(800, ih / iw * 360); if (H < 640) { H = 640; W = Math.max(360, H * iw / ih); }
  const o = (W - 360) / 2, e = H - 640; return { W, H, k: iw / W, tx: o + 15, ty: 97 + e * .06, max: 332, by: 196 + e * .22, sx: o, sy: 302 + e * .84, floor: 150 };
}
const first = firstWords(wall, [{ yo: K.one.text, en: 'one', col: COL.number, play: () => say('one') }, ...['turkeys', 'eggs'].map(k => ({ yo: K[k].words.join(' '), en: K[k].gloss, col: COL.thing, line: 1, play: () => say(k) }))]);
function layout() {
  L = plan(); SC = L.k * Math.min(2, devicePixelRatio || 1); cv.width = Math.round(L.W * SC); cv.height = Math.round(L.H * SC); wordC = null;
  bg = backdrop(L); S = { eggs: CRATE.map((_, i) => egg(i)), birds: BIRDS.map((_, i) => turkey(i)), front: sprite(360, 104, 0, 0, bowlFront), lip1: sprite(360, 104, 0, 0, () => crateLip(26)), lip2: sprite(360, 104, 0, 0, () => crateLip(60)) };
  document.documentElement.classList.add('painted'); first(L.tx * L.k, (L.ty + 36) * L.k, L.max * L.k); boxes(); go();
}
function wordArea() { // the big word, and under it the whole sentence with its English
  const s = st.show; if (!s) return null; const out = { parts: [] };
  if (s.one) out.parts.push([setWord([K.one.text], 92, 0, COL.number), 0]);
  else if (s.say && K[s.say].at) { const f = K[s.say], a = f.words[f.at.thing] + ' ', b = f.words[f.at.number]; g.font = YO(100); const z = Math.min(66, L.max * 96 / g.measureText(a + b).width); g.font = YO(z); const w = g.measureText(a).width; out.parts.push([setWord([a], z, 0, COL.thing), 0], [setWord([b], z, 0, COL.number), w]); }
  return out;
}
function sentence(k, y) {
  const f = K[k], t = now1 === k ? clip[k].currentTime : -1; g.font = YO(20); let z = 20, w = g.measureText(f.words.join(' ')).width, rows = [f.words];
  if (!f.at) { z = 25; rows = [f.words.slice(0, 5), f.words.slice(5)]; g.font = YO(z); w = Math.max(...rows.map(r => g.measureText(r.join(' ')).width)); } if (w > L.max) z *= L.max / w;
  let i = 0; for (const r of rows) { let x = L.tx; g.font = YO(z); const sp = g.measureText(' ').width; for (const wd of r) { const on = t >= 0 && t >= f.times[i][0] - .02 && t < (f.times[i + 1]?.[0] ?? f.times[i][1] + .2) - .02; x += small(wd, x, y, z, on ? COL.number : T.black) + sp; i++; } y += z * 1.5; }
  const e = Math.min(1, L.max / handW(f.gloss, 1)); handText(f.gloss.replace(/Yoruba/, 'Yorùbá'), L.tx, y - z * .1, e, T.black, 1.9);
}
const figure = (n, x, y, z, col) => handText(String(n), x - HG[n][0] * z / 2, y, z, col, 2.3);
function draw(now) {
  raf = 0; const dt = Math.min(.05, (now - last) / 1e3 || .016); last = now; let more = !!now1; use(cv.getContext('2d')); wordC ??= wordArea();
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); g.setTransform(SC, 0, 0, SC, 0, 0); reseed(21);
  st.lines.forEach((l, i) => { const z = Math.min(1.12, L.max / handW(l || ' ', 1)); if (l) handText(l, L.tx, L.ty + i * 24, z, T.black, 2); });
  const s = st.show; if (s?.n) handText(String(s.n), L.tx + 4, L.by + 14, 5.2, COL.number, 2.2); wordC?.parts.forEach(([w, x]) => put(w, L.tx + 2 + x, L.by)); if (s?.say) sentence(s.say, K[s.say].at ? L.by + 38 : L.by - 26);
  g.save(); g.translate(L.sx, L.sy);
  const move = []; for (const e of eggs) { const dx = e.tx - e.x, dy = e.ty - e.y; if (Math.hypot(dx, dy) < .6 || calm.matches) { e.x = e.tx; e.y = e.ty; } else { const u = 1 - Math.exp(-dt * 13); e.x += dx * u; e.y += dy * u; more = true; move.push(e); } }
  const one = e => { put(S.eggs[eggs.indexOf(e)], e.x, e.y - Math.min(46, Math.abs(e.tx - e.x) * .5)); }, home = (a, b) => eggs.slice(a, b).filter(e => e.at < 0 && !move.includes(e)).forEach(one), num = e => figure(e.at, e.x, e.y + 6, .92, T.black);
  home(0, 3); put(S.lip1, 0, 0); home(3, 6); put(S.lip2, 0, 0);
  const inn = eggs.filter(e => e.at > 0 && !move.includes(e)).sort((a, b) => (b.at > 3) - (a.at > 3) || a.at - b.at); inn.forEach(e => { one(e); num(e); }); put(S.front, 0, 0); move.forEach(one);
  BIRDS.forEach(([x, d], i) => { const b = birds[i], n = st.got.turkeys.indexOf(i) + 1, t = (now - b.up) / 700, u = t < 1 && !calm.matches ? Math.sin(t * Math.PI) : 0; if (t < 1) more = true; g.save(); g.translate(x, FEET); g.scale(d, 1); put(S.birds[i].body, 0, 0); g.save(); g.translate(30 + u * 3, -74 - u * 9); g.rotate(-u * .16 * (i ? .7 : 1)); put(S.birds[i].head, 0, 0); g.restore(); g.restore(); if (n) figure(n, x, FEET + 27, 1.3, T.white); });
  g.restore(); if (more) raf = requestAnimationFrame(draw);
}
const go = () => { if (!raf && bg) raf = requestAnimationFrame(draw); };

// ---- hands, keys, and what a screen reader hears
const btn = { eggs: [], turkeys: [] }, add = (n, f) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.n = n; b.append(document.createElement('span')); b.onclick = f; wall.append(b); return b; };
const wordB = add('word', () => { clearTimeout(st.end); const s = st.show; if (s?.one) say('one'); else if (s?.say) say(s.say).then(ok => ok && s.say !== 'knows' && st.done.size === 2 && !st.ended && (st.end = setTimeout(finish, 1500))); });
for (const k of ['eggs', 'turkeys']) for (let i = 0; i < SET[k].n; i++) btn[k].push(add(SET[k].one + i, () => touch(k, i)));
function boxes() {
  if (!L) return; const box = (b, x, y, w, h) => Object.assign(b.style, { left: x * L.k + 'px', top: y * L.k + 'px', width: w * L.k + 'px', height: h * L.k + 'px' });
  eggs.forEach((e, i) => { const front = i > 2, b = btn.eggs[i]; if (e.at < 0) box(b, L.sx + e.tx - 23, L.sy + (front ? 42 : -8), 46, front ? 46 : 50); else box(b, L.sx + e.tx - 17, L.sy + (e.at < 4 ? 40 : 8), 34, e.at < 4 ? 46 : 32); b.firstChild.textContent = e.at < 0 ? 'An egg in the crate' : `Egg ${e.at}, in the bowl`; });
  BIRDS.forEach(([x], i) => { const n = st.got.turkeys.indexOf(i) + 1; box(btn.turkeys[i], L.sx + x - 80, L.sy + FEET - 142, 160, 150); btn.turkeys[i].firstChild.textContent = (i ? 'A white turkey' : 'A dark turkey') + (n ? `, number ${n}` : ''); });
  const s = st.show; wordB.hidden = !(s?.one || s?.say); box(wordB, L.tx - 6, L.by - 62, L.max, s?.one ? 90 : 128); wordB.firstChild.textContent = 'Hear it again';
}
for (const a of document.querySelectorAll('.answer a[data-k]')) a.onclick = e => { e.preventDefault(); clearTimeout(st.end); say(a.dataset.k); };
let size = ''; const fit = () => { const s = wall.clientWidth + (innerWidth > innerHeight ? 'w' + innerHeight : ''); if (s !== size) { size = s; layout(); } }; addEventListener('resize', fit); fit(); PAGE.ready = 1;
})();
