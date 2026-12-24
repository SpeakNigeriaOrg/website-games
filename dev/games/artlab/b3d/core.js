// Art lab b3d: shared look. Toon-clay material with warm terminator, rim light, ground AO; cloth
// and limb geometry; procedural textures; batching so the static world is a handful of draw calls.
import * as THREE from './three.module.min.js';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';
export { THREE, RoundedBoxGeometry };

export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const rng = (seed) => () => {
  seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

// ---------- palette ----------
export const PAL = {
  skyTop: '#6f9fd6', skyMid: '#f4d2ae', skyLow: '#ffbf8a', haze: '#f5c9a2',
  sun: '#ffd6a6', shadeSky: '#8e9cf0', shadeGround: '#d79a72',
  cream: '#f3e3c3', terracotta: '#df8f6a', mint: '#a8cdb6', mustard: '#e6b450', dustBlue: '#a7c2d6',
  rose: '#e7a9a0', white: '#fbf3e4', road: '#75697a', pave: '#d2ab8f', zinc: '#a9584a', zincGrey: '#93a0aa',
  danfo: '#f7b71d', ink: '#2a2230', teal: '#1f8c8a', indigo: '#28357f', coral: '#f0634c',
  magenta: '#c23a7c', leaf: '#4f9c4c', leafDark: '#2f6f4a', wood: '#9a6238', woodDark: '#6d4127',
  metal: '#8b8f9c', glass: '#3d5f78', glow: '#ffd98a',
};

// ---------- shared uniforms ----------
export const U = {
  sunV: { value: V3(0, 1, 0) },
  rimCol: { value: new THREE.Color('#ffcf8f') },
  aoTint: { value: new THREE.Color('#7d6fa8') },
  time: { value: 0 },
};

// Toon ramp: soft terminator, red leads blue so the edge of every shadow glows warm (clay / skin feel).
const RAMP = (() => {
  const n = 256, d = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const x = i / (n - 1), hi = 0.14 * ss(0.62, 1, x);
    d[i * 4] = 255 * Math.min(1, 0.86 * ss(0.36, 0.54, x) + hi);
    d[i * 4 + 1] = 255 * Math.min(1, 0.86 * ss(0.405, 0.57, x) + hi);
    d[i * 4 + 2] = 255 * Math.min(1, 0.86 * ss(0.425, 0.59, x) + hi);
    d[i * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(d, n, 1); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})();

const QR = [0, 0.6, 1.1], QA = [0, 1.2, 2.6], QS = [0, 0.5, 1];
const qz = (v, L) => L.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
function patch(sh, rim, ao, spec) {
  sh.uniforms.uRim = { value: rim }; sh.uniforms.uAoH = { value: ao }; sh.uniforms.uSpec = { value: spec };
  sh.uniforms.uSunV = U.sunV; sh.uniforms.uRimCol = U.rimCol; sh.uniforms.uAoTint = U.aoTint; sh.uniforms.uTime = U.time;
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nvarying float vWY;\n#ifdef USE_SWAY\nattribute float sway; uniform float uTime;\n#endif')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_SWAY\n transformed.z += sway * ( sin( uTime * 1.4 + position.x * 1.7 ) * 0.07 + 0.03 );\n#endif')
    .replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wp_ = vec4( transformed, 1.0 );
      #ifdef USE_INSTANCING
        wp_ = instanceMatrix * wp_;
      #endif
      vWY = ( modelMatrix * wp_ ).y;`);
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying float vWY;\nuniform float uRim; uniform float uAoH; uniform float uSpec; uniform vec3 uSunV; uniform vec3 uRimCol; uniform vec3 uAoTint;')
    .replace('#include <gradientmap_pars_fragment>', THREE.ShaderChunk.gradientmap_pars_fragment.replace('coord, 0.0 ).r )', 'coord, 0.0 ).rgb )'))
    .replace('#include <opaque_fragment>', `
      {
        vec3 V_ = normalize( vViewPosition );
        float nv_ = clamp( dot( normal, V_ ), 0.0, 1.0 );
        float fr_ = pow( 1.0 - nv_, 2.6 );
        float side_ = smoothstep( -0.35, 0.55, dot( normal, uSunV ) );
        outgoingLight += uRimCol * ( 0.25 + diffuseColor.rgb ) * fr_ * side_ * uRim;
        if ( uSpec > 0.0 ) outgoingLight += uRimCol * uSpec * pow( max( dot( normal, normalize( uSunV + V_ ) ), 0.0 ), 48.0 );
        if ( uAoH > 0.0 ) outgoingLight *= mix( uAoTint, vec3( 1.0 ), smoothstep( -0.02, uAoH, vWY ) );
        // gentle filmic shoulder + a little saturation, so strong sun never clips to flat white
        outgoingLight = outgoingLight / ( 1.0 + 0.16 * outgoingLight );
        outgoingLight = pow( outgoingLight * 1.16, vec3( 1.07 ) );
        float l_ = dot( outgoingLight, vec3( 0.3, 0.59, 0.11 ) );
        outgoingLight = mix( vec3( l_ ), outgoingLight, 1.12 );
      }
      #include <opaque_fragment>`);
}

export function mat(color, o = {}) {
  const m = new THREE.MeshToonMaterial({
    color, gradientMap: RAMP, map: o.map || null, side: o.side ?? THREE.FrontSide,
    transparent: !!o.transparent, alphaTest: o.alphaTest || 0, depthWrite: o.depthWrite ?? true,
    emissive: o.emissive ?? 0x000000, emissiveIntensity: o.emissiveIntensity ?? 1, opacity: o.opacity ?? 1,
    vertexColors: !!o.vertexColors,
  });
  m.userData.o = o;
  m.userData.gk = (o.vertexColors || o.solo || o.emissive) ? null : [o.map ? o.map.source.uuid + (o.map.wrapS === THREE.RepeatWrapping ? 'r' : 'c') : '-', qz(o.rim ?? 0.55, QR), qz(o.ao ?? 0, QA), qz(o.spec ?? 0, QS), o.side ?? 0, o.transparent ? 1 : 0, o.alphaTest || 0, o.depthWrite ?? true, o.opacity ?? 1, o.offset || 0, o.sway ? 1 : 0].join('/');
  if (o.sway) m.defines = { USE_SWAY: '' };
  if (o.alphaTest && !o.transparent) m.alphaToCoverage = true;
  if (o.offset) { m.polygonOffset = true; m.polygonOffsetFactor = -o.offset; m.polygonOffsetUnits = -o.offset; }
  const rim = o.rim ?? 0.55, ao = o.ao ?? 0, spec = o.spec ?? 0;
  m.onBeforeCompile = (sh) => patch(sh, rim, ao, spec);
  return m;
}
export const cmat = (color, o = {}) => mat(color, { side: THREE.DoubleSide, ...o }); // cloth, open shells

// ---------- canvas textures ----------
export function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (o.clamp) { t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; } else { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  if (o.repeat) t.repeat.set(o.repeat[0], o.repeat[1]);
  t.anisotropy = o.aniso ?? 4; return t;
}
// draw fn at all wrap offsets so motifs tile
const wrap = (g, w, h, x, y, fn) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { g.save(); g.translate(x + dx, y + dy); fn(g); g.restore(); } };

export function ankara(seed, [bg, c1, c2, c3, ln]) {
  return canvasTex(256, 256, (g, w, h) => {
    const r = rng(seed); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    // wax crackle veins
    g.strokeStyle = c3; g.globalAlpha = 0.35; g.lineWidth = 1;
    for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + r() * 30 - 15, y + r() * 30 - 15, x + r() * 50 - 25, y + r() * 50 - 25); g.stroke(); }
    g.globalAlpha = 1;
    const motif = (g2, k) => {
      const R = 46;
      // petals
      for (let i = 0; i < 10; i++) { g2.save(); g2.rotate(i * Math.PI / 5); g2.fillStyle = i % 2 ? c1 : c2; g2.beginPath(); g2.ellipse(0, -R * 0.92, R * 0.24, R * 0.42, 0, 0, 7); g2.fill(); g2.restore(); }
      const cols = k ? [c3, c1, bg, c2] : [c1, bg, c3, c2];
      cols.forEach((c, i) => { g2.fillStyle = c; g2.beginPath(); g2.arc(0, 0, R * (0.78 - i * 0.19), 0, 7); g2.fill(); });
      g2.strokeStyle = ln; g2.lineWidth = 2.5; g2.beginPath(); g2.arc(0, 0, R * 0.78, 0, 7); g2.stroke();
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g2.fillStyle = ln; g2.beginPath(); g2.arc(Math.cos(a) * R * 0.49, Math.sin(a) * R * 0.49, 2.2, 0, 7); g2.fill(); }
    };
    wrap(g, w, h, 64, 64, (g2) => motif(g2, 0)); wrap(g, w, h, 192, 192, (g2) => motif(g2, 1));
    const leaf = (g2) => { g2.fillStyle = c2; for (let i = 0; i < 4; i++) { g2.save(); g2.rotate(i * Math.PI / 2 + 0.78); g2.beginPath(); g2.ellipse(0, -17, 7, 15, 0, 0, 7); g2.fill(); g2.restore(); } g2.fillStyle = ln; g2.beginPath(); g2.arc(0, 0, 5, 0, 7); g2.fill(); };
    wrap(g, w, h, 192, 64, leaf); wrap(g, w, h, 64, 192, leaf);
  });
}

export function adire(seed = 3, bg = '#243277', ink = '#cfe1f7') {
  return canvasTex(256, 256, (g, w, h) => {
    const r = rng(seed); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '10,14,60' : '70,90,190'},0.12)`; g.beginPath(); g.arc(r() * w, r() * h, 10 + r() * 30, 0, 7); g.fill(); }
    g.strokeStyle = ink; g.fillStyle = ink; g.lineCap = 'round';
    const N = 4, s = w / N;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      g.save(); g.translate(i * s + s / 2, j * s + s / 2); g.globalAlpha = 0.9;
      g.lineWidth = 1.6; g.strokeRect(-s / 2 + 3, -s / 2 + 3, s - 6, s - 6);
      const k = (i + j * 3 + ((seed * 7) | 0)) % 4;
      if (k === 0) { for (let q = 1; q <= 3; q++) for (let a = 0; a < q * 6; a++) { const t = a / (q * 6) * 6.283; g.beginPath(); g.arc(Math.cos(t) * q * 7, Math.sin(t) * q * 7, 1.7, 0, 7); g.fill(); } }
      else if (k === 1) { g.lineWidth = 2; for (let q = -2; q <= 2; q++) { g.beginPath(); for (let x = -22; x <= 22; x += 2) g.lineTo(x, q * 9 + Math.sin(x * 0.4) * 3); g.stroke(); } }
      else if (k === 2) { g.lineWidth = 2.2; for (let a = 0; a < 8; a++) { g.save(); g.rotate(a * Math.PI / 4); g.beginPath(); g.moveTo(0, 5); g.lineTo(0, 22); g.stroke(); g.restore(); } g.beginPath(); g.arc(0, 0, 3, 0, 7); g.fill(); }
      else { g.lineWidth = 1.8; for (let q = 1; q <= 3; q++) { g.beginPath(); g.moveTo(0, -q * 7.5); g.lineTo(q * 7.5, 0); g.lineTo(0, q * 7.5); g.lineTo(-q * 7.5, 0); g.closePath(); g.stroke(); } }
      g.restore();
    }
  });
}

export function gingham(c = '#2f9a8c', bg = '#f4f1e6') {
  return canvasTex(64, 64, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, 64, 64); g.fillStyle = c; g.globalAlpha = 0.5;
    g.fillRect(0, 0, 32, 64); g.fillRect(0, 0, 64, 32);
  });
}
export function stripes(cols, wpx = 16, horizontal = false) {
  return canvasTex(cols.length * wpx, cols.length * wpx, (g, w, h) => {
    cols.forEach((c, i) => { g.fillStyle = c; horizontal ? g.fillRect(0, i * wpx, w, wpx) : g.fillRect(i * wpx, 0, wpx, h); });
  });
}
// near-white multiplier maps: tint comes from the material colour
export function plaster(seed = 1) {
  return canvasTex(512, 512, (g, w, h) => {
    const r = rng(seed); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h, R = 30 + r() * 90; const gr = g.createRadialGradient(x, y, 0, x, y, R); const a = 0.05 + r() * 0.07; gr.addColorStop(0, r() < 0.6 ? `rgba(150,110,90,${a})` : `rgba(255,255,255,${a * 2})`); gr.addColorStop(1, 'rgba(150,110,90,0)'); g.fillStyle = gr; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
    for (let i = 0; i < 30; i++) { const x = r() * w, y = r() * h * 0.6, L = 60 + r() * 160; const gr = g.createLinearGradient(0, y, 0, y + L); gr.addColorStop(0, 'rgba(110,80,70,0.13)'); gr.addColorStop(1, 'rgba(110,80,70,0)'); g.fillStyle = gr; g.fillRect(x, y, 3 + r() * 9, L); }
    for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(120,90,80,${r() * 0.1})`; g.fillRect(r() * w, r() * h, 1.5, 1.5); }
  });
}
export function speckle(seed, base, dots, n = 900, size = 2.2, S = 256) {
  return canvasTex(S, S, (g, w, h) => {
    const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) { g.fillStyle = dots[(r() * dots.length) | 0]; g.globalAlpha = 0.25 + r() * 0.5; g.beginPath(); g.arc(r() * w, r() * h, size * (0.4 + r()), 0, 7); g.fill(); }
  });
}
export function corrugated(c1 = '#fff', c2 = '#b9a9a6') {
  return canvasTex(32, 64, (g) => { const gr = g.createLinearGradient(0, 0, 32, 0); gr.addColorStop(0, c2); gr.addColorStop(0.5, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, 32, 64); g.fillStyle = 'rgba(120,60,40,.12)'; g.fillRect(0, 40, 32, 9); });
}
// hand-painted sign: board colour, text, with a painted shadow and border
export function signTex(text, o = {}) {
  const W = o.w || 512, H = o.h || 192;
  return canvasTex(W, H, (g) => {
    const r = rng(o.seed || 5);
    g.fillStyle = o.bg || '#17606a'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.05})`; g.fillRect(r() * W, r() * H, 40 + r() * 120, 2 + r() * 5); }
    g.strokeStyle = o.border || '#f7d679'; g.lineWidth = H * 0.035; g.strokeRect(H * 0.07, H * 0.07, W - H * 0.14, H - H * 0.14);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    let fs = o.fs || H * 0.56; const font = () => { g.font = `900 ${fs}px "Arial Rounded MT Bold","Trebuchet MS","Segoe UI",Roboto,"Noto Sans",system-ui,sans-serif`; };
    font(); while (g.measureText(text).width > W * 0.76) { fs *= 0.94; font(); }
    const y = H * 0.5 + fs * 0.32;
    g.fillStyle = o.shadow || '#0b2e36'; g.fillText(text, W / 2 + fs * 0.05, y + fs * 0.06);
    g.fillStyle = o.fg || '#fff3d2'; g.fillText(text, W / 2, y);
    if (o.deco !== false) { g.fillStyle = o.border || '#f7d679'; for (const s of [-1, 1]) { g.beginPath(); g.arc(W / 2 + s * W * 0.43, H / 2, H * 0.045, 0, 7); g.fill(); } }
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(40,20,10,${r() * 0.08})`; g.fillRect(r() * W, r() * H, 2, 2); }
  }, { clamp: true });
}
export const blobTex = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }, { clamp: true });
export const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, color: '#3a2a5c', transparent: true, depthWrite: false, opacity: 0.5, fog: true });
const blobGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

// ---------- geometry ----------
// Revolved cloth with folds that grow toward the hem (prof[0]); elliptical section via sx/sz.
export function cloth(prof, o = {}) {
  const { seg = 32, rows = 14, sx = 1, sz = 1, folds = 0, amp = 0, from = 0.7, phase = 0, uRep = 2, vRep = 1, lean = 0, top = false, ribs = 0, ribAmp = 0, wob = 0, arc = null } = o;
  const sp = new THREE.SplineCurve(prof.map((p) => new THREE.Vector2(p[0], p[1]))).getSpacedPoints(rows - 1);
  const pos = [], uv = [], idx = [];
  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1), w = amp * Math.pow(Math.max(0, 1 - t / from), 1.4);
    for (let j = 0; j <= seg; j++) {
      const phi = arc ? (arc[0] + (arc[1] - arc[0]) * j / seg) * Math.PI * 2 : (j % seg) / seg * Math.PI * 2;
      const f = 0.75 * Math.sin(folds * phi + phase) + 0.25 * Math.sin((folds * 2 + 1) * phi + phase * 1.7);
      const r = sp[i].x * (1 + w * f) * (1 + ribAmp * Math.sin(t * ribs * 6.283 + Math.sin(phi * 2 + phase) * wob));
      pos.push(r * sx * Math.cos(phi), sp[i].y + (wob ? Math.sin(phi * 2 + phase) * wob * 0.03 * sp[i].x : 0), r * sz * Math.sin(phi) + lean * (1 - t));
      uv.push(j / seg * uRep, t * vRep);
    }
  }
  const W = seg + 1;
  for (let i = 0; i < rows - 1; i++) for (let j = 0; j < seg; j++) { const a = i * W + j, b = a + 1, c = a + W, d = c + 1; idx.push(a, c, b, b, c, d); }
  if (top) { const c = pos.length / 3; pos.push(0, sp[rows - 1].y, 0); uv.push(0.5, 1); const a0 = (rows - 1) * W; for (let j = 0; j < seg; j++) idx.push(a0 + j, c, a0 + j + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals();
  const n = g.attributes.normal;
  if (!arc) for (let i = 0; i < rows; i++) { const a = i * W, b = a + seg; const x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); }
  return g;
}
// tapered capsule hanging down -Y from the origin (a limb segment)
export function limb(r0, r1, len, seg = 12) {
  const p = [];
  for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; p.push(new THREE.Vector2(Math.max(1e-4, r1 * Math.sin(a)), -len - r1 * Math.cos(a))); }
  for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; p.push(new THREE.Vector2(Math.max(1e-4, r0 * Math.cos(a)), r0 * Math.sin(a))); }
  return new THREE.LatheGeometry(p, seg);
}
export const rbox = (w, h, d, r = 0.05, s = 1) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, Math.min(w, h, d) / 2 - 1e-4));
export const ball = (r = 1, w = 16, h = 11) => new THREE.SphereGeometry(r, w, h);
export const cyl = (rt, rb, h, s = 12, open = false) => new THREE.CylinderGeometry(rt, rb, h, s, 1, open);
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
// lumpy ball (afro puff, tree crown, cloud)
export function lump(r, detail = 3, k = 0.09, f = 5, seed = 1) {
  const W = detail >= 3 ? 22 : 14, H = detail >= 3 ? 14 : 9;
  const g = new THREE.SphereGeometry(r, W, H); const p = g.attributes.position; const v = V3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const n = v.clone().normalize();
    const d = Math.sin(n.x * f + seed) * Math.sin(n.y * f * 1.3 + seed * 2) * Math.sin(n.z * f * 0.9 + seed * 3) + 0.5 * Math.sin(n.x * f * 2.1 + n.y * f * 1.7 + seed);
    v.multiplyScalar(1 + k * d); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); const nn = g.attributes.normal;
  for (let j = 0; j <= H; j++) { const a = j * (W + 1), b = a + W; const x = nn.getX(a) + nn.getX(b), y = nn.getY(a) + nn.getY(b), z = nn.getZ(a) + nn.getZ(b), l = Math.hypot(x, y, z) || 1; nn.setXYZ(a, x / l, y / l, z / l); nn.setXYZ(b, x / l, y / l, z / l); }
  for (const j of [0, H]) for (let i = 0; i <= W; i++) nn.setXYZ(j * (W + 1) + i, 0, j ? -1 : 1, 0);
  return g;
}
// pleated fan standing in the XY plane (gele, headtie ends)
export function fanGeo(r0, r1, a0, a1, pleats, amp, cup, uRep = 1) {
  const nu = 40, nv = 6, pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, a = a0 + (a1 - a0) * u, pl = Math.cos(pleats * u * Math.PI * 2);
    const r = (r0 + (r1 - r0) * v) * (1 + 0.045 * v * pl), x = Math.sin(a) * r, y = Math.cos(a) * r;
    pos.push(x, y, amp * v * Math.sin(pleats * u * Math.PI * 2) + cup * x * x); uv.push(u * uRep, v);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// ---------- batching ----------
// Everything static is merged. Meshes that share a texture image and shading options become one
// vertex-coloured mesh: tint goes to vertex colours, texture repeat/offset is baked into the UVs.
const CM = new Map();
const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4();
function canon(material) {
  const gk = material.userData.gk; if (!gk) return material;
  if (!CM.has(gk)) {
    const o = material.userData.o; let map = null;
    if (o.map) { map = o.map.clone(); map.repeat.set(1, 1); map.offset.set(0, 0); map.needsUpdate = true; }
    CM.set(gk, mat('#ffffff', { ...o, rim: qz(o.rim ?? 0.55, QR), ao: qz(o.ao ?? 0, QA), spec: qz(o.spec ?? 0, QS), map, vertexColors: true }));
  }
  return CM.get(gk);
}
export class Batch {
  constructor() { this.map = new Map(); this.stack = [new THREE.Matrix4()]; }
  get M() { return this.stack[this.stack.length - 1]; }
  push(pos = [0, 0, 0], ry = 0, s = 1, rx = 0, rz = 0) {
    const m = new THREE.Matrix4().compose(V3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), typeof s === 'number' ? V3(s, s, s) : V3(...s));
    this.stack.push(this.M.clone().multiply(m)); return this;
  }
  pop() { this.stack.pop(); return this; }
  addM(geo, material, matrix) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(matrix);
    const mp = material.map;
    if (mp && material.userData.gk && g.attributes.uv && (mp.repeat.x !== 1 || mp.repeat.y !== 1 || mp.offset.x || mp.offset.y)) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * mp.repeat.x + mp.offset.x, uv.getY(i) * mp.repeat.y + mp.offset.y); }
    if (!this.map.has(material)) this.map.set(material, []);
    this.map.get(material).push(g); return this;
  }
  add(geo, material, pos, rot, scl) {
    pos = pos || [0, 0, 0]; rot = rot || [0, 0, 0]; scl = scl || [1, 1, 1];
    _m.compose(V3(...pos), _q.setFromEuler(_e.set(rot[0], rot[1], rot[2])), typeof scl === 'number' ? V3(scl, scl, scl) : V3(...scl));
    return this.addM(geo, material, this.M.clone().multiply(_m));
  }
  blob(x, z, rx, rz = rx, y = 0.012) { return this.add(blobGeo, blobMat, [x, y, z], [0, 0, 0], [rx * 2, 1, rz * 2]); }
  // bake a posed object tree (optionally skipping some sub-trees)
  addObject(obj, skip = []) {
    obj.updateMatrixWorld(true);
    const walk = (o) => { if (skip.includes(o)) return; if (o.isMesh) this.addM(o.geometry, o.material, this.M.clone().multiply(o.matrixWorld)); o.children.forEach(walk); };
    walk(obj); return this;
  }
  build(parent, o = {}) {
    const out = [], groups = new Map();
    for (const [material, list] of this.map) {
      const gk = material.userData.gk, key = gk || material.uuid;
      if (!groups.has(key)) groups.set(key, { material: canon(material), items: [], v: !!gk });
      for (const g of list) groups.get(key).items.push([g, material.color]);
    }
    for (const { material, items, v } of groups.values()) {
      let n = 0, sw = false; for (const [g] of items) { n += g.attributes.position.count; if (g.attributes.sway) sw = true; }
      const P = new Float32Array(n * 3), N = new Float32Array(n * 3), T = new Float32Array(n * 2), C = v ? new Float32Array(n * 3) : null, S = sw ? new Float32Array(n) : null; let k = 0;
      for (const [g, col] of items) { const c = g.attributes.position.count; P.set(g.attributes.position.array, k * 3); N.set(g.attributes.normal.array, k * 3); if (g.attributes.uv) T.set(g.attributes.uv.array, k * 2); if (S && g.attributes.sway) S.set(g.attributes.sway.array, k); if (C) for (let i = k; i < k + c; i++) { C[i * 3] = col.r; C[i * 3 + 1] = col.g; C[i * 3 + 2] = col.b; } k += c; g.dispose(); }
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 3)); G.setAttribute('uv', new THREE.BufferAttribute(T, 2));
      if (C) G.setAttribute('color', new THREE.BufferAttribute(C, 3));
      if (S) G.setAttribute('sway', new THREE.BufferAttribute(S, 1));
      const mesh = new THREE.Mesh(G, material);
      const isBlob = material === blobMat || material.transparent;
      mesh.castShadow = !isBlob && !material.alphaTest && (o.cast ?? true); mesh.receiveShadow = !isBlob && (o.receive ?? true);
      if (isBlob) mesh.renderOrder = material === blobMat ? -1 : 0.5;
      parent.add(mesh); out.push(mesh);
    }
    this.map.clear(); return out;
  }
}

// ---------- sky ----------
export function makeSky(sunDir, o = {}) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(o.top || PAL.skyTop) }, mid: { value: new THREE.Color(o.mid || PAL.skyMid) }, low: { value: new THREE.Color(o.low || PAL.skyLow) }, sun: { value: sunDir.clone().normalize() }, glow: { value: new THREE.Color(o.glow || '#ffe6b0') } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }',
    fragmentShader: `varying vec3 vD; uniform vec3 top; uniform vec3 mid; uniform vec3 low; uniform vec3 sun; uniform vec3 glow;
      void main(){ vec3 d = normalize(vD); float h = clamp(d.y, 0.0, 1.0);
        vec3 c = mix(low, mid, smoothstep(0.0, 0.16, h)); c = mix(c, top, smoothstep(0.1, 0.62, h));
        float s = max(dot(normalize(vec3(d.x, d.y*0.6, d.z)), normalize(vec3(sun.x, sun.y*0.6, sun.z))), 0.0);
        c += glow * (0.42 * pow(s, 3.0) + 0.3 * pow(s, 24.0)) * (1.0 - 0.6*h);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 12), m); mesh.frustumCulled = false; mesh.renderOrder = -10; return mesh;
}

// ---------- renderer + lights ----------
// cheap phones: lower pixel ratio and a smaller shadow map
export const LOW = (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4 || new URLSearchParams(location.search).has('low');
export function stage(canvas, o = {}) {
  const renderer = o.renderer || new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: !!o.alpha });
  if (!o.renderer) { renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, o.maxDpr || (LOW ? 1.5 : 2))); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; }
  const scene = new THREE.Scene();
  const sunDir = V3(...(o.sunDir || [-0.62, 0.5, 0.6])).normalize();
  const sun = new THREE.DirectionalLight(o.sun || PAL.sun, o.sunI ?? 3.0);
  sun.position.copy(sunDir).multiplyScalar(40).add(V3(...(o.focus || [0, 0, 0]))); sun.target.position.set(...(o.focus || [0, 0, 0]));
  sun.castShadow = true; const S = o.shadowBox || 14; const sc = sun.shadow.camera;
  sc.left = -S; sc.right = S; sc.top = S; sc.bottom = -S; sc.near = 1; sc.far = 90; sc.updateProjectionMatrix();
  const SM = LOW ? 1024 : (o.shadowMap || 2048); sun.shadow.mapSize.set(SM, SM); sun.shadow.radius = o.shadowRadius ?? 3.5; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.025;
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(o.shadeSky || PAL.shadeSky, o.shadeGround || PAL.shadeGround, o.hemiI ?? 1.55);
  scene.add(hemi);
  const sunView = () => { U.sunV.value.copy(sunDir).transformDirection(camera.matrixWorldInverse); };
  const camera = new THREE.PerspectiveCamera(30, 1, 0.3, 800);
  return { renderer, scene, camera, sun, hemi, sunDir, sunView };
}
export function stats(renderer) { const i = renderer.info; return { calls: i.render.calls, tris: i.render.triangles, geos: i.memory.geometries, tex: i.memory.textures }; }
