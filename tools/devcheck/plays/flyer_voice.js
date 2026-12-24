// Ẹyẹ flown by a sung voice (a wav as the microphone): does the bird reach all three heights?
// @byhand it needs a wav of a sung voice given to Chrome as its microphone (dev/games/README.md, "--use-file-for-fake-audio-capture")
// @realtime
const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms)); document.getElementById('mic').click(); await wait(600);
if (!document.getElementById('mic').classList.contains('on')) throw new Error('mic did not start');
const n = { low: 0, mid: 0, high: 0 }; const t0 = performance.now(); let k = 0;
while (performance.now() - t0 < 30000) { if (!g.auto && performance.now() - t0 > 14000) { const y = g.S.to; n[y < 6.5 ? 'low' : y > 11.5 ? 'high' : 'mid']++; k++; } await wait(30); }
if (Math.min(n.low, n.mid, n.high) < k * 0.08) throw new Error('voice does not reach every height ' + JSON.stringify(n)); return JSON.stringify(n);
