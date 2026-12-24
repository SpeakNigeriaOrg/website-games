// Nobody touches anything. Open at a turn (--query=line=8): the line is asked again twice and then left in peace, and the answer still counts
// afterwards. Then on to a picture without a turn: it is said once, and the arrow stirs.
// @query line=8
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms)), said = () => g.log.filter((l) => l[0] === 'heard').length;
await pause(34000); const n = said(); if (n < 2 || n > 3) throw new Error('said ' + n + ' times'); await pause(12000); if (said() !== n) throw new Error('it is still asking');
document.querySelector('[data-choice="cloth"]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await pause(5500); if (!g.log.some((l) => l[0] === 'chosen' && l[2])) throw new Error('the answer was not taken after the wait');
document.getElementById('next').click(); await pause(12000); const k = said() - n; if (!document.getElementById('next').classList.contains('beckon')) throw new Error('the arrow does not stir'); return `asked ${n} times and then quiet; after the answer the next pictures said ${k} lines`;
