// My Street opened from a grown-up's or a teacher's link (?pack=market-stall&from=class): that pack's place is pinned and the street
// opens on it; a game that lives at a place (free play, no words handed to it) opens in the frame and its home button comes back;
// the street carries no more than it should (sizes and counts are reported for the write-up).
// @run city --query=pack=market-stall&from=class
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (c, what, ms = 30000) => { const t = Date.now(); for (;;) { try { if (c()) return; } catch {} if (Date.now() - t > ms) throw new Error('timeout: ' + what); await wait(60); } };
await until(() => window.__city?.ready, 'the street'); const c = window.__city, q = (s) => document.querySelector(s), frame = q('#play iframe');
const res = performance.getEntriesByType('resource'), kb = (l) => Math.round(l.reduce((a, r) => a + (r.encodedBodySize || 0), 0) / 1024), own = res.filter((r) => /\/city\//.test(r.name)), shared = res.filter((r) => /content\.json|path\.json/.test(r.name)), fonts = res.filter((r) => /\.woff2/.test(r.name)), pics = res.filter((r) => /\.webp|\.png/.test(r.name)), code = res.filter((r) => /\.js(\?|$)/.test(r.name) && !/\/city\//.test(r.name));
const weight = `city ${kb(own)} KB (${own.length} files), other code ${kb(code)} KB (${code.length}), kit+path JSON ${kb(shared)} KB, fonts ${kb(fonts)} KB (${fonts.length}), pictures ${kb(pics)} KB (${pics.length}); ready at ${c.readyAt} ms; ${document.querySelectorAll('#world *').length} SVG nodes`;
if (new URLSearchParams(location.search).get('pack') !== null) throw new Error('the link was not tidied away');
if (c.pin !== 'market-stall') throw new Error('the pack was not pinned: ' + c.pin); await until(() => c.seen('market'), 'the street opening on the pinned place', 5000); await wait(500); if (!q('.beacon[data-place="market"] .tag')) throw new Error('no pin on the market');
window.__shot('pinned'); await wait(700);
await until(() => c.places.every((p) => p.residents.every((g) => g in c.alive)), 'the list of games that live here');
// (the 3D residents need a graphics flag in headless Chrome: this script opens a 2D one)
let r = null; for (const p of c.places) { c.glide(p.id, false); c.enter(p.id); await wait(250); r = [...document.querySelectorAll('.door.res')].find((d) => ['giant', 'hungry', 'magic', 'doit', 'say', 'yard', 'sort', 'errand', 'house', 'visit'].includes(d.dataset.res)); if (r) break; } if (!r) throw new Error('no resident game found');
window.__shot('resident'); await wait(600); const res2 = r.dataset.res;
r.click(); await until(() => frame.contentDocument?.querySelector('.start-btn, .home-btn'), 'the resident game'); await wait(400); if (frame.contentWindow.location.search) throw new Error('a resident game should open in free play');
frame.contentDocument.querySelector('.home-btn').click(); await until(() => q('#play').hidden, 'the street after free play'); await wait(600);
if (document.body.classList.contains('away')) throw new Error('the street stayed asleep'); if (!q('#inside').hidden) throw new Error('the place stayed open');
return `resident ${res2} | ` + weight;
