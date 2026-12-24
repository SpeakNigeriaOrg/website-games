// What the three actor pages share: the renderer (which gives up sharpness before it gives up frames), an actor (a rig
// plus the little signs some actions carry: Zs, notes, drops), and a sitting room in a flat, all made in code.
import { T, model, shadow, TAU } from '../engine/lowpoly.js';
import { makeRig, CAST, mouthFrom } from '../engine/rig.js';
import { ACTIONS, LIST } from './actions.js';
export { T, model, shadow, CAST, ACTIONS, LIST };
export const BY = Object.fromEntries(LIST.map((a) => [a.id, a]));
export const calm = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function makeGL(canvas, { fixed = false } = {}) {
  let gl; try { gl = new T.WebGLRenderer({ canvas, antialias: true }); } catch (e) { location.replace('../'); throw e; } // no WebGL: back to the games, as the other 3D games do
  const S = { gl, ratio: fixed ? 1 : Math.min(2, devicePixelRatio || 1), W: 1, H: 1, late: 0, n: 0, frames: 0, ms: 0 };
  S.fit = () => { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; S.W = w; S.H = h; gl.setPixelRatio(S.ratio); gl.setSize(w, h, false); };
  /** Call once a frame with the frame's real length: when more than half of the last 40 frames were late, the picture gets softer. */
  S.pace = (dt) => { S.frames++; if (dt < 1) S.ms += dt * 1000; else S.frames--; // a frame over a second long is a hidden tab, not a slow phone
    if (fixed) return; S.late += dt > 0.0205 ? 1 : 0; if (++S.n >= 40) { if (S.late > 20 && S.ratio > 0.6) { S.ratio = Math.max(0.6, S.ratio * 0.8); S.fit(); S.onFit?.(); } S.late = S.n = 0; } };
  return S;
}

const glyph = (draw) => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t; };
let TEX; const tex = () => TEX ??= {
  z: glyph((g) => { g.font = '900 54px sans-serif'; g.lineWidth = 8; g.strokeStyle = '#fff'; g.strokeText('Z', 32, 34); g.fillStyle = '#3d4fa8'; g.fillText('Z', 32, 34); }),
  note: glyph((g) => { g.fillStyle = '#e4412e'; g.strokeStyle = '#fff'; g.lineWidth = 5; for (const f of ['stroke', 'fill']) { g.beginPath(); g.ellipse(22, 46, 12, 9, -0.4, 0, TAU); g[f](); g.beginPath(); g.rect(30, 8, 6, 38); g[f](); g.beginPath(); g.moveTo(30, 8); g.lineTo(54, 16); g.lineTo(54, 28); g.lineTo(36, 22); g.closePath(); g[f](); } }),
  drop: glyph((g) => { g.fillStyle = '#5cc8ff'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(32, 8); g.bezierCurveTo(52, 34, 50, 56, 32, 56); g.bezierCurveTo(14, 56, 12, 34, 32, 8); g.stroke(); g.fill(); }),
};
const FX = { z: { every: 0.9, life: 2.2, from: [-0.1, 0.55, 0.1], go: [-0.22, 0.42, 0], size: 0.2, grow: 1.2 }, note: { every: 0.55, life: 1.8, from: [0.22, 0.5, 0.2], go: [0.25, 0.5, 0], size: 0.2, grow: 0.3, sway: 0.1 }, drop: { every: 0.16, life: 0.5, from: [0, -0.02, 0.36], go: [0, -0.5, 0], size: 0.07, grow: 0, spread: 0.1 } };

/** A character on a stage: `act(id)` starts an action (blended), `update(dt)` moves it. `signs: false` leaves out the
 * Zs, notes and drops, to test what the body alone can say. */
export function makeActor(scene, look = CAST.child, { signs = true, seed = 0 } = {}) {
  const rig = makeRig({ ...look, seed }), bits = [], sh = shadow(0.34 * rig.opts.size, 0.26 * rig.opts.size), v = new T.Vector3(); rig.calm = calm(); // reduced motion: the acting stays (it is the content), the idle breathing and camera moves go
  scene.add(rig.root, sh);
  const A = { rig, id: 'idle', at: [0, 0, 0], turn: 0, t: 0, due: 0, n: seed * 7, voice: null, voiceT: 0, signs,
    place(x, z, turn = A.turn) { A.at = [x, 0, z]; A.turn = turn; rig.root.position.set(x, 0, z); rig.root.rotation.y = turn; sh.position.set(x, 0.02, z); },
    act(id, o = {}) { if (id === A.id && !o.again) return; if (id !== A.id) A.quiet(); A.id = id; A.t = 0; A.due = 0.3; rig.clip = null; rig.play(ACTIONS[id], { fade: o.fade ?? (BY[id]?.floor ? 0.4 : 0.22), at: o.at ?? 0, speed: o.speed ?? 1 }); },
    /** The mouth follows a word: `word` is the kit entry, `buf` its decoded clip if there are no syllable timings. */
    speak(word, buf) { A.voice = mouthFrom(word, buf); A.voiceT = 0; A.voiceEnd = (word?.durationS ?? buf?.duration ?? 1) + 0.1; },
    update(dt) {
      A.t += dt; if (A.voice) { A.voiceT += dt; rig.say = A.voice(A.voiceT); if (A.voiceT > A.voiceEnd) { A.voice = null; rig.say = 0; } }
      rig.update(dt);
      const V = rig.V, k = rig.opts.size; sh.position.set(A.at[0] + V[0] * k, 0.02, A.at[2] + V[2] * k); sh.scale.set(0.34 * k * (1.25 - 0.4 * Math.min(1, 1 + V[1])) * (Math.abs(V[5]) + Math.abs(V[3]) > 1 ? 2.2 : 1), 0.26 * k, 1);
      const f = A.signs && FX[ACTIONS[A.id]?.fx];
      if (f && (A.due -= dt) <= 0) { A.due = f.every; const s = bits.find((b) => b.k >= 1) ?? (() => { const m = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthTest: false, fog: false })); m.renderOrder = 5; scene.add(m); const b = { m, k: 1 }; bits.push(b); return b; })();
        s.m.material.map = tex()[ACTIONS[A.id].fx]; s.f = f; s.k = 0; s.j = A.n++; rig.head.getWorldPosition(v); const j = Math.sin(s.j * 12.9898) * (f.spread ?? 0);
        s.at = f === FX.drop ? [A.at[0] + j, 0.62 * k, A.at[2] + 0.36 * k + j * 0.5] : [v.x + f.from[0] * k, v.y + f.from[1] * k * 0.5, v.z + f.from[2]]; }
      for (const b of bits) { if (b.k >= 1) { b.m.visible = false; continue; } b.k += dt / b.f.life; const u = b.k, g = b.f, kk = rig.opts.size; b.m.visible = true; b.m.position.set(b.at[0] + g.go[0] * u * kk + Math.sin(u * 9 + b.j) * (g.sway ?? 0), b.at[1] + g.go[1] * u * kk, b.at[2]); b.m.scale.setScalar(g.size * kk * (1 + g.grow * u)); b.m.material.opacity = Math.min(1, 4 * u) * Math.min(1, 3 * (1 - u)); }
    },
    quiet() { for (const b of bits) { b.k = 1; b.m.visible = false; } },
  };
  A.place(0, 0); return A;
}

export function lights(scene, sky = '#ffe9c9') { scene.add(new T.HemisphereLight('#ffffff', '#b98a5e', 2.3)); const sun = new T.DirectionalLight('#fff0cf', 2.1); sun.position.set(-3, 7, 6); scene.add(sun); scene.background = new T.Color(sky); }

/** A sitting room in a flat: tiled floor, a window on the city, a sofa, a television, a standing fan, a socket. */
export function flat() {
  const p = [['box', '#d9c7a8', [0, -0.1, 2], [16, 0.2, 14]], ['box', '#f6e3c2', [0, 3, -2.4], [16, 6.4, 0.2]], ['box', '#e4572e', [0, 0.12, -2.28], [16, 0.24, 0.06]], ['box', '#f0d2a4', [0, 5.9, -2.25], [16, 0.5, 0.1]]];
  for (let x = -6; x <= 6; x++) for (let z = -2; z <= 6; z++) if ((x + z) & 1) p.push(['box', '#cdb991', [x * 1.1, 0.004, z * 1.1 + 0.3], [1.09, 0.01, 1.09]]);
  // the window: sky, blocks of flats with lit windows, a mast and a water tank
  p.push(['box', '#fff', [-1.35, 2.35, -2.3], [2.3, 1.7, 0.08]], ['box', '#9fd3f0', [-1.35, 2.35, -2.27], [2.1, 1.5, 0.06]]);
  [[-2.15, 0.9, '#c8a27a'], [-1.7, 0.55, '#7c8fa3'], [-1.2, 1.05, '#e0b58a'], [-0.62, 0.7, '#a8482c']].forEach(([x, h, c], i) => { p.push(['box', c, [x, 1.6 + h / 2, -2.24], [0.42, h, 0.03]]); for (let j = 0; j < Math.floor(h / 0.22); j++) for (const dx of [-0.1, 0.1]) p.push(['box', (i + j) % 3 ? '#ffe9a0' : '#53606e', [x + dx, 1.72 + j * 0.2, -2.22], [0.09, 0.09, 0.02]]); });
  p.push(['box', '#53606e', [-1.47, 2.6, -2.24], [0.025, 0.9, 0.02]], ['box', '#e4412e', [-1.47, 3.02, -2.23], [0.06, 0.06, 0.02]], ['cyl', '#20242c', [-0.62, 2.4, -2.23], [0.13, 0.16, 0.02]], ['box', '#fff', [-1.35, 2.35, -2.22], [0.05, 1.5, 0.03]], ['box', '#fff', [-1.35, 2.35, -2.22], [2.1, 0.05, 0.03]]);
  for (const s of [-1, 1]) p.push(['box', '#3d4fa8', [-1.35 + s * 1.22, 2.3, -2.18], [0.3, 1.95, 0.06]], ['gem', '#f3f1ea', [-1.35 + s * 1.22, 2.7, -2.14], [0.08, 0.08, 0.02]], ['gem', '#f3f1ea', [-1.35 + s * 1.22, 2.0, -2.14], [0.08, 0.08, 0.02]]);
  // sofa with cushions, television on the wall, fan, socket, a framed photo
  p.push(['box', '#2f7d5b', [1.75, 0.38, -1.75], [2.1, 0.4, 0.85]], ['box', '#256648', [1.75, 0.85, -2.1], [2.1, 0.75, 0.22]], ['box', '#256648', [0.62, 0.55, -1.75], [0.2, 0.7, 0.85]], ['box', '#256648', [2.88, 0.55, -1.75], [0.2, 0.7, 0.85]], ['box', '#f7c21c', [1.1, 0.78, -1.82], [0.45, 0.42, 0.14], [-0.25, 0, 0.1]], ['box', '#e4572e', [2.4, 0.78, -1.82], [0.45, 0.42, 0.14], [-0.25, 0, -0.1]]);
  p.push(['box', '#20242c', [1.75, 2.45, -2.28], [1.5, 0.86, 0.06]], ['box', '#3d5a80', [1.75, 2.45, -2.24], [1.38, 0.74, 0.02]], ['box', '#98c1d9', [1.5, 2.36, -2.22], [0.5, 0.36, 0.02]], ['ball', '#f7c21c', [2.1, 2.6, -2.22], [0.13, 0.13, 0.01]]);
  p.push(['cyl', '#3a4356', [-3.0, 0.05, -1.5], [0.32, 0.1, 0.32]], ['cyl', '#cfd6e2', [-3.0, 0.75, -1.5], [0.04, 1.4, 0.04]], ['ring', '#cfd6e2', [-3.0, 1.6, -1.42], [0.34, 0.34, 0.2]], ['ball', '#3a4356', [-3.0, 1.6, -1.45], [0.1, 0.1, 0.12]], ...[0, 1, 2].map((i) => ['box', '#7fb0dd', [-3.0 + Math.cos(i * 2.09) * 0.16, 1.6 + Math.sin(i * 2.09) * 0.16, -1.4], [0.3, 0.1, 0.02], [0, 0, i * 2.09]]));
  p.push(['box', '#fff', [3.3, 0.6, -2.28], [0.16, 0.16, 0.04]], ['box', '#7a4a2a', [0.1, 3.3, -2.28], [0.6, 0.48, 0.05]], ['box', '#ffe9c9', [0.1, 3.3, -2.25], [0.5, 0.38, 0.02]], ['ball', '#8a5636', [0.0, 3.3, -2.24], [0.08, 0.1, 0.01]], ['ball', '#6b3f27', [0.2, 3.27, -2.24], [0.07, 0.09, 0.01]]);
  // rug with an adire-like grid of squares
  p.push(['box', '#1f2a6b', [0, 0.012, 0.9], [3.6, 0.02, 2.3]]); for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) p.push([(i + j) & 1 ? 'gem' : 'box', '#f3f1ea', [i * 0.48, 0.026, 0.9 + j * 0.44], (i + j) & 1 ? [0.1, 0.004, 0.1] : [0.16, 0.006, 0.03]]);
  return model(...p);
}

/** Decoded clips for the words that have no syllable timings, so the mouth can follow their loudness. */
const decoded = new Map();
export const clipOf = (ctx, url) => { if (!decoded.has(url)) decoded.set(url, fetch(url).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).catch(() => null)); return decoded.get(url); };
