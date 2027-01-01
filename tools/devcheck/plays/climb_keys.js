// Up, Goat!: the keys do what the directions say. ← ↑ → go to the left, middle and right step of the next row, wherever the goat stands and however many steps there are;
// a step alone in its row takes any key; where there is a choice and no step in that place, the goat does not jump.
// @query new&still
const bad = (m) => { throw new Error(m); }, wait = (ms) => new Promise((r) => setTimeout(r, ms)), G = window.__game;
for (let i = 0; i < 200 && G.at !== 'play'; i++) await wait(50); if (G.at !== 'play') bad('the climb did not start');
const { World, W, STEP } = await import('../climb/world.js'), KEYS = { ArrowLeft: -1, ArrowUp: 0, ArrowRight: 1 }, third = (x) => (x < W / 3 ? -1 : x < 2 * W / 3 ? 0 : 1);
// the page itself: the key named in the first tip lands the goat on the first step
window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyQ' })); const w = G.world, p0 = w.rows[1].plats[0], code = { '-1': 'ArrowLeft', 0: 'ArrowUp', 1: 'ArrowRight' }[third(p0.x)];
window.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true })); window.dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true })); if (w.jumps !== 1 || w.g.sure !== p0) bad(`${code} did not go to the first step`);
// the rules, over many forks: every choice of two or three steps, from every place, with every key
let jumps = 0, stays = 0; const seen = new Set(), q = G.pool && w.words[0];
for (let n = 0; n < 60; n++) for (const from of [66, 180, 294]) for (const d of Object.values(KEYS)) {
  const t = new World({ next: () => ({ word: q.word, rows: q.rows.map((r) => r.plats.map((p) => ({ text: p.text, ok: p.ok })).slice(0, n % 2 ? 2 : 3)) }), lesson: true }), r = t.words[0].rows[0], under = t.rows.find((o) => o.y === r.y - 100), g = t.g;
  g.on = under.plats[0]; g.y = under.y; g.x = g.on.x = g.on.x0 = from; const want = r.plats.find((p) => third(p.x) === d), places = r.plats.map((p) => third(p.x)).sort().join(); seen.add(places); t.key(d);
  if (!want) { stays++; if (t.jumps) bad(`key ${d} jumped, with steps only at ${places}`); continue; }
  for (let i = 0; i < 240 && !(t.jumps && g.on); i++) t.step(STEP); if (g.on !== want) bad(`key ${d} from ${from} did not land on the step in that place (steps at ${places})`); jumps++;
}
if (!stays || seen.size < 3) bad(`too few kinds of fork were met: ${[...seen].join(' | ')}`);
return JSON.stringify({ jumps, stays, forks: [...seen] });
