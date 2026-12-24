// Stack the Cloth: one whole run by a robot, through the page's own touches. Checks that every piece and every word built is spelled as in the kit,
// that pieces of a word built spell it, that the run ends by itself and the end card counts right.
//   --query='new&bot=hears'   knows a wanted word when the voice has said it (the default)
//   --query='new&bot=reads'   cannot hear: knows of it only the letters that have appeared on the card
//   --query='new&bot=random'  lets go anywhere.          &think=1.3 seconds before it lets go, &slip=0.05 how often it misjudges
// @query new&bot=hears
const bad = (m) => { throw new Error(m); }, wait = (ms) => new Promise((r) => setTimeout(r, ms)), Q = new URLSearchParams(location.search), who = Q.get('bot') ?? 'hears', think = +(Q.get('think') ?? 1.3), slip = +(Q.get('slip') ?? 0.05), G = window.__game;
const nfc = (t) => t.normalize('NFC'), tight = (t) => nfc(t).toLowerCase().replace(/[\s-]/g, ''), get = (f) => fetch('../content/' + f).then((r) => r.json());
const [kit, parts, { choose, KNOWS }] = await Promise.all([get('content.json'), get('parts.json'), import('../stack/bots.js')]), row = Object.fromEntries(kit.words.map((w) => [w.id, w])), split = Object.fromEntries(parts.words.map((w) => [w.id, w])), shown = Object.fromEntries([...Object.values(parts.parts), ...parts.pieces, ...parts.words].map((p) => [p.id, nfc(p.display)]));
const sylls = new Set(kit.words.flatMap((w) => w.syllables.map((s) => nfc(s.text))));
for (let i = 0; i < 200 && G.at !== 'play'; i++) await wait(50); if (G.at !== 'play') bad('the run did not start');
const g = G.game, c = document.getElementById('c'), touch = (type, x) => c.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, clientX: x, clientY: innerHeight * .6 }));
let plan = null, built = 0, bigs = 0, tall = 0; const at = {}, seen = new Set(), pieces = new Set();
while (G.at === 'play' && g.t < 900) {
  const a = g.active;
  if (a && plan?.uid !== a.uid) { plan = { uid: a.uid, at: a.born + think * (0.7 + Math.random() * .6) }; pieces.add(a.uid); if (a.part) { if (shown[a.part.id] !== a.text) bad(`piece ${a.text}: the kit writes ${shown[a.part.id]}`); } else if (!sylls.has(a.text)) bad(`piece ${a.text} is no syllable of the kit`); }
  if (a && plan.uid === a.uid && !plan.done && g.t >= plan.at) { plan.done = true; const x = who === 'random' ? Math.floor(Math.random() * (7 - a.w)) : choose(g, a, KNOWS[who], Math.random, slip), px = G.x(x + (a.w - 1) / 2); touch('pointerdown', px); if (g.active === a && a.x !== x) bad(`touched column ${x}, the piece went to ${a.x}`); touch('pointerup', px); }
  while (built < g.built.length) {
    const w = g.built[built++], k = row[w.id]; seen.add(w.id); if (nfc(k.display) !== nfc(w.display)) bad(`${w.id} is ${w.display} here and ${k.display} in the kit`);
    if (w.big) { bigs++; if (split[w.id].breakdown !== 'teach') bad(`${w.display}: its parts may not be taught`); split[w.id].parts.forEach((p, i) => { if (shown[p.id ?? p] !== w.pieces[i]) bad(`${w.display}: part ${w.pieces[i]}`); }); } else if (tight(w.pieces.join('')) !== tight(k.display)) bad(`${w.pieces.join('+')} does not spell ${k.display}`);
    for (const n of [5, 10, 20, 30]) if (built === n) at[n] = Math.round(g.t); if (built === 8) window.__shot?.('mid');
  }
  tall = Math.max(tall, ...g.pieces.map((p) => p.y + 1)); await new Promise((r) => requestAnimationFrame(r));
}
if (!g.over) bad('still going after fifteen minutes'); for (let i = 0; i < 100 && G.at !== 'end'; i++) await wait(100); if (G.at !== 'end') bad('no end card');
const n = parseInt(document.querySelector('#card .n').textContent, 10); if (n !== g.score || n < g.built.length * 2) bad(`the card says ${n}, the score is ${g.score}: ${g.built.length} built`); if (document.querySelectorAll('.tile').length !== seen.size) bad('a word is missing from the card');
return JSON.stringify({ who, think, score: n, words: g.built.length, bigs, seconds: Math.round(g.t), level: g.level, closed: g.closed, sweep: g.sweep, ears: g.ears, pieces: pieces.size, at });
