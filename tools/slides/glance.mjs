// The curriculum at a glance, for somebody who wants to judge it or plan with it: the table of the twelve units (index), the chart of the sentence patterns (patterns/), and what the page of a class says about its patterns. Used by teach.mjs. Everything but UNITS is counted from the classes.
import { used, spread91, pieces } from './patterns.mjs';
/** what the children can do at the end of a unit */
export const UNITS = [
  ['Who I am, and my face', 'Say who they are and where their family comes from. Ask what a thing is. Say what somebody is doing.'],
  ['My body, and how I feel', 'Say what hurts, how they feel and how many they have. Ask a friend the same.'],
  ['At home', 'Say where a thing is, ask for it, and say what they want.'],
  ['School things, and animals', 'Ask who has what, say where they are going, and describe an animal: how big, how many legs, what it can do.'],
  ['Likes, colours and greetings', 'Say what they like and don’t like, choose by colour, and greet people at every time of the day.'],
  ['Letters; now and yesterday', 'Read short words they know. Say what they are doing, why, and what they did yesterday.'],
  ['My family', 'Show their family, say who is older and younger, and use I, you, he or she, we and they.'],
  ['Mine and yours, kind words, play', 'Say whose a thing is, ask kindly, thank, say sorry, and invite a friend to play.'],
  ['The day, the year, my birthday', 'Say what they usually do and when, what they will do tomorrow, and when they were born.'],
  ['Good days, hard days, numbers', 'Find the greeting for an occasion, count to twenty, and say how old they are.'],
  ['Food and the market', 'Offer food and drink, buy something, and ask the price.'],
  ['Riddles, and what I can say', 'Ask and solve riddles, and tell somebody who they are, what they like and what they can do.'],
];
const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), unit = (n) => Math.min(11, Math.floor((n - 1) / 8));
export const STAGE = [['Warm up', 'hello song'], ['Present', 'steps cards film build from coming visit year season tree abc moving persons cowries sky size'], ['Close', 'bye'], ['Use it', 'friends caller line ours likes act mime birthday seek shop think riddle']], stageOf = (k) => STAGE.find(([, l]) => l.split(' ').includes(k))?.[0] ?? 'Practise';
const PAIR = new Set(['friends']), ONE = new Set('caller line act mime change body scene put persons birthday torch pairs seek think visit spell sky abc beats peek tree'.split(' ')), LISTEN = new Set(['film', 'coming', 'build', 'cowries', 'year', 'season', 'moving', 'steps']);
export const whoOf = (k) => (PAIR.has(k) ? 'two children' : ONE.has(k) ? 'one child at a time' : LISTEN.has(k) ? 'teacher, then all' : 'everybody');
/** a frame with its open places as small boxes */
const alts = (t) => t.split(' / ');
export const frame = (t) => alts(t).map((q) => `<b class="fr" lang="yo">${pieces(q).map((p) => (p.slot ? `<i>${esc(p.slot)}</i>` : esc(p))).join('')}</b>`).join(' ');
const cap = (t) => t.replace(/^(\{?)(\p{Ll})/u, (_, b, c) => (b ? b + c : c.toUpperCase())), ask = (f) => (f.q ? cap(f.q[0]) + '?' : '');
export async function patterns(C, pages) {
  const U = await used(C, pages), all = spread91(U).filter((p) => p.at.length), by = new Map(all.map((p) => [p.f.id, p]));
  for (const p of all) if (p.f.from && !by.has(p.f.from)) throw new Error(`patterns.mjs: ${p.f.id} grows out of ${p.f.from}, which is never used`);
  const inClass = (n) => { const u = U[n - 1], one = (p) => { const o = u.by.get(p.f.id), S = {}; for (const [k, l] of Object.entries(o.fill)) if (l.size) S[k] = [...l].slice(0, 9); return { id: p.f.id, name: p.f.name, a: alts(p.f.show).map(pieces), q: p.f.q && p.f.show !== ask(p.f) ? pieces(ask(p.f)) : null, en: p.f.en, first: p.at[0], next: p.at.find((x) => x > n) ?? null, fill: S, ...(p.f.from ? { from: { a: pieces(alts(by.get(p.f.from).f.show)[0]), n: by.get(p.f.from).at[0], adds: p.f.adds } } : {}) }; };
    const here = all.filter((p) => p.at.includes(n)); return { fresh: here.filter((p) => p.at[0] === n).map(one), again: here.filter((p) => p.at[0] < n).map(one) }; };
  return { all, by, inClass, left: U.reduce((s, u) => s + u.left.length, 0) };
}
/** page one: twelve units, one row each */
export const table = ({ P, pages, words }) => `<p class="top"><a href="../">For teachers</a></p>
<h1>The curriculum at a glance</h1>
<p>91 classes of 30 minutes, two a week, for about ten children of eight. A unit is eight classes, about a month: four teach something new, three are games with it, and one is conversation.</p>
<p class="key"><b class="fr" lang="yo">Mo fẹ́ <i>thing</i>.</b> <span class="is">A box is an open place: the children put many different words there.</span></p>
<nav class="ways"><a href="patterns/">The ${P.all.length} sentence patterns, and where each one comes back</a></nav>
<div class="wide"><table class="scope"><thead><tr><th>Unit</th><th>At the end the children can</th><th>New sentence patterns</th><th>New words</th><th>Patterns from before that they use again</th></tr></thead><tbody>${UNITS.map(([title, can], u) => { const from = u * 8 + 1, to = u === 11 ? 91 : from + 7, cl = pages.slice(from - 1, to), fresh = P.all.filter((p) => unit(p.at[0]) === u), again = P.all.filter((p) => unit(p.at[0]) < u && p.at.some((n) => unit(n) === u)), W = cl.filter((c) => c.fresh.length > 1), count = cl.reduce((s, c) => s + c.fresh.length, 0);
  return `<tr id="u${u + 1}"><th scope="row"><small>Unit ${u + 1}</small>${esc(title)}<span class="cls">${cl.map((c) => `<a class="${c.day}" href="class/?n=${c.n}" title="${esc(c.title)}">${c.n}</a>`).join('')}</span></th><td data-h="They can">${esc(can)}</td><td data-h="New sentence patterns">${fresh.map((p) => `<div class="pt"><span>${ask(p.f) && p.f.show !== ask(p.f) && !p.f.show.includes('?') ? `${frame(ask(p.f))} ` : ''}${frame(p.f.show)}</span><small>${esc(p.f.en)}</small></div>`).join('') || 'None. They use what they have.'}</td><td data-h="New words"><b>${count}</b><ul>${W.map((c) => `<li>${esc(c.title.replace(/^(The body|At home|Family|Magic words): (.)/, (_, a, b) => b.toUpperCase()))} <small>${c.fresh.length}</small></li>`).join('')}</ul></td><td data-h="Used again">${again.length ? `<b>${again.length}</b>` : ''}<ul class="ag">${again.map((p) => `<li><a href="patterns/#${p.f.id}">${esc(p.f.name)}</a></li>`).join('')}</ul></td></tr>`; }).join('')}</tbody></table></div>
<p class="key"><span class="standard">Teaching class</span> <span class="game">Game class</span> <span class="talk">Conversation class</span> Touch a number to open its lesson plan.</p>
<nav class="ways"><a href="why/">Why the classes come in this order</a> <a href="find/">Find a word</a> <a href="../guide/">How to teach a live class</a></nav>
</body></html>
`;
/** page two: every pattern on a line, the classes from left to right */
export const chart = ({ P, pages }) => { const thin = P.all.filter((p) => p.at.length <= 3), sum = P.all.reduce((s, p) => s + p.at.length, 0);
  return `<p class="top"><a href="../">The curriculum at a glance</a></p>
<h1>The sentence patterns, and where they come back</h1>
<p>Each row is one pattern, in the order in which the children meet them. Read a row from left to right: the dark mark is the class that teaches it, and the lighter ones are the classes that use it again. Under each pattern stands the one it grows out of, and what is new in it.</p>
<p class="key"><i class="k0"></i> taught <i class="k1"></i> used again <span class="is">Touch a mark to open the lesson plan.</span></p>
<div class="wide"><table class="chart"><thead><tr><th>Pattern</th>${UNITS.map(([t], u) => `<th title="${esc(t)}"><a href="../#u${u + 1}">${u + 1}</a></th>`).join('')}<th>Classes</th></tr></thead><tbody>${P.all.map((p) => { const f = p.f, on = new Set(p.at), par = f.from && P.by.get(f.from); return `<tr id="${f.id}"><th scope="row"><em>${esc(f.name)}</em>${ask(f) && f.show !== ask(f) && !f.show.includes('?') ? `${frame(ask(f))} ` : ''}${frame(f.show)}<small>${esc(f.en)}${par ? ` <span class="fromto">Grows out of <a href="#${f.from}">${esc(par.f.name)}</a>. New: ${esc(f.adds)}.</span>` : ''}</small></th>${UNITS.map((_, u) => `<td>${pages.slice(u * 8, u === 11 ? 91 : u * 8 + 8).map((c) => (on.has(c.n) ? `<a href="../class/?n=${c.n}" class="${c.n === p.at[0] ? 'k0' : 'k1'}" title="Class ${c.n}: ${esc(c.title)}" aria-label="Class ${c.n}"></a>` : '<i></i>')).join('')}</td>`).join('')}<td class="n">${p.at.length}</td></tr>`; }).join('')}</tbody></table></div>
<h2>What the chart shows</h2>
<ul><li>On average a pattern is used in ${Math.round(sum / P.all.length)} classes.</li><li>Every pattern is used in at least ${Math.min(...P.all.map((p) => p.at.length))} classes. ${thin.length} are used in only three or fewer, so use them in passing when you can: ${thin.map((p) => `<a href="#${p.f.id}">${esc(p.f.name)}</a>`).join('; ')}.</li><li>The chart counts sentences on the slides. A teacher who uses a pattern in passing adds to it.</li></ul>
</body></html>
`; };
