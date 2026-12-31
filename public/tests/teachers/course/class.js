// One class, for the teacher who will teach it: ?n=12. Everything comes from plan.json, which tools/slides/teach.mjs makes from the class files.
const P = await fetch(new URL('plan.json', import.meta.url)).then((r) => r.json()), main = document.getElementById('main'), N = P.classes.length;
const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), star = (t) => esc(t).replace(/\*([^*]+)\*/g, '<b lang="yo">$1</b>'), up = (t) => t.replace(/^\p{L}/u, (c) => c.toUpperCase());
const words = (l) => `<ul class="words">${l.map(([yo, en]) => `<li><b lang="yo">${esc(yo)}</b> <small>${esc(en)}</small></li>`).join('')}</ul>`, say = (l) => `<ul class="say">${l.map(([yo, en]) => `<li><b lang="yo">${esc(yo)}</b><small>${esc(en)}</small></li>`).join('')}</ul>`;
const n = Math.max(1, Math.min(N, parseInt(new URLSearchParams(location.search).get('n')) || 1)), c = P.classes[n - 1], DAY = { standard: 'Teaching day', game: 'Game day', talk: 'Conversation day' }, deck = (k, i) => `../../../slides/?class=${k}${i ? `&slide=${i}` : ''}`;
document.title = `Class ${n}: ${c.title}`;
main.innerHTML = `<h1>Class ${n}: ${esc(c.title)}</h1><p><span class="day ${c.day}">${DAY[c.day]}</span></p>
<p>After this class the children can ${star(c.can)}</p>
<p><a class="go" href="${deck(n)}">Try the slides alone</a></p>
${c.say.length ? `<h2>The main sentences of this class</h2><p>The children hear these only from you, so look through them first.</p>${say(c.say)}` : ''}
${c.fresh.length ? `<h2>New words</h2>${words(c.fresh)}` : '<h2>New words</h2><p>None. Everything today comes from earlier classes.</p>'}
${c.back.length ? `<details><summary>${c.back.length} words they know already</summary>${words(c.back)}</details>` : ''}
<h2>Where children may get stuck</h2><p>${star(c.stuck)}</p>
${c.week ? `<div class="box"><h2>What do they still know from last week?</h2><p>Before you start, ask two or three children, in this order. It takes a minute.</p>${c.week.q ? `<p>Ask: <b lang="yo">${esc(c.week.q[0])}</b> ${esc(c.week.q[1])}<br>They may say: <b lang="yo">${esc(c.week.a[0])}</b> ${esc(c.week.a[1])}</p>` : ''}<p>${c.week.q ? 'Then ask' : 'Ask'} for these words in Yorùbá:</p>${words(c.week.words)}<p>If most of them have forgotten, do <a href="${deck(c.week.n, c.week.i)}">${c.week.i ? `slide ${c.week.i} of ` : ''}class ${c.week.n}</a> again before you go on.</p></div>` : ''}
<h2>The slides</h2><p>Touch a slide to see what you do and say. ${c.skip.length ? `If you are short of time, leave out ${c.skip.length > 1 ? 'the ones marked' : 'the one marked'} <em>can go</em>.` : ''}</p>
<ol class="slides">${c.slides.map((s, i) => `<li><details><summary><b>${i + 1}</b><b>${esc(s.t)} ${c.skip.includes(i + 1) ? '<em>can go</em>' : ''}</b><span>${esc(s.why)}</span></summary><div>${s.lead ? `<p>First: ${esc(s.lead)}</p>` : ''}${s.tell ? `<p>${esc(s.tell)}</p>` : ''}${s.say.length ? say(s.say) : ''}<p><a href="${deck(n, i + 1)}">See this slide</a></p></div></details></li>`).join('')}</ol>
${c.home ? `<h2>At home after this class</h2><ul>${c.home.ear ? `<li>${esc(c.home.ear)}: the sounds of next week’s words.</li>` : ''}<li>${esc(c.home.play)}: a game with words they know.</li><li>${star(c.home.line)}</li></ul><p><a href="../../../weekly/?w=${c.home.w}">Open the games of this week</a></p>` : ''}
<p class="turn">${n > 1 ? `<a href="?n=${n - 1}">‹ Class ${n - 1}</a>` : '<span></span>'}${n < N ? `<a href="?n=${n + 1}">Class ${n + 1} ›</a>` : ''}</p>`;
