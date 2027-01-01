// Brush, paint and wall. Everything is opaque; tone changes are hard edges.
// A path is written "x,y x,y! x,y": a smooth line through the points, "!" marks a corner.
'use strict';
let seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const rr = (a, b) => a + (b - a) * rnd();
const reseed = n => { seed = n >>> 0; };

// The tins. Eight colours; everything else is one of these cut with white, black or a neighbour.
const T = {
  white: '#ece4d0', yellow: '#dba02c', red: '#a33a2a', earth: '#b1714c',
  green: '#23523a', blue: '#27609c', grey: '#aebbb6', black: '#211c1b'
};
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const dk = (c, t = .3) => mix(c, T.black, t), lt = (c, t = .3) => mix(c, T.white, t);

let g; // current 2D context
const use = c => { g = c; };

const cache = new Map();
function pts(d) {
  if (Array.isArray(d)) return d;
  if (cache.has(d)) return cache.get(d);
  const P = [];
  for (const s of d.trim().split(/\s+/)) { const c = s.endsWith('!'), [x, y] = s.replace('!', '').split(',').map(Number); P.push({ x, y, c }); }
  cache.set(d, P); return P;
}
let WARP = null; // optional bend of head coordinates (children carry the features lower)
const warped = (f, fn) => { const o = WARP; WARP = f; fn(); WARP = o; };
function flat(d, closed) {
  let P = pts(d).map(p => Array.isArray(p) ? { x: p[0], y: p[1], c: p[2] } : p); if (WARP) P = P.map(p => { const q = WARP(p.x, p.y); return { x: q[0], y: q[1], c: p.c }; });
  const n = P.length, out = [];
  const at = i => closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const b = at(i), c = at(i + 1), a = b.c ? b : at(i - 1), e = c.c ? c : at(i + 2), N = Math.max(2, Math.min(12, Math.hypot(c.x - b.x, c.y - b.y) / 5 | 0));
    if (b.c && c.c) { out.push([b.x, b.y]); continue; }
    for (let k = 0; k < N; k++) {
      const t = k / N, t2 = t * t, t3 = t2 * t, f = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * t3);
      out.push([f('x'), f('y')]);
    }
  }
  if (!closed) out.push([P[n - 1].x, P[n - 1].y]);
  return out;
}
function trace(F, close) { g.beginPath(); F.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (close) g.closePath(); }
const box = F => F.reduce((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [1e9, 1e9, -1e9, -1e9]);

// Filled shape: one coat, with the bristle tracks of that coat left in it.
function paint(d, col, o = {}) {
  const F = flat(d, true); trace(F, true); g.fillStyle = col; g.fill();
  const b = box(F), W = b[2] - b[0], H = b[3] - b[1], area = W * H;
  if (o.coat === 0) return F;
  g.save(); trace(F, true); g.clip();
  const a = (o.dir ?? 80) * Math.PI / 180, L = Math.hypot(W, H), bw = o.bw || Math.max(2.5, Math.min(18, Math.sqrt(area) / 7)), n = Math.min(60, L / bw * 1.1 * (o.coat || 1));
  g.translate((b[0] + b[2]) / 2, (b[1] + b[3]) / 2); g.rotate(a);
  for (let i = 0; i < n; i++) {
    const y = rr(-L / 2, L / 2), x = rr(-L / 2, L / 3), l = rr(L * .2, L * .8), up = rnd() < .5;
    tuft(x, y, l, bw * rr(.6, 1.4), up ? lt(col, rr(.05, .17)) : dk(col, rr(.04, .15)));
  }
  g.restore(); return F;
}
// A straight pass of a flat brush along +x, tracks parting as it runs dry.
function tuft(x, y, l, w, col) {
  const n = Math.max(3, Math.min(14, w / 1.1)), s = w / n; g.strokeStyle = col; g.lineCap = 'butt';
  g.beginPath(); g.lineWidth = s * .9;
  for (let i = 0; i < n; i++) { if (rnd() < .22) continue; const yy = y + (i - n / 2) * s, e = l * (1 - rnd() * rnd() * .7); g.moveTo(x + rnd() * l * .08, yy); g.lineTo(x + e, yy + rr(-.4, .4)); }
  g.stroke();
}
const inside = (d, fn) => { g.save(); trace(flat(d, true), true); g.clip(); fn(); g.restore(); };
const at = (x, y, s, r, fn, sy) => { g.save(); g.translate(x, y); if (r) g.rotate(r * Math.PI / 180); if (s !== 1) g.scale(s, sy || Math.abs(s)); fn(); g.restore(); };

// A line made with a pointed brush: pressure swells and lifts, and the hand is not steady.
function line(d, col, w, o = {}) {
  const F = flat(d, o.closed); if (F.length < 2) return; if (o.closed) F.push(F[0]);
  let L = 0; const D = [0]; for (let i = 1; i < F.length; i++) D.push(L += Math.hypot(F[i][0] - F[i - 1][0], F[i][1] - F[i - 1][1]));
  const step = Math.max(1.5, Math.min(6, L / 14)), A = [], B = [], ph = rnd() * 9, t0 = o.t0 ?? .35, t1 = o.t1 ?? .15; let j = 1;
  for (let s = 0; s <= L + .01; s += step) {
    while (j < D.length - 1 && D[j] < s) j++;
    const t = (s - D[j - 1]) / ((D[j] - D[j - 1]) || 1), p = F[j - 1], q = F[j], x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t, dx = q[0] - p[0], dy = q[1] - p[1], m = Math.hypot(dx, dy) || 1;
    const u = s / L, pr = o.even ? 1 : Math.min(1, t0 + u * 5) * Math.min(1, t1 + (1 - u) * 3.2) * (.84 + .2 * Math.sin(ph + s * .045));
    const h = w * pr / 2 * rr(.9, 1.1), wob = Math.sin(ph * 2 + s * .11) * w * .07;
    A.push([x - dy / m * (h + wob), y + dx / m * (h + wob)]); B.push([x + dy / m * (h - wob), y - dx / m * (h - wob)]);
  }
  trace(A.concat(B.reverse()), true); g.fillStyle = col; g.fill();
}
// A loaded flat brush drawn along a path; the tail breaks into separate hairs.
function stroke(d, col, w, o = {}) {
  const F = flat(d, false), n = Math.max(4, Math.min(34, w / (o.hair || 1.3))), s = w / n, dry = o.dry ?? .3; g.lineCap = 'butt'; g.lineJoin = 'round';
  for (let i = 0; i < n; i++) {
    const off = (i - (n - 1) / 2) * s, e = Math.max(2, Math.round(F.length * (1 - rnd() * dry))), st = Math.floor(rnd() * (o.rag ? .5 : dry * .25) * F.length);
    g.strokeStyle = rnd() < .3 ? (rnd() < .5 ? lt(col, .08) : dk(col, .08)) : col; g.lineWidth = s * rr(1.05, 1.5); g.beginPath();
    for (let k = st; k < e; k++) {
      const p = F[k], q = F[Math.min(F.length - 1, k + 1)], r = F[Math.max(0, k - 1)], dx = q[0] - r[0], dy = q[1] - r[1], m = Math.hypot(dx, dy) || 1;
      k === st ? g.moveTo(p[0] - dy / m * off, p[1] + dx / m * off) : g.lineTo(p[0] - dy / m * off, p[1] + dx / m * off);
    }
    g.stroke();
  }
}
const dab = (x, y, rx, ry, col, rot = 0) => { if (WARP) [x, y] = WARP(x, y); g.fillStyle = col; g.beginPath(); const n = 9, p = rnd() * 6; for (let i = 0; i <= n; i++) { const a = i / n * 6.283, k = 1 + .1 * Math.sin(a * 3 + p), c = Math.cos(a) * rx * k, s = Math.sin(a) * ry * k, R = rot * Math.PI / 180, X = x + c * Math.cos(R) - s * Math.sin(R), Y = y + c * Math.sin(R) + s * Math.cos(R); i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.fill(); };
const rect = (x, y, w, h, k = 0) => [[x + rr(-k, k), y + rr(-k, k), 1], [x + w + rr(-k, k), y + rr(-k, k), 1], [x + w + rr(-k, k), y + h + rr(-k, k), 1], [x + rr(-k, k), y + h + rr(-k, k), 1]];

// ---- the wall under the paint -------------------------------------------------
const NS = 256, N0 = (() => { reseed(99); const a = new Float32Array(NS * NS); for (let i = 0; i < a.length; i++) a[i] = rnd(); return a; })();
function noise(x, y) {
  const X = Math.floor(x), Y = Math.floor(y); let u = x - X, v = y - Y; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const x0 = X & 255, x1 = (X + 1) & 255, y0 = (Y & 255) * NS, y1 = ((Y + 1) & 255) * NS;
  const a = N0[y0 + x0], b = N0[y0 + x1], c = N0[y1 + x0], d = N0[y1 + x1]; return a + (b - a) * u + (c - a + (a - b - c + d) * u) * v;
}
// Last pass: the edge of every coat wanders where the wall is rough. One displacement table, looked up, so it is
// quick enough for a cheap phone and works on cut-out pictures with alpha.
const RN = 256, RT = (() => { const a = new Float32Array(RN * RN * 3); for (let y = 0; y < RN; y++) for (let x = 0; x < RN; x++) { const f = (ox, k) => noise(ox + x * k / 2, 9 + y * k / 2), e = (v, w) => v * w, i = (y * RN + x) * 3; const u = Math.min(1, Math.min(x, RN - 1 - x) / 10), v = Math.min(1, Math.min(y, RN - 1 - y) / 10), q = Math.min(u, v); a[i] = e((f(0, .11) - .5) * 1.7 + (f(60, .7) - .5) * .7, q); a[i + 1] = e((f(120, .11) - .5) * 1.7 + (f(180, .7) - .5) * .7, q); a[i + 2] = e((f(30, .09) - f(30.6, .09)) * .05 + (f(90, .5) - .5) * .045, q); } return a; })();
function rough(cv, S, amt = 1) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, a = c.getImageData(0, 0, W, H), b = c.createImageData(W, H), s = new Uint32Array(a.data.buffer), d = new Uint32Array(b.data.buffer), o = b.data, k = 1 / S, m = S * amt; let i = 0;
  for (let y = 0; y < H; y++) { const r = (Math.floor(y * k * 2) & 255) * RN; for (let x = 0; x < W; x++, i++) {
    const t = (r + (Math.floor(x * k * 2) & 255)) * 3; let X = Math.round(x + RT[t] * m), Y = Math.round(y + RT[t + 1] * m); X = X < 0 ? 0 : X >= W ? W - 1 : X; Y = Y < 0 ? 0 : Y >= H ? H - 1 : Y;
    d[i] = s[Y * W + X]; const j = i * 4; if (o[j + 3]) { const l = 1 + RT[t + 2]; o[j] *= l; o[j + 1] *= l; o[j + 2] *= l; } } }
  c.putImageData(b, 0, 0);
}

;
// Four cloths from t3-cutpaper's cloth box, printed flat: adire squares, ankara wheels, small keys, shop plaid.
'use strict';
const CLOTH = {};
{ const C={cream:'#efe6cf',yellow:'#e3a92b',rust:'#b4412c',earth:'#c9764a',green:'#23523a',blue:'#27609c',stone:'#aaa595',black:'#211c1b'};
  const {cream,yellow,rust,earth,green,blue,stone,black}=C, NAVY='#1d2f6b';
  const r=(()=>{let a=31;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})(), j=(a=.5)=>(r()-.5)*a;
  const tile=(w,h,k,fn)=>{const c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);const g=c.getContext('2d');g.scale(k,k);fn(g,w,h);c.k=k;return c};
  const H=g=>({ // hand-drawn marks
    poly(p,c){ g.fillStyle=c; g.beginPath(); p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x+j(.35),y+j(.35))); g.closePath(); g.fill(); },
    line(p,w,c){ g.strokeStyle=c; g.lineCap='round'; g.lineJoin='round'; for(let i=1;i<p.length;i++){ g.lineWidth=w*(.75+r()*.5); g.beginPath(); g.moveTo(p[i-1][0]+j(.2),p[i-1][1]+j(.2)); g.lineTo(p[i][0]+j(.2),p[i][1]+j(.2)); g.stroke(); } },
    dot(x,y,a,c,b=a){ g.fillStyle=c; g.beginPath(); g.ellipse(x+j(.3),y+j(.3),a*(.85+r()*.3),b*(.85+r()*.3),r()*3,0,7); g.fill(); },
    leaf(x,y,a,l,w,c){ g.save(); g.translate(x,y); g.rotate(a); g.fillStyle=c; g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(l*.45,-w*(1+j(.2)),l,0); g.quadraticCurveTo(l*.5,w*(1+j(.2)),0,0); g.fill(); g.restore(); },
    arc(x,y,R,a0,a1,w,c){ g.strokeStyle=c; g.lineWidth=w*(.85+r()*.3); g.beginPath(); g.arc(x+j(.3),y+j(.3),R,a0,a1); g.stroke(); },
    fill(c,w,h){ g.fillStyle=c; g.fillRect(0,0,w,h); } });
  const K=3, PI=Math.PI;
  CLOTH.adire=tile(132,132,K,(g,w,h)=>{ const p=H(g), L='#aebfd8', W='#c9d3dc'; p.fill(NAVY,w,h); for(let i=0;i<46;i++) p.dot(6+r()*(w-12),6+r()*(h-12),4+r()*8,r()<.6?'rgba(24,28,62,.28)':'rgba(66,88,140,.22)');
    const S=33; const box=(cx,cy)=>{ const X=cx*S,Y=cy*S; p.line([[X+1.4,Y+1.4],[X+S/2,Y+1.4+j(.8)],[X+S-1.4,Y+1.4]],.95,L); p.line([[X+1.4,Y+1.4],[X+1.4+j(.8),Y+S/2],[X+1.4,Y+S-1.4]],.95,L); p.line([[X+S-1.4,Y+1.4],[X+S-1.4+j(.8),Y+S/2],[X+S-1.4,Y+S-1.4]],.95,L); p.line([[X+1.4,Y+S-1.4],[X+S/2,Y+S-1.4+j(.8)],[X+S-1.4,Y+S-1.4]],.95,L); };
    const kinds=[ (x,y)=>{ // lattice pyramid
        p.line([[x+4,y+29],[x+16.5,y+4],[x+29,y+29],[x+4,y+29]],1.5,L); for(let a=0;a<4;a++)for(let b=0;b<=a;b++)p.poly([[x+15-a*2.9+b*5.8,y+9+a*5],[x+18-a*2.9+b*5.8,y+9+a*5],[x+18-a*2.9+b*5.8,y+12+a*5],[x+15-a*2.9+b*5.8,y+12+a*5]],L); p.dot(x+6,y+7,1.2,L); p.dot(x+27,y+7,1.2,L); },
      (x,y)=>{ for(let k=0;k<7;k++){ const q=[]; for(let a=0;a<=8;a++) q.push([x+4+a*3.1,y+5+k*3.9+(a%2?2.2:0)]); p.line(q,1.15,k%2?L:W);} },
      (x,y)=>{ for(let k=0;k<4;k++) p.leaf(x+16.5,y+16.5,PI/4+k*PI/2,17,7.5,k%2?W:L); for(let k=0;k<4;k++){ p.leaf(x+16.5+Math.cos(k*PI/2)*4,y+16.5+Math.sin(k*PI/2)*4,k*PI/2,8,2.2,L);} g.strokeStyle=NAVY; g.lineWidth=.8; for(let k=0;k<4;k++){ g.beginPath(); g.moveTo(x+16.5,y+16.5); g.lineTo(x+16.5+Math.cos(PI/4+k*PI/2)*14,y+16.5+Math.sin(PI/4+k*PI/2)*14); g.stroke(); } p.dot(x+16.5,y+16.5,2,NAVY); },
      (x,y)=>{ for(let k=1;k<5;k++) p.arc(x+16.5,y+28,k*3.4,PI,2*PI,1.3,k%2?L:W); for(let k=0;k<9;k++) p.dot(x+16.5-Math.cos(PI*k/8)*17*.82,y+27-Math.sin(PI*k/8)*20,.95,L); p.dot(x+16.5,y+27,1.6,L); },
      (x,y)=>{ // spiral pair
        for(const s of [0,1]){ const q=[]; for(let a=0;a<15;a++){ const R=7.2-a*.45; q.push([x+(s?23.5:9.5)+Math.cos(a*.75+s*3)*R,y+16.5+Math.sin(a*.75+s*3)*R*1.35]); } p.line(q,1.4,L);} for(let k=0;k<4;k++){ p.dot(x+16.5,y+6+k*7,.9,W);} },
      (x,y)=>{ for(let k=0;k<6;k++){ p.poly([[x+4,y+4.5+k*4.4],[x+29,y+4.5+k*4.4],[x+29,y+6.3+k*4.4],[x+4,y+6.3+k*4.4]],k%2?L:W); if(k<5) for(let a=0;a<7;a++) p.dot(x+6+a*3.5,y+7.7+k*4.4,.55,L);} },
      (x,y)=>{ // fish
        for(const s of [0,1]){ const yy=y+10+s*13, f=s?-1:1, cx=x+16.5; g.fillStyle=L; g.beginPath(); g.moveTo(cx-10*f,yy); g.quadraticCurveTo(cx-1*f,yy-7.5,cx+6*f,yy); g.lineTo(cx+12*f,yy-4.5); g.lineTo(cx+11*f,yy+4.5); g.lineTo(cx+6*f,yy); g.quadraticCurveTo(cx-1*f,yy+7.5,cx-10*f,yy); g.fill(); for(let k=0;k<4;k++) p.line([[cx+(-3+k*2.4)*f,yy-3],[cx+(-3+k*2.4)*f,yy+3]],.7,NAVY); p.dot(cx-6.5*f,yy-.6,.8,NAVY);} },
      (x,y)=>{ for(let k=-3;k<=3;k++){ p.line([[x+Math.max(4,4+k*7),y+Math.max(4,4-k*7)],[x+Math.min(29,29+k*7),y+Math.min(29,29-k*7)]],1.1,L); p.line([[x+Math.max(4,4+k*7),y+Math.min(29,29+k*7)],[x+Math.min(29,29+k*7),y+Math.max(4,4+k*7)]],1.1,L);} } ];
    const lay=[[0,1,2,5],[3,7,4,1],[2,5,0,6],[6,4,3,7]];
    for(let a=0;a<4;a++)for(let b=0;b<4;b++){ box(b,a); g.save(); g.beginPath(); g.rect(b*S+2,a*S+2,S-4,S-4); g.clip(); kinds[lay[a][b]](b*S,a*S); g.restore(); } });

  CLOTH.wheels=tile(84,84,K,(g,w,h)=>{ const p=H(g); p.fill(cream,w,h); for(let i=0;i<150;i++){ const x=r()*w,y=r()*h; p.line([[x,y],[x+3,y+2.4]],.7,blue); }
    const wh=(x,y,R)=>{ p.dot(x,y,R,blue); for(let k=0;k<26;k++){ const a=k/26*2*PI; g.save(); g.translate(x,y); g.rotate(a); g.fillStyle=k%2?cream:yellow; g.beginPath(); g.moveTo(R*.62,-.4); g.lineTo(R*.94,-R*.085); g.lineTo(R*.94,R*.085); g.lineTo(R*.62,.4); g.fill(); g.restore(); } p.dot(x,y,R*.56,yellow); p.dot(x,y,R*.46,rust); for(let k=0;k<12;k++){ const a=k/12*2*PI; p.dot(x+Math.cos(a)*R*.36,y+Math.sin(a)*R*.36,R*.055,cream); } p.dot(x,y,R*.22,blue); p.dot(x,y,R*.1,cream); };
    wh(24,24,21); for(const [x,y] of [[66,66]]) wh(x,y,16); p.dot(66,22,6,rust); p.dot(66,22,3.6,yellow); p.dot(66,22,1.4,blue); p.dot(24,66,6,rust); p.dot(24,66,3.6,yellow); p.dot(24,66,1.4,blue); });

  CLOTH.keys=tile(22,22,K,(g,w,h)=>{ const p=H(g); p.fill(blue,w,h); for(const [x,y] of [[5.5,5.5],[16.5,16.5]]){ p.line([[x-3.4,y+3.4],[x-3.4,y-3.4],[x+3.4,y-3.4],[x+3.4,y+1.4],[x-.6,y+1.4],[x-.6,y-.8]],1.15,yellow);} for(const [x,y] of [[16.5,5.5],[5.5,16.5]]){ p.leaf(x-3,y,0,6,1.5,cream); p.leaf(x,y-3,PI/2,6,1.5,cream);} });
  CLOTH.plaid=tile(46,46,K,(g,w,h)=>{ const p=H(g); p.fill(cream,w,h); g.globalAlpha=.75; g.fillStyle=blue; g.fillRect(3,0,13,h); g.fillRect(0,3,w,13); g.globalAlpha=.55; g.fillStyle=earth; g.fillRect(23,0,7,h); g.fillRect(0,23,w,7); g.globalAlpha=.8; g.fillStyle=blue; g.fillRect(38,0,1.4,h); g.fillRect(0,38,w,1.4); });
}
// lay a cloth inside the current clip, at its own angle and print size
function lay(name, size, turn) { const c = CLOTH[name], p = g.createPattern(c, 'repeat'); g.save(); g.rotate(turn * Math.PI / 180); g.scale(size / c.k, size / c.k); g.fillStyle = p; const R = 1200 * c.k / size; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore(); }

;
// Sign-writer's capitals, drawn as shapes. Cap height 100, baseline 0. No font is used anywhere.
'use strict';
const GL = {
  E: [74, '0,0! 0,-14! 9,-16! 8,-84! 0,-86! 0,-100! 68,-100! 70,-67! 57,-67! 51,-82! 35,-82! 35,-60! 43,-60! 46,-69! 56,-69! 56,-33! 46,-33! 43,-43! 35,-43! 35,-18! 53,-18! 60,-35! 74,-35! 71,0!'],
  O: [78, '39,-102 67,-90 78,-50 67,-10 39,2 11,-10 0,-50 11,-90', '39,-83 48,-75 52,-50 48,-26 39,-17 30,-26 26,-50 30,-74'],
  S: [70, '66,-70! 48,-70! 44,-84 32,-85 28,-74 36,-63 58,-52 70,-34 64,-8 38,2 18,-3! 14,0! 2,0! 2,-34! 20,-34! 26,-18 40,-15 44,-26 36,-37 14,-48 2,-66 6,-90 30,-102 50,-97! 54,-100! 66,-100!']
};
const MARK = { acute: '24,-108! 38,-136! 60,-131! 40,-106!', grave: '46,-108! 34,-136! 12,-131! 32,-106!' };
// "E.^" -> letter, "." under-dot, "/" acute, "\" grave
function spell(s) { const out = []; for (const c of s) { const l = out[out.length - 1]; if (c === '.') l.dot = 1; else if (c === '/') l.up = 'acute'; else if (c === '\\') l.up = 'grave'; else if (c === ' ') out.push({ sp: 1 }); else out.push({ c }); } return out; }
const wordW = (s, gap = 9) => spell(s).reduce((w, l) => w + (l.sp ? 34 : GL[l.c][0] + gap), -gap);
function eachLetter(s, gap, fn) { let x = 0; for (const l of spell(s)) { if (l.sp) { x += 34; continue; } const [w, o, ...h] = GL[l.c]; fn(x, w, o, h, l); x += w + gap; } }
function glyphPath(o, h, l, w) {
  const add = d => { flat(d, true).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
  g.beginPath(); add(o); h.forEach(add);
  if (l.dot) add([[w / 2 - 12, 28], [w / 2 - 8, 19], [w / 2 + 1, 15], [w / 2 + 10, 19], [w / 2 + 13, 28], [w / 2 + 8, 37], [w / 2, 40], [w / 2 - 9, 37]]);
  if (l.up) { const k = MARK[l.up]; add(pts(k).map(p => ({ x: p.x + w / 2 - 36, y: p.y, c: p.c }))); }
}
// face colour, block shade thrown down-right, lining in a lighter colour, one highlight stroke per stem
function word(s, o) {
  const gap = o.gap ?? 9;
  if (o.shade) { const [dx, dy] = o.throw || [12, 11]; eachLetter(s, gap, (x, w, a, h, l) => at(x + rr(-1, 1), rr(-1, 1), 1, 0, () => { g.fillStyle = o.shade; for (let i = 14; i >= 0; i--) { g.save(); g.translate(dx * i / 14, dy * i / 14); glyphPath(a, h, l, w); g.fill('evenodd'); g.restore(); } })); }
  eachLetter(s, gap, (x, w, a, h, l) => at(x + rr(-1.2, 1.2), rr(-1, 1), 1, rr(-.7, .7), () => {
    if (o.lining) { glyphPath(a, h, l, w); g.strokeStyle = o.lining; g.lineJoin = 'round'; g.lineWidth = o.liningW || 7; g.stroke(); }
    glyphPath(a, h, l, w); g.fillStyle = o.face; g.fill('evenodd');
    g.save(); glyphPath(a, h, l, w); g.clip('evenodd');
    for (let i = 0; i < 9; i++) tuft(rr(-10, w * .5), rr(-105, 5), rr(20, w), 12, rnd() < .5 ? lt(o.face, .12) : dk(o.face, .1));
    if (o.low) paint([[-10, -46, 1], [w * .3, -40], [w * .7, -48], [w + 10, -42, 1], [w + 10, 20, 1], [-10, 20, 1]], o.low, { dir: 2, bw: 6 });
    if (o.hi) { stroke([[14, -92], [14, -60], [13, -24]], o.hi, 5, { dry: .5 }); stroke([[8, -94], [w * .5, -95], [w - 12, -94]], o.hi, 4, { dry: .5 }); }
    g.restore();
  }));
}

;
// The painter's small lettering: one flat brush, one pass a stroke. Baseline 0, x-height 10, capitals 15.
// Used for every word of English on the wall and for the small Yorùbá inside a sentence. No font is loaded.
'use strict';
const HG = {
  a: [10, '8.4,-8 5,-10.3 1,-6 2,-1 5,0 8.2,-4', '8.6,-10 8.3,-3 9.6,0'], b: [10, '1.2,-15.5 1,-1', '1.2,-7 5,-10.2 8.8,-6 7.5,-1 4,.2 1,-1.6'], c: [8.6, '7.8,-8.4 4.6,-10.2 1,-6 2.2,-.8 5,.1 8,-1.8'],
  d: [10.2, '8.2,-7.6 5,-10.2 1,-6 2,-.8 5,0 8,-3', '8.6,-15.5 8.4,-4 9.6,0'], e: [9, '1.3,-5! 8,-5.6! 6.8,-9.6 4,-10.2 1,-6 2,-1 5,0 8.2,-2'], f: [7, '7,-14.8 4.4,-15.4 3.2,-12 3,0', '.4,-9.4! 6.2,-9.8!'],
  g: [10, '8.2,-8 5,-10.2 1,-6 2,-1 5,-.4 8.2,-4', '8.6,-10 8.4,1 6,5 1.6,4'], h: [9.8, '1.2,-15.5 1,0', '1.1,-6 4.8,-10 8,-8 8.2,0'], i: [3.6, '1.6,-9.8 1.6,0', '1.6,-14! 1.9,-13.4!'], j: [4.6, '2.6,-9.8 2.6,2 0,4.8', '2.7,-14! 3,-13.4!'],
  k: [9, '1.2,-15.5 1,0', '7.6,-10! 1.6,-4.6!', '3,-5.8! 8.2,0!'], l: [4, '1.5,-15.5 1.4,-2 3,0'], m: [15, '1.1,-9.8 1,0', '1.1,-6 4.2,-10 7,-8 7,0', '7,-6 10.4,-10 13,-8 13.2,0'], n: [9.8, '1.1,-9.8 1,0', '1.1,-6 4.8,-10 8,-8 8.2,0'],
  o: [10, '5,-10.2 1.4,-8 1.2,-3 4.6,.1 8.4,-2.6 8.6,-7.6 5,-10.2'], p: [10, '1.2,-9.8 1,5.4', '1.2,-7 5,-10.2 8.8,-6 7.5,-1 4,.2 1,-1.6'], r: [7, '1.1,-9.8 1,0', '1.1,-6 3.4,-9.4 6.6,-9.4'], s: [8, '6.8,-8.6 4,-10.2 1.4,-8 3.6,-5.6 6.4,-4 6,-.8 3.4,.1 .9,-1.4'],
  t: [7.2, '3.2,-14 3,-2.4 4.8,0 6.6,-.8', '.4,-9.6! 6.2,-10!'], u: [10, '1.2,-9.8 1.3,-2.6 4,0 7.8,-3', '8.2,-9.8 8.2,-3 9.4,0'], v: [8.8, '.8,-9.8! 4.2,0! 8,-10!'], w: [13, '.8,-9.8! 3.6,0! 6.6,-8! 9,0! 12.4,-10!'], x: [8.8, '1,-9.8! 7.8,0!', '7.6,-9.8! .8,0!'], y: [9, '1,-9.8! 4.6,-1!', '8,-9.8! 4.4,.4 2,4.8 .2,4.8'],
  D: [12, '1.4,-15 1.2,0', '.8,-14.8! 6,-14.6 10.6,-9 9,-2 4,0 .8,0!'], F: [9.6, '1.4,-15 1.3,0', '1,-14.8! 8.8,-15!', '1.4,-7.8! 7.4,-8!'], G: [12.4, '10.4,-12.4 6.4,-15.2 1.2,-9 3,-1 7,0 10.6,-2.4 10.6,-6.4! 7,-6.4!'], H: [12.4, '1.4,-15 1.3,0', '10.6,-15 10.6,0', '1.4,-7.6! 10.6,-8!'], M: [15, '1.4,0! 2.2,-15! 7.4,-4! 12.6,-15! 13.4,0!'], N: [12.4, '1.4,0! 1.6,-15! 10.4,0! 10.6,-15!'],
  O: [13, '6.4,-15.2 1.6,-11 1.6,-4 6.4,.1 11.2,-4 11.2,-11 6.4,-15.2'], P: [10.6, '1.4,-15 1.3,0', '1,-14.8! 6,-14.8 9,-11 6.6,-7.2 1.4,-6.6!'], S: [10.4, '8.8,-12.8 5.2,-15.2 1.6,-12 4.6,-8.4 8.6,-5.6 7.8,-1.2 4.2,.1 1,-2'], T: [11, '.6,-14.6! 10.4,-15!', '5.6,-14.8 5.4,0'], U: [12, '1.4,-15 1.6,-4 5.4,0 9.8,-3 10.4,-15'], W: [16.4, '.8,-15! 4.2,0! 8,-11.4! 11.6,0! 15.4,-15!'], Y: [11, '.8,-15! 5.4,-7.4! 10.2,-15!', '5.4,-7.4! 5.2,0!'],
  '.': [4, '1.6,-.8! 2,-.4!'], ',': [4, '2.2,-1! 1,3!'], ':': [4.4, '1.8,-1! 2.1,-.6!', '1.8,-8! 2.1,-7.6!'], '?': [9, '1,-12 4.4,-15.2 7.8,-11.6 4.4,-7 4.2,-4.4', '4.2,-1! 4.5,-.6!'], "'": [3.6, '2,-15.4! 1.4,-12!'], ' ': [3.9]
};
const HM = { '\u0301': '3.2,-12.2! 6.6,-15.6!', '\u0300': '2.2,-15.6! 5.4,-12.2!', '\u0323': '4.4,3.4! 4.9,3.9!' };
const chars = s => { const out = []; for (const c of s.normalize('NFD')) HM[c] ? out[out.length - 1][1].push(c) : out.push([c, []]); return out; };
const handW = (s, z) => chars(s).reduce((w, [c]) => w + HG[c][0] + 1.5, -1.5) * z;
// z: size (1 = x-height 10). A flat brush held at a slant: the same stroke laid three times along the nib.
function hand1(d, x, y, z, w) {
  const Q = pts(d).map(p => ({ x: x + p.x * z + rr(-.22, .22) * z, y: y + p.y * z + rr(-.2, .2) * z, c: p.c })), n = Q.length;
  for (const k of [-.5, 0, .5]) { const ox = k * w * .62, oy = -k * w * .34; g.beginPath(); g.moveTo(Q[0].x + ox, Q[0].y + oy); for (let i = 0; i < n - 1; i++) { const b = Q[i], c = Q[i + 1], a = b.c || !i ? b : Q[i - 1], e = c.c || i > n - 3 ? c : Q[i + 2]; g.bezierCurveTo(b.x + (c.x - a.x) / 6 + ox, b.y + (c.y - a.y) / 6 + oy, c.x - (e.x - b.x) / 6 + ox, c.y - (e.y - b.y) / 6 + oy, c.x + ox, c.y + oy); } g.stroke(); }
}
function handText(s, x, y, z, col, w = 1.75) {
  g.lineCap = 'round'; g.lineJoin = 'round'; let word = '', cx = x; const wds = s.split(' ');
  wds.forEach((t, i) => { const yo = /[\u0300\u0301\u0323]|^o[.:]?$/.test(t.normalize('NFD')) && !/^Yor/.test(t); g.strokeStyle = yo ? T.red : col; g.lineWidth = w * z * (yo ? .86 : .66);
    for (const [c, m] of chars(t)) { const G = HG[c]; if (!G) { console.log('no glyph', c); continue; } const by = y + rr(-.35, .35) * z; G.slice(1).forEach(d => hand1(d, cx, by, z, w * z)); m.forEach(k => hand1(HM[k], cx + (c === 'u' ? .2 : 0), by, z, w * z)); cx += (G[0] + 1.5) * z; }
    cx += 5.4 * z; });
  return cx;
}

;
// The rest of the sign-writer's alphabet, cut like the E, O and S of ../thank-you/letters.js: cap height 100, baseline 0, stems about 27 wide, slabs 14 thick.
// Loaded after that file and added to its table, so its own word() and glyphPath() can draw them. No font is used.
'use strict';
Object.assign(GL, {
  A: [96, '0,0! 0,-14! 8,-16! 31,-86! 22,-86! 22,-100! 64,-100! 88,-16! 96,-14! 96,0! 50,0! 50,-14! 59,-16! 56,-28! 34,-28! 31,-16! 40,-14! 40,0!', '38,-43! 52,-43! 45,-70!'],
  B: [78, '0,0! 0,-14! 9,-16! 8,-84! 0,-86! 0,-100! 42,-100! 64,-95 72,-75 67,-60 57,-53! 72,-46 78,-27 69,-6 44,0!', '35,-84! 43,-83 47,-73 43,-62 35,-61!', '35,-44! 45,-43 51,-30 45,-18 35,-17!'],
  D: [82, '0,0! 0,-14! 9,-16! 8,-84! 0,-86! 0,-100! 36,-100! 65,-91 82,-50 65,-9 36,0!', '35,-83! 48,-77 54,-50 48,-23 35,-17!'],
  F: [70, '0,0! 0,-14! 9,-16! 8,-84! 0,-86! 0,-100! 68,-100! 70,-66! 57,-66! 51,-82! 35,-82! 35,-58! 43,-58! 46,-68! 56,-68! 56,-31! 46,-31! 43,-41! 35,-41! 35,-16! 46,-14! 46,0!'],
  G: [82, '66,-68! 50,-68! 47,-80 40,-85 31,-76 27,-50 31,-25 41,-16 50,-21! 50,-35! 41,-37! 41,-51! 84,-51! 84,-37! 77,-35! 77,0! 63,0! 59,-8! 49,0 35,2 11,-10 0,-50 12,-90 37,-102 53,-96! 56,-100! 67,-100!'],
  H: [90, '0,0! 0,-14! 8,-16! 8,-84! 0,-86! 0,-100! 42,-100! 42,-86! 34,-84! 34,-59! 56,-59! 56,-84! 48,-86! 48,-100! 90,-100! 90,-86! 82,-84! 82,-16! 90,-14! 90,0! 48,0! 48,-14! 56,-16! 56,-41! 34,-41! 34,-16! 42,-14! 42,0!'],
  I: [44, '0,0! 0,-14! 9,-16! 8,-84! 0,-86! 0,-100! 44,-100! 44,-86! 36,-84! 35,-16! 44,-14! 44,0!'],
  J: [62, '16,-86! 16,-100! 62,-100! 62,-86! 54,-84! 54,-32 46,-6 24,2 5,-6 0,-32! 19,-36! 22,-21 27,-24 27,-40! 27,-84!'],
  K: [88, '0,0! 0,-14! 9,-16! 8,-84! 0,-86! 0,-100! 44,-100! 44,-86! 35,-84! 35,-56! 56,-84! 49,-86! 49,-100! 86,-100! 86,-86! 77,-84! 55,-57! 79,-16! 89,-14! 89,0! 58,0! 38,-37! 35,-33! 35,-16! 43,-14! 43,0!'],
  L: [68, '0,0! 0,-14! 9,-16! 8,-84! 0,-86! 0,-100! 46,-100! 46,-86! 36,-84! 35,-18! 47,-18! 54,-38! 69,-38! 67,0!'],
  M: [110, '0,0! 0,-14! 8,-16! 8,-84! 0,-86! 0,-100! 36,-100! 55,-48! 74,-100! 110,-100! 110,-86! 102,-84! 102,-16! 110,-14! 110,0! 68,0! 68,-14! 76,-16! 76,-62! 60,-18! 49,-18! 31,-62! 31,-16! 40,-14! 40,0!'],
  N: [92, '0,0! 0,-14! 8,-16! 8,-84! 0,-86! 0,-100! 34,-100! 64,-44! 64,-84! 54,-86! 54,-100! 92,-100! 92,-86! 84,-84! 84,0! 62,0! 28,-62! 28,-16! 38,-14! 38,0!'],
  P: [76, '0,0! 0,-14! 9,-16! 8,-84! 0,-86! 0,-100! 42,-100! 67,-94 77,-68 67,-42 44,-36! 35,-36! 35,-16! 46,-14! 46,0!', '35,-83! 44,-82 50,-68 44,-54 35,-53!'],
  R: [86, '0,0! 0,-14! 9,-16! 8,-84! 0,-86! 0,-100! 42,-100! 65,-95 74,-71 67,-52 55,-45! 64,-37 69,-21 76,-14! 87,-14! 87,0! 60,0! 47,-9 43,-30 35,-38! 35,-16! 43,-14! 43,0!', '35,-83! 43,-82 48,-70 43,-59 35,-58!'],
  T: [80, '19,0! 19,-14! 27,-16! 27,-83! 20,-83! 13,-66! 0,-66! 2,-100! 78,-100! 80,-66! 67,-66! 60,-83! 54,-83! 53,-16! 61,-14! 61,0!'],
  U: [88, '0,-86! 0,-100! 44,-100! 44,-86! 35,-84! 35,-34 38,-21 47,-17 56,-22 59,-34 59,-84! 50,-86! 50,-100! 88,-100! 88,-86! 80,-84! 80,-34 73,-8 46,2 17,-7 8,-34 8,-84!'],
  W: [122, '0,-86! 0,-100! 40,-100! 40,-86! 33,-84! 43,-40! 54,-84! 69,-84! 80,-40! 90,-84! 83,-86! 83,-100! 122,-100! 122,-86! 115,-84! 92,0! 73,0! 61,-45! 49,0! 30,0! 7,-84!'],
  1: [50, '0,0! 0,-14! 11,-16! 11,-74! 0,-70! 0,-84! 26,-101! 38,-101! 38,-16! 50,-14! 50,0!'],
  2: [72, '2,0! 2,-16 22,-38 42,-56 45,-73 36,-85 27,-80 26,-66! 2,-66! 4,-90 24,-102 50,-100 70,-84 68,-62 50,-42 36,-22! 56,-22! 60,-36! 72,-36! 70,0!'],
  3: [70, '2,-70! 4,-90 24,-102 50,-100 66,-86 64,-66 50,-54! 66,-46 70,-26 56,-4 30,2 6,-6 0,-32! 24,-34! 28,-20 38,-17 44,-28 38,-42 24,-44! 24,-60! 38,-62 42,-74 36,-85 27,-82 25,-70!'],
  4: [78, '44,0! 44,-22! 0,-22! 0,-38! 42,-100! 68,-100! 68,-40! 78,-40! 78,-22! 68,-22! 68,0!', '44,-40! 44,-70! 24,-40!'],
  5: [70, '6,-100! 62,-100! 62,-78! 26,-78! 25,-64! 40,-67 62,-56 70,-34 60,-8 32,2 6,-6 0,-30! 24,-32! 28,-20 37,-17 45,-32 38,-46 27,-46 22,-40! 2,-44!'],
  6: [74, '70,-74! 48,-74! 46,-83 38,-86 29,-76 26,-58! 40,-66 62,-58 74,-32 64,-8 38,2 12,-8 0,-46 10,-88 38,-102 62,-94!', '38,-48 29,-40 28,-28 38,-16 47,-30!'],
  Y: [90, '0,-86! 0,-100! 41,-100! 41,-86! 35,-85! 46,-60! 57,-85! 51,-86! 51,-100! 90,-100! 90,-86! 83,-84! 59,-40! 59,-16! 68,-14! 68,0! 22,0! 22,-14! 31,-16! 31,-40! 7,-84!']
});
// Small lettering this page needs and the first wall did not: more capitals and a few signs, one brush, one pass a stroke
Object.assign(HG, {
  A: [13, '.6,0! 6,-15.2! 11.8,0!', '3,-5.2! 9.6,-5.4!'], B: [11, '1.4,-15 1.3,0', '1,-14.8! 6,-14.8 8.4,-11.6 6,-8 1.4,-7.8!', '1.4,-7.8! 7,-7.6 9.4,-3.8 6.4,0 1,0!'], C: [12, '10.2,-12.6 6.4,-15.2 1.4,-9 3,-1.4 7,0 10.4,-2.6'], E: [10, '1.4,-15 1.3,0', '1,-14.8! 8.8,-15!', '1.4,-7.8! 7.4,-8!', '1,0! 9,-.2!'], I: [4.4, '1.8,-15 1.7,0'], J: [8, '5.8,-15 5.8,-3 3,.2 .6,-2.4'],
  K: [11, '1.4,-15 1.3,0', '9.4,-15! 1.8,-6.8!', '4,-8.8! 10,0!'], L: [9, '1.4,-15 1.3,0', '1,0! 8.4,-.4!'], R: [11, '1.4,-15 1.3,0', '1,-14.8! 6,-14.8 8.8,-11.2 6,-7.4 1.4,-7!', '5,-7! 9.8,0!'], V: [11.4, '.6,-15! 5.6,0! 10.8,-15!'], q: [10, '8.2,-8 5,-10.2 1,-6 2,-1 5,0 8.2,-3', '8.6,-10 8.4,5.4'], z: [8.6, '1,-9.8! 7.4,-9.8! 1,0! 7.8,-.2!'], '-': [6, '.8,-5.4! 5,-5.6!'], '!': [4, '2,-15.2! 1.8,-4.8!', '1.6,-.8! 2,-.4!'], '\u2019': [3.6, '2,-15.4! 1.2,-11.6!'], '\u201c': [6.4, '1.4,-15.4! 1,-12!', '4.4,-15.4! 4,-12!'], '\u201d': [6.4, '2,-15.4! 1.4,-12!', '5,-15.4! 4.4,-12!']
});

;
// Heads. Unit: 200 from chin (y=0) to crown (y=-200). All look to the viewer's left; flip to turn.
// skin = [light side, dark side, line, highlight]
'use strict';
const SK = {
  deep: ['#6e4630', '#452a20', '#231512', '#9a6a48'], warm: ['#8d5835', '#5d3623', '#2b1812', '#ba8152'],
  ochre: ['#a96f3b', '#74462a', '#301b13', '#d29c5c'], red: ['#7f4a31', '#523023', '#28160f', '#ad7450'],
  dark: ['#54362a', '#35211b', '#1a100e', '#805640']
};
// a child's head: brain case large, features low and small, jaw short
const KID = (x, y) => { const e = -84; const t = y > -103 ? -y / 103 * e : e + (y + 103) * (204 + e) / 105; const m = y > -103 ? 1 - .1 * (1 + y / 103) : 1 + .06 * Math.min(1, (-103 - y) / 60); return [x * m + 1, t]; };
const S = a => a.map(p => p.length > 2 ? p : [p[0], p[1]]);

function face34(o) {
  const k = o.skin, jw = o.jaw || 0, ck = o.cheek || 0, cl = o.chin || 0, br = o.brow || 0, fl = !o.back;
  const soc = mix(k[0], k[1], .68);
  const face = S([[-46, -176], [-62, -152], [-67 - br, -118], [-61, -101], [-67 - ck, -80], [-63 - ck, -54], [-53 - jw * .5, -28], [-40 - jw * .3, -7 + cl], [-17, 2 + cl], [14, -5 + cl], [42 + jw, -32], [59 + jw * .7, -66], [66, -100], [68, -140], [42, -184], [0, -197]]);
  // ear first, then the block of the face
  if (!o.noear) { paint(S([[56, -106], [66, -118], [80, -114], [82, -96], [74, -74], [62, -62], [56, -70]]), fl ? k[1] : k[0], { coat: .5 }); line(S([[62, -104], [72, -110], [76, -98], [68, -82], [64, -76]]), k[2], 2.6); }
  paint(face, k[0], { dir: 75, bw: 9 });
  inside(face, () => {
    const sh = fl ? S([[30, -200, 1], [24, -168], [34, -134], [22, -112], [38 + ck * .4, -88], [30, -64], [12, -46], [20, -26], [4, -9 + cl], [-16, -6 + cl], [-30, 6 + cl, 1], [40, 20 + cl, 1], [120, -20, 1], [110, -210, 1]])
      : S([[-70, -200, 1], [-46, -166], [-50, -126], [-28, -108], [-42, -86], [-30, -60], [-46, -44], [-36, -20], [-28, 6 + cl], [-90, 30, 1], [-110, -200, 1]]);
    paint(sh, k[1], { dir: 70, bw: 8 });
    // sockets: one flat dark patch each, no blending
    paint(S([[-12, -116], [6, -122], [26, -114], [28, -100], [18, -92], [-4, -92], [-14, -100]]), soc, { coat: 0 });
    paint(S([[-62, -116], [-46, -120], [-34, -114], [-36, -98], [-52, -92], [-64, -98]]), soc, { coat: 0 });
    if (o.old) { line(S([[-12, -88], [2, -82], [22, -86]]), k[2], 2.2); line(S([[-34, -90], [-46, -86], [-58, -90]]), k[2], 2); }
  });
  const nw = o.nose || 0, ny = o.nosey || 0;
  // nose: dark flank, broad base in line, one highlight stroke
  paint(S([[-30, -106], [-24, -86], [-10, -76 + ny], [-2 + nw, -66 + ny], [-8 + nw, -55 + ny], [-24, -52 + ny], [-40, -48 + ny], [-34, -62 + ny], [-34, -84]]), k[1], { coat: .4 });
  line(S([[-5 + nw, -77 + ny], [2 + nw, -66 + ny], [-6 + nw, -56 + ny], [-18, -57 + ny], [-28, -51 + ny], [-42, -51 + ny], [-50, -57 + ny], [-59 - nw * .6, -58 + ny], [-61 - nw * .6, -68 + ny]]), k[2], 3.8, { t0: .5, t1: .5 });
  dab(-17, -58 + ny, 6, 3, k[2], -12); dab(-49, -58 + ny, 4, 2.6, k[2], 14);
  line(S([[-41, -98], [-44, -82], [-46, -69 + ny]]), k[3], 6, { t0: .6 }); 
  // mouth
  const my = o.mouthy || 0, mw = o.mouth || 0, sm = o.smile || 0;
  const lipD = o.lipD || mix(k[1], T.red, .22), lipL = o.lipL || mix(k[0], T.red, .3);
  const mid = S([[-60 - mw * .5, -33 + my - sm], [-46, -33 + my], [-33, -31 + my + sm * .4], [-20, -33 + my + sm * .3], [10 + mw, -34 + my - sm * 1.4]]);
  paint(S([[-60 - mw * .5, -33 + my - sm], [-47, -41 + my], [-37, -44 + my], [-31, -42 + my], [-24, -44 + my], [-8, -40 + my], [10 + mw, -34 + my - sm * 1.4], [-20, -30 + my], [-40, -30 + my]]), lipD, { coat: 0 });
  paint(S([[-56 - mw * .5, -32 + my - sm * .7], [-40, -30 + my], [-20, -30 + my], [6 + mw, -33 + my - sm], [-8, -21 + my], [-26, -16 + my], [-44, -20 + my]]), lipL, { coat: 0 });
  if (o.teeth) { paint(S([[-52, -35 + my - sm * .6], [-34, -33 + my], [-14, -34 + my], [2 + mw, -36 + my - sm], [-14, -26 + my], [-34, -24 + my], [-48, -29 + my]]), T.white, { coat: 0 }); }
  line(mid, k[2], 3.6, { t0: .6, t1: .5 }); if (o.teeth) line(S([[-50, -30 + my], [-34, -24 + my], [-12, -26 + my], [4 + mw, -34 + my - sm]]), k[2], 2.4);
  line(S([[-44, -12 + my], [-30, -9 + my], [-14, -12 + my]]), k[2], 2.4);
  // eyes: small, lid heavy
  const lid = o.lid ?? 3, look = o.look || -3, dn = o.down || 0;
  const eye = (x, w, h, a) => at(x, -103, 1, a, () => {
    const E = S([[-w, 1, 1], [-w * .4, -h], [w * .4, -h * .9], [w, 1, 1], [w * .3, h * .7], [-w * .4, h * .7]]);
    paint(E, mix(T.white, k[0], .28), { coat: 0 });
    inside(E, () => { dab(look * w / 14, dn, h * .98, h * 1.05, T.black); paint(rect(-w - 2, -h - 4, w * 2 + 4, 4 + lid), k[0], { coat: 0 }); });
    line(S([[-w - 1, 2], [-w * .4, -h + lid - 1], [w * .4, -h * .9 + lid - 1], [w + 3, 2]]), k[2], 4.4, { t0: .5, t1: .3 });
    line(S([[-w * .6, h * .8], [0, h * .9], [w * .8, h * .5]]), k[2], 1.6);
    if (o.old || lid > 3) line(S([[-w * .8, -h - 3], [0, -h - 6], [w * .9, -h - 2]]), k[2], 2);
  });
  eye(6, 16, 6.4, o.slant || 0); eye(-49, 11.5, 6, -(o.slant || 0));
  const bc = o.browcol || k[2], bw = o.browW || 7, ba = o.browA || 0;
  stroke(S([[-16, -121 - ba], [0, -129], [16, -128], [31, -119 + ba]]), bc, bw, { dry: .35, hair: 1.5 });
  stroke(S([[-35, -121 - ba], [-46, -128], [-61, -121 + ba]]), bc, bw * .85, { dry: .3, hair: 1.5 });
  // fold beside the nose, cheek mark, highlights as single strokes
  if (o.fold !== 0) { line(S([[4 + nw, -66], [16, -50], [20 + mw * .4, -32]]), k[2], 1.6 + (o.fold || 1.6)); }
  if (fl) { stroke(S([[-58, -156], [-40, -164], [-14, -164]]), k[3], o.hiW || 8, { dry: .5 }); stroke(S([[-60 - ck, -78], [-54, -70], [-44, -68]]), k[3], 5, { dry: .5 }); line(S([[-34, -5 + cl], [-24, -3 + cl]]), k[3], 4); }
  else { stroke(S([[8, -170], [30, -164], [46, -146]]), k[3], 8, { dry: .5 }); stroke(S([[20, -84], [32, -78], [44, -82]]), k[3], 6, { dry: .5 }); }
  if (o.old) { line(S([[-50, -146], [-24, -150], [8, -145]]), k[2], 2); line(S([[-46, -136], [-20, -139], [14, -134]]), k[2], 1.8); line(S([[32, -104], [44, -110]]), k[2], 2); line(S([[33, -99], [46, -99]]), k[2], 2); line(S([[34, -46], [30, -28], [16, -14]]), k[2], 2.4); }
  // contour, strong on the dark side, lost at the forehead
  line(S([[-62, -150], [-67 - br, -118], [-61, -101], [-67 - ck, -80], [-63 - ck, -54], [-53 - jw * .5, -28], [-40 - jw * .3, -7 + cl], [-17, 2 + cl], [14, -5 + cl], [42 + jw, -32], [59 + jw * .7, -66]]), k[2], 4, { t0: .3, t1: .6 });
}

// ---- hair and headgear
const crop34 = (o = {}) => { // close crop with the barber's straight edge
  const h = o.h || 0, H = S([[-60, -146, 1], [-52, -178 - h], [-22, -202 - h], [22, -208 - h], [58, -192 - h], [76, -152], [74, -112], [66, -100, 1], [60, -122], [52, -146, 1], [36, -164, 1], [-4, -168], [-44, -162, 1]]);
  paint(H, o.col || T.black, { dir: 50 }); stroke(S([[-34, -186 - h], [0, -197 - h], [34, -192 - h]]), mix(o.col || T.black, T.grey, .3), 9, { dry: .7 });
};
const beard34 = (col, o = {}) => { const B = S([[50, -84], [62, -78], [60, -52], [46, -22], [18, 4], [-16, 12], [-42, 4], [-56, -22], [-52, -30], [-40, -18], [-26, -12], [-8, -15], [12, -28], [28, -42], [42, -62]]); paint(B, col, { dir: 70, bw: 4, coat: 1.6 }); if (o.tache) stroke(S([[-58, -42], [-44, -47], [-30, -46], [-10, -47], [8, -38]]), col, 7, { dry: .25 }); };

// Working headtie: low, tight, knotted; folds are painted lines following the wrap
function tie34(col, o = {}) {
  const d = o.dark || dk(col, .38), hi = o.hi || lt(col, .35), H = S([[-66, -140], [-70, -170], [-48, -204], [-4, -224], [44, -218], [80, -190], [92, -152], [84, -118], [70, -108], [62, -132], [30, -150], [-10, -154], [-44, -148]]);
  if (o.knot !== 0) at(o.kx ?? 84, o.ky ?? -150, 1, o.kr || 0, () => { for (const e of [[[0, 0], [28, -26], [58, -30], [62, -10], [40, 6], [10, 12]], [[0, 4], [30, 16], [48, 44], [34, 56], [14, 38], [-4, 18]]]) { paint(S(e), col, { dir: 20 }); line(S(e.slice(0, 5)), d, 3); line(S([e[0], [(e[1][0] + e[4][0]) / 2, (e[1][1] + e[4][1]) / 2], [(e[2][0] + e[3][0]) / 2 - 6, (e[2][1] + e[3][1]) / 2]]), d, 3); } dab(3, 6, 14, 13, col); line(S([[-8, 0], [2, -6], [14, 4], [8, 16]]), d, 3); });
  paint(H, col, { dir: -20 });
  inside(H, () => { paint(S([[30, -230, 1], [38, -190], [50, -160], [54, -100, 1], [120, -100, 1], [120, -230, 1]]), d, { dir: -30 }); if (o.print) o.print(); });
  [[-66, -150, -20, -178, 40, -178, 88, -140], [-62, -178, -20, -200, 36, -200, 84, -166], [-54, -150, -6, -164, 40, -160, 74, -126]].forEach(r => line(S([[r[0], r[1]], [r[2], r[3]], [r[4], r[5]], [r[6], r[7]]]), dk(col, .55), 3.6));
  stroke(S([[-56, -176], [-26, -198], [4, -204]]), hi, 9, { dry: .5 }); stroke(S([[-54, -160], [-24, -172], [8, -174]]), hi, 5, { dry: .5 });
  line(S([[-66, -140], [-44, -148], [-10, -154], [30, -150], [62, -132], [70, -110]]), T.black, 3.4); line(S([[-68, -146], [-70, -170], [-48, -204], [-4, -224], [44, -218], [80, -190], [92, -152], [84, -118]]), T.black, 3, { t0: .5 });
}
// Straight on, the way a painter copies a passport photograph: one half of the face in the dark mix
function faceFront(o) {
  const k = o.skin, j = o.jaw || 0, c = o.cheek || 0, cl = o.chin || 0, nw = o.nose || 0, ny = o.nosey || 0, my = o.mouthy || 0, mw = o.mouth || 0, sm = o.smile || 0;
  const F = S([[-48, -178], [-64, -146], [-67, -108], [-66 - c, -78], [-60 - j, -44], [-40 - j * .6, -14 + cl], [-14, 1 + cl], [12, 2 + cl], [38 + j * .7, -12 + cl], [59 + j, -42], [66 + c, -76], [66, -110], [62, -148], [46, -180], [0, -198]]);
  [[-1, k[0]], [1, k[1]]].forEach(([s, q]) => { const E = S([[s * 60, -110], [s * 74, -120], [s * 82, -110], [s * 78, -84], [s * 66, -66], [s * 60, -72]]); paint(E, q, { coat: .4 }); line(E, k[2], 2.8); line(S([[s * 70, -108], [s * 74, -96], [s * 68, -84]]), k[2], 2); });
  paint(F, k[0], { dir: 84, bw: 9 });
  inside(F, () => { paint(S([[16, -200, 1], [30, -160], [24, -126], [40, -106], [30, -82], [44, -60], [28, -40], [32, -18], [8, -6 + cl], [-10, 8 + cl, 1], [80, 20, 1], [100, -200, 1]]), k[1], { dir: 80, bw: 8 });
    for (const s of [-1, 1]) paint(S([[s * 12, -114], [s * 26, -120], [s * 48, -114], [s * 50, -100], [s * 34, -92], [s * 14, -96]]), s > 0 ? k[1] : mix(k[0], k[1], .62), { coat: 0 }); });
  paint(S([[6, -106], [10, -84], [20 + nw, -70 + ny], [22 + nw, -60 + ny], [10, -54 + ny], [-6, -52 + ny], [2, -64 + ny], [2, -90]]), k[1], { coat: .3 });
  line(S([[-18 - nw, -76 + ny], [-24 - nw, -66 + ny], [-17 - nw, -57 + ny], [-7, -58 + ny], [1, -53 + ny], [9, -58 + ny], [18 + nw, -57 + ny], [25 + nw, -66 + ny], [19 + nw, -76 + ny]]), k[2], 3.6, { t0: .5, t1: .5 }); dab(-10, -58 + ny, 5, 2.6, k[2], 8); dab(11, -58 + ny, 5, 2.6, k[2], -8);
  line(S([[-3, -98], [-4, -82], [-4, -70 + ny]]), k[3], 5.6, { t0: .6 });
  const lD = mix(k[1], T.red, .24), lL = mix(k[0], T.red, .32), w = 28 + mw;
  paint(S([[-w, -34 + my - sm], [-12, -42 + my], [-5, -44 + my], [0, -42 + my], [6, -44 + my], [13, -42 + my], [w + 2, -35 + my - sm * .6], [10, -31 + my], [-12, -31 + my]]), lD, { coat: 0 }); paint(S([[-w + 3, -33 + my - sm * .7], [0, -31 + my], [w - 1, -34 + my - sm * .4], [14, -21 + my], [0, -18 + my], [-14, -21 + my]]), lL, { coat: 0 });
  if (o.teeth) paint(S([[-w + 5, -35 + my - sm * .6], [0, -34 + my], [w - 4, -36 + my - sm * .4], [14, -27 + my], [-13, -26 + my]]), T.white, { coat: 0 });
  line(S([[-w - 1, -34 + my - sm], [-10, -32 + my], [0, -30 + my], [10, -32 + my], [w + 3, -35 + my - sm * .6]]), k[2], 3.4, { t0: .6, t1: .6 }); line(S([[-12, -12 + my], [2, -9 + my], [14, -13 + my]]), k[2], 2.4);
  const lid = o.lid ?? 3; for (const s of [-1, 1]) at(s * 30, -103 + (s > 0 ? 1 : 0), 1, s * (o.slant || 0), () => { const E = S([[-16, 1, 1], [-6, -6.4], [7, -6.4], [16, 1, 1], [6, 4.6], [-6, 4.6]]); paint(E, mix(T.white, k[s > 0 ? 1 : 0], .3), { coat: 0 }); inside(E, () => { dab(o.look || 0, 0, 6.4, 6.8, T.black); paint(rect(-18, -11, 36, 4 + lid), k[s > 0 ? 1 : 0], { coat: 0 }); }); line(S([[-17, 2], [-6, -7 + lid], [7, -7 + lid], [18, 2]]), k[2], 4.2, { t0: .5, t1: .5 }); line(S([[-9, 6], [2, 7], [12, 5]]), k[2], 1.7); if (lid > 3) line(S([[-14, -9], [0, -13], [15, -9]]), k[2], 2); });
  const b = o.browW || 6, ba = o.browA || 0; stroke(S([[-13, -121 - ba], [-28, -129], [-52, -119 + ba]]), k[2], b, { dry: .35, hair: 1.5 }); stroke(S([[13, -120 - ba], [30, -127], [54, -117 + ba]]), k[2], b, { dry: .35, hair: 1.5 });
  if (o.fold) { line(S([[-24 - nw, -62], [-36, -48], [-39, -34]]), k[2], o.fold); line(S([[26 + nw, -62], [38, -48], [41, -34]]), k[2], o.fold); }
  stroke(S([[-52, -152], [-34, -166], [-8, -168]]), k[3], 8, { dry: .5 }); stroke(S([[-56 - c, -82], [-44, -74], [-32, -76]]), k[3], 6, { dry: .5 });
  line(S([[-67, -108], [-66 - c, -78], [-60 - j, -44], [-40 - j * .6, -14 + cl], [-14, 1 + cl], [12, 2 + cl], [38 + j * .7, -12 + cl], [59 + j, -42], [66 + c, -76]]), k[2], 3.8, { t0: .3, t1: .7 });
}
const cropFront = (h = 0) => { const H = S([[-66, -110, 1], [-67, -140], [-56, -180 - h], [-26, -204 - h], [6, -209 - h], [36, -200 - h], [60, -176 - h], [69, -138], [67, -110, 1], [58, -140, 1], [46, -166, 1], [4, -170], [-44, -166, 1], [-58, -142, 1]]); paint(H, T.black, { dir: 50 }); stroke(S([[-36, -186 - h], [-10, -198 - h], [20, -197 - h]]), mix(T.black, T.grey, .3), 9, { dry: .7 }); };
function tieFront(col, o = {}) {
  const d = dk(col, .38), H = S([[-66, -128, 1], [-76, -160], [-64, -204], [-20, -226], [28, -224], [66, -202], [78, -158], [68, -126, 1], [44, -152], [0, -160], [-42, -152]]); paint(H, col, { dir: 10 });
  inside(H, () => { paint(S([[24, -240, 1], [36, -200], [28, -170], [46, -120, 1], [120, -120, 1], [120, -240, 1]]), d, { dir: 20 }); if (o.print) o.print(); });
  for (const r of [[-70, -140, -30, -172, 4, -184], [-72, -166, -36, -194, 0, -196], [70, -138, 36, -170, 8, -184], [74, -164, 40, -194, 8, -196]]) line(S([[r[0], r[1]], [r[2], r[3]], [r[4], r[5]]]), dk(col, .6), 3.6);
  line(H, T.black, 3, { closed: 1, t0: .7, t1: .7 });
  const e1 = S([[2, -190], [-24, -214], [-50, -232], [-62, -214], [-44, -196], [-12, -180]]), e2 = S([[4, -190], [34, -206], [56, -216], [62, -196], [42, -184], [14, -178]]); for (const e of [e1, e2]) { paint(e, col, { dir: 30 }); line(e, T.black, 3, { closed: 1, t0: .7, t1: .7 }); }
  line(S([[-6, -190], [-30, -204], [-46, -214]]), dk(col, .6), 3); line(S([[10, -188], [32, -196], [48, -202]]), dk(col, .6), 3); dab(3, -188, 14, 13, col); line(S([[-10, -192], [0, -202], [14, -196], [16, -182], [2, -175]]), T.black, 3);
}

// spectacles, three-quarter: black frames painted last, one dash of light on each glass
const specs34 = () => { line(S([[-12, -112], [8, -118], [27, -112], [28, -94], [16, -84], [-4, -85], [-13, -95]]), T.black, 5, { closed: 1, even: 1 }); line(S([[-67, -112], [-52, -117], [-37, -111], [-36, -95], [-46, -86], [-60, -88], [-67, -97]]), T.black, 5, { closed: 1, even: 1 }); line(S([[-37, -104], [-24, -108], [-12, -104]]), T.black, 4.4, { even: 1 }); line(S([[28, -106], [48, -110], [66, -108]]), T.black, 4.6, { even: 1 }); line(S([[0, -112], [-6, -98]]), T.white, 2.6); line(S([[-56, -112], [-61, -100]]), T.white, 2.4); };

;
// Three people (a friend, a grandmother, two neighbours and a child) and what each has done for you.
// The body kit is from t2-signpaint, the printed cloth from t3-cutpaper. Origin between the feet, up is negative.
'use strict';
const cloth = {
  wheels(b, a, c, st = 46) { let r = 0; for (let y = b[1]; y < b[3] + st; y += st * .86, r++) for (let x = b[0] + (r % 2) * st / 2; x < b[2] + st; x += st) { const X = x + rr(-3, 3), Y = y + rr(-3, 3), R = st * .36; dab(X, Y, R, R, a); dab(X, Y, R * .66, R * .66, c); dab(X, Y, R * .34, R * .34, a); for (let i = 0; i < 9; i++) { const t = i * .698; dab(X + Math.cos(t) * R * 1.22, Y + Math.sin(t) * R * 1.22, 2, 2, a); } } },
  gingham(b, c, st = 9) { for (let x = b[0]; x < b[2]; x += st) line([[x, b[1]], [x + rr(-2, 2), (b[1] + b[3]) / 2], [x + rr(-1, 1), b[3]]], c, st * .36, { even: 1 }); for (let y = b[1]; y < b[3]; y += st) line([[b[0], y], [(b[0] + b[2]) / 2, y + rr(-2, 2)], [b[2], y]], c, st * .36, { even: 1 }); },
  leaves(b, a, c, st = 34) { let r = 0; for (let y = b[1]; y < b[3] + st; y += st * .8, r++) for (let x = b[0] + (r % 2) * st / 2; x < b[2] + st; x += st) { const t = rr(-50, 50) + (r % 2 ? 60 : -30); dab(x, y, st * .42, st * .2, a, t); const R = t * Math.PI / 180; line([[x - Math.cos(R) * st * .34, y - Math.sin(R) * st * .34], [x + Math.cos(R) * st * .34, y + Math.sin(R) * st * .34]], c, 2); } },
  stripes(b, c, st, w, slope = 0) { for (let y = b[1] - 40; y < b[3] + 40; y += st) line([[b[0], y], [(b[0] + b[2]) / 2, y + slope / 2 + 5], [b[2], y + slope]], c, w, { even: 1 }); },
  crackle(b, c, st = 20) { for (let y = b[1]; y < b[3] + st; y += st) for (let x = b[0]; x < b[2] + st; x += st) { const X = x + rr(-5, 5), Y = y + rr(-5, 5), s = st * .42; paint([[X - s, Y + rr(-4, 4), 1], [X + rr(-3, 3), Y - s, 1], [X + s, Y + rr(-4, 4), 1], [X + rr(-4, 4), Y + s, 1]], c, { coat: 0 }); } }
};
const ext = d => box(flat(d, true));
// clothes: base, printed motif, flat dark side, fold strokes, contour
let INK = c => T.black; // contour colour; far things take a dark cut of their own paint
const own = c => dk(c, .66);
function wear(d, col, o = {}) {
  const ink = INK(col);
  paint(d, col, { dir: o.dir ?? 84, bw: o.bw || 11 });
  inside(d, () => { if (o.print) o.print(ext(d)); if (o.sh) { if (o.print) { g.globalCompositeOperation = 'multiply'; paint(o.sh, o.mul || '#8d8389', { coat: 0 }); g.globalCompositeOperation = 'source-over'; } else paint(o.sh, o.dark || dk(col, .3), { coat: .7, dir: 80 }); } (o.folds || []).forEach(f => line(f, dk(col, .5), o.fw || 4)); (o.hi || []).forEach(f => stroke(f, lt(col, .45), o.hw || 8, { dry: .55 })); });
  if (o.out) o.out.forEach(f => line(f, ink, 3.4, { t0: .3, t1: .4 })); else if (o.line !== 0) at(rr(-1.4, 1.4), rr(-1.2, 1.2), 1, 0, () => line(d, ink, o.line || 3.2, { closed: 1, t0: .6, t1: .5 }));
}
function limb(d, k, sh, hi) { paint(d, k[0], { dir: 80, bw: 7 }); inside(d, () => { if (sh) paint(sh, k[1], { coat: .4 }); (hi || []).forEach(f => stroke(f, k[3], 6, { dry: .5 })); }); at(rr(-1, 1), rr(-1, 1), 1, 0, () => line(d, k[2], 2.6, { closed: 1, t0: .6, t1: .5 })); }
function hand(x, y, r, s, k, pose = 'hang') {
  at(x, y, s, r, () => {
    if (pose === 'fist') { const H = '-12,-6! -16,10 -14,26 -2,33 12,28 15,10 11,-6!'; limb(H, k, '4,-8! 2,14 6,40! 30,40! 30,-8!'); line('-14,14 -4,18 10,14', k[2], 2.4); line('-6,20 -5,31', k[2], 2); line('3,19 4,31', k[2], 2); }
    else { limb('-10,8 -20,20 -22,34 -16,36 -10,26 -6,14', k); const H = '-11,-6! -13,14 -12,32 -9,46 -5,54 1,55 7,50 12,38 13,18 11,-6!'; limb(H, k, '4,-8! 5,20 2,60! 30,60! 30,-8!'); line('-6,30 -5,50', k[2], 2); line('0,30 1,53', k[2], 2); line('6,30 6,49', k[2], 2); stroke('-8,4 -9,20 -8,30', k[3], 3, { dry: .3 }); }
  });
}
const slipper = (x, y, r, k, col = T.black, f = 1) => at(x, y, f, r, () => { limb('16,-26! 18,-6 8,2 -20,2 -44,0 -48,-8 -36,-14 -14,-20 -6,-30!', k, '0,-40! 2,-10 -20,-4 -50,0! -50,20! 40,20! 40,-40!'); line('-42,-6 -41,0', k[2], 2); line('-36,-9 -35,0', k[2], 2); paint('22,0! 20,8 -24,10 -54,7 -54,0! -20,3', col, { coat: 0 }); line('-20,-19 -26,-10 -32,1', col, 8, { even: 1 }); }, 1);
const shoe = (x, y, r, f = 1) => at(x, y, f, r, () => { paint('14,-22! 18,-4 16,8! -40,8! -42,-2 -34,-12 -14,-16 -8,-22!', T.black, { coat: .5 }); paint('-6,-16! 2,-16! 0,-9 -7,-9', T.white, { coat: 0 }); stroke('-36,-5 -28,-9 -18,-11', mix(T.black, T.grey, .55), 4, { dry: .4 }); line('-41,9 -10,10 17,9', mix(T.black, T.grey, .3), 2.4); }, 1);
const sock = d => { paint(d, T.white, { coat: 0 }); line(d, T.black, 2.6, { closed: 1, t0: .7, t1: .7 }); };

const print = (n, s, r) => () => lay(n, s, r);
const orange = (x, y, r, a) => at(x, y, 1, a, () => { dab(0, 0, r, r * .96, '#7f8a35'); dab(0, 0, r * .88, r * .84, '#f0dca6'); dab(0, 0, r * .74, r * .7, '#de8d24'); for (let i = 0; i < 7; i++) { const t = i * .9; line([[0, 0], [Math.cos(t) * r * .4, Math.sin(t) * r * .38], [Math.cos(t) * r * .72, Math.sin(t) * r * .7]], '#f0dca6', 3, { even: 1 }); } line([[r, 0], [0, r], [-r, 0], [0, -r]], T.black, 3, { closed: 1 }); });

const P = {
  // A boy of about eight at home: football shirt gone short on him, long shorts, slippers. One half is already in his own hand.
  friend() {
    const k = SK.deep, c = '#8e2f2a';
    limb('-40,-150! -54,-96 -56,-26! -34,-24! -26,-96 -8,-150!', k, '-24,-150! -36,-90 -42,-20! 10,-20! 10,-150!', ['-46,-120 -52,-84 -50,-56']); slipper(-40, 0, 0, k, T.blue);
    limb('8,-150! 24,-100 30,-26! 54,-28! 56,-100 44,-150!', k, '32,-150! 42,-90 40,-20! 90,-20! 90,-150!'); slipper(50, -2, 5, k, T.blue);
    wear('-48,-250! -56,-190 -62,-120! -10,-114! 0,-176! 12,-114! 66,-120! 60,-190 48,-250!', mix(T.grey, T.black, .42), { sh: '26,-260! 22,-180 34,-100! 100,-100! 100,-260!', folds: ['-2,-240 2,-206 0,-176', '-42,-220 -46,-170', '36,-226 46,-160'] });
    // far arm goes out and up with the good half
    limb('-50,-352! -84,-326 -112,-308! -120,-334 -124,-376! -103,-380! -98,-346 -92,-336! -70,-352 -44,-372!', k, '-60,-330! -90,-312 -112,-296! -60,-290!', ['-104,-370 -106,-346']);
    orange(-122, -424, 31, 12); hand(-113, -380, 176, .8, k, 'fist');
    wear('-30,-390 -58,-372 -92,-340! -70,-306! -50,-322! -52,-230! 0,-222 54,-232! 54,-326! 74,-316! 84,-340 58,-374 32,-390', c, { sh: '24,-400! 16,-340 30,-290 20,-210! 110,-210! 110,-400!', folds: ['-40,-250 -20,-262 2,-256', '30,-300 40,-270 38,-244', '-48,-318 -34,-306'], hi: ['-44,-350 -38,-320 -42,-280'] });
    line('-56,-300 0,-290 58,-302', T.white, 13, { even: 1 }); line('-24,-390 -4,-370 26,-390', T.white, 7, { even: 1 });
    limb('-18,-410! -18,-388 2,-374 20,-388 22,-412!', k, '0,-420! 6,-370! 50,-370! 50,-420!');
    at(2, -398, .5, 5, () => warped(KID, () => { face34({ skin: k, jaw: -9, cheek: 4, chin: -4, nose: -8, mouth: 5, smile: 7, lid: 1, browW: 5, browA: -4, look: -3, fold: .4 }); crop34({ h: 2 }); }));
    // near arm, elbow out, his own half already sucked flat at the chest
    limb('58,-352! 88,-300 92,-268! 60,-252 22,-262! 26,-284! 54,-282 66,-286! 58,-310 44,-332!', k, '70,-360! 78,-300 70,-274! 20,-268! 20,-240! 120,-240! 120,-360!'); orange(10, -286, 22, -30); hand(28, -272, 82, .72, k, 'fist');
    wear('34,-388 62,-374 86,-338 78,-308! 46,-318! 38,-344', c, { out: ['40,-386 62,-374 86,-338', '86,-338 78,-308 46,-318'], folds: ['56,-326 70,-322'] });
  },
  // Grandmother: weight on one hip, plate held out in both hands, looking at whoever has not taken it yet
  gran() {
    const k = SK.red, b = lt(T.yellow, .12);
    slipper(64, -4, -8, k, T.black); limb('34,-70! 44,-26 70,-24 72,-70!', k); slipper(-52, 2, 0, k, T.black); limb('-74,-60! -66,-20 -38,-18 -32,-60!', k);
    wear('-84,-372! -94,-280 -96,-160 -104,-46! -40,-36 30,-40 88,-58! 98,-170 104,-270 92,-372!', '#1d2f6b', { print: print('adire', 2.05, 3), sh: '34,-400! 30,-280 48,-160 34,-20! 160,-20! 160,-400!', mul: '#8b86a0', folds: [], dir: 88 });
    inside('-6,-380! 6,-240 -14,-120 -22,-30! 30,-34! 60,-200 40,-380!', () => { lay('adire', 2.05, -9); g.globalCompositeOperation = 'multiply'; paint('30,-400! 30,-280 48,-160 34,-20! 160,-20! 160,-400!', '#8b86a0', { coat: 0 }); g.globalCompositeOperation = 'source-over'; }); line('-6,-372 6,-240 -14,-120 -22,-38', T.black, 4.6);
    // far arm
    limb('-84,-470! -112,-432 -120,-410 -150,-402! -154,-424! -132,-434 -116,-462 -72,-510!', k);
    wear('-34,-578 -68,-560 -84,-520 -88,-468 -98,-410 -94,-344! -40,-332 30,-334 100,-346! 100,-420 90,-500 76,-552 34,-578', b, { sh: '44,-590! 28,-520 48,-450 26,-400 50,-310! 140,-310! 140,-590!', dark: dk(T.yellow, .26), folds: ['-78,-430 -40,-410 0,-412', '-88,-372 -50,-360 -12,-366', '-50,-530 -58,-490', '40,-360 34,-390'], fw: 3.6, hi: ['-66,-520 -72,-480'] });
    line('-42,-574 -22,-544 14,-542 36,-572', T.white, 8, { even: 1 });
    limb('-40,-600! -34,-572 -18,-550 8,-550 26,-572 24,-606!', k, '-40,-620! -26,-590 4,-576 8,-540! 60,-540! 60,-620!');
    at(-16, -566, .57, -4, () => { face34({ skin: k, old: 1, jaw: 3, cheek: 5, nose: 5, lid: 4.2, fold: 3, browcol: T.grey, browW: 5, smile: 4, mouth: 2, down: 1, look: -5, chin: -3 }); specs34(); tie34(T.red, { kr: -30, ky: -166, print: () => { for (let i = 0; i < 26; i++) dab(rr(-60, 90), rr(-220, -130), 3.4, 3.2, T.white); } }); });
    dab(27, -604, 4, 5, T.white);
    plate(-172, -432);
    // near arm across her front
    limb('62,-470! 74,-410 60,-376 0,-374 -70,-392 -118,-398! -116,-422! -60,-420 -10,-408 24,-414! 24,-440 34,-480!', k, '60,-480! 52,-410 20,-396 -60,-402 -120,-404! -120,-360! 100,-360! 100,-480!', ['-90,-414 -40,-410 0,-402']); hand(-116, -408, 92, .95, k, 'fist'); dab(-160, -412, 13, 8, k[0], -20); line('-172,-412 -160,-406 -148,-412', k[2], 2.4);
    wear('44,-564 82,-548 104,-490 98,-436! 36,-436! 28,-490 28,-530', b, { out: ['58,-562 84,-546 104,-490 98,-436', '98,-436 66,-430 36,-436', '36,-436 30,-480 32,-510'], sh: '76,-570! 72,-500 84,-420! 150,-420! 150,-570!', dark: dk(T.yellow, .26), folds: ['40,-460 62,-466 84,-458'] });
  },
  // Two neighbours with a mattress on their heads, and a girl who is also carrying it, she says
  many() {
    const a = SK.dark, w = SK.ochre, z = SK.warm;
    const leg = (x, c, L = 0) => { wear([[x - 62, -350, 1], [x - 66, -200], [x - 60, -30, 1], [x - 20, -26, 1], [x - 4, -180], [x, -270, 1], [x + 16, -180], [x + 24, -28, 1], [x + 64, -32, 1], [x + 68, -200], [x + 62, -350, 1]], c, { sh: [[x + 20, -360, 1], [x + 34, -20, 1], [x + 120, -20, 1], [x + 120, -360, 1]], folds: [[[x - 40, -70], [x - 26, -62]], [[x + 30, -60], [x + 52, -68]], [[x - 40, -230], [x - 14, -250]]] }); };
    const up = (x0, y0, x1, y1, x2, y2, k) => { limb([[x0 - 16, y0 + 12, 1], [x1 - 17, y1 + 6], [x2 - 12, y2, 1], [x2 + 11, y2, 1], [x1 + 14, y1 + 2], [x0 + 18, y0 - 8, 1]], k, [[x0, y0 + 20, 1], [x1 + 2, y1], [x2 + 2, y2, 1], [x2 + 40, y2, 1], [x1 + 40, y1 + 40, 1]]); hand(x2, y2 + 4, 180, .95, k, 'fist'); };
    // woman, right
    slipper(120, 0, 0, w, T.red); slipper(204, -2, 6, w, T.red); limb('98,-70! 104,-20 132,-18 138,-70!', w); limb('184,-70! 188,-20 218,-18 222,-70!', w);
    up(76, -520, 34, -600, 54, -742, w);
    wear('124,-548 84,-526 64,-460 72,-380 54,-240 58,-52! 130,-42 200,-42 262,-58! 268,-230 248,-380 258,-460 236,-526 198,-548', T.blue, { print: print('keys', 1.9, 12), sh: '200,-560! 190,-460 210,-360 196,-200 214,-20! 330,-20! 330,-560!', mul: '#8b8794', folds: ['110,-330 96,-220 100,-90', '170,-330 176,-200 170,-80'] });
    limb('130,-582! 126,-552 142,-530 178,-530 196,-552 190,-582!', w, '130,-600! 150,-566 176,-552 180,-520! 240,-520! 240,-600!');
    // man, left, walking
    slipper(-196, 0, 0, a); slipper(-104, -2, -5, a); at(-150, 0, 1, 0, () => leg(0, '#5b4c3c'));
    up(-232, -540, -276, -616, -246, -748, a);
    wear('-196,-600 -226,-582 -252,-530 -262,-490! -222,-476! -224,-400 -228,-320! -150,-310 -72,-322! -74,-400 -78,-480! -44,-494! -56,-540 -82,-584 -112,-600', T.white, { print: b => { for (let x = -270; x < -30; x += 46) line([[x, -620], [x + 3, -450], [x, -300]], T.green, 21, { even: 1 }); }, sh: '-108,-610! -120,-520 -96,-430 -112,-300! 0,-300! 0,-610!', mul: '#9a9a96', folds: ['-210,-360 -180,-350 -150,-356', '-212,-480 -190,-470'] });
    limb('-184,-634! -180,-604 -164,-582 -140,-582 -118,-604 -120,-638!', a, '-180,-650! -160,-618 -140,-604 -138,-570! -80,-570! -80,-650!');
    at(-154, -594, .56, 3, () => { face34({ skin: a, jaw: 8, cheek: -3, brow: 2, chin: 4, nose: 3, mouth: 2, smile: -3, browW: 9, browA: 5, lid: 4.4, down: -2, fold: 1.4 }); crop34({ h: -8 }); beard34(mix(T.black, a[1], .25)); });
    up(-76, -546, -34, -622, -66, -744, a); wear('-108,-596 -78,-580 -48,-528 -50,-494! -92,-500! -106,-540', T.white, { print: () => { line([[-88, -610], [-82, -480]], T.green, 21, { even: 1 }); }, out: ['-90,-590 -72,-576 -48,-528 -50,-494', '-50,-494 -92,-500'] });
    at(160, -552, .56, -3, () => { faceFront({ skin: w, jaw: 5, cheek: 6, chin: 1, nose: 4, mouth: -4, smile: -2, browA: 5, slant: -3, browW: 6, lid: 3, fold: 2, look: -6 }); tieFront(T.yellow, { print: () => { for (let i = 0; i < 9; i++) line([[-80 + i * 20, -230], [-84 + i * 21, -120]], T.red, 4, { even: 1 }); } }); });
    dab(118, -588, 4, 5, T.white); dab(202, -586, 4, 5, T.white);
    up(240, -520, 288, -600, 262, -734, w); wear('200,-546 236,-528 268,-466 262,-438! 214,-440! 200,-490', T.blue, { print: print('keys', 1.9, -20), out: ['212,-542 238,-526 268,-466 262,-438', '262,-438 214,-440'] });
    // the mattress sags between two heads
    const M = '-296,-858! -160,-856 20,-842 180,-846 336,-852! 344,-752! 250,-742 150,-732 20,-716 -110,-738 -250,-748 -302,-754!';
    wear(M, T.white, { print: print('wheels', 1.25, 4), sh: '-360,-782! -160,-780 20,-758 180,-772 360,-778! 360,-690! -360,-690!', mul: '#a39c98', line: 4 }); line('-300,-782 -160,-780 20,-760 180,-770 340,-778', T.red, 7, { even: 1 }); line('-296,-836 -160,-834 20,-820 180,-824 338,-830', T.red, 6, { even: 1 });
    // the girl in front, on her toes, hands a good way short of it
    at(4, 0, 1.06, 0, () => {
      limb('-34,-150! -40,-90 -38,-26! -18,-26! -14,-90 -4,-150!', z); limb('6,-150! 14,-90 16,-26! 36,-28! 42,-90 36,-150!', z, '26,-150! 30,-20! 70,-20! 70,-150!'); slipper(-22, 0, 14, z, T.yellow); slipper(36, 0, 14, z, T.yellow);
      up(-40, -330, -72, -400, -62, -500, z); up(42, -330, 78, -404, 62, -506, z);
      wear('-26,-364 -52,-344 -60,-306! -40,-300! -46,-240 -72,-130! 0,-118 74,-130! 50,-240 42,-300! 62,-308! 54,-344 28,-364', '#d98a7a', { sh: '20,-370! 14,-300 30,-200 26,-110! 110,-110! 110,-370!', folds: ['-20,-230 -36,-140', '4,-230 2,-130', '-40,-262 0,-252 40,-262'], hi: ['-34,-330 -36,-280'] }); line('-46,-262 0,-252 46,-262', T.white, 6, { even: 1 });
      limb('-16,-384! -14,-360 2,-350 18,-362 20,-386!', z, '4,-390! 8,-340! 50,-340! 50,-390!');
      at(2, -372, .48, -6, () => warped(KID, () => { dab(-66, -180, 26, 25, T.black); dab(68, -184, 25, 26, T.black); faceFront({ skin: z, jaw: -8, cheek: 5, chin: -8, nose: -7, mouth: 3, smile: 6, lid: 1, browA: -5, browW: 4, look: -3 }); cropFront(0); line('-2,-206 0,-190 -1,-172', z[1], 5); dab(-50, -186, 8, 8, T.yellow); dab(52, -188, 8, 8, T.yellow); }));
    });
  }
};
// An enamel plate with a printed rose border: eba, stew, and the two pieces of meat that were hers
function plate(x, y) { at(x, y, 1, -3, () => {
  paint('-78,-8 -40,24 30,26 78,-6 40,14 -36,14', T.white, { coat: 0 }); const R = '-82,-10 -50,-30 0,-37 50,-30 82,-10 50,8 0,14 -50,8'; paint(R, T.white, { coat: 0 });
  [[-66, -10], [-46, -23], [-14, -31], [24, -31], [54, -21], [67, -8], [-36, 4], [6, 9], [42, 3]].forEach(([a, b], i) => { dab(a, b, 6, 3.6, i % 2 ? '#d98a7a' : T.red); dab(a + 7, b + 1, 3, 2, T.green); });
  paint('-52,-11 -20,-24 26,-24 54,-11 24,1 -22,2', '#8c2f1c', { coat: 0 }); paint('-44,-14 -40,-42 -16,-52 8,-42 12,-14 -14,-7', '#e2bf72', { coat: .5 }); line('-44,-14 -40,-42 -16,-52 8,-42 12,-14', T.black, 2.6);
  paint('8,-12 12,-34 34,-38 46,-20 34,-8', '#6b3320', { coat: .5 }); line('8,-12 12,-34 34,-38 46,-20 34,-8', T.black, 2.6, { closed: 1 }); stroke('16,-28 28,-32', '#b5673a', 4, { dry: .3 }); paint('-14,-6 -4,-22 16,-20 20,-6 4,1', '#7a3b22', { coat: 0 }); line('-14,-6 -4,-22 16,-20 20,-6 4,1', T.black, 2.4, { closed: 1 });
  line('-82,-10 -50,-30 0,-37 50,-30 82,-10 50,8 0,14 -50,8', T.black, 2.8, { closed: 1 }); line('-78,-4 -40,22 30,24 78,-3', T.black, 2.8);
}); }

;
// More people for the wall, made with the brush, cloth, heads and body parts of ../thank-you/ (brush.js, cloth.js, heads.js, people.js). The friend, the grandmother and
// the neighbours are that wall's own. Origin between the feet, up is negative, everybody looks to the left; about 640 from sole to crown for a grown person.
'use strict';
// an arm or a leg along a few points, as wide as w says at each
function along(p, w) { const L = [], R = []; p.forEach(([x, y], i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / m * w[i] / 2, ny = (b[0] - a[0]) / m * w[i] / 2, c = i === 0 || i === p.length - 1 ? 1 : 0; L.push([x + nx, y + ny, c]); R.unshift([x - nx, y - ny, c]); }); return L.concat(R); }
const arm2 = (p, k, turn, z = .9, pose = 'fist') => { const e = p[p.length - 1]; limb(along(p, p.map((_, i) => 34 - i * 5)), k); hand(e[0], e[1], turn, z, k, pose); };
const sleeve = (p, w, col, o = {}) => { // rounded into the shoulder, where it has no edge of its own
  const [a, b] = p, m = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / m, uy = (b[1] - a[1]) / m, q = (t, s) => [a[0] + ux * m * t - uy * s, a[1] + uy * m * t + ux * s], h = w[1] / 2 + 2, l = [q(-.12, h * .7), q(.4, h * 1.02), q(1, h)], r = [q(1, -h), q(.4, -h * 1.02), q(-.12, -h * .7)];
  wear([...l.slice(0, 2), [...l[2], 1], [...r[0], 1], ...r.slice(1), q(-.3, 0)], col, { ...o, out: [l, [l[2], q(1.05, 0), r[0]], r] }); };
const trousers = (x, y, col, o = {}) => wear([[x - 64, y, 1], [x - 68, y / 2], [x - 60, -30, 1], [x - 16, -26, 1], [x - 4, y * .55], [x, y * .75, 1], [x + 14, y * .55], [x + 22, -28, 1], [x + 64, -32, 1], [x + 68, y / 2], [x + 62, y, 1]], col, { sh: [[x + 22, y - 10, 1], [x + 36, -20, 1], [x + 120, -20, 1], [x + 120, y - 10, 1]], folds: [[[x - 44, -70], [x - 26, -62]], [[x + 30, -60], [x + 52, -68]], [[x - 40, y * .66], [x - 14, y * .7]]], ...o });
const neck = (x, y, k) => limb([[x - 26, y - 44, 1], [x - 24, y - 12], [x - 6, y + 4], [x + 10, y + 4], [x + 28, y - 12], [x + 30, y - 48, 1]], k, [[x - 26, y - 60, 1], [x - 6, y - 20], [x + 14, y - 6], [x + 14, y + 20, 1], [x + 70, y + 20, 1], [x + 70, y - 60, 1]]);
const earring = (x, y) => dab(x, y, 4, 5, T.white);
const box3 = (x, y, w, h, col, tape) => { const F = [[x, y - h, 1], [x + w * .5, y - h - 3], [x + w, y - h + 2, 1], [x + w - 2, y, 1], [x + w * .5, y + 3], [x + 2, y - 2, 1]]; paint(F, col, { dir: 4, bw: 10 }); inside(F, () => { paint([[x + w * .72, y - h - 9, 1], [x + w * .7, y + 9, 1], [x + w + 9, y + 9, 1], [x + w + 9, y - h - 9, 1]], dk(col, .22), { dir: 86 }); line([[x + w * .36, y - h - 4], [x + w * .36, y + 5]], tape, 13, { even: 1 }); }); line(F, T.black, 3.4, { closed: 1, t0: .7, t1: .7 }); };
const whole = (x, y, r, i = 0) => { dab(x, y, r, r * .97, dk('#de8d24', .28)); dab(x - r * .1, y - r * .1, r * .86, r * .82, i % 4 === 2 ? '#c9952c' : '#de8d24'); dab(x - r * .34, y - r * .38, r * .24, r * .17, '#f0c06a', -30); dab(x + r * .1, y - r * .74, 3, 2.2, T.green); line([[x + r, y], [x, y + r], [x - r, y], [x, y - r]], T.black, 2.8, { closed: 1, t0: .6, t1: .6 }); };

const F2 = {
  // A girl who has made a stool, one hand flat on the seat of it
  maker() {
    const k = SK.ochre;
    slipper(-34, 0, 0, k, T.blue); slipper(46, -2, 5, k, T.blue); limb('-44,-80! -46,-30 -28,-20! -14,-22! -12,-80!', k); limb('22,-80! 28,-26 46,-22! 58,-26! 56,-80!', k);
    trousers(6, -300, '#3c4a5c');
    at(-148, 0, 1, 0, () => { const w = '#a8683a'; for (const [a, b] of [[-46, -58], [34, 46]]) { paint([[a, -150, 1], [a + 18, -150, 1], [b + 14, 0, 1], [b - 2, 0, 1]], dk(w, .2), { dir: 88 }); line([[a, -150, 1], [a + 18, -150, 1], [b + 14, 0, 1], [b - 2, 0, 1]], T.black, 2.8, { closed: 1 }); } paint(rect(-46, -76, 88, 13, 1), w, { dir: 2 }); line(rect(-46, -76, 88, 13, 1), T.black, 2.6, { closed: 1 }); const S1 = [[-70, -172, 1], [0, -176], [66, -172, 1], [64, -146, 1], [0, -148], [-68, -146, 1]]; paint(S1, lt(w, .16), { dir: 2, bw: 7 }); line(S1, T.black, 3.2, { closed: 1, t0: .7 }); line([[-60, -160], [0, -163], [54, -160]], dk(w, .3), 2); });
    limb(along([[-50, -462], [-86, -372], [-124, -196]], [34, 29, 22]), k); hand(-124, -200, 34, .9, k, 'hang');
    wear('-30,-500 -56,-484 -74,-440! -66,-300! 0,-286 80,-298! 84,-440 66,-486 34,-502', T.yellow, { sh: '28,-510! 22,-420 40,-350 26,-270! 140,-270! 140,-510!', folds: ['-52,-330 -20,-338 6,-330', '46,-340 40,-316'], hi: ['-50,-440 -46,-390'] });
    line([[-70, -396], [0, -386], [84, -394]], T.white, 15, { even: 1 }); sleeve([[-46, -486], [-70, -420]], [44, 46], T.yellow, { dark: dk(T.yellow, .26) });
    neck(2, -500, k); at(2, -510, .54, -3, () => { dab(12, -206, 46, 38, T.black); face34({ skin: k, jaw: -5, cheek: 4, nose: -3, mouth: 3, smile: 6, lid: 1.6, browW: 5, browA: -3, look: -4, fold: .6 }); crop34({ h: 6 }); for (const e of [[-26, -190], [6, -200], [38, -188]]) line([[e[0] - 12, e[1] + 30], [e[0] - 4, e[1] + 8], [e[0] + 6, e[1] - 10]], mix(T.black, T.grey, .4), 3); });
    earring(40, -548); limb(along([[72, -466], [112, -392], [60, -330]], [34, 30, 23]), k); hand(62, -332, 92, .85, k, 'fist'); sleeve([[62, -488], [94, -424]], [48, 46], T.yellow, { sh: '80,-500! 84,-400! 150,-400! 150,-500!', dark: dk(T.yellow, .26) });
  },
  // Somebody who has taken one box too many
  me() {
    const k = SK.warm, c = '#d98a7a';
    slipper(-40, 0, 0, k, T.red); slipper(48, -2, 5, k, T.red); limb('-52,-80! -52,-30 -34,-20! -18,-22! -18,-80!', k); limb('24,-80! 30,-26 48,-22! 60,-26! 60,-80!', k);
    wear('-62,-320! -76,-200 -72,-52! 0,-42 82,-56! 88,-200 72,-320!', T.blue, { print: print('keys', 1.9, 8), sh: '24,-330! 20,-200 34,-30! 140,-30! 140,-330!', mul: '#8b8794', folds: ['-30,-290 -40,-160', '6,-280 2,-120'] });
    wear('-30,-512 -58,-496 -80,-440 -70,-312! 0,-300 82,-312! 88,-440 68,-498 34,-514', c, { sh: '30,-520! 22,-420 40,-350 26,-290! 140,-290! 140,-520!', folds: ['40,-350 36,-324'], hi: [] });
    neck(24, -512, k); at(26, -520, .56, 9, () => { face34({ skin: k, jaw: 0, cheek: 5, nose: 2, mouth: 0, smile: -4, lid: .6, browA: 7, browW: 6, look: -5, fold: 1 }); tie34(T.green, { kr: -20, print: () => { for (let i = 0; i < 24; i++) dab(rr(-60, 90), rr(-220, -130), 4, 4, T.yellow); } }); }); earring(68, -560);
    box3(-186, -300, 172, 118, '#b98a55', '#d8c08c'); box3(-172, -418, 150, 98, '#a97442', '#d8c08c'); box3(-190, -518, 168, 92, '#c49a63', T.red); box3(-160, -612, 118, 66, '#b98a55', '#d8c08c');
    limb(along([[74, -474], [104, -372], [20, -312], [-70, -306]], [36, 32, 28, 23]), k); hand(-66, -306, 92, .95, k, 'fist'); sleeve([[62, -500], [96, -420]], [48, 48], c, { sh: '84,-510! 88,-400! 150,-400! 150,-510!' });
  },
  // The sign-writer, whose letters these are: brush up, a tin of red in the other hand
  painter() {
    const k = SK.dark, g1 = '#3d5a4a';
    shoe(-46, 0, 0); shoe(46, -2, 4); trousers(0, -330, g1);
    limb(along([[-56, -520], [-112, -560], [-150, -664]], [34, 29, 22]), k); line([[-128, -640], [-166, -716], [-190, -764]], '#c49a63', 9, { even: 1 }); paint([[-184, -748, 1], [-196, -742, 1], [-212, -780], [-206, -800], [-190, -778]], T.red, { coat: 0 }); line([[-184, -748], [-196, -742]], T.black, 4, { even: 1 }); hand(-148, -656, 156, .95, k, 'fist');
    wear('-34,-560 -64,-544 -84,-490! -72,-326! 0,-314 76,-326! 88,-490 70,-546 34,-562', T.white, { sh: '26,-570! 20,-470 36,-380 24,-300! 140,-300! 140,-570!', dark: '#b9b1a0', folds: ['-50,-370 -20,-380', '44,-380 38,-350'] });
    wear('-46,-470! 0,-462 48,-470! 66,-326! 0,-314 -64,-326!', g1, { sh: '20,-480! 24,-300! 100,-300! 100,-480!' }); line([[-44, -468], [-46, -520], [-34, -558]], g1, 14, { even: 1 }); line([[46, -468], [50, -520], [38, -560]], dk(g1, .3), 14, { even: 1 }); for (const [x, y, c] of [[-30, -430, T.red], [12, -400, T.yellow], [-20, -372, T.white], [30, -444, T.blue], [-34, -260, T.red], [40, -190, T.yellow], [-44, -120, T.white]]) dab(x, y, rr(4, 8), rr(3, 6), c);
    sleeve([[-52, -540], [-100, -556]], [50, 44], T.white, { dark: '#b9b1a0' });
    neck(0, -560, k); at(-2, -570, .57, -6, () => { face34({ skin: k, old: 1, jaw: 6, cheek: -2, brow: 2, nose: 4, mouth: 2, smile: 3, lid: 4, browcol: T.grey, fold: 2, look: -6 }); beard34(T.grey, { tache: 1 }); paint(S([[-70, -138], [-72, -176], [-40, -210], [10, -220], [56, -206], [80, -166], [78, -124], [60, -140], [0, -152]]), T.white, { dir: 4 }); line(S([[-70, -138], [-72, -176], [-40, -210], [10, -220], [56, -206], [80, -166], [78, -124], [60, -140], [0, -152]]), T.black, 3.4, { closed: 1 }); paint(S([[-70, -136], [-104, -128], [-112, -136], [-70, -160]]), T.white, { coat: 0 }); line(S([[-70, -136], [-104, -128], [-112, -136], [-70, -160]]), T.black, 3); });
    limb(along([[74, -520], [112, -430], [98, -330]], [36, 30, 24]), k); hand(98, -334, 4, .9, k, 'fist'); sleeve([[64, -544], [100, -466]], [48, 46], T.white, { sh: '88,-560! 92,-440! 160,-440! 160,-560!', dark: '#b9b1a0' });
    line([[62, -262], [70, -300], [98, -314], [126, -300], [134, -262]], T.black, 3, { even: 1 }); paint([[60, -262, 1], [136, -262, 1], [130, -190, 1], [66, -190, 1]], T.grey, { dir: 86 }); paint([[60, -262], [98, -270], [136, -262], [98, -254]], T.red, { coat: 0 }); stroke([[78, -258], [80, -236], [78, -218]], T.red, 9, { dry: .3 }); line([[60, -262, 1], [136, -262, 1], [130, -190, 1], [66, -190, 1]], T.black, 3, { closed: 1 });
  },
  // An uncle who has come all the way to the party, in a wide blue gown and a cap
  // o: how he holds himself in the film. arm: 'up' (waving), 'open' (both hands held out, empty), 'down'; say: his mouth is open; face: more for face34
  uncle(o = {}) {
    const k = SK.deep, c = '#2f6a93', up = o.arm ?? 'up';
    shoe(-46, 0, 0); shoe(40, -2, 4); wear('-70,-150! -66,-24! -20,-22! -4,-120! 14,-22! 60,-26! 68,-150!', c, { sh: '16,-160! 20,-10! 100,-10! 100,-160!' });
    if (up === 'up') { limb(along([[-96, -420], [-140, -470], [-150, -566]], [32, 28, 22]), k); hand(-150, -560, 172, 1, k, 'hang'); } else if (up === 'open') { limb(along([[-110, -350], [-150, -322], [-214, -350]], [30, 26, 21]), k); hand(-210, -348, 112, 1, k, 'hang'); } else { limb(along([[-130, -330], [-128, -270], [-116, -232]], [28, 25, 22]), k); hand(-116, -238, -10, .95, k, 'hang'); }
    wear('-34,-566 -78,-546 -132,-430 -168,-330! -132,-300! -118,-190 -112,-126! 0,-108 118,-128! 124,-210 150,-300! 176,-330! 138,-440 82,-548 34,-568', c, { sh: '30,-580! 22,-440 40,-300 28,-90! 220,-90! 220,-580!', dark: dk(c, .34), folds: ['-80,-480 -96,-320 -90,-160', '-40,-420 -50,-260 -42,-140', '60,-440 70,-280 60,-150', '100,-420 116,-300'], hi: ['-104,-440 -120,-360'] });
    const em = '#e6d8a8'; line([[-40, -556], [-34, -500], [-8, -470], [22, -500], [36, -556]], em, 7, { even: 1 }); line([[-52, -548], [-46, -488], [-8, -444], [34, -488], [50, -548]], em, 4, { even: 1 }); for (let i = 0; i < 5; i++) { line([[-8 - 17, -424 + i * 28], [-8, -410 + i * 28], [9, -424 + i * 28], [-8, -438 + i * 28]], em, 3.6, { closed: 1 }); dab(-8, -424 + i * 28, 4, 4, em); }
    neck(0, -566, k); at(-2, -576, .57, -2, () => { face34({ skin: k, jaw: 9, cheek: 6, nose: 5, mouth: 4, smile: 7, teeth: 1, lid: 3, fold: 2, look: -5, browW: 7, ...o.face }); const H = S([[-66, -146, 1], [-74, -200], [-40, -232], [20, -244], [84, -250], [104, -226], [90, -180], [76, -128, 1], [40, -154], [-20, -160]]); paint(H, T.red, { dir: 20 }); inside(H, () => { for (let i = 0; i < 8; i++) line([[-80 + i * 26, -250], [-74 + i * 25, -120]], '#e6d8a8', 4, { even: 1 }); paint(S([[46, -260, 1], [58, -190], [60, -120, 1], [130, -120, 1], [130, -260, 1]]), dk(T.red, .3), { dir: 60 }); }); line(H, T.black, 3.4, { closed: 1, t0: .7, t1: .7 }); });
    if (up === 'open') { limb(along([[120, -352], [40, -318], [-60, -330]], [30, 26, 21]), k); hand(-56, -330, 100, 1, k, 'hang'); } else { limb(along([[132, -330], [120, -270], [104, -232]], [28, 25, 22]), k); hand(104, -238, 14, .95, k, 'fist'); }
  },
  // The girl from the mattress, by herself, both hands out
  girl() {
    const z = SK.warm;
    limb('-34,-150! -40,-90 -38,-26! -18,-26! -14,-90 -4,-150!', z); limb('6,-150! 14,-90 16,-26! 36,-28! 42,-90 36,-150!', z, '26,-150! 30,-20! 70,-20! 70,-150!'); slipper(-22, 0, 0, z, T.yellow); slipper(36, 0, 0, z, T.yellow);
    limb(along([[-44, -330], [-84, -290], [-136, -314]], [24, 21, 17]), z); hand(-134, -312, 112, .66, z, 'hang');
    wear('-26,-364 -52,-344 -60,-306! -40,-300! -46,-240 -72,-130! 0,-118 74,-130! 50,-240 42,-300! 62,-308! 54,-344 28,-364', '#d98a7a', { sh: '20,-370! 14,-300 30,-200 26,-110! 110,-110! 110,-370!', folds: ['-20,-230 -36,-140', '4,-230 2,-130', '-40,-262 0,-252 40,-262'], hi: ['-34,-330 -36,-280'] }); line('-46,-262 0,-252 46,-262', T.white, 6, { even: 1 });
    limb('-16,-384! -14,-360 2,-350 18,-362 20,-386!', z, '4,-390! 8,-340! 50,-340! 50,-390!');
    at(2, -372, .48, -4, () => warped(KID, () => { dab(-46, -190, 22, 24, T.black); dab(70, -176, 26, 26, T.black); face34({ skin: z, jaw: -9, cheek: 5, chin: -6, nose: -8, mouth: 4, smile: 8, lid: 1, browA: -5, browW: 4, look: -5, fold: .4 }); crop34({ h: 0 }); dab(56, -168, 8, 8, T.yellow); }));
    limb(along([[46, -330], [10, -268], [-92, -286]], [25, 22, 18]), z); hand(-90, -286, 98, .68, z, 'hang'); sleeve([[40, -350], [40, -310]], [38, 34], '#d98a7a', {});
  },
  // The friend again, his oranges eaten, waving
  boy(o = {}) {
    const k = SK.deep, c = '#8e2f2a';
    limb('-40,-150! -54,-96 -56,-26! -34,-24! -26,-96 -8,-150!', k, '-24,-150! -36,-90 -42,-20! 10,-20! 10,-150!'); slipper(-40, 0, 0, k, T.blue); limb('8,-150! 24,-100 30,-26! 54,-28! 56,-100 44,-150!', k, '32,-150! 42,-90 40,-20! 90,-20! 90,-150!'); slipper(50, -2, 5, k, T.blue);
    wear('-48,-250! -56,-190 -62,-120! -10,-114! 0,-176! 12,-114! 66,-120! 60,-190 48,-250!', mix(T.grey, T.black, .42), { sh: '26,-260! 22,-180 34,-100! 100,-100! 100,-260!', folds: ['-2,-240 2,-206 0,-176', '-42,-220 -46,-170', '36,-226 46,-160'] });
    if ((o.arm ?? 'up') === 'up') { limb(along([[-54, -336], [-104, -322], [-118, -396]], [26, 23, 18]), k); hand(-117, -390, 172, .76, k, 'hang'); } else { limb(along([[-70, -330], [-88, -270], [-78, -214]], [26, 23, 18]), k); hand(-78, -218, -4, .74, k, 'hang'); }
    wear('-30,-390 -58,-372 -92,-340! -70,-306! -50,-322! -52,-230! 0,-222 54,-232! 54,-326! 74,-316! 84,-340 58,-374 32,-390', c, { sh: '24,-400! 16,-340 30,-290 20,-210! 110,-210! 110,-400!', folds: ['-40,-250 -20,-262 2,-256', '-48,-318 -34,-306'], hi: ['-44,-350 -38,-320 -42,-280'] }); line('-56,-300 0,-290 58,-302', T.white, 13, { even: 1 }); line('-24,-390 -4,-370 26,-390', T.white, 7, { even: 1 });
    limb('-18,-410! -18,-388 2,-374 20,-388 22,-412!', k, '0,-420! 6,-370! 50,-370! 50,-420!'); at(2, -398, .5, 5, () => warped(KID, () => { face34({ skin: k, jaw: -9, cheek: 4, chin: -4, nose: -8, mouth: 5, smile: 9, lid: 1, browW: 5, browA: -4, look: -3, fold: .4, ...o.face }); crop34({ h: 2 }); }));
    limb(along([[70, -330], [92, -270], [78, -214]], [26, 23, 18]), k); hand(78, -218, 6, .74, k, 'hang'); wear('34,-388 62,-374 86,-338 78,-308! 46,-318! 38,-344', c, { out: ['40,-386 62,-374 86,-338', '86,-338 78,-308 46,-318'], folds: ['56,-326 70,-322'] });
  },
  // Ruth with the barley she has gathered all day
  ruth() {
    const k = SK.ochre;
    slipper(-40, 0, 0, k, T.green); slipper(48, -2, 5, k, T.green); limb('-52,-80! -52,-30 -34,-20! -18,-22! -18,-80!', k); limb('24,-80! 30,-26 48,-22! 60,-26! 60,-80!', k);
    wear('-62,-320! -80,-200 -78,-52! 0,-42 88,-56! 94,-200 72,-320!', '#1d2f6b', { print: print('adire', 1.9, 6), sh: '24,-330! 20,-200 34,-30! 140,-30! 140,-330!', mul: '#8b86a0' });
    wear('-30,-512 -58,-496 -80,-440 -70,-312! 0,-300 82,-312! 88,-440 68,-498 34,-514', '#c9764a', { sh: '30,-520! 22,-420 40,-350 26,-290! 140,-290! 140,-520!', folds: ['40,-350 36,-324'] }); sleeve([[-54, -496], [-86, -430]], [46, 46], '#c9764a');
    neck(4, -510, k); at(2, -520, .56, -4, () => { face34({ skin: k, jaw: -1, cheek: 4, nose: 1, mouth: 2, smile: 6, lid: 2.4, look: -5, fold: .8 }); tie34(T.white, { kr: -20 }); }); earring(42, -560);
    const s = '#d9b45a'; for (let i = 0; i < 30; i++) { const a = (i - 15) * 5.4 + rr(-3, 3); line([[-10 + (i - 15) * 1.6, -330], [-84 + a * .4, -440], [-158 + a * .85, -580 + Math.abs(a) * .5 + rr(-16, 10)]], i % 3 ? s : dk(s, .3), 4.4, { even: 1 }); const x = -158 + a * .85, y = -580 + Math.abs(a) * .5; dab(x, y - 12, 6, 17, i % 2 ? '#e2bf72' : dk(s, .18), a * .5); line([[x, y - 24], [x + a * .12, y - 46]], dk(s, .35), 1.6); }
    for (let i = 0; i < 16; i++) line([[-14 + (i - 8) * 1.8, -350], [4 + (i - 8) * 5, -232 + rr(-10, 8)]], i % 3 ? s : dk(s, .3), 5, { even: 1 }); line([[-36, -356], [-12, -346], [14, -356]], T.red, 11, { even: 1 });
    limb(along([[-84, -436], [-104, -366], [-30, -340]], [33, 29, 22]), k); hand(-32, -341, 268, .85, k, 'fist'); limb(along([[76, -466], [102, -380], [12, -326]], [35, 31, 23]), k); hand(16, -329, 78, .88, k, 'fist'); sleeve([[62, -496], [96, -424]], [48, 48], '#c9764a', { sh: '84,-510! 88,-400! 150,-400! 150,-510!' });
  },
  // ---- people at a feast. A chair by itself, and an uncle sitting on it
  chair() { const w = '#8a5a34'; for (const [a, b] of [[-52, -58], [62, 70]]) { paint([[a, -196, 1], [a + 15, -196, 1], [b + 12, 0, 1], [b, 0, 1]], w, { dir: 88 }); line([[a, -196, 1], [a + 15, -196, 1], [b + 12, 0, 1], [b, 0, 1]], T.black, 2.6, { closed: 1 }); } paint([[62, -198, 1], [78, -198, 1], [98, -436, 1], [82, -438, 1]], w, { dir: 86 }); line([[62, -198, 1], [78, -198, 1], [98, -436, 1], [82, -438, 1]], T.black, 2.6, { closed: 1 }); const S1 = [[-66, -212, 1], [84, -214, 1], [82, -192, 1], [-64, -190, 1]]; paint(S1, lt(w, .15), { dir: 2 }); line(S1, T.black, 3, { closed: 1 }); },
  sitter() {
    const k = SK.red, c = '#e6dcc0', d = '#5b4c3c'; F2.chair();
    shoe(-92, 0, 0); shoe(-40, -2, 3); wear(along([[24, -232], [-30, -232], [-46, -120], [-44, -26]], [92, 84, 62, 48]), dk(d, .2)); wear(along([[14, -226], [-76, -228], [-98, -120], [-96, -24]], [92, 86, 62, 48]), d, { sh: [[-84, -260, 1], [-80, -20, 1], [40, -20, 1], [60, -260, 1]] });
    wear('-26,-466 -52,-450 -66,-400 -62,-196! 10,-186 72,-198! 82,-400 64,-452 36,-468', c, { sh: '30,-476! 24,-380 44,-300 34,-180! 140,-180! 140,-476!', dark: '#b9a98a', folds: ['-46,-230 -20,-242 6,-236', '40,-250 36,-220'] }); line([[-26, -462], [4, -436], [36, -464]], T.green, 7, { even: 1 }); for (let i = 0; i < 4; i++) dab(4, -416 + i * 26, 4, 4, T.green);
    neck(4, -466, k); at(2, -474, .56, -3, () => { face34({ skin: k, old: 1, jaw: 6, cheek: 5, nose: 4, mouth: 3, smile: 6, lid: 4, browcol: T.grey, fold: 2.4, look: -5 }); const H = S([[-66, -146, 1], [-70, -196], [-34, -222], [30, -230], [80, -214], [90, -170], [76, -128, 1], [40, -152], [-20, -158]]); paint(H, T.green, { dir: 10 }); inside(H, () => { for (let i = 0; i < 9; i++) dab(-60 + i * 18, -178 - (i % 2) * 18, 5, 5, T.yellow); }); line(H, T.black, 3.4, { closed: 1, t0: .7, t1: .7 }); });
    limb(along([[66, -420], [98, -330], [10, -262]], [36, 31, 24]), k); hand(12, -262, 84, .92, k, 'hang'); sleeve([[54, -440], [90, -366]], [50, 50], c, { sh: '80,-460! 84,-350! 150,-350! 150,-460!', dark: '#b9a98a' });
  },
  // Somebody who has been standing for a long time. o.face for the film-like scenes
  waiter(o = {}) {
    const k = SK.warm, c = '#c9764a'; shoe(-44, 0, 0); shoe(44, -2, 4); trousers(0, -326, '#39465a');
    limb(along([[-66, -510], [-94, -410], [-84, -306]], [34, 30, 24]), k); hand(-84, -310, -4, .95, k, 'hang');
    wear('-34,-556 -64,-540 -84,-486! -70,-310! 0,-300 74,-310! 88,-486 70,-542 34,-558', c, { sh: '26,-566! 20,-460 36,-380 24,-290! 140,-290! 140,-566!', folds: ['-48,-350 -18,-360', '44,-360 38,-330'] }); for (let i = 0; i < 5; i++) dab(-4, -520 + i * 42, 4, 4, T.white); sleeve([[-56, -532], [-86, -452]], [48, 46], c);
    neck(0, -556, k); at(-2, -566, .57, o.tilt ?? -2, () => { face34({ skin: k, jaw: 5, cheek: 0, nose: 3, mouth: 1, smile: -2, lid: 3.6, browW: 7, fold: 1.4, look: -5, ...o.face }); crop34({ h: 0 }); });
    limb(along([[76, -516], [108, -420], [94, -312]], [35, 31, 24]), k); hand(94, -316, 6, .95, k, 'hang'); sleeve([[64, -540], [100, -456]], [48, 46], c, { sh: '88,-556! 92,-440! 160,-440! 160,-556!' });
  },
  // A mother with a new baby on her back and both hands in the washing
  // o.baby false: a relative who has come to help, in other clothes. o.basin false: the mother with the baby on her back and her hands free
  mother(o = {}) {
    const own = o.baby !== false, k = own ? SK.ochre : SK.deep, c = own ? '#d98a7a' : '#1f5a3c', b = SK.warm, cl = own ? 'wheels' : 'keys'; slipper(-34, 0, 0, k, T.yellow); slipper(50, -2, 5, k, T.yellow); limb('-46,-80! -46,-30 -28,-20! -14,-22! -12,-80!', k); limb('26,-80! 32,-26 50,-22! 62,-26! 62,-80!', k);
    if (own) dab(84, -470, 46, 44, b[1]), at(92, -432, .36, 8, () => warped(KID, () => { face34({ skin: b, jaw: -12, cheek: 8, chin: -8, nose: -9, mouth: -2, smile: 2, lid: 8, browW: 3, fold: 0, look: -3 }); crop34({ h: -6 }); }));
    wear('-56,-330! -74,-200 -70,-52! 6,-42 86,-56! 94,-200 78,-330!', T.blue, { print: print(cl, 1.5, 8), sh: '28,-340! 24,-200 38,-30! 140,-30! 140,-340!', mul: '#a39c98' });
    wear('-30,-508 -58,-492 -78,-440 -66,-318! 4,-306 84,-318! 90,-440 68,-494 34,-510', c, { sh: '30,-516! 22,-420 40,-350 26,-296! 140,-296! 140,-516!' });
    if (own) wear('-70,-408! 10,-384 96,-430! 146,-400 140,-340 92,-322! 6,-318 -70,-352!', T.blue, { print: print('wheels', 1.5, -12), sh: '60,-440! 70,-300! 170,-300! 170,-440!', mul: '#a39c98' });
    neck(2, -506, k); at(-2, -514, .56, -10, () => { face34({ skin: k, jaw: -2, cheek: 5, nose: 1, mouth: 3, smile: 7, lid: 3.4, down: 1, look: -5, fold: .8 }); tie34(own ? T.yellow : T.red, { kr: -24, print: () => { for (let i = 0; i < 24; i++) dab(rr(-60, 90), rr(-220, -130), 4, 4, own ? T.red : T.yellow); } }); }); earring(38, -554);
    if (o.basin === false) { limb(along([[-54, -462], [-96, -372], [-20, -330]], [32, 28, 22]), k); hand(-20, -330, 268, .9, k, 'hang'); sleeve([[-48, -482], [-84, -410]], [46, 46], c); limb(along([[72, -466], [104, -376], [16, -322]], [34, 30, 22]), k); hand(18, -322, 88, .9, k, 'hang'); sleeve([[60, -488], [94, -416]], [48, 48], c, { sh: '80,-500! 84,-390! 150,-390! 150,-500!' }); return; }
    for (const [x, d] of [[-262, 8], [-120, -8]]) { paint([[x, -226, 1], [x + 16, -226, 1], [x + 16 + d, 0, 1], [x + d, 0, 1]], '#8a5a34', { dir: 88 }); line([[x, -226, 1], [x + 16, -226, 1], [x + 16 + d, 0, 1], [x + d, 0, 1]], T.black, 2.6, { closed: 1 }); } const top = [[-286, -240, 1], [-84, -240, 1], [-84, -222, 1], [-286, -222, 1]]; paint(top, '#a8683a', { dir: 2 }); line(top, T.black, 2.8, { closed: 1 });
    limb(along([[-56, -462], [-118, -390], [-192, -322]], [32, 28, 22]), k); limb(along([[62, -470], [40, -372], [-140, -318]], [34, 30, 22]), k); sleeve([[-48, -482], [-88, -424]], [46, 46], c); sleeve([[56, -488], [54, -410]], [48, 48], c, { sh: '60,-500! 60,-390! 150,-390! 150,-500!' });
    const B = '-282,-326! -262,-256 -232,-240 -134,-240 -104,-256 -86,-326!'; paint([[-282, -326], [-184, -346], [-86, -326], [-184, -306]], '#a9cbd6', { dir: 2 }); for (let i = 0; i < 22; i++) dab(rr(-268, -100), rr(-340, -314), rr(5, 13), rr(4, 9), i % 3 ? '#f3f0e4' : '#cfe3e8'); paint(B, T.white, { dir: 3 }); inside(B, () => paint('-150,-340! -156,-230! 0,-230! 0,-340!', '#b9b1a0', { dir: 80 })); line(B, T.black, 3.2, { closed: 1, t0: .7 }); line([[-284, -326], [-184, -306], [-84, -326]], T.blue, 6, { even: 1 }); for (const [x, y] of [[-206, -352], [-222, -368], [-150, -350]]) { dab(x, y, 7, 7, '#cfe3e8'); dab(x - 2, y - 2, 2, 2, T.white); }
  },
  // Back from a journey, with everything she took
  traveller() {
    const k = SK.dark, c = '#1f5a3c'; slipper(-40, 0, 0, k, T.red); slipper(48, -2, 5, k, T.red); limb('-50,-80! -50,-30 -34,-20! -18,-22! -18,-80!', k); limb('24,-80! 30,-26 48,-22! 60,-26! 60,-80!', k);
    limb(along([[-60, -470], [-104, -540], [-112, -628]], [32, 27, 21]), k); hand(-112, -622, 172, .95, k, 'hang');
    wear('-34,-520 -62,-504 -84,-440 -78,-280 -92,-60! 0,-46 100,-62! 88,-280 90,-440 70,-506 36,-522', c, { sh: '28,-530! 20,-400 40,-260 24,-30! 160,-30! 160,-530!', folds: ['-50,-300 -60,-120', '6,-280 2,-90'], print: (b) => { for (let i = 0; i < 40; i++) { const x = rr(b[0], b[2]), y = rr(b[1], b[3]); dab(x, y, 6, 6, T.yellow); dab(x, y, 2.6, 2.6, T.red); } }, mul: '#8b8794' }); sleeve([[-52, -496], [-92, -530]], [46, 42], c);
    neck(2, -518, k); at(0, -528, .56, -3, () => { face34({ skin: k, jaw: 1, cheek: 4, nose: 3, mouth: 5, smile: 9, teeth: 1, lid: 2.4, look: -5, fold: 1 }); tie34('#c9764a', { kr: -30 }); }); earring(42, -566); line([[34, -510], [-14, -420], [-70, -338]], '#7a3f22', 10, { even: 1 }); wear('-128,-350! -60,-356 -40,-344! -36,-266! -126,-262!', '#7a3f22', { sh: '-70,-360! -66,-250! 0,-250! 0,-360!' });
    limb(along([[74, -480], [110, -380], [112, -262]], [35, 30, 24]), k); hand(112, -266, 4, .95, k, 'fist'); sleeve([[62, -502], [100, -420]], [48, 48], c, { sh: '88,-520! 90,-400! 160,-400! 160,-520!' }); line([[92, -214], [94, -238], [130, -238], [132, -214]], T.black, 5, { even: 1 }); const K = [[52, -214, 1], [176, -216, 1], [180, -14, 1], [50, -12, 1]]; paint(K, T.red, { dir: 86 }); inside(K, () => { paint([[128, -230, 1], [130, 0, 1], [200, 0, 1], [200, -230, 1]], dk(T.red, .3), { dir: 86 }); }); line(K, T.black, 3.4, { closed: 1 }); for (const x of [78, 150]) line([[x, -214], [x + 1, -14]], '#e2bf72', 8, { even: 1 });
  },
  // A trader behind her table of oranges
  trader() {
    const k = SK.ochre; at(20, -330, .56, 0, () => { wear('-40,-60 -110,-36 -148,20 -150,260! 156,260! 150,20 112,-38 44,-62', '#27609c', { print: print('keys', 1.9, 6), sh: '40,-70! 30,270! 200,270! 200,-70!', mul: '#8b8794' }); neck(2, -46, k); at(0, -58, .98, -4, () => { face34({ skin: k, jaw: 2, cheek: 6, nose: 2, mouth: 4, smile: 8, teeth: 1, lid: 2.4, look: -5, fold: 1 }); tie34(T.red, { kr: -20, print: () => { for (let i = 0; i < 24; i++) dab(rr(-60, 90), rr(-220, -130), 5, 5, T.white); } }); }); });
    limb(along([[-50, -312], [-104, -286], [-130, -326]], [30, 26, 20]), k); hand(-128, -322, 170, .85, k, 'hang');
    let i = 0; for (const cx of [-86, 66]) for (const [y, xs] of [[-232, [-44, -12, 20, 50]], [-258, [-28, 4, 36]], [-284, [-12, 20]], [-308, [4]]]) for (const x of xs) whole(cx + x, y, 18, i++);
    const t = [[-168, -216, 1], [164, -218, 1], [164, -196, 1], [-168, -194, 1]]; for (const x of [-150, 134]) { paint([[x, -200, 1], [x + 16, -200, 1], [x + 16, 0, 1], [x, 0, 1]], '#8a5a34', { dir: 88 }); line([[x, -200, 1], [x + 16, -200, 1], [x + 16, 0, 1], [x, 0, 1]], T.black, 2.6, { closed: 1 }); } wear('-168,-200! 164,-202! 160,-110 158,-86! 80,-96 0,-84 -80,-98 -164,-86!', '#e6dcc0', { print: print('plaid', 1.5, 3), sh: '60,-210! 66,-70! 200,-70! 200,-210!', mul: '#a39c98' }); paint(t, '#a8683a', { dir: 2 }); line(t, T.black, 2.8, { closed: 1 });
  },
  // New Year's fireworks, as a sign-writer does them: short strokes out from the middle
  sparks() { for (const [x, y, r, c, d] of [[-96, -190, 78, T.red, T.white], [70, -250, 92, T.blue, T.white], [128, -96, 56, T.red, T.white]]) { for (let i = 0; i < 16; i++) { const a = i * .3927 + rr(-.05, .05), q = r * (i % 2 ? 1 : .72); stroke([[x + Math.cos(a) * r * .28, y + Math.sin(a) * r * .28], [x + Math.cos(a) * q * .7, y + Math.sin(a) * q * .7], [x + Math.cos(a) * q, y + Math.sin(a) * q]], i % 2 ? c : d, 7, { dry: .35 }); if (i % 2) dab(x + Math.cos(a) * (q + 11), y + Math.sin(a) * (q + 11), 4.5, 4.5, c); } dab(x, y, 7, 7, d); } },
  // Three people whose names say thank you, head and shoulders, the way a barber's board has them
  modupe() { const k = SK.warm; wear('-40,-60 -110,-36 -148,20 -156,120! 160,120! 150,20 112,-38 44,-62', '#d98a7a', { print: print('wheels', 1.2, 4), sh: '40,-70! 30,130! 200,130! 200,-70!', mul: '#a39c98' }); neck(2, -46, k); at(0, -58, .92, -3, () => { face34({ skin: k, jaw: -2, cheek: 5, nose: 2, mouth: 3, smile: 7, teeth: 1, lid: 2, look: -4, fold: .8, lipL: '#a8443a', lipD: '#8a2f2a' }); tie34(T.blue, { kr: -34, ky: -166, print: () => { for (let i = 0; i < 9; i++) line([[-80 + i * 20, -230], [-84 + i * 21, -120]], T.yellow, 5, { even: 1 }); } }); }); dab(66, -128, 6, 8, T.yellow); },
  oluwaseun() { const k = SK.dark; wear('-40,-60 -116,-40 -160,10 -170,120! 172,120! 164,10 118,-42 44,-62', T.white, { sh: '40,-70! 30,130! 200,130! 200,-70!', dark: '#b9b1a0', folds: ['-90,20 -96,90', '100,20 104,90'] }); line([[-38, -56], [-20, 6], [0, 60]], T.green, 9, { even: 1 }); line([[42, -58], [22, 6], [0, 60]], T.green, 9, { even: 1 }); neck(2, -46, k); at(0, -58, .92, 1, () => { face34({ skin: k, jaw: 9, cheek: -2, brow: 2, nose: 4, mouth: 4, smile: 5, browW: 9, lid: 3.4, fold: 1.2, look: -3 }); crop34({ h: -2 }); beard34(mix(T.black, k[1], .2)); }); },
  tope() { const k = SK.ochre; wear('-40,-60 -104,-40 -140,12 -146,120! 150,120! 142,12 106,-42 44,-62', T.green, { sh: '40,-70! 30,130! 200,130! 200,-70!', folds: ['-80,30 -84,90'] }); line([[-36, -56], [0, -20], [40, -56]], T.white, 10, { even: 1 }); neck(2, -46, k); at(0, -58, .92, -2, () => { dab(12, -196, 74, 62, T.black); for (let i = 0; i < 26; i++) dab(12 + Math.cos(i * .5) * rr(50, 78), -196 + Math.sin(i * .5) * rr(40, 64), 15, 14, T.black); face34({ skin: k, jaw: -4, cheek: 4, nose: 0, mouth: 2, smile: 6, lid: 2, look: -4, fold: .6, browW: 6 }); specs34(); }); },
  // A basin heaped with oranges: what "very much" looks like
  oranges(loose = true) {
    const r = 33; let i = 0; for (const [y, xs] of [[-118, [-104, -52, 0, 54, 106]], [-160, [-78, -24, 30, 82]], [-204, [-52, 4, 56]], [-246, [-22, 32]], [-286, [6]]]) for (const x of xs) whole(x + rr(-3, 3), y + rr(-3, 3), r, i++);
    const B = '-172,-112! -140,-20 -96,0 96,0 140,-20 172,-112! 120,-98 0,-92 -120,-98'; paint(B, T.white, { dir: 3 }); inside(B, () => { paint('40,-120! 30,10! 200,10! 200,-120!', '#b9b1a0', { dir: 80 }); for (let n = 0; n < 7; n++) { dab(-122 + n * 41, -52, 11, 8, n % 2 ? '#d98a7a' : T.red); dab(-108 + n * 41, -46, 6, 4, T.green); } }); line(B, T.black, 3.4, { closed: 1, t0: .7 }); line([[-174, -112], [-120, -97], [0, -91], [120, -97], [174, -112]], T.blue, 7, { even: 1 }); if (loose !== false) { whole(-214, -30, r, 1); whole(222, -30, r, 3); }
  },
  // Grandma with that basin in her hands instead of the plate (plate() is hers alone, in people.js)
  giver() { const p = plate; plate = () => at(-196, -392, .56, -2, () => F2.oranges(false)); try { P.gran(); } finally { plate = p; } }
};
const ALL = { ...P, ...F2 };
// what each sprite needs round its feet: left, right, up
const ROOM = { friend: [-170, 110, 520], gran: [-270, 140, 740], many: [-370, 370, 900], maker: [-240, 160, 660], me: [-215, 170, 690], painter: [-230, 170, 820], uncle: [-270, 200, 760], girl: [-190, 90, 520], giver: [-310, 140, 740], modupe: [-190, 190, 320], oluwaseun: [-190, 190, 320], tope: [-190, 190, 320], oranges: [-262, 270, 336], boy: [-170, 130, 520], ruth: [-250, 170, 690], sparks: [-200, 210, 370], chair: [-80, 110, 450], sitter: [-160, 130, 720], waiter: [-150, 150, 800], mother: [-300, 170, 760], traveller: [-190, 200, 780], trader: [-190, 190, 640] };

;
// The two families of the page about family words: one man and one woman, painted in the way of ../thank-you-2/folk.js, dressed ten ways. They are put into that wall's lists (ALL, ROOM).
'use strict';
{
  const cap = (col, dots) => { const H = S([[-66, -146, 1], [-70, -196], [-34, -222], [30, -230], [80, -214], [90, -170], [76, -128, 1], [40, -152], [-20, -158]]); paint(H, col, { dir: 10 }); inside(H, () => { for (let i = 0; i < 9; i++) dab(-60 + i * 18, -178 - (i % 2) * 18, 5, 5, dots); }); line(H, T.black, 3.4, { closed: 1, t0: .7, t1: .7 }); };
  const man = ({ skin, c, legs = '#39465a', old, hat, trim, beard, smile = 4 }) => {
    const k = SK[skin]; shoe(-44, 0, 0); shoe(44, -2, 4); trousers(0, -326, legs);
    limb(along([[-66, -510], [-94, -410], [-84, -306]], [34, 30, 24]), k); hand(-84, -310, -4, .95, k, 'hang');
    if (trim) wear('-34,-556 -66,-540 -88,-486 -96,-300 -100,-206! 0,-192 104,-206! 100,-300 92,-486 72,-542 34,-558', c, { sh: '26,-566! 20,-460 40,-330 24,-180! 160,-180! 160,-566!', folds: ['-58,-350 -62,-230', '40,-330 44,-220'] });
    else wear('-34,-556 -64,-540 -84,-486! -70,-310! 0,-300 74,-310! 88,-486 70,-542 34,-558', c, { sh: '26,-566! 20,-460 36,-380 24,-290! 140,-290! 140,-566!', folds: ['-48,-350 -18,-360', '44,-360 38,-330'] });
    if (trim) { line([[-36, -552], [-26, -500], [-4, -470], [22, -500], [36, -554]], trim, 8, { even: 1 }); line([[-4, -470], [-3, -390]], trim, 7, { even: 1 }); } else for (let i = 0; i < 5; i++) dab(-4, -520 + i * 42, 4, 4, T.white); sleeve([[-56, -532], [-86, -452]], [48, 46], c);
    neck(0, -556, k); at(-2, -566, .57, -2, () => { face34({ skin: k, jaw: old ? 7 : 3, cheek: old ? 3 : 1, nose: 3, mouth: 2, smile, lid: 3, browW: 7, fold: old ? 2.4 : .8, look: -4, old: old ? 1 : 0, ...(old ? { browcol: T.grey } : {}) }); if (hat) cap(hat, T.yellow); else crop34({ h: 0 }); if (beard) beard34(old ? T.grey : mix(T.black, k[1], .2)); });
    limb(along([[76, -516], [108, -420], [94, -312]], [35, 31, 24]), k); hand(94, -316, 6, .95, k, 'hang'); sleeve([[64, -540], [100, -456]], [48, 46], c, { sh: '88,-556! 92,-440! 160,-440! 160,-556!' });
  };
  const woman = ({ skin, c, skirt = T.blue, prints = 'keys', tie, dots = T.yellow, old, bun, specs }) => {
    const k = SK[skin]; slipper(-34, 0, 0, k, T.yellow); slipper(50, -2, 5, k, T.yellow); limb('-46,-80! -46,-30 -28,-20! -14,-22! -12,-80!', k); limb('26,-80! 32,-26 50,-22! 62,-26! 62,-80!', k);
    wear('-56,-330! -74,-200 -70,-52! 6,-42 86,-56! 94,-200 78,-330!', skirt, { print: print(prints, 1.6, 8), sh: '28,-340! 24,-200 38,-30! 140,-30! 140,-340!', mul: '#a39c98' });
    wear('-30,-508 -58,-492 -78,-440 -66,-318! 4,-306 84,-318! 90,-440 68,-494 34,-510', c, { sh: '30,-516! 22,-420 40,-350 26,-296! 140,-296! 140,-516!' });
    neck(2, -506, k); at(-2, -514, .56, -4, () => { if (bun) { dab(14, -238, 44, 38, T.black); } face34({ skin: k, jaw: -2, cheek: 5, nose: 1, mouth: 3, smile: 6, lid: 3, down: 0, look: -5, fold: old ? 2.2 : .6, old: old ? 1 : 0, ...(old ? { browcol: T.grey } : {}) }); if (bun) crop34({ h: 8 }); else tie34(tie, { kr: -24, print: () => { for (let i = 0; i < 24; i++) dab(rr(-60, 90), rr(-220, -130), 4, 4, dots); } }); if (specs) specs34(); }); earring(38, -554);
    limb(along([[-54, -462], [-96, -372], [-20, -330]], [32, 28, 22]), k); hand(-20, -330, 268, .9, k, 'hang'); sleeve([[-48, -482], [-84, -410]], [46, 46], c); limb(along([[72, -466], [104, -376], [16, -322]], [34, 30, 22]), k); hand(18, -322, 88, .9, k, 'hang'); sleeve([[60, -488], [94, -416]], [48, 48], c, { sh: '80,-500! 84,-390! 150,-390! 150,-500!' });
  };
  // f: father's side, m: mother's side; e: older, y: younger; m, w: a man, a woman. The two families can be told apart by their cloth: blue and white, green and yellow
  const WHO = {
    father: [man, { skin: 'warm', c: '#c9764a' }], mother: [woman, { skin: 'deep', c: '#d98a7a', tie: T.red }],
    fem: [man, { skin: 'deep', c: '#2f6a93', trim: '#e6d8a8', hat: T.blue, old: 1, beard: 1, legs: '#2f6a93' }], few: [woman, { skin: 'warm', c: T.white, skirt: T.blue, prints: 'wheels', tie: T.blue, dots: T.white, old: 1, specs: 1 }],
    fyw: [woman, { skin: 'ochre', c: '#7fb0cc', skirt: '#2f6a93', bun: 1 }], fym: [man, { skin: 'red', c: '#7fb0cc', legs: '#2c3f5c', beard: 1, smile: 7 }],
    mem: [man, { skin: 'red', c: '#2f6b4a', trim: '#e2c05a', hat: T.green, old: 1, legs: '#2f6b4a' }], mew: [woman, { skin: 'dark', c: '#e2b23a', skirt: T.green, prints: 'keys', tie: T.green, old: 1 }],
    myw: [woman, { skin: 'deep', c: '#5f9a6a', skirt: '#e2b23a', prints: 'wheels', tie: T.yellow, dots: T.green }], mym: [man, { skin: 'ochre', c: '#e2b23a', legs: '#3d5a4a', smile: 8 }],
    grandpa: [man, { skin: 'dark', c: T.white, trim: '#c9a45c', hat: T.red, old: 1, beard: 1, legs: '#e6dcc0' }], grandma: [woman, { skin: 'red', c: '#7a4f7c', skirt: '#7a4f7c', prints: 'keys', tie: '#e6dcc0', dots: '#7a4f7c', old: 1 }],
    bride: [woman, { skin: 'warm', c: T.white, skirt: T.red, prints: 'wheels', tie: T.red, dots: T.white }]
  };
  for (const [id, [make, o]] of Object.entries(WHO)) { ALL['k_' + id] = () => make(o); ROOM['k_' + id] = make === man ? [-150, 150, 800] : [-150, 150, 750]; }
}
