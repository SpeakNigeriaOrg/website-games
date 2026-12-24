// Syllable Kitchen: a whole round; on the second order a wrong vowel (or tone) first.
const g = window.__game, c = document.getElementById('c'), wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f, what, ms = 25000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('timeout ' + what + ' phase=' + g.phase); await wait(30); } };
const ev = (type, [x, y]) => c.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 1, bubbles: true })), find = (k, t) => g.items.find((i) => i.kind === k && i.text === t);
const tap = async (it) => { await until(() => it.state === 'home' && !it.path, 'item home'); const p = g.screen(it.at); ev('pointerdown', p); ev('pointerup', p); await wait(60); };
const drag = async (it) => { const a = g.screen(it.at), b = g.screen([0, 1.5, -0.5]); ev('pointerdown', a); for (let k = 1; k <= 8; k++) { ev('pointermove', a.map((q, i) => q + (b[i] - q) * k / 8)); await wait(20); } ev('pointerup', b); };
let n = 0; const t0 = performance.now(), f0 = g.frames;
while (g.phase !== 'done') {
  await until(() => (g.phase === 'cook' && g.cooked === n) || g.phase === 'done', 'order'); if (g.phase === 'done') break; const o = g.order, x = o.x; await wait(900); if (n < 5) window.__shot('order' + n);
  if (n === 1) { const v = o.vs.find((q) => q !== x.v), k = o.cs.find((q) => q !== x.c); if (v) { await tap(find('c', x.c)); await tap(find('v', v)); } else { await tap(find('v', x.v)); await tap(find('c', k)); } if (o.tones) await tap(find('t', x.tone)); await until(() => g.misses === 1 && g.phase === 'cook', 'miss'); await wait(300); if (v ? find('c', x.c).state !== 'in' : find('v', x.v).state !== 'in') throw new Error('the right half should have stayed'); await tap(v ? find('v', x.v) : find('c', x.c)); if (o.tones) await tap(find('t', x.tone)); }
  else { await drag(find('c', x.c)); await tap(find('v', x.v)); if (o.tones) await tap(find('t', x.tone)); }
  await until(() => g.phase === 'taste', 'taste'); await wait(700); if (n === 0) window.__shot('taste'); await wait(1300); if (n < 3) window.__shot('dish' + n); await until(() => g.cooked === n + 1, 'cooked'); n++;
}
await until(() => document.querySelector('.finale'), 'finale'); const s = (performance.now() - t0) / 1000; return `${n} cooked in ${s.toFixed(0)}s fps ${((g.frames - f0) / s).toFixed(0)} calls ${g.info.calls} | ${g.log.join(' ')}`;
