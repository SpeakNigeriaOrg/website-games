// Orí! (forehead/), a whole evening: the grown-up's card, a forehead round against the clock answered by tilt, touch and
// keys, time up, the recap with every word replayed, then the deck of words the child now knows played on the table.
//   node tools/devcheck/check.mjs forehead tools/devcheck/plays/forehead.js --query=secs=16     (a 16-second round; without it, 60)
// @run forehead --query=secs=16
const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const until = async (f, ms = 15000, what = '') => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('timeout: ' + what + ' (phase ' + g.phase + ')'); await wait(20); } };
const shot = async (n) => { window.__shot(n); await wait(450); };
const down = (n) => n.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 1 }));
const tilt = (beta, gamma = 0) => window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta, gamma }));
const key = (k) => window.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
const inside = (n, what) => { const r = n.getBoundingClientRect(); if (r.width < 8 || r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) throw new Error(`${what} is off the screen: ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)} in ${innerWidth}x${innerHeight}`); return r; };
const mem = () => JSON.parse(localStorage.getItem('yo-games-memory-v1') || '{}'), out = [], t00 = performance.now();

await until(() => g.phase === 'home', 15000, 'home');
if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) throw new Error('home scrolls sideways');
const tiles = $$('.deck'); if (tiles.length !== 8) throw new Error('decks: ' + tiles.length);
if (!$('.deck[data-deck=known]').classList.contains('shut')) throw new Error('the known deck is open on a new phone');
if (tiles.some((t) => !t.querySelector('img, .fan-empty'))) throw new Error('a deck has no picture');
out.push(`home: ${g.decks.map((d) => d.id + ' ' + d.n).join(', ')}; ${g.cards} different cards`);
await wait(500); await shot('home');
$('.deck[data-deck=known]').click(); await wait(250); if ($('.toast').hidden) throw new Error('no word to the grown-up about the closed deck'); await shot('known-shut');

// first deck ever: the grown-up's card comes first, once
$('.deck[data-deck=animals]').click(); await until(() => $('.brief'), 3000, 'briefing'); await wait(300); await shot('brief');
const card = $('.brief-card'); card.scrollTop = card.scrollHeight; await wait(200); inside($('.brief-go'), 'the briefing play button'); await shot('brief-end');
$('.brief-go').click(); await until(() => g.phase === 'ready', 3000, 'ready'); await wait(400);
inside($('.go'), 'the start button'); inside($('.ready-art'), 'the picture of how to hold it'); if ($('.how').scrollHeight > $('.how').clientHeight + 2) throw new Error('the how-to text is cut off'); await shot('ready');
const tGo = performance.now(); $('.go').click(); await until(() => g.phase === 'count', 2000, 'countdown'); await wait(250); await shot('count');
await until(() => g.phase === 'play', 5000, 'the round'); out.push(`countdown ${((performance.now() - tGo) / 1000).toFixed(1)} s`);

// the round: answered every way a family could
const seen = [], locks = [], fonts = [], sides = []; let i = 0, shots = 0, hurry = false, falseTilt = 0;
const ways = ['tap', 'tilt', 'tiltpass', 'key', 'passtap', 'tap', 'tilt', 'keypass'];
while (g.phase === 'play') {
  await until(() => g.phase !== 'play' || (!g.busy && g.card && g.card !== seen.at(-1)), 4000, 'the next card'); if (g.phase !== 'play') break;
  // a touch while the card is still sliding in is not an answer (a double tap must not answer a card nobody has seen)
  if (i === 1) { await wait(60); down($('.btns .yes')); if (g.log.length !== seen.length) throw new Error('a card was answered as it slid in'); }
  await wait(1020); if (g.phase !== 'play') break; // long enough to look, hint and guess: quicker answers are not written to the learner model
  const id = g.card, word = $('.card .word'); seen.push(id); if (seen.indexOf(id) !== seen.length - 1) throw new Error('a card came twice in one round: ' + id);
  if (word.scrollWidth > word.clientWidth + 1) throw new Error('word cut off: ' + word.textContent); fonts.push(parseFloat(word.style.fontSize));
  const pic = inside($('.card .pic img'), 'the picture'); inside($('.btns .yes'), 'got it'); inside($('.btns .pass'), 'pass'); if (!$('.card .pic img').naturalWidth) await until(() => $('.card .pic img').naturalWidth, 3000, 'picture ' + id);
  const side = Math.min(pic.width, pic.height); if (side < Math.min(innerWidth, innerHeight) * 0.38) throw new Error('picture too small to see across a room: ' + Math.round(side) + ' px'); sides.push(Math.round(side));
  if (i === 0) { await wait(250); await shot('card'); } if (i === 3) await shot('card-tilting');
  // a tilt that never came back upright must not answer the new card
  if (i === 2) { tilt(178); await wait(30); if (g.busy) falseTilt++; }
  if (!hurry && g.left <= 9 && g.left > 2) { hurry = true; await wait(150); await shot('hurry'); }
  if (g.secs >= 40) { await wait(1700); if (g.phase !== 'play') break; } // a full-length round at a quick family's pace, not a robot's
  const way = ways[i % ways.length], t0 = performance.now(), n0 = g.log.length;
  if (way === 'tap') down($('.btns .yes')); else if (way === 'passtap') down($('.btns .pass')); else if (way === 'key') key('ArrowRight'); else if (way === 'keypass') key('ArrowLeft');
  else { tilt(88, 3); await wait(20); tilt(way === 'tilt' ? 172 : 6, 2); }
  if (g.phase !== 'play') break; if (g.log.length !== n0 + 1) throw new Error('no answer taken by ' + way); const last = g.log.at(-1); if (last.got !== !way.includes('pass')) throw new Error(way + ' gave ' + last.got);
  if (!$('.card').classList.contains(last.got ? 'is-got' : 'is-pass')) throw new Error('no stamp at once after ' + way);
  if (way.startsWith('tilt') && !document.body.classList.contains('tilting')) throw new Error('the buttons did not make room once the sensor worked');
  if (shots < 2 && (i === 0 || way === 'tiltpass')) { shots++; await wait(180); await shot(last.got ? 'got' : 'pass'); }
  await until(() => g.phase !== 'play' || !g.busy, 4000, 'the reveal to end'); locks.push(performance.now() - t0); i++;
}
if (falseTilt) throw new Error('a held tilt answered the next card');
const got1 = g.log.filter((x) => x.got).map((x) => x.id), passed1 = g.log.filter((x) => x.got === false).map((x) => x.id), med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
await wait(500); await shot('timeup'); if (g.why !== 'time') throw new Error('the round ended by ' + g.why);
await until(() => g.phase === 'recap', 5000, 'recap'); await wait(900); await shot('recap');
if ($$('.mini').length !== g.log.length) throw new Error('recap shows ' + $$('.mini').length + ' of ' + g.log.length); if (+$('.total b').textContent !== g.score) await until(() => +$('.total b').textContent === g.score, 3000, 'score count-up');
out.push(`round 1 (${g.secs} s, forehead): ${g.log.length} cards, ${g.score} got, ${g.passed} passed${g.log.some((x) => x.got === null) ? ', 1 unanswered at the bell' : ''}; reveal lock median ${Math.round(med(locks))} ms, longest ${Math.round(Math.max(...locks))} ms; word type ${Math.min(...fonts)} to ${Math.max(...fonts)} px, picture ${Math.min(...sides)} px; voice starts ${g.voiceMs} ms after an answer`);
// the roll call says every word; three are enough here, then a touch stops it
const said0 = g.said; await until(() => $$('.mini.heard').length >= Math.min(3, g.log.length), 12000, 'roll call'); await shot('rollcall'); out.push(`roll call: ${g.said - said0 + 0} words replayed before a touch stopped it`);
await until(() => g.examples !== undefined, 5000, 'examples'); const withEx = g.log.findIndex((x) => g.hasExample(x.id)); $$('.mini')[Math.max(0, withEx)].click(); await until(() => $('.detail'), 2000, 'detail'); await wait(350); inside($('.detail-close'), 'detail close'); await shot('detail');
const ex = $('.detail .ex'); if (ex) { down(ex); await wait(200); } out.push(`examples: ${g.examples ?? 'not loaded'} of ${g.cards} cards have a recorded sentence${ex ? ' (one played)' : ''}`); $('.detail-close').click(); await wait(150);
// what the learner model was told
let m = mem(); for (const id of got1) if (!(m[id]?.clean === 1 && m[id].jobs?.coplay === 1)) throw new Error('not remembered as guessed: ' + id);
for (const id of passed1) if (m[id]) throw new Error('a pass on a word never met was written: ' + id);
const store = JSON.parse(localStorage.getItem('yo-forehead-v1')); if (store.best['animals|forehead'] !== g.score || store.rounds !== 1) throw new Error('best not kept: ' + JSON.stringify(store.best));
if (passed1.some((id) => !store.again.animals.includes(id))) throw new Error('passed words will not come back first');
out.push(`memory: ${got1.length} words written as guessed (job coplay), ${passed1.length} passes on unmet words written nowhere`);

// play again at once: passed words lead, and a better score is a new best
$('.again').click(); await until(() => g.phase === 'play', 6000, 'second round'); await until(() => g.card, 2000);
const lead = passed1[0]; if (lead && g.card !== lead) throw new Error('the passed word did not come back first: ' + g.card + ' not ' + lead);
// four cards answered at a family's pace, then a child drumming on the tick: the drummed cards score, and are not written as known
let r2 = 0; const writes0 = g.writes;
while (g.phase === 'play') { await until(() => g.phase !== 'play' || !g.busy, 4000); if (g.phase !== 'play') break; if (r2 < 4) { const c = g.card; await wait(1020); if (g.phase !== 'play' || g.card !== c) continue; } const n0 = g.log.length; down($('.btns .yes')); if (g.log.length > n0) r2++; await wait(30); }
const quick = g.log.filter((x) => x.got !== null && x.ms < 1000); if (quick.length < 3) throw new Error('the drumming part of round 2 did not happen: ' + quick.length);
if (g.writes - writes0 !== g.log.filter((x) => x.got !== null).length - quick.length) throw new Error('drummed answers reached the learner model: ' + (g.writes - writes0) + ' writes for ' + g.log.length + ' cards, ' + quick.length + ' of them quick');
if (quick.some((x) => x.ms < 350)) throw new Error('a card was answered before it landed');
await until(() => g.phase === 'recap', 6000, 'second recap'); await wait(1200); if (!g.isBest || !$('.total.best')) throw new Error('no new best: ' + g.score + ' after ' + g.prevBest); await shot('best'); out.push(`round 2: ${g.score} got, new best (was ${g.prevBest}); ${quick.length} drummed answers (fastest ${Math.min(...quick.map((x) => x.ms))} ms) scored and written nowhere`);

// back to the decks: the words just guessed have opened "Words we know"; play it on the table
$('.to-decks').click(); await until(() => g.phase === 'home', 3000); const known = g.decks.find((d) => d.id === 'known'); if (!known.open) throw new Error('known deck still shut with ' + known.n + ' words');
if (!$('.deck[data-deck=animals] em')) throw new Error('no best on the deck tile');
down($('.hold[data-hold=table]')); await until(() => g.hold === 'table' && $('.hold[data-hold=table]').getAttribute('aria-checked') === 'true', 2000, 'table mode'); await wait(300); await shot('home-table');
$('.deck[data-deck=known]').click(); await until(() => g.phase === 'ready', 3000); await wait(350); await shot('ready-table'); $('.go').click(); await until(() => g.phase === 'play', 6000);
let n = 0; const before = mem(); let missId = null;
while (g.phase === 'play') {
  await until(() => g.phase !== 'play' || (!g.busy && !g.face), 5000, 'card back'); if (g.phase !== 'play') break;
  inside($('.cardback'), 'the card back'); if (getComputedStyle($('.btns')).visibility !== 'hidden') throw new Error('answer buttons show before the peek');
  down($('.btns .yes')); if (g.log.length !== n) throw new Error('answered a card nobody has seen');
  if (n === 0) { await wait(200); await shot('back'); }
  down($('.cardback')); if (!g.face || $('.card').hidden) throw new Error('the card did not turn over'); if (n === 0) { await wait(380); await shot('peek'); }
  await wait(1020); // peek, act, guess
  const w = $('.card .word'); if (w.scrollWidth > w.clientWidth + 1) throw new Error('word cut off: ' + w.textContent);
  if (n === 1) { missId = g.card; down($('.btns .pass')); } else down($('.btns .yes')); n++; if (n === 2) { await wait(250); await shot('table-reveal'); }
}
await until(() => g.phase === 'recap', 6000, 'table recap'); await wait(1000); await shot('recap-table');
if (g.why !== 'cards' && g.why !== 'deck') throw new Error('table round ended by ' + g.why); m = mem();
if (missId && !(m[missId].missed === true && m[missId].n === before[missId].n + 1)) throw new Error('a pass on a known word was not written as a miss');
out.push(`table round (${g.why}): ${g.log.length} cards, ${g.score} got, 1 pass on a known word written as a miss; memory now holds ${Object.keys(m).length} words; ${g.writes} writes`);
const res = performance.getEntriesByType('resource'), kb = (f) => Math.round(res.filter(f).reduce((s, r) => s + (r.transferSize || r.encodedBodySize || 0), 0) / 1024);
out.push(`weight: page code ${kb((r) => /\/forehead\/|\/engine\/|fonts/.test(r.name))} KB, kit json ${kb((r) => /content\.json/.test(r.name))} KB, examples json ${kb((r) => /examples\.json/.test(r.name))} KB, pictures ${kb((r) => /\/img\//.test(r.name))} KB, recordings ${kb((r) => /\/audio\//.test(r.name))} KB; whole run ${((performance.now() - t00) / 1000).toFixed(0)} s`);
return out.join(' | ');
