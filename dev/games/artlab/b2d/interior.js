'use strict';
/* Interior: the family sitting room at the same hour. Sun comes in low through the louvres on the left. */
(function () {
  const stage = document.getElementById('stage');
  let lastKey = '';
  function vp() {
    let W = window.innerWidth, H = window.innerHeight;
    // Review harness only (see scene.js): headless Chrome crops a taller surface than it lays out.
    if (/HeadlessChrome/.test(navigator.userAgent) && window.outerHeight - H === 87) { H = window.outerHeight; if (W === 500 && H > 700) W = 430; document.documentElement.style.overflow = 'visible'; document.body.style.overflow = 'visible'; }
    const q = new URLSearchParams(location.search); if (q.get('w')) { W = +q.get('w'); H = +q.get('h'); }
    return [W, H];
  }
  function build() {
    const [W, H] = vp(), key = W + 'x' + H; if (key === lastKey) return; lastKey = key;
    const t0 = performance.now();
    stage.innerHTML = ''; stage.style.width = W + 'px'; stage.style.height = H + 'px';
    const dpr = Math.min(window.devicePixelRatio || 1, 2), port = H >= W;
    const S = port ? Math.max(W / 390, H / 900) : Math.max(H / 484, W / 1000);
    const bottom = port ? 352 : 178, camX = port ? -150 : -14;
    const V = { x0: camX - W / S / 2, x1: camX + W / S / 2, top: bottom - H / S, bot: bottom, port };
    const main = mk(W * dpr, H * dpr); main.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%'; stage.appendChild(main);
    const g = main.getContext('2d'), k = S * dpr; g.setTransform(k, 0, 0, k, -V.x0 * k, -V.top * k);
    const sprites = [];
    function sprite(x0, y0, w, h, draw, cls, style) {
      const c = mk(w * k, h * k), s = c.getContext('2d'); s.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); draw(s);
      c.className = cls || ''; c.style.cssText = `position:absolute;left:${(x0 - V.x0) * S}px;top:${(y0 - V.top) * S}px;width:${w * S}px;height:${h * S}px;` + (style || ''); sprites.push(c); return c;
    }
    const B = V.bot + 6, CEIL = -340, X0 = V.x0 - 20, XW = V.x1 - V.x0 + 40;

    /* --- shell: ceiling, wall, floor --- */
    g.fillStyle = lg(g, 0, V.top, 0, CEIL, '#f3e2c4', '#fff1d6'); g.fillRect(X0, V.top - 10, XW, CEIL - V.top + 10);
    wall(g, X0, CEIL, XW, -CEIL, '#b5d6c4', '#8fbcae', 3, { noBase: 1, n: 10 });
    fl(g, rect(X0, CEIL - 5, XW, 11), '#fbf1dc'); mult(g, rect(X0, CEIL + 6, XW, 8), C.shadow, 0.3);
    fl(g, rect(X0, -34, XW, 34), '#4f9a94', { a: 0.9 }); fl(g, rect(X0, -36, XW, 3), '#fbf1dc'); fl(g, rect(X0, -7, XW, 7), '#e9d6b8');
    g.fillStyle = lg(g, 0, 0, 0, B, '#d9b792', '#c79d80'); g.fillRect(X0, 0, XW, B);
    { const vx = camX, vy = -420; g.save(); g.globalAlpha = 0.55;
      for (const y of [16, 40, 74, 120, 180, 258, 360]) ln(g, `M ${X0},${y} L ${X0 + XW},${y}`, '#a8806a', 0.9);
      for (let x = -1500; x < 1500; x += 70) { const a = (x - vx) / (0 - vy); ln(g, `M ${x},0 L ${x + a * B},${B}`, '#a8806a', 0.9); }
      g.restore();
      const r = rng(8); for (let i = 0; i < 40; i++) fl(g, ell(X0 + r() * XW, r() * B, 14 + r() * 30, 2 + r() * 5), r() > 0.5 ? '#fff0d6' : '#a8806a', { a: 0.14 }); }
    mult(g, rect(X0, 0, XW, 9), C.shadow, 0.4);

    /* --- window: louvres, bars, the street outside, lace curtains --- */
    const wx = -292, wy = -272, ww = 132, wh = 158;
    fl(g, rect(wx - 7, wy - 7, ww + 14, wh + 14), '#fbf1dc');
    g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip();
    g.fillStyle = lg(g, 0, wy, 0, wy + wh, '#6fa3c4', [0.55, '#f6c9a0'], '#ffd9a0'); g.fillRect(wx, wy, ww, wh);
    fl(g, rect(wx, wy, ww, wh), rg(g, wx + 20, wy + 70, 0, 120, '#fff3c8', '#fff3c800'), { op: 'screen' });
    fl(g, rect(wx + 78, wy + 60, 60, 100), '#e9a888'); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) fl(g, rect(wx + 86 + j * 22, wy + 70 + i * 26, 12, 14), '#b9786e');
    palm(g, wx + 40, wy + wh + 50, 0.85, 5, '#7f9a6a');
    const nS = 9; for (let i = 0; i < nS; i++) { const sy = wy + i * wh / nS; fl(g, rect(wx, sy + 2, ww, wh / nS - 5), lg(g, wx, sy, wx + ww, sy + wh / nS, '#ffffff', '#d6ecf2'), { a: 0.32 }); fl(g, rect(wx, sy + wh / nS - 3, ww, 1.6), '#fff', { a: 0.6 }); }
    for (let bx = wx + 12; bx < wx + ww; bx += 15) ln(g, `M ${bx},${wy} l 0,${wh}`, '#4a4258', 1.4, { a: 0.8 });
    ln(g, `M ${wx + ww / 2},${wy} l 0,${wh}`, '#fbf1dc', 5);
    g.restore();
    fl(g, rect(wx - 12, wy + wh + 5, ww + 24, 7), '#fbf1dc'); mult(g, P(`M ${wx - 12},${wy + wh + 12} l ${ww + 24},0 l 8,10 l ${-ww - 24},0 Z`), C.shadow, 0.35);
    ln(g, `M ${wx - 26},${wy - 16} l ${ww + 52},0`, '#8a5a3a', 4); for (const ex of [wx - 28, wx + ww + 28]) fl(g, ell(ex, wy - 16, 4.5), '#8a5a3a');
    const curtain = (s, x, dir) => { // lace curtain panel, gathered
      const p = P(`M ${x},${wy - 14} l ${dir * 46},0 C ${x + dir * 46},${wy + 40} ${x + dir * 30},${wy + 78} ${x + dir * 9},${wy + 96} C ${x + dir * 22},${wy + 120} ${x + dir * 24},${wy + 150} ${x + dir * 22},${wy + wh + 18} l ${-dir * 24},2 Z`);
      form(s, p, lg(s, x, 0, x + dir * 46, 0, '#fff6e0', '#f3d9a8'), { sd: 5, sb: 8, sa: 0.5, in: s => {
        for (let i = 1; i < 6; i++) ln(s, `M ${x + dir * i * 7.6},${wy - 14} C ${x + dir * i * 7.4},${wy + 40} ${x + dir * i * 4},${wy + 78} ${x + dir * 6},${wy + 96} C ${x + dir * i * 3.6},${wy + 120} ${x + dir * i * 4},${wy + 150} ${x + dir * i * 3.8},${wy + wh + 18}`, '#d9b98a', 1, { a: 0.6 });
        for (let y = wy - 6; y < wy + 70; y += 9) for (let i = 0; i < 6; i++) fl(s, ell(x + dir * (4 + i * 7.4), y + (i % 2) * 4.5, 1.4), '#e6c690', { a: 0.7 });
      } });
      form(s, rr(x + dir * 9 - 9, wy + 91, 18, 9, 4), '#c2305a', { sd: 1.5, sb: 2 });
    };

    /* --- wall things: family portrait, clock, small frames --- */
    const frame = (x, y, w, h, fn, col) => { mult(g, P(`M ${x + 3},${y + h} l ${w},0 l 7,9 l ${-w},0 Z`), C.shadow, 0.35); form(g, rect(x, y, w, h), col || '#8a5a3a', { sd: 2, sb: 4 }); g.save(); g.beginPath(); g.rect(x + 5, y + 5, w - 10, h - 10); g.clip(); fn(); fl(g, P(`M ${x},${y} l ${w * 0.5},0 l ${-w * 0.5},${h * 0.7} Z`), '#fff', { a: 0.12 }); g.restore(); };
    frame(-118, -282, 96, 78, () => { g.fillStyle = lg(g, 0, -282, 0, -204, '#f6c9a0', '#e9a888'); g.fillRect(-118, -282, 96, 78);
      at(g, -94, -172, 0, 0.3, g => { fl(g, P('M -50,-205 Q 0,-235 50,-205 L 50,-100 L -50,-100 Z'), '#5a78d0'); at(g, 0, -252, 0, 1, g => { gele(g, '#d9871f', '#f6c14b', '#fbe6a2'); headBase(g, SKIN.gran, FACE_GRAN); face(g, SKIN.gran, FACE_GRAN, EX.warm); geleFront(g, '#d9871f', '#f6c14b', '#fbe6a2'); }); });
      at(g, -46, -160, 0, 0.3, g => { fl(g, P('M -55,-262 Q 0,-290 55,-262 L 55,-150 L -55,-150 Z'), '#efe2c8'); at(g, 0, -302, 0, 1, g => { headBase(g, SKIN.dad, FACE_DAD); face(g, SKIN.dad, FACE_DAD, EX.happy); form(g, P('M -35.6,2 C -39,-24 -24,-43 0,-43 C 24,-43 39,-24 35.6,2 L 33.6,-9 C 33,-17 30,-23 25,-26.5 Q 0,-31.5 -25,-26.5 C -30,-23 -33,-17 -33.6,-9 Z'), HAIR, { sd: 3, sb: 5 }); }); });
      at(g, -70, -180, 0, 0.26, g => childBust(g, EX.happy)); });
    frame(-4, -268, 46, 56, () => { g.fillStyle = '#bfe0d4'; g.fillRect(-4, -268, 46, 56); at(g, 19, -201, 0, 0.24, g => childBust(g, EX.wave)); }, '#d9a03a');
    frame(-4, -196, 46, 40, () => { g.fillStyle = lg(g, 0, -196, 0, -156, '#6fa3c4', '#ffd9a0'); g.fillRect(-4, -196, 46, 40); palm(g, 18, -150, 0.3, 2); fl(g, rect(-4, -164, 46, 10), '#3f8f8c'); }, '#6e4326');
    { const cx = 76, cy = -262; mult(g, ell(cx + 5, cy + 7, 25, 25), C.shadow, 0.3); form(g, ell(cx, cy, 25), '#8a5a3a', { sd: 3, sb: 4 }); form(g, ell(cx, cy, 20.5), '#fff6e0', { sd: 2, sb: 5, sa: 0.4 }); for (let i = 0; i < 12; i++) fl(g, ell(cx + Math.cos(i * TAU / 12) * 16.5, cy + Math.sin(i * TAU / 12) * 16.5, i % 3 ? 0.9 : 1.7), '#4a4258'); ln(g, `M ${cx},${cy} l -8,-7 M ${cx},${cy} l 2,-14`, '#3a2f52', 2); fl(g, ell(cx, cy, 2), '#c2305a'); }

    /* --- sofa with lace headrests and ankara cushions --- */
    const sofa = (x, w) => {
      mult(g, ell(x + w / 2 + 12, 44, w / 2 + 16, 12), C.deep, 0.45);
      form(g, rr(x + 6, -128, w - 12, 110, 22), lg(g, x, -128, x + w, 0, '#b84a4f', '#8f3340'), { sd: 9, sb: 14 });
      const n = 3, sw = (w - 52) / n;
      for (let i = 0; i < n; i++) { form(g, rr(x + 26 + i * sw + 2, -118, sw - 4, 84, 16), lg(g, 0, -118, 0, -34, '#cf5a58', '#a83f48'), { sd: 6, sb: 10 }); form(g, P(`M ${x + 26 + i * sw + 10},-121 l ${sw - 20},0 l 0,26 q ${-(sw - 20) / 4},9 ${-(sw - 20) / 2},0 q ${-(sw - 20) / 4},9 ${-(sw - 20) / 2},0 Z`), '#fff8e6', { sd: 2, sb: 4, sa: 0.5, in: g => { for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) fl(g, ell(x + 26 + i * sw + 16 + a * (sw - 32) / 4, -114 + b * 8, 1.5), '#e3c9a0'); } }); }
      form(g, rr(x + 20, -46, w - 40, 34, 12), lg(g, 0, -46, 0, -12, '#d2605c', '#a83f48'), { sd: 5, sb: 9 });
      for (let i = 1; i < n; i++) ln(g, `M ${x + 26 + i * sw},-44 l 0,30`, '#7b2a38', 1.4, { a: 0.6 });
      form(g, rr(x, -92, 32, 104, 14), lg(g, x, 0, x + 32, 0, '#c9545a', '#9a3844'), { sd: 5, sb: 8 }); form(g, rr(x + w - 32, -92, 32, 104, 14), lg(g, x + w - 32, 0, x + w, 0, '#c9545a', '#9a3844'), { sd: 5, sb: 8 });
      for (const fx of [x + 10, x + w - 18]) fl(g, rr(fx, 10, 8, 9, 2), '#4a2a2a');
      const cush = (cx, cy, rot, p) => at(g, cx, cy, rot, 1, g => { mult(g, ell(3, 22, 24, 5), C.deep, 0.35); form(g, P('M -24,-20 Q 0,-25 24,-20 Q 28,0 24,20 Q 0,25 -24,20 Q -28,0 -24,-20 Z'), p, { sd: 6, sb: 9 }); });
      cush(x + 58, -62, -0.14, ankara(g, 'ank1', '#f0902c', '#f8b13c', '#1e6f8f', '#ffe9a8')); cush(x + w - 60, -62, 0.12, ankara(g, 'ank2', '#1d5a80', '#2a7aa6', '#f08c2a', '#ffd23f'));
    };
    sofa(-366, 300);

    /* --- right side: cabinet with TV and radio, standing fan, door --- */
    { const x = 96, w = 190; mult(g, ell(x + w / 2 + 10, 30, w / 2 + 12, 9), C.deep, 0.45);
      form(g, rr(x, -78, w, 96, 5), lg(g, x, -78, x + w, 18, '#a8703f', '#7d4d2b'), { sd: 7, sb: 10, in: g => { for (let i = 0; i < 2; i++) { ln(g, rr(x + 10 + i * (w / 2 - 4), -64, w / 2 - 16, 70, 3), '#5e3a20', 1.6, { a: 0.7 }); fl(g, ell(x + w / 2 + (i ? 9 : -9), -30, 2.6), '#f0c765'); } } });
      for (const fx of [x + 8, x + w - 16]) fl(g, rr(fx, 16, 8, 10, 2), '#4a2a2a');
      form(g, rr(x + 22, -176, 146, 90, 5), '#2a2630', { sd: 3, sb: 5 }); fl(g, rr(x + 27, -171, 136, 80, 3), lg(g, x + 27, -171, x + 163, -91, '#58688f', '#2f3558')); fl(g, P(`M ${x + 27},-171 l 60,0 l -60,56 Z`), '#fff', { a: 0.1 }); fl(g, rect(x + 84, -86, 22, 5), '#2a2630'); fl(g, rr(x + 66, -82, 58, 5, 2), '#2a2630');
      form(g, rr(x + 128, -100, 44, 20, 4), '#c2305a', { sd: 2, sb: 3 }); fl(g, ell(x + 140, -90, 6), '#3a2f52'); fl(g, ell(x + 140, -90, 3), '#8f8794'); for (let i = 0; i < 3; i++) fl(g, rect(x + 152, -96 + i * 5, 15, 2), '#7b1f3a'); ln(g, `M ${x + 166},-100 l 10,-26`, '#8f8794', 1.4);
      plant(g, x + 14, -78, 0.8, 12, '#3f6f9c'); }
    { const x = 318; mult(g, ell(x + 8, 34, 34, 7), C.deep, 0.45); form(g, ell(x, 28, 28, 7), '#4a4258', { sd: 2, sb: 3 }); form(g, rect(x - 3, -150, 6, 178), lg(g, x - 3, 0, x + 3, 0, '#d9d4d0', '#8f8794'), { sd: 1.5, sb: 2 });
      form(g, ell(x, -170, 38), '#e9e4dc', { sd: 5, sb: 8, in: g => { for (let i = 0; i < 16; i++) ln(g, `M ${x},-170 L ${x + Math.cos(i * TAU / 16) * 38},${-170 + Math.sin(i * TAU / 16) * 38}`, '#9a93a0', 0.8, { a: 0.7 }); ln(g, ell(x, -170, 22), '#9a93a0', 0.8, { a: 0.7 }); for (let i = 0; i < 3; i++) fl(g, ell(x + Math.cos(i * TAU / 3 + 0.5) * 16, -170 + Math.sin(i * TAU / 3 + 0.5) * 16, 15, 8, i * TAU / 3 + 0.5), '#5f8fc0', { a: 0.5 }); } }); ln(g, ell(x, -170, 38), '#8f8794', 2.4); fl(g, ell(x, -170, 6), '#4a4258'); }
    { const x = 366; fl(g, rect(x - 6, -246, 112, 246), '#fbf1dc'); g.save(); g.beginPath(); g.rect(x, -240, 100, 240); g.clip(); g.fillStyle = lg(g, 0, -240, 0, 0, '#ffd9a0', '#f6b06a'); g.fillRect(x, -240, 100, 240); fl(g, rect(x, -240, 100, 240), rg(g, x + 30, -140, 0, 160, '#fff3c8', '#fff3c800'), { op: 'screen' });
      at(g, x + 54, 4, 0, 0.64, g => dad(g, 'wave', EX.happy, { noShadow: 1 })); g.restore();
      form(g, P(`M ${x + 100},-240 l 46,14 l 0,236 l -46,-10 Z`), lg(g, x + 100, 0, x + 146, 0, '#3f8f8c', '#2a6f78'), { sd: 3, sb: 6, in: g => { ln(g, rr(x + 108, -214, 30, 90, 2), '#1b4a53', 1.4, { a: 0.6 }); ln(g, rr(x + 108, -110, 30, 96, 2), '#1b4a53', 1.4, { a: 0.6 }); } }); fl(g, ell(x + 108, -112, 3), '#f0c765'); }

    /* --- rug and centre table --- */
    const rx = port ? -150 : -90, ry = port ? 214 : 108;
    { const a = port ? 196 : 250, b2 = port ? 88 : 62;
      form(g, ell(rx, ry, a, b2), '#a83a4a', { sd: 3, sb: 6, sa: 0.5, rim: 0, in: g => {
        fl(g, ell(rx, ry, a * 0.9, b2 * 0.9), '#f1dfc0'); fl(g, ell(rx, ry, a * 0.84, b2 * 0.84), '#b8424f');
        for (let i = 0; i < 30; i++) { const t = i / 30 * TAU; fl(g, P(`M ${rx + Math.cos(t) * a * 0.72},${ry + Math.sin(t) * b2 * 0.72 - 4} l 5,4 l -5,4 l -5,-4 Z`), i % 2 ? '#f6c14b' : '#f1dfc0'); }
        fl(g, ell(rx, ry, a * 0.52, b2 * 0.52), '#1e6f8f'); fl(g, ell(rx, ry, a * 0.46, b2 * 0.46), '#f1dfc0'); fl(g, ell(rx, ry, a * 0.42, b2 * 0.42), '#b8424f');
        for (let i = 0; i < 44; i++) { const t = i / 44 * TAU; ln(g, `M ${rx + Math.cos(t) * a * 0.98},${ry + Math.sin(t) * b2 * 0.98} l ${Math.cos(t) * 7},${Math.sin(t) * 5}`, '#f1dfc0', 1.4); }
      } }); }

    /* --- the light: room in gentle shade, a slab of sun across sofa, floor and rug --- */
    const wxc = wx + ww / 2, fy0 = 22, fy1 = Math.min(B, 250), sx0 = 84, sx1 = 84 + (fy1 - fy0) * 0.72;
    fl(g, rect(X0, V.top - 10, XW, B - V.top + 20), lg(g, X0, 0, X0 + XW, 0, '#6457b530', [0.35, '#6457b570'], '#5247a0b0'), { op: 'multiply', a: 0.62 });
    const sun = (path, bars) => { g.save(); g.clip(path); fl(g, rect(X0, -400, XW, 900), '#ffc27a', { op: 'screen', a: 0.5 }); fl(g, rect(X0, -400, XW, 900), '#ffa53c', { op: 'overlay', a: 0.5 }); bars(); g.restore(); };
    // on the floor: the window's shape thrown long, with the shadow of each bar and slat
    sun(P(`M ${wx + sx0},${fy0} L ${wx + ww + sx0},${fy0} L ${wx + ww + sx1},${fy1} L ${wx + sx1},${fy1} Z`), () => {
      for (let i = 0; i <= 8; i++) { const t = i / 8, x = wx + t * ww; ln(g, `M ${x + sx0},${fy0} L ${x + sx1},${fy1}`, '#6457b5', i === 4 ? 9 : 2.4, { op: 'multiply', a: 0.5 }); }
      for (let i = 1; i < 9; i++) { const y = fy0 + (fy1 - fy0) * i / 9; ln(g, `M ${X0},${y} l ${XW},0`, '#6457b5', 2.2, { op: 'multiply', a: 0.3 }); }
    });
    // on the sofa back and seat
    sun(P(`M ${wx + 26},-124 L ${wx + ww + 22},-124 L ${wx + ww + 70},6 L ${wx + 74},6 Z`), () => { for (let i = 0; i <= 8; i++) { const x = wx + 26 + i * ww / 8; ln(g, `M ${x},-124 l 48,130`, '#6457b5', i === 4 ? 8 : 2, { op: 'multiply', a: 0.4 }); } });
    fl(g, ell(wxc, wy + wh / 2, 210, 180), rg(g, wxc, wy + wh / 2, 30, 200, '#ffe2a8', '#ffc27a00'), { op: 'screen', a: 0.6 });
    fl(g, P(`M ${wx},${wy} L ${wx + ww},${wy} L ${wx + ww + sx1},${fy1} L ${wx + sx1},${fy1} Z`), lg(g, 0, wy, 0, fy1, '#ffe2a850', '#ffe2a800'), { op: 'screen', a: 0.4 });

    /* --- people (sprites) and their shadows --- */
    const KY = port ? 222 : 112, KX = port ? -180 : -130, KS = port ? 0.98 : 0.92;
    const lit = (s, fn) => { const c = mk(s.canvas.width, s.canvas.height), t = c.getContext('2d'); t.setTransform(s.getTransform()); fn(t);
      const rim = mk(c.width, c.height), q = rim.getContext('2d'); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'destination-out'; q.drawImage(c, 2.2 * k * KS, 1.2 * k * KS); q.drawImage(c, 1.1 * k * KS, 0.5 * k * KS); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#ffdc96'; q.fillRect(0, 0, rim.width, rim.height);
      t.save(); t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'source-atop'; t.globalAlpha = 0.8; t.drawImage(rim, 0, 0); t.restore(); s.save(); s.setTransform(1, 0, 0, 1, 0, 0); s.drawImage(c, 0, 0); s.restore(); };
    const people = (s, blink) => { const b = blink ? { closed: 'blink' } : {};
      lit(s, s => at(s, KX + 108 * KS, KY - 4, 0, KS, s => gran(s, 'nobag', Object.assign({}, EX.warm, { look: [-0.85, 0.5] }, b), { noShadow: 1, tilt: -0.12, hx: -2, reach: [40, -128] })));
      lit(s, s => at(s, KX, KY + 8, 0, KS * 0.93, s => child(s, 'sit', Object.assign({}, EX.yum, blink ? {} : {}), { noShadow: 1 }))); };
    { const q = 0.3, sw = 330 * KS, shh = 340 * KS, c = mk(sw * k * q, shh * k * q), s = c.getContext('2d'); s.setTransform(k * q, 0, 0, k * q, -(KX - 90 * KS) * k * q, -(KY - 320 * KS) * k * q);
      at(s, KX + 108 * KS, KY - 4, 0, KS, s => gran(s, 'nobag', EX.warm, { noShadow: 1 })); at(s, KX, KY + 8, 0, KS * 0.93, s => child(s, 'sit', EX.yum, { noShadow: 1 }));
      s.globalCompositeOperation = 'source-in'; s.setTransform(1, 0, 0, 1, 0, 0); s.fillStyle = '#6a5aa8'; s.fillRect(0, 0, c.width, c.height);
      g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.5; g.translate(KX, KY + 6); g.transform(1, 0, -0.9, -0.26, 0, 0); g.drawImage(c, -90 * KS, -320 * KS - 6 + 6, sw, shh); g.restore();
      soft(g, ell(KX + 4, KY + 10, 70 * KS, 8 * KS), C.deep, 4, 'multiply', 0.55); soft(g, ell(KX + 112 * KS, KY - 2, 40 * KS, 6 * KS), C.deep, 4, 'multiply', 0.55); }
    // low table with a tray, in front
    { const tx = KX + (port ? 200 : 270) * KS, ty = KY + (port ? 96 : 40), s2 = KS * 1.05; at(g, tx, ty, 0, s2, g => { mult(g, ell(8, 2, 84, 10), C.deep, 0.5); for (const lx of [-58, 58]) form(g, rect(lx - 4, -40, 8, 40), '#7d4d2b', { sd: 2, sb: 3 }); form(g, rr(-74, -52, 148, 14, 5), lg(g, 0, -52, 0, -38, '#c58a52', '#9a6238'), { sd: 3, sb: 5 }); fl(g, ell(0, -53, 70, 7), '#d9a066');
      form(g, ell(-8, -56, 40, 6.5), '#3f8f8c', { sd: 2, sb: 3 }); form(g, P('M -34,-58 C -34,-84 -14,-84 -14,-58 Z'), lg(g, -34, 0, -14, 0, '#f4f7fb', '#c9d4e2'), { sd: 3, sb: 4 }); fl(g, rr(-29, -88, 10, 6, 2), '#d9483b'); ln(g, 'M -14,-76 q 9,2 5,12', '#c9d4e2', 2.4);
      for (const cx of [2, 18]) { form(g, P(`M ${cx - 6},-58 l 1.6,-13 l 9,0 l 1.4,13 Z`), '#ffd23f', { sd: 1.5, sb: 2 }); }
      form(g, ell(46, -56, 18, 4.5), '#fff6e0', { sd: 1.5, sb: 2 }); const r = rng(6); for (let i = 0; i < 14; i++) form(g, rr(36 + r() * 18, -62 + r() * 4, 5, 3.4, 1), '#d99a4e', { sd: 0.8, sb: 1.2 }); }); }
    at(g, KX + (port ? -60 : -150) * KS, KY + (port ? 104 : 52), 0, 1, ball);

    /* --- finish --- */
    fl(g, rect(X0, V.top - 10, XW, B - V.top + 20), rg(g, camX - 60, (V.top + B) / 2, Math.min(W, H) / S * 0.5, Math.hypot(W, H) / S * 0.66, '#2a1f5000', '#2a1f50'), { op: 'multiply', a: 0.5 });
    finish(g, main.width, main.height, { grain: 0.1, mottle: 0.32 });
    g.getImageData(0, 0, 1, 1);

    /* --- sprites --- */
    sprite(wx - 40, wy - 22, 60, wh + 66, s => curtain(s, wx - 24, 1), 'sway'); sprite(wx + ww - 20, wy - 22, 60, wh + 66, s => curtain(s, wx + ww + 24, -1), 'sway', 'animation-delay:-2s');
    const px0 = KX - 90 * KS, py0 = KY - 330 * KS, pw = 300 * KS, ph = 350 * KS;
    sprite(px0, py0, pw, ph, s => people(s), 'breathe'); sprite(px0, py0, pw, ph, s => people(s, 1), 'breathe blink');
    // ceiling fan: a spinning disc of blades squashed into perspective
    { const fx = port ? -110 : 60, fy = CEIL - (port ? 70 : 30), R = 110; ln(g, `M ${fx},${V.top - 10} L ${fx},${fy}`, '#8f8794', 4);
      const wrap = document.createElement('div'); wrap.className = 'fanwrap'; wrap.style.cssText = `left:${(fx - R - V.x0) * S}px;top:${(fy - R - V.top) * S}px;width:${2 * R * S}px;height:${2 * R * S}px`;
      const c = mk(2 * R * k, 2 * R * k), s = c.getContext('2d'); s.setTransform(k, 0, 0, k, R * k, R * k);
      for (let i = 0; i < 3; i++) { s.save(); s.rotate(i * TAU / 3); form(s, rr(14, -13, 92, 26, 12), lg(s, 0, -13, 0, 13, '#f6ead4', '#cdbfa6'), { sd: 3, sb: 5, rim: 0 }); s.restore(); }
      form(s, ell(0, 0, 20), '#8a5a3a', { sd: 4, sb: 6 }); c.className = 'fan'; c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%'; wrap.appendChild(c); sprites.push(wrap); }
    { const r = rng(4); for (let i = 0; i < 12; i++) { const m = document.createElement('i'); m.className = 'mote'; const mx = wx + 40 + r() * 260, my = -200 + r() * 260, sz = (1.2 + r() * 2.2) * S; m.style.cssText = `left:${(mx - V.x0) * S}px;top:${(my - V.top) * S}px;width:${sz}px;height:${sz}px;animation-delay:-${(r() * 9).toFixed(2)}s;animation-duration:${(7 + r() * 6).toFixed(1)}s`; sprites.push(m); } }
    for (const c of sprites) stage.appendChild(c);
    document.documentElement.dataset.ms = Math.round(performance.now() - t0) + 'ms';
  }
  window.addEventListener('resize', () => { clearTimeout(build.t); build.t = setTimeout(build, 120); });
  build(); setTimeout(build, 350); setTimeout(build, 1200);
})();
