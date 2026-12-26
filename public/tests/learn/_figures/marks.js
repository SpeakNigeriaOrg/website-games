// Touch what you mean: the letters stay where they are, and the marks that say so come down onto them.
for (const root of document.querySelectorAll('.fig-marks')) {
  const picks = [...root.querySelectorAll('.pick')], word = root.querySelector('.typed-in');
  root.addEventListener('click', (e) => { const b = e.target.closest('.pick'); if (!b) return; const k = picks.indexOf(b);
    picks.forEach((p) => p.setAttribute('aria-pressed', p === b)); root.querySelectorAll('[data-k]').forEach((m) => m.classList.toggle('show', +m.dataset.k === k)); word.setAttribute('aria-label', b.dataset.says); word.lang = 'yo'; });
}
