// @query fresh&shift=3
// Lunch Rush: plays a whole shift by touching the real buttons, as somebody who understands what is said. Checks that every recording played is the one
// for what that person wants, that what they were given is what the recording asks for, that nobody can be left without a picture, that a wrong dish and only
// a mistake ends the run by ear, that the sign never shows other words over an order under a lid, and that listening earns its stars.
// --query="fresh&shift=4&secs=100" does the same for the long lunch, for so many seconds.
const g0 = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms)), bad = []; while (!g0.running) await wait(50);
const kit = await (await fetch('../content/examples.json')).json(), words = (await (await fetch('../content/content.json')).json()).words, g = g0.G, heard = {}, LONG = +new URLSearchParams(location.search).get('secs') || 1e9; let said = 0, late = 0;
const TAKES = { 'I want to eat yam.': ['isu'], 'I want to drink water.': ['omi'], 'Bring water for me.': ['omi'], 'I want to eat pounded yam and egusi soup.': ['iyan'] }; // read from the kit's own gloss, not from orders.js
const fileOf = (id) => { const o = g0.ORDERS[id]; return o.ex ? kit.examples.find((e) => e.id === o.ex) : words.find((w) => w.id === g0.THINGS[o.name].word); };
const pay = g.pay.bind(g); g.pay = (c, due) => { const f = fileOf(c.order), want = TAKES[f.gloss] ?? (g0.ORDERS[c.order].name ? [g0.ORDERS[c.order].name] : null), was = g.streak, had = g.coins, tried = c.tried; if (due.item && want && !want.includes(due.item)) bad.push(`"${f.display}" was satisfied by ${due.item}`); if (/eaten/i.test(f.gloss) && due.item) bad.push(`"${f.display}" was satisfied by food`); pay(c, due); const got = g.coins - had - (due.last ? 10 : 0); if (due.ear ? got % 10 || got < 20 : got !== (tried ? 5 : 10)) bad.push(`${due.ear ? 'by ear' : 'from the picture'} paid ${got}`); if (g.streak < was) bad.push('a right serve cost the run by ear'); };
// one wrong dish on purpose, first: it is refused, ends the run, and is explained
const one = () => g.out('osan') && g.seats.find((q) => q?.phase === 'want' && q.begun && !q.teach && g0.ORDERS[q.order].take?.length === 1 && q.order !== 'osan'), press = (id) => document.querySelector(`#hot [data-id="${id}"]`).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
g0.bot('ear'); while (!one() && !g.over) await wait(5); if (one()) { const c = one(); g.putBack(); g.streak = 5; const n = g.served; press('osan'); press('seat' + c.seat); const e = document.querySelector('#ear'); if (g.streak || g.served !== n || !c.tried) bad.push('a wrong dish did not end the run'); if (e.textContent !== '×3' || !e.classList.contains('broke')) bad.push('the badge did not show the run ending'); __shot('refused'); }
let shot = 0, last = null;
while (!g.over && g.t < LONG) {
  const t = g.talk; if (t && t !== last) { last = t; await wait(0); const l = g0.LOG.at(-1); said++; if (t.order !== 'hot') { const f = fileOf(t.order); heard[f.display] = (heard[f.display] ?? 0) + 1; if (l.order === t.order && !l.url.endsWith(f.audio)) bad.push(`played ${l.url} for somebody who wants ${t.order}`); if (g.talk === t && (t.order !== t.c.order || l.order !== t.order)) bad.push(`heard ${l.order} from somebody who wants ${t.c.order}`); if (f.releaseOk === false) bad.push('not releasable: ' + f.display); } }
  const sign = document.querySelector('#line'), yo = sign.querySelector('p').textContent; if (g.talk && !g.talk.c.shown && g.t - g.talk.from > .1 && sign.classList.contains('on') && yo && !/They wanted|By ear!/.test(sign.textContent)) bad.push(`the sign says "${yo}" while somebody is speaking under a lid`);
  for (const c of g.seats) { if (c?.phase !== 'want') continue; if (!c.shown && c.begun && c.left < .5) bad.push('the lid stayed on with patience almost gone: ' + c.order); const o = g0.ORDERS[c.order]; if (o.take && !o.take.some((k) => g.tops.includes(k) && g.out(k))) bad.push('nothing on the table for ' + c.order); if (o.do && o.do !== 'plate' && !g.out(o.do)) bad.push('not on the table: ' + o.do); }
  for (const q of document.querySelectorAll('#line.on')) { const r = q.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth + 1) bad.push('the sign runs off the screen'); }
  if (g.learning() && g.talk && g.talk.c !== g.lesson?.c && !g.talk.now && g.t - g.talk.from < .1) bad.push('somebody spoke over a new order');
  if (g.t > 24 && !shot++) __shot('mid'); await wait(30);
}
if (g.over) { await wait(2200); __shot('result'); await wait(600); if (!document.querySelector('#card.on .go')) bad.push('no way on after the shift'); if (document.querySelector('#card h1').scrollWidth > innerWidth) bad.push('the card is too wide'); } else __shot('late');
if (!g.s.lives && g.stars() < (g.s.calm ? 2 : 3)) bad.push('somebody who understands everything got ' + g.stars() + ' stars'); if (g.lost && !g.s.lives) bad.push(g.lost + ' people left');
if (bad.length) throw new Error([...new Set(bad)].join('\n'));
return `${g.served} served, ${g.byEar} by ear, ${g.coins} coins; ${said} recordings, ${Object.keys(heard).length} different: ${Object.keys(heard).join(' ')}`;
