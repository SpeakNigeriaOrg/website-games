// The silent test: can a body made in code show which word is meant?
// Two pictures of the same child, each doing one thing, with no sound of their own. The teacher says one word. Which is it?
// Every action is shown once beside the action most easily mistaken for it (eat beside drink, fall beside prostrate).
//   ./?test            for a child: the recording only, nothing to read. Actions nobody has recorded are left out.
//   ./?test&adult      for a grown-up: the word and its English are written, so this measures the acting, not their Yorùbá.
//   &show=eat,drink;sit,kneel   chosen pairs in order, the first of each on top (for looking, not for testing)
//   &signs=0           without the Zs, notes and drops       &props=0   with nothing held and nothing on the ground
//   &cast=friend|mum|dad|grandpa|grandma      &seed=7  a fixed order
// Every answer is kept on this device (localStorage yo-actor-test-v1) and nowhere else; the end screen can copy it out.
import { setPace, loadContent, createShell, audio, sfx, progressStrip, finale, el, confetti, centre } from '../engine/engine.js';
import { T, makeGL, makeActor, lights, model, CAST, ACTIONS, LIST, BY, calm } from './stage.js';
setPace(1); document.body.classList.add('test');
const q = new URLSearchParams(location.search), ADULT = q.has('adult'), SIGNS = q.get('signs') !== '0', PROPS = q.get('props') !== '0', WHO = q.get('cast') in CAST ? q.get('cast') : 'child', KEY = 'yo-actor-test-v1';
let seed = +q.get('seed') || Math.floor(Math.random() * 1e9); const seed0 = seed, rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296), mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const canvas = document.getElementById('c'), S = makeGL(canvas), tilesEl = document.body.appendChild(el('div', 'tiles')), ask = ADULT ? document.body.appendChild(el('div', 'ask')) : null;
const stages = ['#ffe2a6', '#cfe8f7'].map((bg, i) => {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 0.5, 40); lights(scene, bg);
  scene.add(model(['cyl', i ? '#a9d3ea' : '#f5c96b', [0, -0.05, 0], [2.6, 0.1, 2.6]])); const dots = model(...Array.from({ length: 25 }, (_, k) => ['cyl', '#fff', [(k % 5 - 2) * 0.62, 0.006, (Math.floor(k / 5) - 2) * 0.62], [0.05, 0.01, 0.05]])); scene.add(dots);
  const actor = makeActor(scene, CAST[WHO], { seed: i * 3 + 1, signs: SIGNS }), tile = tilesEl.appendChild(el('button', 'tile')); tile.dataset.choice = i; actor.place(0, 0, 0.35);
  tile.addEventListener('pointerdown', (e) => { e.preventDefault(); answer(i); });
  return { scene, cam, actor, tile, dots, id: 'idle', rect: null };
});
function fit() {
  S.fit(); const c = canvas.getBoundingClientRect();
  for (const s of stages) { const r = s.tile.getBoundingClientRect(); s.rect = [r.left - c.left, c.bottom - r.bottom, r.width, r.height]; s.cam.aspect = r.width / r.height; s.cam.updateProjectionMatrix(); s.k = 1 / Math.tan(14 * Math.PI / 180) / Math.min(1, s.cam.aspect); s.y ??= 0.8; s.h ??= 0.93; }
}
S.onFit = fit; addEventListener('resize', fit);

let words = {}, queue = [], cur = null, shownAt = 0, log = [], streak = 0, strip, shell, total = 0, busy = false, done = false;
const play = () => { const w = cur && words[cur.target]; audio.stop(); return w ? audio.play(w.audio).catch(() => null) : null; };
function trials() { const n = +q.get('n') || 99; if (q.get('show')) return q.get('show').split(';').map((p) => p.split(',')).filter(([a, b]) => BY[a] && BY[b]).map(([target, foil]) => ({ target, foil, fixed: true })); return mix(LIST.filter((a) => !a.extra && (ADULT || words[a.id]))).slice(0, n).map((a) => ({ target: a.id, foil: a.foil })); }
function next() {
  if (!queue.length) return end(); cur = queue.shift(); busy = false; const flip = !cur.fixed && rnd() < 0.5; cur.sides = flip ? [cur.foil, cur.target] : [cur.target, cur.foil];
  stages.forEach((s, i) => { s.id = cur.sides[i]; s.tile.className = 'tile'; s.tile.setAttribute('aria-label', ADULT ? 'One of two actions' : ''); s.actor.act(s.id, { again: true, fade: 0, at: i * 0.2 }); s.actor.quiet(); if (!PROPS) for (const k of ['L', 'R', 'G']) s.actor.rig.hold(k, null); });
  const a = BY[cur.target], w = words[cur.target]; if (ask) ask.innerHTML = (w ? `<b lang="yo">${w.display}</b>` : '') + `<i>${a.say}</i>` + (w ? '' : '<span class="need">no recording yet</span>');
  shownAt = performance.now(); play();
}
function answer(i) {
  if (busy || done || !cur || performance.now() - shownAt < 200) return; busy = true; const s = stages[i], ok = s.id === cur.target, other = stages[1 - i];
  log.push({ action: cur.target, foil: cur.foil, picked: s.id, ok, ms: Math.round(performance.now() - shownAt), targetWas: cur.sides[0] === cur.target ? 'first' : 'second', recording: !!words[cur.target] });
  if (ok) { s.tile.classList.add('right'); other.tile.classList.add('wrong'); sfx.step(streak++); strip.add('⭐'); if (!calm()) { const c = centre(s.tile); confetti(c.x, c.y, 16); } }
  else { streak = 0; s.tile.classList.add('wrong'); other.tile.classList.add('right', 'show'); sfx.soft(); strip.add('<span style="opacity:.35">•</span>'); }
  setTimeout(next, ok ? 620 : 1050);
}
const med = (a) => { a = [...a].sort((x, y) => x - y); return a.length ? a[a.length >> 1] : 0; };
function end() {
  done = true; cur = null; audio.stop(); const right = log.filter((l) => l.ok).length, session = { at: new Date().toISOString(), who: ADULT ? 'adult' : 'child', cast: WHO, signs: SIGNS, props: PROPS, seed: seed0, screen: innerWidth + 'x' + innerHeight, trials: log };
  let all = []; try { all = JSON.parse(localStorage.getItem(KEY)) || []; } catch {} all.push(session); try { localStorage.setItem(KEY, JSON.stringify(all)); } catch {}
  stages.forEach((s, i) => s.actor.act(i ? 'wave' : 'dance', { again: true }));
  const o = finale(`<div class="big" aria-hidden="true">${right === log.length ? '🌟' : '🎬'}</div>` + (ADULT ? results(all, session) : '<button class="show-results" aria-label="Results, for a grown-up">📋</button>'), () => { done = false; begin(); }, { score: right });
  o.querySelector('.show-results')?.addEventListener('click', (e) => { e.currentTarget.outerHTML = results(all, session); wire(o, all); }); wire(o, all);
}
function results(all, session) {
  const same = (s) => s.who === session.who && s.signs === session.signs && (s.props ?? true) === session.props, mine = session.trials, pool = all.filter(same).flatMap((s) => s.trials), n = all.filter(same).length;
  const row = (a) => { const t = mine.find((l) => l.action === a.id), p = pool.filter((l) => l.action === a.id), ok = p.filter((l) => l.ok).length; return t ? `<tr class="${t.ok ? '' : 'bad'}"><td>${a.icon} ${a.say}</td><td>${t.ok ? 'right' : 'took it for ' + BY[t.picked].say}</td><td>${(t.ms / 1000).toFixed(1)} s</td><td>${ok}/${p.length}</td></tr>` : ''; };
  return `<div class="results"><p><b>${mine.filter((l) => l.ok).length} of ${mine.length} right</b>, median ${(med(mine.map((l) => l.ms)) / 1000).toFixed(1)} s to answer. Guessing would get about half. ${session.who === 'adult' ? 'Grown-up version: the word was written.' : 'Child version: the recording only.'}${session.signs ? '' : ' No Zs, notes or drops.'}${session.props ? '' : ' Nothing held: no cup, bowl, broom, stool, mat or basin.'}</p>
  <table><tr><th>Shown beside its likeliest mix-up</th><th>This time</th><th>Took</th><th>${n === 1 ? 'The one round here' : 'All ' + n + ' rounds here'}</th></tr>${LIST.map(row).join('')}</table>
  <button data-do="copy">Copy every round (JSON)</button><button data-do="clear">Forget the rounds on this device</button></div>`;
}
function wire(o, all) { o.querySelectorAll('[data-do]').forEach((b) => b.addEventListener('click', async () => { if (b.dataset.do === 'copy') { try { await navigator.clipboard.writeText(JSON.stringify(all)); b.textContent = 'Copied'; } catch { b.textContent = 'Could not copy'; } } else { localStorage.removeItem(KEY); b.textContent = 'Forgotten'; } })); }
function begin() { log = []; streak = 0; queue = trials(); total = queue.length; if (!total) return nothing(); strip = progressStrip(shell, total, '⭐'); next(); }
/** No recording could be loaded (offline, or the kit moved): the child version has nothing to ask, and says so instead of showing two silent pictures. */
function nothing() { done = true; const o = document.body.appendChild(el('div', 'nothing', '<span class="need" aria-hidden="true">🎙️<s></s></span><p>The recordings could not be loaded, so there is nothing to ask. Check the connection and open the page again.</p>')); o.setAttribute('role', 'alert'); }

let then = 0, time = 0; // each picture's camera steps back for somebody lying down or jumping
function frame(now) {
  requestAnimationFrame(frame); const real = (now - then) / 1000 || 0.016, dt = Math.min(0.05, real); then = now; time += dt; S.pace(real); const gl = S.gl; gl.setScissorTest(false); gl.setViewport(0, 0, S.W, S.H); gl.setClearColor('#fff8ec'); gl.clear(); gl.setScissorTest(true);
  for (const s of stages) { if (!s.rect) continue; s.actor.update(dt); const v = ACTIONS[s.id]?.travel ?? 0, k = (time * v) % 0.62, yaw = 0.35 + (s.actor.rig.V[4] || 0); s.dots.position.set(-Math.sin(yaw) * k, 0, -Math.cos(yaw) * k); const V = s.actor.rig.V, flat = Math.abs(V[3]) + Math.abs(V[5]) > 0.9, tall = ACTIONS[s.id]?.tall, e = calm() ? 1 : Math.min(1, dt * 5); s.y += ((flat ? 0.48 : tall ? 1.08 : 0.8) - s.y) * e; s.h += ((flat ? 1.1 : tall ? 1.22 : 0.93) - s.h) * e; const big = s.actor.rig.opts.size * (0.55 + 0.45 * s.actor.rig.opts.head), d = s.k * s.h * big; s.cam.position.set(0, s.y * big + d * 0.2, d); s.cam.lookAt(0, s.y * big, 0); gl.setViewport(...s.rect); gl.setScissor(...s.rect); gl.render(s.scene, s.cam); }
}
fit(); requestAnimationFrame(frame);
shell = createShell({ replay: play, answerable: true, onIdle: () => { if (!done && cur) play(); },
  async onStart() { shell.unlock(); const c = await loadContent(); for (const a of LIST) if (a.word) words[a.id] = c.words.find((w) => w.id.startsWith(a.word)) ?? null; const ids = Object.keys(words).filter((id) => words[id]), got = await audio.preload(ids.map((id) => words[id].audio)); ids.forEach((id, i) => { if (!got[i]) words[id] = null; }); begin(); } }); // a clip that did not load is treated as a clip that does not exist
window.__game = { stages, get cur() { return cur; }, get log() { return log; }, get done() { return done; }, get left() { return queue.length; }, get total() { return total; }, get frames() { return S.frames; }, get ms() { return S.ms; }, answer, words, adult: ADULT, props: PROPS };
