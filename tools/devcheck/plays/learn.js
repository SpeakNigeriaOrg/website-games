// An answer page (learn/yoruba/<slug>/), start to finish: the headline recording and how long it took to sound, the slow
// take, every section on screen, then the one-minute game to its ending (one wrong touch on the way), and what the page cost.
//   mkdir -p tools/devcheck/out/learn/yoruba && node tools/devcheck/check.mjs learn/yoruba/thank-you tools/devcheck/plays/learn.js
// @run learn/yoruba/thank-you
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const until = async (f, ms = 15000, what = '') => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('timeout ' + what + ' ' + JSON.stringify(window.__game || {})); await wait(25); } };
const shot = async (n) => { window.__shot(n); await wait(450); }; // the harness takes the picture a moment later: hold still
const down = (n) => n.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 })), out = [];
const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth; if (wide > 1) throw new Error('page scrolls sideways by ' + wide + ' px');
if (!window.__page) throw new Error('_page.js did not run');
// what the first view transferred, before anything is touched
const res = () => performance.getEntriesByType('resource'), kb = (l) => (l.reduce((n, r) => n + (r.transferSize || r.encodedBodySize || 0), 0) / 1024).toFixed(0);
const nav = performance.getEntriesByType('navigation')[0], first = res();
out.push(`first view: ${first.length + 1} requests, ${(+kb(first) + (nav.transferSize || 0) / 1024).toFixed(0)} KB, DOM ready ${Math.round(nav.domContentLoadedEventEnd)} ms`);
const ours = (r) => r.name.startsWith(location.origin) || (globalThis.SN_MEDIA && r.name.startsWith(SN_MEDIA.at + '/')), stranger = first.find((r) => !ours(r)); // our own media bucket, when the copy uses it, and nothing else
if (stranger) throw new Error('third-party request: ' + stranger.name);
if (document.cookie) throw new Error('a cookie was set: ' + document.cookie);
// the answer, out loud
const hero = $('.answer .play');
if (hero) { hero.click(); await until(() => window.__page.firstAudioMs != null, 8000, 'headline audio'); out.push(`headline recording ready ${window.__page.audioReadyMs} ms after navigation; first audio ${window.__page.firstAudioMs} ms after the tap`); await wait(350); await shot('answer'); await until(() => !hero.classList.contains('on'), 9000, 'headline end'); }
const slow = $('[data-seq]'); if (slow) { slow.scrollIntoView({ block: 'center' }); slow.click(); await wait(700); await shot('slowly'); await until(() => !slow.classList.contains('on'), 12000, 'slow take'); out.push('slow take played'); }
// a word card (or sentence) further down: a recording that was not preloaded
const cold = $$('.it-b[data-p]').at(-1) || $('.sent .play'); if (cold) // the last card: the first is often the headline's own recording, already loaded
 { const before = window.__page.plays; cold.scrollIntoView({ block: 'center' }); cold.click(); await until(() => window.__page.plays > before, 8000, 'card audio'); out.push(`cold recording ${window.__page.lastAudioMs} ms`); await wait(200); }
// every section, as a phone shows it
let i = 0; for (const s of $$('main section')) { if (s.id === 'play') continue; s.scrollIntoView({ block: 'start' }); await wait(160); if (i < 9) await shot('s' + i++); await wait(160); }
const kin = $('.kin'); if (kin) { kin.scrollIntoView({ block: 'center' }); $$('input[name=sex]', kin)[1].click(); await wait(250); $$('input[name=side]', kin)[1].click(); await wait(500); await shot('kin'); out.push('builder: ' + $('.kin-out b').textContent + ($('.kin-out .need') ? ' (recording needed)' : ' (played)')); }
// the game
const box = $('.game');
if (box) {
  box.scrollIntoView({ block: 'start' }); await wait(200); await shot('game-start');
  const t0 = performance.now(); down($('.go', box)); await until(() => window.__game && $('.cd', box), 8000, 'game start'); out.push(`game ready ${Math.round(performance.now() - t0)} ms after the tap`);
  const g = () => window.__game; let turns = 0, missed = false, waits = [];
  while (g().phase === 'find') {
    const turn = g().turn; await until(() => $(`.cd[data-id="${g().want}"]`, box) && !$('.cd.yes', box), 6000, 'cards'); await wait(350);
    if (turns === 0 || turns === 3) await shot('find' + turns);
    if (!missed && turns === 1) { missed = true; const wrong = $$('.cd', box).find((c) => c.dataset.id !== g().want); down(wrong); await wait(120); if (!wrong.classList.contains('no')) throw new Error('a wrong touch did nothing'); await wait(300); await shot('miss'); }
    const t = performance.now(); down($(`.cd[data-id="${g().want}"]`, box)); await wait(60); if (!$('.cd.yes', box)) throw new Error('no response to the right touch within 60 ms');
    await until(() => g().turn !== turn || g().phase !== 'find', 6000, 'next turn'); waits.push(performance.now() - t); turns++;
  }
  let said = 0;
  while (g().phase === 'say') {
    const want = g().want; await until(() => $('.drum', box), 5000, 'drum'); await wait(said ? 250 : 1500); if (said === 0) await shot('say');
    for (let k = g().idx; k < g().n && g().want === want; k++) { down($('.drum', box)); await wait(230); if (said === 1 && k === 0) await shot('drum'); }
    await until(() => g().want !== want || g().phase !== 'say', 6000, 'next word'); said++;
  }
  await until(() => $('.fin', box), 4000, 'ending'); await wait(700); await shot('finale');
  waits.sort((a, b) => a - b); out.push(`game: ${turns} finds (1 miss), ${said} words drummed, ${Math.round((performance.now() - t0) / 1000)} s; after a right touch the next question came in a median ${(waits[waits.length >> 1] / 1000).toFixed(2)} s, longest ${(waits.at(-1) / 1000).toFixed(2)} s`);
  if (!$('.fin .go', box)) throw new Error('no play-again button');
  // the engine ran with the quiet stand-in, not its analytics module
  if (!res().some((r) => r.name.endsWith('/learn/_quiet.js')) || res().some((r) => r.name.endsWith('/engine/analytics.js'))) throw new Error('the import map did not replace engine/analytics.js');
}
const all = res(); out.push(`whole visit: ${all.length + 1} requests, ${(+kb(all) + (nav.transferSize || 0) / 1024).toFixed(0)} KB`);
if (all.some((r) => /analytics|gtag|google|track/.test(r.name))) throw new Error('an analytics file was requested');
if (document.cookie) throw new Error('a cookie was set'); if (Object.keys(localStorage).some((k) => !k.startsWith('yo-games-memory'))) throw new Error('unexpected storage: ' + Object.keys(localStorage));
return out.join(' | ');
