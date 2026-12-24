// What the three sketches share: the screen, the painted boards, the hand, the voice, and a record of what happened when.
import { THREE, Build, material, texture, U } from './kit.js';
import { backdrop, people } from './world.js';
import { vehicle } from './movers.js';
import { audio, sfx } from '../../engine/engine.js';
import { media } from '../../engine/media.js';
export { audio, sfx, THREE, Build, vehicle, people };
export const Q = new URLSearchParams(location.search), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mixN = (a, b, k) => a + (b - a) * k, smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); }, ease = (r, dt) => 1 - Math.exp(-r * dt);
export const wrap = a => { while (a > Math.PI) a -= 6.28319; while (a < -Math.PI) a += 6.28319; return a; }, wait = ms => new Promise(r => setTimeout(r, ms));
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const t0 = performance.now(), canvas = document.getElementById('c');

// ---- what happened when (read by play.mjs). Sketches: nothing is sent anywhere or written to the learner's record.
export const LOG = window.LOG = []; export const log = (what, o = {}) => LOG.push({ t: +(performance.now() / 1000).toFixed(2), what, ...o });

// ---- the painted sheet and the screen
export let A, solid, flat, scene, cam, gl_; let far, backs = [];
export function open() {
  A = paintAtlas(); const tex = texture(A); solid = material(tex); flat = material(tex, { flat: 1 }); far = material(tex, { flat: 1, far: 1 });
  gl_ = new THREE.WebGLRenderer({ canvas, context: canvas.getContext('webgl2', { alpha: false, antialias: true, depth: true, stencil: false, powerPreference: 'high-performance' }) }); gl_.outputColorSpace = 'srgb-linear';
  gl_.setClearColor(new THREE.Color().setRGB(...hex(lt(T.grey, .42)).map(v => v / 255)), 1); scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(60, 1, .3, 400); cam.rotation.order = 'YXZ'; U.bend.value.set(0, -.00026);
  const g0 = backdrop().mesh(far).geometry; for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(g0, far); m.frustumCulled = false; m.rotation.y = i * Math.PI / 2; m.renderOrder = -9 + i; scene.add(m); backs.push(m); } // the hills all round, so the road may turn
  const fit = () => { const w = innerWidth, h = innerHeight, tall = h > w; gl_.setPixelRatio(Math.min(2, devicePixelRatio || 1)); gl_.setSize(w, h, false); cam.aspect = w / h; cam.fov = tall ? 63 : 47; cam.updateProjectionMatrix(); }; addEventListener('resize', fit); fit();
}
export const geo = (b, m = solid) => b.mesh(m).geometry;
export function put(g, m, order = 0) { const x = new THREE.Mesh(g, m); x.frustumCulled = false; x.renderOrder = order; scene.add(x); return x; }
export const drop = (m, dispose) => { scene.remove(m); if (dispose) m.geometry.dispose(); };
export const tall = () => cam.aspect < 1;
/** Screen place and size, in CSS px, of a thing w wide at world point p. */
const V3 = new THREE.Vector3(); export function onScreen(x, y, z, w) { V3.set(x, y, z).applyMatrix4(cam.matrixWorldInverse); if (V3.z > -.5) return null; const px = w / -V3.z * innerHeight / 2 / Math.tan(cam.fov * Math.PI / 360); V3.applyMatrix4(cam.projectionMatrix); return { x: (V3.x + 1) / 2 * innerWidth, y: (1 - V3.y) / 2 * innerHeight, w: px }; }

// ---- boards: every person, animal and prop that moves is a flat painted board in one buffer, laid again each frame
const MAX = 130; let pb, sb, P_, U_, C_, S_, n = 0, k = 0; const Z = [0, 0, 0], SH8 = [[-.34, .1], [-.28, .42], [.1, .5], [.5, .4], [.68, .06], [.56, -.38], [.12, -.5], [-.26, -.4]], SHI = [0, 1, 2, 3, 0, 3, 4, 7, 7, 4, 5, 6];
export function boards(shadeMat = flat) {
  const b = new Build(), s = new Build(); for (let i = 0; i < MAX; i++) b.q(Z, Z, Z, Z, 'solid'); for (let i = 0; i < 60; i++) for (let j = 0; j < 3; j++) s.q(Z, Z, Z, Z, 'solid', dk(T.earth, .46));
  sb = put(geo(s, shadeMat), shadeMat, shadeMat === flat ? -1 : 0); pb = put(geo(b), solid, 1); P_ = pb.geometry.attributes.position; U_ = pb.geometry.attributes.uv; C_ = pb.geometry.attributes.color; S_ = sb.geometry.attributes.position; for (const a of [P_, U_, S_]) a.setUsage?.(35048);
}
/** o: w,h size; ax,ay where its foot is (fractions); yaw; rot leaning; fx mirrored; sy squash. */
export function board(cell, x, y, z, o) {
  if (n >= MAX) return; const K = CELLS[cell], w = o.w, h = (o.h ?? w * K.h / K.w) * (o.sy || 1), ax = o.ax ?? .5, ay = o.ay ?? 0, c = Math.cos(o.yaw || 0), s = Math.sin(o.yaw || 0), cr = Math.cos(o.rot || 0), sr = Math.sin(o.rot || 0), a = P_.array, u = U_.array; let i = n * 12, j = n * 8;
  for (const [U0, V0] of [[-ax * w, -ay * h], [(1 - ax) * w, -ay * h], [(1 - ax) * w, (1 - ay) * h], [-ax * w, (1 - ay) * h]]) { const p = U0 * cr - V0 * sr, q = U0 * sr + V0 * cr; a[i++] = x + p * c; a[i++] = y + q; a[i++] = z - p * s; }
  const l = o.fx ? K.u1 : K.u0, r = o.fx ? K.u0 : K.u1; u[j] = u[j + 6] = l; u[j + 2] = u[j + 4] = r; u[j + 1] = u[j + 3] = K.v1; u[j + 5] = u[j + 7] = K.v0; n++;
}
export function shade(x, y, z, w, d, yaw = 0) { if (k >= 60) return; const a = S_.array, c = Math.cos(yaw), s = Math.sin(yaw); let i = k * 36; for (const q of SHI) { const u = SH8[q][0] * w, v = SH8[q][1] * d; a[i++] = x + u * c + v * s; a[i++] = y; a[i++] = z - u * s + v * c; } k++; }
/** A person from the street's cast, turned most of the way toward us; walkers rock in steps. h: which way their road runs. */
export function person(p, x, y, z, h, t) {
  const K = CELLS[p.cell], f = wrap(Math.atan2(cam.position.x - x, cam.position.z - z) + h), yaw = -h + clamp(f * .8, -1.05, 1.05), st = Math.floor(t * 10) / 10, w = p.walk ? Math.sin(st * 7 + (p.ph || 0)) : 0;
  board(p.cell, x, y + (p.y || Math.abs(w) * .035) + (p.hop || 0), z, { w: K.mw, h: K.mh, ax: K.ax, ay: p.y ? 0 : K.ay / K.mh, yaw, rot: w * .032, fx: p.fx }); if (!p.noshadow) shade(x, y, z, K.mw * 1.35, .42, yaw);
}
export function flush() { P_.array.fill(0, n * 12); S_.array.fill(0, k * 36); P_.needsUpdate = U_.needsUpdate = S_.needsUpdate = true; n = k = 0; }

// ---- the hand: a finger anywhere on the road, or the arrow keys. u runs -1 (far left) to 1 (far right) and stays where it was left
export const hand = { u: 0, key: 0, down: false, moved: 0, onTap: null };
const steer = e => { hand.u = clamp((e.clientX / innerWidth - .5) * 2.7, -1, 1); hand.moved++; };
canvas.addEventListener('pointerdown', e => { hand.down = true; canvas.setPointerCapture?.(e.pointerId); steer(e); hand.onTap?.(e); }); canvas.addEventListener('pointermove', e => hand.down && steer(e)); for (const q of ['pointerup', 'pointercancel']) canvas.addEventListener(q, () => { hand.down = false; });
const KEY = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -1, ArrowUp: 1 }; addEventListener('keydown', e => { if (KEY[e.key]) { hand.key = KEY[e.key]; if (!e.repeat) hand.moved++; e.preventDefault(); } }); addEventListener('keyup', e => { if (KEY[e.key] === hand.key) hand.key = 0; });
export const handStep = dt => { if (hand.key) hand.u = clamp(hand.u + hand.key * 2.6 * dt, -1, 1); };

// ---- the voice, and the noise of the road (no pitch in it, so it never bends a word's tune)
export let words = {}; export const load = async () => { for (const w of (await (await fetch('../../content/content.json')).json()).words) { w.url = new URL(media('../../content/' + w.audio), location.href).href; w.image &&= media('../../content/' + w.image); for (const s of w.syllables) s.url = new URL(media('../../content/' + s.audio), location.href).href; words[w.id] = w; } };
export const voice = { on: 0, t: 0 }; const ear = document.getElementById('ear');
export async function say(url, why) { audio.stop(); const me = ++voice.t; voice.on = 1; ear?.classList.add('on'); log('say', { why }); await audio.play(url); if (me === voice.t) { voice.on = 0; ear?.classList.remove('on'); } return me === voice.t; }
export const speaking = b => { voice.on = b ? 1 : 0; ear?.classList.toggle('on', !!b); };
let rg_, rf_; export function road(v, hollow = 0) {
  const x = audio.ctx; if (!rg_) { const b = x.createBuffer(1, x.sampleRate * 2, x.sampleRate), d = b.getChannelData(0); let p = 0; for (let i = 0; i < d.length; i++) { p = p * .95 + (Math.random() * 2 - 1) * .14; d[i] = p; } const s = x.createBufferSource(); s.buffer = b; s.loop = true; rf_ = x.createBiquadFilter(); rf_.type = 'lowpass'; rg_ = x.createGain(); rg_.gain.value = 0; s.connect(rf_).connect(rg_).connect(audio.bus.sfx); s.start(); }
  rf_.frequency.setTargetAtTime(hollow > .3 ? 230 : 380 + v * 45, x.currentTime, .12); rg_.gain.setTargetAtTime(clamp(v / 14) * (voice.on ? .1 : .3) * (1 + hollow), x.currentTime, .1);
}

// ---- interface
const SVG = { play: '<svg viewBox="0 0 40 40"><path d="M7 4 35 20 8 37Z" fill="#ece4d0" stroke="#211c1b" stroke-width="4" stroke-linejoin="round"/></svg>', ear: '<svg viewBox="0 0 40 40" fill="none" stroke="#211c1b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 15h7l9-8v26l-9-8H5Z" fill="#a33a2a"/><path d="M27 14q5 6 0 12M32 9q9 11 0 22"/></svg>', home: '<svg viewBox="0 0 40 40" fill="none" stroke="#211c1b" stroke-width="4" stroke-linejoin="round"><path d="M9 20v15h22V20" fill="#dba02c"/><path d="M4 21 20 6l16 15Z" fill="#a33a2a"/></svg>' };
export function interface_({ onStart, replay }) {
  if (ear) { ear.innerHTML = SVG.ear; ear.onclick = () => { hand.moved++; replay?.(); }; } document.getElementById('home').innerHTML = SVG.home;
  const s = document.getElementById('start'); s.innerHTML = '<i>' + SVG.play + '</i>'; s.onclick = () => { audio.ctx.resume(); s.remove(); log('start'); onStart(); }; s.dataset.ready = 1;
}
/** A small picture cut from the sheet, for the row of what has been done. */
export function thumb(cells, ground) { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 92; x.fillStyle = ground || T.white; x.fillRect(0, 0, 92, 92); for (const [cell, a = 0, b = 0, w = 92, r = 0] of cells) { const [px, py, pw, ph] = CELLS[cell].px; x.save(); x.translate(a + w / 2, b + w / 2 * ph / pw); x.rotate(r); x.drawImage(A.canvas, px + 3, py + 3, pw - 6, ph - 6, -w / 2, -w / 2 * ph / pw, w, w * ph / pw); x.restore(); } document.getElementById('strip').append(c); return c; }
export const texBytes = () => A.levels.reduce((n, l) => n + l.data.byteLength, 0);
Object.assign(window, { HAND: hand, info: () => ({ calls: gl_.info.render.calls, tris: gl_.info.render.triangles, texMB: +(texBytes() / 1e6).toFixed(2), sheetScale: +A.k.toFixed(2), readyMs: Math.round(window.READY || 0) }) });
export function run(step, draw) {
  window.READY = performance.now() - 0; let last = 0; window.FR = []; window.CPU = [];
  const loop = t => { const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; const c0 = performance.now(); handStep(dt); if (dt) step(dt); draw(dt); flush(); gl_.render(scene, cam); CPU.push(performance.now() - c0); FR.push(t); if (FR.length > 3000) { FR.shift(); CPU.shift(); } requestAnimationFrame(loop); };
  requestAnimationFrame(loop); setTimeout(() => { window.DONE = 1; }, 300);
}
/** The camera behind something at x,z on height y, looking along heading h. */
export function look(x, y, z, h, o = {}) { const T_ = tall(), back = (T_ ? 8.2 : 6.8) + (o.back || 0), up = (T_ ? 3.1 : 2.6) + (o.up || 0); cam.position.set(x - Math.sin(h) * back, y + up, z + Math.cos(h) * back); cam.rotation.set(-(T_ ? .035 : .03) + (o.pitch || 0), -h + (o.yaw || 0), o.roll || 0); cam.updateMatrixWorld(); for (const m of backs) m.position.set(cam.position.x, y * .5 - 5, cam.position.z); }
