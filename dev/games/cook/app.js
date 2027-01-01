// Syllable Kitchen: a guest asks for a sound, and the child cooks it out of a consonant and a vowel.
//   The guest says a syllable. Blue blocks are consonants, orange balls are vowels: touch or drag one of each into the pot
//   and it cooks at once, saying what was made, in the teacher's own recording (tray.js only offers mixes that exist).
//   Right: out comes a word with that syllable in it, picture and all. Not right: the guest says it again, and only the
//   ingredient that was wrong hops out, so the pot itself tells the child which half they heard.
//   Later the fire matters too: low, middle or high flame gives the syllable its tone.
// Stages (kept between visits): 0 far-apart sounds, 2 by 2; 1 three of each with easily confused ones; 2 the fire.
import { setPace, loadContent, path, createShell, audio, sfx, progressStrip, finale, shuffle, pick, sleep, first } from '../engine/engine.js';
import { T, model, shadow, TAU } from '../engine/lowpoly.js';
import { PEOPLE } from '../home/things.js';
import { pantry, write, TONES } from './tray.js';
import { media } from '../engine/media.js';
setPace(1);
const canvas = document.getElementById('c'), KEY = 'yo-cook-v1', COL = { high: '#ffd45c', mid: '#ff7f66', low: '#5b8cff' };
let gl; try { gl = new T.WebGLRenderer({ canvas, antialias: true }); } catch (e) { location.replace('../'); throw e; }
let save = { stage: 0, seen: {} }; try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY)) }; } catch {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };

// ---------------------------------------------------------------- the kitchen
const scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, 1, 80); scene.background = new T.Color('#ffd9a0'); scene.add(new T.HemisphereLight('#fff8ea', '#b98a68', 2.5)); const sun = new T.DirectionalLight('#fff0cf', 1.9); sun.position.set(-4, 9, 6); scene.add(sun);
const room = [['box', '#a9683c', [0, -0.15, 6], [34, 0.3, 17]], ['box', '#8a5230', [0, -0.5, -2.6], [34, 1, 0.3]], ['box', '#ffd9a0', [0, 6, -7], [40, 22, 0.2]], ['box', '#37a38f', [0, 1.6, -6.85], [40, 3.2, 0.1]], ['box', '#fff3d6', [0, 3.25, -6.8], [40, 0.16, 0.16]]];
for (let i = -12; i <= 12; i++) { room.push(['box', i % 2 ? '#b37145' : '#a0602f', [i * 1.3, 0.004, 6], [1.26, 0.012, 17]]); room.push(['box', '#fff3d6', [i * 1.4, 1.6, -6.78], [0.5, 0.5, 0.04], [0, 0, Math.PI / 4]]); }
for (const [x, c] of [[-3.4, '#e4572e'], [-2.4, '#f2c53d'], [2.5, '#5b8cff'], [3.5, '#e4572e']]) room.push(['bowl', c, [x, 5.3, -6.4], [0.42, 0.5, 0.42]]); room.push(['box', '#7a4a2a', [-2.9, 5.0, -6.4], [2.4, 0.12, 0.8]], ['box', '#7a4a2a', [3.0, 5.0, -6.4], [2.4, 0.12, 0.8]]);
scene.add(model(...room));
const pot = new T.Group(); pot.add(model(['bowl', '#3a3f4c', [0, 0.26, 0], [1.02, 0.5, 1.02]], ['bowl', '#4c5262', [0, 1.05, 0], [1.24, 0.95, 1.24]], ['ring', '#6a7186', [0, 1.5, 0], [1.2, 1.2, 0.5], [Math.PI / 2, 0, 0]], ['ring', '#6a7186', [-1.32, 1.2, 0], [0.2, 0.2, 0.3], [0, Math.PI / 2, 0]], ['ring', '#6a7186', [1.32, 1.2, 0], [0.2, 0.2, 0.3], [0, Math.PI / 2, 0]]));
const soup = new T.Mesh(new T.CircleGeometry(1.12, 24), new T.MeshLambertMaterial({ color: '#f6a63c' })); soup.rotation.x = -Math.PI / 2; soup.position.y = 1.56; pot.add(soup); pot.position.set(0, 0, -0.5); scene.add(pot); const ps = shadow(1.7, 1.3); ps.position.set(0, 0.03, -0.4); scene.add(ps);
const flames = Array.from({ length: 9 }, (_, i) => { const m = new T.Mesh(new T.ConeGeometry(0.17, 0.7, 6), new T.MeshBasicMaterial({ color: i % 2 ? '#ffb02e' : '#ff6a2b' })), a = i / 9 * TAU; m.position.set(Math.cos(a) * 0.98, 0.45, Math.sin(a) * 0.98 - 0.5); scene.add(m); return m; });
const bubbles = Array.from({ length: 8 }, (_, i) => { const m = new T.Mesh(new T.IcosahedronGeometry(0.13, 1), new T.MeshLambertMaterial({ color: '#ffe2a0' })); m.userData = { a: i * 2.4, r: 0.2 + (i % 4) * 0.22, p: i / 8 }; pot.add(m); return m; });
const puffs = Array.from({ length: 12 }, () => { const m = new T.Mesh(new T.IcosahedronGeometry(0.4, 1), new T.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: 0 })); m.userData.k = 1; scene.add(m); return m; });
const guests = Object.fromEntries(Object.entries(PEOPLE).map(([n, f]) => { const [b, h] = f(), g = new T.Group(); g.add(b, h); h.position.y = { gran: 1.8, gramps: 1.72, tot: 0.78 }[n]; g.scale.setScalar(n === 'tot' ? 1.9 : 1.35); g.visible = false; scene.add(g); return [n, { g, h, neck: h.position.y, y: n === 'tot' ? 0.25 : -0.75 }]; }));
const waves = [0, 1, 2].map(() => { const m = new T.Mesh(new T.TorusGeometry(1, 0.045, 5, 28), new T.MeshBasicMaterial({ color: '#fff', transparent: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });

/** Something with writing or a picture on it that always faces the child. */
function label(w, h, order = 3) { const cv = document.createElement('canvas'); cv.width = 384; cv.height = Math.round(384 * h / w); const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false })); s.scale.set(w, h, 1); s.renderOrder = order; scene.add(s); return { s, g: cv.getContext('2d'), cv, up: () => { tex.needsUpdate = true; } }; }
const letter = (l, text, colour, size = 250) => { l.g.clearRect(0, 0, l.cv.width, l.cv.height); l.g.font = `700 ${size}px Andika, sans-serif`; l.g.textAlign = 'center'; l.g.textBaseline = 'alphabetic'; l.g.lineJoin = 'round'; l.g.lineWidth = 26; l.g.strokeStyle = 'rgba(40,20,10,.55)'; l.g.fillStyle = colour; const y = l.cv.height * 0.66; l.g.strokeText(text, l.cv.width / 2, y); l.g.fillText(text, l.cv.width / 2, y); l.up(); };
const said = label(3.0, 2.0, 6), dish = label(2.7, 2.7, 7); said.s.visible = dish.s.visible = false;

let items = [], W = 1, H = 1, time = 0, heat = 'mid', boil = 0, guest = null, talking = false, joy = 0, no = 0, arrive = 0, saidK = 0, dishK = 0, ratio = Math.min(2, devicePixelRatio || 1);
const v3 = new T.Vector3(), tall = () => H > W * 1.1;
function fit() { W = innerWidth; H = innerHeight; gl.setPixelRatio(ratio); gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); const dir = new T.Vector3(0, tall() ? 0.86 : 0.52, 1).normalize(), look = new T.Vector3(0, 0.9, tall() ? 0.5 : 0); lay();
  for (let d = 8; d < 40; d += 0.25) { cam.position.copy(look).addScaledVector(dir, d); cam.lookAt(look); cam.updateMatrixWorld(); if ([...items.map((i) => [i.home[0] + Math.sign(i.home[0]) * 0.75, i.home[1], i.home[2] + 0.5]), [0, 5.0, -3.4], [2.9, 3.0, -0.4], [-2.3, 1, 0]].every((p) => { v3.set(...p).project(cam); return Math.abs(v3.x) < 0.97 && v3.y < 0.86 && v3.y > (tall() ? -0.76 : -0.93); })) break; } }
const screen = (p) => { v3.set(...p).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; };
/** Upright: consonants in one row, vowels in the next. Sideways: consonants left of the pot, vowels right. */
function lay() { for (const kind of ['c', 'v', 't']) { const L = items.filter((i) => i.kind === kind); L.forEach((it, i) => { const k = i - (L.length - 1) / 2; it.home = kind === 't' ? [tall() ? 2.45 : 2.3, 0.75 + i * 1.0, tall() ? -0.6 : -1.4] : tall() ? [k * 1.85, 0.62, kind === 'c' ? 2.6 : 4.85] : [(kind === 'c' ? -1 : 1) * 4.3 + k * 1.6, 0.62, kind === 'c' ? 1.4 : 1.4]; if (it.state === 'home' && !it.path) it.at = [...it.home]; }); } }
function item(kind, text) {
  const mesh = kind === 't' ? new T.Group() : model(kind === 'c' ? ['box', '#2f7fd6', [0, 0, 0], [1.15, 1.05, 1.0]] : ['ball', '#ff8a3c', [0, 0, 0], [0.68, 0.64, 0.64]], ...(kind === 'v' ? [['cyl', '#3f8f4a', [0, 0.68, 0], [0.07, 0.26, 0.07], [0, 0, 0.3]], ['blob', '#56b45e', [0.2, 0.72, 0], [0.22, 0.05, 0.13], [0, 0, 0.3]]] : [['box', '#4a97ea', [0, 0.53, 0], [1.0, 0.04, 0.86]]]));
  if (kind === 't') { const k = 0.62 + TONES.indexOf(text) * 0.17; mesh.add(new T.Mesh(new T.ConeGeometry(0.34 * k, 0.95 * k, 7), new T.MeshBasicMaterial({ color: COL[text] })), new T.Mesh(new T.IcosahedronGeometry(0.34 * k, 1), new T.MeshBasicMaterial({ color: COL[text] }))); mesh.children[0].position.y = 0.36 * k; const ring = new T.Mesh(new T.TorusGeometry(0.56, 0.06, 6, 24), new T.MeshBasicMaterial({ color: '#fff' })); mesh.add(ring); mesh.userData.ring = ring; }
  scene.add(mesh); const lab = kind === 't' ? null : label(1.25, 1.25); if (lab) letter(lab, text, '#ffffff', 270); const sh = kind === 't' ? null : shadow(0.7, 0.5); if (sh) scene.add(sh);
  const it = { kind, text, mesh, lab, sh, home: [0, 0, 0], at: [0, 0, 0], state: 'home', path: null, pop: 1, wob: 0, k: 0 }; items.push(it); return it;
}
const clear = () => { for (const it of items) { scene.remove(it.mesh); if (it.sh) scene.remove(it.sh); if (it.lab) { scene.remove(it.lab.s); it.lab.s.material.map.dispose(); it.lab.s.material.dispose(); } } items = []; };
const fly = (it, to, ms, high) => new Promise((done) => (it.path = { from: [...it.at], to: [...to], k: 0, ms, high, done }));
const steam = (n = 6) => { for (let i = 0; i < n; i++) { const p = puffs.find((q) => q.userData.k >= 1); if (p) p.userData = { k: 0, x: (Math.random() - 0.5) * 1.4, s: 0.6 + Math.random() * 0.8, w: Math.random() * 6 }; } };
const IN = [0, 1.5, -0.5];

// ---------------------------------------------------------------- an order
let P, kit, order = null, phase = 'idle', inPot = {}, misses = 0, finish = null, strip, cooked = 0, log = [];
async function ask() { talking = true; for (let i = 0; i < 2 && phase === 'cook'; i++) { await audio.play(media('../' + order.audio)); await sleep(260); } talking = false; }
async function put(it) {
  if (phase !== 'cook' || it.state !== 'home' || it.path) return; shell.touched();
  if (it.kind === 't') { heat = it.text; it.pop = 1; sfx.tap(); boil = 0.6; inPot.t = it; if (inPot.c && inPot.v) cook(); return; }
  const old = inPot[it.kind]; if (old) hop(old); inPot[it.kind] = it; it.state = 'in'; sfx.whoosh(); await fly(it, IN, 330, 1.5); if (inPot[it.kind] !== it) return; it.gone = true; boil = 1; sfx.splash(); steam(3); navigator.vibrate?.(10);
  if (inPot.c && inPot.v && inPot.c.gone && inPot.v.gone && (!order.tones || inPot.t)) cook();
}
/** Out of the pot, back to its place. */
function hop(it, shake) { it.gone = false; it.state = 'home'; it.at = it.path ? it.at : [...IN]; if (inPot[it.kind] === it) delete inPot[it.kind]; it.wob = shake ? 1 : 0; return fly(it, it.home, 480, 1.8); }
async function cook() {
  if (phase !== 'cook') return; phase = 'taste'; shell.lock(); audio.stop(); talking = false; const c = inPot.c.text, v = inPot.v.text, made = P.mix(c, v, order.tones ? heat : order.x.tone); boil = 1.6; steam(6); sfx.boing(); await sleep(240);
  letter(said, write(c, v, made.tone), COL[made.tone], 190); said.s.visible = true; saidK = 0; await audio.play(media('../' + made.audio)); await sleep(180); await audio.play(media('../' + made.audio)); await sleep(160);
  const x = order.x, right = c === x.c && v === x.v && made.tone === x.tone;
  first.end(right);
  if (right) {
    joy = 1; sfx.cheer(); steam(6); const w = wordFor(x); if (w) { paintDish(w); dish.s.visible = true; dishK = 0; await sleep(280); await audio.play(w.audio); await sleep(620); } else await sleep(700);
    if (!order.shown) { const k = (save.seen[x.text] ??= { n: 0, clean: 0 }); k.n++; if (!misses) { k.clean++; strip.add('🍲'); } keep(); } log.push(x.text + (misses ? '*' : '')); cooked++; dish.s.visible = said.s.visible = false; finish(misses === 0); return;
  }
  misses++; no = 1; sfx.soft(); await sleep(420); said.s.visible = false; const out = []; if (c !== x.c) out.push(inPot.c); if (v !== x.v) out.push(inPot.v); delete inPot.t; await Promise.all(out.map((i) => hop(i, true)));
  phase = 'cook'; shell.unlock(); ring(); if (misses >= 2) hint(); ask();
}
/** Show me first: the ring is on the right consonant, then the right vowel, then the right fire. */
function ring() {
  const o = order, next = () => [['c', o.x.c], ['v', o.x.v], ...(o.tones ? [['t', o.x.tone]] : [])].find(([k, t]) => inPot[k]?.text !== t);
  return first.ask(o.x.text, () => { const n = phase === 'cook' && order === o && next(), it = n && items.find((i) => i.kind === n[0] && i.text === n[1]); if (!it || it.path) return null;
    const [x, y] = screen(it.at), r = Math.abs(screen([it.at[0] + (it.kind === 't' ? 0.5 : 0.72), it.at[1], it.at[2]])[0] - x); return { x: x - r, y: y - r, w: r * 2, h: r * 2 }; });
}
/** After two misses the right ones wriggle. */
function hint() { if (first.showing) return; for (const i of items) if ((i.kind === 'c' && i.text === order.x.c) || (i.kind === 'v' && i.text === order.x.v) || (i.kind === 't' && order.tones && i.text === order.x.tone)) i.hint = 1; }
const wordFor = (x) => { const L = kit.filter((w) => w.image && !w.imageCheck && w.audio && w.syllables?.some((s) => s.text.normalize('NFC') === x.text.normalize('NFC'))); return L.length ? pick(L.sort((a, b) => a.syllables.length - b.syllables.length).slice(0, 3)) : null; };
function paintDish(w) { const g = dish.g, img = new Image(); g.clearRect(0, 0, 384, 384); const base = () => { g.fillStyle = '#e4572e'; g.beginPath(); g.arc(192, 192, 186, 0, TAU); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(192, 192, 164, 0, TAU); g.fill(); }; base(); dish.up(); img.onload = () => { base(); g.save(); g.beginPath(); g.arc(192, 192, 164, 0, TAU); g.clip(); const k = 250 / Math.max(img.naturalWidth, img.naturalHeight); g.globalCompositeOperation = 'multiply'; g.drawImage(img, 192 - img.naturalWidth * k / 2, 192 - img.naturalHeight * k / 2, img.naturalWidth * k, img.naturalHeight * k); g.restore(); dish.up(); }; img.crossOrigin = 'anonymous'; img.src = w.image; }
async function serve(o, who) {
  for (const g of Object.values(guests)) g.g.visible = false; order = o; misses = 0; inPot = {}; heat = o.tones ? 'mid' : o.x.tone; clear(); for (const c of shuffle(o.cs)) item('c', c); for (const v of shuffle(o.vs)) item('v', v); if (o.tones) for (const t of TONES) if (o.tones.includes(t)) item('t', t); fit(); for (const i of items) i.at = [...i.home];
  guest = guests[who]; guest.g.visible = true; arrive = 0; joy = no = 0; o.audio = o.x.audio; audio.preload([...o.cs.flatMap((c) => o.vs.flatMap((v) => (o.tones ?? [o.x.tone]).map((t) => media('../' + P.mix(c, v, t).audio))))]); await sleep(420);
  const end = new Promise((r) => (finish = r)); phase = 'cook'; shell.unlock(); o.shown = ring(); ask(); return end;
}
function orders(n) {
  const only = ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).get('stage'), stage = only ? +only : path.active ? path.level - 1 : save.stage, out = [], used = new Set(), at = (x) => (save.seen[x.text]?.clean ?? 0) + Math.random() * 1.2 - (wordFor(x) ? 0.8 : 0);
  const say = P.all.filter((x) => x.clear).sort((a, b) => at(a) - at(b));
  const make = (x, i) => { if (stage >= 2) for (const t of [['low', 'mid', 'high'], ['low', 'high'], ['mid', 'high'], ['low', 'mid']]) if (t.includes(x.tone)) { const o = P.tray(x, { nc: 2, nv: 2, close: false, tones: t }); if (o) return o; } if (stage >= 2 && i < n - 2) return null; const big = stage >= 1 && i > 0 ? 3 : 2; return P.tray(x, { nc: big, nv: big, close: stage >= 1 && i > 1 }); };
  for (const x of say) { if (out.length >= n) break; if (used.has(x.c + x.v) || out.filter((o) => o.x.v === x.v).length > 1) continue; const o = make(x, out.length); if (o) { used.add(x.c + x.v); out.push({ ...o, x }); } } return out;
}
async function round() {
  shell.progressEl.replaceChildren(); const L = orders(path.pickLevel([5, 6, 6])), who = shuffle(['gran', 'gramps', 'tot']); strip = progressStrip(shell, L.length, '🍲'); cooked = 0; log = []; let clean = 0;
  const line = [...L]; for (let i = 0, o; (o = line.shift()); i++) { const ok = await serve(o, who[i % 3]); if (o.shown) line.splice(Math.min(2, line.length), 0, o); else if (ok) clean++; await sleep(150); } // an order that was shown comes back two guests later
  if (clean >= L.length - 1) save.stage = Math.min(2, save.stage + 1); else if (clean < L.length / 3) save.stage = Math.max(0, save.stage - 1); keep(); phase = 'done'; joy = 1; sfx.win(); await sleep(800); finale('<div style="font-size:64px">🍲</div>', round);
}

// ---------------------------------------------------------------- hands
let drag = null;
const near = (x, y) => { let b = null, bd = Math.max(44, Math.min(W, H) * 0.12); for (const it of items) if (it.state === 'home' && !it.path) { const [sx, sy] = screen(it.at), d = Math.hypot(sx - x, sy - y); if (d < bd) { bd = d; b = it; } } return b; };
canvas.addEventListener('pointerdown', (e) => { if (drag) return; const it = near(e.clientX, e.clientY); if (!it) { const [px, py] = screen([0, 1.2, -0.5]); if (Math.hypot(px - e.clientX, py - e.clientY) < 60) { boil = 1; sfx.pop(); } return; } it.pop = 0.8; if (it.kind === 't') { put(it); return; } sfx.tap(); try { canvas.setPointerCapture(e.pointerId); } catch {} drag = { it, id: e.pointerId, x: e.clientX, y: e.clientY, far: false }; });
const ray = new T.Raycaster(), flat = new T.Plane(new T.Vector3(0, 1, 0), -1.4);
canvas.addEventListener('pointermove', (e) => { if (!drag || drag.id !== e.pointerId) return; if (!drag.far && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9) return; drag.far = true; ray.setFromCamera(new T.Vector2(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2), cam); if (ray.ray.intersectPlane(flat, v3)) drag.it.want = [v3.x, 1.4 + Math.max(0, 0.6 - Math.abs(v3.z + 0.5)) * 1.2, v3.z]; });
for (const up of ['pointerup', 'pointercancel']) canvas.addEventListener(up, (e) => { if (!drag || drag.id !== e.pointerId) return; const { it, far } = drag; drag = null; it.want = null; if (!far) { put(it); return; } const [px, py] = screen(IN), d = Math.hypot(px - e.clientX, py - e.clientY); if (phase === 'cook' && d < Math.max(90, Math.min(W, H) * 0.24)) put(it); else fly(it, it.home, 300, 0.5); });
let focus = -1; addEventListener('keydown', (e) => { if (document.querySelector('.start-overlay, .finale') || !['ArrowLeft', 'ArrowRight', 'Enter', ' '].includes(e.key)) return; e.preventDefault(); const L = items.filter((i) => i.state === 'home'); if (!L.length) return; if (e.key.startsWith('Arrow')) { focus = (focus + (e.key === 'ArrowLeft' ? -1 : 1) + L.length) % L.length; for (const i of L) i.sel = false; L[focus].sel = true; } else if (L[focus]?.sel) { L[focus].sel = false; put(L[focus]); } });
const shell = createShell({ first: true, onStart: async () => { const [content, s] = await Promise.all([loadContent({ voices: 'single' }), fetch('../content/syllables.json').then((r) => r.json()), document.fonts.load('700 100px Andika', 'bẹ́ọ̀')]); kit = content.words; P = pantry(s.syllables); round(); }, replay: async () => { if (phase === 'cook') await ask(); }, answerable: true, onIdle: () => { if (phase === 'cook') { ask(); if (misses) hint(); } shell.armIdle(7000); } });
shell.lock();

// ---------------------------------------------------------------- moving
const mix = (a, b, k) => a + (b - a) * k; let last = performance.now(), frames = 0, slow = 0; fit(); addEventListener('resize', fit);
requestAnimationFrame(function frame(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now; time += dt; frames++; boil = Math.max(0.15, boil - dt * 0.8); joy = Math.max(0, joy - dt * 0.7); no = Math.max(0, no - dt * 1.5); arrive = Math.min(1, arrive + dt * 2.4);
  if (guest) { const e = 1 - (1 - arrive) ** 3; guest.g.position.set(mix(5, 0, e), guest.y + Math.abs(Math.sin(joy * 14)) * 0.3 * joy + Math.abs(Math.sin(arrive * 9)) * 0.12 * (1 - arrive), -3.7); guest.h.rotation.set(talking ? Math.sin(time * 11) * 0.09 : 0.03 * Math.sin(time), Math.sin(no * 18) * 0.4 * no, talking ? Math.sin(time * 6) * 0.07 : 0); }
  waves.forEach((w, i) => { w.visible = talking && !!guest; if (w.visible) { const k = (time * 1.2 + i / 3) % 1; w.position.set(0, guest.y + (guest.neck + 0.4) * guest.g.scale.x, -3.6); w.quaternion.copy(cam.quaternion); w.scale.setScalar(0.8 + k * 1.1); w.material.opacity = 0.8 * (1 - k); } });
  const fire = { low: 0.55, mid: 0.95, high: 1.5 }[heat]; flames.forEach((f, i) => { const k = fire * (0.8 + 0.3 * Math.sin(time * 13 + i * 2.1)); f.scale.set(1, f.scale.y + (k - f.scale.y) * Math.min(1, dt * 12), 1); f.position.y = 0.05 + f.scale.y * 0.35; f.material.color.set(i % 2 ? COL[heat] : { low: '#3f6fe0', mid: '#ff5a2b', high: '#ff9a2b' }[heat]); });
  pot.rotation.z = Math.sin(time * 22) * 0.02 * Math.min(1, boil); pot.scale.set(1 + 0.03 * Math.sin(boil * 20) * Math.min(1, boil), 1, 1 + 0.03 * Math.sin(boil * 20) * Math.min(1, boil));
  for (const b of bubbles) { const u = b.userData; u.p = (u.p + dt * (0.5 + boil * 1.3)) % 1; b.position.set(Math.cos(u.a) * u.r, 1.56 + u.p * 0.14, Math.sin(u.a) * u.r); b.scale.setScalar(Math.sin(u.p * Math.PI) * (0.6 + Math.min(1.2, boil))); }
  for (const p of puffs) { const u = p.userData; if (u.k >= 1) { p.visible = false; continue; } u.k += dt * 0.9; p.visible = true; p.position.set(u.x + Math.sin(u.k * 5 + u.w) * 0.2, 1.7 + u.k * 2.6, -0.5); p.scale.setScalar(u.s * (0.5 + u.k)); p.material.opacity = 0.75 * (1 - u.k); }
  for (const it of items) {
    if (it.path) { const p = it.path; p.k = Math.min(1, p.k + dt * 1000 / p.ms); const e = p.k * p.k * (3 - 2 * p.k); it.at = [0, 1, 2].map((i) => mix(p.from[i], p.to[i], e)); it.at[1] += Math.sin(p.k * Math.PI) * p.high; if (p.k === 1) { it.path = null; p.done(); } } else if (it.want) it.at = it.at.map((a, i) => mix(a, it.want[i], 1 - Math.exp(-dt * 26)));
    it.pop *= Math.exp(-dt * 6); it.wob = Math.max(0, it.wob - dt * 1.6); it.hint = Math.max(0, (it.hint ?? 0) - dt * 0.4); it.k = Math.min(1, it.k + dt * 3.5); const k = (1 - (1 - it.k) ** 3) * (1 + 0.25 * it.pop + (it.want || it.sel ? 0.16 : 0) + Math.abs(Math.sin(time * 7)) * 0.14 * (it.hint > 0 ? 1 : 0)), sink = it.state === 'in' && it.path ? 1 - 0.5 * it.path.k : 1;
    it.mesh.visible = !it.gone; it.mesh.position.set(...it.at); it.mesh.scale.setScalar(Math.max(0.001, k * sink)); it.mesh.rotation.set(0, (it.kind === 'c' ? 0.12 : 0) + Math.sin(it.wob * 16) * 0.4 * it.wob, it.path ? Math.sin(it.path.k * TAU) * 0.3 : 0); if (it.kind === 't') { it.mesh.userData.ring.visible = heat === it.text; it.mesh.rotation.y = 0; it.mesh.children[0].scale.y = 1 + 0.14 * Math.sin(time * 11 + it.home[1]); }
    if (it.lab) { it.lab.s.visible = !it.gone; it.lab.s.position.set(it.at[0], it.at[1] + 0.08, it.at[2] + 0.5); it.lab.s.scale.setScalar(1.25 * Math.max(0.001, k * sink)); } if (it.sh) { it.sh.visible = !it.gone && !(it.state === 'in'); it.sh.position.set(it.at[0], 0.03, it.at[2]); }
  }
  saidK = Math.min(1, saidK + dt * 4); dishK = Math.min(1, dishK + dt * 3); const o = (k) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2; said.s.position.set(0, 2.3 + saidK * 0.45, -0.2); said.s.scale.set(3 * o(saidK), 2 * o(saidK), 1); dish.s.position.set(0, 1.6 + dishK * 2.3, 0); dish.s.scale.setScalar(2.7 * Math.max(0.01, o(dishK))); if (dish.s.visible) said.s.position.y = 1.2;
  gl.render(scene, cam); slow = slow * 0.97 + (dt > 0.026 ? 0.03 : 0); if (time > 3 && slow > 0.6 && ratio > 0.8) { ratio *= 0.75; slow = 0; fit(); } requestAnimationFrame(frame);
});
window.__game = { get phase() { return phase; }, get order() { return order; }, get items() { return items; }, get cooked() { return cooked; }, get misses() { return misses; }, get log() { return log; }, get frames() { return frames; }, screen, get info() { return gl.info.render; }, get P() { return P; } };
