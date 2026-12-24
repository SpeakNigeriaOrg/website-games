// Ẹyẹ: a whole round by finger, with one wrong gate on the second word.
const g = window.__game, c = document.getElementById('c'), wait = (ms) => new Promise((r) => setTimeout(r, ms)), log = [];
const until = async (f, ms = 40000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('timeout phase=' + g.phase + ' word=' + g.word); await wait(20); } };
const move = (type, y) => c.dispatchEvent(new PointerEvent(type, { clientX: innerWidth / 2, clientY: y, pointerId: 1, bubbles: true }));
const t0 = performance.now(), f0 = g.frames; let miss = 0, aimed = null, shots = 0, down = false, lastCount = 0, tShot = 0;
while (!document.querySelector('.finale')) {
  if (performance.now() - t0 > 170000) throw new Error('round too long; phase=' + g.phase);
  const next = g.gates.find((q) => q.done == null);
  if (!g.auto && next && next !== aimed && next.s - g.S.s < g.S.v * 1.05) {
    aimed = next; let tone = next.tone; if (g.count === 1 && !miss) { miss = 1; tone = tone === 'high' ? 'low' : 'high'; }
    move(down ? 'pointermove' : 'pointerdown', g.screenY(g.BAND[tone])[1]); down = true;
  }
  const near = next && next.s - g.S.s < 34; if (near && performance.now() - tShot > 2600 && shots < 9) { tShot = performance.now(); window.__shot('fly' + shots++ + (g.auto ? 'auto' : '')); }
  if (g.count !== lastCount) { lastCount = g.count; log.push(`${g.word}(help ${g.help})`); if (lastCount < 3) { await wait(350); window.__shot('boost' + lastCount); } }
  await wait(16);
}
const sec = (performance.now() - t0) / 1000; if (g.count !== g.total) throw new Error('unfinished'); if (g.wrong !== 1) throw new Error('expected 1 miss, got ' + g.wrong);
return `pool ${g.pool} words ${g.count} in ${sec.toFixed(0)}s fps ${((g.frames - f0) / sec).toFixed(0)} cpu ${g.busy.toFixed(1)}ms ratio ${g.ratio} calls ${g.info.calls} tris ${g.info.triangles} | ${log.join(' ')}`;
