// Where Is It?, played by a robot. --query=who=...  (what it does with each thing it is asked to put away)
//   listen     puts every thing where the sentence says, with real pointer events: by dragging on odd turns, by touching the thing and then the place on even ones. One wrong place on purpose.
//   furniture  knows the thing and the furniture but not the place word: always the right furniture, any of its three places
//   any        any of the six marked places
//   on         always the place on top of the right furniture
// The three guessers guess on the first try of each turn and are put right on the second. Only first tries are counted.
// who=listen also walks through Look first: names on the first touch, a sentence on the second, and the brother coming in by himself. &rounds=n plays n rounds and adds up first tries.
const g = window.__game, q = new URLSearchParams(location.search), who = q.get('who') ?? 'listen', rounds = +(q.get('rounds') ?? 1), pause = (ms) => new Promise((r) => setTimeout(r, ms)), view = document.getElementById('view'), balloon = document.getElementById('balloon'), label = document.getElementById('label'), t0 = Date.now(), notes = [];
const until = async (f, ms, why) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('timeout ' + why); await pause(30); } };
const pe = (type, x, y) => view.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 5, pointerType: 'touch', isPrimary: true, button: 0 }));
const mid = (id) => { const r = g.room.rectOf(id); return [r.x + r.w / 2, r.y + r.h / 2]; };
async function still() { for (let w = 9, n = 0; n < 3;) { const y = g.room.view.yaw; n = Math.abs(y - w) < .002 ? n + 1 : 0; w = y; await pause(40); } await pause(120); }
async function tapAt(x, y) { pe('pointerdown', x, y); await pause(50); pe('pointerup', x, y); }
async function tap(id) { const r = g.room.rectOf(id); for (const [u, v] of [[.5, .5], [.3, .4], [.7, .4], [.5, .8], [.5, .2], [.15, .3], [.85, .3], [.2, .8], [.8, .8]]) { const x = r.x + r.w * u, y = r.y + r.h * v; if (g.room.pick(x, y, g.seen) === id) return tapAt(x, y); } throw new Error('in view but no touch reaches it: ' + id); }
/** Marks up by touching the thing; the stage turned (Turn button) until the place can be seen; then a drag or a touch. */
async function put(slot, drag) {
  if (who !== 'listen') { if (!document.querySelector('.mark')) document.querySelector(`#hot [data-thing=${g.turn.line.thing}]`).click(); await until(() => document.querySelector(`.mark[data-choice=${slot}]`), 9000, 'marks'); document.querySelector(`.mark[data-choice=${slot}]`).__tap(); return; } // the guessers' hands are not what is being tested
  const id = g.turn.line.thing; await still(); if (!Object.keys(g.marks).length) { await tapAt(...mid(id)); await until(() => Object.keys(g.marks).length, 8000, 'marks'); }
  for (let i = 0; i < 12 && !g.marks[slot]; i++) { document.getElementById('turn').click(); await pause(500); await still(); } if (!g.marks[slot]) throw new Error('place never seen: ' + slot);
  const m = g.marks[slot]; if (!drag) return tapAt(m.x, m.y);
  const [x, y] = mid(id), tx = m.x, ty = m.y + 34; pe('pointerdown', x, y); for (let i = 1; i <= 8; i++) { await pause(20); pe('pointermove', x + (tx - x) * i / 8, y + (ty - y) * i / 8 - Math.sin(i / 8 * Math.PI) * 40); } await pause(60); if (g.turns === 1) { window.__shot('carry'); await pause(300); } if (!document.querySelector('.mark.near')) { window.__shot('nomark'); await pause(400); throw new Error(`no mark lit under the carried thing: ${slot} ${JSON.stringify([m, x, y, g.marks, g.asking?.line.thing, g.room.view.yaw])}`); }; pe('pointerup', tx, ty);
}
await until(() => g.started, 30000, 'start');
if (who === 'listen') {
  await pause(1500); await still(); let n = 0; for (const id of ['irori_pillow', 'awo_plate', 'ketekete_donkey', 'tree']) {
    await until(() => g.seen.includes(id), 3000, id); n = g.LOG.length; await tap(id); await until(() => g.up === id, 1000, 'card of ' + id); if (label.querySelector('.w').textContent !== g.names[id].display) throw new Error('card'); if (g.names[id].url) { await until(() => g.LOG.length > n, 9000, 'name of ' + id); if (g.LOG[n] !== g.names[id].display) throw new Error('first touch said ' + g.LOG[n]); } if (!label.querySelector('.more')) throw new Error('no cue: ' + id); await pause(250); if (id === 'irori_pillow') window.__shot('name'); await pause(1200);
    n = g.LOG.length; await tap(id); await until(() => g.LOG.length > n, 9000, 'sentence of ' + id); if (!g.lines.some((l) => (l.thing === id || l.of === id) && l.display === g.LOG[n])) throw new Error('second touch said ' + g.LOG[n]); await until(() => balloon.classList.contains('text'), 1000, 'balloon'); if (!balloon.querySelector('.own')) throw new Error('place word not lit'); await pause(500); if (id === 'irori_pillow') window.__shot('sentence'); await pause(500);
  }
  await tap('ife_cup'); await until(() => g.mode === 'put', 25000, 'the brother to come in by himself'); await until(() => balloon.classList.contains('task'), 9000, 'his English line'); await pause(300); window.__shot('steps-in'); await pause(300);
} else g.set('put');
const all = []; let wrongDone = who !== 'listen';
for (let r = 0; r < rounds; r++) {
  if (r) { document.querySelector('.finale')?.remove(); g.set('put'); await pause(300); } let k = 0;
  while (!g.finished) {
    if (Date.now() - t0 > 1500000) throw new Error('no end'); if (!g.asking) { await pause(40); continue; }
    const t = g.turn, l = t.line; await until(() => t.said && performance.now() - t.said > 600, 25000, 'his sentence'); if (who === 'listen') { if (balloon.querySelector('[data-i]')) throw new Error('his words are written before the answer'); if (k < 2) window.__shot('ask' + k); await pause(300); }
    const mine = g.GROUPS[l.of], pickOne = (a) => a[Math.random() * a.length | 0]; let s = who === 'listen' ? l.at : who === 'furniture' ? pickOne(mine) : who === 'on' ? mine[0] : pickOne(t.choices);
    if (who !== 'listen' && t.misses) s = l.at; // only first tries are counted: after a miss the guesser is told
    if (!t.choices.includes(s)) s = t.choices[0]; if (!wrongDone && k === 2) { wrongDone = true; s = mine.find((x) => x !== l.at); const n = g.LOG.length; await put(s, true); await pause(900); window.__shot('wrong'); await until(() => g.LOG.length > n && g.LOG.at(-1) === l.display, 25000, 'the sentence again after a wrong place'); await until(() => g.asking, 9000, 'another go'); s = l.at; }
    if (who === 'listen' && !Object.keys(g.marks).length) { await tapAt(...mid(l.thing)); await pause(500); window.__shot('marks' + k); await pause(250); }
    await put(s, k++ % 2 === 1 || who !== 'listen'); await until(() => g.turn !== t || g.finished || t.phase === 'found' || t.res, 30000, 'taken');
    if (who === 'listen') { await until(() => balloon.classList.contains('text'), 15000, 'his words'); if (!balloon.querySelector('.own')) throw new Error('place word not lit'); window.__shot('found' + k); await pause(500); } else if (t.phase === 'found') { await pause(520); t.finish(); }
    await until(() => g.turn !== t || g.finished || g.asking, 40000, 'next');
  }
  all.push(...g.RESULTS); notes.push(`${g.stars} of ${g.slots} stars in ${g.turns} turns`);
}
const rel = {}; for (const x of all) { rel[x.rel] ??= [0, 0]; rel[x.rel][1]++; rel[x.rel][0] += x.right; } await pause(1200); if (who === 'listen') window.__shot('finale');
return `${who}: first tries ${all.filter((x) => x.right).length} of ${all.length} right (${Object.entries(rel).map(([k, v]) => `${k} ${v[0]}/${v[1]}`).join(', ')}), right furniture ${all.filter((x) => x.furniture).length} | ${notes.join('; ')} | ${Math.round((Date.now() - t0) / 1000)} s` + (who === 'listen' ? ' | ' + all.map((x) => x.line + ' > ' + x.put).join(' / ') : '');
