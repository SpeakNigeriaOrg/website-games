// A large topic made of parts: ?t=food shows them all, ?t=food&p=<part> shows one. The data is <topic>.js, and tools/topics/world.mjs turns it into the <topic>.json read here.
import { GAMES } from './games.js';
/** kit: what page.js lends: { main, at, esc, talk, address, listen, played } */
export async function world(id, part, { main, at, esc, talk, address, listen, played }) {
  const T = await fetch(`${id}.json`).then((r) => r.json()), i = T.parts.findIndex((p) => p.id === part), P = T.parts[i];
  const card = (w) => { const t = `${w.pic ? `<img src="${at(w.pic)}" alt="" loading="lazy">` : ''}<b lang="yo">${esc(w.yo)}</b><small>${esc(w.en)}</small>${w.note ? `<em>${talk(w.note)}</em>` : ''}`; return w.audio ? `<button type="button" data-audio="${w.audio}">${t}<i aria-hidden="true">🔊</i></button>` : `<div class="card">${t}</div>`; };
  const row = (w) => { const t = `<b lang="yo">${esc(w.yo)}</b><span>${esc(w.en)}</span>${w.note ? `<em>${talk(w.note)}</em>` : ''}`; return w.audio ? `<li><button type="button" data-audio="${w.audio}"><i aria-hidden="true">🔊</i><div>${t}</div></button></li>` : `<li><div class="read"><div>${t}</div></div></li>`; };
  const chip = (w) => (w.audio ? `<button type="button" class="verb" data-audio="${w.audio}"><b lang="yo">${esc(w.yo)}</b> ${esc(w.en)} <i aria-hidden="true">🔊</i></button>` : `<span class="verb"><b lang="yo">${esc(w.yo)}</b> ${esc(w.en)}</span>`);
  const game = ([g, why, o = {}, as = {}]) => { const G = { ...GAMES[g], ...as }, key = `${id}-${part}-${g}${o.case ? `-${o.case}` : ''}`, a = address(g, o, { topic: id, level: part, ease: G.art === 'soft' ? 1 : 2 }); return `<li><a href="${esc(a)}" data-step="${key}"><img src="${at(G.img)}" alt="" loading="lazy"><div><small>${G.art === 'soft' ? 'About 3 to 6' : 'About 7 and up'}${played(key) ? ' · played' : ''}</small><b>${esc(G.name)}</b><span>${esc(why)}</span></div></a></li>`; };
  const paras = (p) => [].concat(p ?? []).map((t) => `<p>${talk(t)}</p>`).join('');
  const block = (b) => `<section class="blk${b.home ? ' home' : ''}"${b.id ? ` id="${b.id}"` : ''}>${b.pic ? `<img class="side" src="${at(b.pic)}" alt="" loading="lazy">` : ''}${b.h ? `<h2>${talk(b.h)}</h2>` : ''}${paras(b.p)}
    ${b.words ? `<div class="meet">${b.words.map(card).join('')}</div>` : ''}${b.split ? `<div class="split">${b.split.map(([en, l]) => `<div><h3>${esc(en)}</h3><div>${l.map(card).join('')}</div></div>`).join('')}</div>` : ''}
    ${b.steps ? `<ol class="make">${b.steps.map((s) => `<li>${s.pic ? `<img src="${at(s.pic)}" alt="" loading="lazy">` : ''}<div>${s.verb ? chip(s.verb) : ''}<p>${talk(s.do)}</p>${s.line ? `<ul class="lines">${row(s.line)}</ul>` : ''}</div></li>`).join('')}</ol>` : ''}
    ${b.lines ? `<ul class="lines">${b.lines.map(row).join('')}</ul>` : ''}${b.after ? paras(b.after) : ''}${b.play ? `<ul class="games">${b.play.map(game).join('')}</ul>` : ''}
    ${b.read ? `<ul class="onward">${b.read.map(([h, n, t]) => `<li><a href="../${h}">${esc(n)}</a>${t ? `. ${esc(t)}` : ''}</li>`).join('')}</ul>` : ''}${b.see ? `<p class="see">${b.see.map((s) => `<a href="?t=${id}&p=${s}">${esc(T.parts.find((x) => x.id === s).name)}</a>`).join(' ')}</p>` : ''}</section>`;
  const count = (p) => `${p.count} words and sentences${p.heard ? `, ${p.heard} to hear` : ''}`, tile = (p) => `<li><a href="?t=${id}&p=${p.id}"><img src="${at(p.pic)}" alt="" loading="lazy"><div><b>${esc(p.name)}</b><span>${esc(p.line)}</span><small>${count(p)}</small></div></a></li>`;
  if (!P) {
    document.title = `${T.name} in Yorùbá`; main.innerHTML = `<a class="up" href="../">← All topics</a><h1>${esc(T.name)}</h1>${[].concat(T.lead).map((t) => `<p class="lead">${talk(t)}</p>`).join('')}
    ${T.groups.map(([h, p, ids]) => `<section><h2>${esc(h)}</h2><p>${talk(p)}</p><ul class="tiles">${ids.map((k) => tile(T.parts.find((x) => x.id === k))).join('')}</ul></section>`).join('')}${(T.end ?? []).map(block).join('')}`;
  } else {
    document.title = `${P.name}: food in Yorùbá`; const next = T.parts[i + 1]; main.innerHTML = `<a class="up" href="?t=${id}">← ${esc(T.name)}</a><h1>${esc(P.name)}</h1>${[].concat(P.lead).map((t) => `<p class="lead">${talk(t)}</p>`).join('')}${P.heard < P.count ? `<p class="soft key">${P.heard ? 'Touch anything with 🔊 to hear it. The rest has not been recorded yet.' : 'Nothing here has been recorded yet, so this part is for reading.'}</p>` : ''}
    ${P.blocks.map(block).join('')}${P.from ? `<details class="from"><summary>Where this comes from</summary><ul>${P.from.map(([n, u]) => `<li>${u ? `<a href="${esc(u)}">${esc(n)}</a>` : esc(n)}</li>`).join('')}</ul><p>The proverbs are written the way Yorùbá is usually spelled today, and the English is ours.</p></details>` : ''}${next ? `<section class="next"><p>Next</p><ul class="tiles">${tile(next)}</ul></section>` : ''}`;
  }
  listen(); return T;
}
