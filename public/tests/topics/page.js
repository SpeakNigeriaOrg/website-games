// A topic (?t=animals&l=1: the topic and the level) or one game (?g=train), for the grown-up who chooses. What has been played is kept on this device only.
import { GAMES, ART, ageOf } from './games.js';
import { TOPICS } from './topics.js';
import { media } from '../engine/media.js';
const Q = new URLSearchParams(location.search), main = document.getElementById('main'), KEY = 'yo-topics-v1', at = (f) => media(new URL('../' + f, import.meta.url).href), esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } }, keep = (m) => { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* private window */ } };
const WRITTEN = new Set(['train', 'drum', 'stretchy', 'fish', 'baby', 'rally', 'house', 'where']); // these show the written word after a turn when they are asked to (engine.js, ?show)
const [W, SETS] = await Promise.all(['words.json', '../units/sets.json'].map((f) => fetch(f).then((r) => r.json()))); let voice = null; const hear = (id) => { voice?.pause(); voice = new Audio(at(W[id].audio)); voice.play().catch(() => {}); return voice; };
const facts = (g) => `<dl class="facts"><dt>Teaches</dt><dd>${esc(g.teaches)}</dd><dt>Tests</dt><dd>${esc(g.tests)}</dd>${g.not ? `<dt>Does not test</dt><dd>${esc(g.not)}</dd>` : ''}<dt>Playing together</dt><dd>${esc(g.sit)}</dd></dl>`;
/** Where a game opens: with a topic's words or its own, and how hard. */
export function address(game, o = {}, { topic, level, ease } = {}) {
  const q = new URLSearchParams(); if (topic) { q.set('path', `${topic}-${level}-${game}`); q.set('topic', `${topic}-${level}`); q.set('level', ease ?? level); } else if (ease) q.set('level', ease);
  if (o.words) q.set('focus', o.words.join(',')); for (const [k, v] of Object.entries(o)) if (k !== 'words') q.set(k, v); if (WRITTEN.has(game)) q.set('show', 1); const s = q.toString().replace(/%2C/g, ','); return `../${game}/${s ? '?' + s : ''}`;
}
const talk = (t) => esc(t).replace(/\{(\w+)\}/g, (_, id) => `<button type="button" class="say" lang="yo" data-say="${id}">${esc(W[id].yo)}</button> (${esc(W[id].en)})`).replace(/\[([^|\]]+)\|([^\]]+)\]/g, '<b class="say" lang="yo">$1</b> ($2)');
/** What somebody meets first: recorded words, and the sentences of a practice set, which are heard where there is a recording and read where there is none */
const meet = (L) => L.words.map((w) => `<button type="button" data-say="${w}"><img src="${at(L.art?.[w] ? `slides/art/${L.art[w]}.webp` : W[w].image)}" alt=""><b lang="yo">${esc(W[w].yo)}</b><small>${esc(W[w].en)}</small></button>`).join('') + lines(L).map((l) => `<div class="card"><img src="${at(l.pic)}" alt=""><b lang="yo">${esc(l.yo)}</b><small>${esc(l.en)}</small></div>`).join('');
const lines = (L) => (L.sets ?? []).flatMap((s) => [...SETS[s].words, ...(SETS[s].lines.some((l) => l.pic) ? SETS[s].lines : SETS[s].frames).filter((l) => l.pic)]);
/** Ten minutes together: what a grown-up does, step by step */
const TEN = [['before', 'Before'], ['during', 'While you play'], ['stop', 'When to stop'], ['later', 'Later today'], ['signs', 'How you can tell it is working'], ['none', 'If you don’t speak Yorùbá']];
const ten = (L) => (L.together ? `<section class="home"><h2>Ten minutes together</h2><dl class="ten">${TEN.filter(([k]) => L.together[k]).map(([k, t]) => `<dt>${t}</dt><dd>${talk(L.together[k])}</dd>`).join('')}</dl></section>` : `<section class="home"><h2>Then, with no screen</h2><p>${talk(L.home)}</p></section>`);
const listen = () => main.querySelectorAll('[data-say]').forEach((b) => { b.onclick = () => { main.querySelector('.on')?.classList.remove('on'); b.classList.add('on'); hear(b.dataset.say).onended = () => b.classList.remove('on'); }; });

function topic(id, l) {
  const T = TOPICS[id], L = T.levels[l], m = read(); document.title = `${T.name} in Yorùbá: words and games`;
  const step = ([g, why, o = {}, as = {}], i) => { const G = { ...GAMES[g], ...as }, key = `${id}-${l}-${g}`; return `<li><div class="pic"><img src="${at(G.img)}" alt="" loading="lazy">${m[key] ? '<span class="done">Played</span>' : ''}</div><div><h3>${i + 1}. ${esc(G.name)}</h3><p class="why">${esc(why)}</p>${facts(G)}<div class="row"><a class="btn" href="${esc(address(g, o, { topic: id, level: l }))}" data-step="${key}">${m[key] ? 'Play again' : 'Play'}</a>${as.name ? '' : `<a class="btn quiet" href="?g=${g}&from=${id}-${l}">More about this game</a>`}</div></div></li>`; };
  main.innerHTML = `<a class="up" href="../">← All topics</a><h1>${esc(T.name)}</h1><p class="lead">${esc(T.line)} ${esc(L.voice ?? 'Every word here has a voice, so you can play even if you know no Yorùbá.')}</p>
  <div class="levels" role="group" aria-label="For whom">${[1, 2].map((n) => { const a = ART[n === 1 ? 'soft' : 'bold']; return `<button type="button" data-l="${n}" aria-pressed="${n === l}"><b>${a[0]}</b><span>${a[1]}</span></button>`; }).join('')}</div>
  <p class="soft" style="margin-top:10px;max-width:62ch">The ages are a guide. Somebody who is new to Yorùbá may like to start on the left at any age.</p>
  <section><h2>${esc(L.meet?.[0] ?? T.meet[0])}</h2><p>${talk(L.meet?.[1] ?? T.meet[1])}</p><div class="meet">${meet(L)}</div></section>
  <section><h2>Play, in this order</h2><p>${esc(L.can)} One or two games are plenty for a day. Come back tomorrow for the next.</p><p><b>Show me first</b> is on in most of these games. The first time a word comes up, a ring shows the right answer. After that the ring is gone, and you answer by yourself. You can turn it off on the first screen of a game.</p><ol class="path">${L.path.map(step).join('')}</ol></section>
  ${ten(L)}
  <section class="more"><div><h2>With a class</h2><p>${esc(T.group)}</p>${T.teach ? `<p><a class="btn quiet" href="?t=${id}&for=class">An activity for a class, about 15 minutes</a></p>` : ''}<p><a href="../teachers/course/class/">Plans for the live classes</a>: ${esc(T.inClass)} ${T.classes[0]} to ${T.classes[1]}. The <a href="../weekly/?w=${T.weeks[0]}">weekly games</a> for weeks ${T.weeks[0]} to ${T.weeks.at(-1)} go with them.</p></div>
  <div><h2>Learning by yourself</h2><p>${esc(T.alone)}</p><ul>${T.look.map(([h, n, t]) => `<li><a href="../${h}">${esc(n)}</a>. ${esc(t)}</li>`).join('')}</ul></div></section>`;
  main.querySelectorAll('[data-l]').forEach((b) => { b.onclick = () => { const n = +b.dataset.l; history.replaceState(null, '', `?t=${id}&l=${n}`); topic(id, n); main.querySelector(`[data-l="${n}"]`).focus({ preventScroll: true }); }; }); listen();
  // a page with no end of its own counts once somebody has been in it for a minute
  main.querySelectorAll('[data-step]').forEach((a) => { a.onclick = () => { try { sessionStorage.setItem('topics-open', JSON.stringify([a.dataset.step, Date.now()])); } catch { /* nothing kept */ } }; });
}
/** The activity for teachers: to open with, the main part in three settings, a check, and the homework */
function teach(id) {
  const T = TOPICS[id], P = T.teach, part = ([name, mins, steps]) => `<section><h2>${esc(name)} <span class="mins">${mins}</span></h2><ol class="steps">${steps.map((s) => `<li>${talk(s)}</li>`).join('')}</ol></section>`; document.title = `${T.name} in Yorùbá: an activity for a class`; let w = 0;
  const show = () => { const S = P.ways[w]; main.innerHTML = `<a class="up" href="?t=${id}&l=2">← ${esc(T.name)}</a><h1>${esc(T.name)}: an activity for a class</h1><p class="lead">${talk(P.goal)}</p>${part(P.open)}
  <section><h2>${esc(P.main)} <span class="mins">10 minutes</span></h2><div class="filter" role="group" aria-label="What you have">${P.ways.map((x, i) => `<button type="button" data-w="${i}" aria-pressed="${i === w}">${esc(x.name)}</button>`).join('')}</div>${S.link ? `<p><a class="btn" href="${esc(S.link[0])}">${esc(S.link[1])}</a></p>` : ''}<ol class="steps">${S.steps.map((s) => `<li>${talk(s)}</li>`).join('')}</ol></section>
  ${part(P.check)}<section class="home"><h2>Homework</h2><p>${talk(P.homework[0])}</p><p><a class="btn" href="${esc(P.homework[1])}">Open it</a> <button type="button" class="btn quiet" id="copy">Copy the link</button></p></section>`;
    main.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => { w = +b.dataset.w; const y = scrollY; show(); scrollTo(0, y); main.querySelector(`[data-w="${w}"]`).focus({ preventScroll: true }); }; }); listen(); const c = document.getElementById('copy'); c.onclick = async () => { const u = new URL(P.homework[1], location.href).href; try { await navigator.clipboard.writeText(u); c.textContent = 'Copied'; } catch { prompt('Copy this link', u); } }; }; show();
}
function game(id) {
  const G = GAMES[id], [t, l] = (Q.get('from') ?? '').split('-'), from = TOPICS[t] ? { t, l: +l || 1 } : null, sets = Object.entries(TOPICS).flatMap(([k, T]) => Object.entries(T.levels).flatMap(([n, L]) => L.path.filter((p) => p[0] === id && (p[2]?.words || p[2]?.set)).map((p) => ({ t: k, l: +n, name: T.name, o: p[2] })))), one = G.like && GAMES[G.like];
  let pick = from ? sets.findIndex((s) => s.t === from.t && s.l === from.l) : -1, ease = G.easy ? (from?.l === 2 ? 3 : 1) : 0; document.title = `${G.name}: a Yorùbá game`;
  main.innerHTML = `<a class="up" href="${from ? `?t=${from.t}&l=${from.l}` : '../#games'}">← ${from ? esc(TOPICS[from.t].name) : 'All the games'}</a><div class="one"><img src="${at(G.img)}" alt=""><div><p class="age ${G.art === 'soft' ? 'soft3' : ''}">${ageOf(G)}</p><h1>${esc(G.name)}</h1><p class="lead">${esc(G.does)}</p>
  <div class="choose">${sets.length ? `<p>Which words?</p><div class="row">${[['Any words', -1], ...sets.map((s, i) => [s.name, i])].map(([n, i]) => `<button type="button" data-w="${i}">${esc(n)}</button>`).join('')}</div>` : ''}${G.easy ? '<p>How hard?</p><div class="row"><button type="button" data-e="1">Easy to begin</button><button type="button" data-e="3">Harder</button></div>' : ''}<a class="btn" id="go">Play</a></div></div></div>
  <section class="one"><div><h2>What it is for</h2>${facts(G)}</div><div>${one ? `<h2>${G.art === 'soft' ? 'For somebody older' : 'For somebody younger'}</h2><p><a href="?g=${G.like}"><b>${esc(one.name)}</b></a>. ${esc(one.does)}</p>` : ''}</div></section>`;
  const set = () => { main.querySelectorAll('[data-w]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.w === pick)); main.querySelectorAll('[data-e]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.e === ease)); const s = sets[pick]; document.getElementById('go').href = address(id, s?.o ?? {}, s ? { topic: s.t, level: s.l, ease: ease || undefined } : { ease: ease === 1 ? 1 : undefined }); };
  main.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => { pick = +b.dataset.w; set(); }; }); main.querySelectorAll('[data-e]').forEach((b) => { b.onclick = () => { ease = +b.dataset.e; set(); }; }); set();
}
function back() { try { const o = JSON.parse(sessionStorage.getItem('topics-open')); if (!o) return; sessionStorage.removeItem('topics-open'); if (Date.now() - o[1] > 60000) { const m = read(); m[o[0]] ??= { t: Date.now() }; keep(m); } } catch { /* nothing kept */ } }
function show() { back(); if (GAMES[Q.get('g')]) game(Q.get('g')); else if (Q.get('for') === 'class' && TOPICS[Q.get('t')]?.teach) teach(Q.get('t')); else if (TOPICS[Q.get('t')]) topic(Q.get('t'), +new URLSearchParams(location.search).get('l') === 2 ? 2 : 1); else location.replace('../'); }
show(); addEventListener('pageshow', (e) => { if (e.persisted) show(); });
