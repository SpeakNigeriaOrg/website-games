// Touch the phrase and it comes apart, one step at a time; the last step closes it. What is heard at each step is the data-a of what was touched (_page.js plays it).
for (const root of document.querySelectorAll('.fig-open')) {
  const steps = [...root.querySelectorAll('.stack>*')];
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-to]'); if (!b) return; const to = +b.dataset.to; steps.forEach((s, i) => s.classList.toggle('show', i === to)); if (!e.detail) steps[to].querySelector('[data-to]')?.focus(); });
}
