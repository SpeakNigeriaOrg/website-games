// Stack the Cloth, played at human speed in real time by a robot with human limits (dev/games/stack/bots.js: PEOPLE, HANDS). It needs seconds to take in a
// new card and to find a place, moves a pointer or a thumb that takes time and misses a little, and cannot tell near twins apart until a box shows the letters.
//   --query='new&who=newcomer&hand=trackpad'    who: newcomer | settled | quick    hand: trackpad | mouse | thumb | keys    &day=3
// Reports how far it got and where it was overwhelmed: late = pieces that settled before it had done anything with them, with the words built and the height by then.
// @query new&who=newcomer&hand=trackpad
// @realtime
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), Q = new URLSearchParams(location.search), who = Q.get('who') ?? 'newcomer', hand = Q.get('hand') ?? 'trackpad', G = window.__game, { person, HANDS, reach } = await import('../stack/bots.js');
for (let i = 0; i < 200 && G.at !== 'play'; i++) await wait(50); if (G.at !== 'play') throw new Error('the run did not start');
const g = G.game, H = HANDS[hand], mind = person(who), c = document.getElementById('c'), y = innerHeight * (hand === 'thumb' ? .8 : .55), type = hand === 'thumb' ? 'touch' : 'mouse', gauss = () => Math.sqrt(-2 * Math.log(Math.random() + 1e-9)) * Math.cos(6.283 * Math.random());
let px = innerWidth / 2, pieces = 0; const late = [], missed = [], heights = [], fire = (t, x, more = {}) => c.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 1, pointerType: type, clientX: x, clientY: y, ...more })), key = (code) => dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true, cancelable: true }));
const t0 = performance.now(), gone = (a) => g.active !== a || G.at !== 'play';
while (G.at === 'play' && performance.now() - t0 < 9e5) {
  const a = g.active; if (!a) { await wait(15); continue; } pieces++; heights.push(g.top); const lost = () => late.push(`${g.built.length}w h${g.top}`);
  const { after, x } = mind(g, a), w = G.scene.L.cw, to = G.x(x + (a.w - 1) / 2); await wait(after * 1000); if (gone(a)) { lost(); continue; }
  if (hand === 'keys') { await wait(H.a * 1000); while (!gone(a) && a.x !== x) { key(a.x < x ? 'ArrowRight' : 'ArrowLeft'); await wait(H.step * 1000); } if (gone(a)) { lost(); continue; } key('Space'); }
  else {
    const aim = to + gauss() * H.off * w, d = aim - px, ms = reach(H, Math.abs(d), w) * 1000, from = px, s = performance.now(); // a mouse's piece follows it all the way; a thumb comes down where it is going
    while (performance.now() - s < ms) { if (type === 'mouse') { px = from + d * (1 - (1 - (performance.now() - s) / ms) ** 3); const e = new PointerEvent('pointermove', { bubbles: true, pointerId: 1, pointerType: type, clientX: px, clientY: y, movementX: 1 }); c.dispatchEvent(e); } await wait(16); }
    px = aim; if (gone(a)) { lost(); continue; } if (type === 'mouse') fire('pointermove', px, { movementX: 1 }); fire('pointerdown', px); await wait(80); fire('pointerup', px);
  }
  if (a.x !== x) missed.push(`${g.built.length}w`); await wait(60);
  if (pieces === 25) window.__shot?.('human');
}
const over = performance.now(); for (let i = 0; i < 100 && G.at !== 'end'; i++) await wait(100); if (G.at !== 'end') throw new Error('no end card');
const third = Math.ceil(heights.length / 3), mean = (l) => +(l.reduce((p, q) => p + q, 0) / l.length).toFixed(1);
return JSON.stringify({ who, hand, day: G.day, keptAllDay: g.closed, points: g.score, words: g.built.length, byEar: g.ears, seconds: Math.round(g.t), wall: Math.round((over - t0) / 1000), pieces, late, wrongColumn: missed.length, needs: +g.need.toFixed(1), pileByThird: [0, 1, 2].map((i) => mean(heights.slice(i * third, (i + 1) * third))) });
