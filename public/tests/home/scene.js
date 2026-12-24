// The room as a stage: where things are, picking them up by finger, and the people who ask.
import { T, model, shadow, ghostPaint } from '../engine/lowpoly.js';
import { THINGS, PEOPLE, spreads, room, door as makeDoor, fan as makeFan } from './things.js';
const FLOOR = [[-2.75, 3.7], [-1.0, 3.35], [0.75, 3.75], [1.75, 2.9], [-2.2, 2.55], [0.6, 2.3]], TABLE = [[1.35, -2.15], [2.25, -2.15], [3.15, -2.15], [1.75, -1.25], [2.75, -1.25]];
export const ON_TABLE = new Set(['nuts', 'popcorn', 'garri', 'meat', 'fish', 'bread', 'beans', 'cup']), LEAF = [3.15, 1.55, 3.6];
export const PLACES = { gran: [-3.1, 1.2, 0.75], gramps: [3.05, 1.2, 0.95], tot: [0.95, 0.7, 0.2], pot: [-0.75, 0.9, 1.0], bed: [-2.0, 0.8, -2.8], table: [2.25, 1.1, -1.6], door: [0.35, 1.6, -4.1], fan: [3.35, 1.75, -3.0] };
const mix = (a, b, k) => a + (b - a) * k, ease = (k) => k * k * (3 - 2 * k);

export function createScene(canvas) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true }), scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, 1, 80); scene.background = new T.Color('#f2b880');
  scene.add(new T.HemisphereLight('#fff6e6', '#b98a68', 2.5)); const sun = new T.DirectionalLight('#fff0cf', 2.0); sun.position.set(-4, 9, 7); scene.add(sun); scene.add(room());
  const door = makeDoor(); door.position.set(0.35, 0, -4.2); scene.add(door); const [fanBody, blades] = makeFan(); fanBody.position.set(3.35, 0, -3.2); scene.add(fanBody); blades.position.set(3.35, 1.85, -3.08); scene.add(blades);
  for (const [x, z, a, b] of [[-3.1, 0.8, 1.05, 0.9], [3.05, 1, 1.05, 0.9], [0.95, 0.25, 0.55, 0.5], [-0.75, 1, 0.9, 0.85], [2.25, -1.6, 1.5, 1.1], [3.15, 3.55, 0.65, 0.6], [-2.15, -2.75, 1.8, 1.25], [3.35, -3.15, 0.55, 0.5]]) { const s = shadow(a, b); s.position.set(x, 0.055, z); scene.add(s); }
  const people = {}; for (const [n, x, z, turn, neck] of [['gran', -3.1, 0.6, 0.5, 1.8], ['gramps', 3.05, 0.8, -0.5, 1.72], ['tot', 0.95, 0.1, -0.1, 0.78]]) { const [body, head] = PEOPLE[n](), g = new T.Group(); g.add(body, head); head.position.y = neck; g.position.set(x, 0, z); g.rotation.y = turn; scene.add(g); people[n] = { g, head, neck, turn, say: 0, joy: 0, look: 0 }; }
  const cloths = { pot: spreads.pot(), bed: spreads.bed() }; cloths.pot.position.set(-0.75, 0.9, 1.0); cloths.bed.position.set(-2.3, 0.78, -2.9); for (const c of Object.values(cloths)) { c.visible = false; scene.add(c); }
  // whoever is talking: rings of sound; the place under the finger: a glowing ring
  const waves = [0, 1, 2].map(() => { const m = new T.Mesh(new T.TorusGeometry(1, 0.045, 5, 28), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); scene.add(m); return m; });
  const aim = new T.Mesh(new T.TorusGeometry(1, 0.07, 6, 30), new T.MeshBasicMaterial({ color: '#fff3a0', transparent: true, opacity: 0.95, depthTest: false })); aim.rotation.x = -Math.PI / 2; aim.visible = false; aim.renderOrder = 5; scene.add(aim);
  const mark = aim.clone(); mark.material = aim.material.clone(); mark.material.color.set('#ffffff'); scene.add(mark);
  const sparks = [], sm = new T.InstancedMesh(new T.IcosahedronGeometry(0.09, 0), new T.MeshBasicMaterial(), 70); sm.frustumCulled = false; scene.add(sm); for (let i = 0; i < 70; i++) sm.setColorAt(i, new T.Color(['#ffd45c', '#ff7f66', '#ffffff', '#7df0c8'][i % 4])); let sparkAt = 0;
  const things = new Map(); let W = 1, H = 1, time = 0, spin = 2.5, spinTo = 2.5, doorHit = 0, speaker = null, ratio = Math.min(2, devicePixelRatio || 1), slow = 0;
  const ray = new T.Raycaster(), v = new T.Vector3(), m4 = new T.Matrix4(), lift = new T.Plane(new T.Vector3(0, 1, 0), -1.25);
  const fit = () => { // stand back until the whole room is in the picture
    W = innerWidth; H = innerHeight; gl.setPixelRatio(ratio); gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); const tall = Math.min(1, Math.max(0, (H / W - 0.6) / 1.2)), dir = new T.Vector3(0, mix(0.62, 1.25, tall), 1).normalize(), look = new T.Vector3(0, mix(1.1, 0.4, tall), mix(0.1, -0.3, tall));
    for (let d = 8; d < 40; d += 0.25) { cam.position.copy(look).addScaledVector(dir, d); cam.lookAt(look); cam.updateMatrixWorld(); if ([[-3.95, 0, 3.9], [3.8, 0, 3.9], [-4.05, 1, 0.6], [4.0, 1, 0.8], [-2, 3.2, -4.2], [3, 1, -2.6], [0, 0, 4.4]].every((p) => { v.set(...p).project(cam); return Math.abs(v.x) < 0.985 && Math.abs(v.y) < 0.93; })) break; }
  };
  const screen = (p) => { v.set(...p).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
  const api = {
    people, things, get W() { return W; }, get H() { return H; }, resize: fit, screen,
    /** Lays out this round's things: food on the table, the leaf on its plant, the rest on the floor. */
    set(names) { for (const t of things.values()) { scene.remove(t.mesh, t.shade); t.mesh.geometry.dispose(); } things.clear(); let f = 0, b = 0;
      for (const n of names) { const home = n === 'leaf' ? LEAF : ON_TABLE.has(n) ? [TABLE[b % 5][0], 1.09, TABLE[b++ % 5][1]] : [FLOOR[f % 6][0], 0.05, FLOOR[f % 6][1] + (H > W * 1.4 ? 0.35 + (f % 2) * 0.95 : 0)], mesh = (home[1] === 0.05 && f++, THINGS[n]()), shade = shadow(n === 'mat' ? 0.95 : 0.6, 0.42); if (n === 'mat') mesh.rotation.y = 0.35; if (n === 'spoon' || n === 'key') mesh.rotation.y = -0.5; mesh.userData.ry = mesh.rotation.y; scene.add(mesh, shade); things.set(n, { n, home, mesh, shade, at: [...home], held: false, gone: false, pop: 1, size: n === 'leaf' ? 0.9 : ON_TABLE.has(n) ? 0.82 : 1.08, path: null, wob: 0 }); } },
    pick(x, y) { let best = null, bd = Math.max(42, Math.min(W, H) * 0.105); for (const t of things.values()) if (!t.gone && (!t.path || t.path.free)) { const [sx, sy] = screen([t.at[0], t.at[1] + 0.25, t.at[2]]), d = Math.hypot(sx - x, sy - y); if (d < bd) { bd = d; best = t; } } if (best) for (const n of ['door', 'fan']) { const [sx, sy] = screen(PLACES[n]); if (Math.hypot(sx - x, sy - y) < bd) return null; } return best; }, // the door and the fan win when the finger is nearer to them
    /** A fixed thing or a person under the finger. */
    placeAt(x, y, names = Object.keys(PLACES)) { let best = null, bd = 1; for (const n of names) { const [sx, sy] = screen(PLACES[n]), [ex] = screen([PLACES[n][0] + ({ bed: 1.7, table: 1.45, gran: 1.05, gramps: 1.05, pot: 0.95, door: 0.8 }[n] ?? 0.75), PLACES[n][1], PLACES[n][2]]), r = Math.max(40, ex - sx), d = Math.hypot(sx - x, (sy - y) * (n === 'door' || n === 'bed' || n === 'table' ? 0.8 : 0.72)) / r; if (d < bd) { bd = d; best = n; } } return best; },
    hold(t, x, y) { ray.setFromCamera(new T.Vector2(x / W * 2 - 1, 1 - y / H * 2), cam); if (ray.ray.intersectPlane(lift, v)) { v.z = Math.max(-3.6, Math.min(4.6, v.z)); v.x = Math.max(-4.6, Math.min(4.6, v.x)); t.want = [v.x, 1.3 + Math.max(0, -v.z - 0.5) * 0.25, v.z + 0.1]; t.held = true; } },
    /** Flies along an arc; resolves on landing. */
    fly(t, to, ms = 420, high = 1.2) { t.held = false; return new Promise((done) => { t.path = { from: [...t.at], to: [...to], k: 0, ms, high, done }; }); },
    back(t) { t.gone = false; t.mesh.visible = true; const p = api.fly(t, t.home, 460, 0.9); t.path.free = true; return p; }, // on its way home it can be caught
    catch(t) { const p = t.path; t.path = null; p?.done(); },
    ghost(n) { const g = THINGS[n](); g.material = ghostPaint; g.scale.setScalar(things.get(n)?.size ?? 1); scene.add(g); return { at: (p) => g.position.set(...p), end: () => { scene.remove(g); g.geometry.dispose(); } }; },
    spread(where, on) { const c = cloths[where]; c.visible = on; c.userData.k = 0; },
    aim(n) { aim.visible = !!n; if (n) { const p = PLACES[n]; aim.position.set(p[0], n === 'pot' || n === 'bed' || n === 'table' ? p[1] + 0.05 : 0.1, p[2]); aim.userData.r = { bed: 1.5, table: 1.4, gran: 1.05, gramps: 1.05, pot: 0.95 }[n] ?? 0.75; } },
    mark(p, r = 0.7) { mark.visible = !!p; if (p) { mark.position.set(p[0], p[1] + 0.06, p[2]); mark.userData.r = r; } },
    talk(n) { speaker = n; for (const k in people) people[k].say = k === n ? 1 : 0; },
    joy(n) { people[n].joy = 1; }, shake(n) { people[n].no = 1; },
    fanUp() { spinTo = Math.min(34, spinTo + 14); }, fanRest() { spinTo = 2.5; }, get fan() { return spinTo; }, knock() { doorHit = 1; },
    sparkle([x, y, z], n = 22) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, u = 1 + Math.random() * 2.6; sparks[sparkAt++ % 70] = { p: [x, y, z], v: [Math.cos(a) * u, 2.2 + Math.random() * 3, Math.sin(a) * u], life: 0.9 }; } },
    draw(dt) {
      time += dt;
      for (const [n, p] of Object.entries(people)) { p.joy = Math.max(0, p.joy - dt * 0.75); p.no = Math.max(0, (p.no ?? 0) - dt * 1.6); const talking = p.say, i = n === 'gran' ? 0 : n === 'gramps' ? 2 : 4; p.g.position.y = Math.abs(Math.sin(p.joy * 14)) * 0.22 * p.joy; p.g.scale.set(1, 1 + Math.sin(time * 1.7 + i) * 0.012 + Math.sin(p.joy * 14) * 0.05 * p.joy, 1); p.head.rotation.set(talking ? Math.sin(time * 11) * 0.09 - 0.04 : 0.03 * Math.sin(time * 0.9 + i), Math.sin(p.no * 18) * 0.35 * p.no + 0.1 * Math.sin(time * 0.5 + i) * (1 - talking), talking ? Math.sin(time * 6.3) * 0.08 : 0); p.head.position.y = p.neck + (talking ? Math.abs(Math.sin(time * 9)) * 0.04 : 0); }
      waves.forEach((w, i) => { const k = (time * 1.1 + i / 3) % 1; w.visible = !!speaker; if (speaker) { const p = people[speaker]; w.position.set(p.g.position.x, p.neck + 0.45, p.g.position.z); w.quaternion.copy(cam.quaternion); w.scale.setScalar(0.6 + k * 0.85); w.material.opacity = 0.75 * (1 - k); } });
      for (const t of things.values()) {
        if (t.path) { const p = t.path; p.k = Math.min(1, p.k + dt * 1000 / p.ms); const e = ease(p.k); t.at = [0, 1, 2].map((i) => mix(p.from[i], p.to[i], e)); t.at[1] += Math.sin(p.k * Math.PI) * p.high; if (p.k === 1) { t.path = null; p.done(); } }
        else if (t.held && t.want) t.at = t.at.map((a, i) => mix(a, t.want[i], 1 - Math.exp(-dt * 26)));
        t.pop *= Math.exp(-dt * 6); t.wob = Math.max(0, t.wob - dt * 2); const k = t.size * (1 + 0.3 * t.pop + (t.held ? 0.14 : 0)); t.mesh.position.set(...t.at); t.mesh.scale.setScalar(k); t.mesh.rotation.set(0, t.mesh.userData.ry + (t.held ? Math.sin(time * 5) * 0.12 : 0), Math.sin(t.wob * 20) * 0.3 * t.wob); t.mesh.visible = !t.gone;
        const base = t.home[1] > 0.5 && !t.held && !t.path ? t.home[1] : 0.055; t.shade.visible = !t.gone && t.n !== 'leaf' && (t.held || !!t.path || t.at[1] < 0.2 || t.home[1] > 0.5); t.shade.position.set(t.at[0], base + 0.01, t.at[2]); 
      }
      for (const c of Object.values(cloths)) if (c.visible) { c.userData.k = Math.min(1, (c.userData.k ?? 0) + dt * 3.4); const k = c.userData.k, o = 1 + Math.sin(k * Math.PI) * 0.16; c.scale.set(ease(k) * o, 1, ease(k) * o); }
      spin += (spinTo - spin) * Math.min(1, dt * 1.6); blades.rotation.z -= spin * dt; fanBody.rotation.y = Math.sin(time * 0.6) * 0.12; doorHit = Math.max(0, doorHit - dt * 3); door.position.x = 0.35 + Math.sin(doorHit * 26) * 0.05 * doorHit;
      if (aim.visible) aim.scale.setScalar(aim.userData.r * (1 + Math.sin(time * 9) * 0.05)); if (mark.visible) { mark.scale.setScalar(mark.userData.r * (1 + Math.sin(time * 6) * 0.08)); mark.material.opacity = 0.7 + 0.3 * Math.sin(time * 6); }
      for (let i = 0; i < 70; i++) { const s = sparks[i]; if (s && s.life > 0) { s.life -= dt; s.v[1] -= 9 * dt; s.p = s.p.map((q, j) => q + s.v[j] * dt); m4.makeScale(s.life, s.life, s.life).setPosition(...s.p); } else m4.makeScale(0, 0, 0); sm.setMatrixAt(i, m4); } sm.instanceMatrix.needsUpdate = true;
      gl.render(scene, cam); slow = slow * 0.97 + (dt > 0.026 ? 0.03 : 0); if (time > 3 && slow > 0.6 && ratio > 0.8) { ratio *= 0.75; slow = 0; fit(); }
    }, get info() { return gl.info.render; },
  };
  api.mark(null); fit(); return api;
}
