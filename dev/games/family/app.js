// Family Photo: the photographer calls one relative at a time; the child finds them and takes the picture.
// Yorùbá names an aunt or uncle by three facts, one after another: older or younger than your parent, which parent, man or
// woman. Nobody explains this. The calls are ordered so that every new name can be worked out from what is already known:
//   father, mother;  two aunts who differ only in whose sister they are (the child has just met both parents);
//   an uncle beside a known aunt (only man / woman is new);  an uncle on the step above a known one (only older / younger is new).
// When the right one is found the name is said again and each part lights what it means: the step, the parent, the person.
// Tapping somebody else teaches: they say who they are, their own parts light up, and the photographer asks again. A name found only
// that way is called again later, and its picture goes on the strip once it has been found without help (the engine's Queue).
import { HEARD_MS, loadContent, path, createShell, sfx, Queue, memory, progressStrip, finale, shuffle, pick, realTime, setPace, confetti, first as showFirst } from '../engine/engine.js';
import { phrase, preload } from '../engine/sentence.js';
import { PARENTS, KIN, fit } from './fit.js';
import { person, courtyard, step } from './people.js';
import { media } from '../engine/media.js';
setPace(1);
const canvas = document.getElementById('c'), g = canvas.getContext('2d'); let W, H, L, back, T = 0, byId, folk = [], want = null, phase = 'idle', turn = 0, queue, strip, missed = 0, flash = 0, known = [], calls = 0, asking = 0; const lit = { step: null, parent: null, who: null };
const SECOND = path.pickLevel([1, 4, 6]); // calls at the end, over everybody, quick

function layout() {
  const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; canvas.width = W * d; canvas.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); const wide = W > H;
  L = wide ? { W, H, wide, cx: [0.26 * W, 0.74 * W], dx: [0.155 * W, 0, -0.155 * W], rows: [0.6 * H, 0.76 * H, 0.92 * H], stepW: 0.148 * W, h: 0.34 * H, two: 0.036 * W } : { W, H, wide, cx: [0.255 * W, 0.745 * W], dx: [0, 0, 0], rows: [0.36 * H, 0.565 * H, 0.77 * H], stepW: 0.46 * W, h: Math.min(0.165 * H, 0.37 * W), two: 0.108 * W };
  back = document.createElement('canvas'); back.width = W; back.height = H; courtyard(back, L); for (const p of folk) Object.assign(p, place(p));
}
const rowOf = (p) => (p.age === 'egbon' ? 0 : p.age ? 2 : 1), stepX = (side, r) => L.cx[side === 'baba' ? 0 : 1] + L.dx[r] * (side === 'baba' ? 1 : -1), sideX = (p) => stepX(p.side, rowOf(p)); // on a wide screen the steps climb towards the middle
const place = (p) => ({ x: sideX(p) + (p.age ? (p.sex === 'f' ? -1 : 1) * L.two : 0), y: L.rows[rowOf(p)] });
const join = (k) => { const p = { ...k, ...place(k), skin: folk.length + (k.side === 'iya' ? 1 : 0), t: Math.random() * 9, in: 0, wave: 0, joy: 0, glow: 0, blink: 2 + Math.random() * 3 }; folk.push(p); sfx.pop(); return p; };

function draw(dt) {
  T += dt; g.drawImage(back, 0, 0); for (const s of ['baba', 'iya']) for (const r of [0, 1, 2]) { const on = folk.some((p) => p.side === s && rowOf(p) === r); if (on) step(g, stepX(s, r), L.rows[r], L.stepW, s, L.wide ? H - L.rows[r] + 10 : H * 0.034, lit.step && lit.step.side === s && lit.step.row === r); }
  for (const p of [...folk].sort((a, b) => a.y - b.y)) { p.t += dt; p.in = Math.min(1, p.in + dt * 2.2); p.blink -= dt; if (p.blink < -0.12) p.blink = 2 + Math.random() * 3; p.joy = Math.max(0, p.joy - dt * 0.7); p.waveTo = lit.parent === p || lit.who === p || p.joy > 0.2 || phase === 'photo' ? 1 : 0; p.wave += (p.waveTo - p.wave) * Math.min(1, dt * 10); if (p.wave < 0.02) p.wave = 0; p.glow += ((lit.parent === p || lit.who === p ? 1 : 0) - p.glow) * Math.min(1, dt * 12); const e = 1 - (1 - p.in) ** 3, bounce = Math.sin(p.in * Math.PI) * 26; person(g, p.x, p.y - 6 - bounce, L.h * (p.age === 'aburo' ? 0.93 : 1) * mix(0.3, 1, e) * (1 + 0.07 * p.glow), { sex: p.sex, old: p.age === 'egbon', side: p.side, skin: p.skin, t: p.t, wave: p.wave, joy: p.joy, blink: p.blink < 0, glow: p.glow }); }
  // the camera, which calls: it swells while it speaks
  const cx = W / 2, cy = L.wide ? 0.86 * H : 0.905 * H, r = (L.wide ? 0.085 : 0.045) * H * (1 + 0.07 * asking * Math.sin(T * 16)); g.lineWidth = 3; g.strokeStyle = '#3a2118'; g.fillStyle = '#7a4a2a'; g.beginPath(); g.roundRect(cx - r * 1.35, cy - r * 0.85, r * 2.7, r * 1.8, r * 0.25); g.fill(); g.stroke(); g.fillStyle = '#c9a36b'; g.beginPath(); g.roundRect(cx - r * 0.5, cy - r * 1.2, r, r * 0.4, 4); g.fill(); g.stroke(); for (const [q, c] of [[0.68, '#e9d7b0'], [0.5, '#243048'], [0.26, asking ? '#7df0c8' : '#5d79b0']]) { g.fillStyle = c; g.beginPath(); g.arc(cx, cy + r * 0.03, r * q, 0, 7); g.fill(); g.stroke(); }
  if (asking) for (const s of [-1, 1]) for (const k of [0, 1]) { g.globalAlpha = 0.8 - 0.35 * k; g.beginPath(); g.arc(cx, cy, r * (1.75 + k * 0.4 + 0.1 * Math.sin(T * 12)), s > 0 ? -0.45 : Math.PI - 0.45, s > 0 ? 0.45 : Math.PI + 0.45); g.stroke(); } g.globalAlpha = 1;
  if (flash > 0) { // a soft burst at the lens, not a white screen: a full flash every second or so is unkind, and a risk to photosensitive children
    flash = Math.max(0, flash - dt * 3); const k = g.createRadialGradient(cx, cy, 0, cx, cy, H * 0.5); k.addColorStop(0, `rgba(255,255,240,${0.75 * flash})`); k.addColorStop(1, `rgba(255,255,240,${0.12 * flash})`); g.fillStyle = k; g.fillRect(0, 0, W, H); }
}
const mix = (a, b, k) => a + (b - a) * k;

/** Says somebody's name; with `show`, each part lights what it means as it is spoken. */
async function name(p, show) {
  const mine = turn, off = () => { lit.step = lit.parent = lit.who = null; };
  if (show && p.at) { const lead = 40, go = (s, f) => setTimeout(() => { if (mine === turn) f(); }, s * 1000 + lead); go(p.at[0], () => { off(); lit.step = { side: p.side, row: rowOf(p) }; }); go(p.at[1], () => { off(); lit.parent = folk.find((q) => !q.age && q.side === p.side); }); go(p.at[2], () => { off(); lit.who = p; }); } else if (show) lit.who = p;
  const ok = await phrase([byId[p.id]]); if (mine === turn) { if (show) await realTime(260); off(); } return ok;
}
async function ask() { phase = 'ask'; asking = 1; shell.unlock(); const mine = turn; await name(want, false); if (mine === turn || !want) asking = 0; }
const area = (p) => { const near = (d, far) => Math.min(far, ...folk.filter((q) => q !== p && d(q) > 1).map(d)), w = near((q) => (Math.abs(q.y - p.y) < 1 ? Math.abs(q.x - p.x) : 0), L.h * 1.24 * (L.wide ? 0.55 : 0.8)), h = near((q) => (Math.abs(q.x - p.x) < w ? Math.abs(q.y - p.y) : 0), L.h * 1.24); return { x: p.x - w / 2, y: p.y - L.h * 0.5 - h / 2, w, h }; };
/** The first part of an aunt's or uncle's name says only older or younger; nobody can be found by it. The second must have begun too. */
const heardEnough = () => shell.heard(1, HEARD_MS + (want?.age ? (want.at ? want.at[1] - want.at[0] : 0.55) * 1000 : 0));
const decide = () => (want.answer = shell.decision({ options: folk.length, targets: () => folk.map(area) }));
/** Show me first: the ring is on the person who was called. */
const ring = () => { const p = want; if (showFirst.ask(p.id, () => (phase === 'ask' && want === p ? { x: p.x - L.h * 0.34, y: p.y - L.h * 1.1, w: L.h * 0.68, h: L.h * 1.12 } : null))) queue.shown(); };
async function call(p) { want = p; missed = 0; turn++; calls++; shell.question(); decide(); ring(); let done; const end = new Promise((r) => (done = r)); want.done = done; ask(); await end; }

async function choose(p) {
  if (phase !== 'ask' || !want) return; shell.touched(); const mine = ++turn; asking = 0; if (!missed && !heardEnough()) queue.lucky(); want.answer(p === want); showFirst.end(p === want); shell.lock(); phase = 'busy'; // touched before the name was called: a guess
  if (p === want) {
    flash = 1; sfx._noise(0.09, 0.3, 6000, 2500); setTimeout(() => sfx._noise(0.06, 0.2, 3000, 1200), 90); navigator.vibrate?.(15); p.joy = 1; const pic = snap(p); if (queue.done()) strip.add(`<img src="${pic}" alt="">`); queue.remember(p.id); if (!known.includes(p)) known.push(p);
    await realTime(260); if (quick) { await realTime(240); } else { sfx.cheer(); await name(p, true); } if (mine === turn) { const d = want.done; want = null; phase = 'idle'; d(); }
  } else { if (missed++ === 0) queue.miss(); p.joy = 0.5; await name(p, true); if (mine !== turn) return; await realTime(300); if (mine === turn) { decide(); ring(); ask(); } }
}
/** The photograph: that person, cut from the picture on the screen. */
function snap(p) { const c = document.createElement('canvas'), d = canvas.width / W, s = L.h * 0.62; c.width = c.height = 96; c.getContext('2d').drawImage(canvas, (p.x - s / 2) * d, (p.y - L.h * 1.12) * d, s * d, s * d, 0, 0, 96, 96); return c.toDataURL('image/jpeg', 0.85); }

let quick = false;
async function round() {
  folk = []; known = []; quick = false; calls = 0; turn++; const kin = KIN.filter((k) => byId[k.id]), differ = (a, b) => ['age', 'side', 'sex'].filter((k) => a[k] !== b[k]);
  // a first pair told apart by the parent alone, then always somebody one step away from a relative already met
  const pairs = kin.flatMap((a) => kin.filter((b) => a.side === 'baba' && differ(a, b).join() === 'side').map((b) => [a, b])), first = pairs.length ? pick(pairs) : kin.slice(0, 2), later = [], left = kin.filter((k) => !first.includes(k));
  while (left.length) { const met = [...first, ...later], order = ['sex', 'age', 'side'], i = left.map((k, n) => [Math.min(...met.map((m) => { const d = differ(k, m); return d.length * 10 + order.indexOf(d[0]); })), n]).sort((a, b) => a[0] - b[0])[0][1]; later.push(left.splice(i, 1)[0]); }
  const b = join({ ...PARENTS.baba, side: 'baba', sex: 'm' }); await realTime(350); const m = join({ ...PARENTS.iya, side: 'iya', sex: 'f' }); await realTime(600);
  // the calls: both parents, the first two, everybody else as they come, and then anybody, quickly, when the name must be heard to its end
  const all = [...first, ...later, ...(SECOND < 2 ? [b, m] : [])], items = [...shuffle([b, m]), ...shuffle(first), ...later].map((k) => ({ k })); for (let i = 0; i < SECOND; i++) items.push({ k: pick(all.filter((k) => k.id !== items.at(-1).k.id)), quick: true });
  queue = new Queue(items, { key: (it) => it.k.id }); strip = progressStrip(shell, items.length, ''); phase = 'idle'; const here = (k) => folk.find((p) => p.id === k.id);
  for (let it; !queue.finished && (it = queue.next());) {
    if (!here(it.k)) { if (first.includes(it.k)) { for (const k of first) { join(k); await realTime(320); } await realTime(300); } else { join(it.k); await realTime(650); } } else if (it.quick) await realTime(160);
    quick = !!it.quick; await call(here(it.k));
  }
  phase = 'photo'; shell.lock(); await realTime(700); for (const p of folk) p.joy = 1; flash = 1; sfx._noise(0.09, 0.3, 6000, 2500); confetti(W / 2, H * 0.4, 50); await realTime(300); const photo = canvas.toDataURL('image/jpeg', 0.8); await realTime(900); phase = 'done'; finale(`<img src="${photo}" alt="" style="max-width:min(70vw,420px);max-height:46vh;border:10px solid #fff;box-shadow:0 6px 18px rgba(0,0,0,.35);transform:rotate(-2deg)">`, round);
}
canvas.addEventListener('pointerdown', (e) => { const p = folk.filter((q) => q.in > 0.6).map((q) => [Math.hypot((e.clientX - q.x) / (L.wide ? 0.55 : 0.8), e.clientY - (q.y - L.h * 0.5)), q]).sort((a, b) => a[0] - b[0])[0]; if (p && p[0] < L.h * 0.62) choose(p[1]); else if (Math.abs(e.clientX - W / 2) < 60 && e.clientY > (L.wide ? 0.66 : 0.85) * H) shell.doReplay(); });
let at = -1; addEventListener('keydown', (e) => { if (phase !== 'ask' || document.querySelector('.start-overlay, .finale')) return; const row = [...folk].sort((a, b) => a.x - b.x || a.y - b.y); if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { at = (at + (e.key === 'ArrowLeft' ? -1 : 1) + row.length) % row.length; row.forEach((p, i) => (p.glow = i === at ? 2 : 0)); } else if ((e.key === ' ' || e.key === 'Enter') && row[at]) { e.preventDefault(); choose(row[at]); } });
const shell = createShell({ first: true, onStart: async () => { byId = { ...(await loadContent({ voices: 'any' })).byId }; if (!byId[PARENTS.baba.id]) { const c = await (await fetch('../content/content.json')).json(), w = c.words.find((q) => q.id === PARENTS.baba.id); byId[w.id] = { ...w, audio: new URL(media('../content/' + w.audio), location.href).href }; } byId[PARENTS.baba.id] = { ...byId[PARENTS.baba.id], play: PARENTS.baba.play }; preload([PARENTS.baba.id, PARENTS.iya.id, ...KIN.map((k) => k.id)].map((i) => byId[i]).filter(Boolean)); round(); }, answerable: true, replay: async () => { if (want) { turn++; await ask(); } }, onIdle: () => { if (phase === 'ask') { turn++; ask(); } } });
shell.lock(); layout(); addEventListener('resize', layout); let prev = performance.now(); requestAnimationFrame(function f(t) { const dt = Math.min(0.05, Math.max(0, (t - prev) / 1000)); prev = t; draw(dt); requestAnimationFrame(f); });
window.__game = { get phase() { return phase; }, get heard() { return heardEnough(); }, get clean() { return queue?.clean ?? 0; }, get want() { return want && { id: want.id, x: want.x, y: want.y - L.h * 0.5 }; }, get folk() { return folk.map((p) => ({ id: p.id, x: p.x, y: p.y - L.h * 0.5 })); }, get lit() { return { ...lit, parent: lit.parent?.id, who: lit.who?.id }; }, get calls() { return calls; } };
