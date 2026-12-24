// Plays recordings whole, one at a time, and lights each word of a sentence as it is said. Without this file every recording is still a link.
const a = new Audio(), times = {}; let on = null, raf = 0, lit = -1;
for (const c of document.querySelectorAll('.card')) if (c.querySelector('[data-s]')) fetch(new URL(`cards/${c.dataset.id}.json`, import.meta.url)).then((r) => r.json()).then((j) => Object.assign(times, j.times)).catch((e) => console.error(e.message));
const light = (i) => { if (i === lit) return; lit = i; for (const e of document.querySelectorAll('.now')) e.classList.remove('now'); if (i >= 0) on?.querySelectorAll('.y > span')[i]?.classList.add('now'); };
const stop = () => { cancelAnimationFrame(raf); light(-1); on?.classList.remove('on'); on = null; a.pause(); };
const follow = () => { const t = a.currentTime + 0.03, T = times[on?.dataset.s]; if (T) light(T.findIndex(([x, y]) => t >= x && t < y)); raf = requestAnimationFrame(follow); };
a.onended = stop;
document.addEventListener('click', (e) => {
  const l = e.target.closest('a[href$=".mp3"]'); if (!l || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (l === on) return stop();
  stop(); on = l; l.classList.add('on'); a.src = l.href; a.play().then(() => { if (on === l && l.dataset.s) follow(); }).catch((x) => { if (on === l && x.name !== 'AbortError') { stop(); console.error(x.message); } });
});
