// My Street, the whole loop for a new child: a street with one place glowing and no window lit; a place entered that the
// model did not suggest (dropping in); a game opened from the glowing place and left by its own home button; one pack played
// to the finale in Gate Rally and the way back; windows lit, the suggestions changed; then the grown-ups' panel, all four tabs,
// and a pinned pack. With ?seed=<n> (localhost) the street is a returning child's and the game is skipped: see city_seed.js.
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (c, what, ms = 60000) => { const t = Date.now(); for (;;) { try { if (c()) return; } catch {} if (Date.now() - t > ms) throw new Error('timeout: ' + what); await wait(60); } };
await until(() => window.__city?.ready, 'the street'); const c = window.__city, q = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)], frame = q('#play iframe'), fd = () => frame.contentDocument, fw = () => frame.contentWindow;
const lit = () => all('.win.lit').length, seed = new URLSearchParams(location.search).get('seed');
if (all('.win').length !== c.order.length) throw new Error(`windows ${all('.win').length} for ${c.order.length} words`);
if (!seed) { if (lit()) throw new Error('a new child has lit windows'); if (c.hot.size !== 1) throw new Error('a new child should see one glowing place, not ' + c.hot.size); }
else if (c.hot.size < 2) throw new Error('only one glowing place');
const best = [...c.hot.keys()][0]; await until(() => c.seen(best), 'the street opening on the glowing place (it rolls up to it)', 5000); await wait(500);
window.__shot('street'); await wait(700);

// dropping in: a place nobody suggested still has a door and its words
const other = c.places.find((p) => !c.hot.has(p.id) && p.id === 'market') ?? c.places.find((p) => !c.hot.has(p.id)); c.glide(other.id, false); await wait(400); document.querySelector(`.place[data-place="${other.id}"] .hit`).dispatchEvent(new MouseEvent('click', { bubbles: true })); await wait(500);
if (q('#inside').hidden) throw new Error('tapping a place did not open it'); if (!c.doors.length) throw new Error('no door inside ' + other.id); if (all('.tile').length !== other.ids.length) throw new Error('tiles do not match the place');
all('.tile')[1].click(); await wait(400); window.__shot('dropin'); await wait(700); q('.close').click(); if (!q('#inside').hidden) throw new Error('the place did not close');
const refused = c.places.filter((p) => !c.doorsFor(p).length).map((p) => p.id); if (refused.length) throw new Error('places with no door: ' + refused);

// the glowing place, by its bubble
c.glide(best, false); await wait(400); q(`.beacon[data-place="${best}"]`).click(); await wait(600); window.__shot('inside'); await wait(600);
if (seed) { q('.close').click(); }
else {
  // any door: the game opens over the street; its own home button brings the street back
  const first = c.doors[0]; q('.door.best').click(); await until(() => fd()?.querySelector('.start-btn, .home-btn'), 'the game in the frame (' + first.game + ')'); await wait(500); window.__shot('game'); await wait(500);
  if (!fw().location.search.includes('from=village') || !fw().location.search.includes('focus=')) throw new Error('the game was not opened with the village contract');
  fd().querySelector('.home-btn').click(); await until(() => q('#play').hidden, 'the street after the home button'); if (c.recent.length) throw new Error('an unfinished game counted as played');
  // one pack, one game, to the end
  c.launchPack('home-day', 'rally', 'pictures'); await until(() => fd()?.querySelector('.start-btn'), 'Gate Rally'); await wait(600); fd().querySelector('.start-btn').click(); const g = () => fw().__game;
  for (;;) { await until(() => g().phase === 'choose' || fd().querySelector('.finale'), 'a turn'); if (fd().querySelector('.finale')) break; await g().steer(g().answer); }
  await wait(700); fd().querySelector('.path-btn').click(); await until(() => q('#play').hidden, 'the street after the finale'); await wait(900); window.__shot('lit'); await wait(1300);
  if (!lit()) throw new Error('no window lit after a finished game'); if (c.recent.at(-1)?.game !== 'rally') throw new Error('the finished game was not recorded'); if (!c.hot.size) throw new Error('nothing suggested after the game');
  if (localStorage.getItem('yo-path-progress-v1')) throw new Error('street play leaked into the path'); window.__shot('after'); await wait(600);
}
const w = all('.win.lit')[0]; if (w) { c.glide(c.places.find((p) => p.ids.includes(w.dataset.w)).id, false); await wait(300); w.dispatchEvent(new MouseEvent('click', { bubbles: true })); await wait(400); if (w.getBoundingClientRect().width >= 20 && q('#word').hidden) throw new Error('a lit window did not say its word'); window.__shot('word'); await wait(600); q('#word').click(); q('#inside').hidden || q('.close').click(); }
all('.car')[0].click(); await wait(300);

// grown-ups: held, not tapped
const grown = q('#grown'); grown.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await wait(200); grown.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); grown.click(); if (!q('#about').hidden) throw new Error('a tap opened the grown-ups panel');
grown.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await wait(900); grown.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); grown.click(); if (q('#about').hidden) throw new Error('holding did not open the grown-ups panel');
if (all('#about .say').length !== 3) throw new Error('this week should show three words'); window.__shot('week'); await wait(600);
q('[data-tab=topic]').click(); const pick = q('#pick'); pick.value = 'clothes'; pick.dispatchEvent(new Event('change', { bubbles: true })); await wait(200); if (!all('#about .games .act').length) throw new Error('no game for the clothes pack'); window.__shot('topic'); await wait(600);
all('#about .act.main')[0].click(); await wait(200); if (c.pin !== 'clothes' || !q('.beacon[data-place="tailor"] .tag')) throw new Error('pinning did not mark the tailor');
q('[data-tab=progress]').click(); await wait(200); window.__shot('progress'); await wait(600); if (!q('#about table')) throw new Error('no progress table');
q('[data-tab=class]').click(); await wait(200); if (!q('#link').value.includes('?pack=')) throw new Error('no class link'); window.__shot('class'); await wait(600); grown.click(); if (!q('#about').hidden) throw new Error('the panel did not close');
c.glide('tailor', false); await wait(500); window.__shot('pinned'); await wait(600);
return `lit ${lit()}/${c.order.length} | glowing ${[...c.hot.entries()].map(([p, l]) => p + ':' + l.map((o) => o.game + (o.pinned ? '(pin)' : '')).join('+')).join(' ')} | recent ${c.recent.map((r) => r.game)}`;
