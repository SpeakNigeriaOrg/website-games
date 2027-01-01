// The yard, the big child in it, and the small figures on the cards. One renderer draws everything: the yard over the whole screen, then each card's figure inside that card's frame.
import { T, model, makeGL, makeActor, lights, CAST } from '../actor/stage.js';
import { MOVES } from './clips.js';
import { reducedMotion } from '../engine/engine.js';
const calm = reducedMotion(), v = new T.Vector3(), lerp = (a, b, u) => a + (b - a) * u, TAN = Math.tan(Math.PI / 12);

function yard() {
  const p = [['box', '#efc58c', [0, -0.1, 2], [40, 0.2, 24]], ['cyl', '#f8dcab', [0, 0.004, 0.1], [1.9, 0.01, 1.25]]];
  p.push(['box', '#79c7b9', [0, 0.65, -3.4], [30, 1.3, 0.2]], ['box', '#fff3da', [0, 1.34, -3.4], [30, 0.12, 0.3]]); for (let x = -12; x <= 12; x += 2.4) p.push(['box', '#63b3a5', [x, 0.65, -3.27], [0.24, 1.3, 0.12]]);
  // the house over the wall, the mango tree, the washing line
  p.push(['box', '#ffe1a8', [2.7, 1.5, -5.6], [3.9, 3, 2]], ['box', '#c8553d', [2.7, 3.1, -5.5], [4.6, 0.3, 2.9], [0.14, 0, 0]], ['box', '#3f6fb5', [1.65, 2.15, -4.57], [0.85, 0.75, 0.06]], ['box', '#3f6fb5', [3.6, 2.15, -4.57], [0.85, 0.75, 0.06]], ['box', '#fff', [1.65, 2.15, -4.53], [0.06, 0.75, 0.04]], ['box', '#fff', [3.6, 2.15, -4.53], [0.06, 0.75, 0.04]]);
  p.push(['cyl', '#8a5a36', [-1.9, 1.2, -4.3], [0.2, 2.6, 0.2]], ['blob', '#4f9d4a', [-1.9, 3, -4.3], [1.5, 1.0, 1.1]], ['blob', '#62b356', [-2.8, 2.6, -4.1], [0.95, 0.75, 0.8]], ['blob', '#62b356', [-1.0, 2.55, -4.1], [0.8, 0.6, 0.8]]); for (const [x, y] of [[-2.7, 2.1], [-1.9, 2.15], [-1.1, 2.15], [-1.4, 2.7], [-0.7, 2.45], [-2.4, 2.9]]) p.push(['blob', '#ffae2b', [x, y, -3.25], [0.11, 0.14, 0.11]]);
  for (const [x, c] of [[-1.15, '#d9673f'], [1.5, '#d9673f'], [-5, '#8f6bb8'], [5.4, '#8f6bb8']]) p.push(['bowl', c, [x, 0.2, -2.75], [0.28, 0.4, 0.28]], ['blob', '#4f9d4a', [x, 0.62, -2.75], [0.34, 0.3, 0.3]], ['gem', '#ff6f91', [x + 0.14, 0.76, -2.5], 0.08], ['gem', '#ff6f91', [x - 0.15, 0.66, -2.48], 0.08]);
  for (const [x, y, s] of [[-5, 6.4, 1], [1.2, 7.2, 1.2], [6.5, 6, 0.9]]) p.push(['blob', '#fff', [x, y, -12], [1.3 * s, 0.5 * s, 0.3]], ['blob', '#fff', [x + 0.9 * s, y - 0.12, -12], [0.9 * s, 0.38 * s, 0.3]]);
  return model(...p);
}

/** A laughing face, over the plain one: eyes squeezed into arches, a wide open grin with teeth. */
function grin(a) { const g = model(['ball', '#3a1410', [0, 0.12, 0.2], [0.1, 0.07, 0.036]], ['box', '#fff', [0, 0.158, 0.222], [0.125, 0.024, 0.024]], ['ball', '#e0607a', [0, 0.085, 0.215], [0.055, 0.026, 0.026]], ...[-1, 1].map((s) => ['smile', '#20140c', [s * 0.09, 0.252, 0.232], [0.045, 0.04, 0.05]])); g.visible = false; a.rig.head.add(g); a.grin = g; return a; }

export function makeStage(canvas) {
  const S = makeGL(canvas), gl = S.gl, scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.5, 80), mini = new T.Scene(), mcam = new T.PerspectiveCamera(22, 1, 0.5, 40);
  lights(scene, '#a9dcf2'); lights(mini, '#bfe8f7'); scene.add(yard()); mini.add(model(['cyl', '#f3cf97', [0, -0.05, 0], [3.2, 0.1, 2.2]]));
  const child = grin(makeActor(scene, CAST.child, { seed: 1 })), figs = [0, 1, 2].map((i) => { const g = new T.Group(); mini.add(g); const a = grin(makeActor(g, CAST.child, { seed: 3 + i })); g.visible = false; return { g, a, act: null, el: null }; });

  // ---- bits that fly: dust, and sparks from clapping
  const bits = Array.from({ length: 26 }, (_, i) => { const m = model([i < 18 ? 'blob' : 'gem', i < 18 ? '#fff0d2' : '#ffd23f', [0, 0, 0], 1]); m.visible = false; scene.add(m); return { m, k: 1, spark: i >= 18 }; });
  const fly = (spark, n, x, y, z, far) => { if (calm) return; for (const b of bits) { if (!n) break; if (b.k < 1 || b.spark !== spark) continue; n--; const a = Math.random() * 6.28; b.k = 0; b.at = [x, y, z]; b.v = spark ? [Math.cos(a) * far, Math.sin(a) * far, 0.3] : [Math.cos(a) * far, 0.5 + Math.random() * 0.5, Math.sin(a) * far * 0.6]; b.s = spark ? 0.045 : 0.035 + Math.random() * 0.035; } };
  const dust = (n, far = 0.8) => fly(false, n, B.x, 0.05, 0.1, far);

  // ---- the big child
  const B = { x: 0, turn: 0, act: 'idle', t: 0, dir: 1, lap: false, home: 0, s: 1, sv: 0, pull: 0, look: [0, 0], py: 0, beat: 0, stay: false, on: null };
  function pose(a, id, at) { const m = MOVES[id], c = a !== child && m.small || m.clip; a.grin.visible = id === 'laugh'; a.quiet(); a.id = m.fx ?? 'idle'; a.t = 0; a.due = 0.1; a.rig.clip = null; a.rig.play(c, { fade: at !== undefined ? 0 : m.fade ?? 0.1, at: at ?? m.at ?? 0 }); }
  /** What the child does now. dir: which way to run; lap: off one side and back in from the other. */
  function act(id, { dir = 1, lap = false } = {}) { Object.assign(B, { act: id, t: 0, dir, lap: lap && !calm, lapped: false, py: 0, beat: 0 }); if (id !== 'run') B.x = Math.max(-room(), Math.min(room(), B.x)); pose(child, id); if (id !== 'ask' && id !== 'idle') B.sv += id === 'jump' ? -3 : -1.8; if (id === 'sit' || id === 'sleep') dust(5, 0.7); }
  const half = () => S.W / 2 / px(), room = () => (full() ? Math.max(0, half() - 1) : 0), full = () => R.to.cx === S.W / 2;
  const poke = () => { B.sv -= 2.6; };

  // ---- the camera: the child's box (metres) is kept inside a part of the screen (pixels), which slides when the cards come and go
  const R = { cx: 1, cy: 1, p: 100, to: { cx: 1, cy: 1, p: 100 } }, px = () => R.p, BOX = [1.85, 2.15];
  function region(r, now = false) { R.to = { cx: r.x + r.w / 2, cy: r.y + r.h / 2, p: Math.min(r.w / BOX[0], r.h / BOX[1], 300) }; if (now) Object.assign(R, R.to); }
  function aim(t) { const d = S.H / (2 * TAN * R.p), b = calm ? 0 : Math.sin(t * 0.55) * 0.05, y = BOX[1] / 2 - 0.05; cam.aspect = S.W / S.H; cam.position.set(b * d * 0.35, y + d * 0.2 + (calm ? 0 : Math.sin(t * 0.8) * 0.02), d * 0.98); cam.lookAt(0, y, 0); cam.setViewOffset(S.W, S.H, S.W / 2 - R.cx, S.H / 2 - R.cy, S.W, S.H); cam.updateMatrixWorld(); }
  const spot = (x, y, z) => { v.set(x, y, z).project(cam); return [(v.x + 1) / 2 * S.W, (1 - v.y) / 2 * S.H]; }, of = (o, up = 0) => { o.getWorldPosition(v); return spot(v.x, v.y + up, v.z); };
  const parts = () => ({ head: of(child.rig.head, 0.2), belly: of(child.rig.torso, 0.14), handL: of(child.rig.hands.L), handR: of(child.rig.hands.R), feet: spot(B.x, 0.08, 0.1) });

  function child3(dt) {
    B.t += dt; const m = MOVES[B.act], k = Math.min(1, dt * 14);
    if (B.act === 'run') { const sp = B.lap ? Math.max(3, (2 * half() + 1.2) / 1.2) : 0; B.x += B.dir * sp * dt; const edge = half() + 0.6; if (B.lap && !B.lapped && B.x * B.dir > edge) { B.x = -B.dir * edge; B.lapped = true; } if (B.lapped && (B.x - B.home) * B.dir >= 0) { B.x = B.home; B.lap = B.lapped = false; B.on?.('home'); } if ((B.beat += dt) > 0.2) { B.beat = 0; fly(false, 2, B.x - B.dir * 0.2, 0.05, 0.1, 0.35); B.on?.('step'); } }
    else if (!full()) B.x = lerp(B.x, 0, k * 0.5);
    if (B.act === 'clap') { const b = Math.floor((child.rig.t + 0.24) / 0.4); if (b !== B.beat) { B.beat = b; const [x, y] = [B.x + 0.04, 0.99]; fly(true, 3, x, y, 0.35, 1.3); B.sv += 0.7; B.on?.('clap'); } }
    if (B.act === 'laugh' && !calm) B.sv += Math.sin(B.t * 24) * 9 * dt;
    B.turn = lerp(B.turn, B.act === 'run' ? B.dir * 1.15 : m.turn, k); B.off = lerp(B.off ?? 0, B.act === 'sleep' ? -0.08 : 0, k); child.place(B.x + B.off, 0, B.turn); child.update(dt);
    const py = child.rig.V[1]; if (B.act === 'jump') { if (B.py > 0.05 && py <= 0.05) { dust(9, 1.1); B.sv -= 5; B.on?.('land'); } B.py = py; }
    B.sv += ((1 + B.pull - B.s) * 260 - B.sv * 15) * dt; B.s = Math.max(0.7, Math.min(1.35, B.s + B.sv * dt)); const s = calm ? 1 : B.s, w = 1 / Math.sqrt(s); child.rig.root.scale.set(w, s, w);
    if (B.act === 'idle' || B.act === 'ask') { child.rig.head.rotation.y += B.look[0]; child.rig.head.rotation.x += B.look[1]; }
  }

  // ---- the small figures
  function setFig(i, act, el, at) { const f = figs[i]; f.el = el; if (!act) { f.act = null; f.g.visible = false; return; } f.act = act; pose(f.a, act, at); f.a.place(0, 0, MOVES[act].turn); }
  function frameFig(f, w, h) { const m = MOVES[f.act], [bw, bh, cy] = m.box, d = Math.max(bh / h, bw / w) * h / (2 * Math.tan(Math.PI * 11 / 180)) * 1.06 + 0.3; mcam.aspect = w / h; mcam.updateProjectionMatrix(); const up = m.high ?? 0.16; mcam.position.set(0, cy + d * up, d * Math.sqrt(1 - up * up)); mcam.lookAt(0, cy, 0); }
  function drawFig(f, x, y, w, h) { for (const o of figs) o.g.visible = o === f; frameFig(f, w, h); gl.setViewport(x, S.H - y - h, w, h); gl.setScissor(x, S.H - y - h, w, h); gl.render(mini, mcam); }
  /** A still picture of each action, for the strip and the last card. */
  function stills(acts, size = 168) { const out = {}, cv = document.createElement('canvas'), g = cv.getContext('2d'), k = S.ratio; cv.width = cv.height = size; gl.setScissorTest(true); for (const a of acts) { setFig(0, a, null, MOVES[a].still); figs[0].a.update(0.0001); if (MOVES[a].fx) for (let i = 0; i < 10; i++) { figs[0].a.t += 0.15; const t = figs[0].a.rig.speed; figs[0].a.rig.speed = 0; figs[0].a.update(0.15); figs[0].a.rig.speed = t; } drawFig(figs[0], 0, 0, size, size); g.drawImage(canvas, 0, 0, size * k, size * k, 0, 0, size, size); out[a] = cv.toDataURL('image/jpeg', 0.85); } gl.setScissorTest(false); setFig(0, null); return out; }

  function draw(dt, t) {
    const k = calm ? 1 : 1 - Math.exp(-dt * 9); R.cx = lerp(R.cx, R.to.cx, k); R.cy = lerp(R.cy, R.to.cy, k); R.p = lerp(R.p, R.to.p, k); child3(dt); aim(t);
    for (const b of bits) { if (b.k >= 1) { b.m.visible = false; continue; } b.k += dt / (b.spark ? 0.35 : 0.55); const u = b.k; b.m.visible = true; b.m.position.set(b.at[0] + b.v[0] * u * 0.5, b.at[1] + b.v[1] * u * 0.45, b.at[2] + b.v[2] * u * 0.5); b.m.scale.setScalar(Math.max(0.001, b.s * (b.spark ? 1 - u : Math.sin(Math.PI * Math.min(1, u + 0.25))))); }
    gl.setViewport(0, 0, S.W, S.H); gl.setScissorTest(false); gl.render(scene, cam); gl.setScissorTest(true);
    for (const f of figs) { if (!f.act || !f.el) continue; f.a.update(dt); const r = f.el.getBoundingClientRect(), b = 5; if (r.top >= S.H || r.width < 20) continue; drawFig(f, r.left + b, r.top + b, r.width - 2 * b, r.height - 2 * b); }
    gl.setScissorTest(false);
  }
  return { S, B, act, poke, region, parts, spot, px, half, setFig, stills, draw, dust, fit: () => S.fit(), child, figs };
}
