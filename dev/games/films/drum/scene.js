// Draws the film at any moment t. Nothing is remembered from one frame to the next, so the bar can be dragged either way. The painted parts are
// the plain scripts in paint/; their names (put, on, cel, CAST, drawPerson, …) are globals.
const S = { W: 0, H: 0, k: 1, ox: 0, oy: 0 }, DPR = Math.min(2, devicePixelRatio || 1), CAM = { drum: [142, 268, 1.42], two: [180, 190, 1], play: [160, 185, 1.12], close: [180, 236, 1.12] };
let cv, back, pics, film;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, ramp = (t, a, d) => ease((t - a) / d), over = (x) => { x = clamp(x); return 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2; }, lerp = (a, b, u) => a + (b - a) * u;
export function setup(canvas, f, images) { cv = canvas; film = f; pics = images; }
export function layout() {
  const { width: W, height: H } = cv.getBoundingClientRect(); if (!W || (S.W === W && S.H === H)) return; S.W = W; S.H = H; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); const k = S.k = Math.min(W / 360, H / 380); S.ox = (W - 360 * k) / 2; S.oy = H - 380 * k;
  X0 = -S.ox / k - 2; X1 = 360 + S.ox / k + 2; Y0 = -S.oy / k - 2; PX = Math.max(1, k * DPR); CELS.clear(); WAITING.clear(); for (const w of ['kid', 'drummer']) castCels(w); boardCels();
  back = document.createElement('canvas'); back.width = Math.ceil((X1 - X0) * PX); back.height = Math.ceil((430 - Y0) * PX); const keep = g; use(back.getContext('2d', { willReadFrequently: true })); g.setTransform(PX, 0, 0, PX, -X0 * PX, -Y0 * PX); reseed(4171); paintHall(); g.setTransform(1, 0, 0, 1, 0, 0); roughen(back, .8, 4242, 1, 1); g = keep;
}
const shotAt = (t) => film.shots.find((s) => t < s.b) ?? film.shots.at(-1);
function camera(t) {
  const s = shotAt(t), i = film.shots.indexOf(s), to = CAM[s.cam], was = CAM[film.shots[Math.max(0, i - 1)].cam], u = ramp(t, s.a, .5), [cx, cy, z] = to.map((v, j) => lerp(was[j], v, u));
  const m = 1 - 1 / z, y0 = Y0 + (190 - Y0) / z, y1 = 430 - 190 / z; return [clamp(cx, 180 - (180 - X0) * m, 180 + (X1 - 180) * m), Math.max(Math.min(190, y0), Math.min(y1, cy)), z];
}
/** The cords: 0 loose, 1 squeezed. They move just before a stroke, as the arm does, and follow the pitch while it sounds. */
function cords(t) {
  let v = .5; for (const s of film.strokes) { const f = (q) => clamp(.5 + s.semis(q) / 10, -.08, 1.08); if (t < s.at - .12) return v; if (t < s.at) return lerp(v, f(0), ramp(t, s.at - .12, .12)); v = f(Math.min(t - s.at, s.dur)); if (t > s.at + s.dur) v = lerp(v, .5, ramp(t, s.at + s.dur + .15, .4)); } return v;
}
/** The striking hand: 0 raised, 1 on the skin; and how much the skin still rings. */
function hit(t) { let arm = 0, ring = 0; for (const s of film.strokes) { const d = t - s.at; if (d > -.1 && d <= 0) arm = Math.max(arm, ((d + .1) / .1) ** 2); if (d > 0) { arm = Math.max(arm, 1 - ease(d / .17)); ring = Math.max(ring, Math.exp(-d / .11)); } } return [arm, ring]; }
const talking = (t) => film.cues.some((c) => c.url && t > c.at + .03 && t < c.end - .1), blink = (t, p, o) => ((t + o) % p) < .11 ? 1 : 0;

export function draw(t, { still = false } = {}) {
  use(cv.getContext('2d')); const k = S.k * DPR, s = shotAt(t), [cx, cy, z] = camera(still ? s.b - .001 : t), c = k * z, move = still ? 0 : 1; g.setTransform(1, 0, 0, 1, 0, 0);
  g.setTransform(c, 0, 0, c, S.ox * DPR + (180 - cx * z) * k, S.oy * DPR + (190 - cy * z) * k); g.drawImage(back, X0, Y0, X1 - X0, 430 - Y0);
  // the drummer
  const q = cords(t), [arm, ring] = hit(t), busy = film.strokes.some((x) => t > x.at - .3 && t < x.at + x.dur + .2), happy = s.right || s.close || s.name.startsWith('both'), sway = Math.sin(t * 1.9) * 1.2 * move;
  const base = { ...standing('drummer'), x: 112, y: 346, s: .53, legs: 0, lean: sway * .8 - arm * 1.5, hr: 2 + sway + arm * 4, eN: happy ? 'happy' : 'open', eF: happy ? 'happy' : 'open', mouth: happy ? 'beam' : 'smile', gx: busy ? -.2 : -.7, gy: busy ? .9 : .1, brN: 0, brF: 0,
    nx: lerp(26, 10, q), ny: lerp(104, 138, q), hN: 'flat', rN: lerp(150, 172, q), bendN: -1, fx: lerp(-152, -146, arm), fy: lerp(66, 112, arm), hF: 'fist', hold: 'stick', holdR: lerp(-8, 24, arm), rF: 40, bend: 1, mid: () => drawDrum(-14, 158, clamp(q, 0, 1.05), ring * move, t) };
  drawPerson('drummer', base, { a: 0, blink: blink(t, 3.7, .4), breath: 0, say: '' }, -1);
  // the child
  const say = talking(t), glad = s.right || s.close || s.name === 'drum other', wait = s.wait, hop = s.right ? Math.abs(Math.sin(clamp((t - s.a - .9) / .5) * Math.PI)) * 16 * move : 0;
  drawPerson('kid', { ...standing('kid'), x: 276, y: 318, s: .64, up: hop, hr: (say ? 3 * Math.sin(t * 7) * move : 0) + (busy ? -5 : 3) + (wait ? 6 : 0), lean: busy ? -4 : 0, mouth: glad ? 'beam' : wait ? 'press' : 'smile', eN: glad && !say ? 'happy' : say ? 'wide' : 'open', eF: glad && !say ? 'happy' : say ? 'wide' : 'open', gx: wait ? .1 : -.8, gy: busy ? .7 : wait ? -.9 : 0, bN: say ? 3 : 0, bF: say ? 3 : 0,
    ...(say || s.right ? { fx: -74, fy: 58, hF: 'up' } : wait ? { fx: -28, fy: 8, hF: 'fist', rF: -100 } : {}) }, { a: Math.sin(t * 2.1) * 3 * move, blink: blink(t, 4.3, 2), breath: 0, say: say ? ['oh', 'press', 'oh', 'calm'][Math.floor(t * 8) % 4] : '' });
  // the board, hung in front of the camera
  g.setTransform(k, 0, 0, k, S.ox * DPR, S.oy * DPR); board(t, s, still); g.setTransform(1, 0, 0, 1, 0, 0);
}
const LINES = { high: 66, mid: 97, low: 128 }, YOF = (semis) => LINES.mid - semis / 5 * 31;
function board(t, s, still) {
  const list = film.shots, first = list.find((x) => x.word), last = list.at(-1), down = still ? (s.word || s.pair ? 1 : 0) : over((t - first.a) / .5) * (1 - ramp(t, last.a, .4)); if (down <= .01) return;
  g.save(); g.translate(0, (down - 1) * 200 + (S.oy ? -Math.min(40, S.oy / S.k / 3) : 0)); put('board');
  const age = still ? 9 : t - s.a, tune = !s.pair || s.right;
  if (s.pair && !s.right) s.pair.forEach((w, i) => { const u = s.name === 'pictures' ? over((age - i * .15) / .4) : 1; card(w, 112 + i * 136, 84, 1.12 * u, s.wait ? Math.sin(t * 3 + i * 2.2) * 2 * !still : 0); });
  if (s.right) { const u = ramp(t, s.a + .1, .4); if (u < 1 && !still) card(s.pair[0], 112, 84 + u * 160, 1.12 * (1 - u * .4), 0, 1 - u); card(s.word, still ? 64 : lerp(248, 64, u), 84, still ? .92 : lerp(1.12, .92, u), 0); } else if (tune && s.word) { if (s.bare) on(64, 84, Math.sin(t * 3) * 3 * !still, .95, .95, () => put('drumpic')); else card(s.word, 64, 84, .92, 0); }
  if (tune && s.word) line3(t, s, still); g.restore();
}
function card(w, x, y, k, r, a = 1) { g.globalAlpha = a; on(x, y, r, Math.max(.01, k), Math.max(.01, k), () => { put('card'); const im = pics.get(w.id); g.drawImage(im, -45, -45, 90, 90); }); g.globalAlpha = 1; }
/** Three heights, the tune along them, and each syllable standing at its own. */
function line3(t, s, still) {
  const w = s.word, n = w.curves.length, x0 = 122, x1 = 342, dx = (x1 - x0) / n, { times, ends } = s.line, big = n > 4 ? 21 : 29, tt = still ? 1e9 : t; g.lineCap = 'round';
  g.strokeStyle = mix(T.grey, T.black, .12); g.lineWidth = 2; g.setLineDash([1, 7]); for (const y of Object.values(LINES)) { g.beginPath(); g.moveTo(x0 + 2, y); g.lineTo(x1 - 4, y); g.stroke(); } g.setLineDash([]);
  for (const [col, lw] of [[INKC, 10], [T.red, 6]]) w.curves.forEach((f, i) => { const u = clamp((tt - times[i]) / (ends[i] - times[i])); if (u <= 0) return; g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); for (let j = 0; j <= 14; j++) { const v = j / 14 * u, x = x0 + dx * (i + .14 + v * .72), y = YOF(f(v)); j ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); });
  const hits = s.drum && !s.bare ? s.drum.times : s.pop; w.curves.forEach((f, i) => {
    if (tt < times[i]) return; const x = x0 + dx * (i + .5), y = YOF(f(.5)), h = hits ? hits[i] : times[i], d = t - h, pop = d > 0 && !still ? Math.exp(-d / .16) : 0, lit = hits && d > 0 && d < (i + 1 < n ? hits[i + 1] - h : .5) && !still;
    if (lit && s.drum) { g.strokeStyle = T.yellow; g.lineWidth = 7 * pop + 1; g.beginPath(); g.ellipse(x, y, 12 + d * 60, 8 + d * 34, 0, 0, 7); g.stroke(); }
    if (s.bare) { dab(x, y, 7 + pop * 5, 7 + pop * 5, T.yellow); return; }
    const k = 1 + pop * .28; g.save(); g.translate(x, y - (n > 4 ? 13 : 16)); g.scale(k, k); g.font = `700 ${big}px Andika`; g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = mix(T.white, T.yellow, .08); g.lineWidth = 5; g.strokeText(w.tune.syl[i][0], 0, 0); g.fillStyle = lit ? T.red : INKC; g.fillText(w.tune.syl[i][0], 0, 0); g.restore();
  });
}
export { shotAt };
