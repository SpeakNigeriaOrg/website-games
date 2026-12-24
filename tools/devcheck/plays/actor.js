// The Actor (stage): every action once on the child (a picture of each), a change of star, then eight make a show.
for (let i = 0; i < 150 && !window.__game; i++) await new Promise((r) => setTimeout(r, 100)); document.querySelector('.start-btn')?.click(); // a slow run may reach here before the page is up
const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms)), t0 = performance.now();
for (let i = 0; i < 100 && !Object.keys(g.words).length; i++) await wait(50);
const missing = g.LIST.filter((a) => a.word && !g.words[a.id]).map((a) => a.id); if (missing.length) throw new Error('no recording found for ' + missing);
const down = (e) => e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 }));
const quick = new URLSearchParams(location.search).has('quick'), AT = { sleep: 1200, run: 500, walk: 600, eat: 650, drink: 1700, cry: 700, laugh: 600, dance: 500, jump: 950, fall: 1500, sing: 700, sit: 2200, wash: 900, sweep: 600, wave: 500, kneel: 2400, prostrate: 3300, read: 900, play: 500, call: 700 };
// the first four on the child, then somebody else comes forward and the show starts at eight
const order = g.LIST.map((a) => a.id), mouths = []; let n = 0; // sleep has syllable timings, run has none: both must open the mouth
for (const id of order) {
  if (g.showing) break; if (n === 4) { down(document.querySelectorAll('.face')[2]); await wait(900); if (g.star.who !== 'mum' && g.cast.length > 2) throw new Error('star is ' + g.star.who); }
  down(document.querySelector(`.act[data-act="${id}"]`)); if (g.star.id !== id) throw new Error(id + ' did not start on touch-down: ' + g.star.id);
  let open = 0; const until = performance.now() + (n < 2 ? Math.max(AT[id], g.words[id].durationS * 1000 + 600) : quick ? 350 : AT[id]); while (performance.now() < until) { open = Math.max(open, g.star.rig.say); await wait(16); } if (n < 2) mouths.push(id + ' ' + open.toFixed(2));
  if (n < 2 && open < 0.3) throw new Error('the mouth did not follow the word ' + id + ' (' + (g.words[id].alignStatus === 'ok' ? 'syllable timings' : 'loudness') + '): ' + open);
  window.__shot('do-' + id); await wait(260); n++;
  if (g.tried.size >= 8) break;
}
await wait(3000); if (!document.querySelector('.finale')) throw new Error('no show after eight');
window.__shot('show'); await wait(300);
const whole = g.frames / (g.ms / 1000), f0 = g.frames, m0 = g.ms; await wait(3000); const fps = (g.frames - f0) / ((g.ms - m0) / 1000);
return `${g.cast.length} people, ${n} actions, mouth opened ${mouths.join(', ')}, fps ${whole.toFixed(1)} over the whole run and ${fps.toFixed(1)} in the show (mean frame ${((g.ms - m0) / (g.frames - f0)).toFixed(1)} ms), sharpness ${g.ratio.toFixed(2)}, script per frame ${(g.cost.act / g.frames).toFixed(1)} ms acting + ${(g.cost.draw / g.frames).toFixed(1)} ms drawing, draws ${g.info.calls}, triangles ${g.info.triangles}, ${/SwiftShader/.test(g.renderer()) ? 'software WebGL' : g.renderer()}, ${((performance.now() - t0) / 1000).toFixed(0)} s`;
