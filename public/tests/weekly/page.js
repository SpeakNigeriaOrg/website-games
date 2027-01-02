// This week's three small things. ?w=12: week 12 (0: before the first class). Without it: all the weeks. What is done is kept on this device only.
import { WEEKS, GAMES } from './weeks.js';
import { media } from '../engine/media.js';
// ?p=: a pass from the learning site (lms/, homework.py), signed for one child. The stars are then that child's, also on a phone that two children share, and the learning site hears which ones there are: never a score.
function pass() { try { const p = new URLSearchParams(location.search).get('p') ?? sessionStorage.getItem('weekly-pass'); if (!p) return null; const w = JSON.parse(atob(p.split('.')[0].replace(/-/g, '+').replace(/_/g, '/'))); if (!w.id || !(w.until * 1000 > Date.now())) return null; sessionStorage.setItem('weekly-pass', p); return { id: w.id, to: w.to, p }; } catch { return null; } }
function tell(n) { const m = read(), s = ['ear', 'play', 'home'].filter((x) => m[`w${n}-${x}`]); if (PASS?.to?.startsWith('https://') && s.length) fetch(PASS.to + '/api/method/speak_class.homework.done', { method: 'POST', mode: 'no-cors', credentials: 'omit', keepalive: true, body: new URLSearchParams({ p: PASS.p, week: n, slots: s.join(' ') }) }).catch(() => { /* the next time this page is opened */ }); }
const Q = new URLSearchParams(location.search), main = document.getElementById('main'), PASS = pass(), KEY = 'yo-weekly-v1' + (PASS ? '-' + PASS.id : ''), KIT = new URL('../content/', import.meta.url).href;
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } }, keep = (m) => { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch { /* private window */ } };
const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), D = await fetch('words.json').then((r) => r.json());
const kits = (n) => (D.weeks[n - 1]?.words ?? []).filter((w) => (w.kit && !w.cut) || w.more), ids = (l) => [...new Set(l.map((w) => w.kit ?? w.more))].slice(0, 14).join(',');
/** Games that are played by ear and write nothing down by themselves: here they show each word and its meaning once its turn is over */
const WRITTEN = new Set(['train', 'drum', 'stretchy', 'fish', 'baby', 'rally', 'house', 'where']);
/** Where a card leads: the game, what it should bring first, and the way back here */
function address(n, slot, what) {
  const [game, ...more] = what.split('&'), q = new URLSearchParams({ path: `w${n}-${slot}`, week: n }); for (const m of more) { const [k, v] = m.split('='); if (v !== undefined) q.set(k, v); }
  if (slot === 'ear') { if (game === 'fireflies' || game === 'hens') q.set('words', n + 1); else { q.set('focus', D.ears[n].focus.join(',')); if (D.ears[n].review.length) q.set('review', D.ears[n].review.join(',')); } if (!q.has('level')) q.set('level', n < 12 ? 1 : 2); }
  else { if (more.includes('w')) { q.set('focus', ids(kits(n))); q.set('review', ids([n - 1, n - 2].flatMap((k) => kits(k).filter((w) => w.fresh)))); } if (!q.has('level')) q.set('level', n < 8 ? 1 : 2); }
  if (WRITTEN.has(game)) q.set('show', 1);
  return `../${game}/?${q}`;
}
const words = (t) => { const means = (en) => (en ? ` <span class="en">(${esc(en)})</span>` : ''); return esc(t).replace(/\[([^|\]]+)\|([^\]]+)\]/g, (_, yo, en) => `<b class="say" lang="yo">${yo}</b>${means(en)}`).replace(/\{(q:)?(\w+)(?:\|([^}]*))?\}/g, (_, q, id, as) => { const w = D.say[id], yo = esc(w.yo) + (q ? '?' : ''), en = as ?? w.en; return (w.audio ? `<button type="button" class="say" lang="yo" data-a="${w.audio}">${yo}</button>` : `<b class="say" lang="yo">${yo}</b>`) + means(en); }); };
let voice = null; const hear = (a) => { voice?.pause(); voice = new Audio(media(KIT + a)); voice.play().catch(() => {}); };

/** What the listening game is this week: words to come, words already met, or both */
const earKind = (n) => { const e = D.ears[n]; return !n ? 'Words for your first class' : e.focus.length + e.review.length < 6 ? 'New words to listen to' : !e.new ? 'Listen again: words you have met' : e.new < 3 ? 'New words and old ones' : 'Words for your next class'; };
/** ... and the other one. Only games that bring the words of the classes say so */
const MET = /&w\b|&set=|^breeze|^whois|^forehead|^fireflies|^say|^home|^rush|^space-kitchen/, playKind = (n, w) => (w.two ? 'For two or more' : n && MET.test(w.play) ? 'Words you have met' : 'Just for fun');

function week(n) {
  const w = WEEKS[n], m = read(), done = (s) => !!m[`w${n}-${s}`], two = D.weeks[n - 1]?.titles;
  const game = (slot, what, kind) => { const g = what.split('&')[0], [name, line] = GAMES[g]; return `<li class="${done(slot) ? 'done' : ''}"><a href="${esc(address(n, slot, what))}" data-slot="${slot}"><img src="${media(new URL('../' + D.thumbs[g], import.meta.url).href)}" alt=""><div class="in"><p class="kind">${kind}</p><h2>${esc(name)}</h2><p>${esc(line)}</p><p class="go"><span>${done(slot) ? 'Play again' : 'Play'}</span></p></div></a><i class="star" role="img" aria-label="done">★</i></li>`; };
  const cards = [w.ear && game('ear', w.ear, earKind(n)), game('play', w.play, playKind(n, w)), `<li class="away ${done('home') ? 'done' : ''}"><div class="art"><img src="${media(new URL('../slides/art/family.webp', import.meta.url).href)}" alt=""></div><div class="in"><p class="kind">Away from the screen</p><h2>At home</h2><p>${words(w.home)}</p><button type="button" class="tick" aria-pressed="${done('home')}">${done('home') ? 'Done!' : 'I did it'}</button></div><i class="star" role="img" aria-label="done">★</i></li>`].filter(Boolean);
  const slots = [w.ear && 'ear', 'play', 'home'].filter(Boolean), over = slots.every(done);
  document.title = n ? `Week ${n}: this week’s games` : 'Games before the first class';
  main.innerHTML = `<h1>${n ? 'This week’s games' : 'Before the first class'}</h1><p class="sub">${n ? `Week ${n}: ${two.filter((t, i) => two.indexOf(t) === i).map(esc).join(' · ')}` : 'Three small things to try'}</p>${over ? '<p class="all" role="status">You did everything this week. Well done!</p>' : ''}<ul class="three">${cards.join('')}</ul>
  ${w.play !== 'breeze' && D.calls[n] >= 4 ? `<a class="extra" href="../breeze/?${new URLSearchParams({ path: `w${n}-more`, week: n, level: n < 8 ? 1 : 2 })}"><img src="${media(new URL('../' + D.thumbs.breeze, import.meta.url).href)}" alt=""><span><b>If you want more: ${esc(GAMES.breeze[0])}</b>Hear the sentences from this week’s classes, and catch the word that the wind takes away.</span></a>` : ''}
  <p class="grown">For grown-ups: this is about ten minutes for the whole week, in any order and on any day. Nothing here is marked. You do not need to speak Yorùbá. <a href="./">All the weeks</a></p>`;
  main.querySelector('.tick').onclick = () => { const k = read(); if (k[`w${n}-home`]) delete k[`w${n}-home`]; else k[`w${n}-home`] = { t: Date.now() }; keep(k); tell(n); const y = scrollY; week(n); scrollTo(0, y); main.querySelector('.tick').focus({ preventScroll: true }); };
  // a game with no end of its own counts once somebody has been in it for a minute
  for (const a of main.querySelectorAll('[data-slot]')) a.onclick = () => { try { sessionStorage.setItem('weekly-open', JSON.stringify([`w${n}-${a.dataset.slot}`, Date.now()])); } catch { /* nothing kept */ } };
}
function back() { try { const o = JSON.parse(sessionStorage.getItem('weekly-open')); if (!o) return; sessionStorage.removeItem('weekly-open'); if (Date.now() - o[1] > 60000) { const m = read(); m[o[0]] ??= { t: Date.now() }; keep(m); } } catch { /* nothing kept */ } }
function list() {
  document.title = 'Games for every week'; main.innerHTML = `<h1>Games for every week</h1><p class="sub">Two classes make a week. After them, children get two or three small things to do at home: words to listen to, new or already met, a second game, and something to do with somebody at home.</p><ol class="weeks">${WEEKS.map((w, n) => `<li><a href="?w=${n}"><b>${n ? `Week ${n}` : 'Before the first class'}</b>${n ? `<small>${D.weeks[n - 1].titles.filter((t, i, a) => a.indexOf(t) === i).map(esc).join(' · ')}</small><br>` : ''}<small>${[...new Set([w.ear, w.play].filter(Boolean).map((x) => GAMES[x.split('&')[0]][0]))].map(esc).join(', ')}</small></a></li>`).join('')}</ol>`;
}
function show() { back(); const n = Q.has('w') ? Math.round(+Q.get('w')) : NaN; if (n >= 0 && n < WEEKS.length) { week(n); tell(n); } else list(); }
main.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) hear(b.dataset.a); });
addEventListener('pageshow', (e) => { if (e.persisted) show(); }); show();
