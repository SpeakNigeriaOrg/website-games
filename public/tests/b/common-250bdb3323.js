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
// The answer in words, on the wall before anything has been touched: a visitor who came with a question reads it and hears it at once.
// The words go as soon as something in the picture is touched, because that is where the picture writes its own.
//   const place = firstWords(wall, [{ yo, en, play, col }]);   place(x, y, w) in CSS pixels, after every layout
// yo comes from the page's own data, never typed. play: null for a word with no recording, which is then written without the mark. line: a whole sentence, its English underneath.
'use strict';
function firstWords(wall, items) {
  const box = document.createElement('div'); box.className = 'first';
  for (const { yo, en, play, col, line } of items) {
    const b = document.createElement(play ? 'button' : 'p'), w = Object.assign(document.createElement('b'), { lang: 'yo', textContent: yo }); if (play) { b.type = 'button'; b.onclick = play; } if (line) b.className = 'line'; if (col) b.style.color = col;
    b.append(w, ' ', Object.assign(document.createElement('span'), { textContent: en })); box.append(b);
  }
  wall.append(box); wall.addEventListener('click', (e) => { if (!box.contains(e.target) && e.target.closest('[data-n]')) box.remove(); });
  wall.addEventListener('pointerdown', (e) => { if (e.target.closest('[data-n=piece]')) box.remove(); });
  return (x, y, w) => Object.assign(box.style, { left: x + 'px', top: y + 'px', width: w + 'px' });
}
