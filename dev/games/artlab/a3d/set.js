// The hero scene: home time. Low sun at the end of the street, a grandmother and a child walking home.
import { THREE, V, U, Builder, Sculpt, mat, lathe, sheet, geo, hex, mixc, lerp, clamp, rng, bakeVox, aimSun, GRADE, canvasTex } from './kit.js';
import { people, palmAt, util, printMat, M } from './people.js';
import { CAST, tomato, stool, jollof, tomatoes, phone } from './roles.js';
import * as S from './street.js';
const { C } = S;

export function skyDome() {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...U }, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); }',
    fragmentShader: `varying vec3 d; uniform sampler2D uNoise; uniform vec3 uSunDir,uGlow,uFogA,uFogB; uniform float uExp,uTime;
${GRADE}
void main(){ vec3 n=normalize(d); float h=clamp(n.y,0.,1.); vec3 sd=uGlow; float s=clamp(dot(n,sd)*.5+.5,0.,1.);
  vec3 top=vec3(.10,.30,.60), mid=vec3(.42,.60,.78), low=mix(uFogA*1.1,uFogB*1.25,pow(s,4.));
  vec3 c=mix(low,mid,smoothstep(.06,.34,h)); c=mix(c,top,smoothstep(.26,.75,h)); c+=vec3(1.5,.80,.34)*pow(s,22.)*.42+vec3(1.6,1.1,.6)*pow(s,120.)*.6;
  vec2 p=n.xz/(n.y+.22); float drift=uTime*.0012; float a=texture2D(uNoise,p*vec2(.17,.25)+vec2(drift,.13)).r, b=texture2D(uNoise,p*vec2(.6,.9)+vec2(drift*1.6,.4)).g; float cl=smoothstep(.57,.665,a*.74+b*.36)*smoothstep(.10,.28,h); float a2=texture2D(uNoise,(p+vec2(sd.x,sd.z)*.16)*vec2(.17,.25)+vec2(drift,.13)).r; float lit=clamp(.5+(a-a2)*5.,0.,1.);
  vec3 cc=mix(vec3(.80,.62,.66),vec3(1.65,1.20,.86),lit*(.45+.55*s)+.1); c=mix(c,cc,cl*.88);
  gl_FragColor=vec4(grade(c),1.);
  #include <colorspace_fragment>
}` }); const o = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 20), m); o.renderOrder = -10; o.frustumCulled = false; return o;
}

export async function build(scene, sun, q) {
  const T0 = performance.now(); const dir = [.70, .56, -.50]; U.uGlow.value.set(.22, .26, -.94).normalize(); aimSun(sun, dir, [0, 0, -5.5], [9.5, 9.5], 1, 60);
  U.uSunCol.value.set(3.5, 2.15, 1.12); U.uSky.value.set(.44, .47, .70); U.uGnd.value.set(.50, .30, .20); U.uFillDir.value.set(-.45, .35, 1).normalize(); U.uFill.value.set(.34, .27, .25); U.uRim.value.set(3.0, 1.75, .95);
  U.uFogA.value.set(.66, .58, .68); U.uFogB.value.set(1.55, 1.02, .60); U.uFog.value.set(10, 40, .84); U.uDust.value.set(...hex('#c08a5c')); U.uExp.value = 1.02;
  scene.add(skyDome()); const B = new Builder(); S.reseed(11); const R = rng(4), XL = -3.5, XR = 3.6, L = Math.PI / 2;

  B.zone = '0';
  // ---- ground
  const gm = new THREE.Mesh(geo([-60, 0, 25, 60, 0, 25, -60, 0, -150, 60, 0, -150], [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], [0, 1, 2, 1, 3, 2]), null); { const g = gm.geometry; g.setAttribute('tint', new THREE.Float32BufferAttribute(new Array(12).fill(1), 3)); g.setAttribute('aux', new THREE.Float32BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(8, 2)); } gm.material = mat({ def: { GROUND: '', RIM: '0.', ROADW: '2.25' } }); gm.receiveShadow = true; scene.add(gm);
  B.mark('ground');
  // gutters: kerb stones, a dark channel, slabs across it
  for (const [s, x] of [[-1, -2.62], [1, 2.72]]) for (let i = 0; i < 30; i++) { const z = 3 - i * 1.02; B.box(x, .05 + R() * .015, z, .16, .16, .98, mixc(C.conc, '#d8c3a6', R() * .6), { r: .03, rot: [0, (R() - .5) * .03, (R() - .5) * .04] }); B.box(x + s * .24, .006, z, .32, .012, 1.02, '#3b2f33', { r: 0 }); B.box(x + s * .47, .05, z, .14, .14, .98, mixc(C.conc, '#cbb598', R() * .6), { r: .03 }); if (i % 4 === 1 || (i > 2 && i < 8)) B.box(x + s * .24, .115, z, .62, .07, .7, mixc(C.conc, '#e0cdb0', R() * .7), { r: .02, rot: [0, (R() - .5) * .1, 0] }); }

  B.mark('gutter');
  B.zone = 'l1';
  // ---- LEFT 1: cream and teal flats over the tailor's shop. z -2.6 .. -10.2
  B.at(XL - .55, 0, -6.4, L, 1, () => { const W = 7.6; S.facade(B, W, 3, { c: '#efd3a4', c2: '#2f8a86', trim: C.cream, fin: [-3.72, 3.72], pipe: 1.1 });
    // the shop: an open front (we lay a room in front of the wall face, framed)
    const sx = -1.55, sw = 4.0, sh = 2.25; B.box(sx, sh / 2, .012, sw, sh, .02, '#5b3a32', { r: 0 }); B.add(sheet((u, v) => [sx + (u - .5) * (sw - .2), .1 + v * (sh - .2), .03], 6, 4), (a, b) => mixc('#8a4a30', '#ffc36a', clamp(b / 2.2 + .1)), { emis: .22, w: 0 });
    for (let j = 0; j < 4; j++) { B.box(sx + .2, .55 + j * .43, .14, sw - .7, .035, .26, C.wood, { r: 0 }); for (let i = 0; i < 9; i++) if (R() < .93) S.folded(B, sx - 1.30 + i * .365, .57 + j * .43, .15, .30, .20, 3 + Math.floor(R() * 3)); }
    S.dressform(B, sx - 1.05, .06, .78, '#d9604a', '#f3c14b'); S.sewing(B, sx + .35, .06, .72, .12);
    for (const s of [-1, 1]) B.box(sx + s * (sw / 2 + .06), sh / 2, .10, .18, sh + .1, .26, C.cream, { r: .02 }); B.box(sx, sh + .10, .10, sw + .34, .20, .28, C.cream, { r: .02 }); S.sign(B, 'aso2', sx, sh + .47, .16, 3.5, .60);
    S.corrug(B, (u, v) => [sx + (u - .5) * (sw + .5), sh + .92 - (1 - v) * .34, .06 + (1 - v) * 1.12], sw + .5, 1.2, '#7fa6a2'); for (const s of [-1, 1]) B.tube([[sx + s * (sw / 2 + .1), sh + .05, .14], [sx + s * (sw / 2 + .1), sh + .54, 1.1]], .022, C.indigo, { n: 1 });
    // cloth hung at the front
    for (let i = 0; i < 3; i++) { const x = sx + 1.0 + i * .42; S.garment(B, x, 2.28, .62 + i * .02, i === 1 ? 'shirt' : 'wrap', ['#c9483a', '#f0b63c', '#3f5fa0'][i], i === 1 ? .95 : .52, i, ['#f6d995', 0, '#e9ecec'][i]); }
    S.door(B, 1.95, 0, .95, 2.1, '#8c4a38'); S.windowU(B, 3.05, 1.45, .8, 1.0, { kind: 'louvre', lit: 1 });
    for (const f of [1, 2]) { const y = f * 2.75; S.balcony(B, -1.7, y + .08, 3.3, { kind: f === 1 ? 'breeze' : 'rail', col: C.cream, rail: '#2f6f72', d: 1.0, laundry: f === 1 ? [['shirt', '#fbf4e6'], ['wrap', '#d9604a', '#f7d9a0'], ['trouser', C.indigo], ['shirt', '#7fb5a4']] : null, plant: f === 2 ? [-.38, -.18, .3] : [] }); S.door(B, -2.55, y + .05, .85, 1.95, '#7a5140'); S.windowU(B, -1.2, y + 1.35, 1.3, 1.15, { curtain: '#e9a58a', lit: f === 2, bars: false }); S.windowU(B, 2.0, y + 1.45, 1.35, 1.2, { kind: 'louvre', hood: 1, curtain: '#8fb6cc' }); S.ac(B, 3.15, y + .85); }
    S.tank(B, -2.4, 8.35, -1.5, 1.05); S.tank(B, -1.1, 8.35, -1.7, .9, '#3f6fa5'); S.dish(B, 1.6, 8.9, -.3, .4, 1.1); S.dish(B, 2.7, 8.9, -.3, .7, .9); });
  S.sign(B, 'aso', -2.98, 2.60, -2.45, 1.02, .62, {}); B.box(-3.25, 2.98, -2.49, 1.65, .05, .05, C.indigo, { r: 0 });
  B.mark('left1');
  B.zone = 'l2';
  // ---- LEFT 2: a low house with a zinc roof. z -11 .. -16
  B.at(XL - .3, 0, -13.6, L, 1, () => { S.facade(B, 5.0, 1, { c: '#d97f5f', c2: '#8f4236', F: 3.0, D: 5, trim: '#f1dfc0' }); S.corrug(B, (u, v) => [(u - .5) * 5.8, 4.55 - (1 - v) * 1.35, -2.4 + (1 - v) * 3.2], 5.8, 3, '#b9a79a'); S.corrug(B, (u, v) => [(u - .5) * 5.8, 4.55 - v * 1.35, -2.4 - v * 3.2], 5.8, 3, '#b9a79a'); S.windowU(B, -1.4, 1.6, 1.2, 1.1, { lit: 1, hood: 1 }); S.windowU(B, 1.4, 1.6, 1.2, 1.1, { kind: 'louvre', hood: 1 }); S.door(B, 0, .05, .95, 2.1, '#2f6f72'); S.dish(B, 1.8, 3.6, .1, .5, 1); });
  B.mark('left2');
  B.lod = 1;
  B.zone = 'l3';
  // ---- LEFT 3, 4 and beyond
  const block = (x, z, W, fl, c, c2, side, o = {}) => B.at(x, 0, z, side, 1, () => { S.facade(B, W, fl, { c, c2, band: 1, trim: C.cream, ...o }); const n = Math.max(2, Math.round(W / 2.3)); for (let f = o.from || 0; f < fl; f++) for (let i = 0; i < n; i++) { const X = -W / 2 + (i + .5) * W / n, y = f * 2.75; if (f > 0 && (i + f) % 2 === (o.par2 || 0)) { S.balcony(B, X, y + .08, W / n - .35, { kind: ['rail', 'solid', 'breeze'][(f + i) % (o.fancy ? 3 : 2)], col: C.cream, pan: c2, d: .8, rail: c2, laundry: R() < .55 ? [['shirt', [C.white, C.rose, C.sky][i % 3]], ['wrap', [C.terra, C.yolk, C.indigo][f % 3], C.cream], ['shirt', C.mint]] : null }); S.door(B, X, y + .05, .85, 1.95, C.dark); } else S.windowU(B, X, y + 1.45, 1.1, 1.1, { lit: R() < .35, bars: false, curtain: R() < .5 ? C.rose : null }); } });
  block(XL - .4, -21.5, 8.0, 4, '#8fb6cc', '#46618c', L); S.tank(B, XL - 1.6, 11, -19.5, 1.1); S.tank(B, XL - 1.6, 11, -21.2, 1.1);
  B.mark('left3');
  B.lod = 0;
  B.zone = 'r1';
  // ---- RIGHT 1: a low wall, a food kiosk, a mango tree behind. z -1 .. -8.4
  B.at(XR + .35, 0, -6.6, -L, 1, () => { // OÚNJẸ kiosk
    B.box(0, 1.2, -1.0, 2.6, 2.4, 1.9, '#d9a441', { r: .04 }); B.box(0, .45, .0, 2.64, .9, .10, '#b23f32', { r: .02 }); B.box(0, 1.55, -.03, 2.1, 1.05, .06, '#4a2a26', { r: 0 }); B.add(sheet((u, v) => [(u - .5) * 2.0, 1.08 + v * .95, .008], 4, 3), (a, b) => mixc('#a85a30', '#ffcf7a', clamp((b - 1.0) / 1.0)), { emis: .38, w: 0 }); B.box(0, 1.02, .18, 2.3, .06, .42, C.wood, { r: .015 }); S.corrug(B, (u, v) => [(u - .5) * 3.0, 2.62 - (1 - v) * .28, -.1 + (1 - v) * 1.15], 3.0, 1.2, '#c9836a'); for (const [x, c] of [[-.7, '#e8e1d5'], [-.25, '#c94f3d'], [.2, '#e8e1d5']]) B.lat(x, 1.05, .2, [[0, 0], [.10, 0], [.13, .06], [.12, .14], [.13, .15], [0, .17]], c, { seg: 14, gloss: .4, w: 0 }); jollof(B, .75, 1.06, .2, 1.3); for (let i = 0; i < 6; i++) B.lat(-.85 + i * .32, 1.62, .06, [[0, 0], [.045, 0], [.045, .16], [.018, .22], [.018, .26], [0, .26]], [C.terra, C.leaf, C.yolk][i % 3], { seg: 8, gloss: .5, w: 0 }); B.box(0, 1.60, .05, 2.0, .025, .14, C.wood, { r: 0 }); });
  S.sign(B, 'ounje', XR - .22, 3.02, -5.12, 1.05, .62, { back: '#7a2a20' });
  for (let i = 0; i < 4; i++) B.box(XR + 1.0, .95, 1.2 - i * 1.52, .16, 1.9, 1.5, ['#e6c9a0', '#e2c196'][i % 2], { r: .02 }); B.box(XR + 1.0, 1.95, -1.1, .26, .10, 6.3, C.cream, { r: .02 }); S.bougain(B, -1, 1, 0, 0, 0, 0); B.at(XR + .92, 0, -1.2, -L, 1, () => { S.bougain(B, -1.9, .9, 1.95, .0, 1, 9); B.box(0, .45, .01, 6.2, .9, .17, '#2f8a86', { r: .01 }); }); S.tree(B, XR + 2.7, -.6, 3.5, 1.7);
  B.mark('right1');
  B.zone = 'r2';
  // ---- RIGHT 2: rose flats, in shade, lamps coming on. z -9.2 .. -17
  B.at(XR + .55, 0, -13.2, -L, 1, () => { const W = 7.6; S.facade(B, W, 3, { c: '#df9a86', c2: '#8a3f4c', trim: C.cream, fin: [-3.72, 0, 3.72], pipe: -3.4 }); for (let f = 0; f < 3; f++) { const y = f * 2.75; if (f === 0) { S.windowU(B, -2.0, 1.45, 1.4, 1.1, { lit: 1, hood: 1 }); S.door(B, 1.0, 0, .95, 2.1, C.teal); S.windowU(B, 2.6, 1.45, 1.1, 1.1, { kind: 'louvre', hood: 1 }); continue; } S.balcony(B, -1.85, y + .08, 3.2, { kind: 'rail', rail: '#5b2f45', d: 1.0, laundry: f === 1 ? [['wrap', '#3f5fa0', '#e9ecec'], ['shirt', '#f3c14b'], ['shirt', '#fbf4e6'], ['trouser', '#8c2f4a']] : null, plant: f === 2 ? [-.35, .05, .36] : [] }); S.windowU(B, -1.3, y + 1.35, 1.3, 1.15, { lit: f === 1, curtain: C.mint, bars: false }); S.door(B, -2.7, y + .05, .85, 1.95, '#7a5140'); S.balcony(B, 1.9, y + .08, 3.2, { kind: 'solid', pan: '#8a3f4c', d: 1.0 }); S.windowU(B, 2.4, y + 1.35, 1.2, 1.15, { lit: f === 2, bars: false }); S.door(B, 1.1, y + .05, .85, 1.95, C.teal); S.ac(B, 3.3, y + .4); } S.tank(B, -2.2, 8.35, -1.4, 1.1); S.dish(B, 0, 8.9, -.2, -.4, 1.2); S.dish(B, 1.2, 8.9, -.2, -.2, 1); S.dish(B, 2.6, 8.9, -.2, -.6, .9); });
  B.lod = 1; block(XR + .5, -22.5, 8.4, 2, '#e8c27a', '#a8582f', -L); block(XR + .8, -32, 9, 4, '#c9b6d6', '#6a4a7c', -L);
  B.mark('right2');
  B.lod = 1;
  B.zone = 'end';
  // ---- the end of the street: it bends; the market behind a red banner, then haze
  block(-3.2, -36, 9, 3, '#e9b27a', '#9a4c38', 0, { from: 1 }); block(5.2, -46, 8, 5, '#a9c4bd', '#3f6f70', 0, {}); block(-11, -50, 10, 6, '#d8a08a', '#7c4350', 0, {}); S.palm(B, 2.6, -29, 6.8, -.7); S.palm(B, 3.9, -33, 8.4, .6);
  for (let i = 0; i < 16; i++) { const x = -34 + i * 4.6 + R() * 2, h = 9 + R() * 14; B.box(x, h / 2, -72 - R() * 26, 3.6 + R() * 2.5, h, 4, mixc('#b88a86', '#8a7f9c', R()), { r: 0, w: 0 }); } { const x = 7.2, z = -60; for (let i = 0; i < 9; i++) { const w = 1.5 - i * .14; for (const s of [-1, 1]) { B.box(x + s * w / 2, 1.2 + i * 2.4, z, .14, 2.4, .14, '#9a5a50', { r: 0, w: 0 }); B.box(x, 1.2 + i * 2.4, z, .09, Math.hypot(w, 2.4), .09, '#9a5a50', { r: 0, w: 0, rot: [0, 0, s * Math.atan2(w, 2.4)] }); } } }
  S.sign(B, 'oja', .0, 4.15, -17.6, 5.6, 1.18, { bare: 1, f: (u) => .12 * Math.sin(u * 7) }); for (const x of [-2.9, 2.9]) B.tube([[x, 0, -17.6], [x, 5.0, -17.6]], .05, C.wood, { n: 1, seg: 8 });

  B.mark('end');
  B.lod = 0;
  B.tube([[-1.5, 2.86, 1.2], [-1.0, 2.76, 1.2], [-.62, 2.60, 1.2], [-.42, 2.56, 1.2]], .012, '#6b4a3a', { n: 10, w: 0 }); for (const [x, y, z, s, f, r] of [[-1.02, 2.78, 1.2, 1.1, 0, .3], [-.86, 2.70, 1.24, 1.1, 2, 1.3], [-.66, 2.63, 1.2, 1.0, 0, .2], [-.52, 2.60, 1.16, 1.0, 1, 2.2], [-.40, 2.56, 1.2, .9, 0, .7], [-.96, 2.62, 1.1, 1, 0, 2]]) S.mango(B, x, y, z, s, 10, f, r);
  B.zone = 'w';
  // ---- wires
  const p1 = S.pole(B, 2.98, -8.75, 7.4, .15), p2 = S.pole(B, -2.98, -17.2, 7.4, -.1), p0 = [-.75, -.3, .3, .75].map(d => V(3.1 + d, 7.1, 7)); const fs = []; p1.forEach((a, i) => { fs.push(S.wire(B, p0[i], a, .7)); fs.push(S.wire(B, a, p2[i], .55)); S.wire(B, p2[i], V(4 + i * .4, 7.5, -34), .6); }); S.wire(B, p1[0], V(XL - .5, 8.4, -7), .5); S.wire(B, p1[1], V(XL - .5, 5.6, -4), .55, .009); S.wire(B, p2[2], V(XR + .5, 5.7, -13), .4, .009); S.wire(B, p1[2], V(XR + .5, 8.5, -12), .3, .009);
  for (const [w, t, ry] of [[1, .22, .4], [1, .27, -.5], [1, .36, .2], [5, .55, 2.6], [5, .60, .3], [3, .47, .5]]) { const p = fs[w](t); S.bird(B, p.x, p.y, p.z, ry, '#40384a', 1.35); }

  B.mark('wires');
  B.zone = 't';
  // ---- traffic
  B.at(-1.42, 0, -8.4, .10, 1, () => S.danfo(B)); B.zone = 't2'; B.at(1.75, 0, -11.4, -.22, 1, () => S.keke(B)); B.at(-.1, 0, -16.5, .05, 1, () => S.okada(B)); B.zone = 't3'; B.at(3.55, 0, -1.55, -1.25, 1, () => S.okada(B, '#2f6f8f'));
  B.mark('traffic');
  B.zone = 'st';
  // ---- the stall
  const sx = 2.06, sz = -3.5; S.umbrella(B, sx + .10, 0, sz - .35, 1.42, ['#d8493a', '#f7ead0'], [.05, .2, .07], 2.42); S.table(B, sx + .02, 0, sz, 1.9, .82, .72, '#2f8a86'); S.table(B, sx - .1, 0, sz + .72, 1.5, .5, .40, '#e8b04a');
  { const y = .77, z = sz; S.basketU(B, sx - .62, y, z + .02, .23, .12); S.heap(B, sx - .62, y + .10, z + .02, .215, 34, 'tomato'); S.basketU(B, sx - .08, y, z + .05, .22, .12, '#d9a867'); S.heap(B, sx - .08, y + .10, z + .05, .205, 30, 'orange'); S.basketU(B, sx + .46, y, z + .02, .22, .12); S.heap(B, sx + .46, y + .10, z + .02, .205, 40, 'pepper'); S.plantain(B, sx + .86, y, z - .05, 1.15, .3); S.heap(B, sx - .36, y, z - .28, .13, 10, 'mango'); S.plantain(B, sx - .62, .45, sz + .70, 1.2, .15); S.heap(B, sx - .15, .44, sz + .74, .17, 16, 'mango'); S.heap(B, sx + .30, .44, sz + .72, .16, 18, 'orange'); S.crate(B, sx - .85, 0, sz + 1.22, .52, .30, .38, '#c08a50', .25); S.heap(B, sx - .85, .22, sz + 1.22, .19, 20, 'tomato'); S.basketU(B, sx + .05, 0, sz + 1.30, .24, .24, '#b97d42'); S.heap(B, sx + .05, .20, sz + 1.30, .2, 18, 'pepper'); }
  B.mark('stall');
  B.zone = 'p';
  // ---- left foreground: potted plants, a crate, a generator, a football by the kerb
  S.pot(B, XL + .32, .0, -2.2, 1.5); S.pot(B, XL + .55, .0, -1.55, 1.15, 2); B.at(XL + .30, 0, -4.2, .3, 1, () => stool(B, 0, 0, 0, .42, '#d9604a')); B.at(-2.0, 0, -4.9, .4, 1, () => { });
  S.pot(B, XR + .45, .0, -4.3, 1.5, 0); S.pot(B, XR - .05, .0, .35, 1.3, 2);

  S.litter(B, 46, 1.2, 4.2, -2.6, 1.4, ['#d9487f', '#f07aa0', '#b9356f'], .026); S.litter(B, 16, -2.4, 1.4, -1.0, 2.6, ['#d9a23a', '#a8b04a', '#d9487f'], .030); S.pebbles(B, 130, () => { const s = R() < .5 ? -1 : 1; return [s * (2.45 - R() * R() * 1.9), 2.6 - R() * 9]; });
  S.agama(B, new THREE.Matrix4().makeRotationY(.75).setPosition(-.34, .0, 1.0), 1.0); S.agama(B, new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, -Math.PI / 2, 0)).setPosition(4.55, 1.99, .75), 1.2);
  const T1 = performance.now(); if (q.get('stat')) console.log('street', Math.round(T1 - T0), 'ms');
  // ---- people
  const G = [], Q = [], put = (o, x, z, ry, y = 0) => { Q.push([o, x, y, z, ry]); return o; };
  const gma = put({ ...CAST.grandma, q: 1.38, wrap: 'plum', shawl: 'plumB', faceSize: 512, expr: { open: .84, low: .20, brow: [.04, .0, .03], mouth: 'smile', look: [.055, -.05] }, pose: { pel: [0, .665, 0], spine: [.05, .10, -.04], head: [.13, .50, -.10], armL: { abs: [.35, .60, .13], pole: [.5, -.2, -1], hand: { type: 'hold', palm: [-.9, .1, -.4], dir: [.25, -.95, .15] } }, armR: { t: [-.40, -.62, .52], pole: [-1, -.4, -.7], hand: { type: 'grip', palm: [.2, .9, .4], dir: [.35, -.35, .85] } }, legL: { abs: [.10, .048, .13], foot: [-.12, 0] }, legR: { abs: [-.09, .055, -.12], foot: [.18, 0] } }, sway: [.02, 0, .015] }, -.42, 0, .06);
  const hp = palmAt(gma, 'L')(-.05, .78, .34), hw = [hp[0] - .42, hp[1], hp[2] + .06], KX = hw[0] + .285, kd = util.nrm([-.72, .42, .10]), kw = [hw[0] - KX - kd[0] * .046, hw[1] - kd[1] * .046, hw[2] + .05 - kd[2] * .046];
  const kid = put({ ...CAST.child, q: 1.3, expr: { open: .95, low: .26, brow: [.06, .04, .04], mouth: 'big', look: [-.045, .05] }, pose: { pel: [0, .432, 0], spine: [-.03, -.10, .07], hips: [0, .1, 0], head: [-.17, -.46, .12], armR: { abs: kw, pole: [-.5, -.8, -.5], hand: { type: { 0: .9, 1: .95, 2: 1, 3: 1.05, 4: .5 }, palm: [.35, .75, -.5], dir: kd } }, armL: { t: [.62, .26, .46], pole: [.7, -1, -.1], hand: { type: 'open', palm: [-.25, .75, .75], dir: [.55, .75, .25] } }, legL: { abs: [.062, .042, .13], pole: [.12, .2, 1], foot: [-.14, 0] }, legR: { abs: [-.06, .105, -.175], foot: [.95, 0] } }, sway: [0, .006, -.03], hemR: .186 }, KX, 0, -.05);
  // background life, coarser
  const bg = 2.3; put({ ...CAST.market, q: 1.7, pose: { ...CAST.market.pose, head: [.08, -.25, .05] } }, sx - .26, sz - .80, -.28);
  put({ ...CAST.father, q: bg, expr: 'soft', col: '#f0e6d2', col2: '#d9c9ac', trim: '#b98a4a', skin: '#6b3f28' }, 1.02, -6.4, .5);
  put({ who: 'child', outfit: 'shirt', shorts: 1, slv: .8, col: '#f3c14b', col2: C.indigo, hair: 'fade', shoes: 'school', skin: '#6e4028', expr: 'laugh', q: bg, ...{ pose: CAST.poses.run.pose }, seed: 8 }, -1.95, -3.2, .35);
  put({ who: 'father', outfit: 'shirt', col: '#c9604a', col2: '#3a3f5c', hair: 'fade', shoes: 'sandal', q: 2.8, expr: 'happy', skin: '#7a4a2f', pose: { pel: [0, .80, -.32], spine: [.20, 0, 0], head: [-.12, .1, 0], armL: { abs: [.30, 1.05, .28], pole: [1, -.3, -.5], hand: { type: 'grip' } }, armR: { abs: [-.30, 1.05, .28], pole: [-1, -.3, -.5], hand: { type: 'grip' } }, legL: { abs: [.17, .32, .02], pole: [.4, .4, 1] }, legR: { abs: [-.17, .32, .02], pole: [-.4, .4, 1] } }, seed: 9 }, -.1, -16.5, .05);
  put({ ...CAST.market, print: 'leaf', wrap: 'aso', apron: null, skin: '#7d4a2e', q: 2.8, expr: 'soft', pose: { armR: { t: [-.3, -.4, .7], pole: [-1, -.6, 0] } }, seed: 11 }, XR - .55 + .45, -14.6, -1.2, 2.83);
  put({ ...CAST.grandma, print: 'leaf2', wrap: 'leaf', glasses: 0, shawl: null, q: 2.8, pose: { head: [.1, .2, 0] }, seed: 12 }, XL - .05, -3.9, .9, 5.58);
  B.mark('pots');
  const ppl = await people(Q.map(q => q[0])); ppl.forEach((m, i) => { const [o, x, y, z, ry] = Q[i]; m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); G.push(m); if (o.after) o.after(m, m); });
  // the basket on her arm
  { const J = ppl[0].userData.J.frmR, p = J.p(-.1, 1.05, .40), b = new Builder(); b.bucket = 'shoe'; S.reseed(3); const bx = p[0] - .015, by = p[1] - .43, bz = p[2] + .02; S.basketU(b, bx, by, bz, .155, .17, '#cf9a56'); b.tube([[bx - .145, by + .16, bz], [bx - .12, by + .34, bz], [bx, by + .425, bz], [bx + .12, by + .34, bz], [bx + .145, by + .16, bz]], .013, '#a8693d', { n: 24, seg: 7, w: 0 }); for (const [x, z, r, i] of [[-.06, .05, .048, 0], [.05, .06, .045, 1], [.0, -.04, .046, 2]]) tomato(b, bx + x, by + .185, bz + z, r, i); S.plantain(b, bx + .03, by + .10, bz - .05, .62, 1.2, 5); S.leafy(b, bx - .07, by + .23, bz - .05, .085, 40, '#3f7a3c', '#9cc654', { size: .07 }); const g = new THREE.Group(); for (const k in b.b) { const m = b.mesh(k, k === 'shoe' ? M.shoe() : leafM); g.add(m); } ppl[0].add(g); }
  // football
  { const p = [-1.62, .115, -2.5], D = []; const f = (1 + Math.sqrt(5)) / 2; for (const a of [-1, 1]) for (const b of [-1, 1]) D.push([0, a, b * f], [a, b * f, 0], [a * f, 0, b]); const dn = D.map(d => util.nrm(d)); B.add(new THREE.IcosahedronGeometry(1, 9), (x, y, z) => { let m = -1; for (const d of dn) m = Math.max(m, x * d[0] + y * d[1] + z * d[2]); return m > .935 ? '#2b2430' : '#f8f1e4'; }, { m: new THREE.Matrix4().makeTranslation(...p).multiply(new THREE.Matrix4().makeRotationX(.5)).scale(V(.115, .115, .115)), w: 0, gloss: .2 }); }

  B.mark('rest'); if (q.get('stat')) console.log(B.log.join(' | '));
  if (q.get('stat')) console.log('people+set', Math.round(performance.now() - T1), 'ms');
  // ---- meshes
  const wall = mat({ def: { GRIME: '' } }), set = { wall, shine: mat({ def: { RIM: '1.2' } }), cloth: mat({ side: THREE.DoubleSide, def: { SHEER: '', SWAY: '', CLOTH: '' }, sway: [1.6, .03, 0, 0] }), two: mat({ side: THREE.DoubleSide, def: { GRIME: '' } }), thin: mat({ def: { RIM: '.5' } }), leaf: leafM, sign: mat({ map: S.signTex(), def: { GRIME: '' } }) };
  const geos = {}; for (const key in B.b) { const k = key.split('@')[0], m = B.mesh(key, set[k] || wall); if (k === 'thin') m.castShadow = false; scene.add(m); (geos[k] ||= []).push(m.geometry); } // cut by place, so what is off screen costs nothing
  bakeVox([geos.wall, geos.shine, geos.two, geos.leaf, geos.sign].flat(), [-6, -.2, -26], [12, 9, 30], .2);
  if (q.get('stat')) console.log('+vox', Math.round(performance.now() - T1), 'ms');
  // fake reflections, contact, glow
  const soft = canvasTex(128, 128, (c, s) => { const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.55)'); g.addColorStop(.7, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, s, s); });
  const quad = new THREE.PlaneGeometry(1, 1), decal = (x, z, w, d, op, col = '#2a1220') => { const m = new THREE.Mesh(quad, new THREE.MeshBasicMaterial({ map: soft, color: col, transparent: true, opacity: op, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.position.set(x, .008, z); m.scale.set(w, d, 1); m.renderOrder = 1; scene.add(m); return m; };
  decal(-.42, .02, .75, .62, .55); decal(KX, .02, .50, .50, .55); decal(-1.42, -8.4, 2.9, 5.4, .6); decal(1.75, -11.4, 1.9, 3, .5); decal(-1.95, -3.15, .6, .5, .4); decal(-1.62, -2.5, .3, .3, .5); decal(1.02, -6.4, .7, .6, .5); decal(-.1, -16.5, .9, 2, .5);
  const chalk = canvasTex(256, 768, (c, w, h) => { const Q = rng(2), ln = (a, b, d, e) => { for (let k = 0; k < 3; k++) { c.strokeStyle = `rgba(255,248,236,${.35 + Q() * .3})`; c.lineWidth = 3 + Q() * 4; c.beginPath(); const n = 14; for (let i = 0; i <= n; i++) { const t = i / n; c[i ? 'lineTo' : 'moveTo'](a + (d - a) * t + (Q() - .5) * 3, b + (e - b) * t + (Q() - .5) * 3); } c.stroke(); } }, bx = (x, y, a, b) => { ln(x, y, x + a, y); ln(x + a, y, x + a, y + b); ln(x + a, y + b, x, y + b); ln(x, y + b, x, y); }; const u = 118; bx(69, 630, u, u); bx(10, 512, u, u); bx(128, 512, u, u); bx(69, 394, u, u); bx(10, 276, u, u); bx(128, 276, u, u); bx(69, 158, u, u); c.strokeStyle = 'rgba(255,225,160,.6)'; c.lineWidth = 6; c.beginPath(); c.arc(128, 100, 60, Math.PI, 0); c.stroke(); c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(0,0,0,${Q() * .8})`; c.fillRect(Q() * w, Q() * h, 1 + Q() * 3, 1 + Q() * 3); } });
  const hop = new THREE.Mesh(quad, mat({ map: chalk, transparent: true, depthWrite: false, def: { RIM: '0.' } })); { const g = quad.clone(); g.setAttribute('tint', new THREE.Float32BufferAttribute(new Array(12).fill(.9), 3)); g.setAttribute('aux', new THREE.Float32BufferAttribute([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], 4)); hop.geometry = g; } hop.rotation.set(-Math.PI / 2, 0, -.32); hop.position.set(.42, .006, 1.18); hop.scale.set(.80, 2.4, 1); hop.receiveShadow = true; hop.renderOrder = 1; scene.add(hop);
  const glow = (x, y, z, s, col, op) => { const m = new THREE.Mesh(quad, new THREE.MeshBasicMaterial({ map: soft, color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(x, y, z); m.scale.set(s, s, 1); m.renderOrder = 5; scene.add(m); return m; };
  const glows = [glow(XL + 1.0, 2.1, -4.7, 2.6, '#ff9d45', .30), glow(XR - .25, 1.75, -6.5, 2.4, '#ff9d45', .32)]; const bulbs = new Builder(); for (const [x, y, z] of [[XL + .75, 2.35, -4.7], [XR - .1, 2.15, -6.5]]) { bulbs.add(new THREE.SphereGeometry(1, 10, 8), '#ffe6b0', { m: new THREE.Matrix4().makeTranslation(x, y, z).scale(V(.055, .07, .055)), emis: 1.2, w: 0 }); } scene.add(bulbs.mesh('wall', mat(), { cast: false }));
  U.uLampP.value[0].set(XL + .8, 2.1, -4.7, 2.0); U.uLampC.value[0].set(3.2, 1.7, .7); U.uLampP.value[1].set(XR - .2, 1.95, -6.5, 1.9); U.uLampC.value[1].set(3.2, 1.7, .7);
  // sun shafts and dust in the air
  const shaftT = canvasTex(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.0)'); g.addColorStop(.2, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; const k = c.createLinearGradient(0, 0, w, 0); k.addColorStop(0, 'rgba(0,0,0,0)'); k.addColorStop(.5, 'rgba(0,0,0,1)'); k.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = k; c.fillRect(0, 0, w, h); });
  const shafts = [[1.6, -7.2, 1.5, .20], [.4, -9.2, 1.1, .16], [2.3, -4.8, 1.0, .13], [-.4, -14, 2.4, .20]].map(([x, z, w, op]) => { const m = new THREE.Mesh(quad, new THREE.MeshBasicMaterial({ map: shaftT, color: '#ffc27a', transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.position.set(x, 2.6, z); m.scale.set(w, 7.5, 1); m.rotation.z = -.72; m.renderOrder = 6; m.userData.op = op; scene.add(m); return m; });
  const dn = 70, dp = new Float32Array(dn * 3), dr = rng(9); for (let i = 0; i < dn; i++) { dp[i * 3] = (dr() - .5) * 6; dp[i * 3 + 1] = dr() * 3.6; dp[i * 3 + 2] = 2 - dr() * 10; } const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); const dust = new THREE.Points(dg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime }, vertexShader: 'uniform float uTime; varying float a; void main(){ vec3 p=position; p.x+=sin(uTime*.2+position.y*4.)*.25; p.y=mod(p.y+uTime*.03,3.6); a=.25+.75*fract(position.x*7.3); vec4 m=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=clamp(28./-m.z,1.5,9.)*(.5+a*.7); }', fragmentShader: 'varying float a; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(1.,.78,.48,smoothstep(.5,.1,d)*.42*a); }' })); dust.frustumCulled = false; scene.add(dust);
  // birds crossing the sky
  const fly = []; for (let i = 0; i < 5; i++) { const g = geo([0, 0, .17, -1.1, .25, -.22, 0, 0, -.15, 1.1, .25, -.22], [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], [0, 2, 1, 0, 3, 2]); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#5a4a62', side: THREE.DoubleSide })); m.userData.i = i; scene.add(m); fly.push(m); }
  return {
    compose(cam, a) { // two pictures, not one stretched
      if (a < 1) { const k = clamp((a - .46) / .54); cam.fov = lerp(50, 42, k); cam.position.set(lerp(.10, .25, k), 1.02, lerp(4.35, 4.9, k)); cam.lookAt(lerp(-.16, .0, k), lerp(1.52, 1.3, k), -2); }
      else { const k = clamp((a - 1) / 1.2); cam.fov = lerp(40, 30, k); cam.position.set(lerp(.3, .75, k), 1.12, lerp(4.9, 5.0, k)); cam.lookAt(lerp(.2, .72, k), lerp(1.2, 1.04, k), -2); }
      const dbg = q.get('cam'); if (dbg) { const n = dbg.split(',').map(Number); cam.position.set(n[0], n[1], n[2]); cam.lookAt(n[3], n[4], n[5]); if (n[6]) cam.fov = n[6]; }
    },
    tick(t, cam) { for (const m of G) m.userData.tick(t); glows.forEach((g, i) => { g.lookAt(cam.position); const f = .92 + .08 * Math.sin(t * 9 + i * 2) * Math.sin(t * 3.1 + i); g.material.opacity = .32 * f; U.uLampC.value[i].set(3.2 * f, 1.7 * f, .7 * f); }); shafts.forEach((s, i) => { s.material.opacity = s.userData.op * (.8 + .2 * Math.sin(t * .4 + i * 2)); }); fly.forEach((m, i) => { const u = (t * .022 + i * .018 + .30) % 1; m.position.set(-9 + u * 17 + (i % 2) * 1.6 - i * .5, 15.5 + Math.sin(i * 2.1) * .9 + Math.sin(t * .5 + i) * .2, -46 + u * 26 - i * 1.3); m.rotation.y = .62; m.scale.setScalar(.62); const p = m.geometry.attributes.position; const f = Math.sin(t * 7 + i * 1.3) * .5 + .15; p.setY(1, f); p.setY(3, f); p.needsUpdate = true; }); },
  };
}
const leafM = mat({ side: THREE.DoubleSide, def: { SHEER: '', SWAY: '' }, sway: [1.1, .03, 0, 0] });
