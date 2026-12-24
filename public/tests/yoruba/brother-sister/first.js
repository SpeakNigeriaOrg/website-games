// The answer in words, on the wall before anything has been touched: a visitor who came with a question reads it and hears it at once.
// The words go as soon as something in the picture is touched, because that is where the picture writes its own.
//   const place = firstWords(wall, [{ yo, en, play, col }]);   place(x, y, w) in CSS pixels, after every layout
// yo comes from the page's own data, never typed. play: null for a word with no recording, which is then written without the mark. line: a whole sentence, its English underneath.
'use strict';
function firstWords(wall, items) {
  const box = document.createElement('div'); box.className = 'first';
  for (const { yo, en, play, col, line } of items) {
    const b = document.createElement(play ? 'button' : 'p'), w = Object.assign(document.createElement('b'), { lang: 'yo', textContent: yo }); if (play) { b.type = 'button'; b.onclick = play; } if (line) b.className = 'line'; if (col) b.style.color = col;
    b.append(w, ' ', Object.assign(document.createElement('span'), { textContent: en })); box.append(b);
  }
  wall.append(box); wall.addEventListener('click', (e) => { if (!box.contains(e.target) && e.target.closest('[data-n]')) box.remove(); });
  wall.addEventListener('pointerdown', (e) => { if (e.target.closest('[data-n=piece]')) box.remove(); });
  return (x, y, w) => Object.assign(box.style, { left: x + 'px', top: y + 'px', width: w + 'px' });
}
