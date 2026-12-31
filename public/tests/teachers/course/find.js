// Look for a word or a kind of sentence: every class in which the children meet it. From plan.json, made by tools/slides/teach.mjs.
const P = await fetch(new URL('plan.json', import.meta.url)).then((r) => r.json()), main = document.getElementById('main'), q = document.getElementById('q');
const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), key = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '').toLowerCase().trim();
const at = (l) => `<p class="at" aria-label="Classes">${l.map((n) => `<a href="../class/?n=${n}" title="${esc(P.classes[n - 1].title)}">${n}</a>`).join('')}</p>`;
const S = P.patterns.map((p) => ({ k: key([p.yo, p.en, ...(p.ex ?? [])].join(' ')), h: `<li><p><b lang="yo">${esc(p.yo)}</b> ${esc(p.en)}${p.ex && p.ex[0] !== p.yo ? `<br>First: <span lang="yo">${esc(p.ex[0])}</span> ${esc(p.ex[1])}` : ''}</p>${at(p.at)}</li>` })), T = P.words.map(([yo, en, l]) => ({ k: key(yo + ' ' + en), w: key(yo), h: `<li><p><b lang="yo">${esc(yo)}</b> ${esc(en)}</p>${at(l)}</li>` }));
const list = (title, l) => l.length ? `<h2>${title}</h2><ul class="found">${l.map((o) => o.h).join('')}</ul>` : '';
function draw() { const k = key(q.value), hit = (o) => !k || (' ' + o.k).includes(' ' + k) || (k.length > 3 && o.k.includes(k)), a = S.filter(hit), b = T.filter(hit).sort((x, y) => (y.w === k) - (x.w === k)), words = list(`Words (${b.length})`, b), kinds = list(`Kinds of sentence (${a.length})`, a);
  main.innerHTML = (k ? words + kinds : kinds + words) || '<p>Nothing found. Try a shorter piece of the word.</p>'; }
q.oninput = draw; q.value = new URLSearchParams(location.search).get('q') ?? ''; draw();
