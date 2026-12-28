// The Colour Shop (colours/), a whole round: eleven things sorted into three basins (one put wrong on purpose, to see
// it come back), five orders picked, four orders dyed in the pot (with a look at the mixing), three colour names built
// and three cloths named, the end and the grown-up's page.
//   node tools/devcheck/check.mjs colours tools/devcheck/plays/colours.js [--landscape] [--query=clips=test]
// With --query=clips=test the stand-in recordings play, so the listening form of the orders is exercised too.
const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const until = async (f, ms = 12000, what = '') => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('timeout: ' + what + ' (phase ' + g.phase + ')'); await wait(25); } };
const shot = async (n) => { window.__shot(n); await wait(450); };
const down = (n) => n.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 1, clientX: 5, clientY: 5 }));
const inside = (n, what) => { const r = n.getBoundingClientRect(); if (r.width < 8 || r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) throw new Error(`${what} is off the screen: ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)} in ${innerWidth}x${innerHeight}`); return r; };
const apartFrom = (a, b, what) => { const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(); if (!(p.right <= q.left + 2 || q.right <= p.left + 2 || p.bottom <= q.top + 2 || q.bottom <= p.top + 2)) throw new Error(what + ' overlap'); };
const test = new URLSearchParams(location.search).get('clips') === 'test', out = [], t0 = performance.now();
const flags = () => $$('.garland i.on').length;
if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) throw new Error('the page scrolls sideways');

// ---- act 1
await until(() => g.phase === 'sort' && g.item, 8000, 'the first thing');
if ($$('.garland i').length !== g.total || g.total !== 26) throw new Error('flags: ' + $$('.garland i').length + ' for ' + g.total);
const basins = $$('.basin'); if (basins.length !== 3) throw new Error('basins: ' + basins.length);
basins.forEach((b) => { inside(b, 'a basin'); inside(b.querySelector('.wd'), 'a basin word'); apartFrom(b.querySelector('.wd'), $('.replay-btn'), 'a basin word and the replay button'); });
if (!test && $$('.basin .needs').length !== 3) throw new Error('an unrecorded word is not marked');
await wait(350); await shot('sort');
let sorted = 0, wrongDone = false, came = [], seen = new Set();
while (g.phase === 'sort' && g.item) {
  const it = { ...g.item }, b = $(`.basin[data-fam=${it.fam}]`); came.push(it.shade); inside($('.hang.p0'), 'the thing to sort');
  if (!wrongDone && !['red', 'black', 'white'].includes(it.shade)) { // a first guess that is wrong: nothing won, the thing stays, and it comes back
    wrongDone = it.shade; const f0 = flags(), other = $$('.basin').find((x) => x.dataset.fam !== it.fam);
    down(other); await wait(120); if (flags() !== f0 || g.item.shade !== it.shade) throw new Error('a wrong basin took the thing'); if (!other.classList.contains('wobble')) throw new Error('no answer to a wrong basin');
    await shot('sort-miss'); down(b); await wait(60); if (flags() !== f0) throw new Error('a missed thing won its flag at once');
  } else { const f0 = flags(); down(b); await wait(40); if (flags() !== f0 + 1) throw new Error('no flag for ' + it.shade + ' (' + flags() + ' after ' + f0 + ')'); }
  sorted++; seen.add(it.shade); if (sorted === 5) { await wait(350); await shot('sort-mid'); }
  await wait(90);
}
if (seen.size !== 11) throw new Error('shades sorted: ' + seen.size); if (came.filter((s) => s === wrongDone).length !== 2) throw new Error('the missed thing did not come back once: ' + came);
if (!came.slice(0, 3).every((s) => ['red', 'black', 'white'].includes(s))) throw new Error('the three plain colours did not come first: ' + came);
await wait(330); const fans = Object.fromEntries($$('.basin').map((b) => [b.dataset.fam, b.querySelectorAll('.fan i').length])); window.__shot('sort-end'); if (fans.pupa !== 4 || fans.dudu !== 4 || fans.funfun !== 3) throw new Error('basins hold ' + JSON.stringify(fans));
out.push(`sort: 11 colours in ${sorted} drops (1 wrong on purpose, it came back), basins hold ${fans.pupa}/${fans.dudu}/${fans.funfun}, ${((performance.now() - t0) / 1000).toFixed(1)} s`);

// ---- act 2
await until(() => g.phase === 'pick' && g.order, 8000, 'the first order');
const kinds = []; let listenShut = 0;
for (let i = 0; i < 5; i++) {
  const o = g.order; kinds.push(o.kind); await wait(380);
  const cs = $$('.choice'); if (cs.length !== [2, 2, 3, 2, 4][i]) throw new Error('order ' + i + ' offers ' + cs.length); cs.forEach((c) => inside(c, 'a choice')); inside($('.note'), 'the phone note'); inside($('.who'), 'the caller');
  for (let a = 0; a < cs.length; a++) for (let b = a + 1; b < cs.length; b++) apartFrom(cs[a], cs[b], 'two choices');
  const slotsShown = getComputedStyle($('.order .slot')).display !== 'none';
  if (o.listen !== test) throw new Error('order ' + i + ' listen=' + o.listen + ' with test=' + test);
  if (o.listen && slotsShown) throw new Error('a heard order shows its pictures before the answer'); if (!o.listen && !slotsShown) throw new Error('an order that cannot be heard shows nothing');
  if (o.listen) listenShut++;
  if (i === 0 || i === 4) await shot('pick-' + (i + 1));
  if (i === 1) { const f0 = flags(); down(cs[(o.right + 1) % cs.length]); await wait(150); if (flags() !== f0) throw new Error('a wrong pick won a flag'); if (getComputedStyle($('.order .slot')).display === 'none') throw new Error('no pictures after a miss'); await shot('pick-miss'); }
  const f0 = flags(); down(cs[o.right]); await wait(40); if (flags() !== f0 + 1) throw new Error('no flag for order ' + i);
  await until(() => g.order !== o, 4000, 'the next order');
}
if (kinds.join() !== 'colour,colour,colour,noun,both') throw new Error('orders: ' + kinds);
out.push(`pick: 5 orders (${kinds.join(', ')}), ${test ? listenShut + ' heard with the pictures shut' : 'all shown as pictures: the colour words have no recording'}`);

// ---- act 3
await until(() => g.phase === 'dye' && g.order, 8000, 'the pot');
await wait(400); $$('.bottle').forEach((b) => inside(b, 'a bottle')); inside($('.potwrap'), 'the pot'); $$('.lamp').forEach((l) => inside(l, 'a lamp')); $$('.undyed').forEach((u) => inside(u, 'an undyed thing')); apartFrom($$('.bottle')[0], $('.replay-btn'), 'a bottle and the replay button');
if (g.pot.fam !== 'funfun' || !$('.lamp[data-fam=funfun]').classList.contains('lit')) throw new Error('clean water is not funfun'); await shot('dye-start');
const bottle = (d) => $(`.bottle[data-dye=${d}]`), walk = [];
// the mixing itself: red, then yellow (still pupa), then blue until the word changes
down(bottle('red')); await wait(60); walk.push(g.pot.fam); down(bottle('yellow')); await wait(60); walk.push(g.pot.fam); const orange = g.pot.hex; down(bottle('yellow')); await wait(60); walk.push(g.pot.fam);
if (walk.join() !== 'pupa,pupa,pupa') throw new Error('red and yellow: ' + walk); await wait(350); await shot('dye-orange');
let n = 0; while (g.pot.fam === 'pupa' && n++ < 6) { down(bottle('blue')); await wait(60); } if (g.pot.fam === 'pupa') throw new Error('blue never changed the word'); const afterBlue = g.pot.fam, blues = n;
if (g.pot.drops.length > 5) throw new Error('the pot holds ' + g.pot.drops.length + ' drops');
const dyeTo = { pupa: 'red', dudu: 'black', funfun: 'white' }; let taps = 0, wrongDip = false;
for (let i = 0; i < 4; i++) {
  const o = g.order; await wait(200); if ($$('.undyed').length !== (i === 0 ? 1 : 2)) throw new Error('order ' + i + ' has ' + $$('.undyed').length + ' things');
  if (i === 1) { // the right thing in the wrong colour: it is washed and nothing is won
    while (g.pot.fam !== 'pupa') { down(bottle('red')); await wait(50); } const f0 = flags(), u = $(`.undyed[data-thing=${o.noun}]`); down(u); await wait(700); if (flags() !== f0) throw new Error('a wrong colour won a flag'); await shot('dye-miss'); await wait(700);
    if (u.classList.contains('dyed')) throw new Error('the thing was not washed'); wrongDip = true;
  }
  let k = 0; while (g.pot.fam !== o.fam && k++ < 7) { down(bottle(dyeTo[o.fam])); taps++; await wait(60); } if (g.pot.fam !== o.fam) throw new Error('could not reach ' + o.fam + ': ' + g.pot.drops);
  if (!$(`.lamp[data-fam=${o.fam}]`).classList.contains('lit')) throw new Error('the lamp does not say ' + o.fam);
  if (i === 2) { await wait(350); await shot('dye-funfun'); }
  const f0 = flags(); down($(`.undyed[data-thing=${o.noun}]`)); await until(() => flags() === f0 + 1, 3000, 'the dip'); if (i === 0) await shot('dye-done');
  await until(() => g.order !== o, 4000, 'the next order');
}
out.push(`dye: red, yellow, yellow stayed pupa (${orange}); ${blues} blue made it ${afterBlue ?? 'a colour no word claims'}; 4 orders in ${taps} more squirts, a wrong-colour dip washed out`);

// ---- act 4
await until(() => g.phase === 'name' && $$('.tile').length === 3, 8000, 'the names');
await wait(400); $$('.tile').forEach((t) => inside(t, 'a tile')); $$('.block').forEach((b) => inside(b, 'a block')); inside($('.cloth'), 'the cloth'); apartFrom($$('.tile')[0], $('.replay-btn'), 'a tile and the replay button'); await shot('name-start');
for (const [i, t] of $$('.tile').entries()) { const f0 = flags(); down(t); await wait(60); if (flags() !== f0 + 1 || g.name.built !== t.dataset.part) throw new Error('nothing built from ' + t.dataset.part); if ($('.slot-part .wd b').scrollWidth > $('.slot-part').clientWidth) throw new Error('the name does not fit its block'); if (i === 0) { await wait(500); await shot('name-built'); } else await wait(250); }
await until(() => g.name.stage === 'quiz' && g.name.target, 5000, 'the cloths to name');
for (let i = 0; i < 3; i++) {
  const target = g.name.target; await wait(350); if (i === 0) await shot('name-quiz');
  if (i === 0) { const f0 = flags(); down($$('.tile').find((t) => t.dataset.part !== target)); await wait(120); if (flags() !== f0) throw new Error('a wrong name won a flag'); }
  const f0 = flags(); down($(`.tile[data-part=${target}]`)); await wait(60); if (flags() !== f0 + 1) throw new Error('no flag for naming ' + target); if (i === 1) { await wait(300); await shot('name-right'); }
  await until(() => g.name.target !== target || g.phase === 'end', 4000, 'the next cloth');
}

// ---- the end
await until(() => g.phase === 'end' && $('.finale'), 5000, 'the end'); await wait(900);
if (flags() !== 26) throw new Error('flags at the end: ' + flags()); if (g.score !== 22) throw new Error('score ' + g.score + ', expected 22 (four first tries were wrong on purpose)');
inside($('.again-btn'), 'play again'); if ($('.zebra')) { inside($('.zebra'), 'the sentence'); await until(() => g.heard.some((h) => h.how === 'example'), 4000, 'the recorded sentence'); }
await shot('finale');
const how = {}; for (const h of g.heard) how[h.how] = (how[h.how] || 0) + 1;
if (!test && (how.clip || how.phrase || how.standin)) throw new Error('a colour recording played that does not exist: ' + JSON.stringify(how)); if (test && !how.standin) throw new Error('the stand-in recordings never played');
if (!test && !how.drum) throw new Error('the drum never stood in for a word'); if (!how.kit) throw new Error('no kit noun was spoken');
down($('.grown')); $('.grown').click(); await until(() => $('.sheet-card'), 2000, 'the grown-up page'); await wait(300); inside($('.sheet-x'), 'close'); await shot('grown');
const card = $('.sheet-card'); card.scrollTop = card.scrollHeight; await wait(200); await shot('grown-end'); $('.sheet-x').click();
const store = JSON.parse(localStorage.getItem('yo-colours-v1')); if (store.rounds !== 1 || Object.keys(store.shades).filter((k) => !k.includes(':')).length !== 11 || store.shades[wrongDone].first !== 0) throw new Error('not remembered: ' + JSON.stringify(store));
out.push(`name: 3 built, 3 cloths named; score ${g.score} of ${g.total}, ${g.misses} misses; voiced ${Object.entries(how).map(([k, v]) => v + ' ' + k).join(', ')}; whole round ${((performance.now() - t0) / 1000).toFixed(0)} s for a robot`);
// again
$('.again-btn').click(); await until(() => g.phase === 'sort' && g.item && g.round === 2, 4000, 'a second round'); if (flags() !== 0) throw new Error('the flags were not taken down');
return out.join(' | ');
