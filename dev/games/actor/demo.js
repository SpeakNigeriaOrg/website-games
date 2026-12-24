// The stage. Touch an action: the child in front does it at once and the teacher's recording names it. The family
// behind joins in when there is room. Touch somebody else and they come forward. Eight different actions make a show.
//   ?n=6     six people instead of four      ?all    everybody does everything (the heaviest case, for measuring)
//   ?adult   the English under each word     ?signs=0  no Zs, notes or drops
import { setPace, loadContent, createShell, audio, sfx, progressStrip, finale, el, confetti } from '../engine/engine.js';
import { T, makeGL, makeActor, lights, flat, CAST, ACTIONS, LIST, BY, calm, clipOf } from './stage.js';
setPace(1);
const q = new URLSearchParams(location.search), N = Math.max(1, Math.min(6, +q.get('n') || 4)), ALL = q.has('all'), ADULT = q.has('adult'), GOAL = +q.get('goal') || 8;
const canvas = document.getElementById('c'), S = makeGL(canvas), scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.5, 60), v3 = new T.Vector3();
lights(scene); scene.add(flat());
const cast = (q.get('cast')?.split(',').filter((k) => k in CAST) ?? ['child', 'friend', 'mum', 'grandpa', 'dad', 'grandma']).slice(0, N).map((k, i) => { const a = makeActor(scene, CAST[k], { seed: i + 1, signs: q.get('signs') !== '0' }); a.who = k; a.to = null; a.next = null; return a; });
const FRONT = [0, 1.2], rows = () => [[-1, -0.9], [1, -0.9], [0, -1.95], [-1.9, -0.45], [1.9, -0.45]].slice(0, N - 1); // nobody stands straight behind the one in front, except far enough back to be seen over them
let star = cast[0], slots = rows(), words = {}, last = null, tried = new Set(), strip, shell, showing = false, time = 0;
cast.forEach((a) => (a.slot = null)); const seat = () => { let i = 0; for (const a of cast) { if (a === star) a.home = FRONT; else { a.slot ??= i; a.home = slots[a.slot]; i++; } } };
cast.filter((a) => a !== star).forEach((a, i) => (a.slot = i)); seat(); for (const a of cast) a.place(...a.home);

// ---------------------------------------------------------------- the page around the stage
const panel = document.body.appendChild(el('div', 'panel')), castRow = panel.appendChild(el('div', 'cast')), acts = panel.appendChild(el('div', 'acts')), cap = document.body.appendChild(el('div', 'cap'));
const btn = Object.fromEntries(LIST.map((a) => { const b = acts.appendChild(el('button', 'act', `<span>${a.icon}</span>`)); b.dataset.act = a.id; b.setAttribute('aria-label', a.say); b.addEventListener('pointerdown', (e) => { e.preventDefault(); act(a.id); }); return [a.id, b]; }));
const faces = cast.map((a, i) => { const b = castRow.appendChild(el('button', 'face')); b.setAttribute('aria-label', a.who); b.addEventListener('pointerdown', (e) => { e.preventDefault(); choose(a); }); return b; });

function fit() {
  S.fit(); cam.aspect = S.W / S.H; cam.updateProjectionMatrix();
  const X = N > 4 ? 2.3 : N > 1 ? 1.45 : 1.15, look = new T.Vector3(0, 0.95, 0.1), dir = new T.Vector3(0, 0.42, 1).normalize(), pts = [[-1.15, 0, 1.3], [1.15, 0, 1.3], [-X, 2.3, -0.9], [X, 2.3, -0.9], [0, 2.0, 1.2], [0, -0.05, 1.9], ...(N > 3 ? [[0, 2.3, -1.95]] : [])];
  for (let d = 4; d < 30; d += 0.2) { cam.position.copy(look).addScaledVector(dir, d); cam.lookAt(look); cam.updateMatrixWorld(); if (pts.every((p) => { v3.set(...p).project(cam); return Math.abs(v3.x) < 0.97 && Math.abs(v3.y) < 0.95; })) break; }
}
S.onFit = () => {}; addEventListener('resize', fit);
const screen = (p) => { v3.set(...p).project(cam); const r = canvas.getBoundingClientRect(); return [r.left + (v3.x + 1) / 2 * r.width, r.top + (1 - v3.y) / 2 * r.height]; };

/** Small portraits for the cast row, drawn by the same renderer before the first frame. */
function portraits() {
  const pc = new T.PerspectiveCamera(20, 1, 0.1, 20), keep = scene.background; S.gl.setPixelRatio(1); S.gl.setSize(112, 112, false);
  cast.forEach((a, i) => { for (const b of cast) b.rig.root.visible = b === a; a.rig.head.getWorldPosition(v3); const y = v3.y + 0.2 * a.rig.opts.size * a.rig.opts.head; pc.position.set(v3.x + 0.25, y + 0.1, v3.z + 2.5 * a.rig.opts.size * (0.55 + 0.45 * a.rig.opts.head)); pc.lookAt(v3.x, y, v3.z); scene.background = new T.Color(['#ffd98a', '#bfe6c8', '#f7c0b0', '#c9d8f5', '#ffe3a8', '#e3c9f0'][i]); S.gl.render(scene, pc); faces[i].style.backgroundImage = `url(${canvas.toDataURL('image/png')})`; });
  for (const b of cast) b.rig.root.visible = true; scene.background = keep;
}

// ---------------------------------------------------------------- acting
const SOUND = { jump: ['boing', 0.6], fall: ['bump', 0.9], sleep: ['snore', 0.5], sweep: ['whoosh', 0.2], wash: ['splash', 0.3], play: ['boing', 0.3], dance: ['drum', 0.1], call: ['pop', 0] };
let cue = null; const silent = new Set(), NEED = '<span class="need" aria-label="No recording">🎙️<s></s></span>';
function caption(a, w) {
  cap.innerHTML = w ? `<b lang="yo">${w.display}${silent.has(a.id) ? ' ' + NEED : ''}</b>` + (ADULT ? `<i>${a.say}${silent.has(a.id) ? ': the recording did not load' : ''}</i>` : '') : NEED + (ADULT ? `<i>${a.say}: no recording yet</i>` : '');
  cap.classList.remove('on'); void cap.offsetWidth; cap.classList.add('on');
}
async function say(id) { const w = words[id]; audio.stop(); if (!w || silent.has(id)) return; const buf = w.alignStatus === 'ok' ? null : await clipOf(audio.ctx, w.audio); if (last !== id) return; star.speak(w, buf); return audio.play(w.audio).catch(() => null); }
function act(id) {
  if (showing) return; const a = BY[id], w = words[id]; last = id; sfx.tap(); star.to = null; star.place(...star.home, 0); star.act(id, { again: true }); caption(a, w); say(id); if (!w || silent.has(id)) sfx.soft();
  cue = SOUND[id] ? { f: SOUND[id][0], at: time + SOUND[id][1] + (w && !silent.has(id) ? w.durationS * 0.6 : 0) } : null;
  cast.filter((c) => c !== star).forEach((c, i) => (c.next = { id: ALL || !(a.floor || a.greet) ? id : 'idle', at: time + 0.28 + i * 0.11 })); // a greeting posture is made to somebody: the family receives it, they do not copy it
  for (const b of Object.values(btn)) b.classList.remove('now'); btn[id].classList.add('now'); document.body.classList.remove('hint');
  if (!tried.has(id)) { tried.add(id); btn[id].classList.add('done'); strip.add(a.icon); sfx.step(tried.size); if (tried.size === GOAL) setTimeout(show, 2600); }
}
function choose(a) {
  if (showing) return; sfx.pop(); if (a === star) { a.act('jump', { again: true }); return; }
  const old = star; star = a; old.slot = a.slot; a.slot = null; seat(); old.to = old.home; a.to = a.home; old.act('run'); a.act('run'); faces.forEach((f, i) => f.classList.toggle('on', cast[i] === star)); last = null; cap.classList.remove('on');
}
function show() {
  if (showing) return; showing = true; audio.stop(); cast.forEach((c, i) => (c.next = { id: i % 2 ? 'wave' : 'dance', at: time + i * 0.1 })); if (!calm()) confetti(innerWidth / 2, innerHeight / 3, 50);
  finale('<div class="big" aria-hidden="true">🎬</div>', () => { showing = false; tried = new Set(); strip = progressStrip(shell, GOAL, '⭐'); for (const b of Object.values(btn)) b.classList.remove('done', 'now'); cast.forEach((c) => (c.next = { id: 'idle', at: time })); }, { best: false });
}
canvas.addEventListener('pointerdown', (e) => { let best = null, bd = 70; for (const a of cast) { const [x, y] = screen([a.at[0], 0.75 * a.rig.opts.size, a.at[2]]), d = Math.hypot(x - e.clientX, y - e.clientY) - (a === star ? 25 : 0); if (d < bd) { bd = d; best = a; } } if (best) choose(best); });

// ---------------------------------------------------------------- frames
let then = 0, idle = 0;
const cost = { act: 0, draw: 0 }; // milliseconds of script spent moving the cast, and drawing it
function frame(now) {
  const now0 = performance.now(); requestAnimationFrame(frame); const real = (now - then) / 1000 || 0.016, dt = Math.min(0.05, real); then = now; time += dt; S.pace(real);
  if (cue && time >= cue.at) { sfx[cue.f](); cue = null; }
  if (!tried.size && !document.querySelector('.start-overlay') && (idle += dt) > 4) document.body.classList.add('hint');
  for (const a of cast) {
    if (a.next && time >= a.next.at && !a.to) { a.act(a.next.id, { again: true }); a.next = null; }
    if (a.to) { const dx = a.to[0] - a.at[0], dz = a.to[1] - a.at[2], d = Math.hypot(dx, dz), s = 3.4 * dt; if (d <= s) { a.place(a.to[0], a.to[1], 0); a.to = null; a.act(a === star ? 'wave' : 'idle'); } else a.place(a.at[0] + dx / d * s, a.at[2] + dz / d * s, Math.atan2(dx, dz)); }
    a.update(dt);
  }
  const t1 = performance.now(); S.gl.render(scene, cam); cost.act += t1 - now0; cost.draw += performance.now() - t1;
}

fit(); portraits(); fit(); faces[0].classList.add('on'); requestAnimationFrame(frame);
shell = createShell({ replay: () => (last ? (star.act(last, { again: true }), say(last)) : null), answerable: true, onIdle: () => {},
  async onStart() { strip = progressStrip(shell, GOAL, '⭐'); shell.unlock(); star.act('wave'); sfx.pop(); const c = await loadContent(); for (const a of LIST) if (a.word) { words[a.id] = c.words.find((w) => w.id.startsWith(a.word)) ?? null; if (!words[a.id]) console.warn('actor: the kit has no ' + a.word); } for (const a of LIST) btn[a.id].classList.toggle('mute', !words[a.id]); const ids = Object.keys(words).filter((id) => words[id]), got = await audio.preload(ids.map((id) => words[id].audio)); ids.forEach((id, i) => { if (!got[i]) { silent.add(id); btn[id].classList.add('mute'); } }); } }); // a clip that did not load: the word is still written, with the crossed-out microphone beside it
window.__game = { cast, get star() { return star; }, get tried() { return tried; }, get frames() { return S.frames; }, get ms() { return S.ms; }, get ratio() { return S.ratio; }, get info() { return S.gl.info.render; }, act, choose, words, ACTIONS, cost, renderer: () => { const g = S.gl.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'unknown'; }, get showing() { return showing; }, LIST };
