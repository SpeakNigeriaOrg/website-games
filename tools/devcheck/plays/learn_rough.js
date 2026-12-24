// An answer page, played roughly: the awkward paths a careful play-through never takes.
//   node tools/devcheck/check.mjs learn/yoruba/thank-you tools/devcheck/plays/learn_rough.js --tag=rough
//   ... --query=t=noaudio --tag=noaudio    every recording fails to load: the game must still reach its ending
//   ... --query=t=idle --tag=idle          the game is started and the reader scrolls away: it must not keep talking
// @run learn/yoruba/thank-you
// @run learn/yoruba/thank-you --query=t=noaudio
// @run learn/yoruba/thank-you --query=t=idle
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const down = (n) => n.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 })), out = [];
const mode = new URLSearchParams(location.search).get('t') || 'rough', box = $('.game'), g = () => window.__game;
if (!box) return 'no game on this page';
if (mode === 'rough') {
  // a second tap on the headline starts the recording again; it must not leave the page silent
  const hero = $('.answer .play'); hero.click(); await wait(120); hero.click(); await wait(250);
  if (!hero.classList.contains('on')) throw new Error('a double tap on "Hear it" silenced the recording');
  for (let i = 0; i < 6; i++) { hero.click(); await wait(40); } await wait(250);
  if (!hero.classList.contains('on')) throw new Error('rapid taps on "Hear it" left it silent');
  out.push(`headline: ${window.__page.plays} starts from 8 taps`);
  // three touches on Play start one round
  box.scrollIntoView(); down($('.go', box)); down($('.go', box)); await wait(40); const go = $('.go', box); if (go) down(go);
  await wait(1500); const first = g(); await wait(1200);
  if (g() !== first) throw new Error('a double tap on Play started two rounds');
  // every wrong picture, three times over: each fades once and the right one is still there
  const wrong = $$('.cd', box).filter((c) => c.dataset.id !== g().want);
  for (let r = 0; r < 3; r++) for (const c of wrong) { down(c); await wait(50); }
  if ($$('.cd.no', box).length !== wrong.length || !$(`.cd[data-id="${g().want}"]`, box)) throw new Error('wrong touches broke the question');
  await wait(300); window.__shot('allwrong'); await wait(500);
  // look-alike pictures never share a question (site.json "alike")
  const alike = JSON.parse($('#pg').textContent).game.alike || [];
  // then touch everything, fast, to the end
  const t0 = Date.now();
  while (g().phase !== 'done' && Date.now() - t0 < 60000) {
    const ids = $$('.cd', box).map((c) => c.dataset.id); for (const pair of alike) if (pair.filter((id) => ids.includes(id)).length > 1) throw new Error('look-alike pictures in one question: ' + pair);
    for (const c of $$('.cd', box)) down(c); const d = $('.drum', box); if (d) { down(d); down(d); } await wait(90);
  }
  if (g().phase !== 'done') throw new Error('touching everything did not reach the ending: ' + JSON.stringify(g()));
  await wait(700); window.__shot('mashed'); await wait(500);
  const lit = $$('.fin .stars i:not(.dim)', box).length; out.push(`touching everything reached the ending in ${((Date.now() - t0) / 1000).toFixed(1)} s with ${g().missed} missed turns and ${lit} of 3 stars`);
  if (g().missed && lit === 3) throw new Error('three stars after missed turns');
  down($('.fin .go', box)); down($('.fin .go', box)); await wait(1500); const again = g(); await wait(1000);
  if (g() !== again || again === first || $$('.stage', box).length !== 1) throw new Error('"Play again" twice did not start exactly one new round');
  out.push('play again: one new round');
}
if (mode === 'noaudio') {
  const real = window.fetch; window.fetch = (u, ...a) => (String(u).includes('.mp3') ? Promise.reject(new Error('offline')) : real(u, ...a));
  box.scrollIntoView(); down($('.go', box)); await wait(1500);
  const t0 = Date.now();
  while (g().phase !== 'done' && Date.now() - t0 < 45000) { const c = g().phase === 'find' ? $(`.cd[data-id="${g().want}"]`, box) : $('.drum', box); if (c && !$('.cd.yes', box)) down(c); await wait(250); }
  if (g().phase !== 'done') throw new Error('with no recordings loading the game stopped at ' + JSON.stringify(g()));
  out.push(`no recordings: the game still reached its ending in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
if (mode === 'idle') {
  box.scrollIntoView(); down($('.go', box)); await wait(1200);
  let n = 0; const ear = $('.ear', box); new MutationObserver(() => { if (ear.classList.contains('on')) n++; }).observe(ear, { attributes: true, attributeFilter: ['class'] });
  window.scrollTo(0, 0); await wait(14000); if (n) throw new Error(`the game spoke ${n} times while it was off screen`);
  box.scrollIntoView(); await wait(27000); out.push(`idle: silent while off screen; ${n} reminders in 27 s on screen (three at most)`);
  if (n < 1 || n > 3) throw new Error('idle reminders on screen: ' + n);
}
return out.join(' | ');
