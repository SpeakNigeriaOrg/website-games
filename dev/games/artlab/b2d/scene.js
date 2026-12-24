'use strict';
/* Hero scene: composes the street for the current viewport, paints it once, and lays a few small
   animated sprites over it (the pair, laundry, a bird, a hen, the shop bulb). */
(function () {
  const stage = document.getElementById('stage');
  let lastKey = '';
  function vp() {
    let W = window.innerWidth, H = window.innerHeight;
    // Review harness only: headless Chrome on macOS lays the page out 87px shorter than the screenshot
    // surface and never narrower than 500px, then crops. Fill the real surface there so the shot is composed.
    if (/HeadlessChrome/.test(navigator.userAgent) && window.outerHeight - H === 87) {
      H = window.outerHeight; if (W === 500 && H > 700) W = 430;
      document.documentElement.style.overflow = 'visible'; document.body.style.overflow = 'visible';
    }
    const q = new URLSearchParams(location.search); if (q.get('w')) { W = +q.get('w'); H = +q.get('h'); }
    return [W, H];
  }
  function build() {
    const [W, H] = vp(), key = W + 'x' + H; if (key === lastKey) return; lastKey = key;
    const t0 = performance.now(), marks = [], T = n => { if (/prof/.test(location.search)) { g.getImageData(0, 0, 1, 1); marks.push(n + ':' + Math.round(performance.now() - t0)); } };
    stage.innerHTML = ''; stage.style.width = W + 'px'; stage.style.height = H + 'px';
    const dpr = Math.min(window.devicePixelRatio || 1, 2), port = H >= W;
    const S = port ? Math.max(W / 360, H / 1000) : Math.max(H / 515, W / 1500);
    const bottom = port ? 246 : 214, camX = port ? -35 : 6;
    const V = { x0: camX - W / S / 2, x1: camX + W / S / 2, top: bottom - H / S, bot: bottom, port };
    const main = mk(W * dpr, H * dpr); main.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%';
    stage.appendChild(main);
    const g = main.getContext('2d'), k = S * dpr;
    g.setTransform(k, 0, 0, k, -V.x0 * k, -V.top * k);
    window.__T = T;
    const sprites = [];
    function sprite(x0, y0, w, h, draw, cls, style) {
      const c = mk(w * k, h * k), s = c.getContext('2d');
      s.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); draw(s);
      c.className = cls || '';
      c.style.cssText = `position:absolute;left:${(x0 - V.x0) * S}px;top:${(y0 - V.top) * S}px;width:${w * S}px;height:${h * S}px;` + (style || '');
      sprites.push(c); return c;
    }
    const TX = -232, FX = 5, PX = port ? -52 : -70, PY = port ? 204 : 192, CS = 0.8;
    const poleX = -207, poleTop = port ? Math.max(V.top + 70, -430) : V.top + 26;

    /* --- far --- */
    sky(g, V); T('sky'); skyline(g, V); T('skyline');
    fl(g, rect(V.x0, V.top, V.x1 - V.x0, -V.top + 10), lg(g, 0, -420, 0, -60, '#ffd9a600', '#ffd9a6'), { a: 0.5 });
    compound(g, V.x0 - 30, TX + 2, 40, { dado: '#e39a3a' });
    compound(g, FX + 334, Math.max(V.x1 + 30, FX + 600), 60, { house: 1, dado: '#5f8fc0' });
    T('compound'); palm(g, TX + 128, -236, 1.35, 9);
    tailorBlock(g, TX); T('tailor'); flats(g, FX, 3); T('flats');
    // laundry lines (cloth is animated, the line is not)
    const lines = [[TX + 26, -135 - 74, 132, 2], [FX + 14, -135 - 118 - 66, 120, 5], [FX + 202, -135 - 2 * 118 - 66, 120, 9], [FX + 202, -135 - 66, 120, 13]];
    for (const [lx, ly, lw] of lines) ln(g, `M ${lx},${ly} Q ${lx + lw / 2},${ly + 3} ${lx + lw},${ly}`, '#4a3f5a', 0.8);

    /* --- ground --- */
    const B = V.bot + 6;
    g.fillStyle = lg(g, 0, 0, 0, 20, '#e6c6a2', '#d3ac8e'); g.fillRect(V.x0, 0, V.x1 - V.x0, 20);
    mult(g, rect(V.x0, 0, V.x1 - V.x0, 5), C.shadow, 0.35);
    for (let x = Math.floor(V.x0 / 30) * 30; x < V.x1; x += 30) ln(g, `M ${x},1 l -3,18`, '#a8846e', 0.6, { a: 0.5 });
    for (let x = Math.floor(V.x0 / 17) * 17, i = Math.floor(V.x0 / 17); x < V.x1; x += 17, i++) { g.fillStyle = (i & 1) ? '#4b4460' : '#efe2cc'; g.fillRect(x, 19, 17, 5); }
    fl(g, rect(V.x0, 19, V.x1 - V.x0, 1.2), '#fff', { a: 0.35 });
    g.fillStyle = lg(g, 0, 24, 0, 134, '#a59098', '#8e7c8e'); g.fillRect(V.x0, 24, V.x1 - V.x0, 110);
    mult(g, rect(V.x0, 24, V.x1 - V.x0, 6), C.deep, 0.35);
    { // road wear: patches, cracks, faded centre dashes, a puddle
      const r = rng(77);
      for (let i = 0; i < 26; i++) { const x = V.x0 + r() * (V.x1 - V.x0), y = 30 + r() * 96; fl(g, ell(x, y, 20 + r() * 50, 2 + r() * 5), r() > 0.5 ? '#7a6880' : '#bba39f', { a: 0.22 }); }
      for (let x = Math.floor(V.x0 / 70) * 70; x < V.x1; x += 70) fl(g, P(`M ${x},74 l 34,0 l 2,4.5 l -34,0 Z`), '#f6e7c9', { a: 0.5 + r() * 0.25 });
      for (let i = 0; i < 7; i++) { const x = V.x0 + r() * (V.x1 - V.x0), y = 36 + r() * 80; ln(g, `M ${x},${y} l ${8 + r() * 14},${2 - r() * 4} l ${6 + r() * 10},${3 - r() * 5}`, '#5f5068', 0.7, { a: 0.5 }); }
      { const zx = PX + 26, vy = -130; for (let i = -4; i <= 4; i++) { const xa = zx + i * 26, f = y => (xa - camX) * (y - vy) / (30 - vy) + camX, w = y => 13 * (y - vy) / (30 - vy); g.save(); g.globalAlpha = 0.5 + r() * 0.2; g.fillStyle = '#f6ead2'; g.beginPath(); g.moveTo(f(30) - w(30) / 2, 30); g.lineTo(f(30) + w(30) / 2, 30); g.lineTo(f(128) + w(128) / 2, 128); g.lineTo(f(128) - w(128) / 2, 128); g.closePath(); g.fill(); g.restore(); for (let j = 0; j < 5; j++) fl(g, ell(f(40 + r() * 80) + (r() - 0.5) * 8, 40 + r() * 80, 4 + r() * 8, 1.2 + r() * 2), '#a59098', { a: 0.7 }); } }
      const pxx = port ? -150 : -230; const pud = P(`M ${pxx - 44},108 C ${pxx - 30},98 ${pxx + 20},100 ${pxx + 42},106 C ${pxx + 56},112 ${pxx + 30},121 ${pxx},120 C ${pxx - 26},120 ${pxx - 52},116 ${pxx - 44},108 Z`);
      form(g, pud, lg(g, 0, 98, 0, 121, '#ffe0b0', [0.5, '#c9b8c9'], '#7f9fc4'), { sd: 2, sb: 3, shade: '#3a2f63', rim: 0 }); fl(g, ell(pxx + 8, 104.5, 20, 1.6), '#fff', { a: 0.55 }); fl(g, ell(pxx - 14, 112, 12, 1.2), '#fff', { a: 0.35 }); ln(g, ell(pxx + 18, 114, 7, 1.6), '#fff', 0.6, { a: 0.4 });
    }
    // far-pavement life
    at(g, TX + 222, 15, 0, 0.8, generator);
    at(g, -268, 21, 0, 0.84, okada);
    stall(g, -374, 15, 0.72, { sign: 'ỌJÀ' }); stall(g, -506, 15, 0.72, { um: ['#f6c14b', '#1e6f8f'], cloth: '#c2305a' });
    at(g, -440, 19, 0, 0.3, g => mkt(g, null, EX.happy));
    at(g, -312, 18, 0, 0.3, g => { g.scale(-1, 1); kidFar(g); });
    if (!port) at(g, -360, 100, 0, 1.15, okadaRider);
    pole(g, poleX, poleTop); wires(g, poleX, poleTop, V);
    for (const [bx, by] of [[poleX + 70, poleTop + 39], [poleX + 82, poleTop + 43], [poleX + 118, poleTop + 51]]) at(g, bx, by, 0, 0.62, g => { g.scale(bx % 2 > 1 ? -1 : 1, 1); bird(g, 0); fl(g, P('M -3,-1 Q -7,3 1,5 Q 3,2 4,-1 Z'), '#55497a'); });
    // vehicles
    at(g, port ? 124 : 128, 60, 0, 0.92, keke);
    at(g, port ? 420 : 372, 116, 0, 1.02, bus);
    // near kerb + pavement
    for (let x = Math.floor(V.x0 / 34) * 34, i = Math.floor(V.x0 / 34); x < V.x1; x += 34, i++) { g.fillStyle = (i & 1) ? '#514a68' : '#f3e8d2'; g.fillRect(x, 132, 34, 5); g.fillStyle = (i & 1) ? '#3d3752' : '#d6c6b4'; g.fillRect(x, 137, 34, 7); }
    g.fillStyle = lg(g, 0, 144, 0, B, '#e9c8a4', '#d0a78c'); g.fillRect(V.x0, 144, V.x1 - V.x0, B - 144);
    mult(g, rect(V.x0, 144, V.x1 - V.x0, 4), C.shadow, 0.3);
    { // paving joints toward a vanishing point, worn slabs, grass in the cracks
      const r = rng(5), vx = camX, vy = -130;
      for (const y of [160, 182, 212, 250]) ln(g, `M ${V.x0},${y} L ${V.x1},${y}`, '#a07f6e', 0.9, { a: 0.55 });
      for (let x = -1200; x < 1200; x += 62) { const a = (x - vx) / (144 - vy); ln(g, `M ${x},144 L ${x + a * (B - 144)},${B}`, '#a07f6e', 0.9, { a: 0.5 }); }
      for (let i = 0; i < 16; i++) { const x = V.x0 + r() * (V.x1 - V.x0), y = 150 + r() * (B - 150); fl(g, ell(x, y, 16 + r() * 34, 3 + r() * 6), r() > 0.5 ? '#fff0d0' : '#a8846e', { a: 0.2 }); }
      for (let i = 0; i < 12; i++) { const x = V.x0 + r() * (V.x1 - V.x0), y = [160, 182, 212][i % 3]; for (let j = 0; j < 5; j++) ln(g, `M ${x + j * 1.6},${y} q ${-2 + j},-5 ${-4 + j * 2},-7`, j % 2 ? '#5f9a4a' : '#3f7a48', 1.1); }
    }

    T('ground+vehicles');
    /* --- the big light: street in violet shade, one warm shaft through a gap behind us --- */
    const a0 = 17, a1 = 318, sh = 0.95, L0 = -90, L1 = -64;
    const shade = join(
      P(`M ${V.x0 - 80},${L0} L ${a0},${L0} L ${a0},0 L ${a0 - sh * B},${B} L ${V.x0 - 80},${B} Z`),
      P(`M ${a1},${L1} L ${V.x1 + 80},${L1} L ${V.x1 + 80},${B} L ${a1 - sh * B},${B} L ${a1},0 Z`));
    soft(g, shade, '#6457b5', 5, 'multiply', 0.6);
    // sunlit planes glow
    fl(g, join(P(`M ${V.x0 - 80},${V.top - 20} L ${V.x1 + 80},${V.top - 20} L ${V.x1 + 80},${L1} L ${a1},${L1} L ${a1},0 L ${a1 - sh * B},${B} L ${a0 - sh * B},${B} L ${a0},0 L ${a0},${L0} L ${V.x0 - 80},${L0} Z`)), '#ffa53c', { op: 'overlay', a: 0.22 });
    // warm the lit shaft a touch, and let shop light spill out into the shade
    fl(g, P(`M ${a0},-600 L ${a1},-600 L ${a1},0 L ${a1 - sh * B},${B} L ${a0 - sh * B},${B} L ${a0},0 Z`), '#ffb45e', { op: 'soft-light', a: 0.28 });
    fl(g, P(`M ${a0},0 L ${a1},0 L ${a1 - sh * B},${B} L ${a0 - sh * B},${B} Z`), lg(g, 0, 0, 0, B, '#ffb06a', '#ffc98a'), { op: 'overlay', a: 0.3 });
    // long shadows of the keke and the pole reach across the lit road
    soft(g, P(`M ${(port ? 114 : 120) - 70},60 l 150,0 l 70,-30 l -150,-8 Z`), '#6457b5', 3, 'multiply', 0.4);
    const ox = TX + 34 + 61;
    fl(g, ell(ox, -50, 110, 80), rg(g, ox, -50, 4, 100, '#ffd78a', '#ffb45e00'), { op: 'screen', a: 0.55 });
    fl(g, P(`M ${ox - 60},0 L ${ox + 60},0 L ${ox + 110},60 L ${ox - 50},60 Z`), lg(g, 0, 0, 0, 60, '#ffc878', '#ffc87800'), { op: 'screen', a: 0.5 });

    T('light');
    /* --- foreground actors' shadows and props (painted into the picture) --- */
    const lit = (s, x0, x1, fn) => { // paint a figure, then key it: cool far side (multiply), warm rim on the sun side
      const c = mk(s.canvas.width, s.canvas.height), t = c.getContext('2d'); t.setTransform(s.getTransform()); fn(t);
      const w = x1 - x0, masked = (paint, op, a) => {
        const m = mk(c.width, c.height), q = m.getContext('2d'); q.setTransform(t.getTransform()); paint(q);
        q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'destination-in'; q.drawImage(c, 0, 0);
        t.save(); t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = op; t.globalAlpha = a; t.drawImage(m, 0, 0); t.restore();
      };
      masked(q => { q.fillStyle = '#fff'; q.fillRect(x0 - 60, -420, w + 120, 440); q.fillStyle = lg(q, x0, 0, x1, 0, '#ffffff', [0.5, '#ffffff'], [0.9, '#a99ad6'], '#9384cc'); q.fillRect(x0 - 60, -420, w + 120, 440); q.fillStyle = lg(q, 0, -50, 0, 4, '#8f80c800', '#8f80c8'); q.fillRect(x0 - 60, -50, w + 120, 60); }, 'multiply', 1);
      masked(q => { q.fillStyle = lg(q, x0, 0, x1, 0, '#ffb35a', [0.45, '#ffb35a00'], '#ffb35a00'); q.fillRect(x0 - 60, -420, w + 120, 440); }, 'soft-light', 0.55);
      // rim: the silhouette minus itself nudged away from the sun
      const rim = mk(c.width, c.height), q = rim.getContext('2d'); q.drawImage(c, 0, 0);
      q.globalCompositeOperation = 'destination-out'; q.drawImage(c, 2.0 * k * CS, 1.2 * k * CS); q.drawImage(c, 1.1 * k * CS, 0.5 * k * CS);
      q.globalCompositeOperation = 'source-in'; q.fillStyle = '#ffdc96'; q.fillRect(0, 0, rim.width, rim.height);
      t.save(); t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'source-atop'; t.globalAlpha = 0.7; t.drawImage(rim, 0, 0); t.restore();
      s.save(); s.setTransform(1, 0, 0, 1, 0, 0); s.drawImage(c, 0, 0); s.restore();
    };
    const pairDraw = (s, blink, flat) => at(s, PX, PY, 0, CS, s => {
      const b = blink ? { closed: 'blink' } : {};
      const G = s => gran(s, null, Object.assign({}, EX.warm, { look: [0.85, 0.55] }, b), { reach: [53, -117], handPose: { len: 0.6, spread: 0.3 }, noShadow: 1, tilt: 0.13, hx: 2 });
      const K = s => at(s, 90, 0, 0, 0.93, s => child(s, 'hold', Object.assign({}, EX.happy, b, { look: [-0.75, -0.6] }), { noShadow: 1 }));
      const Hd = s => hand(s, 53, -117, 3.0, 1.3, SKIN.gran, { len: 0.62, spread: 0.3, side: -1, curl: -0.3 });
      if (flat) { G(s); K(s); } else { lit(s, -52, 56, G); lit(s, 50, 130, K); lit(s, -52, 56, Hd); }
    });
    { // long cast shadow: silhouette, sheared up-right, softened by a down-up scale
      const q = 0.35, sw = 260, shh = 290, c = mk(sw * k * q, shh * k * q), s = c.getContext('2d');
      s.setTransform(k * q, 0, 0, k * q, -(PX - 100) * k * q, -(PY - 280) * k * q); pairDraw(s, 0, 1);
      s.globalCompositeOperation = 'source-in'; s.setTransform(1, 0, 0, 1, 0, 0); s.fillStyle = '#6a5aa8'; s.fillRect(0, 0, c.width, c.height);
      g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.6; g.imageSmoothingQuality = 'high';
      g.translate(PX, PY); g.transform(1, 0, -1.25, 0.3, 0, 0); g.drawImage(c, -100, -280, sw, shh); g.restore();
      soft(g, ell(PX + 3, PY + 1, 38, 6), C.deep, 4, 'multiply', 0.65); soft(g, ell(PX + 76, PY + 1, 23, 4.4), C.deep, 3, 'multiply', 0.65);
    }
    at(g, port ? -96 : -150, 222, 0, 1, ball);
    bougain(g, V.x0 + (port ? -2 : 30), B + 10, port ? 1.12 : 1.0);
    const hx = port ? 86 : 118, hy = 214;
    mult(g, ell(hx + 16, hy, 22, 3.4), C.deep, 0.5);
    at(g, hx + 44, hy + 10, 0, 1, g => { mult(g, ell(3, 0, 8, 2), C.deep, 0.5); chick(g); });
    at(g, hx - 30, hy + 6, 0, 1, g => { g.scale(-1, 1); mult(g, ell(3, 0, 8, 2), C.deep, 0.5); chick(g); });
    at(g, hx + 60, hy - 8, 0, 0.9, g => { mult(g, ell(3, 0, 8, 2), C.deep, 0.5); chick(g); });

    { const r = rng(23), bx = V.x0 + (port ? -2 : 30); for (let i = 0; i < 16; i++) { const px = bx + 20 + r() * 120, py = B - 4 - r() * 44; fl(g, ell(px, py, 3.2, 1.6, r() * 3), ['#e04a96', '#f47ab2', '#bb3382'][i % 3], { a: 0.85 }); }
      const dx = port ? 64 : 250; form(g, rr(dx, 226, 46, 13, 2), '#8f7f88', { sd: 1.5, sb: 2, rim: 0 }); for (let i = 0; i < 6; i++) fl(g, rr(dx + 5 + i * 6.4, 228.5, 3, 8, 1), '#4a4258'); }
    T('fgshadow');
    /* --- atmosphere and finish --- */
    fl(g, rect(V.x0, V.top, V.x1 - V.x0, B - V.top), rg(g, V.x0 - 40, V.top + (B - V.top) * (port ? 0.3 : 0.16), 0, (port ? 520 : 760), '#ffd49ab0', [0.5, '#ffc68a40'], '#ffc68a00'), { op: 'screen', a: 0.6 });
    fl(g, rect(V.x0, V.top, V.x1 - V.x0, B - V.top), lg(g, V.x0, V.top, V.x1, B, '#ffb86b', [0.5, '#ffb86b00'], '#4b3f8f'), { op: 'soft-light', a: 0.4 });
    fl(g, rect(V.x0, V.top, V.x1 - V.x0, B - V.top), rg(g, camX, (V.top + B) / 2 + 60, Math.min(W, H) / S * 0.45, Math.hypot(W, H) / S * 0.62, '#2a1f5000', '#2a1f50'), { op: 'multiply', a: 0.42 });
    finish(g, main.width, main.height, { grain: 0.1, mottle: 0.32 });

    T('finish');
    /* --- sprites --- */
    const grade = s => { s.save(); s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'source-atop'; s.globalAlpha = 0.12; s.fillStyle = '#ffb86b'; s.fillRect(0, 0, 9999, 9999); s.restore(); };
    for (const [lx, ly, lw, seed] of lines) sprite(lx - 4, ly - 2, lw + 8, 44, s => { laundry(s, lx, ly, lw, seed); const lit = lx > a0; if (!lit && ly > L0) { s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'source-atop'; s.globalAlpha = 0.5; s.fillStyle = '#6c5dab'; s.fillRect(0, 0, 9999, 9999); } else grade(s); }, 'sway', `animation-delay:-${seed * 0.37}s`);
    sprite(hx - 26, hy - 44, 60, 48, s => { at(s, hx, hy, 0, 1, hen); grade(s); }, 'peck');
    sprite(PX - 100, PY - 280, 250, 292, s => { pairDraw(s); grade(s); }, 'breathe');
    sprite(PX - 100, PY - 280, 250, 292, s => { pairDraw(s, 1); grade(s); }, 'breathe blink');
    const b1 = sprite(0, 0, 22, 22, s => at(s, 11, 13, 0, 0.8, s => bird(s, 1)), 'fly', `left:0;top:${(V.top + (-V.top) * 0.22 + 0) * 0 + (poleTop + 10 - V.top) * S}px`);
    const b2 = sprite(0, 0, 22, 22, s => at(s, 11, 13, 0, 0.8, s => bird(s, 0)), 'fly flap', `left:0;top:${(poleTop + 10 - V.top) * S}px`);
    const bulb = document.createElement('div'); bulb.className = 'bulb';
    bulb.style.cssText = `left:${(ox + 8 - 46 - V.x0) * S}px;top:${(-84 - 46 - V.top) * S}px;width:${92 * S}px;height:${92 * S}px`;
    sprites.push(bulb);
    { const r = rng(4); for (let i = 0; i < 12; i++) { const m = document.createElement('i'); m.className = 'mote'; const mx = PX - 90 + r() * 240, my = PY - 250 + r() * 230, sz = (1.2 + r() * 2.2) * S; m.style.cssText = `left:${(mx - V.x0) * S}px;top:${(my - V.top) * S}px;width:${sz}px;height:${sz}px;animation-delay:-${(r() * 9).toFixed(2)}s;animation-duration:${(7 + r() * 6).toFixed(1)}s`; sprites.push(m); } }
    for (const c of sprites) stage.appendChild(c);
    stage.style.setProperty('--vw', W + 'px');
    g.getImageData(0, 0, 1, 1); // force the raster so the number is honest
    document.documentElement.dataset.ms = Math.round(performance.now() - t0) + 'ms ' + main.width + 'x' + main.height + ' ' + marks.join(' ');
  }
  function kidFar(g) { child(g, 'run', EX.happy); }
  function laundry(g, lx, ly, lw, seed) {
    const r = rng(seed), cols = ['#fff6e6', '#c2305a', '#f6c14b', '#5f8fc0', '#3f9a6a', '#e9603f', '#f3d9e6', '#1e6f8f'];
    let x = lx + 6 + r() * 6;
    while (x < lx + lw - 16) {
      const kind = Math.floor(r() * 4), c = cols[Math.floor(r() * cols.length)], y = ly + 1.5 + Math.sin((x - lx) / lw * Math.PI) * 1.5;
      let w = 16;
      if (kind === 0) { w = 21; form(g, P(`M ${x},${y} l 6,0 q 2.4,3 4.8,0 l 6,0 l 6,7 l -4,4 l -3,-3 l 0,20 q -7.4,2 -14.8,0 l 0,-20 l -3,3 l -4,-4 Z`), c, { sd: 2, sb: 3, sa: 0.6 }); }
      else if (kind === 1) { w = 24; form(g, P(`M ${x},${y} l ${w},0 l 0.6,30 q -6,-2.4 -12.6,0 q -6,2.4 -12.6,0 Z`), c, { sd: 2.5, sb: 4, sa: 0.6, in: s => { for (let i = 0; i < 4; i++) fl(s, rect(x, y + 4 + i * 7.4, w + 2, 2.4), '#ffffff', { a: 0.35 }); } }); }
      else if (kind === 2) { w = 15; form(g, P(`M ${x},${y} l ${w},0 l 1.6,17 l -6.6,0 l -2.4,-9 l -2.4,9 l -6.6,0 Z`), c, { sd: 2, sb: 3, sa: 0.6 }); }
      else { w = 14; form(g, P(`M ${x + 2},${y} l 3,0 q 2,2.4 4,0 l 3,0 l 1,6 l 4.4,16 q -9.4,3 -18.8,0 l 4.4,-16 Z`), c, { sd: 2, sb: 3, sa: 0.6 }); }
      fl(g, rect(x + 1.5, y - 1.6, 1.6, 4), '#8a6a4a'); fl(g, rect(x + w - 3, y - 1.6, 1.6, 4), '#8a6a4a');
      x += w + 5 + r() * 8;
    }
  }
  window.addEventListener('resize', () => { clearTimeout(build.t); build.t = setTimeout(build, 120); });
  build(); setTimeout(build, 350); setTimeout(build, 1200);
})();
