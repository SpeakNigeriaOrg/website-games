// Greetings (greetings/), the whole lesson: the sun dragged across the day, the five story scenes (one wrong balloon on
// the way), every setting of the machine and the word pulled apart, the three greetings nobody showed (one answered with
// a time-of-day greeting that is also right, one with the wrong "you"), the ending, and the grown-up's card.
//   node tools/devcheck/check.mjs greetings tools/devcheck/plays/greetings.js                           no recordings: tunes and chips
//   node tools/devcheck/check.mjs greetings tools/devcheck/plays/greetings.js --query=fake=e-osan:blk-e,e-ise:blk-e --tag=rec
//        the same with two clips "recorded" (pointed at a kit recording, test only): those must speak, the rest must not
// @run greetings
// @run greetings --query=fake=e-osan:blk-e,e-ise:blk-e
const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const until = async (f, ms = 8000, what = '') => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('timeout: ' + what + ' (' + g.chapter + '/' + g.phase + ')'); await wait(20); } };
const shot = async (n) => { window.__shot(n); await wait(450); };
const down = (n, x, y) => { const r = n.getBoundingClientRect(); n.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 1, clientX: x ?? r.left + r.width / 2, clientY: y ?? r.top + r.height / 2 })); };
const ev = (n, type, x = 0, y = 0) => n.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, clientX: x, clientY: y }));
const inside = (n, what) => { if (!n) throw new Error(what + ' is missing'); const r = n.getBoundingClientRect(); if (r.width < 8 || r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) throw new Error(`${what} is off the screen: ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)} in ${innerWidth}x${innerHeight}`); return r; };
const fits = (n, what) => { if (n.scrollWidth > n.clientWidth + 1) throw new Error(what + ' is cut off: ' + n.textContent); };
const C = await import(new URL('content.js', location.href).href), T = await import(new URL('tone.js', location.href).href);
const out = [], t00 = performance.now(), fake = g.clips.fake, big = (n) => { const r = n.getBoundingClientRect(); return Math.min(r.width, r.height); };
const mode = (id) => g.said.filter((s) => s.id === id).at(-1)?.mode;
const wants = (id) => (fake.includes(id) || ['blk-e', 'blk-o', 'blk-ile', 'blk-odun', 're-omo-mi', 're-o-se'].includes(id) ? 'recording' : 'tune');
const checkSaid = () => { for (const s of g.said) if (s.mode !== wants(s.id)) throw new Error(`${s.id} was played as a ${s.mode}, expected a ${wants(s.id)}`); };
const noSideScroll = (where) => { if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) throw new Error(where + ' scrolls sideways'); };

// ---------------------------------------------------------------- 1. the day
await until(() => g.chapter === 'day', 8000, 'the day');
if (g.clips.all !== 34 || g.clips.own !== 0 || g.clips.kit !== 6) throw new Error('clips: ' + JSON.stringify(g.clips));
await wait(700); inside($('.gcard'), 'the greeting card'); inside($('.slots'), 'the four suns'); fits($('.gcard .say'), 'the greeting'); noSideScroll('the day');
if (!$('.ghost.drag')) throw new Error('no hand showing the drag'); await shot('day-morning');
const art = $('.scene .art'), sc = $('.scene'), m = art.getScreenCTM(), xAt = (h) => (52 + ((h - 6) / 16) * 296) * m.a + m.e, yMid = sc.getBoundingClientRect().top + 120;
const heard = [], t1 = performance.now(); let firstMs = null;
ev(sc, 'pointerdown', xAt(7), yMid); if ($('.ghost')) throw new Error('the hand stayed after the first touch');
for (let h = 7; h <= 21.6; h += 0.2) {
  ev(sc, 'pointermove', xAt(h), yMid); const now = $('.gcard .say').textContent; if (now !== heard.at(-1)) { heard.push(now); if (heard.length === 2) firstMs = performance.now() - t1; }
  if (Math.abs(h - 13.4) < 0.05) { await wait(700); await shot('day-afternoon'); } if (Math.abs(h - 17.8) < 0.05) { await wait(700); await shot('day-evening'); }
  await wait(12);
}
ev(sc, 'pointerup', xAt(21.6), yMid);
const four = C.TIMES.map((o) => C.greeting('e', o.id)); if (heard.join('|') !== four.join('|')) throw new Error('the day said: ' + heard.join(' | '));
if (g.bands.length !== 4 || $$('.slot.filled').length !== 4) throw new Error('suns: ' + g.bands);
// soft edges: just past noon the morning greeting still stands; back to dawn it returns
ev(sc, 'pointerdown', xAt(8), yMid); ev(sc, 'pointermove', xAt(12.1), yMid); const soft = $('.gcard .say').textContent === four[0]; ev(sc, 'pointermove', xAt(12.6), yMid); const then = $('.gcard .say').textContent === four[1]; ev(sc, 'pointerup', xAt(12.6), yMid);
if (!soft || !then) throw new Error('the edge of noon is hard: ' + soft + ' ' + then);
ev(sc, 'pointerdown', xAt(21), yMid); ev(sc, 'pointerup', xAt(21), yMid);
await until(() => $('.next'), 4000, 'the way on from the day'); await wait(500); inside($('.next'), 'next'); await shot('day-night');
const hasRec = $('.gcard .chip.have'), needRec = $('.gcard .chip.need'); if (fake.includes('e-ale') ? !hasRec : !needRec) throw new Error('the night greeting shows the wrong chip');
checkSaid(); out.push(`day: ${heard.length} greetings in order across the sky (${g.said.filter((s) => s.mode === 'tune').length} tunes, ${g.said.filter((s) => s.mode === 'recording').length} recordings so far)`);

// ---------------------------------------------------------------- 2. the story
down($('.next')); await until(() => g.chapter === 'story' && g.story.scene === 'wake', 4000, 'the story');
const locks = []; let turnNo = 0, wrongs = 0, viaPicture = 0;
for (const scn of C.SCENES) {
  await until(() => g.story.scene === scn.id && $('.who-btn'), 8000, 'scene ' + scn.id); await wait(350); noSideScroll(scn.id);
  if ($$('.who-btn').length !== scn.turns.length) throw new Error(scn.id + ': ' + $$('.who-btn').length + ' people to greet');
  for (const b of $$('.who-btn')) { inside(b, 'a face button'); if (big(b) < 64) throw new Error('face button too small: ' + big(b)); }
  for (const t of scn.turns) { const p = $(`.pp[data-p="${t.p}"] .p-hit`); if (!p) throw new Error('nobody called ' + t.p + ' in ' + scn.id); const r = p.getBoundingClientRect(); if (r.right < 20 || r.left > innerWidth - 20) throw new Error(t.p + ' stands outside the picture'); }
  if (scn.id === 'wake') { await until(() => $('.ghost.tapit'), 3000, 'the hand on Mum'); await shot('story-wake'); }
  if (scn.id === 'visit') { await until(() => $('.reply'), 3000, 'Grandma\'s welcome'); if (!$('.reply').textContent.includes(C.REPLIES['re-abo'])) throw new Error('welcome: ' + $('.reply').textContent); await shot('story-visit'); }
  if (scn.id === 'party') await shot('story-party');
  for (const t of scn.turns) {
    const t0 = performance.now();
    if (turnNo % 2) { down($(`.pp[data-p="${t.p}"] .p-hit`)); viaPicture++; } else { await until(() => $(`.who-btn[data-person="${t.p}"]`), 3000, 'the face button for ' + t.p); down($(`.who-btn[data-person="${t.p}"]`)); }
    await until(() => $$('.balloon').length === t.foils.length + 1, 2000, 'balloons for ' + t.p); await wait(460);
    for (const b of $$('.balloon')) { inside(b, 'a balloon'); fits(b.querySelector('.say'), 'a balloon'); if (big(b) < 80) throw new Error('balloon too small'); const id = b.dataset.pron + '-' + b.dataset.occ; if (b.classList.contains('heard') !== fake.includes(id)) throw new Error('balloon ' + id + ' shows the wrong state'); if (!b.classList.contains('heard') && !b.querySelector('.chip.need')) throw new Error('no "recording needed" on ' + id);
      if (!b.querySelector('.blocks .pic')) throw new Error('balloon ' + id + ' has lost its picture blocks'); if (!!b.querySelector('.tile.t-none') !== !C.saysPron(b.dataset.pron, b.dataset.occ)) throw new Error('balloon ' + id + ' shows a pronoun block the greeting does not have'); }
    if (turnNo === 0) { await wait(1500); await shot('story-balloons'); }
    if (scn.id === 'school' && t.p === 'teacher' || scn.id === 'party' && t.p === 'twins' || scn.id === 'visit' && t.p === 'grandma') { // a wrong one first
      const w = scn.id === 'visit' ? $$('.balloon').find((b) => b.dataset.occ !== t.occ) : $$('.balloon').find((b) => b.dataset.pron !== t.pron); down(w); wrongs++;
      if (!w.classList.contains('no') || !$(`.pp[data-p="${t.p}"]`).classList.contains('puzzled')) throw new Error('a wrong greeting was not answered with a puzzled look');
      if (g.english >= 1 && !g.cap) throw new Error('no word to the grown-up after a wrong greeting'); if (scn.id === 'school') { await wait(350); await shot('story-wrong'); }
      if (g.story.pending.length !== scn.turns.length - scn.turns.indexOf(t)) throw new Error('a wrong greeting counted');
    }
    const right = $$('.balloon').find((b) => b.dataset.pron === t.pron && b.dataset.occ === t.occ); down(right); locks.push(performance.now() - t0);
    const me = $('.pp[data-p="me"]'), elder = C.WHO.find((w) => w.id === t.who).elder;
    if (!me.classList.contains(elder ? g.posture : 'wave')) throw new Error(`greeting ${t.p}: the child is ${me.className}`);
    if (!$(`.pp[data-p="${t.p}"]`).classList.contains('greeted')) throw new Error(t.p + ' not marked as greeted');
    if (turnNo === 0) { await wait(500); await shot('story-greeted'); }
    if (t.say.length && turnNo < 2) { await until(() => $('.reply'), 6000, 'the answer'); await wait(350); inside($('.reply'), 'the answer'); if (turnNo === 0) await shot('story-answer'); }
    turnNo++;
  }
  if (scn !== C.SCENES.at(-1)) { await until(() => $('.next'), 3000, 'next after ' + scn.id); down($('.next')); }
}
if (g.story.marks.length !== 9 || g.story.marks.filter(Boolean).length !== 9 - wrongs) throw new Error('story marks: ' + g.story.marks);
await until(() => $('.next'), 3000, 'the way on from the story'); await wait(300); await shot('story-end'); checkSaid();
const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
out.push(`story: 9 greetings over 5 scenes, ${wrongs} wrong balloons answered with a puzzled look and not counted, ${viaPicture} people tapped in the picture; a robot's median time from tapping a person to having greeted them ${Math.round(med(locks))} ms`);

// ---------------------------------------------------------------- 3. the machine
down($('.next')); await until(() => g.chapter === 'machine' && g.machine?.text, 4000, 'the machine'); await wait(900); noSideScroll('the machine');
for (const b of $$('.dial')) { inside(b, 'a dial'); if (big(b) < 40) throw new Error('dial too small: ' + Math.round(big(b)) + ' px'); } inside($('.word'), 'the word'); await shot('machine');
let combos = 0; const kinds = {};
for (const w of C.WHO) for (const o of C.OCC.filter((x) => !x.late)) {
  if (g.machine.who !== w.id) down($(`[data-who="${w.id}"]`)); if (g.machine.occ !== o.id) down($(`[data-occ="${o.id}"]`));
  await until(() => g.machine.who === w.id && g.machine.occ === o.id && g.machine.joined, 2000, 'the letters to meet');
  const want = C.greeting(w.pron, o.id), got = $('.letters').textContent.trim(), plain = (s) => s.replace(/\s+/g, '');
  if (plain(got) !== plain(want) || g.machine.text !== want) throw new Error(`machine: ${w.id} + ${o.id} wrote "${got}", expected "${want}"`); fits($('.letters'), 'the built greeting');
  if ($$('.tune .td', $('.word')).length !== T.tones(want).length) throw new Error('tune dots for ' + want);
  if ($('.mt-who').classList.contains('unsaid') !== !C.saysPron(w.pron, o.id) || !!$('.letters .lp') !== C.saysPron(w.pron, o.id)) throw new Error(`machine: ${w.id} + ${o.id} shows the wrong "who" block`);
  kinds[g.machine.kind] = (kinds[g.machine.kind] ?? 0) + 1; combos++;
  if (w.id === 'friends' && o.id === 'osan') { await wait(500); await shot('machine-friends'); }
}
// hold the word: it comes apart into kú and the block; let go: it melts back
down($('[data-who="elder"]')); down($('[data-occ="aaro"]')); await until(() => g.machine.joined, 2000); const word = $('.word');
ev(word, 'pointerdown'); await wait(420); if (!word.classList.contains('apart') || !$('.letters').textContent.includes('kú') || !$('.letters').textContent.includes('àárọ̀')) throw new Error('held, the word did not come apart: ' + $('.letters').textContent);
await shot('machine-apart'); ev(word, 'pointerup'); await wait(80); if (word.classList.contains('apart') || $('.letters').textContent.replace(/\s/g, '') !== 'ẹkáàárọ̀') throw new Error('let go, the word did not melt back: ' + $('.letters').textContent);
await until(() => $('.next'), 2000, 'the way on from the machine'); checkSaid();
{ await wait(450); const n = inside($('.next'), 'next in the machine'); for (const b of $$('.dial')) { const r = b.getBoundingClientRect(); if (r.left < n.right && r.right > n.left && r.top < n.bottom && r.bottom > n.top) throw new Error('the way on covers the dial ' + (b.dataset.occ ?? b.dataset.who)); } await shot('machine-next'); }
out.push(`machine: ${combos} settings each wrote the form on the sheet (${Object.entries(kinds).map(([k, n]) => n + ' ' + k).join(', ')}); held, the word came apart and went back`);

// the grown-up's card, and the family's way of greeting
down($('.grown')); await until(() => $('.sheet'), 2000, 'the card'); await wait(400); await shot('card');
if ($$('.grow').length !== 8) throw new Error('card rows: ' + $$('.grow').length); inside($('.sheet-close'), 'the card\'s close button');
for (const b of $$('.grow')) fits(b.querySelector('b'), 'a card row');
if ($('.sheet-card').scrollWidth > $('.sheet-card').clientWidth + 1) throw new Error('the card scrolls sideways');
$('.grow[data-clip="e-osan"]').click(); await wait(60); if (mode('e-osan') !== wants('e-osan')) throw new Error('card row played as ' + mode('e-osan'));
$('.opts[data-set="posture"] [data-v="kneel"]').click(); $('.sheet-card').scrollTop = $('.sheet-card').scrollHeight; await wait(300); await shot('card-end');
inside($('.sheet-done'), 'the card\'s way back'); $('.sheet-done').click(); await wait(200); if ($('.sheet') || g.posture !== 'kneel') throw new Error('card: ' + g.posture);

// ---------------------------------------------------------------- 4. three greetings nobody showed
down($('.next')); await until(() => g.chapter === 'build' && g.build.item === 'tailor', 4000, 'the finale'); await wait(600); noSideScroll('the finale');
if ($$('.occ-rail .dial').length !== 8 || $$('.occ-rail .fresh').length !== 2) throw new Error('blocks on offer: ' + $$('.occ-rail .dial').length);
for (const b of $$('.dial')) { inside(b, 'a dial'); if (big(b) < 40) throw new Error('dial too small in the finale: ' + Math.round(big(b)) + ' px'); } inside($('.greet'), 'the say-it button'); if (!$('.greet').disabled) throw new Error('say-it is open with nothing built');
await shot('build-empty');
const set = async (who, o) => { down($(`[data-who="${who}"]`)); down($(`[data-occ="${o}"]`)); await until(() => g.machine.joined && g.machine.who === who && g.machine.occ === o, 2000, who + '+' + o); };
// the tailor: "good morning" is also right at ten o'clock, and is answered kindly; then the new block
await set('elder', 'aaro'); down($('.greet')); if (g.build.result !== 'fine' || $('.pp[data-p="tailor"]').classList.contains('puzzled')) throw new Error('a right time-of-day greeting was treated as wrong'); await wait(300); await shot('build-also-fine');
await set('elder', 'ise'); if ($('.letters').textContent.replace(/\s+/g, '') !== 'ẹkúiṣẹ́' || g.machine.text !== 'ẹ kú iṣẹ́') throw new Error('built: ' + $('.letters').textContent); await wait(500); await shot('build-set');
down($('.greet')); if (g.build.result !== 'right' || !$('.pp[data-p="me"]').classList.contains('kneel')) throw new Error('tailor: ' + g.build.result + ' ' + $('.pp[data-p="me"]').className); await wait(700); await shot('build-kneel');
await until(() => $('.next'), 3000); down($('.next')); await until(() => g.build.item === 'homework', 3000, 'homework'); await wait(400);
// the cousin: ẹ to one child of your own age is the wrong "you"
await set('elder', 'ise'); down($('.greet')); if (g.build.result !== 'wrong' || !$('.pp[data-p="cousin"]').classList.contains('puzzled')) throw new Error('ẹ to one friend passed'); await wait(300); await shot('build-wrong-you');
await set('friend', 'ise'); if (g.machine.text !== C.greeting('o', 'ise') || $('.letters').textContent.replace(/\s+/g, '') !== C.greeting('o', 'ise').replace(/\s+/g, '')) throw new Error('built for the cousin: ' + $('.letters').textContent); await wait(400); await shot('build-cousin'); down($('.greet')); if (g.build.result !== 'right' || !$('.pp[data-p="me"]').classList.contains('wave')) throw new Error('homework: ' + g.build.result);
await until(() => $('.next'), 3000); down($('.next')); await until(() => g.build.item === 'festival', 3000, 'festival'); await wait(500); await shot('build-festival');
await set('elders', 'odun'); if ($('.letters').textContent.replace(/\s+/g, '') !== 'ẹkúọdún' || g.machine.text !== 'ẹ kú ọdún') throw new Error('built: ' + $('.letters').textContent); down($('.greet'));
await until(() => g.phase === 'finale' && $('.finale-row'), 4000, 'the ending'); await wait(1300); await shot('finale'); inside($('.again-btn'), 'play again'); inside($('.finale-row .grown'), 'the card button at the end');
if (g.build.marks.join() !== 'true,false,true' || g.build.direct.join() !== 'false,false,true') throw new Error('transfer marks: ' + g.build.marks + ' / ' + g.build.direct);
const st = JSON.parse(localStorage.getItem('yo-greetings-v1')); if (st.visits !== 1 || !['day', 'story', 'machine', 'build'].every((c) => st.done[c]) || st.results.at(-1).clean !== 2 || st.results.at(-1).direct !== 1) throw new Error('not kept: ' + JSON.stringify(st));
checkSaid(); const tunes = g.said.filter((s) => s.mode === 'tune').length, recs = g.said.filter((s) => s.mode === 'recording').length;
out.push(`finale: an also-right greeting answered kindly, the wrong "you" refused, 3 new greetings built (stars: ${g.build.marks.filter(Boolean).length} of 3, at the first attempt: ${g.build.direct.filter(Boolean).length} of 3, as scripted); kept on the device`);
out.push(`sound: ${tunes} tunes on three notes, ${recs} recordings${fake.length ? ' (test clips: ' + fake.join(', ') + ')' : ' (kit blocks and replies only: no greeting is recorded)'}; nothing unrecorded was spoken`);
// the second visit: English has stepped back
down($('.again-btn')); await until(() => g.chapter === 'hub', 2000); await wait(300); await shot('hub-after'); if ($$('.chapter.done').length !== 4) throw new Error('hub ticks');
$('.chapter[data-go="story"]').click(); await until(() => g.chapter === 'story', 2000); await wait(200); if (g.english !== 1 || g.cap) throw new Error('second visit: English level ' + g.english + ', caption ' + g.cap);
out.push(`second visit: guiding captions gone (level ${g.english}); whole run ${((performance.now() - t00) / 1000).toFixed(0)} s`);
return out.join(' | ');
