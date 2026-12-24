// The clay kit: one shader, one sculpting tool (signed distance fields -> mesh), one builder for the built world.
import * as THREE from './lib/three.min.js';
export { THREE };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const _c = new THREE.Color();
const colCache = new Map();
export function hex(c) { // sRGB hex -> linear triple
  if (Array.isArray(c)) return c;
  let v = colCache.get(c); if (!v) { _c.set(c); v = [_c.r, _c.g, _c.b]; colCache.set(c, v); } return v;
}
export const mixc = (a, b, t) => { a = hex(a); b = hex(b); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };

// ------------------------------------------------------------------ noise texture (tiling)
function noiseTex(n = 256) {
  const R = rng(7), oct = (f) => { const g = new Float32Array(f * f).map(() => R()); return (x, y) => { x *= f; y *= f; const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = (i, j) => g[((yi + j) % f) * f + ((xi + i) % f)]; return lerp(lerp(a(0, 0), a(1, 0), u), lerp(a(0, 1), a(1, 1), u), v); }; };
  const o = [4, 8, 16, 32, 64, 128].map(oct), d = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i / n, y = j / n, k = (j * n + i) * 4;
    d[k] = 255 * (o[0](x, y) * .5 + o[1](x, y) * .28 + o[2](x, y) * .14 + o[3](x, y) * .08);
    d[k + 1] = 255 * (o[2](x, y) * .45 + o[3](x, y) * .3 + o[4](x, y) * .25);
    d[k + 2] = 255 * (o[4](x, y) * .5 + o[5](x, y) * .5);
    d[k + 3] = 255 * (o[1](x, y) * .6 + o[3](x, y) * .4);
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

// ------------------------------------------------------------------ shared light rig (uniforms by reference)
const emptyVox = new THREE.Data3DTexture(new Uint8Array(4), 1, 1, 1); emptyVox.needsUpdate = true;
export const U = {
  uTime: { value: 0 }, uSunDir: { value: V(.5, .5, -.6).normalize() }, uSunCol: { value: V(2.6, 1.75, 1.0) },
  uSky: { value: V(.42, .52, .74) }, uGnd: { value: V(.36, .24, .17) }, uFillDir: { value: V(-.35, .35, 1).normalize() }, uFill: { value: V(.3, .24, .2) },
  uRim: { value: V(1.2, .85, .55) }, uFogA: { value: V(.62, .6, .72) }, uFogB: { value: V(1.25, .85, .5) }, uFog: { value: new THREE.Vector3(8, 70, .75) },
  uExp: { value: 1 }, uGlow: { value: V(.3, .3, -.9).normalize() }, uVox: { value: emptyVox }, uVoxMin: { value: V(0, 0, 0) }, uVoxSize: { value: V(1, 1, 1) }, uVoxOn: { value: 0 },
  uLampP: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, -99, 0, 1)) }, uLampC: { value: [0, 1, 2, 3].map(() => V(0, 0, 0)) },
  uNoise: { value: noiseTex() }, uDust: { value: V(...hex('#b98a5e')) },
};

const VS = `
#include <common>
#include <shadowmap_pars_vertex>
attribute vec4 aux; attribute vec3 tint;
varying vec3 vW, vN, vCol, vO, vON; varying vec4 vAux; varying vec2 vUv;
uniform float uTime; uniform vec4 uSway;
void main(){
  vec3 objectNormal = normal; vec3 transformed = position;
  #ifdef SWAY
    float sw = aux.w; float ph = uTime*uSway.x + position.x*2.3 + position.y*3.1 + position.z*1.7;
    transformed += vec3(sin(ph), .25*sin(ph*1.7), cos(ph*.8))*sw*uSway.y;
  #endif
  #ifdef BREATH
    transformed += normal*aux.w*(.5+.5*sin(uTime*1.7))*BREATH;
  #endif
  vO = position; vON = normal;
  mat4 M = modelMatrix;
  #ifdef USE_INSTANCING
    M = modelMatrix*instanceMatrix;
  #endif
  vec4 worldPosition = M*vec4(transformed,1.);
  vN = normalize(mat3(M)*objectNormal);
  vec3 transformedNormal = normalize((viewMatrix*vec4(vN,0.)).xyz);
  vec4 mvPosition = viewMatrix*worldPosition;
  gl_Position = projectionMatrix*mvPosition;
  vW = worldPosition.xyz; vCol = tint; vAux = aux; vUv = uv;
  #include <shadowmap_vertex>
}`;
const FS = `
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
varying vec3 vW, vN, vCol, vO, vON; varying vec4 vAux; varying vec2 vUv;
uniform float uTime, uExp, uVoxOn, uOpacity; uniform vec3 uGlow,uSunDir,uSunCol,uSky,uGnd,uFillDir,uFill,uRim,uFogA,uFogB,uFog,uVoxMin,uVoxSize,uDust;
uniform vec4 uLampP[4]; uniform vec3 uLampC[4];
uniform highp sampler3D uVox; uniform sampler2D uNoise;
#if defined(MAP)||defined(FACE)||defined(TRI)
uniform sampler2D map;
#endif
#ifdef TRI
uniform vec2 uTri;
#endif
vec4 tri(sampler2D t, vec3 p, vec3 n, float s){ vec3 a=abs(n); a=pow(a,vec3(9.)); a/=(a.x+a.y+a.z);
  return texture2D(t,p.zy*s)*a.x+texture2D(t,p.xz*s)*a.y+texture2D(t,p.xy*s)*a.z; }
vec2 dom(vec3 p, vec3 n){ vec3 a=abs(n); return a.y>.7?p.xz:(a.x>a.z?p.zy:p.xy); }
vec3 grade(vec3 c){
  c*=uExp; c = c*(1.+c*.12)/(1.+c*.62);                          // soft shoulder
  float l=dot(c,vec3(.25,.65,.1));
  c = mix(vec3(l),c,1.12);
  c = mix(c, c*vec3(.93,.96,1.12)+vec3(.006,.002,.014), 1.-smoothstep(.0,.42,l)); // cool the shadows
  c = mix(c, c*vec3(1.03,1.0,.95), smoothstep(.35,.95,l));
  return max(c,0.);
}
void main(){
  vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N;
  vec3 Vw=normalize(cameraPosition-vW);
  vec3 alb=vCol; float ao=vAux.x, gloss=vAux.y, emis=vAux.z; float alpha=uOpacity;
  #ifdef MAP
    vec4 tx=texture2D(map,vUv); alb*=tx.rgb; alpha*=tx.a;
    #ifdef CUT
      if(tx.a<.5) discard;
    #endif
  #endif
  #ifdef TRI
    alb*=tri(map,vO,vON,uTri.x).rgb;
  #endif
  #ifdef FACE
    { float fz=smoothstep(.12,.38,vON.z)*smoothstep(1.02,.86,max(abs(vUv.x*2.-1.),abs(vUv.y*2.-1.))); alb=mix(alb,texture2D(map,vUv).rgb,fz); }
  #endif
  #ifdef CLOTH
    vec3 wv=tri(uNoise,vO,vON,9.).rgb; alb*=.86+.28*wv.b; alb*=.93+.14*wv.r;
  #endif
  #ifdef HAIR
    vec3 h1=tri(uNoise,vO,vON,HAIR).rgb-.5; N=normalize(N+h1*1.1); alb*=.75+.9*(h1.g+.5)*.6;
  #endif
  #ifdef GRIME
    { vec2 q=dom(vW,N); vec4 n1=texture2D(uNoise,q*.09), n2=texture2D(uNoise,q*.6);
      float gr=vAux.w;
      alb*=mix(1.,.80+.34*n1.r,gr); alb*=mix(1.,.9+.2*n2.g,gr);
      if(abs(N.y)<.5){ float st=texture2D(uNoise,vec2(q.x*.55,q.y*.035)).a; alb*=1.-gr*.30*smoothstep(.52,.78,st);
        float dust=smoothstep(.75+.5*n1.g,.0,vW.y)*gr; alb=mix(alb,uDust*.72,dust*.55); }
      else if(N.y>.5) alb=mix(alb,uDust,gr*.25*n1.r);
    }
  #endif
  #ifdef GROUND
    { vec2 q=vW.xz; vec4 a=texture2D(uNoise,q*.045), b=texture2D(uNoise,q*.31), c=texture2D(uNoise,q*1.7);
      vec3 tar=vec3(.150,.128,.118)*(.8+.45*b.r)*(.82+.36*c.b);
      vec3 sand=uDust*(.62+.38*a.g+.22*(c.b-.5));
      float edge=abs(q.x-ROADX)-ROADW+ (a.r-.5)*1.5+(b.g-.5)*.7;
      float s=smoothstep(-.85,.30,edge); s=max(s,.70*smoothstep(.46,.70,a.a*.6+b.r*.4));
      alb=mix(tar,sand,s*.92);
      float tk=smoothstep(.22,.0,abs(abs(q.x-ROADX)-1.05+(a.g-.5)*.3)); alb=mix(alb,sand*.86,.25*tk*(1.-s));
      float pd=smoothstep(.60,.615,a.b*.0+PUDDLE);
      gloss=.12;
    }
  #endif
  float occ=1.; vec3 bnc=vec3(0.);
  if(uVoxOn>.5){ vec3 q=(vW-uVoxMin)/uVoxSize; vec3 qn=N/uVoxSize;
    vec4 o0=textureLod(uVox,q+qn*.22,0.), o1=textureLod(uVox,q+qn*.62,1.), o2=textureLod(uVox,q+qn*1.5,2.);
    vec3 inb=step(vec3(0.),q)*step(q,vec3(1.)); float ib=inb.x*inb.y*inb.z;
    occ=1.-ib*clamp(max(o0.a-.18,0.)*.75+max(o1.a-.10,0.)*.85+max(o2.a-.04,0.)*1.0,0.,.86);
    bnc=(o1.rgb*.5+o2.rgb)*ib;
  }
  #if defined(SKIN)||defined(HAIR)||defined(TRI)
    occ=mix(1.,occ,.55);
  #endif
  float A=ao*occ;
  float sh=getShadowMask();
  float ndl=dot(N,uSunDir);
  float ndv=clamp(dot(N,Vw),0.,1.);
  vec3 light;
  #ifdef SKIN
    float w=.32, d=clamp((ndl+w)/(1.+w),0.,1.); d*=d*(1.35-.35*d);
    vec3 sun=uSunCol*d*mix(.0,1.,sh);
    float band=smoothstep(-.45,.05,ndl)*(1.-smoothstep(.05,.6,ndl)); sun+=uSunCol*vec3(.30,.075,.03)*band*(.25+.75*sh);
  #else
    float w=.12, d=clamp((ndl+w)/(1.+w),0.,1.); vec3 sun=uSunCol*d*sh;
  #endif
  #ifdef SHEER
    sun+=uSunCol*.55*clamp(-ndl,0.,1.)*mix(.25,1.,sh);          // light through cloth
  #endif
  float up=N.y*.5+.5;
  vec3 amb=mix(uGnd,uSky,smoothstep(0.,1.,up));
  amb+=bnc*uSunCol*.16;
  vec3 aoc=mix(vec3(A),pow(vec3(A),vec3(.72,1.,1.12)),.8);       // occlusion goes warm, never grey
  vec3 fill=uFill*clamp(dot(N,uFillDir)*.7+.3,0.,1.);
  #ifdef SKIN
    fill*=1.75;
  #endif
  light=sun*mix(1.,A,.35)+(amb+fill)*aoc;
  for(int i=0;i<4;i++){ vec3 dl=uLampP[i].xyz-vW; float r2=dot(dl,dl); float at=1./(1.+r2/(uLampP[i].w*uLampP[i].w)); at*=at; light+=uLampC[i]*at*(dot(N,dl)/sqrt(r2+.001)*.5+.5)*mix(A,1.,.3); }
  vec3 col=alb*light;
  // sheen + highlight
  vec3 H=normalize(uSunDir+Vw); float nh=max(dot(N,H),0.);
  float fr=pow(1.-ndv,4.);
  col+=gloss*(uSunCol*sh*(pow(nh,70.)*.9+pow(nh,14.)*.10)*clamp(ndl*3.+.2,0.,1.) + mix(uGnd,uSky*1.25,smoothstep(-.2,.6,reflect(-Vw,N).y))*(.05+fr*.85)*A);
  #ifdef SKIN
    vec3 H2=normalize(uFillDir+vec3(0.,.55,0.)+Vw); float nh2=max(dot(N,H2),0.);
    col+=(uFill*.9+uSky*.12)*(pow(nh2,22.)*.17+pow(nh2,5.)*.045)*A;
  #endif
  // rim: the sun wrapping round from behind
  float rim=pow(1.-ndv,RIMP)*smoothstep(-.1,.75,dot(N,normalize(uSunDir+vec3(0.,.25,0.))))*mix(.12,1.,sh);
  col+=uRim*rim*(alb*.8+.13)*RIM*mix(A,1.,.4);
  col+=emis*alb*3.;
  // aerial perspective, warm toward the sun
  float dist=length(cameraPosition-vW); float f=1.-exp(-max(dist-uFog.x,0.)/uFog.y); f*=uFog.z*mix(1.,.72,smoothstep(0.,14.,vW.y));
  float toSun=pow(clamp(dot(-Vw,uGlow)*.5+.5,0.,1.),5.);
  col=mix(col,mix(uFogA,uFogB,toSun),f);
  gl_FragColor=vec4(grade(col),alpha);
  #include <colorspace_fragment>
}`;
export const GRADE = FS.slice(FS.indexOf('vec3 grade('), FS.indexOf('void main'));

export const gradeJS = (c) => { c = c.map(v => { v *= U.uExp.value; return v * (1 + v * .12) / (1 + v * .62); }); let l = c[0] * .25 + c[1] * .65 + c[2] * .1; c = c.map(v => l + (v - l) * 1.12); const s = 1 - sm(0, .42, l), h = sm(.35, .95, l); c = c.map((v, i) => lerp(v, v * [.93, .96, 1.12][i] + [.006, .002, .014][i], s)); return c.map((v, i) => Math.max(0, lerp(v, v * [1.03, 1, .95][i], h))); }; // the same grade, for flat backdrops
export function mat(opts = {}) {
  const d = Object.assign({ RIM: '1.', RIMP: '2.6', ROADX: '0.', ROADW: '2.9', PUDDLE: '0.' }, opts.def || {});
  if (opts.map) d[opts.mapMode || 'MAP'] = '';
  const u = THREE.UniformsUtils.clone(THREE.UniformsLib.lights);
  Object.assign(u, U, { uOpacity: { value: opts.opacity ?? 1 }, uSway: { value: new THREE.Vector4(...(opts.sway || [1, 1, 0, 0])) } });
  if (opts.map) u.map = { value: opts.map };
  if (opts.tri) u.uTri = { value: new THREE.Vector2(opts.tri, 0) };
  return new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, defines: d, lights: true, side: opts.side ?? THREE.FrontSide, transparent: !!opts.transparent, depthWrite: opts.depthWrite ?? true });
}

// ------------------------------------------------------------------ the sculpting tool
const L3 = (a, b, c = 0) => Math.sqrt(a * a + b * b + c * c);
export class Sculpt {
  constructor(color = '#888') { this.p = []; this.color = hex(color); this.disp = null; }
  _add(fn, b, o = {}) { this.p.push({ fn, bx: b[0], by: b[1], bz: b[2], br: b[3], k: Math.max(o.k ?? .03, 1e-5), c: o.c ? hex(o.c) : null, op: o.op || 0, ck: o.ck }); return this; }
  ball(c, r, o) { const [a, b, d] = c; return this._add((x, y, z) => L3(x - a, y - b, z - d) - r, [a, b, d, r], o); }
  ell(c, r, o = {}) {
    const [a, b, d] = c, [rx, ry, rz] = r, R = Math.max(rx, ry, rz); let m = null; if (o.rot) m = rotInv(o.rot);
    return this._add((x, y, z) => { x -= a; y -= b; z -= d; if (m) { const X = m[0] * x + m[1] * y + m[2] * z, Y = m[3] * x + m[4] * y + m[5] * z; z = m[6] * x + m[7] * y + m[8] * z; x = X; y = Y; }
      const k0 = L3(x / rx, y / ry, z / rz), k1 = L3(x / (rx * rx), y / (ry * ry), z / (rz * rz)); return k1 < 1e-9 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1; }, [a, b, d, R], o);
  }
  cone(a, b, ra, rb, o = {}) { // tapered limb; o.flat squashes along an axis
    const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], l2 = bx * bx + by * by + bz * bz || 1e-9;
    return this._add((x, y, z) => { x -= a[0]; y -= a[1]; z -= a[2]; let h = (x * bx + y * by + z * bz) / l2; h = h < 0 ? 0 : h > 1 ? 1 : h; const e = o.ease ? h * h * (3 - 2 * h) : h; return L3(x - bx * h, y - by * h, z - bz * h) - (ra + (rb - ra) * e); },
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, Math.sqrt(l2) / 2 + Math.max(ra, rb)], o);
  }
  path(pts, rs, o) { for (let i = 0; i < pts.length - 1; i++) this.cone(pts[i], pts[i + 1], rs[i] ?? rs, rs[i + 1] ?? rs, o); return this; }
  box(c, h, r, o = {}) {
    const [a, b, d] = c, m = o.rot ? rotInv(o.rot) : null;
    return this._add((x, y, z) => { x -= a; y -= b; z -= d; if (m) { const X = m[0] * x + m[1] * y + m[2] * z, Y = m[3] * x + m[4] * y + m[5] * z; z = m[6] * x + m[7] * y + m[8] * z; x = X; y = Y; }
      const qx = Math.abs(x) - h[0] + r, qy = Math.abs(y) - h[1] + r, qz = Math.abs(z) - h[2] + r; return L3(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r; }, [a, b, d, L3(...h)], o);
  }
  torus(c, R, r, o = {}) { // ring in local xz; o.sq = [sx, sy, sz] stretch
    const [a, b, d] = c, m = o.rot ? rotInv(o.rot) : null, s = o.sq || [1, 1, 1], ms = Math.min(...s);
    return this._add((x, y, z) => { x -= a; y -= b; z -= d; if (m) { const X = m[0] * x + m[1] * y + m[2] * z, Y = m[3] * x + m[4] * y + m[5] * z; z = m[6] * x + m[7] * y + m[8] * z; x = X; y = Y; }
      x /= s[0]; y /= s[1]; z /= s[2]; return (L3(L3(x, z) - R, y) - r) * ms; }, [a, b, d, (R + r) * Math.max(...s)], o);
  }
  fn(f, b, o) { return this._add(f, b, o); }
  dist(x, y, z, list) {
    const P = list || this.p; let d = 1e3; let cr = this.color; this._r = cr[0]; this._g = cr[1]; this._b = cr[2];
    for (let i = 0; i < P.length; i++) { const q = P[i], e = q.fn(x, y, z), k = q.k;
      if (q.op === 0) { const h = Math.max(k - Math.abs(d - e), 0) / k; let t; if (this._col) { const ck = q.ck || k; t = clamp(.5 + .5 * (d - e) / ck); const c = q.c || this.color; this._r += (c[0] - this._r) * t; this._g += (c[1] - this._g) * t; this._b += (c[2] - this._b) * t; } d = Math.min(d, e) - h * h * k * .25; }
      else if (q.op === 1) { const h = Math.max(k - Math.abs(d + e), 0) / k; if (this._col && q.c) { const t = clamp(.5 + .5 * (-e - d) / k); this._r += (q.c[0] - this._r) * t; this._g += (q.c[1] - this._g) * t; this._b += (q.c[2] - this._b) * t; } d = Math.max(d, -e) + h * h * k * .25; }
      else if (q.op === 2) { const h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.max(d, e) + h * h * k * .25; }
      else if (this._col) { const t = clamp(.5 - e / k); const c = q.c; this._r += (c[0] - this._r) * t; this._g += (c[1] - this._g) * t; this._b += (c[2] - this._b) * t; } // op 3: paint only
    }
    return this.disp ? this.disp(x, y, z, d) : d;
  }
  // surface nets, block-culled
  mesh(h, o = {}) {
    let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (const q of this.p) if (q.op === 0) { const c = [q.bx, q.by, q.bz]; for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], c[i] - q.br); mx[i] = Math.max(mx[i], c[i] + q.br); } }
    if (o.clip) { mn = mn.map((v, i) => Math.max(v, o.clip[0][i])); mx = mx.map((v, i) => Math.min(v, o.clip[1][i])); }
    const pad = h * 2.5; mn = mn.map(v => v - pad); const B = 6, nb = mx.map((v, i) => Math.max(1, Math.ceil((v + pad - mn[i]) / h / B))), n = nb.map(v => v * B + 1);
    const g = new Float32Array(n[0] * n[1] * n[2]).fill(1), sx = 1, sy = n[0], sz = n[0] * n[1], R = B * h * .87, act = [], ah0 = (o.ao || .06), occ0 = o.occ || []; this._col = false;
    for (let bz = 0; bz < nb[2]; bz++) for (let by = 0; by < nb[1]; by++) for (let bx = 0; bx < nb[0]; bx++) {
      const cx = mn[0] + (bx + .5) * B * h, cy = mn[1] + (by + .5) * B * h, cz = mn[2] + (bz + .5) * B * h, d = this.dist(cx, cy, cz), out = Math.abs(d) > R * 1.7 + (o.slack || 0);
      let L = null; if (!out) { const lim = Math.max(d, 0) + 2 * R + 1.5 * ah0 + (o.slack || 0); L = this.p.filter(q => q.op === 2 || (L3(cx - q.bx, cy - q.by, cz - q.bz) - q.br < lim + q.k && q.fn(cx, cy, cz) < lim + q.k)); const ao = ah0 + R; act.push([bx, by, bz, L, occ0.map(oc => { const P = oc.p.filter(q => q.op === 2 || q.op === 3 || L3(cx - q.bx, cy - q.by, cz - q.bz) - q.br < ao + q.k && (q.op === 2 || q.fn(cx, cy, cz) < ao + q.k)); return P.some(q => q.op === 0) ? [oc, P] : null; }).filter(Boolean)]); }
      const x1 = bx * B, y1 = by * B, z1 = bz * B; for (let k = 0; k <= B; k++) for (let j = 0; j <= B; j++) for (let i = 0; i <= B; i++) { const id = x1 + i + (y1 + j) * sy + (z1 + k) * sz; if (out) { if (g[id] === 1) g[id] = d; } else g[id] = this.dist(mn[0] + (x1 + i) * h, mn[1] + (y1 + j) * h, mn[2] + (z1 + k) * h, L); }
    }
    const idx = new Map(), P = [], cells = [], lists = [], occl = [];
    const c8 = [0, sx, sy, sx + sy, sz, sx + sz, sy + sz, sx + sy + sz], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (const [bx, by, bz, L, OC] of act) for (let k = 0; k < B; k++) for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) {
      const X = bx * B + i, Y = by * B + j, Z = bz * B + k, id = X + Y * sy + Z * sz; let m = 0; for (let c = 0; c < 8; c++) if (g[id + c8[c]] < 0) m |= 1 << c; if (m === 0 || m === 255) continue;
      let x = 0, y = 0, z = 0, c = 0; for (const [a, b] of E) { const va = g[id + c8[a]], vb = g[id + c8[b]]; if ((va < 0) === (vb < 0)) continue; const t = va / (va - vb); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; c++; }
      idx.set(id, P.length / 3); P.push(mn[0] + (X + x / c) * h, mn[1] + (Y + y / c) * h, mn[2] + (Z + z / c) * h); cells.push(id); lists.push(L); occl.push(OC);
    }
    const nv = P.length / 3, pos = new Float32Array(P), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), aux = new Float32Array(nv * 4), I = [];
    const e = h * .6, ah = (o.ao || .06), as = o.aoS ?? 1;
    for (let v = 0; v < nv; v++) {
      let x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], gx, gy, gz, L = lists[v];
      for (let it = 0; it < 2; it++) { gx = this.dist(x + e, y, z, L) - this.dist(x - e, y, z, L); gy = this.dist(x, y + e, z, L) - this.dist(x, y - e, z, L); gz = this.dist(x, y, z + e, L) - this.dist(x, y, z - e, L); const l = L3(gx, gy, gz) || 1, s = l / (2 * e); gx /= l; gy /= l; gz /= l; if (it === 0) { const d = clamp(this.dist(x, y, z, L) / Math.max(s, .3), -h * .5, h * .5); x -= gx * d; y -= gy * d; z -= gz * d; } }
      pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z; nor[v * 3] = gx; nor[v * 3 + 1] = gy; nor[v * 3 + 2] = gz;
      this._col = true; this.dist(x, y, z, L); this._col = false; col[v * 3] = this._r; col[v * 3 + 1] = this._g; col[v * 3 + 2] = this._b;
      let a = 0; for (let s = 1; s <= 3; s++) { const q = ah * s / 3 * (s === 1 ? .6 : 1), X = x + gx * q, Y = y + gy * q, Z = z + gz * q; let d = this.dist(X, Y, Z, L); for (const oc of occl[v]) d = Math.min(d, oc[0].dist(X, Y, Z, oc[1])); a += clamp((q - d) / q) * (1.15 - s * .2); }
      aux[v * 4] = clamp(1 - a * .52 * as, .12, 1); aux[v * 4 + 1] = o.gloss || 0; aux[v * 4 + 2] = o.emis || 0; aux[v * 4 + 3] = o.w ? o.w(x, y, z) : 0;
    }
    const q4 = (a, b, c, d, f) => { a = idx.get(a); b = idx.get(b); c = idx.get(c); d = idx.get(d); if (a === undefined || b === undefined || c === undefined || d === undefined) return; if (f) I.push(a, b, c, b, d, c); else I.push(a, c, b, b, c, d); };
    for (const id of cells) { const s = g[id] < 0; if (s !== g[id + sx] < 0) q4(id - sy - sz, id - sz, id - sy, id, s); if (s !== g[id + sy] < 0) q4(id - sx - sz, id - sx, id - sz, id, s); if (s !== g[id + sz] < 0) q4(id - sx - sy, id - sy, id - sx, id, s); }
    let vote = 0; for (let t = 0; t + 2 < I.length; t += 3 * Math.max(1, Math.floor(I.length / 300))) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, u = [0, 1, 2].map(i => pos[b + i] - pos[a + i]), w = [0, 1, 2].map(i => pos[c + i] - pos[a + i]); vote += Math.sign((u[1] * w[2] - u[2] * w[1]) * nor[a] + (u[2] * w[0] - u[0] * w[2]) * nor[a + 1] + (u[0] * w[1] - u[1] * w[0]) * nor[a + 2]); }
    if (vote < 0) for (let t = 0; t < I.length; t += 3) { const a = I[t]; I[t] = I[t + 1]; I[t + 1] = a; }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); G.setAttribute('tint', new THREE.BufferAttribute(col, 3)); G.setAttribute('aux', new THREE.BufferAttribute(aux, 4)); G.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(nv * 2), 2)); G.setIndex(I);
    return G;
  }
}
const _e = new THREE.Euler(), _m = new THREE.Matrix4();
function rotInv(r) { if (r.isMatrix4) _m.copy(r).invert(); else { _e.set(r[0], r[1], r[2], r[3] || 'XYZ'); _m.makeRotationFromEuler(_e).invert(); } const e = _m.elements; return [e[0], e[4], e[8], e[1], e[5], e[9], e[2], e[6], e[10]]; }

// ------------------------------------------------------------------ the builder: many shapes, few draw calls
export function chamfer(w, h, d, b) {
  const X = w / 2, Y = h / 2, Z = d / 2; b = Math.min(b, X * .98, Y * .98, Z * .98); const P = [], N = [], I = [], vid = {};
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) for (let a = 0; a < 3; a++) { vid[`${sx}${sy}${sz}${a}`] = P.length / 3; P.push(sx * (a === 0 ? X : X - b), sy * (a === 1 ? Y : Y - b), sz * (a === 2 ? Z : Z - b)); N.push(a === 0 ? sx : 0, a === 1 ? sy : 0, a === 2 ? sz : 0); }
  const tri = (a, b, c) => { const v = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], A = v(a), B = v(b), C = v(c), u = B.map((x, i) => x - A[i]), w = C.map((x, i) => x - A[i]); const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const m = A.map((x, i) => x + B[i] + C[i]); (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] > 0) ? I.push(a, b, c) : I.push(a, c, b); };
  const quad = (a, b, c, d) => { tri(a, b, c); tri(b, d, c); }; const id = (s, a) => vid[`${s[0]}${s[1]}${s[2]}${a}`];
  for (let a = 0; a < 3; a++) for (const s of [-1, 1]) { const u = (a + 1) % 3, v = (a + 2) % 3, c = (i, j) => { const q = [0, 0, 0]; q[a] = s; q[u] = i; q[v] = j; return id(q, a); }; quad(c(-1, -1), c(1, -1), c(-1, 1), c(1, 1)); }
  if (b > 0) { for (let a = 0; a < 3; a++) { const u = (a + 1) % 3, v = (a + 2) % 3; for (const i of [-1, 1]) for (const j of [-1, 1]) { const c = (s) => { const q = [0, 0, 0]; q[a] = s; q[u] = i; q[v] = j; return q; }; quad(id(c(-1), u), id(c(1), u), id(c(-1), v), id(c(1), v)); } }
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) tri(id([x, y, z], 0), id([x, y, z], 1), id([x, y, z], 2)); }
  return geo(P, N, I);
}
export function geo(P, N, I, UV) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); if (UV) g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); return g; }
export function lathe(prof, seg = 16, arc = Math.PI * 2, mod) { // prof: [r,y][] bottom to top, outward normals; sharp corners split automatically
  const S = []; for (let i = 0; i < prof.length - 1; i++) { const [r0, y0] = prof[i], [r1, y1] = prof[i + 1], l = L3(r1 - r0, y1 - y0) || 1; S.push([(y1 - y0) / l, -(r1 - r0) / l]); }
  const rows = []; for (let i = 0; i < prof.length; i++) { const a = S[i - 1], b = S[i]; if (a && b && a[0] * b[0] + a[1] * b[1] > .55) { const n = [a[0] + b[0], a[1] + b[1]], l = L3(...n); rows.push([prof[i], [n[0] / l, n[1] / l], 1, 1]); } else { if (a) rows.push([prof[i], a, 1, 0]); if (b) rows.push([prof[i], b, 0, 1]); } }
  const P = [], N = [], I = [], UV = [], w = seg + 1; rows.forEach(([p, n], ri) => { for (let j = 0; j <= seg; j++) { const t = j / seg * arc, c = Math.cos(t), s = Math.sin(t), r = p[0] * (mod ? mod(t, p[1]) : 1); P.push(r * c, p[1], r * s); N.push(n[0] * c, n[1], n[0] * s); UV.push(j / seg, ri / (rows.length - 1)); } });
  for (let i = 0; i < rows.length - 1; i++) { if (!(rows[i][3] && rows[i + 1][2])) continue; for (let j = 0; j < seg; j++) { const a = i * w + j, b = a + 1, c = a + w, d = c + 1; I.push(a, c, b, b, c, d); } }
  return geo(P, N, I, UV);
}
export const cylP = (r0, r1, h, b = .01) => [[0, 0], [r0 - b, 0], [r0, b], [r1, h - b], [r1 - b, h], [0, h]];
export function tube(pts, r, seg = 6, n, closed) { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), !!closed, 'centripetal'); return new THREE.TubeGeometry(c, n || pts.length * 4, r, seg, !!closed); }
export function sheet(f, nu, nv, flip) { const P = [], N = [], I = [], UV = [], e = 1e-3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, p = f(u, v), a = f(u + e, v), b = f(u, v + e), A = [a[0] - p[0], a[1] - p[1], a[2] - p[2]], B = [b[0] - p[0], b[1] - p[1], b[2] - p[2]]; let n = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]]; if (L3(...n) < 1e-9) n = [0, flip ? -1 : 1, 0]; const l = (L3(...n) || 1) * (flip ? -1 : 1); P.push(...p); N.push(n[0] / l, n[1] / l, n[2] / l); UV.push(u, v); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; flip ? I.push(a, c, b, b, c, d) : I.push(a, b, c, b, d, c); } return geo(P, N, I, UV); }

export class Builder {
  constructor() { this.b = {}; this.M = new THREE.Matrix4(); this.st = []; this.def = { gloss: .06, emis: 0, w: 1 }; this.bucket = 'wall'; }
  at(x, y, z, ry = 0, s = 1, f) { return this.mtx(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(Array.isArray(ry) ? new THREE.Euler(...ry) : new THREE.Euler(0, ry, 0)), Array.isArray(s) ? V(...s) : V(s, s, s)), f); }
  mtx(m, f) { this.st.push(this.M.clone()); this.M.multiply(m); f(); this.M = this.st.pop(); return this; }
  to(b, f) { const o = this.bucket; this.bucket = b; f(); this.bucket = o; }
  add(g, color, o = {}) {
    const k = (o.b || this.bucket) + (this.zone ? '@' + this.zone : ''), B = this.b[k] || (this.b[k] = { p: [], n: [], c: [], a: [], u: [], i: [], nv: 0 }); const pa = g.attributes.position, na = g.attributes.normal, ua = g.attributes.uv, ta = g.attributes.tint, xa = g.attributes.aux; let m = this.M; if (o.m) m = m.clone().multiply(o.m);
    const e = m.elements, nm = new THREE.Matrix3().getNormalMatrix(m).elements, c = typeof color === 'function' ? null : hex(color || '#fff'), gl = o.gloss ?? this.def.gloss, em = o.emis ?? 0, w = o.w ?? this.def.w;
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i); const X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14]; B.p.push(X, Y, Z); const a = na.getX(i), b = na.getY(i), d = na.getZ(i); const p = nm[0] * a + nm[3] * b + nm[6] * d, q = nm[1] * a + nm[4] * b + nm[7] * d, r = nm[2] * a + nm[5] * b + nm[8] * d, l = L3(p, q, r) || 1; B.n.push(p / l, q / l, r / l);
      if (ta && !color) B.c.push(ta.getX(i), ta.getY(i), ta.getZ(i)); else { const cc = c || hex(color(x, y, z, X, Y, Z)); B.c.push(cc[0], cc[1], cc[2]); }
      if (xa) B.a.push(xa.getX(i), o.gloss ?? xa.getY(i), xa.getZ(i) + em, w); else B.a.push(o.ao ? o.ao(x, y, z) : 1, gl, em, typeof w === 'function' ? w(x, y, z) : w); if (ua) B.u.push(ua.getX(i), ua.getY(i)); else B.u.push(0, 0); }
    const fl = m.determinant() < 0, I = g.index ? g.index.array : null, n = I ? I.length : pa.count; for (let i = 0; i < n; i += 3) { const a = I ? I[i] : i, b = I ? I[i + 1] : i + 1, d = I ? I[i + 2] : i + 2; fl ? B.i.push(B.nv + a, B.nv + d, B.nv + b) : B.i.push(B.nv + a, B.nv + b, B.nv + d); } B.nv += pa.count; return this;
  }
  box(x, y, z, w, h, d, c, o = {}) { const g = chamfer(w, h, d, this.lod || Math.min(w, h, d) < .036 ? 0 : o.r ?? .025); const m = new THREE.Matrix4(); if (o.rot) m.makeRotationFromEuler(new THREE.Euler(...o.rot)); m.setPosition(x, y, z); return this.add(g, c, { ...o, m }); }
  cyl(x, y, z, r0, r1, h, c, o = {}) { const m = new THREE.Matrix4(); if (o.rot) m.makeRotationFromEuler(new THREE.Euler(...o.rot)); m.setPosition(x, y, z); return this.add(lathe(cylP(r0, r1, h, o.r ?? Math.min(.01, r0 * .3)), o.seg || 12), c, { ...o, m }); }
  lat(x, y, z, prof, c, o = {}) { const m = new THREE.Matrix4(); if (o.rot) m.makeRotationFromEuler(new THREE.Euler(...o.rot)); m.setPosition(x, y, z); return this.add(lathe(prof, o.seg || 14, undefined, o.mod), c, { ...o, m }); }
  tube(pts, r, c, o = {}) { return this.add(tube(pts, r, o.seg || 5, o.n, o.closed), c, o); }
  sheet(f, nu, nv, c, o = {}) { return this.add(sheet(f, nu, nv, o.flip), c, o); }
  mark(l) { let n = 0; for (const k in this.b) n += this.b[k].i.length / 3; const d = n - (this._n || 0); this._n = n; (this.log ||= []).push(l + ' ' + Math.round(d)); }
  geo(k) { const B = this.b[k]; if (!B) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3)); g.setAttribute('tint', new THREE.Float32BufferAttribute(B.c, 3)); g.setAttribute('aux', new THREE.Float32BufferAttribute(B.a, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(B.u, 2)); g.setIndex(B.i); return g; }
  mesh(k, material, o = {}) { const g = this.geo(k); if (!g) return null; const m = new THREE.Mesh(g, material); m.castShadow = o.cast ?? true; m.receiveShadow = o.receive ?? true; return m; }
}

// ------------------------------------------------------------------ soft occlusion for the whole set: a small blurred 3D picture of where things are
export function bakeVox(geos, min, size, cell = .2) {
  const n = [0, 1, 2].map(i => Math.ceil(size[i] / cell)), N = n[0] * n[1] * n[2]; const occ = new Float32Array(N), cr = new Float32Array(N), cg = new Float32Array(N), cb = new Float32Array(N);
  for (const g of geos) { if (!g) continue; const p = g.attributes.position.array, c = g.attributes.tint.array, I = g.index.array; for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, d = I[t + 2] * 3; const l = Math.max(L3(p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]), L3(p[a] - p[d], p[a + 1] - p[d + 1], p[a + 2] - p[d + 2]), L3(p[b] - p[d], p[b + 1] - p[d + 1], p[b + 2] - p[d + 2])); const s = Math.min(160, Math.max(1, Math.ceil(l / (cell * .8))));
    for (let i = 0; i <= s; i++) for (let j = 0; j <= s - i; j++) { const u = i / s, v = j / s, w = 1 - u - v; const x = Math.floor((p[a] * w + p[b] * u + p[d] * v - min[0]) / cell), y = Math.floor((p[a + 1] * w + p[b + 1] * u + p[d + 1] * v - min[1]) / cell), z = Math.floor((p[a + 2] * w + p[b + 2] * u + p[d + 2] * v - min[2]) / cell); if (x < 0 || y < 0 || z < 0 || x >= n[0] || y >= n[1] || z >= n[2]) continue; const id = x + n[0] * (y + n[1] * z); if (!occ[id]) { occ[id] = 1; cr[id] = c[a]; cg[id] = c[a + 1]; cb[id] = c[a + 2]; } } } }
  const d = new Uint8Array(N * 4); for (let i = 0; i < N; i++) { d[i * 4] = 255 * Math.min(1, cr[i] * occ[i]); d[i * 4 + 1] = 255 * Math.min(1, cg[i] * occ[i]); d[i * 4 + 2] = 255 * Math.min(1, cb[i] * occ[i]); d[i * 4 + 3] = 255 * occ[i]; }
  const t = new THREE.Data3DTexture(d, n[0], n[1], n[2]); t.format = THREE.RGBAFormat; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  U.uVox.value = t; U.uVoxMin.value.set(...min); U.uVoxSize.value.set(n[0] * cell, n[1] * cell, n[2] * cell); U.uVoxOn.value = 1;
}

// ------------------------------------------------------------------ canvas helper + stage
export function canvasTex(w, h, draw, o = {}) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (o.repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.premultiplyAlpha = !!o.premul; t.flipY = o.flipY ?? true; return t; }
export function stage(el, o = {}) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: !!o.alpha, preserveDrawingBuffer: !!o.keep, powerPreference: 'high-performance' }); r.setPixelRatio(Math.min(devicePixelRatio || 1, o.maxDpr || 2)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; el.appendChild(r.domElement);
  const scene = new THREE.Scene(), sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.mapSize.set(o.shadow || 2048, o.shadow || 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .025; sun.shadow.radius = o.softness || 2.2; scene.add(sun, sun.target);
  return { r, scene, sun };
}
export function aimSun(sun, dir, target, half, near = 1, far = 80) { const d = V(...dir).normalize(); U.uSunDir.value.copy(d); sun.target.position.set(...target); sun.position.set(...target).addScaledVector(d, far * .55); const c = sun.shadow.camera; c.left = -half[0]; c.right = half[0]; c.bottom = -half[1]; c.top = half[1]; c.near = near; c.far = far; c.updateProjectionMatrix(); sun.target.updateMatrixWorld(); }
// ?crop=x,y,scale (0..1) for looking closely
export function cropView(cam, W, H) { const q = new URLSearchParams(location.search).get('crop'); if (!q) return; const [x, y, s] = q.split(',').map(Number); cam.setViewOffset(W * s, H * s, x * W * s - W / 2, y * H * s - H / 2, W, H); }

// slow phone: give up pixels before giving up motion. Call once per drawn frame; re-run the page's sizing when it answers true.
export function pacer(start) { let dpr = start, last = 0, sum = 0, n = 0; return { dpr: () => dpr, step(ms) { const d = ms - last; last = ms; if (d > 400) return false; sum += d; if (++n < 24) return false; const a = sum / n; sum = n = 0; if (a > 46 && dpr > .9) { dpr = Math.max(.9, dpr * .8); return true; } return false; } }; }
