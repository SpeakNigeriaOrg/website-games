// A ten-second scene: the child dances, falls over and laughs about it, and Dad names each thing as it happens, twice,
// in the teacher's recordings. The same code runs live here (./?scene) and frame by frame for tools/render, which
// turns it into a video: `&capture` shows no buttons and waits to be stepped; `&auto` starts without a touch.
import { setPace, loadContent, createShell, audio, el } from '../engine/engine.js';
import { T, makeGL, makeActor, lights, flat, CAST, clipOf, calm } from './stage.js';
setPace(1); document.body.classList.add('scene', 'game');
const q = new URLSearchParams(location.search), CAPTURE = q.has('capture'), FPS = 30, DUR = 10;
const BEATS = [{ t: 0.3, id: 'dance', word: 'jo_dance', say: 'to dance', again: 1.9 }, { t: 3.6, id: 'fall', word: 'subu_to_fall', say: 'to fall', again: 5.4 }, { t: 7.2, id: 'laugh', word: 'rerin-in_laugh', say: 'to laugh', again: 8.6 }];
const DAD = [[0.9, 'dance'], [4.5, 'idle'], [7.7, 'laugh']];
const canvas = document.getElementById('c'), S = makeGL(canvas, { fixed: CAPTURE }), scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.5, 60), v3 = new T.Vector3(), title = document.body.appendChild(el('div', 'title'));
lights(scene); scene.add(flat());
const child = makeActor(scene, CAST.child, { seed: 1 }), dad = makeActor(scene, CAST.dad, { seed: 2 }); let far = 8, look = new T.Vector3(0.1, 0.85, 0.2), dir = new T.Vector3(0, 0.4, 1).normalize();
function fit() { S.fit(); cam.aspect = S.W / S.H; cam.updateProjectionMatrix(); const pts = [[-0.8, 0, 1.0], [1.0, 0, 1.75], [1.25, 2.35, -1.2], [-0.75, 1.5, 0.6]]; for (far = 4; far < 30; far += 0.2) { cam.position.copy(look).addScaledVector(dir, far); cam.lookAt(look); cam.updateMatrixWorld(); if (pts.every((p) => { v3.set(...p).project(cam); return Math.abs(v3.x) < 0.96 && Math.abs(v3.y) < 0.94; })) break; } }
addEventListener('resize', fit);

const still = calm(); let time = 0, words = {}, bufs = {}, fired = new Set(), sound = false;
function reset() { time = 0; fired = new Set(); child.place(-0.05, 0.05, 0); dad.place(0.72, -1.2, -0.3); for (const a of [child, dad]) { a.act('idle', { again: true, fade: 0 }); a.quiet(); a.voice = null; a.rig.say = 0; } title.innerHTML = ''; }
function once(key, at, fn) { if (time >= at && !fired.has(key)) { fired.add(key); fn(); } }
function say(b) { const w = words[b.id]; if (!w) return; dad.speak(w, bufs[b.id]); if (sound) audio.play(w.audio).catch(() => null); }
function step(dt) {
  time += dt;
  for (const b of BEATS) { once(b.id, b.t, () => { child.place(child.at[0], child.at[2], b.id === 'fall' ? -0.6 : 0); child.act(b.id, { again: true, fade: 0.3 }); title.innerHTML = `<b lang="yo">${words[b.id]?.display ?? ''}</b><i>${b.say}</i>`; say(b); }); once(b.id + '2', b.again, () => say(b)); }
  for (const [t, id] of DAD) once('dad' + t, t, () => dad.act(id, { again: true, fade: 0.35 }));
  child.update(dt); dad.update(dt);
  cam.position.copy(look).addScaledVector(dir, far * (1 - (still ? 0 : 0.05) * Math.min(1, time / DUR))); cam.lookAt(look); S.gl.render(scene, cam);
}
async function load() { const c = await loadContent(); for (const b of BEATS) { words[b.id] = c.words.find((w) => w.id.startsWith(b.word)); bufs[b.id] = words[b.id]?.alignStatus === 'ok' ? null : await clipOf(audio.ctx, words[b.id].audio); } await document.fonts?.ready; }
let then = 0;
function frame(now) { requestAnimationFrame(frame); const real = (now - then) / 1000 || 0.016, dt = Math.min(0.05, real); then = now; S.pace(real); if (time > DUR + 0.8) reset(); step(dt); }

fit(); reset(); S.gl.render(scene, cam);
if (CAPTURE) {
  document.body.classList.add('capture');
  // tools/render: await __scene.ready, then call __scene.step() once for each frame and photograph the page after it
  window.__scene = { fps: FPS, dur: DUR, frames: FPS * DUR, ready: load().then(() => { reset(); return true; }), get time() { return time; },
    cues: () => BEATS.flatMap((b) => [b.t, b.again].map((t) => ({ t, url: words[b.id].audio }))).sort((a, b) => a.t - b.t),
    step: () => { step(1 / FPS); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(time)))); } };
} else {
  const go = async () => { await load(); reset(); requestAnimationFrame(frame); };
  if (q.has('auto')) go(); else createShell({ replay: () => { reset(); }, answerable: true, onIdle: () => {}, onStart() { sound = true; go(); } });
  window.__game = { get time() { return time; }, get frames() { return S.frames; }, get ms() { return S.ms; }, get ratio() { return S.ratio; }, renderer: () => { const g = S.gl.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'unknown'; } };
}
