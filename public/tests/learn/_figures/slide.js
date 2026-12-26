// NOT USED by any page, and it has a known fault: the click that ends a drag puts the note back. Two readers were bored by it. To be removed together with slide.css.
// Slide the note: as it crosses to another height the word, the picture and the voice change with it. Only heights that have a recorded word are drawn, so there is
// nowhere wrong to put it. The sound goes through a hidden button that _page.js plays.
for (const root of document.querySelectorAll('.fig-slide')) {
  const svg = root.querySelector('svg'), grip = root.querySelector('.grip'), words = [...root.querySelectorAll('.stack>*')], lines = [...root.querySelectorAll('.voice-line')], bar = root.querySelector('.bar');
  const at = words.map((w) => +w.dataset.y), top = Math.min(...at), low = Math.max(...at), near = (y) => at.reduce((k, v, i) => (Math.abs(v - y) < Math.abs(at[k] - y) ? i : k), 0);
  let now = 0, held = null;
  const put = (y) => { grip.style.transform = `translateY(${y}px)`; };
  function choose(k, again) {
    if (k === now && !again) return; now = k;
    words.forEach((w, i) => w.classList.toggle('show', i === k)); lines.forEach((l, i) => l.classList.toggle('show', i === k)); bar.style.fill = words[k].dataset.colour;
    grip.setAttribute('aria-valuenow', k); grip.setAttribute('aria-valuetext', words[k].dataset.says); words[k].querySelector('[data-a]').click();
  }
  const yOf = (e) => { const r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal; return (e.clientY - r.top) * v.height / r.height; };
  svg.addEventListener('pointerdown', (e) => {
    const onGrip = e.target.closest('.grip'), y = yOf(e); if (!onGrip) return; // the rest of the drawing is left free for scrolling the page
    held = { from: y, start: at[now], moved: false }; try { svg.setPointerCapture(e.pointerId); } catch { /* an old browser: the drag still works over the drawing */ } grip.classList.remove('free');
  });
  svg.addEventListener('pointermove', (e) => { if (!held) return; const y = Math.max(top, Math.min(low, held.start + yOf(e) - held.from)); if (Math.abs(yOf(e) - held.from) > 4) held.moved = true; put(y); choose(near(y)); });
  const drop = () => { if (!held) return; const { moved } = held; held = null; grip.classList.add('free'); if (!moved) choose(now, true); put(at[now]); };
  svg.addEventListener('pointerup', drop); svg.addEventListener('pointercancel', drop);
  svg.addEventListener('click', (e) => { if (e.target.closest('.grip')) return; const k = near(yOf(e)); grip.classList.add('free'); choose(k, true); put(at[k]); }); // or touch the height you want
  const up = at.map((_, i) => i).sort((a, b) => at[a] - at[b]); // the heights from the top
  grip.addEventListener('keydown', (e) => { const d = { ArrowUp: -1, ArrowRight: -1, ArrowDown: 1, ArrowLeft: 1 }[e.key], i = up.indexOf(now) + d; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(now, true); } if (!d) return; e.preventDefault(); if (i in up) { grip.classList.add('free'); choose(up[i]); put(at[now]); } });
}
