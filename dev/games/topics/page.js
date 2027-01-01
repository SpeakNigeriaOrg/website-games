// A topic (?t=animals&l=1: the topic and the level) or one game (?g=train), for the grown-up who chooses. What has been played is kept on this device only.
import { GAMES, ART, ageOf } from './games.js';
import { TOPICS } from './topics.js';
import { media } from '../engine/media.js';
const Q = new URLSearchParams(location.search), main = document.getElementById('main'), KEY = 'yo-topics-v1', at = (f) => media(new URL('../' + f, import.meta.url).href), esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } }, keep = (m) => { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* private window */ } };
const WRITTEN = new Set(['train', 'drum', 'stretchy', 'fish', 'baby', 'rally', 'house', 'where']); // these show the written word after a turn when they are asked to (engine.js, ?show)
const W = await fetch('words.json').then((r) => r.json()); let voice = null; const hear = (id) => { voice?.pause(); voice = new Audio(at(W[id].audio)); voice.play().catch(() => {}); return voice; };
const facts = (g) => `<dl class="facts"><dt>Teaches</dt><dd>${esc(g.teaches)}</dd><dt>Tests</dt><dd>${esc(g.tests)}</dd>${g.not ? `<dt>Does not test</dt><dd>${esc(g.not)}</dd>` : ''}<dt>Playing together</dt><dd>${esc(g.sit)}</dd></dl>`;
/** Where a game opens: with a topic's words or its own, and how hard. */
export function address(game, o = {}, { topic, level, ease } = {}) {
  const q = new URLSearchParams(); if (topic) { q.set('path', `${topic}-${level}-${game}`); q.set('topic', `${topic}-${level}`); q.set('level', ease ?? level); } else if (ease) q.set('level', ease);
  if (o.words) q.set('focus', o.words.join(',')); for (const [k, v] of Object.entries(o)) if (k !== 'words') q.set(k, v); if (WRITTEN.has(game)) q.set('show', 1); const s = q.toString().replace(/%2C/g, ','); return `../${game}/${s ? '?' + s : ''}`;
}
const talk = (t) => esc(t).replace(/\{(\w+)\}/g, (_, id) => `<button type="button" class="say" lang="yo" data-say="${id}">${esc(W[id].yo)}</button> (${esc(W[id].en)})`).replace(/\[([^|\]]+)\|([^\]]+)\]/g, '<b class="say" lang="yo">$1</b> ($2)');
const listen = () => main.querySelectorAll('[data-say]').forEach((b) => { b.onclick = () => { main.querySelector('.on')?.classList.remove('on'); b.classList.add('on'); hear(b.dataset.say).onended = () => b.classList.remove('on'); }; });

function topic(id, l) {
  const T = TOPICS[id], L = T.levels[l], m = read(); document.title = `${T.name} in Yorùbá: words and games`;
  const step = ([g, why, o = {}, as = {}], i) => { const G = { ...GAMES[g], ...as }, key = `${id}-${l}-${g}`; return `<li><div class="pic"><img src="${at(G.img)}" alt="" loading="lazy">${m[key] ? '<span class="done">Played</span>' : ''}</div><div><h3>${i + 1}. ${esc(G.name)}</h3><p class="why">${esc(why)}</p>${facts(G)}<div class="row"><a class="btn" href="${esc(address(g, o, { topic: id, level: l }))}" data-step="${key}">${m[key] ? 'Play again' : 'Play'}</a>${as.name ? '' : `<a class="btn quiet" href="?g=${g}&from=${id}-${l}">More about this game</a>`}</div></div></li>`; };
  main.innerHTML = `<a class="up" href="../">← All topics</a><h1>${esc(T.name)}</h1><p class="lead">${esc(T.line)} Every word here has a voice, so you can play even if you know no Yorùbá.</p>
  <div class="levels" role="group" aria-label="For whom">${[1, 2].map((n) => { const a = ART[n === 1 ? 'soft' : 'bold']; return `<button type="button" data-l="${n}" aria-pressed="${n === l}"><b>${a[0]}</b><span>${a[1]}</span></button>`; }).join('')}</div>
  <p class="soft" style="margin-top:10px;max-width:62ch">The ages are a guide. Somebody who is new to Yorùbá may like to start on the left at any age.</p>
  <section><h2>Meet the animals</h2><p>Touch each picture and say the word after the voice. A minute or two is enough.</p><div class="meet">${L.words.map((w) => `<button type="button" data-say="${w}"><img src="${at(L.art?.[w] ? `slides/art/${L.art[w]}.webp` : W[w].image)}" alt=""><b lang="yo">${esc(W[w].yo)}</b><small>${esc(W[w].en)}</small></button>`).join('')}</div></section>
  <section><h2>Play, in this order</h2><p>${esc(L.can)} One or two games are plenty for a day. Come back tomorrow for the next.</p><p><b>Show me first</b> is on in most of these games. The first time a word comes up, a ring shows the right answer. After that the ring is gone, and you answer by yourself. You can turn it off on the first screen of a game.</p><ol class="path">${L.path.map(step).join('')}</ol></section>
  <section class="home"><h2>Then, with no screen</h2><p>${talk(L.home)}</p></section>
  <section class="more"><div><h2>With a class</h2><p>${esc(T.group)}</p><p><a href="../teachers/course/class/">Plans for the live classes</a>: animals are classes ${T.classes[0]} to ${T.classes[1]}. The <a href="../weekly/?w=${T.weeks[0]}">weekly games</a> for weeks ${T.weeks[0]} to ${T.weeks.at(-1)} go with them.</p></div>
  <div><h2>Learning by yourself</h2><p>Start on the right-hand level if you can read the marks, and say every sentence aloud before the voice does. To see how the names work:</p><ul>${T.look.map(([h, n, t]) => `<li><a href="../${h}">${esc(n)}</a>. ${esc(t)}</li>`).join('')}</ul></div></section>`;
  main.querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => { const n = +b.dataset.l; history.replaceState(null, '', `?t=${id}&l=${n}`); topic(id, n); main.querySelector(`[data-l="${n}"]`).focus({ preventScroll: true }); }; }); listen();
  // a page with no end of its own counts once somebody has been in it for a minute
  main.querySelectorAll('[data-step]').forEach((a) => { a.onclick = () => { try { sessionStorage.setItem('topics-open', JSON.stringify([a.dataset.step, Date.now()])); } catch { /* nothing kept */ } }; });
}
function game(id) {
  const G = GAMES[id], [t, l] = (Q.get('from') ?? '').split('-'), from = TOPICS[t] ? { t, l: +l || 1 } : null, sets = Object.entries(TOPICS).flatMap(([k, T]) => Object.entries(T.levels).flatMap(([n, L]) => L.path.filter((p) => p[0] === id && p[2]?.words).map((p) => ({ t: k, l: +n, name: T.name, o: p[2] })))), one = G.like && GAMES[G.like];
  let pick = from ? sets.findIndex((s) => s.t === from.t && s.l === from.l) : -1, ease = G.easy ? (from?.l === 2 ? 3 : 1) : 0; document.title = `${G.name}: a Yorùbá game`;
  main.innerHTML = `<a class="up" href="${from ? `?t=${from.t}&l=${from.l}` : '../#games'}">← ${from ? esc(TOPICS[from.t].name) : 'All the games'}</a><div class="one"><img src="${at(G.img)}" alt=""><div><p class="age ${G.art === 'soft' ? 'soft3' : ''}">${ageOf(G)}</p><h1>${esc(G.name)}</h1><p class="lead">${esc(G.does)}</p>
  <div class="choose">${sets.length ? `<p>Which words?</p><div class="row">${[['Any words', -1], ...sets.map((s, i) => [s.name, i])].map(([n, i]) => `<button type="button" data-w="${i}">${esc(n)}</button>`).join('')}</div>` : ''}${G.easy ? '<p>How hard?</p><div class="row"><button type="button" data-e="1">Easy to begin</button><button type="button" data-e="3">Harder</button></div>' : ''}<a class="btn" id="go">Play</a></div></div></div>
  <section class="one"><div><h2>What it is for</h2>${facts(G)}</div><div>${one ? `<h2>${G.art === 'soft' ? 'For somebody older' : 'For somebody younger'}</h2><p><a href="?g=${G.like}"><b>${esc(one.name)}</b></a>. ${esc(one.does)}</p>` : ''}</div></section>`;
  const set = () => { main.querySelectorAll('[data-w]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.w === pick)); main.querySelectorAll('[data-e]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.e === ease)); const s = sets[pick]; document.getElementById('go').href = address(id, s?.o ?? {}, s ? { topic: s.t, level: s.l, ease: ease || undefined } : { ease: ease === 1 ? 1 : undefined }); };
  main.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => { pick = +b.dataset.w; set(); }; }); main.querySelectorAll('[data-e]').forEach((b) => { b.onclick = () => { ease = +b.dataset.e; set(); }; }); set();
}
function back() { try { const o = JSON.parse(sessionStorage.getItem('topics-open')); if (!o) return; sessionStorage.removeItem('topics-open'); if (Date.now() - o[1] > 60000) { const m = read(); m[o[0]] ??= { t: Date.now() }; keep(m); } } catch { /* nothing kept */ } }
function show() { back(); if (GAMES[Q.get('g')]) game(Q.get('g')); else if (TOPICS[Q.get('t')]) topic(Q.get('t'), +new URLSearchParams(location.search).get('l') === 2 ? 2 : 1); else location.replace('../'); }
show(); addEventListener('pageshow', (e) => { if (e.persisted) show(); });
