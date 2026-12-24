// Engine feel pass, early touches, on Puppet Theatre.
// Free play: a second choice made while the first one's word is still being said is taken at once (until 2026-12-23 it was
// dropped, and this script expected the lock that dropped it).
// The game: the narrator's sentence is a closed prompt, so its lock ends with unlock(). An impatient finger keeps touching
// an action while it is locked: the last early touch must be applied at the unlock, and each must have been felt (the
// engine counts it). One touch made long before the unlock must NOT be applied.
const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f, ms = 40000, what = 'timeout') => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error(what); await wait(20); } };
const pe = (type, node) => { const r = node.getBoundingClientRect(); node.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerId: 7, pointerType: 'touch', isPrimary: true })); };
const tap = async (node) => { pe('pointerdown', node); await wait(50); pe('pointerup', node); };
const locked = () => document.body.classList.contains('locked'), L = window.__feelLocks;
await until(() => !g.locked && g.mode === 'free', 40000, 'free play did not open');
// 1. free play: animal, then action while the animal's word still plays; the scene follows. Three plays open the game.
let quick = 0;
for (let k = 0; k < 3; k++) {
  await until(() => !g.locked && !g.showing, 20000, 'free play did not reopen');
  await tap(g.pickEl(g.subjects[k])); await wait(60);
  const during = !!document.querySelector('.pick.subject.speaking');
  await tap(g.pickEl(g.actions[k]));
  if (g.selected.action !== g.actions[k]) throw new Error('an action touched while the animal was being named was dropped');
  if (during) quick++;
  await until(() => g.showing, 8000, 'no show after two quick choices');
}
if (!quick) throw new Error('no choice was made during a word: nothing tested');

// 2. early touches right up to the unlock of the narrator's sentence: the last one is applied
await until(() => g.mode === 'game' && g.want && locked(), 20000, 'the narrator did not ask');
const a = g.actions[0], before = L.buffered;
let early = 0;
while (locked() && L.buffered === before) { await tap(g.pickEl(a)); early++; await wait(40); }
await until(() => L.buffered > before && g.selected.action === a, 1500, 'the early touch was not applied at the unlock');
window.__shot('buffered-choice');

// 3. a touch made long before the unlock is dropped
const turn = g.turnNo;
await until(() => !g.locked, 20000);
await tap(g.pickEl(g.want.action)); await wait(60); await tap(g.pickEl(g.want.subject));
await until(() => g.turnNo > turn && g.want && !g.showing && document.querySelector('.pick.speaking'), 30000, 'no second question');
const n = L.buffered;
await tap(g.pickEl(g.actions[1]));            // one touch at the very start of the sentence
const t0 = performance.now();
await until(() => !locked(), 15000);
const lockMs = performance.now() - t0;
await wait(400);
if (lockMs < 400) throw new Error('lock too short to test dropping: ' + Math.round(lockMs) + ' ms');
if (g.selected.action || L.buffered !== n) throw new Error(`a touch ${Math.round(lockMs)} ms before the unlock was applied`);
return `quick choices taken during a word ${quick}/3 | early touches ${early}, applied at unlock | touch ${Math.round(lockMs)} ms early dropped | locks over budget ${L.over}/${L.count}`;
