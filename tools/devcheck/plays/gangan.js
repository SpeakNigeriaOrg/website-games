// Gángan: a whole round by touch. One wrong stroke on the second word, one wrong lantern in the first "who?".
const g = window.__game, c = document.getElementById('c'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f, ms = 25000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('timeout; phase=' + g.phase + ' word=' + g.word); await wait(30); } };
const touch = (x, y) => { for (const type of ['pointerdown', 'pointerup']) c.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 1, bubbles: true })); };
const log = [], tones = ['high', 'mid', 'low']; let n = 0, whoN = 0;
if (new URLSearchParams(location.search).has('mic')) { const [x, y] = g.micAt(); touch(x, y); await until(() => g.mic === 'on', 12000); log.push('mic on'); }
await until(() => g.phase === 'play' && !g.locked);
window.__shot('play');
while (true) {
  await until(() => (['play', 'who'].includes(g.phase) && !g.locked) || g.phase === 'dance' || g.phase === 'done');
  if (g.phase === 'dance' || g.phase === 'done') break;
  if (g.phase === 'who') {
    const a = g.answer; window.__shot('who' + whoN); await wait(250);
    if (whoN++ === 0) { const [x, y] = g.box((a + 1) % g.choices); touch(x, y); if (g.phase === 'who') throw new Error('wrong lantern ignored'); await until(() => g.phase === 'who' && !g.locked); }
    const [x, y] = g.box(g.answer); touch(x, y); log.push('who:' + g.word); await until(() => g.phase !== 'who'); continue;
  }
  const w = g.word, lit = g.lit, shown = g.shown; // shown: its answer had the ring, so no lantern goes up yet
  if (n === 1) { const wrong = tones.find((t) => t !== g.next); touch(innerWidth / 2, g.bandY(wrong)); if (g.misses !== 1) throw new Error('miss not counted'); await wait(150); window.__shot('miss'); await wait(250); }
  let guard = 0; while (g.phase === 'play' && guard++ < 9) { touch(innerWidth / 2, g.bandY(g.next)); await wait(180); }
  if (n === 0) { await wait(1500); window.__shot('light'); }
  if (g.mic === 'on') { await until(() => g.turn === 'voice'); await wait(1500); window.__shot('voice' + n); await until(() => g.turn !== 'voice'); log.push('heard ' + g.heard); }
  await until(() => (shown ? g.phase === 'listen' || g.phase === 'play' : g.lit === lit + 1)); if (shown && g.lit !== lit) throw new Error('a shown word was counted'); log.push(`${w}(help ${g.help})`); n++;
}
await wait(2600); window.__shot('dance'); for (const t of ['high', 'low', 'mid']) { touch(innerWidth / 2, g.bandY(t)); await wait(120); } window.__shot('dance2');
await until(() => document.querySelector('.finale'), 40000); await wait(500); window.__shot('finale');
if (g.lit !== g.total) throw new Error(`lit ${g.lit} of ${g.total}`);
return `pool ${g.pool} lit ${g.lit}/${g.total} | ${log.join(' ')}`;
