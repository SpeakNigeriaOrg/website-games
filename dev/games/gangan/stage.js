// The night village: everything Gángan draws. app.js owns the rules and sets `S`; this file only paints it.
export const TONES = ['high', 'mid', 'low'], COL = { high: '#ffd45c', mid: '#ff7f66', low: '#7fa8ff' };
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k;
const hash = (n) => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); };

export function createStage(canvas) {
  const g = canvas.getContext('2d'); let W = 0, H = 0, L = {}, back = null;
  const parts = [], rings = [];
  const S = { t: 0, lantern: null, choices: [], hung: [], total: 6, stars: [], ribbon: null, tension: 0.5, tensionTo: 0.5, tv: 0, head: 0, press: null, help: 2, pulse: null, joy: 0, beat: 0, turn: 'listen', dance: false, mine: null, mic: 'off', loud: 0 };

  function layout() {
    const dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; canvas.width = W * dpr; canvas.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const wide = W > H;
    L = wide ? { wide, sky: [0.38 * W, 0.94 * W, 0.17 * H, 0.45 * H], lan: [0.19 * W, 0.36 * H, 0.36 * H], drum: [0.55 * H, H - 6], rope: 0.045 * H, hung: Math.min(0.13 * H, W * 0.07) }
      : { wide, sky: [0.13 * W, 0.87 * W, 0.185 * H, 0.335 * H], lan: [0.5 * W, 0.475 * H, Math.min(0.34 * W, 0.17 * H)], drum: [0.625 * H, H - 8], rope: 0.035 * H, hung: Math.min(0.13 * W, 0.075 * H) };
    if (S.left) { if (wide) { L.sky = [L.sky[0], L.sky[1], .335 * H, .505 * H]; L.hung *= .72; L.rope *= .5; } else { L.sky = [L.sky[0], L.sky[1], .25 * H, .36 * H]; L.lan = [L.lan[0], .492 * H, L.lan[2] * .92]; L.hung *= .74; L.rope *= .55; } } // a trail writes the word over the stars
    paintBack();
  }
  const starXY = (i, n, tone) => { const [x0, x1, y0, y1] = L.sky, step = Math.min((x1 - x0) / n, 0.24 * Math.min(W, 700)); return [(x0 + x1) / 2 + (i - (n - 1) / 2) * step, tone === 'high' ? y0 : tone === 'low' ? y1 : (y0 + y1) / 2]; };
  const bandOf = (y) => { const [a, b] = L.drum, k = clamp((y - a) / (b - a), 0, 0.999); return TONES[Math.floor(k * 3)]; };
  const bandY = (tone) => mix(L.drum[0], L.drum[1], (TONES.indexOf(tone) + 0.5) / 3);
  const choiceBox = (i, n) => { const s = L.wide ? Math.min(0.36 * H, W / (n + 0.8)) : Math.min(0.42 * W, 0.24 * H, (W - 30) / Math.min(n, 2) - 14);
    if (L.wide) return [W / 2 + (i - (n - 1) / 2) * s * 1.22, 0.41 * H, s];
    const q = n < 3 ? s : Math.min(s, 0.205 * H); return n < 3 ? [W / 2 + (i - 0.5 * (n - 1)) * s * 1.12, 0.34 * H, s] : [W / 2 + (i === 2 ? 0 : (i - 0.5) * q * 1.25), (i === 2 ? 0.485 : 0.26) * H, q]; };

  function paintBack() {
    back = document.createElement('canvas'); back.width = W; back.height = H; const b = back.getContext('2d'), hz = 0.6 * H;
    const k = b.createLinearGradient(0, 0, 0, hz); k.addColorStop(0, '#0f1033'); k.addColorStop(0.55, '#2b1f5c'); k.addColorStop(0.86, '#7a3b6e'); k.addColorStop(1, '#e07a5f'); b.fillStyle = k; b.fillRect(0, 0, W, hz + 2);
    const mx = (L.wide ? 0.95 : 0.88) * W, my = (L.wide ? 0.34 : 0.255) * H, r = 0.055 * Math.min(W, H) + 10, m = b.createRadialGradient(mx, my, r * 0.8, mx, my, r * 4); m.addColorStop(0, 'rgba(255,241,200,.3)'); m.addColorStop(.3, 'rgba(255,241,200,.11)'); m.addColorStop(.65, 'rgba(255,241,200,.03)'); m.addColorStop(1, 'rgba(255,241,200,0)'); b.fillStyle = m; b.fillRect(0, 0, W, hz);
    b.fillStyle = '#fff1c8'; b.beginPath(); b.arc(mx, my, r, 0, TAU); b.fill(); b.fillStyle = 'rgba(214,180,130,.35)'; for (const [x, y, q] of [[-.3, -.2, .22], [.25, .2, .3], [.1, -.45, .13]]) { b.beginPath(); b.arc(mx + x * r, my + y * r, q * r, 0, TAU); b.fill(); }
    // far hills, then roofs with lit doors, then palms: all shapes against the last light
    b.fillStyle = '#4a2a5e'; b.beginPath(); b.moveTo(0, hz); for (let x = 0; x <= W; x += 8) b.lineTo(x, hz - H * (0.045 + 0.022 * Math.sin(x / W * 7 + 1) + 0.012 * Math.sin(x / W * 17))); b.lineTo(W, hz); b.fill();
    const u = Math.min(W, H) * 0.1, n = Math.ceil(W / (u * 1.7));
    for (let i = 0; i < n; i++) { const x = (i + 0.2 + hash(i) * 0.4) * u * 1.7, s = u * (0.8 + hash(i + 9) * 0.45);
      b.fillStyle = '#241640'; b.fillRect(x - s * .5, hz - s * .62, s, s * .66); b.beginPath(); b.moveTo(x - s * .74, hz - s * .56); b.lineTo(x, hz - s * 1.22); b.lineTo(x + s * .74, hz - s * .56); b.fill();
      b.fillStyle = '#ffb347'; b.globalAlpha = .9; b.beginPath(); b.roundRect(x - s * .13, hz - s * .38, s * .26, s * .4, [s * .13, s * .13, 0, 0]); b.fill(); b.globalAlpha = 1; }
    for (const [x, s] of [[.05, 1.5], [.93, 1.75], [.7, 1.05]]) { const px = x * W, h = u * 2 * s; b.strokeStyle = '#1b1033'; b.lineCap = 'round'; b.lineWidth = u * .12 * s; b.beginPath(); b.moveTo(px, hz + 4); b.quadraticCurveTo(px - u * .3, hz - h * .5, px + u * .1, hz - h); b.stroke(); b.fillStyle = '#1b1033';
      for (let a = 0; a < 7; a++) { b.save(); b.translate(px + u * .1, hz - h); b.rotate(-2.95 + a * .47); b.beginPath(); b.moveTo(0, 0); b.quadraticCurveTo(u * .5 * s, -u * .28 * s, u * .92 * s, u * .2 * s); b.quadraticCurveTo(u * .45 * s, u * .02, 0, 0); b.fill(); b.restore(); } }
    const f = b.createLinearGradient(0, hz, 0, H); f.addColorStop(0, '#5a2b3f'); f.addColorStop(.25, '#3a1d3a'); f.addColorStop(1, '#1b1033'); b.fillStyle = f; b.fillRect(0, hz, W, H - hz);
  }

  /** A paper lantern with a word's picture on it. lit 0..1; the paper glows from inside. */
  function lantern(x, y, s, img, lit, { sway = 0, shut = false, ring = null, a = 1 } = {}) {
    g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(sway);
    if (lit > 0) { const r = g.createRadialGradient(0, 0, s * .3, 0, 0, s * 1.25); r.addColorStop(0, `rgba(255,196,92,${.55 * lit})`); r.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = r; g.fillRect(-s * 1.3, -s * 1.3, s * 2.6, s * 2.6); }
    const w = s * .5, h = s * .5; g.fillStyle = '#5b2a1c'; g.beginPath(); g.roundRect(-w * .5, -h * 1.12, w, h * .2, 4); g.roundRect(-w * .5, h * .93, w, h * .2, 4); g.fill();
    const paper = new Path2D(); paper.moveTo(-w * .62, -h); paper.lineTo(w * .62, -h); paper.quadraticCurveTo(w * 1.12, 0, w * .62, h); paper.lineTo(-w * .62, h); paper.quadraticCurveTo(-w * 1.12, 0, -w * .62, -h); paper.closePath();
    g.fillStyle = lit > .02 ? `rgb(${mix(96, 255, lit)},${mix(82, 246, lit)},${mix(120, 222, lit)})` : '#605278'; g.fill(paper); g.save(); g.clip(paper);
    if (img && !shut) { g.globalAlpha = a * mix(.42, 1, lit); g.globalCompositeOperation = 'multiply'; const q = s * .8, k = Math.min(q / img.naturalWidth, q / img.naturalHeight); g.drawImage(img, -img.naturalWidth * k / 2, -img.naturalHeight * k / 2, img.naturalWidth * k, img.naturalHeight * k); g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; }
    g.strokeStyle = 'rgba(91,42,28,.16)'; g.lineWidth = Math.max(1, s * .008); for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(-w * 1.1, i * h * .36); g.quadraticCurveTo(0, i * h * .36 + s * .025, w * 1.1, i * h * .36); g.stroke(); }
    g.restore(); g.strokeStyle = ring || '#5b2a1c'; g.lineWidth = ring ? s * .035 : Math.max(1.5, s * .016); g.stroke(paper); g.restore();
  }

  const star = (x, y, r, fill, glow) => { if (glow) { const q = g.createRadialGradient(x, y, r * .3, x, y, r * 3.2); q.addColorStop(0, glow); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r * 3.3, y - r * 3.3, r * 6.6, r * 6.6); }
    g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, q = i % 2 ? r * .52 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.lineJoin = 'round'; if (fill) { g.fillStyle = fill; g.fill(); } };

  function sky(dt) {
    for (let i = 0; i < 60; i++) { const x = hash(i) * W, y = hash(i + 70) * .42 * H, tw = .35 + .45 * Math.sin(S.t * (1 + hash(i + 5) * 2) + i); g.fillStyle = `rgba(255,248,224,${clamp(tw)})`; g.fillRect(x, y, 1.6, 1.6); }
    // the string of lanterns
    const n = S.total, x0 = Math.max(W * .04, S.left ?? 0), x1 = W * .96, ry = (x) => { const k = (x - x0) / (x1 - x0); return L.rope + 4 * L.hung * .42 * k * (1 - k); };
    g.strokeStyle = 'rgba(255,226,180,.4)'; g.lineWidth = 1.5; g.beginPath(); for (let x = x0; x <= x1; x += 10) g.lineTo(x, ry(x)); g.stroke();
    for (let i = 0; i < n; i++) { const x = mix(x0, x1, (i + .5) / n), y = ry(x) + L.hung * .62, h = S.hung[i], sway = Math.sin(S.t * 1.3 + i) * .05 + (S.dance ? Math.sin(S.beat * Math.PI + i) * .16 : 0);
      if (h) lantern(x, y, L.hung * (1 + (h.pop || 0) * .5), h.img, 1, { sway }); else { g.fillStyle = 'rgba(255,226,180,.35)'; g.beginPath(); g.arc(x, ry(x) + 3, 3, 0, TAU); g.fill(); }
      if (h?.pop) h.pop = Math.max(0, h.pop - dt * 3); }
  }
  function melody(dt) {
    const n = S.stars.length; if (!n) return; const r = clamp(Math.min(W, H) * .045, 15, 30), [x0, x1, y0, y1] = L.sky;
    // three faint staves: the drum's three tones
    if (S.help > 0 || S.left) for (const t of TONES) { const y = starXY(0, 1, t)[1]; g.strokeStyle = COL[t]; g.globalAlpha = S.left ? .34 : .13 * S.help; g.lineWidth = 2; g.setLineDash([3, 11]); g.lineCap = 'round'; g.beginPath(); g.moveTo(x0 - 10, y); g.lineTo(x1 + 10, y); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
    if (S.ribbon) { // the teacher's voice: its real pitch, drawn as it is spoken, then fading to a trace
      const R = S.ribbon; g.lineCap = 'round'; g.lineJoin = 'round'; for (const [w, a] of [[r * .9, .14], [r * .3, .6]]) { g.strokeStyle = `rgba(255,240,205,${a * R.a})`; g.lineWidth = w; g.globalAlpha = 1; let pen = false; g.beginPath(); for (const p of R.pts) { if (p[2] > R.head) break; if (p[0] == null) { pen = false; continue; } pen ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); pen = true; } g.stroke(); } }
    if (S.mine) { // the child's own voice, over the teacher's
      for (const [w, a] of [[r * 1.1, .2], [r * .38, 1]]) { g.strokeStyle = `rgba(125,240,200,${a * S.mine.a})`; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; let pen = false; g.beginPath(); for (const p of S.mine.pts) { if (!p) { pen = false; continue; } pen ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); pen = true; } g.stroke(); }
      const e = S.mine.pts.at(-1); if (e) star(e[0], e[1], r * .5, '#d8fff0', 'rgba(125,240,200,.8)');
    }
    S.stars.forEach((s, i) => { const [x, y0_] = starXY(i, n, s.tone); s.shown = mix(s.shown ?? 0, s.lit || s.show ? 1 : 0, 1 - Math.exp(-dt * 9)); s.shake = Math.max(0, (s.shake || 0) - dt * 2.4); s.pop = Math.max(0, (s.pop || 0) - dt * 2.8);
      // a hidden star waits on the middle line: it says how many, never how high
      const mid = (y0 + y1) / 2, y = mix(mid, y0_, s.shown), sx = x + Math.sin(S.t * 46) * s.shake * 9, next = S.turn === 'play' && i === S.at;
      if (s.lit) star(sx, y, r * (1.05 + s.pop * .7), COL[s.tone], COL[s.tone] + '99');
      else if (!S.left || s.shown > .5) { /* on a trail a height that is not shown is not drawn at another one */ g.globalAlpha = next ? 1 : .55; star(sx, y, r * (next ? 1 + .1 * Math.sin(S.t * 6) : .86), 'rgba(20,18,46,.6)'); g.strokeStyle = s.shown > .5 && S.help > 1 ? COL[s.tone] : '#ffe9c4'; g.lineWidth = next ? 3.5 : 2; g.stroke(); g.globalAlpha = 1; }
      if (s.miss) { s.miss.a -= dt * .9; if (s.miss.a <= 0) s.miss = null; else { const my = starXY(i, n, s.miss.tone)[1]; g.globalAlpha = clamp(s.miss.a); star(x, my, r * .6, COL[s.miss.tone]); g.strokeStyle = COL[s.miss.tone]; g.lineWidth = 2; g.setLineDash([2, 6]); g.beginPath(); g.moveTo(x, my); g.lineTo(x, y); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; } } });
  }
  function drum(dt) {
    const [a, b] = L.drum, zh = b - a, cx = W / 2, cy = (a + b) / 2, w = Math.min(W * .72, zh * 1.5), R = Math.min(zh * .4, w * .36);
    S.tv += ((S.tensionTo - S.tension) * 420 - S.tv * 26) * dt; S.tension += S.tv * dt; S.head = Math.max(0, S.head - dt * 3.2);
    const on = S.turn === 'play' || S.dance;
    TONES.forEach((t, i) => { const y = mix(a, b, i / 3), h = zh / 3, p = S.press?.tone === t ? 1 : 0, q = S.pulse === t ? .5 + .5 * Math.sin(S.t * 7) : 0; g.globalAlpha = (on ? .13 : .05) + p * .3 + q * .3; g.fillStyle = COL[t]; g.beginPath(); g.roundRect(8, y + 3, W - 16, h - 6, 20); g.fill(); g.globalAlpha = on ? .95 : .3; for (const x of [W - 30, ...(L.wide ? [100] : [30])]) if (!((x === 30 || (x === W - 30 && S.mic !== 'none')) && t === 'low')) star(x, y + h / 2, 14 + 4 * p, COL[t]); g.globalAlpha = 1; });
    g.save(); g.translate(cx, cy + S.head * 3); const s = clamp(S.tension, -.1, 1.15), waist = R * mix(.62, .27, s), hw = w / 2 - R * .34, sq = 1 - .05 * s;
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(0, R * 1.12, w * .5, R * .16, 0, 0, TAU); g.fill(); g.scale(sq, 1);
    // the wooden hourglass inside, then the cords drawn in by the squeeze
    const wood = g.createLinearGradient(0, -R, 0, R); wood.addColorStop(0, '#b0643a'); wood.addColorStop(.5, '#7d3f22'); wood.addColorStop(1, '#4c2414'); g.fillStyle = wood; g.beginPath(); g.moveTo(-hw, -R * .9); g.bezierCurveTo(-hw * .3, -R * .8, -hw * .3, -R * .24, 0, -R * .24); g.bezierCurveTo(hw * .3, -R * .24, hw * .3, -R * .8, hw, -R * .9); g.lineTo(hw, R * .9); g.bezierCurveTo(hw * .3, R * .8, hw * .3, R * .24, 0, R * .24); g.bezierCurveTo(-hw * .3, R * .24, -hw * .3, R * .8, -hw, R * .9); g.fill();
    for (let i = 0; i <= 12; i++) { const k = Math.cos(i / 12 * Math.PI), f = Math.abs(k), y = k * R * .95, m = k * waist * 1.25; g.strokeStyle = i % 2 ? '#f1d9a8' : '#d9b777'; g.globalAlpha = .55 + .45 * (1 - f * .4); g.lineWidth = Math.max(2, R * .035); g.beginPath(); g.moveTo(-hw, y); g.quadraticCurveTo(0, 2 * m - y + Math.sin(S.t * 90 + i) * S.head * 2.5, hw, y); g.stroke(); } g.globalAlpha = 1;
    g.fillStyle = '#c0392b'; g.beginPath(); g.roundRect(-w * .035, -waist * 1.32, w * .07, waist * 2.64, w * .03); g.fill(); g.fillStyle = '#ffd45c'; g.fillRect(-w * .035, -waist * .16, w * .07, waist * .32);
    for (const d of [-1, 1]) { const x = d * hw, ex = R * .3; g.fillStyle = '#5b2a1c'; g.beginPath(); g.ellipse(x, 0, ex * 1.16, R * 1.05, 0, 0, TAU); g.fill(); const sk = g.createRadialGradient(x, -R * .2, 2, x, 0, R); sk.addColorStop(0, '#fff3d9'); sk.addColorStop(1, '#e3bd84'); g.fillStyle = sk; g.beginPath(); g.ellipse(x + d * ex * .12, 0, ex * (1 + (d > 0 ? S.head * .18 * Math.sin(S.t * 80) : 0)), R * .93, 0, 0, TAU); g.fill();
      for (let i = 0; i < 5; i++) { const y = -R * .8 + i * R * .4; g.fillStyle = '#ffd45c'; g.beginPath(); g.arc(x - d * ex * .95 * Math.sqrt(1 - (y / R / 1.05) ** 2), y, R * .05, 0, TAU); g.fill(); } }
    // the curved stick swings to the near skin
    const hit = S.head; g.save(); g.translate(hw + R * .95 - hit * R * .42, -R * .62 + hit * R * .3); g.rotate(.55 - hit * .5); g.strokeStyle = '#8a5a33'; g.lineCap = 'round'; g.lineWidth = R * .1; g.beginPath(); g.moveTo(R * .15, -R * .55); g.quadraticCurveTo(R * .12, R * .1, -R * .36, R * .3); g.stroke(); g.fillStyle = '#e9c48c'; g.beginPath(); g.arc(-R * .38, R * .3, R * .1, 0, TAU); g.fill(); g.restore(); g.restore();
    for (let i = rings.length - 1; i >= 0; i--) { const q = rings[i]; q.k += dt * 2.2; if (q.k > 1) { rings.splice(i, 1); continue; } g.strokeStyle = q.c; g.globalAlpha = (1 - q.k) * .8; g.lineWidth = 5 * (1 - q.k) + 1; g.beginPath(); g.arc(q.x, q.y, 24 + q.k * 90, 0, TAU); g.stroke(); g.globalAlpha = 1; }
  }
  /** The microphone: a small lantern the child (or a grown-up) taps to join in with their voice. */
  const micAt = () => L.wide ? [W - 74, L.drum[1] - 34, 27] : [W - 45, L.drum[1] - 37, 29];
  function mic() {
    if (S.mic === 'none') return; const [x, y, r] = micAt(), on = S.mic === 'on', hear = S.turn === 'voice', q = r * (1 + (hear ? .12 + Math.min(.35, S.loud * 4) : 0));
    if (hear) { g.fillStyle = 'rgba(125,240,200,.25)'; g.beginPath(); g.arc(x, y, q * 1.45, 0, TAU); g.fill(); }
    g.fillStyle = on ? '#7df0c8' : '#fff3d6'; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); g.fillStyle = g.strokeStyle = '#2b2118'; g.lineWidth = r * .1; g.lineCap = 'round'; g.globalAlpha = on ? 1 : .55;
    g.beginPath(); g.roundRect(x - r * .2, y - r * .58, r * .4, r * .72, r * .2); g.fill(); g.beginPath(); g.arc(x, y - r * .08, r * .38, .15, Math.PI - .15); g.moveTo(x, y + r * .3); g.lineTo(x, y + r * .55); g.stroke(); g.globalAlpha = 1;
  }
  /** Villagers come out as lanterns light, and bob: to the breath of the night, or to the beat in the dance. */
  function folk() {
    const n = S.hung.length * 2, u = Math.min(W, H) * .034, y = .615 * H; for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1, k = Math.floor(i / 2), x = W / 2 + side * W * (.17 + k * .062 + hash(i) * .02), b = S.dance ? Math.abs(Math.sin(S.beat * Math.PI + i)) * u * 1.1 : Math.sin(S.t * 2 + i) * u * .08 + S.joy * Math.abs(Math.sin(S.t * 11 + i)) * u, q = u * (.85 + hash(i + 3) * .4);
      g.fillStyle = ['#e4572e', '#29a36a', '#3f7cd9', '#b05ad6', '#f2b33d'][i % 5]; g.beginPath(); g.moveTo(x - q * .85, y); g.quadraticCurveTo(x - q * .5, y - q * 1.9 - b, x, y - q * 1.9 - b); g.quadraticCurveTo(x + q * .5, y - q * 1.9 - b, x + q * .85, y); g.fill(); g.fillStyle = '#5b3322'; g.beginPath(); g.arc(x, y - q * 2.35 - b, q * .56, 0, TAU); g.fill();
      if (S.dance || S.joy > .1) { g.strokeStyle = '#5b3322'; g.lineCap = 'round'; g.lineWidth = q * .26; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x + d * q * .35, y - q * 1.5 - b); g.lineTo(x + d * q * .95, y - q * (2 + .6 * Math.sin(S.t * 9 + i + d)) - b); g.stroke(); } } }
  }
  return {
    S, layout, starXY, micAt, bandOf, bandY, choiceBox, get L() { return L; }, get W() { return W; }, get H() { return H; },
    ring: (x, y, c) => rings.push({ x, y, c, k: 0 }),
    sparks(x, y, c, n = 14, v = 190) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.3 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 50, l: .5 + Math.random() * .5, c, r: 1.5 + Math.random() * 3 }); } },
    /** A spark that flies from the drum to its star. */
    dart(x, y, x2, y2, c, done) { parts.push({ dart: 1, x, y, x2, y2, c, k: 0, done }); },
    draw(dt) {
      S.t += dt; S.joy = Math.max(0, S.joy - dt * .55); g.drawImage(back, 0, 0, W, H); sky(dt); folk();
      if (S.choices.length) S.choices.forEach((c, i) => { const [x, y, s] = choiceBox(i, S.choices.length); c.shake = Math.max(0, (c.shake || 0) - dt * 2); c.lit = mix(c.lit ?? 0, c.on ? 1 : .55, 1 - Math.exp(-dt * 8)); lantern(x, y, s * (1 + .06 * Math.sin(S.t * 2 + i * 2) * .3), c.img, c.lit, { sway: Math.sin(S.t * 1.4 + i * 2) * .025 + Math.sin(S.t * 40) * c.shake * .06, a: c.gone ? .28 : 1, ring: c.on ? '#ffd45c' : null }); });
      else { melody(dt); const q = S.lantern; if (q) { q.lit = mix(q.lit, q.to, 1 - Math.exp(-dt * 6)); q.fly = q.flying ? Math.min(1, q.fly + dt * 1.5) : 0; const [lx, ly, ls] = L.lan, e = q.fly * q.fly * (3 - 2 * q.fly), n = S.total, i = S.hung.length, tx = mix(Math.max(W * .04, S.left ?? 0), W * .96, (i + .5) / n), k = (i + .5) / n, ty = L.rope + 4 * L.hung * .42 * k * (1 - k) + L.hung * .62, up = 1 + (q.say || 0) * .07 * Math.sin(S.t * 16); lantern(mix(lx, tx, e), mix(ly, ty, e) - Math.sin(e * Math.PI) * H * .05, mix(ls, L.hung, e) * up * mix(.2, 1, q.in = Math.min(1, (q.in || 0) + dt * 3.4)), q.img, q.lit, { sway: Math.sin(S.t * 1.6) * .03 }); } }
      drum(dt); mic();
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; if (p.dart) { p.k = Math.min(1, p.k + dt * 5.5); const e = 1 - (1 - p.k) ** 2, x = mix(p.x, p.x2, e), y = mix(p.y, p.y2, e) - Math.sin(e * Math.PI) * 30; star(x, y, 9, p.c, p.c + '88'); if (p.k === 1) { parts.splice(i, 1); p.done?.(); } continue; }
        p.l -= dt; if (p.l <= 0) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; g.globalAlpha = clamp(p.l * 2); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); g.globalAlpha = 1; }
    },
  };
}
