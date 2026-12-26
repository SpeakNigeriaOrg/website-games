// A few things to choose from, and one window that shows the one chosen. If it has a recording, that is heard at once (its data-a, played by _page.js).
for (const root of document.querySelectorAll('.fig-pick')) {
  const chips = [...root.querySelectorAll('.chip')], views = [...root.querySelectorAll('.stack>*')];
  root.addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (!b) return; chips.forEach((c, i) => { c.setAttribute('aria-pressed', c === b); views[i].classList.toggle('show', c === b); }); });
}
