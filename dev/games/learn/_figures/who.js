// Touch somebody: the phrase you owe them is there at once, in a real voice, and the word that changed drops into its place.
// The sound is played by _page.js, which plays the data-a of whatever is touched.
for (const root of document.querySelectorAll('.fig-who')) {
  const faces = [...root.querySelectorAll('.face')], says = [...root.querySelectorAll('.stack>*')];
  let form = says.find((s) => s.classList.contains('show')).dataset.form;
  root.addEventListener('click', (e) => {
    const b = e.target.closest('.face'); if (!b) return;
    faces.forEach((f, i) => {
      const me = f === b, img = f.querySelector('img'); f.setAttribute('aria-pressed', me); img.src = me ? img.dataset.joy : img.dataset.smile;
      says[i].classList.toggle('show', me); says[i].classList.toggle('drop', me && says[i].dataset.form !== form);
    });
    form = says[faces.indexOf(b)].dataset.form;
  });
}
