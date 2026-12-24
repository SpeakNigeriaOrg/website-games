// A child who does not listen: something is touched every 0.6 s, anywhere, buttons included, sometimes twice, for two minutes. The story must
// neither break nor stall, and must record an answer at most twice. It also plays both turns 40 times by luck, for the share that is credited.
const g = window.__game, pause = (ms) => new Promise((r) => setTimeout(r, ms)), t0 = Date.now(); let n = 0, ends = 0, films = 0; const lines = new Set();
while (Date.now() - t0 < 120000) {
  const f = document.querySelector('.finale'); if (f) { ends++; const b = Math.random() < 0.3 ? f.querySelector('.watch') : f.querySelector('.again-btn'); if (b.classList.contains('watch')) films++; await pause(300); b.click(); await pause(300); continue; }
  const all = [...document.querySelectorAll('[data-choice], #words .sw, #bar button, #a')].filter((e) => !e.disabled && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'), e = Math.random() < 0.3 ? document.getElementById('next') : all[Math.floor(Math.random() * all.length)], r = e.getBoundingClientRect(), x = r.left + Math.random() * r.width, y = r.top + Math.random() * r.height;
  for (let k = Math.random() < 0.2 ? 2 : 1; k--;) { e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y })); if (e.tagName === 'BUTTON' && !e.dataset.choice) e.click(); n++; } lines.add(g.at); await pause(600);
}
const m = JSON.parse(localStorage.getItem('yo-games-memory-v1') || '{}'), asked = ['aso_cloth', 'ebi_hunger'].map((k) => `${k} ${m[k]?.clean ?? 0} of ${m[k]?.n ?? 0}`), other = Object.entries(m).filter(([k, e]) => e.n && !['aso_cloth', 'ebi_hunger'].includes(k)); if (other.length) throw new Error('credited: ' + other.map((o) => o[0]));
return `${n} touches, ${lines.size} of 15 pictures seen, the end ${ends} times, films ${films}; answers right first time: ${asked.join(', ')}`;
