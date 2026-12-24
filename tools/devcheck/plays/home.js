// Ilé: a whole round by dragging, with one wrong thing on the third request.
const g = window.__game, c = document.getElementById('c'), wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f, what, ms = 30000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('timeout ' + what + ' phase=' + g.phase + ' req=' + g.req?.id); await wait(30); } };
const ev = (type, [x, y]) => c.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 1, bubbles: true }));
const carry = async (n, to, shot) => { const t = g.stage.things.get(n), a = g.stage.screen([t.at[0], t.at[1] + 0.25, t.at[2]]), b = g.stage.screen(g.PLACES[to]); b[1] += 18; if (g.stage.pick(...a)?.n !== n) throw new Error(`touching ${n} picks ${g.stage.pick(...a)?.n}`); ev('pointerdown', a); for (let k = 1; k <= 10; k++) { ev('pointermove', a.map((q, i) => q + (b[i] - q) * k / 10)); await wait(22); if (k === 7 && shot) { window.__shot(shot); await wait(260); } } ev('pointerup', b); };
const t0 = performance.now(), f0 = g.frames; let n = 0, missed = false; await wait(300); window.__shot('room');
while (g.phase !== 'done') {
  await until(() => (g.phase === 'ask' && g.done === n) || g.phase === 'done', 'ask'); if (g.phase === 'done') break; const r = g.req;
  if (n === 0) { await wait(2600); window.__shot('teach'); await wait(400); } else await wait(700);
  if (n === 2 && !missed) { missed = true; const need = (r.do ?? []).map((d) => d[0]), bad = [...g.stage.things.keys()].find((k) => !need.includes(k)); await carry(bad, 'gran'); await until(() => g.misses === 1, 'miss'); await wait(1300); }
  if (r.tap) ev('pointerdown', g.stage.screen(g.PLACES[r.tap])); else for (const [th, to] of [...g.left]) { await carry(th, g.place(to), n === 1 ? 'carry' : ''); await wait(500); }
  await until(() => g.done === n + 1 || g.phase === 'done', 'done ' + r.id); await wait(500); window.__shot('did' + n + r.id); n++;
}
await until(() => document.querySelector('.finale'), 'finale'); const s = (performance.now() - t0) / 1000; if (n !== g.total) throw new Error(n + ' of ' + g.total);
return `${n} requests in ${s.toFixed(0)}s fps ${((g.frames - f0) / s).toFixed(0)} calls ${g.info.calls} tris ${g.info.triangles} | ${g.log.join(' ')}`;
