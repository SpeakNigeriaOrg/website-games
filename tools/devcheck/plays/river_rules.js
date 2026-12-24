// The engine's rules for what counts, tried out on the engine itself (river/ is only the page it runs in), then once in the game:
// every right first answer fills a place; a missed word comes back and fills it when it is next right; a right answer given before the word was heard fills a place too,
// but the word memory is not told. The memory is stricter: after a miss, right twice with another word in between.
const { Queue, Owed, memory } = await import('../engine/engine.js'), fail = (m) => { throw new Error(m); }, is = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) fail(`${m}: ${JSON.stringify(a)}, expected ${JSON.stringify(b)}`); };
const play = (q, plan) => { const out = []; for (const how of plan) { const w = q.next(); if (w === null) break; if (how === 'x') q.miss(); if (how === 'l') q.lucky(); if (how === 's') q.shown(); out.push(`${w}${q.done() ? '+' : '-'}`); } return out.join(' '); };
is(play(new Queue(['a', 'b', 'c', 'd']), 'ooooo'), 'a+ b+ c+ d+', 'all right'); // each counts at once
is(play(new Queue(['a', 'b', 'c', 'd']), 'xoooooooo'), 'a- b+ c+ a+ d+', 'missed first: right when it comes back, and that counts');
is(play(new Queue(['a', 'b', 'c', 'd']), 'xooxooooooo'), 'a- b+ c+ a- d+ a+', 'missed twice');
is(play(new Queue(['a', 'b', 'c', 'd']), 'loooooo'), 'a+ b+ c+ d+', 'right before it was heard: it fills a place');
is(play(new Queue(['a', 'b', 'c', 'd']), 'soooooo'), 'a- b+ c+ a+ d+', 'only met, or shown by the hand: it comes back to be asked');
is(play(new Queue(['a', 'b', 'c']), 'ooxo'), 'a+ b+ c- c+', 'the last word missed comes straight back');
const o = new Owed(); o.miss('a'); is([o.has('a'), o.right('a'), o.has('a')], [true, true, false], 'a game that keeps its own turns');
{ const { after } = await import('../engine/learner.js'), t = 1e12, ask = (e, right, k, again = false) => after(e, { kind: 'chosen', choices: 3, right, again }, t + k * 6e5), m = ask(undefined, false, 0), one = ask(m, true, 1), same = ask(one, true, 2, true), two = ask(one, true, 2);
  is([m.missed, one.missed, one.clean, same.missed, two.missed, two.clean], [true, true, 0, true, false, 1], 'the memory: right twice after a miss, and not twice running'); }
for (let i = 0; i < 400; i++) { const q = new Queue(['a', 'b', 'c', 'd', 'e']); let last = null, n = 0; while (!q.finished) { const w = q.next(); if (w === null) fail('ran out before it was full'); if (w === last && q.pending.length) fail(`${w} straight after itself`); last = w; if (++n > 3000) fail('never ends'); if (Math.random() < 0.4) q.miss(); q.done(); } if (q.clean !== 5) fail('clean ' + q.clean); }
const q = new Queue(['zz_test']); q.next(); q.lucky(); q.remember('zz_test'); if (memory.read().zz_test) fail('a lucky answer was remembered');
// in the game: the right stone, touched the moment input opens and before anything has been heard
const g = window.__game, wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f, ms = 40000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) fail('timeout'); await wait(10); } }, feel = window.__feelLocks;
await until(() => g.word); await until(() => !g.locked); const first = g.word; g.choose(true); // the first row, heard
while (g.word === first) { await until(() => g.word !== first || !g.locked); if (g.word === first) g.choose(true); await wait(150); }
is(g.clean, 1, 'a word listened to counts');
const second = g.word; let hasty = 0; while (g.word === second) { await until(() => g.word !== second || !document.body.classList.contains('locked')); if (g.word === second) { if (g.locked) hasty++; g.choose(true); } await wait(150); }
if (!hasty) fail('no answer was early'); is(g.clean, 2, 'a word answered before it was heard fills its place'); if (memory.read()[second.id]) fail('and it was remembered');
const d = feel.decisions; if (!d.length || !d.some((x) => x.at !== null && x.right === true && x.options === 2 && x.by === 'sound')) fail('no decision was declared');
return `rules hold; ${hasty} early answers in one word, counted and not remembered; ${d.length} decisions declared`;
