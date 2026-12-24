// The street, painted: sky and roofs far off, a compound wall whose top is the high way, the pavement (middle) and the road (low).
// The runner lays a strip of cloth as they go, so the way they took stays behind them as a line: the tune they ran.
import { T, mix, dk, lt, g, use, rr, reseed, paint, line, inside, at, dab, rect, R, INK2, leaf, roughen } from '../artkit/core.js';
import { bush, banana, roofline, pane, kerb, SK, MINT, BUTTER, PINKW, LEAF } from '../artkit/props.js';
import { tileCanvas } from '../artkit/patterns.js';
import { actor, paintFrame, bounds, calm } from '../artkit/puppet.js';

const DUST = '#dcc198', ROAD = mix(T.earth, T.white, .3), TILE_W = 1500, FAR_W = 1100;
const canvas = (w, h, k) => { const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const x = c.getContext('2d'); x.scale(k, k); return [c, x]; };
const painted = (w, h, k, seed, fn, rough = .5, solid = false) => { const [c, x] = canvas(w, h, k); use(x); reseed(seed); fn(); x.setTransform(1, 0, 0, 1, 0, 0); if (rough) roughen(c, rough, seed, .8, solid); return c; };

/** The cloth gets better the longer the streak. */
const CLOTHS = [[40, 'wheels'], [32, 'oniko'], [24, 'feather'], [18, 'comb'], [11, 'lattice'], [5, 'adire']];
export const clothFor = (n) => CLOTHS.find(([at]) => n >= at)?.[1] ?? 'plain';

export function makeScene(cv) {
  const x = cv.getContext('2d', { alpha: false }); let W = 0, H = 0, k = 1, L = null, A = {};
  const kid = actor('natural', { facing: 'right', pose: 'run', face: 'smile' }), size = bounds(kid.items()), tall = -size[1];
  const bits = [], cloth = []; let said = null, shake = 0, squash = 0, clock = 0, roll = 0, joy = 0; const sprites = new Map(), dust = [];

  function layout() {
    W = innerWidth; H = innerHeight; k = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * k); cv.height = Math.round(H * k);
    const wide = W > H, gap = wide ? Math.min(112, Math.max(H * .16, Math.min(76, H * .185))) : Math.min(86, H * .1), mid = wide ? H * .625 : H * .47;
    L = { W, H, wide, gap, mid, x: wide ? Math.max(210, W * .27) : W * .27, px: wide ? 185 * Math.max(1, gap / 76) : 122, girl: wide ? gap * 1.35 : gap * 1.3, y: (h) => mid - h * gap };
    sprites.clear(); paintFrame(canvas(4, 4, 1)[1], kid.items(), k); build(); return L;
  }
  function build() {
    const top = L.y(1), sky = top + 6;
    A.sky = painted(W, sky + 40, 1, 3, () => { R(-10, -10, W + 20, sky + 60, SK, { dir: 3, bw: 26, coat: .7 }); for (let i = 0; i < 5; i++) { const cx = rr(0, W), cy = rr(sky * .2, sky * .7); for (let j = 0; j < 4; j++) dab(cx + rr(-50, 50), cy + rr(-7, 7), rr(26, 48), rr(7, 13), lt(SK, .45)); } }, .5, true);
    A.far = painted(FAR_W, 150, k, 9, () => { // roofs over the wall; the whole strip is drawn twice across its seam
      for (const o of [-FAR_W, 0]) { reseed(21); g.save(); g.translate(o, 0); let X = 20; let i = 0;
        while (X < FAR_W - 120) { const w = rr(150, 200), h = rr(52, 78), col = [PINKW, BUTTER, lt(T.grey, .3), lt(T.earth, .5)][i % 4]; bush(X + w + 32, 128, rr(30, 44), rr(26, 48), i % 2 ? LEAF : dk(LEAF, .15)); R(X, 150 - h, w, h + 20, col, { coat: .6 }); pane(X + w * .16, 150 - h + 14, 24, 22, T.white); pane(X + w * .64, 150 - h + 14, 24, 22, T.white); roofline(X - 13, X + w + 13, 150 - h, 30, [mix(T.red, T.earth, .3), mix(T.blue, T.grey, .4), mix(T.green, T.grey, .25)][i % 3], 12); X += w + rr(60, 96); i++; } g.restore(); }
    }, .4);
    const wallH = L.gap, y1 = L.mid, y0 = top; A.y0 = y0 - 16; const low = L.y(-1), hh = H - A.y0;
    A.near = painted(TILE_W, hh, k > 1 ? 1.5 : 1, 5, () => { g.translate(0, -A.y0);
      const cols = [MINT, BUTTER, PINKW, mix(T.blue, T.white, .55), MINT], seg = TILE_W / cols.length;
      cols.forEach((c, i) => { const X = i * seg; R(X, y0, seg, wallH, c, { dir: 88, bw: 12, coat: .7, k: 0 }); R(X, y1 - 15, seg, 15, dk(c, .22), { coat: .3, k: 0 });
        if (i % 2 === 0) { const w = 104, gx = X + seg * .5 - w / 2, c2 = [T.green, T.blue, mix(T.red, T.earth, .3)][i / 2]; R(gx - 13, y0 + 3, 13, wallH - 3, T.white, { coat: .2 }); R(gx + w, y0 + 3, 13, wallH - 3, T.white, { coat: .2 }); // a gate, freshly painted
          for (const s of [0, 1]) { const X2 = gx + s * w / 2; R(X2, y0 + 9, w / 2, wallH - 9, c2, { coat: .5 }); line(rect(X2 + 1, y0 + 9, w / 2 - 2, wallH - 9), INK2, 2.2, { closed: 1, even: 1 }); const cx = X2 + w / 4, h3 = (wallH - 22) / 3; for (let j = 0; j < 3; j++) line([[cx, y0 + 15 + j * h3, 1], [cx + 11, y0 + 15 + (j + .5) * h3, 1], [cx, y0 + 15 + (j + 1) * h3, 1], [cx - 11, y0 + 15 + (j + .5) * h3, 1]], T.yellow, 2.4, { closed: 1, even: 1 }); }
        } else { for (const q of [.2, .8]) { const bx = X + seg * q; bush(bx, y1 - 20, 24, 24, i === 1 ? LEAF : dk(LEAF, .1), { hi: i === 1 ? mix(T.red, T.white, .3) : T.yellow, s: .9 }); } line([[X + seg * .32, y0 + wallH * .34], [X + seg * .68, y0 + wallH * .34]], dk(c, .22), 7, { even: 1 }); line([[X + seg * .32, y0 + wallH * .55], [X + seg * .68, y0 + wallH * .55]], dk(c, .22), 3, { even: 1 }); }
        line([[X, y0], [X, y1]], dk(c, .45), 2, { even: 1 }); });
      R(0, y0 - 3, TILE_W, 11, lt(T.earth, .2), { dir: 1, coat: .4, k: 0 }); for (const y of [y0 - 3, y0 + 8]) line([[0, y], [TILE_W, y]], INK2, 2, { even: 1 }); // the top of the wall
      R(0, y1 - 5, TILE_W, 17, lt(T.grey, .45), { dir: 1, coat: .5, k: 0 }); line([[0, y1 - 5], [TILE_W, y1 - 5]], INK2, 1.8, { even: 1 }); for (let X = 0; X < TILE_W; X += 75) line([[X, y1 - 4], [X - 5, y1 + 12]], dk(T.grey, .2), 1.3, { even: 1 }); kerb(0, TILE_W, y1 + 12, 11);
      R(0, y1 + 23, TILE_W, H - y1, ROAD, { dir: 1, bw: 14, coat: .8, k: 0 }); for (let i = 0; i < 60; i++) { const X = rr(0, TILE_W - 90), y = rr(y1 + 32, H); line([[X, y], [X + rr(30, 90), y + rr(-1, 1)]], rr(0, 1) < .5 ? dk(ROAD, .12) : lt(ROAD, .2), rr(1.4, 3)); }
      for (let X = 0; X < TILE_W; X += 125) R(X + 10, low + L.gap * .62, 70, 8, T.white, { dir: 1, coat: .4 });
    }, .5, true);
    dust.length = 0; for (let i = 0; i < 3; i++) dust.push(painted(150, 110, 1, 40 + i, () => { for (let j = 0; j < 30; j++) dab(28 + rr(0, 1) * 94, 27 + rr(0, 1) * 56, rr(18, 30), rr(13, 21), mix(DUST, j % 3 ? T.white : T.earth, rr(.05, j > 19 ? .45 : .28))); for (let j = 0; j < 3; j++) { const X = rr(34, 88), y = rr(30, 78); line([[X, y], [X + 14, y - 9], [X + 30, y - 3], [X + 24, y + 7], [X + 15, y + 2]], mix(DUST, T.earth, .16), 2.6); } }, .4));
  }
  /** One plank with its syllable on it. kind: 'plain' | 'step' (gold) | 'late' (bare wood) | 'miss' (grey) */
  function deck(text, w, kind) {
    w = Math.max(50, Math.round(w / 6) * 6); const id = `${text}|${w}|${kind}`; let c = sprites.get(id); if (c) return c; const h = 40, col = kind === 'step' ? mix('#ffd65c', T.white, .1) : kind === 'late' ? mix(T.yellow, T.grey, .7) : kind === 'miss' ? lt(T.grey, .25) : T.yellow;
    c = painted(w + 12, h + 12, k, 60 + (w % 7), () => { g.translate(6, 6); paint([[0, 0, 1], [w, 0, 1], [w - 3, h, 1], [3, h, 1]], col, { dir: 2, bw: 6 }); paint([[2, h - 8, 1], [w - 2, h - 8, 1], [w - 3, h, 1], [3, h, 1]], dk(col, .35), { coat: .2 }); line([[0, 0, 1], [w, 0, 1], [w - 3, h, 1], [3, h, 1]], INK2, 3, { closed: 1, even: 1 }); }, .4);
    if (text) { const y = c.getContext('2d'); y.setTransform(k, 0, 0, k, 0, 0); y.font = '700 27px Andika'; y.textAlign = 'center'; y.fillStyle = kind === 'miss' ? T.red : INK2; y.fillText(text, (w + 12) / 2, 34, w - 8); }
    if (sprites.size > 160) sprites.delete(sprites.keys().next().value); sprites.set(id, c); return c;
  }
  function picture(img, name, seen) {
    const s = Math.round(L.gap - 16), id = 'p|' + name; let c = sprites.get(id); if (!c && img?.complete && img.naturalWidth) { c = painted(s + 12, s + 12, k, 77, () => { g.translate(6, 6); R(0, 0, s, s, '#f6f0e0', { coat: .1 }); g.drawImage(img, 5, 5, s - 10, s - 10); line(rect(0, 0, s, s), INK2, 3, { closed: 1, even: 1 }); }, 0); sprites.set(id, c); } return c && [c, s];
  }
  const puff = (n, X, Y, o = {}) => { for (let i = 0; i < n; i++) bits.push({ x: X + rr(-8, 8), y: Y + rr(-4, 2), vx: (o.vx ?? -60) + rr(-60, 40), vy: -rr(10, o.up ?? 70), r: rr(3, o.r ?? 9), t: 0, life: rr(.25, .55), col: o.col ?? mix(DUST, T.white, rr(.1, .5)), g: o.g ?? 0 }); };
  const S = {
    get L() { return L; }, layout,
    move(lane, prev) { squash = lane > prev ? .85 : -.55; puff(4, L.x - 6, L.y(prev), { up: 40 }); },
    land(d) { squash = -1; puff(9, L.x, L.y(d.lane)); for (let i = 0; i < 9; i++) bits.push({ x: L.x + rr(-14, 24), y: L.y(d.lane) - 4, vx: rr(-150, 90), vy: -rr(90, 210), r: rr(2, 4), t: 0, life: rr(.35, .6), col: rr(0, 1) < .5 ? T.yellow : T.white, g: 520 }); },
    /** A given plank: the runner sees to it, so no fuss is made. */
    given(d) { squash = -.7; puff(4, L.x, L.y(d.lane)); },
    late(d) { squash = -.5; puff(5, L.x, L.y(d.lane)); },
    /** Two or three words at the runner's back, where the eyes are and the road is already behind: they go where the runner goes. */
    bubble(text) { said = { text, t: 0 }; },
    /** A new run: nothing of the last one, or of the title's, is left on the road. */
    reset() { cloth.length = bits.length = 0; said = null; },
    miss() { shake = calm() ? 0 : 1; roll = 1; puff(12, L.x + 8, L.y(0), { r: 12 }); },
    joy() { joy = 1; },
    draw(run, dt, info) {
      clock += dt * 1000; const pace = run.speed, px = L.px * pace, moved = px * dt * run.rate; S.dist = (S.dist ?? 0) + moved;
      const h = run.height, y = L.y(h), X = L.x; shake = Math.max(0, shake - dt * 4); squash += (0 - squash) * Math.min(1, dt * 13); roll = Math.max(0, roll - dt * 1.9); joy = Math.max(0, joy - dt * 1.6);
      x.setTransform(k, 0, 0, k, 0, 0); x.save(); if (shake) x.translate(Math.sin(clock / 14) * 3.5 * shake, Math.cos(clock / 11) * 2.5 * shake);
      x.drawImage(A.sky, -6, -6, W + 12, A.sky.height + 12);
      const fo = -(S.dist * .3) % FAR_W; for (let o = fo; o < W; o += FAR_W) x.drawImage(A.far, o, L.y(1) - 148, FAR_W, 150);
      const no = -S.dist % TILE_W; for (let o = no; o < W; o += TILE_W) x.drawImage(A.near, o, A.y0, TILE_W + .6, H - A.y0 + 6);
      // the cloth
      cloth.push({ d: S.dist, y }); while (cloth.length > 2 && S.dist - cloth[1].d > X + 30) cloth.shift();
      if (cloth.length > 2) { const print = clothFor(run.streak); const lay = () => { x.beginPath(); cloth.forEach((c, i) => { const cx = X - (S.dist - c.d), cy = c.y + 3 + Math.sin(c.d / 23 + clock / 260) * 1.6; i ? x.lineTo(cx, cy) : x.moveTo(cx, cy); }); }; x.lineJoin = 'round'; x.lineCap = 'butt'; x.strokeStyle = INK2; x.lineWidth = 17; lay(); x.stroke();
        if (print === 'plain') x.strokeStyle = T.blue; else { const p = x.createPattern(tileCanvas(print), 'repeat'); p.setTransform(new DOMMatrix([.4, 0, 0, .4, -S.dist, 0])); x.strokeStyle = p; } x.lineWidth = 12; lay(); x.stroke(); }
      // the ground of each word. A plank level with the runner's head is drawn after the runner, or it would be hidden just when it is wanted
      const onTop = []; const plank = (d, dx, w) => { const lift = d.state === 'step' ? Math.max(0, 1 - (run.t - d.doneAt) * 6) * 6 : d.state === 'miss' ? Math.min(26, (run.t - d.doneAt) * 90) : 0, c = deck(info.text(d) ? d.it.word.syl[d.i].text : '', w, d.state === 'ahead' ? 'plain' : d.state); x.save(); x.translate(dx - 2, L.y(d.lane) - 5 + lift); if (d.state === 'miss') { x.translate(w / 2, 20); x.rotate(.09); x.translate(-w / 2, -20); } x.drawImage(c, 0, 0, w + 12, 52); x.restore(); };
      for (const it of run.items) {
        for (const d of it.decks) { const dx = X + (d.at - run.t) * px, w = it.beat * px - 9; if (dx > W + 60 || dx + w < -40) continue;
          if (d.clear) { if (d.lane > h + .5 && d.state !== 'miss' && !d.dusty) onTop.push([d, dx, w]); else plank(d, dx, w); }
          // a missed plank keeps a line to where the runner was: how far, and which way
          if (d.state === 'miss' && d.her !== d.lane) { const ax = dx + w * .5, y0 = L.y(d.her) - 6, y1 = L.y(d.lane) + (d.her > d.lane ? -4 : 42), s2 = Math.sign(y1 - y0); x.strokeStyle = T.red; x.lineWidth = 4; x.setLineDash([9, 6]); x.beginPath(); x.moveTo(ax, y0); x.lineTo(ax, y1 - 8 * s2); x.stroke(); x.setLineDash([]); x.beginPath(); x.moveTo(ax - 9, y1 - 11 * s2); x.lineTo(ax, y1); x.lineTo(ax + 9, y1 - 11 * s2); x.stroke(); }
          if (!d.dusty) continue; const all = d.clear ? (run.t - d.clearAt) / .2 : 0; if (all >= 1) continue;
          for (const l of [1, 0, -1]) { if (!d.open.includes(l)) continue; const out = all; const c = dust[(d.i + l + 4) % 3], hh = L.gap * 1.22; x.save(); x.globalAlpha = 1 - out; x.translate(dx + w / 2 + out * 40, L.y(l) + 6 + Math.sin(clock / 330 + d.i * 2 + l) * 3 - out * 26); x.scale(1 + out * .5, 1 + out * .35); x.drawImage(c, -w * .5, -hh / 2, w, hh); x.restore(); } }
        const e = it.decks.at(-1); if (e.at + it.beat * 1.12 < run.t - 3) continue; const px2 = X + (e.at - run.t + it.beat * 1.12) * px; // its picture hangs on the wall at the end of the word
        if (px2 < W + 60 && px2 > -90) { const got = px2 < X + 20, p = picture(info.img(it.word), it.word.id); if (got && !it.got) { it.got = true; if (!it.missed) for (let i = 0; i < 14; i++) bits.push({ x: X + 26 + rr(-24, 24), y: L.y(1) + 9 + rr(0, p?.[1] ?? 60), vx: rr(-120, 160), vy: -rr(60, 240), r: rr(2, 5), t: 0, life: rr(.4, .7), col: [T.yellow, T.white, T.red][i % 3], g: 480 }); } if (p && (!got || it.missed)) x.drawImage(p[0], px2 - 6, L.y(1) + 3, p[1] + 12, p[1] + 12); }
      }
      if (run.finishAt) { const fx = X + (run.finishAt - run.t) * L.px * (run.home ? 0 : pace) - (run.home ? S.dist - S.homeAt : 0); if (!run.home) S.homeAt = S.dist; if (fx < W + 80 && fx > -140) { const top = L.y(1) - L.girl * 1.12, foot = L.y(-1) + 46; for (const o of [-46, 46]) { x.fillStyle = INK2; x.fillRect(fx + o - 5, top, 10, foot - top); x.fillStyle = T.white; for (let y2 = top + 4; y2 < foot - 14; y2 += 28) x.fillRect(fx + o - 3, y2, 6, 14); } const p = x.createPattern(tileCanvas('adire'), 'repeat'); p.setTransform(new DOMMatrix([.6, 0, 0, .6, fx, top])); x.fillStyle = INK2; x.fillRect(fx - 60, top - 6, 120, 38); x.fillStyle = p; x.fillRect(fx - 57, top - 3, 114, 32); } }
      // the runner
      kid.t.p.ph += dt * run.rate * (10.5 + 5 * pace); const p = kid.t.p; if (!!run.home !== S.cheer) { S.cheer = !!run.home; if (run.home) { kid.pose('cheer', 200); kid.joints({ run: 0 }, 200); } else { kid.t = actor('natural', { facing: 'right', pose: 'run', face: 'smile' }).t; } } const air = Math.max(0, 1 - (run.t - run.moved) / .22), up = run.want > run.prev; if (!run.home) p.lean = -9 - 7 * run.flow - (air && !up ? 14 * air : 0); if (!run.home) p.hr = run.want === 1 ? 6 : run.want === -1 ? -4 : 0;
      kid.L.blink = 0; kid.t.step(run.home ? dt * 1000 : 0); if (run.home && !calm() && bits.length < 60) bits.push({ x: X + rr(-60, 110), y: L.y(1) - rr(20, 110), vx: rr(-40, 40), vy: rr(-60, 20), r: rr(3, 5), t: 0, life: rr(.7, 1.1), col: [T.yellow, T.white, T.red, T.blue][bits.length % 4], g: 260 }); kid.L.a = Math.sin(clock / 90) * 2;
      const s = L.girl / tall, sx = 1 - squash * .16, sy = 1 + squash * .2;
      x.save(); x.globalAlpha = .28; x.fillStyle = INK2; x.beginPath(); x.ellipse(X, y + 2, 25 * (1 - air * .3), 5, 0, 0, 7); x.fill(); x.restore();
      x.save(); x.translate(X, y + 1); x.rotate(roll > 0 ? Math.sin(roll * 9) * .2 * roll + .12 * roll : -joy * 0); x.scale(s * sx, s * sy); paintFrame(x, kid.items(), Math.min(1.6, Math.ceil(s * k * 1.15 * 10) / 10)); x.restore();
      for (const q of onTop) plank(...q);
      if (said && (said.t += dt) < 1.5) { x.font = '700 16px Andika'; const w = x.measureText(said.text).width + 12, bx = Math.max(3, X - 24 - w), by = y - L.girl * .62; x.fillStyle = '#ece4d0'; x.strokeStyle = T.red; x.lineWidth = 2.5; x.beginPath(); x.roundRect(bx, by, w, 27, 6); x.fill(); x.stroke(); x.fillStyle = T.red; x.textAlign = 'left'; x.fillText(said.text, bx + 6, by + 19); }
      for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += dt; if (b.t > b.life) { bits.splice(i, 1); continue; } b.vy += b.g * dt; b.x += b.vx * dt - moved * .4; b.y += b.vy * dt; x.globalAlpha = 1 - b.t / b.life; x.fillStyle = b.col; x.beginPath(); x.arc(b.x, b.y, b.g ? b.r : b.r * (1 + b.t * 2), 0, 7); x.fill(); } x.globalAlpha = 1;
      if (run.flow > .45 && !calm()) { x.strokeStyle = 'rgba(246,240,224,.55)'; x.lineWidth = 2.5; x.beginPath(); for (let i = 0; i < 5; i++) { const q = (S.dist * 2.1 + i * 397) % (W + 260), ly = L.y(1) - 30 + ((i * 71) % (L.gap * 2 + 60)); x.moveTo(W + 60 - q, ly); x.lineTo(W + 60 - q + 70 * run.flow, ly); } x.stroke(); }
      x.restore();
    },
  };
  return S;
}
