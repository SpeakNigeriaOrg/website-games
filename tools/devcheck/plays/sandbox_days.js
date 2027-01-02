// Who Is Calling? (sandbox/?day=1..6, days.js): plays one day by ear only, as somebody who knows the words, and makes one wrong word on purpose first where the day has one.
// Every call must be answered, every word that was only heard must earn its star, except the one that was got wrong, and the last card must lead on.
// @run sandbox --query=day=1
// @run sandbox --query=day=2
// @run sandbox --query=day=3
// @run sandbox --query=day=4
// @run sandbox --query=day=5
// @run sandbox --query=day=6
// @realtime
const G = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms)), tray = document.querySelector('#tray'), cv = document.querySelector('#c'), box = () => document.querySelector('#call'); let id = 700;
const fire = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: id, pointerType: 'mouse', button: 0 }));
const drag = async (key, x, y) => { const c = tray.querySelector(`[data-key="${key}"]`); if (!c) throw new Error('no card ' + key); id++; c.scrollIntoView({ inline: 'center', block: 'nearest' }); await wait(60); const b = c.getBoundingClientRect(), x0 = b.left + b.width / 2, y0 = b.top + b.height / 2; fire(c, 'pointerdown', x0, y0); for (let k = 1; k <= 14; k++) { fire(cv, 'pointermove', x0 + (x - x0) * k / 14, y0 + (y - y0) * k / 14); await wait(16); } await wait(60); fire(cv, 'pointerup', x, y); };
box().querySelector('button').click(); await wait(300); let st = G.day, moves = 0, heard = 0, lost = 0, seen = -1, tried = false; const log = [], lostAt = []; const t0 = performance.now();
while (!(st = G.day).over) {
  if (performance.now() - t0 > 100000) throw new Error(`call ${st.i} (${st.want}) was never answered: ${JSON.stringify(st)} last moves ${log.slice(-6).join(' ')} there ${JSON.stringify(G.bodies()).slice(0, 400)}`);
  if (st.missed && !st.open && !lostAt.includes(st.i)) { lostAt.push(st.i); log.push(`[${st.i} ${st.want}: ${box().querySelector('p')?.textContent ?? 'no note'}]`); } if (st.resting) { await wait(200); continue; } if (st.i !== seen) { seen = st.i; if (!st.open) heard++; }
  if (!tried && st.want === 'pana' && !st.open && tray.querySelector('[data-key="da"]') && G.dayHint(true)?.key === 'pa') { tried = true; const h = G.dayHint(true); await drag('da', h.to.x, h.to.y); await wait(1500); const note = box().querySelector('p')?.textContent ?? ''; if (!/Listen again/.test(note) || G.day.i !== st.i) throw new Error('a wrong word was not noticed: ' + note); lost++; continue; }
  const h = G.dayHint(true); if (h) { moves++; log.push(`${h.key}@${Math.round(h.to.x)},${Math.round(h.to.y)}`); await drag(h.key, h.to.x, h.to.y); await wait(800); } else await wait(200);
}
await wait(400); if (st.stars !== heard - lost) throw new Error(`${st.stars} stars for ${heard} words only heard, ${lost} wrong first. ${log.join(' ')}`); if (!box().querySelector('.go')) throw new Error('nothing leads on from the last card');
const kept = JSON.parse(localStorage.getItem('yard-days-v1') ?? '{}'); if (kept[st.n] !== st.stars) throw new Error('the stars were not kept'); if (document.documentElement.scrollWidth > innerWidth) throw new Error('wider than the screen');
return `day ${st.n}: ${st.calls} calls, ${moves} moves, ${st.stars} of ${heard} by ear, ${lost} wrong first, ${Math.round((performance.now() - t0) / 1000)} s`;
