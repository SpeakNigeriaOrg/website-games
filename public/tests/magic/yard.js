// The living yard: animals with lives of their own. app.js says what each is doing; this file makes it so, and draws it.
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, ease = (r, dt) => 1 - Math.exp(-dt * r);
const hash = (n) => { const x = Math.sin(n * 77.7 + 1.3) * 43758.5; return x - Math.floor(x); };
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createYard(canvas) {
  const g = canvas.getContext('2d'); let W = 0, H = 0, L = {}, day = null, tint = 0;
  const parts = [], S = { t: 0, pets: [], tray: [], drag: null, picked: null, sentence: null, gran: { up: 0, to: 0, talk: 0, joy: 0, img: null }, focus: null, zoom: 0, stars: [], total: 6, night: 0 };
  function layout() {
    const dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; canvas.width = W * dpr; canvas.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const wide = W > H; L = wide ? { wide, hz: 0.27 * H, y0: 0.52 * H, y1: 0.74 * H, pet: 0.3 * H, tray: H - 52, r: 40, pond: [0.8 * W, 0.44 * H, 0.15 * W, 0.075 * H], gran: 0.4 * H } : { wide, hz: 0.27 * H, y0: 0.46 * H, y1: 0.79 * H, pet: Math.min(0.15 * H, 0.31 * W), tray: H - 74, r: Math.min(43, W * 0.1), pond: [0.72 * W, 0.375 * H, 0.26 * W, 0.042 * H], gran: 0.21 * H };
    paint(); S.pets.forEach((p, i) => { p.ty = laneY(i); p.x = clamp(p.x, 60, W - 60); });
  }
  const laneY = (i) => mix(L.y0, L.y1, S.pets.length < 2 ? 0.6 : [0.62, 0.12, 0.38, 1][i % 4] ?? 0.5);
  const depth = (y) => mix(0.82, 1.12, clamp((y - L.y0) / (L.y1 - L.y0)));
  const box = (p) => { const h = L.pet * p.k.size * depth(p.y) * (p.img.naturalHeight > p.img.naturalWidth * 1.2 ? 1.16 : 1), w = h * p.img.naturalWidth / p.img.naturalHeight; return [w, h]; };
  const trayR = () => Math.min(L.r, (W - 34) / S.tray.length / 2.16); // they shrink together before they ever overlap
  const traySpot = (i, n = S.tray.length) => { const gap = trayR() * (n > 4 ? 2.16 : 2.35); return [W / 2 + (i - (n - 1) / 2) * gap, L.tray]; };

  function paint() {
    day = document.createElement('canvas'); day.width = W; day.height = H; const b = day.getContext('2d'), hz = L.hz, u = Math.min(W, H);
    let k = b.createLinearGradient(0, 0, 0, hz); k.addColorStop(0, '#6cc3f2'); k.addColorStop(1, '#d8f2fb'); b.fillStyle = k; b.fillRect(0, 0, W, hz + 2);
    b.fillStyle = '#8fd08a'; b.beginPath(); b.moveTo(0, hz); for (let x = 0; x <= W; x += 6) b.lineTo(x, hz - u * (0.05 + 0.03 * Math.sin(x / W * 5 + 0.6) + 0.012 * Math.sin(x / W * 13))); b.lineTo(W, hz); b.fill();
    k = b.createLinearGradient(0, hz, 0, H); k.addColorStop(0, '#8ed35f'); k.addColorStop(0.6, '#6cc04c'); k.addColorStop(1, '#4e9f3d'); b.fillStyle = k; b.fillRect(0, hz, W, H - hz);
    // the red-earth path from the house
    const hx = 0.2 * W, hs = u * (L.wide ? 0.3 : 0.3); b.fillStyle = '#d98f5c'; b.beginPath(); b.moveTo(hx - hs * 0.12, hz + hs * 0.22); b.quadraticCurveTo(hx + W * 0.02, H * 0.5, hx - W * 0.16, H); b.lineTo(hx + W * 0.24, H); b.quadraticCurveTo(hx + W * 0.13, H * 0.5, hx + hs * 0.14, hz + hs * 0.22); b.fill();
    const ink = '#4a2a1a'; b.lineJoin = b.lineCap = 'round'; b.strokeStyle = ink; b.lineWidth = Math.max(2.5, u * 0.007);
    const house = () => { b.fillStyle = '#f4c27a'; b.beginPath(); b.rect(hx - hs * 0.42, hz - hs * 0.28, hs * 0.84, hs * 0.52); b.fill(); b.stroke(); b.fillStyle = '#c4532f'; b.beginPath(); b.moveTo(hx - hs * 0.58, hz - hs * 0.26); b.lineTo(hx - hs * 0.3, hz - hs * 0.62); b.lineTo(hx + hs * 0.3, hz - hs * 0.62); b.lineTo(hx + hs * 0.58, hz - hs * 0.26); b.closePath(); b.fill(); b.stroke(); b.fillStyle = '#7a4526'; b.beginPath(); b.roundRect(hx - hs * 0.11, hz - hs * 0.12, hs * 0.22, hs * 0.36, [hs * 0.05, hs * 0.05, 0, 0]); b.fill(); b.stroke(); for (const d of [-1, 1]) { b.fillStyle = '#57b7e8'; b.beginPath(); b.rect(hx + d * hs * 0.27 - hs * 0.08, hz - hs * 0.1, hs * 0.16, hs * 0.15); b.fill(); b.stroke(); } }; house();
    const tx = 0.9 * W, th = u * 0.36; b.fillStyle = '#8a5a33'; b.beginPath(); b.moveTo(tx - th * 0.07, hz + th * 0.1); b.lineTo(tx - th * 0.05, hz - th * 0.5); b.lineTo(tx + th * 0.05, hz - th * 0.5); b.lineTo(tx + th * 0.08, hz + th * 0.1); b.closePath(); b.fill(); b.stroke();
    b.fillStyle = '#3fa552'; for (const pass of [1, 0]) for (const [x, y, r] of [[-0.24, -0.52, 0.22], [0.22, -0.54, 0.22], [0, -0.74, 0.27], [0, -0.48, 0.22]]) { b.beginPath(); b.arc(tx + x * th, hz + y * th, r * th, 0, TAU); if (pass) b.stroke(); else b.fill(); } b.fillStyle = '#ffa62b'; for (const [x, y] of [[-0.25, -0.5], [0.1, -0.72], [0.26, -0.5], [-0.05, -0.45], [-0.1, -0.85]]) { b.beginPath(); b.ellipse(tx + x * th, hz + y * th, th * 0.03, th * 0.04, 0.4, 0, TAU); b.fill(); }
    const [px, py, pr, ph] = L.pond; b.fillStyle = '#b98a5a'; b.beginPath(); b.ellipse(px, py, pr * 1.09, ph * 1.24, 0, 0, TAU); b.fill(); b.stroke(); k = b.createLinearGradient(0, py - ph, 0, py + ph); k.addColorStop(0, '#59b8ea'); k.addColorStop(1, '#2f8fd0'); b.fillStyle = k; b.beginPath(); b.ellipse(px, py, pr, ph, 0, 0, TAU); b.fill();
    b.strokeStyle = '#3f8f35'; b.lineWidth = Math.max(2, u * 0.005); for (let i = 0; i < 46; i++) { const x = hash(i) * W, y = mix(hz + 12, H - 130, hash(i + 50)); if (Math.hypot((x - px) / pr, (y - py) / ph) < 1.35) continue; for (const d of [-4, 0, 4]) { b.beginPath(); b.moveTo(x + d, y); b.lineTo(x + d * 1.9, y - 8 - 5 * hash(i + d)); b.stroke(); } if (i % 5 === 0) { b.fillStyle = ['#fff', '#ffd23f', '#ff8fa3'][i % 3]; for (let a = 0; a < 5; a++) { b.beginPath(); b.arc(x + 13 + 3.6 * Math.cos(a * TAU / 5), y - 6 + 3.6 * Math.sin(a * TAU / 5), 2.8, 0, TAU); b.fill(); } } }
  }

  const spray = (x, y, n, o) => { for (let i = 0; i < n; i++) { const a = o.a0 != null ? o.a0 + (Math.random() - 0.5) * (o.spread ?? 1) : Math.random() * TAU, v = (o.v ?? 120) * (0.4 + Math.random() * 0.8); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: (o.l ?? 0.7) * (0.6 + Math.random() * 0.6), r: (o.r ?? 4) * (0.6 + Math.random() * 0.7), c: Array.isArray(o.c) ? o.c[i % o.c.length] : o.c, gr: o.gr ?? 300, z: o.z, floor: o.floor }); } };

  function set(p, act) { // a new thing to do: a little anticipation hop, then off
    if (p.act === act) { p.hop = 1; return; }
    const was = p.act; p.act = act; p.since = 0; p.hop = 1; p.wet = 0;
    if (was === 'swim' || act === 'swim') p.leap = { k: 0, x: p.x, y: p.y };
  }
  function live(p, dt, i) {
    p.since += dt; p.hop = Math.max(0, p.hop - dt * 2.4); p.phase += dt; const speed = Math.min(W, H) * 0.5, a = p.act;
    p.blink -= dt; if (p.blink < -0.13) p.blink = 1.6 + Math.random() * 3.4;
    if (p.leap) { // an arc into the pond or out of it
      p.leap.k = Math.min(1, p.leap.k + dt * 1.7); const k = p.leap.k, [px, py, pr] = L.pond, tx = a === 'swim' ? px + (i % 3 - 1) * pr * 0.45 : clamp(p.leap.x, 70, W - 70), ty = a === 'swim' ? py + 4 : laneY(i);
      p.dir = tx >= p.leap.x ? 1 : -1; p.x = mix(p.leap.x, tx, k); p.y = mix(p.leap.y, ty, k); p.up = Math.sin(k * Math.PI) * L.pet * 0.75; if (k === 1) { if (a === 'swim') { spray(p.x, p.y, 22, { a0: -Math.PI / 2, spread: 1.6, v: 260, c: ['#bfe9ff', '#7fd0ff', '#fff'], gr: 700 }); api.onSplash?.(); } p.leap = null; p.up = 0; } return;
    }
    const go = a === 'run' ? speed : a === 'walk' ? speed * 0.2 : 0;
    if (go) { p.v = mix(p.v, go * p.dir, ease(5, dt)); if ((p.x > W - 56 && p.dir > 0) || (p.x < 56 && p.dir < 0)) p.dir *= -1; if (a === 'run' && Math.abs(p.v) > speed * 0.6 && Math.random() < dt * 22) spray(p.x - p.dir * 20, p.y - 3, 1, { a0: p.dir > 0 ? Math.PI : 0, spread: 0.8, v: 60, c: 'rgba(222,184,135,.8)', r: 7, gr: -30, l: 0.45 }); }
    else if (a === 'idle') { p.wander -= dt; if (p.wander < 0) { p.wander = 2 + Math.random() * 4; p.goal = clamp(p.x + (Math.random() - 0.5) * W * 0.3, 70, W - 70); } const d = (p.goal ?? p.x) - p.x; if (Math.abs(d) > 6) { p.dir = Math.sign(d); p.v = mix(p.v, p.dir * speed * 0.1, ease(4, dt)); } else p.v = mix(p.v, 0, ease(6, dt)); }
    else p.v = mix(p.v, 0, ease(8, dt));
    if (a === 'swim') { const [px, , pr] = L.pond; p.x = px + (i % 3 - 1) * pr * 0.35 + Math.sin(p.phase * 0.8) * pr * 0.28; p.dir = Math.cos(p.phase * 0.8) >= 0 ? 1 : -1; if (Math.random() < dt * 5) spray(p.x - p.dir * 26, p.y - 4, 2, { a0: -Math.PI / 2, spread: 1.4, v: 90, c: '#dff5ff', r: 3, gr: 380, l: 0.4 }); }
    else { p.x += p.v * dt; p.y = mix(p.y, laneY(i), ease(5, dt)); }
    // elbow room: nobody stands inside anybody else
    if (a !== 'swim' && a !== 'run') for (const q of S.pets) if (q !== p && q.act !== 'swim' && !q.leap) { const [pw] = box(p), [qw] = box(q), room = (pw + qw) * 0.43, dx = p.x - q.x; if (Math.abs(dx) < room && Math.abs(p.y - q.y) < L.pet * 0.75 && q.act !== 'run') p.x = clamp(p.x + (dx >= 0 ? 1 : -1) * (room - Math.abs(dx)) * dt * 2.2, 60, W - 60); }
    const [w, h] = box(p), head = at(p, p.k.mouth, w, h);
    if (a === 'cry') { p.wet = Math.min(1, p.wet + dt * 0.22); if (Math.random() < dt * 26) for (const e of p.k.eyes) { const [x, y] = at(p, e, w, h); if (Math.random() < 0.6) spray(x, y + 4, 1, { a0: -Math.PI / 2 + (e === p.k.eyes[0] ? -1 : 1) * 0.7 * p.dir, spread: 0.5, v: 130, c: '#6cc5ff', r: 4.5, gr: 620, floor: p.y, l: 0.9 }); } }
    if ((a === 'eat' || a === 'drink') && p.since > 0.5 && Math.random() < dt * 9) spray(head[0], head[1], 1, { a0: -Math.PI / 2, spread: 2, v: 90, c: a === 'eat' ? ['#ffd23f', '#f7a83b', '#fff3c9'] : '#7fd0ff', r: 3.2, gr: 420, l: 0.5 });
    if (a === 'sleep' && p.since > 0.8 && Math.random() < dt * 0.9) parts.push({ zed: 1, x: head[0], y: head[1] - h * 0.3, vx: 16, vy: -34, l: 1.9, r: 13 + Math.random() * 9, c: '#fff', gr: 0 });
    if ((a === 'sing' || a === 'dance') && Math.random() < dt * (a === 'sing' ? 3 : 1.5)) parts.push({ zed: 1, note: 1, x: head[0], y: head[1] - 8, vx: (Math.random() - 0.3) * 50 * p.dir, vy: -70, l: 1.4, r: 20 + Math.random() * 8, c: ['#ffd23f', '#ff8fa3', '#7df0c8'][Math.floor(Math.random() * 3)], gr: 0 });
    if (a === 'fall' && p.since > 0.42 && !p.down) { p.down = true; spray(p.x, p.y - 4, 16, { a0: -Math.PI / 2, spread: 2.6, v: 150, c: 'rgba(222,184,135,.85)', r: 8, gr: 40, l: 0.6 }); api.onThud?.(); }
    if (a !== 'fall') p.down = false;
    if (a === 'laugh' && Math.random() < dt * 5) spray(head[0], head[1] - 10, 1, { a0: -Math.PI / 2, spread: 1.6, v: 110, c: ['#ffd23f', '#ff8fa3', '#7df0c8'], r: 4, gr: 60, l: 0.7 });
  }
  /** Where a point of the sprite is on the screen, near enough for tears and crumbs. */
  function at(p, [fx, fy], w, h) { const flip = p.dir * p.k.faces; return [p.x + (fx - 0.5) * w * flip, p.y - (1 - fy) * h - p.up]; }

  /** How a body holds itself while it does `a`, `t` seconds into its own time: stretch, tilt, height off the ground, eyes. */
  function pose(a, t, settle, h, up, eyes, p) {
    let sx = 1, sy = 1, rot = 0;
    const br = Math.sin(t * 2.6) * 0.012; sy += br; sx -= br; p ??= { v: 0 };
    if (a === 'run') { const b = Math.abs(Math.sin(t * 13)); up += b * h * 0.17; sy += 0.09 * (b - 0.4); sx -= 0.07 * (b - 0.4); rot = 0.13 + 0.05 * Math.sin(t * 13); }
    else if (a === 'walk' || (a === 'idle' && Math.abs(p.v) > 8)) { up += Math.abs(Math.sin(t * 6)) * h * 0.035; rot = Math.sin(t * 6) * 0.05; }
    else if (a === 'sleep') { const q = settle; sy = mix(1, 0.76, q) + 0.035 * Math.sin(t * 1.7) * q; sx = mix(1, 1.13, q); rot = 0.07 * q; eyes = 'shut'; }
    else if (a === 'eat') { const n = Math.max(0, Math.sin(t * 9)); rot = 0.1 + 0.09 * n; sy -= 0.03 * n; if (Math.sin(t * 2.1) > 0.75) eyes = 'glad'; }
    else if (a === 'drink') { const n = 0.5 + 0.5 * Math.sin(t * 5); rot = 0.17 + 0.035 * n; eyes = Math.sin(t * 1.4) > 0.2 ? 'shut' : eyes; }
    else if (a === 'cry') { sx += 0.018 * Math.sin(t * 31); sy -= 0.03 + 0.03 * Math.sin(t * 7); eyes = 'sad'; rot = -0.03; }
    else if (a === 'laugh') { const b = Math.abs(Math.sin(t * 9)); up += b * h * 0.06; sy += 0.07 * (b - 0.5); rot = 0.1 * Math.sin(t * 4.5); eyes = 'glad'; }
    else if (a === 'swim' && !p.leap) { up += Math.sin(t * 3) * 3; rot = 0.05 * Math.sin(t * 3); }
    else if (a === 'dance') { const b = Math.abs(Math.sin(t * 6.5)), q = Math.sin(t * 3.25); up += b * h * 0.09; rot = q * 0.2; sy += 0.09 * (b - 0.5); sx -= 0.07 * (b - 0.5); eyes = 'glad'; }
    else if (a === 'jump') { const k = (t * 1.25) % 1, air = k < 0.62 ? Math.sin(k / 0.62 * Math.PI) : 0, sq = k >= 0.62 ? Math.sin((k - 0.62) / 0.38 * Math.PI) : 0; up += air * h * 0.62; sy += 0.12 * air - 0.24 * sq; sx += -0.08 * air + 0.16 * sq; }
    else if (a === 'fall') { const k = clamp(settle * 1.3 - 0.15), e = k * k; rot = 1.42 * e + (k >= 1 ? 0.05 * Math.sin(t * 2) : 0); up += h * 0.17 * e; eyes = k > 0.5 ? 'sad' : eyes; }
    else if (a === 'sing') { const b = Math.sin(t * 4); sy += 0.035 * b; sx -= 0.025 * b; rot = 0.07 * Math.sin(t * 2) - 0.07; eyes = 'glad'; }
    return { sx, sy, rot, up, eyes };
  }
  function pet(p) {
    const [w, h] = box(p), t = p.phase, a = p.act, settle = clamp(p.since * 2); let sx = 1, sy = 1, rot = 0, up = p.up, eyes = p.blink < 0 ? 'shut' : 'open';
    ({ sx, sy, rot, up, eyes } = pose(a, t, settle, h, up, eyes, p));
    if (p.leap) { rot = (p.leap.k - 0.5) * 0.5; sy = 1.08; sx = 0.94; }
    if (p.hop) { const k = 1 - p.hop; up += Math.sin(Math.min(1, k * 1.6) * Math.PI) * h * 0.16; const q = Math.sin(k * 9) * p.hop * 0.13; sy -= q; sx += q; }
    p.hot = mix(p.hot, p.aim ? 1 : 0, 0.25); const big = 1 + 0.09 * p.hot, swim = a === 'swim' && !p.leap, flip = p.dir * p.k.faces;
    if (!swim) { g.fillStyle = `rgba(30,60,20,${0.24 * (1 - clamp(up / h))})`; g.beginPath(); g.ellipse(p.x, p.y, w * 0.42 * (1 - 0.3 * clamp(up / h)), h * 0.065, 0, 0, TAU); g.fill(); if (p.wet) { g.fillStyle = `rgba(108,197,255,.75)`; g.beginPath(); g.ellipse(p.x, p.y + 3, w * 0.62 * p.wet, h * 0.1 * p.wet, 0, 0, TAU); g.fill(); } }
    g.save(); if (swim) { g.beginPath(); g.rect(0, 0, W, p.y + 2); g.clip(); up -= h * 0.4; }
    if (p.hot > 0.02) { g.fillStyle = `rgba(255,240,150,${0.55 * p.hot})`; g.beginPath(); g.ellipse(p.x, p.y - h * 0.48, w * 0.72, h * 0.66, 0, 0, TAU); g.fill(); }
    g.translate(p.x, p.y - up); g.rotate(rot * p.dir); g.scale(flip * sx * big, sy * big); g.drawImage(p.img, -w / 2, -h, w, h);
    if (eyes !== 'open') for (const [ex, ey, er] of p.k.eyes) { const x = (ex - 0.5) * w, y = (ey - 1) * h, r = er * w; g.fillStyle = p.k.lid; g.beginPath(); g.ellipse(x, y, r * 1.12, r * 1.25, 0, 0, TAU); g.fill(); g.strokeStyle = p.k.line; g.lineWidth = Math.max(2, w * 0.018); g.lineCap = 'round'; g.beginPath(); if (eyes === 'glad') g.arc(x, y + r * 0.45, r * 0.8, Math.PI * 1.12, Math.PI * 1.88); else if (eyes === 'sad') { g.arc(x, y + r * 0.5, r * 0.8, Math.PI * 1.2, Math.PI * 1.8); } else g.arc(x, y - r * 0.3, r * 0.8, Math.PI * 0.14, Math.PI * 0.86); g.stroke(); }
    g.restore();
    if ((a === 'eat' || a === 'drink') && p.since > 0.15) { const k = clamp(p.since * 4 - 0.6), [mx] = at(p, p.k.mouth, w, h), x = mx + p.dir * w * 0.16, r = w * 0.2 * k; g.fillStyle = a === 'eat' ? '#ffd23f' : '#6cc5ff'; g.strokeStyle = '#4a2a1a'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, p.y - r * 0.6, r * 0.86, r * (a === 'eat' ? 0.55 : 0.2), 0, Math.PI, 0); g.fill(); if (a === 'eat') g.stroke(); g.fillStyle = a === 'eat' ? '#c4532f' : '#8f6bd1'; g.beginPath(); g.moveTo(x - r, p.y - r * 0.6); g.quadraticCurveTo(x - r * 0.8, p.y + r * 0.3, x, p.y + r * 0.3); g.quadraticCurveTo(x + r * 0.8, p.y + r * 0.3, x + r, p.y - r * 0.6); g.closePath(); g.fill(); g.stroke(); if (a === 'drink') { g.fillStyle = '#6cc5ff'; g.beginPath(); g.ellipse(x, p.y - r * 0.6, r * 0.94, r * 0.2, 0, 0, TAU); g.fill(); g.stroke(); } }
    if (swim) { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2.5; for (let i = 0; i < 2; i++) { const k = (t * 0.7 + i * 0.5) % 1; g.globalAlpha = 1 - k; g.beginPath(); g.ellipse(p.x, p.y + 2, w * (0.36 + 0.3 * k), h * (0.05 + 0.04 * k), 0, 0, TAU); g.stroke(); } g.globalAlpha = 1; }
  }

  /** A magic bubble with an action's picture inside. */
  function bubble(x, y, r, img, { act = null, glow = 0, a = 1, wob = 0 } = {}) {
    g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(wob); if (glow) { const k = g.createRadialGradient(0, 0, r * 0.8, 0, 0, r * 1.7); k.addColorStop(0, `rgba(255,236,130,${0.9 * glow})`); k.addColorStop(1, 'rgba(255,236,130,0)'); g.fillStyle = k; g.fillRect(-r * 1.7, -r * 1.7, r * 3.4, r * 3.4); }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.save(); g.clip(); if (act && S.actor) { // no picture for this action yet: a little goat acts it out, over and over
      const im = S.actor, h = r * 1.12, w = h * im.naturalWidth / im.naturalHeight, loop = (S.t % 2.4), o = pose(act, S.t, clamp(loop * 2), h, 0, 'open'); g.fillStyle = '#dff3d0'; g.fillRect(-r, -r, 2 * r, 2 * r); g.fillStyle = '#8ed35f'; g.fillRect(-r, r * 0.42, 2 * r, r); g.translate(-Math.sin(o.rot) * h * 0.5 * (act === 'fall' ? 1 : 0), r * 0.66 - o.up * 0.75); g.rotate(o.rot); g.scale(o.sx, o.sy); g.drawImage(im, -w / 2, -h, w, h); if (act === 'sing') { g.rotate(-o.rot); g.fillStyle = '#7a4fd0'; g.font = `900 ${r * 0.55}px sans-serif`; g.fillText('♪', w * 0.42, -h * (0.75 + 0.12 * Math.sin(S.t * 4))); }
    } else if (img) { const q = r * 1.62, k = Math.min(q / img.naturalWidth, q / img.naturalHeight) || 0; g.drawImage(img, -img.naturalWidth * k / 2, -img.naturalHeight * k / 2, img.naturalWidth * k, img.naturalHeight * k); } g.restore();
    g.strokeStyle = '#7a4fd0'; g.lineWidth = Math.max(3, r * 0.09); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = r * 0.08; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, r * 0.8, Math.PI * 1.08, Math.PI * 1.36); g.stroke(); g.restore();
  }
  function hud(dt) {
    // the shelf of actions
    g.fillStyle = 'rgba(62,36,20,.36)'; const n = S.quiet ? 0 : S.tray.length, R = trayR(); if (n) { const [x0] = traySpot(0), [x1] = traySpot(n - 1); g.beginPath(); g.roundRect(x0 - R * 1.18, L.tray - R * 1.17, x1 - x0 + R * 2.36, R * 2.34, R * 1.17); g.fill(); }
    if (n) S.tray.forEach((b, i) => { const [x, y] = traySpot(i), held = S.drag?.b === b; b.in = Math.min(1, (b.in ?? 0) + dt * 2.6); if (held || b.in <= 0) return; const k = 1 - (1 - b.in) ** 3, over = 1 + Math.sin(b.in * Math.PI) * 0.2, back = b.back; if (back) { back.k = Math.min(1, back.k + dt * 4); const e = 1 - (1 - back.k) ** 3; bubble(mix(back.x, x, e), mix(back.y, y, e), R, b.img, { act: b.act }); if (back.k === 1) b.back = null; return; } bubble(x, y + Math.sin(S.t * 2 + i) * 2, R * k * over * (S.picked === b ? 1.12 : 1), b.img, { act: b.act, glow: S.picked === b ? 0.7 + 0.3 * Math.sin(S.t * 7) : b.hint ? 0.5 + 0.5 * Math.sin(S.t * 6) : 0 }); });
    if (S.drag) { const d = S.drag; d.x = mix(d.x, d.tx, ease(32, dt)); d.y = mix(d.y, d.ty, ease(32, dt)); if (Math.random() < dt * 40) spray(d.x, d.y + L.r * 0.5, 1, { v: 40, c: ['#ffd23f', '#fff', '#c9a8ff'], r: 3.5, gr: 60, l: 0.5, z: 1 }); bubble(d.x, d.y, L.r * 1.05, d.b.img, { act: d.b.act, glow: 0.8, wob: clamp((d.tx - d.x) * 0.02, -0.3, 0.3) }); }
    // the sentence as it is said: who, the little word that means "is ...-ing", what
    if (S.sentence) { const s = S.sentence, r = L.wide ? 25 : 32, y = L.wide ? 92 : H * 0.135, gx = W / 2 - (L.wide ? 0 : 0); s.in = Math.min(1, (s.in ?? 0) + dt * 6); g.globalAlpha = s.in * (s.a ?? 1); g.fillStyle = 'rgba(255,255,255,.88)'; g.beginPath(); g.roundRect(gx - r * 3.4, y - r * 1.3, r * 6.8, r * 2.6, r * 1.3); g.fill(); const on = (i) => 1 + (s.at === i ? 0.16 : 0);
      g.save(); g.beginPath(); g.arc(gx - r * 2, y, r * on(0), 0, TAU); g.fillStyle = '#d6f3c0'; g.fill(); g.clip(); const im = s.who.img, k = r * 1.75 * on(0) / Math.max(im.naturalWidth, im.naturalHeight); g.drawImage(im, gx - r * 2 - im.naturalWidth * k / 2, y - im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k); g.restore();
      g.fillStyle = s.at === 1 ? '#ffb020' : '#c9b6ef'; for (const d of [-1, 0, 1]) { g.beginPath(); g.arc(gx + d * r * 0.42, y - (s.at === 1 ? Math.abs(Math.sin(S.t * 14 + d)) * 7 : 0), r * 0.14, 0, TAU); g.fill(); } bubble(gx + r * 2, y, r * on(2), s.does.img, { act: s.does.act }); g.globalAlpha = 1; }
    // Grandma leans in from the side to ask, and her stars
    const G = S.gran; G.up = mix(G.up, G.to, ease(7, dt)); G.joy = Math.max(0, G.joy - dt * 0.8); if (G.up > 0.02 && G.img) { const h = L.gran, w = h * G.img.naturalWidth / G.img.naturalHeight, y = L.wide ? H * 0.5 : H * 0.29, x = -w * 0.08 + (G.up - 1) * w * 1.1; g.save(); g.translate(x + w / 2, y); g.rotate(0.06 + Math.sin(S.t * 13) * 0.025 * G.talk + Math.sin(S.t * 10) * 0.07 * G.joy); const s = 1 + 0.02 * G.talk * Math.sin(S.t * 17); g.scale(s, s - G.joy * 0.04 * Math.sin(S.t * 20)); g.drawImage(G.img, -w / 2, -h, w, h); g.restore();
      // she stands behind the hedge
      g.strokeStyle = '#1f5f2b'; g.lineWidth = 6; for (const pass of [1, 0]) for (let i = 0; i < 6; i++) { const q = w * (0.17 + 0.04 * hash(i + 3)); g.fillStyle = i % 2 ? '#3fa552' : '#37974a'; g.beginPath(); g.arc(x - w * 0.06 + i * w * 0.225, y + w * 0.05 - (i % 2) * w * 0.05, q, 0, TAU); if (pass) g.stroke(); else g.fill(); }
      if (G.want) { const q = 20, bx = x + w + 12, by = y - h * 0.72; g.fillStyle = '#fff'; g.beginPath(); g.arc(bx + q, by, q * (G.talk ? 1.1 + 0.1 * Math.sin(S.t * 15) : 1), 0, TAU); g.moveTo(bx - 8, by + 10); g.lineTo(bx + 12, by + 4); g.lineTo(bx + 10, by - 8); g.fill(); g.strokeStyle = '#7a4fd0'; g.lineWidth = 3; g.lineCap = 'round'; for (const i of [0, 1, 2]) { const m = G.talk ? 4 + 5 * Math.abs(Math.sin(S.t * 12 + i)) : 4; g.beginPath(); g.moveTo(bx + q + (i - 1) * 9, by - m); g.lineTo(bx + q + (i - 1) * 9, by + m); g.stroke(); } } }
  }
  const api = {
    S, layout, set, spray, traySpot, get L() { return L; }, get W() { return W; }, get H() { return H; }, onSplash: null, onThud: null,
    add(k, img) { const p = { k, img, x: W * (0.25 + 0.5 * hash(S.pets.length + 4)), y: H * 0.6, act: 'idle', since: 0, phase: Math.random() * 9, v: 0, dir: Math.random() < 0.5 ? 1 : -1, up: 0, hop: 1, blink: 2, wander: 1 + Math.random(), wet: 0, hot: 0, aim: false, leap: null }; S.pets.push(p); S.pets.forEach((q, i) => { if (q === p) q.y = laneY(i); }); spray(p.x, p.y - 30, 18, { c: ['#fff', '#ffd23f', '#c9a8ff'], v: 170, gr: 100 }); return p; },
    petAt(x, y, pad = 1) { let best = null, bd = 1e9; for (const p of S.pets) { const [w, h] = box(p), low = p.act === 'swim' ? h * 0.4 : 0, dx = Math.abs(x - p.x) / (w * 0.5 * pad + 14), dy = Math.abs(y - (p.y + low - h * 0.5)) / (h * 0.5 * pad + 14), d = Math.max(dx, dy); if (d < 1 && d < bd) { best = p; bd = d; } } return best; },
    bubbleAt(x, y) { return S.tray.findIndex((_, i) => { const [a, b] = traySpot(i); return Math.hypot(x - a, y - b) < trayR() * 1.15; }); },
    granAt(x, y) { const h = L.gran, w = h * 0.83, gy = L.wide ? H * 0.5 : H * 0.29; return S.gran.up > 0.5 && x < w + 60 && y > gy - h && y < gy; },
    draw(dt) {
      S.t += dt; const night = S.pets.length > 1 && S.pets.every((p) => p.act === 'sleep') ? 1 : 0; S.night = mix(S.night, night, ease(1.6, dt)); S.pets.forEach((p, i) => live(p, dt, i));
      S.zoom = mix(S.zoom, S.focus ? 1 : 0, ease(4, dt)); if (S.focus) { S.fx = mix(S.fx ?? S.focus.x, S.focus.x, ease(6, dt)); S.fy = mix(S.fy ?? S.focus.y, S.focus.y - L.pet * 0.5, ease(6, dt)); }
      g.save(); if (S.zoom > 0.01) { const z = 1 + 0.75 * S.zoom; g.translate(W / 2, H * 0.5); g.scale(z, z); g.translate(-mix(W / 2, clamp(S.fx, W / 2 / z, W - W / 2 / z), S.zoom), -mix(H * 0.5, clamp(S.fy, H / 2 / z, H - H / 2 / z), S.zoom)); }
      g.drawImage(day, 0, 0, W, H); for (let i = 0; i < 3; i++) { const x = ((S.t * (5 + i * 2) + i * W * 0.42) % (W + 180)) - 90, y = L.hz * (0.2 + 0.2 * i); g.fillStyle = 'rgba(255,255,255,.85)'; for (const [a, b, r] of [[-26, 4, 15], [0, -5, 22], [27, 4, 16]]) { g.beginPath(); g.arc(x + a, y + b, r, 0, TAU); g.fill(); } }
      const [px, py, pr, ph] = L.pond; g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2.5; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const x = px + (hash(i) - 0.5) * pr * 1.3 + Math.sin(S.t * 0.8 + i) * 8, y = py + (hash(i + 8) - 0.5) * ph; g.beginPath(); g.moveTo(x - 9, y); g.quadraticCurveTo(x, y - 3, x + 9, y); g.stroke(); }
      for (const p of [...S.pets].sort((a, b) => a.y - b.y)) pet(p);
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.l -= dt; if (p.l <= 0 || (p.floor && p.y > p.floor)) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.gr * dt; g.globalAlpha = clamp(p.l * 2.5); g.fillStyle = p.c; if (p.zed) { g.font = `900 ${p.r}px Andika, sans-serif`; g.strokeStyle = '#5a4fa8'; g.lineWidth = 4; g.lineJoin = 'round'; g.strokeText(p.note ? '♪' : 'z', p.x + Math.sin(p.l * 5) * 5, p.y); g.fillText(p.note ? '♪' : 'z', p.x + Math.sin(p.l * 5) * 5, p.y); } else { g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); } g.globalAlpha = 1; }
      if (S.night > 0.01) { g.fillStyle = `rgba(18,20,66,${0.58 * S.night})`; g.fillRect(0, 0, W, H); g.fillStyle = `rgba(255,246,210,${S.night})`; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(hash(i) * W, hash(i + 30) * L.hz * 0.9, 1.2 + hash(i + 60) * 1.6, 0, TAU); g.fill(); } g.beginPath(); g.arc(W * 0.6, L.hz * 0.45, 22, 0, TAU); g.fill(); }
      g.restore(); hud(dt);
    },
  };
  return api;
}
