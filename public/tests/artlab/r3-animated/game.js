// The mock: the goat asks for a food, a plate is tapped, the child carries it over, the goat eats it or does not.
// The request is the recorded word and nothing on screen names it. A food is shown while its word is said once, the first time
// it ever appears; after that it is only heard. The speech bubble holds no picture: tap it (or the goat) to hear the word again.
'use strict';
const Q = new URLSearchParams(location.search), MANUAL = Q.has('manual'), cv = document.getElementById('a'), bg = document.getElementById('b'), E0 = 372;
let W, H, DPR, S, OX, OY, SIZE, want = null, busy = true, fed = 0, turnNo = 0, wrongs = 0, clock = 0, bubble = new Track({ s: 0, r: 0 }), stack = [], bub = [248, 46, 1], lastTap = 0, started = false, BGN = +(Q.get('bg') || 1), REPLAY = null;
if (!PLACES[BGN]) BGN = 1; CHILD = Q.has('child') && KIDS[+Q.get('child')] !== undefined ? +Q.get('child') : 3;
var known; try { known = new Set(Q.has('fresh') ? [] : JSON.parse(localStorage.getItem('artlab-goat-known') || '[]')); } catch { known = new Set(); }
const rand = a => a[Math.random() * a.length | 0], shuffled = a => { a = a.slice(); for (let i = a.length; i--;) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };

function layout() {
  W = innerWidth; H = innerHeight; DPR = Math.min(2, devicePixelRatio || 1); const wide = W > H;
  const room = wide ? H * .345 : Math.max(276, Math.min(H * .44, W * .98)); // table space the plates need
  S = Math.min(W / 360, (H - room) / (wide ? 318 : 368)); OY = H - room - E0 * S; OX = wide ? W * .5 - 215 * S : (W - 360 * S) / 2;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); const px = S * DPR; bub = wide ? [-34, 150, -1] : [262, 48, 1];
  if (Math.abs(px - CELPX) > .01) { CELPX = PX = px; CELS.clear(); goatCels(); goatWindowCels(); childCels(); uiCels();
    if (Q.has('boil')) for (SALT of [1, 2]) { SUF = '~' + SALT; goatCels(); goatWindowCels(); childCels(); } SALT = 0; SUF = ''; } // ?boil: the rejected version, every part repainted three times and cycled
  sizePlates(); const fpx = (wide ? Math.min(150, room * .92) : Math.min(174, room * .5)) / 100 * DPR; foodCels(Math.max(1.6, fpx));
  paintPlace(bg, BGN, W, H, H - room, S, OX, DPR);
}
function uiCels() { // small things are ink: a line, and flat colour that misses it
  cel('bubble', [-52, -50, 52, 66], () => { const D = '-40,8 -44,-14 -30,-36 0,-42 32,-36 45,-10 38,16 18,29 -2,31! -26,52! -20,28 -34,20'; paint(D, T.white, { coat: .4 }); at(1.4, -1, 1, 0, () => line(D, '#1b1210', 3, { closed: 1, t0: .8, t1: .6 })); line('44,-16 41,14 22,28', '#1b1210', 2.4); }, { relief: 0 });
  for (const n of [1, 2, 3]) cel('wave' + n, [-16, -34, 34, 22], () => { const r = 9 + n * 8, P = []; for (let i = -4; i <= 4; i++) P.push([-14 + Math.cos(i * .2) * r, -6 + Math.sin(i * .2) * r]); line(P, dk(T.blue, .15), 5, { t0: .7, t1: .7 }); }, { relief: 0 });
  cel('mouthlet', [-30, -20, -4, 10], () => { paint('-26,-13! -18,-13 -8,-19! -8,7! -18,1 -26,1!', dk(T.blue, .15), { coat: 0 }); }, { relief: 0 });
  cel('go', [-50, -50, 50, 50], () => { paint(ell(43, 1, 14, 1.5, 2), INKC, { coat: 0 }); paint(ell(42, 1, 14), T.yellow, { dir: 20, bw: 8 }); line(ell(42, 1, 14), INKC, 3.6, { closed: 1, t0: .8, t1: .7 }); paint('-13,-22! 25,0! -13,22!', T.white, { coat: .3 }); line('-13,-22! 25,0! -13,22!', INKC, 3.4, { closed: 1, even: 1 }); }, { relief: 0 });
  cel('slot', [-15, -13, 15, 15], () => { line(ell(12, .8, 12), '#1b1210', 2, { closed: 1, t0: .8, t1: .7 }); line(ell(7.5, .8, 10, .5, .5), '#1b1210', 1.3, { closed: 1 }); }, { relief: 0 });
  cel('slotfull', [-15, -13, 15, 15], () => { paint(ell(12, .8, 12, 1.4, 1), T.white, { coat: 0 }); paint(ell(7.5, .8, 10, 1.4, 1.2), T.yellow, { coat: 0 }); line(ell(12, .8, 12), '#1b1210', 2.2, { closed: 1, t0: .8, t1: .7 }); line('-5,0 -1,4 7,-5', T.red, 3.4, { t0: .7, t1: .4 }); }, { relief: 0 });
}
function spots(n) {
  const wide = W > H, top = OY + E0 * S, room = H - top - (wide ? 0 : 26), m = 8;
  if (wide) { const d = Math.min(150, room * .92, (W - 40) / n * .9), gap = Math.min(d * 1.24, (W - 20 - d) / Math.max(1, n - 1)); return { d, at: Array.from({ length: n }, (_, i) => [W / 2 + (i - (n - 1) / 2) * gap, top + room * .53 + (i % 2 ? 4 : -4)]) }; }
  if (n <= 2) { const d = Math.min(W * .46, room * .72, 200); return { d, at: [[W * .265, top + room * .46], [W * .735, top + room * .55]] }; }
  const d = Math.min(W * .43, (room - m) / 1.86, 176), y0 = top + d * .47, y1 = top + room - d * .47;
  return n === 3 ? { d, at: [[W * .24, y0 + 6], [W * .765, y0], [W * .5, y1]] } : { d, at: [[W * .25, y0], [W * .74, y0 + 3], [W * .27, y1 - 2], [W * .755, y1]] };
}
function sizePlates() { if (!plates.length) return; const q = spots(plates.length); SIZE = q.d / S; plates.forEach((p, i) => { p.home = [(q.at[i][0] - OX) / S, (q.at[i][1] - OY) / S]; if (p !== held) Object.assign(p, { x: p.home[0], y: p.home[1], s: 1, k: 1 }); }); }

// ---- a turn
function newTurn() {
  // never more than one food the child has not met, except on the very first table
  const n = Math.min(4, 2 + (turnNo >> 1)), old = shuffled(FOODS.filter(f => known.has(f) && f !== want)), fresh = shuffled(FOODS.filter(f => !known.has(f))), take = Math.min(fresh.length, Math.max(1, n - old.length)), foods = shuffled([...fresh.slice(0, take), ...old.slice(0, n - take)]); turnNo++; want = rand(foods);
  plates = foods.map(food => ({ food, n: 2, x: 0, y: 0, s: 1, r: 0, k: 1 })); held = null; sizePlates(); wrongs = 0;
  plates.forEach((p, i) => { p.t = new Track({ s: 0, r: i % 2 ? 24 : -20, x: p.home[0], y: p.home[1] - 26, k: 1 }); p.s = 0; p.t.hold(i * 70).to(110, { s: 1.08, r: 0, y: p.home[1] + 3 }, 'out').to(130, { s: 1, y: p.home[1] }); });
  busy = true; C.cut(); KID.hands(C); G.cut(); G.hold(180 + n * 60); for (const p of plates) if (!known.has(p.food)) introduce(p); ask();
}
// First meeting: the child points it out, the plate comes up by itself, the word is said once. Then it is only ever heard.
function introduce(p) {
  const [a, b] = gazeAt(p.x, p.home[1]);
  G.do(() => { KID.show(C.cut(), p.home[0]); p.t = new Track({ x: p.home[0], y: p.home[1], s: 1, r: 0, k: 1 }).to(170, { y: p.home[1] - 16, s: 1.13, r: -4 }, 'whip'); say(p.food); }).to(150, { ...REST, gx: a, gy: b, nk: 14, hy: 8, earN: 26, earF: 10 }).hold(wordMs(p.food) + 420)
    .do(() => { p.t.cut().to(150, { y: p.home[1], s: 1, r: 0 }); KID.hands(C.cut()); known.add(p.food); try { localStorage.setItem('artlab-goat-known', JSON.stringify([...known])); } catch {} }).hold(260);
}
function ask() { ACT.ask(G.do(() => { bubble.cut().to(190, { s: 1, r: 0 }, 'whip'); }), () => { say(want); busy = false; idleAt = clock + 3600 + wordMs(want); }, wordMs(want)); G.do(() => bubble.to(160, { s: .74 }, 'io')); }
function replay() { if (busy || !started) return false; G.cut(); ask(); return true; }
let idleAt = 1e9, idleN = 0, twos = 0;
const gazeAt = (x, y) => { const h = goatHeadPos(G.p); const a = x - h[0], b = y - h[1] - 10, d = Math.max(130, Math.hypot(a, b)); return [a / d, b / d]; };

function choose(p) {
  busy = true; idleAt = 1e9; const right = p.food === want; held = p; const D = SIZE * .5;
  plates = plates.filter(q => q !== p).concat(p); // carried plate is drawn last
  // the plate answers on this very frame, the child gathers for three frames and then snaps
  p.s = .9; p.t = new Track({ x: p.x, y: p.y + 3, s: .9, r: 0, k: 1 }); const hx = p.x - 150 > 60 ? 5 : -6;
  const k = 62 / D; // how big it looks once it is up at the goat
  p.t.to(50, { s: .94, y: p.y - 4 }, 'out').to(150, { x: 236, y: 338, s: (1 + k) / 2, r: hx, k: .8 }, 'out').to(150, { x: 188, y: 322, s: k, r: -7, k: .56 }, 'back');
  bubble.cut().to(90, { s: 0 }, 'in');
  C.cut(); KID.windup(C); KID.offer(C); p.grab = clock + 150;
  if (playing) try { playing.stop(); } catch {} talking = 0; G.cut(); ACT.perk(G); ACT.gather(G); G.hold(110);
  right ? yes(p) : no(p);
}
function yes(p) {
  const col = CRUMB[p.food], bite = n => () => { p.n = n; C.set({ mouth: 'smile', eN: 'open', eF: 'open' }); const m = [p.x - 4, p.y - 6]; crumble(m[0], m[1], col, n ? 16 : 11); p.t.cut().to(40, { y: p.y + 9, r: 5 }, 'lin').to(150, { y: 322, r: -7 }); C.p.y += 3; };
  C.hold(20).to(110, { mouth: 'oh', bN: 6, bF: 6, hr: -7 }); ACT.chomp(G, bite(1)); chew(G.do(() => say(p.food)).to(30, { mouth: 'press', eN: 'half', eF: 'half' }, 'lin'), 2); G.do(() => C.to(110, { mouth: 'oh', bN: 6, bF: 5, hr: -3 })); ACT.chomp(G, bite(0)); G.do(() => { giveUp(p); C.cut(); KID.hands(C); }); ACT.chewing(G);
  const hug = fed % 2 === 1; G.do(() => { C.cut(); hug ? KID.hugged(C) : KID.cheer(C); }); hug ? ACT.nuzzle(G) : ACT.joy(G);
  G.do(() => { fed++; if (fed >= 5) { ACT.full(G); KID.giggle(C); G.do(() => { fed = 0; turnNo = 0; }); } G.do(clearTable); });
}
function giveUp(p) { p.t.cut().to(90, { x: p.x + 8, y: p.y + 8, r: 10 }, 'out').to(260, { x: slotAt(fed)[0], y: slotAt(fed)[1], s: .16, r: 50, k: .9 }, 'in').do(() => { p.gone = 1; stack[fed] = clock; if (held === p) held = null; }); p.grab = 1e12; }
const slotAt = i => W > H ? [(W - 150 + i * 28 - OX) / S, (22 - OY) / S] : [(W / 2 + (i - 2) * 30 - OX) / S, (H - 17 - OY) / S];
function no(p) {
  const v = wrongs++ % 2; ACT.sniff(G); ACT.freeze(G.do(() => say(p.food))); if (v) { G.do(() => KID.stuck(C.cut())); ACT.stare(G); ACT.spit(G); } else { ACT.yuck(G); G.do(() => { C.cut(); KID.recoil(C); KID.shrug(C); }); }
  G.do(() => { HOOF.cut(); ACT.shove(HOOF); HOOF.p.hoof = 0; });
  G.hold(130).do(() => { p.grab = 1e12; held = null; p.t.cut().to(110, { x: p.x + 26, y: p.y + 6, r: 12, k: .7 }, 'out').to(230, { x: p.home[0], y: p.home[1] - 6, s: 1.04, r: -4, k: 1 }, 'io').to(120, { y: p.home[1], s: 1, r: 0 }); if (v) KID.giggle(C); });
  if (!v) ACT.turn(G); G.do(() => { busy = false; idleAt = clock + 3000; }); ask();
}
function clearTable() { plates.forEach((p, i) => { if (!p.gone) p.t = new Track({ x: p.x, y: p.y, s: 1, r: 0, k: 1 }).hold(i * 50).to(70, { y: p.y - 6 }, 'out').to(170, { s: 0, y: p.y + 20, r: 20 }, 'in'); }); G.hold(330).do(newTurn); }
const CRUMB = { ogede_banana: [lt(T.yellow, .5), T.yellow], osan_orange: [mix(T.yellow, T.red, .3), T.white], amala_amala: [mix(T.earth, T.grey, .5), T.green], iresi_rice: [lt(T.white, .3), T.white], buredi_bread: [lt(T.white, .2), mix(T.earth, T.yellow, .42)], isu_yam: [lt(T.white, .3), mix(T.earth, T.black, .3)], ibepe_papaya: [mix(T.yellow, T.red, .42), T.black], ewa_beans: [mix(T.white, T.earth, .3), dk(T.earth, .3)] };
function idle() {
  idleN++; const k = idleN % 5; idleAt = clock + 1500 + Math.random() * 1100;
  // looks go round every plate in turn, so the eyes never give the answer away
  if (k === 4) { ACT.tap(G); ask(); return; } // and asks again if (k === 3) { ACT.cud(G); return; }
  const p = plates[idleN % plates.length]; if (!p) return; const [a, b] = gazeAt(p.x, p.y), w = Math.abs(a) < .3 ? 'F' : a < 0 ? 'L' : 'R';
  G.to(90, { eN: 'shut', eF: 'shut' }, 'lin').to(170, { view: w, eN: 'open', eF: 'open', gx: a, gy: b, nk: 12 + a * 9, hy: 9, hr: w === 'L' ? -5 : 5, earN: 18, earF: -2, mouth: idleN % 2 ? 'press' : 'neutral' }).hold(620).to(220, REST); if (idleN % 3 === 0) KID.giggle(C);
}
// ---- input: pointerdown, never click
function hit(x, y) { let best = null, bd = 1e9; const q = spots(plates.length), r = Math.max(q.d / 2, 53) * 1.06; for (const p of plates) { const d = Math.hypot(x - (OX + p.home[0] * S), (y - (OY + p.home[1] * S)) * 1.05); if (d < r && d < bd) { bd = d; best = p; } } return best; }
function press(x, y) {
  if (!started) { start(); return null; }
  const h = goatHeadPos(G.p); if (Math.hypot(x - OX - bub[0] * S, y - OY - (bub[1] - 4) * S) < 46 || (y < OY + E0 * S - 30 && Math.hypot(x - OX - h[0] * S, y - OY - (h[1] + 25) * S) < 80 * S)) { replay(); return null; }
  const p = hit(x, y); if (!p || p.gone || p === held) return null;
  if (busy) { if (!p.t?.busy) p.t = new Track({ r: 0 }).to(50, { r: 5 }, 'out').to(60, { r: -4 }, 'io').to(120, { r: 0 }); return p; } // not now, but it did hear you
  lastTap = performance.now(); choose(p); return p;
}
function start() { started = true; wake(); kitReady.then(() => newTurn()); }
cv.addEventListener('pointerdown', e => { wake(); press(e.clientX, e.clientY); if (!MANUAL) frame(performance.now(), true); }, { passive: true });

// ---- time
let blinkAt = 1800, cblinkAt = 2600, last = 0, lastDraw = -1; const STAT = [];
function advance(ms) {
  let left = ms; while (left > 0) {
    const d = Math.min(left, 8); left -= d; clock += d; const dt = d / 1000;
    G.step(d); C.step(d); HOOF.step(d); bubble.step(d); for (const p of plates) if (p.t) { p.t.step(d); for (const a of ['x', 'y', 's', 'r', 'k']) if (p.t.p[a] !== undefined) p[a] = p.t.p[a]; }
    if (held && clock > held.grab) { const w = SIZE * .5 * held.s; const r = held.r * .01745; C.p.fx = held.x + w * .93 * Math.cos(r) + 8; C.p.fy = held.y + w * .93 * Math.sin(r) + 5; C.p.hF = 'grip'; C.p.rF = 186 + held.r; }
    if (held && clock > held.grab - 400) { const [a, b] = gazeAt(held.x, held.y); if (G.p.eN !== 'half' && G.p.view === 'R') { G.p.gx = a; G.p.gy = b; } }
    stepLoose(dt); if (crumbs.length) stepCrumbs(dt);
  }
  if (clock > blinkAt) { L.blink = clock < blinkAt + 110 ? 1 : 0; if (clock > blinkAt + 110) blinkAt = clock + 1700 + Math.random() * 2600; }
  if (clock > cblinkAt) { L.cblink = clock < cblinkAt + 100 ? 1 : 0; if (clock > cblinkAt + 100) cblinkAt = clock + 1500 + Math.random() * 2600; }
  if (!busy && clock > idleAt && !G.busy) idle();
  if (!started && !G.busy && clock > idleAt) { idleAt = clock + 1700; rand([ACT.tap, ACT.cud, t => t.to(120, { view: 'F', earN: 34, earF: -10, hr: -8 }).hold(700).to(200, REST)])(G); if (Math.random() < .4) KID.giggle(C); }
}
const moving = () => G.busy || C.busy || HOOF.busy || bubble.busy || crumbs.length || plates.some(p => p.t?.busy) || LOOSE.some(k => L[k].live);
function draw() {
  const c = cv.getContext('2d'); use(c); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(S * DPR, 0, 0, S * DPR, Math.round(OX * DPR), Math.round(OY * DPR));
  // breathing moves by whole screen pixels only: a held picture is the same picture, one pixel up
  const u = 1 / (S * DPR), br = [Math.round(Math.sin(clock / 520) * 1.3 / u) * u, Math.round(Math.sin(clock / 610 + 1) * 1 / u) * u];
  if (Q.has('boil')) BOIL = ['', '~1', '~2'][(clock / 125 | 0) % 3];
  const T12 = Math.floor(clock / 83) * 83; PLACE.life(T12); drawFrame(E0, SIZE, br);
  const b = bubble.p; if (b.s > .02) on(bub[0], bub[1], b.r, b.s, b.s, () => { on(0, 0, 0, bub[2], 1, () => put('bubble')); on(2, -2, 0, 1, 1, () => { put('mouthlet'); const n = clock < talking ? 1 + (T12 / 166 | 0) % 3 : 3; for (let i = 1; i <= n; i++) put('wave' + i); }); });
  if (!started) { const k = (1 + .03 * Math.sin(T12 / 260)) / S * Math.min(1, W / 420); on((W / 2 - OX) / S, E0 + (H - OY - E0 * S) / S * .46, 0, k * 1.25, k * 1.25, () => put('go')); return; }
  for (let i = 0; i < 5; i++) { const big = stack[i] && clock - stack[i] < 160 ? 1.35 : 1; on(...slotAt(i), 0, big / S, big / S, () => put(i < fed || (stack[i] && fed === i && plates.some(p => p.gone)) ? 'slotfull' : 'slot')); }
}
function frame(now, now2) {
  const dt = Math.min(50, now - last || 16); last = now; const t0 = performance.now(); advance(dt);
  // moving: every frame. Holding: twelve drawings a second, which is all a held pose needs and lets a phone rest
  const act = moving(); if (act || now2 || now - lastDraw > 82) { draw(); lastDraw = now; STAT.push([performance.now() - t0, act ? 1 : 0, now]); if (STAT.length > 4000) STAT.shift(); if (lastTap) { window.__tapToDraw = performance.now() - lastTap; lastTap = 0; } }
}
function loop(now) { frame(now); requestAnimationFrame(loop); }
layout(); let tm; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(() => { layout(); draw(); }, 120); });
if (Q.has('auto') || MANUAL) { started = true; if (!Q.has('intro')) FOODS.forEach(f => known.add(f)); newTurn(); } else idleAt = 900; advance(1); draw(); window.DONE = Math.round(performance.now()); window.__load = window.DONE;
if (!MANUAL) requestAnimationFrame(t => { last = t; loop(t); });
window.__mock = { step(ms) { advance(ms); draw(); }, get want() { return want; }, get busy() { return busy; }, plates: () => plates.map(p => ({ food: p.food, x: OX + p.home[0] * S, y: OY + p.home[1] * S, d: SIZE * S })), SAID, start, replay, get started() { return started; }, tap(right) { const p = plates.find(q => (q.food === want) === right && !q.gone); return p && press(OX + p.home[0] * S, OY + p.home[1] * S)?.food; }, STAT, set(n) { turnNo = n; newTurn(); } };

// ---- trying things: two small buttons, one for the place, one for the child
const BT = [document.getElementById('sb'), document.getElementById('sc')];
function label() { BT[0].textContent = 'place ' + BGN + '/3'; BT[1].textContent = CHILD ? 'child ' + CHILD + '/6' : 'child, old'; }
function swap() { label(); const q = new URLSearchParams(location.search); q.set('bg', BGN); q.set('child', CHILD); history.replaceState(null, '', '?' + q); CELPX = 0; layout(); draw(); }
if (Q.get('ui') === '0') BT.forEach(b => b.remove()); else { label(); BT[0].onclick = () => { BGN = BGN % 3 + 1; swap(); }; BT[1].onclick = () => { CHILD = CHILD % 6 + 1; swap(); }; }
