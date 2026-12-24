// Brother or sister, as a small stage: four painted boards on numbered stands. Whoever is on the yellow mat is you.
import { THREE, Build, T, lt, dk, mix, useCells, cellOf, material, box, front, stand, patch } from './kit.js';
import { stage } from './set.js';
import { recordingOf } from '../../../engine/recording.js';
import { media } from '../../../engine/media.js';
const $ = s => document.querySelector(s), wrap = $('.stage'), cv = $('#c'), live = $('.live'), be = $('#be'), calm = matchMedia('(prefers-reduced-motion: reduce)'), Q = new URLSearchParams(location.search);
const ORDER = ['a', 'b', 'you', 'd'], SHORT = ['d', 'b', 'you', 'a'], HER = { a: ['her', 'girl in green'], b: ['his', 'boy in check'], you: ['her', 'girl in yellow'], d: ['his', 'boy in the blazer'] };
const PAGE = window.PAGE = { said: [], frames: [], you: 'you' };

// ---- the words: the text is on the page already; data.json is the kit's own rows
const data = await (await fetch('data.json')).json(), W = Object.fromEntries(data.words.map(w => [w.k, w])), snd = {};
for (const w of data.words) recordingOf(w.id, 'hear', { words: data.words }).then(r => { const a = snd[w.k] = new Audio(r.url); a.preload = 'auto'; });
let turn = 0; const pause = ms => new Promise(r => setTimeout(r, ms)), hush = () => { for (const k in snd) snd[k].pause(); };
async function say(k) { const mine = turn; hush(); PAGE.said.push(k); const a = snd[k]; if (a) { a.currentTime = 0; a.play().catch(() => { }); } await pause(W[k].durationS * 1e3 + 60); return mine === turn; }
function write(...lines) { // {egbon} and {aburo} are put in from the kit
  live.replaceChildren(...lines.flatMap((s, i) => [...(i ? [document.createElement('br')] : []), ...s.split(/(\{\w+\})/).filter(Boolean).map(p => { if (p[0] !== '{') return document.createTextNode(p); const e = document.createElement('b'), k = p.slice(1, -1); e.lang = 'yo'; e.className = k; e.textContent = W[k].display; return e; })]));
}
const LINES = {
  a: { egbon: ['She came first, so: {egbon}.', 'Never mind that she is short.'] },
  b: { egbon: ['A boy, and still {egbon}.', 'He was also here before you.'], aburo: ['He came after you: {aburo}.', 'He is not saying anything.'] },
  you: { egbon: ['She came before you: {egbon}.', 'You are taller. It does not count.'], aburo: ['She came after you: {aburo}.', 'A girl or a boy, it is the same word.'] },
  d: { aburo: ['He came after you: {aburo}.', 'He can be as tall as he likes.'] }
};
const BE = { a: ['You are the first-born now.', 'Nobody here is your {egbon}. Enjoy it.'], b: ['You are the second-born now.', 'One came before you, two after.'], you: ['You are the girl in yellow again.', 'Two came before you, one after.'], d: ['You are the last-born now.', "You are everybody's {aburo}."] };

// ---- the stage
let gl; try { if (Q.has('flat')) throw Error('asked for the flat page'); gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, preserveDrawingBuffer: Q.has('still') }); } catch (e) { flat(); throw e; }
function flat() { document.documentElement.classList.add('flat'); $('.stage').innerHTML = document.querySelector('noscript').textContent; }
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); flat(); });
useCells(data.cells); gl.outputColorSpace = 'srgb-linear'; gl.setClearColor(new THREE.Color().setRGB(...[1, 3, 5].map(i => parseInt(lt(T.grey, .42).slice(i, i + 2), 16) / 255)), 1);
const sheet = new Image(); sheet.crossOrigin = 'anonymous'; sheet.src = media('sheet.webp'); await sheet.decode().catch(e => { flat(); throw e; }); const tex = new THREE.CanvasTexture(sheet); tex.anisotropy = 4; // no colour space is set: colours reach the screen as mixed
const mat = material(tex), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 1, 60), hold = (b, o = scene) => { const m = b.mesh(mat); o.add(m); return m; };
hold(stage());
{ const b = new Build(); stand(b, 'mum_calm', 1.12, .21, -2.75, .93); hold(b); }
const gran = new THREE.Group(); { const b = new Build(); stand(b, 'gran_calm', 0, 0, 0, .95); hold(b, gran); gran.position.set(-.02, 2.46, -2.62); scene.add(gran); }
// the mat you stand on
{ const b = new Build(); b.q([-.54, .02, 1.36], [.54, .02, 1.36], [.54, .02, .5], [-.54, .02, .5], 'mat'); hold(b); }
// two boards on posts. Their backs are to you until their word has been heard
const SIGN = {}; for (const [k, x] of [['egbon', -1.2], ['aburo', 1.2]]) {
  const post = new Build(); box(post, x - .04, x + .04, 0, 1.97, -1.34, -1.26, dk(T.earth, .3), { line: .02, tile: 3 }); box(post, x - .2, x + .2, 0, .07, -1.45, -1.15, dk(T.earth, .3), { line: .02 }); hold(post);
  const g = new THREE.Group(), b = new Build(), w = 1.56, h = .9; b.q([-w / 2, 0, .035], [w / 2, 0, .035], [w / 2, h, .035], [-w / 2, h, .035], k === 'egbon' ? 'signE' : 'signA'); b.q([w / 2, 0, -.035], [-w / 2, 0, -.035], [-w / 2, h, -.035], [w / 2, h, -.035], 'signBack');
  for (const s of [-1, 1]) b.q([s * w / 2, 0, .035], [s * w / 2, 0, -.035], [s * w / 2, h, -.035], [s * w / 2, h, .035], 'solid', dk(T.earth, .4)); b.q([-w / 2, h, .035], [w / 2, h, .035], [w / 2, h, -.035], [-w / 2, h, -.035], 'solid', lt(T.earth, .2)); hold(b, g); g.position.set(x, 1.95, -1.3); g.rotation.y = Math.PI; scene.add(g); SIGN[k] = { g, r: Math.PI, to: Math.PI };
}
// the four: a flat board, its cut edge behind it, a stand with the number of its birth
const BIG = 1.2, P = {}; for (const [i, n] of ORDER.entries()) {
  const g = new THREE.Group(), b = new Build(); box(b, -.27, .27, 0, .13, -.13, .13, T.green, { line: .018, tile: 1 }); front(b, -.25, 0, .13).put('n' + (i + 1), 0, .005, .5, .122, { d: .012, t: 0 }); hold(b, g);
  const moods = {}; for (const m of ['calm', 'smile', 'oh']) { const c = new Build(); stand(c, n + '_' + m, 0, .12, -.035, 1, { tint: dk(T.earth, .55) }); stand(c, n + '_' + m, 0, .12, 0, 1); moods[m] = hold(c, g); moods[m].visible = m === 'calm'; }
  const s = new Build(); patch(s, .1, 0, .66, .36, 0, dk(T.earth, .5)); const sh = hold(s); scene.add(g); P[n] = { n, g, sh, moods, x: 0, z: 0, tx: 0, tz: 0, hop: -9, h: (cellOf(n + '_calm').h + .13) * BIG }; g.scale.setScalar(BIG); sh.geometry.scale(BIG, 1, BIG);
}
const mood = (n, m) => { for (const k in P[n].moods) P[n].moods[k].visible = k === m; };

// ---- who stands where
let you = 'you', sorted = false, picked = null; const older = n => ORDER.indexOf(n) < ORDER.indexOf(you), rel = n => older(n) ? 'egbon' : 'aburo', group = k => ORDER.filter(n => n !== you && rel(n) === k);
function places() {
  if (!sorted) SHORT.forEach((n, i) => { P[n].tx = [-1.5, -.78, 0, 1.0][i]; P[n].tz = n === 'you' ? .64 : -.2; });
  else { P[you].tx = 0; P[you].tz = .64; for (const k of ['egbon', 'aburo']) { const G = group(k), s = k === 'egbon' ? -1 : 1, near = k === 'egbon' ? [...G].reverse() : G, X = [[], [1.12], [.84, 1.52], [.7, 1.2, 1.72]][G.length]; near.forEach((n, i) => { P[n].tx = s * X[i]; P[n].tz = -.2 - (G.length === 3 && i === 1 ? .42 : 0); }); } }
  if (picked) { P[picked].tz += .5; P[picked].tx *= .97; }
}
const turnSign = (k, on) => { SIGN[k].to = on ? 0 : Math.PI; };
const jump = (n, d = 0) => { P[n].hop = clock + d; };
let quiet = null;
async function touch(n) {
  const mine = ++turn; clearTimeout(quiet); for (const m of ORDER) mood(m, 'calm');
  if (n === you) { picked = null; places(); jump(n); mood(n, 'smile'); write('This is you, on the yellow mat.', 'Touch one of the others.'); offer(null); go(); return; }
  const k = rel(n); sorted = true; picked = n; places(); turnSign(k, true); jump(n); mood(you, 'oh'); mood(n, 'smile'); write(...LINES[n][k]); offer(n); boxes(); go();
  await say(k); if (mine !== turn) return; mood(you, 'calm'); go();
}
function offer(n) { be.hidden = !n; if (n) { be.dataset.n = n; be.textContent = `Stand in ${HER[n][0]} place`; } }
async function become(n) { // everybody else steps to one side or the other of the new you; each side answers to its word
  const mine = ++turn; hush(); you = PAGE.you = n; picked = null; sorted = true; places(); for (const m of ORDER) mood(m, 'calm'); mood(n, 'smile'); jump(n); write(...BE[n]); offer(null); boxes(); go();
  const G = ['egbon', 'aburo'].filter(k => group(k).length); for (const k of ['egbon', 'aburo']) if (!G.includes(k)) turnSign(k, false);
  await pause(calm.matches ? 250 : 950); for (const k of G) { if (mine !== turn) return; turnSign(k, true); group(k).forEach((m, i) => { jump(m, i * .09); mood(m, 'smile'); }); go(); if (!await say(k)) return; await pause(380); }
}

// ---- looking round: a drag turns the stage a little; let go and it settles
const REST = -.13, view = { yaw: REST, pitch: .15, ty: REST, tp: .15 }, C = new THREE.Vector3(0, 0, 0); let drag = null, moved = 0;
wrap.addEventListener('pointerdown', e => { drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: view.yaw, pitch: view.pitch }; moved = 0; });
addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved = Math.max(moved, Math.abs(dx)); if (moved < 8) return; const soft = v => .56 * Math.tanh(v / .56); view.ty = soft(drag.yaw - dx * .0042); view.tp = Math.max(.06, Math.min(.3, drag.pitch + (e.pointerType === 'mouse' ? dy * .0012 : 0))); go(); });
const drop = e => { if (!drag || e.pointerId !== drag.id) return; drag = null; view.ty = REST; view.tp = .15; go(); }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
wrap.addEventListener('click', e => { if (moved >= 8) { e.stopPropagation(); e.preventDefault(); moved = 0; } }, true);
addEventListener('keydown', e => { if (!wrap.contains(document.activeElement)) return; const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (d) { e.preventDefault(); view.ty = Math.max(-.5, Math.min(.5, view.ty + d * .16)); go(); clearTimeout(quiet); quiet = setTimeout(() => { view.ty = REST; go(); }, 2600); } });

const btn = {}; for (const n of ORDER) { const b = btn[n] = document.createElement('button'); b.type = 'button'; b.dataset.n = n; b.onclick = () => touch(n); wrap.append(b); }
be.onclick = () => become(be.dataset.n);
const v = new THREE.Vector3(); let vw = 1, vh = 1;
function boxes() { // each board's own rectangle on the glass
  for (const n of ORDER) { const p = P[n], b = btn[n], at = (x, y) => { v.set(p.x + x * Math.cos(view.yaw * .8), y, p.z - x * Math.sin(view.yaw * .8)).project(cam); return [(v.x + 1) / 2 * vw, (1 - v.y) / 2 * vh]; }, [x0, y0] = at(-.34, p.h + .04), [x1, y1] = at(.34, -.04); Object.assign(b.style, { left: x0 + 'px', top: y0 + 'px', width: x1 - x0 + 'px', height: y1 - y0 + 'px', zIndex: Math.round(p.z * 10) + 30 }); b.setAttribute('aria-label', n === you ? `You: the ${HER[n][1]}` : `The ${HER[n][1]}, born ${older(n) ? 'before' : 'after'} you`); }
}

// ---- drawing: only while something moves
const full = () => Math.min(2, devicePixelRatio || 1), size = () => { gl.setPixelRatio(ratio); gl.setSize(vw, vh, false); }; // a slow machine moves at a lower resolution and is sharp again at rest
let raf = 0, last = 0, clock = 0, slow = 16, ratio = full(), sharp = 0, soft = false; const go = () => { if (!raf) { last = 0; clearTimeout(sharp); if (soft) { soft = false; size(); } raf = requestAnimationFrame(frame); } };
function frame(now) {
  raf = 0; const ms = last ? now - last : 16, dt = Math.min(.12, ms / 1e3); if (last) { PAGE.frames.push(ms); slow = slow * .75 + ms * .25; if (slow > 30 && ratio > 1) { ratio = Math.max(1, ratio - .5); slow = 16; size(); } } last = now; clock += dt; let more = !!drag && moved >= 8; const snap = calm.matches;
  const ease = (o, k, to, r) => { const d = to - o[k]; if (Math.abs(d) < .0015) { o[k] = to; return; } o[k] = snap ? to : o[k] + d * (1 - Math.exp(-dt * r)); more = true; };
  ease(view, 'yaw', view.ty, drag ? 16 : 5); ease(view, 'pitch', view.tp, drag ? 16 : 5);
  for (const k in SIGN) { ease(SIGN[k], 'r', SIGN[k].to, 7); SIGN[k].g.rotation.y = SIGN[k].r; }
  for (const n of ORDER) {
    const p = P[n], dx = p.tx - p.x, dz = p.tz - p.z, d = Math.hypot(dx, dz); let y = 0, rock = 0;
    if (d > .004) { const s = snap ? d : Math.min(d, Math.max(.25, Math.min(2.6, d * 5)) * dt); p.x += dx / d * s; p.z += dz / d * s; more = true; const w = Math.min(1, d * 5); y = Math.abs(Math.sin(clock * 13)) * .05 * w; rock = Math.sin(clock * 13) * .06 * w; }
    const u = (clock - p.hop) / .46; if (u < 1 && !snap) { more = true; if (u > 0) { y += Math.sin(u * Math.PI) * .26; rock *= .3; } } else if (u >= 1 && u < 1.5 && !snap) { more = true; rock += Math.sin((u - 1) * 25) * .05 * (1.5 - u); }
    p.g.position.set(p.x, y + (n === you ? .02 : 0), p.z); p.g.rotation.set(0, view.yaw * .8, rock); p.sh.position.set(p.x, .024, p.z); const q = 1 - y * .8; p.sh.scale.set(q, 1, q);
  }
  gran.rotation.y = view.yaw * .8; shoot(); boxes(); if (more) raf = requestAnimationFrame(frame); else { last = 0; clearTimeout(sharp); if (ratio < full()) sharp = setTimeout(() => { if (raf) return; const q = ratio; ratio = full(); size(); shoot(); ratio = q; soft = true; }, 160); }
}
let D = 10, aim = 1.6; function shoot() { const { yaw, pitch } = view; cam.position.set(Math.sin(yaw) * Math.cos(pitch) * D, aim + Math.sin(pitch) * D, -.7 + Math.cos(yaw) * Math.cos(pitch) * D); C.set(0, aim, -.7); cam.lookAt(C); gl.render(scene, cam); }
function fit() { vw = wrap.clientWidth; vh = wrap.clientHeight; size(); const a = vw / vh, t = Math.tan(cam.fov * Math.PI / 360); cam.aspect = a; cam.updateProjectionMatrix(); const byW = 2.12 / (t * a) + .9, byH = 2.12 / t + .6; D = Math.max(byW, byH); aim = byW > byH ? Math.min(2.25, 1.55 + (byW - byH) * .16) : 1.36; go(); }
new ResizeObserver(fit).observe(wrap);
places(); if (Q.has('still')) { sorted = true; places(); for (const k in SIGN) { SIGN[k].to = SIGN[k].r = 0; } } for (const n of ORDER) { P[n].x = P[n].tx; P[n].z = P[n].tz; }
write('You are the girl in yellow.', 'Touch the other three.'); fit(); frame(performance.now()); document.documentElement.classList.add('ready');
Object.assign(PAGE, { shoot, ready: Math.round(performance.now()), view, go, touch, become, info: () => ({ calls: gl.info.render.calls, tris: gl.info.render.triangles }) });
