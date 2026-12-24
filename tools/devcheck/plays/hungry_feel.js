// Engine feel pass, played on Hungry Goat with touches as a finger makes them (pointerdown, 120 ms, pointerup):
// the choice is taken on touch-DOWN (before the finger lifts) and the plate squashes; the home button wakes on the
// first touch and does not leave; the sound bus and the music hook exist and the music is off; a round finished
// (none under REDUCED=1, where the confetti must not fly either); a round finished
// faster than the stored best shows the gold "new best" at the finale, and the best is stored per game and level.
const g = window.__game, E = await import('../engine/engine.js');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f, ms = 30000, what = 'timeout') => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error(what); await wait(40); } };
const pe = (type, node) => { const r = node.getBoundingClientRect(); node.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerId: 3, pointerType: 'touch', isPrimary: true })); };
const kit = Object.fromEntries((await (await fetch('../content/content.json')).json()).words.map((w) => [w.id, w.image]));
const plate = (id) => [...document.querySelectorAll('.plate')].filter((b) => kit[id] && decodeURI(b.querySelector('img')?.src ?? '').endsWith(kit[id])).at(-1) ?? null;
const log = [];

// the mix
if (!E.audio.bus?.master || !E.audio.bus.speech || !E.audio.bus.sfx || !E.audio.bus.music) throw new Error('no sound bus');
if (E.music.playing) throw new Error('music is on by default');
E.music.start(); if (!E.music.playing) throw new Error('music.start did nothing'); await wait(500); E.music.stop();
log.push('bus + music hook ok');

// the way home: visible, and one touch during play only wakes it
const home = document.querySelector('.home-btn');
if (!home || !home.getClientRects().length) throw new Error('no home button');
const hr = home.getBoundingClientRect();
if (hr.width < 40 || hr.left < 0 || hr.top < 0) throw new Error('home button badly placed ' + JSON.stringify(hr));
await until(() => !g.locked, 30000, 'never unlocked');
home.click(); await wait(200);
if (!home.classList.contains('armed') || !location.pathname.includes('hungry')) throw new Error('first touch on home did not just wake it');
window.__shot('home-armed');
await wait(2800);
if (home.classList.contains('armed')) throw new Error('home button stayed awake');
log.push('home wakes, sleeps');

// an old slow best, so this round beats it
const id = E.best.id();
localStorage.setItem(E.best.key, JSON.stringify({ [id]: { ms: 600000, n: 1, t: 1 } }));

let downTaken = 0, turns = 0;
for (let i = 0; i < 40 && !g.finished; i++) {
  await until(() => g.finished || !g.locked); if (g.finished) break;
  const b = plate(g.want); if (!b) throw new Error('no plate for ' + g.want);
  pe('pointerdown', b);
  // taken before the finger lifts: the game is busy with this choice already
  if (g.locked) downTaken++;
  if (i === 0) { await wait(60); const squash = b.getAnimations().some((a) => a.effect?.getKeyframes().some((k) => 'scale' in k)); if (squash === E.reducedMotion()) throw new Error(E.reducedMotion() ? 'a squash under reduced motion' : 'no squash on touch-down'); window.__shot('touch-down'); }
  await wait(120); pe('pointerup', b); turns++;
  await wait(150);
}
await until(() => g.finished, 20000, 'no finale');
if (downTaken !== turns) throw new Error(`only ${downTaken} of ${turns} choices were taken on touch-down`);
log.push(`${turns} choices taken on touch-down`);
await until(() => document.querySelector('.finale-best'), 3000, 'no best shown at the finale');
const fb = document.querySelector('.finale-best');
if (!fb.classList.contains('new') || !fb.querySelector('.fb-best')) throw new Error('a beaten best was not celebrated: ' + fb.outerHTML);
const stored = E.best.read()[id];
if (!(stored.ms < 600000) || stored.n !== 2) throw new Error('best not stored: ' + JSON.stringify(stored));
await wait(E.reducedMotion() ? 500 : 1200); window.__shot('new-best'); await wait(700);
log.push(`new best ${fb.querySelector('.fb-best').textContent} stored as ${id}`);
// the next round is slower than a 1 s best: the round and the best are shown side by side, no fuss
localStorage.setItem(E.best.key, JSON.stringify({ [id]: { ms: 1500, n: 2, t: 1 } }));
document.querySelector('.again-btn').click();
for (let i = 0; i < 40 && !g.finished; i++) { await until(() => g.finished || !g.locked); if (g.finished) break; const b = plate(g.want); pe('pointerdown', b); await wait(100); pe('pointerup', b); await wait(150); }
await until(() => g.finished && document.querySelector('.finale-best'), 20000, 'no second finale');
const fb2 = document.querySelector('.finale-best');
if (fb2.classList.contains('new') || !fb2.querySelector('.fb-now') || fb2.querySelector('.fb-best').textContent !== '🏆0:02') throw new Error('second finale wrong: ' + fb2.outerHTML);
await wait(900); window.__shot('not-best');
log.push('slower round shows both, no fuss');
return log.join(' | ') + ` | locks over budget ${window.__feelLocks.over}/${window.__feelLocks.count}`;
